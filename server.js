#!/usr/bin/env node
// Servidor local da Trilha Web: serve a interface e executa seu código no Node de verdade.
// Só aceita conexões de 127.0.0.1: ele roda qualquer código que receber.
import { createServer } from 'node:http';
import { readFile, writeFile, rename, mkdir, stat, rm, copyFile } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';
import { runChallenge, runScript, RUNS_DIR } from './lib/runner.js';

const [major] = process.versions.node.split('.').map(Number);
if (major < 22) {
  console.error(`A trilha precisa do Node 22 ou mais novo. Você está no ${process.version}.`);
  process.exit(1);
}

const ROOT = import.meta.dirname;
const DEV = process.argv.includes('--dev');
const PUBLIC = path.join(ROOT, 'dist');
const DATA_FILE = process.env.TRILHA_DATA ?? path.join(ROOT, 'data', 'progress.json');
const PORT = Number(process.env.PORT ?? 4321);
const HOST = '127.0.0.1';
const BODY_LIMIT = 5 * 1024 * 1024;
const MAX_PARALLEL_RUNS = 4;
let vite; // só existe em --dev: o Vite entra como middleware, na mesma porta

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(body), 'cache-control': 'no-store' });
  res.end(body);
}

async function readJson(req) {
  if (!String(req.headers['content-type'] ?? '').includes('application/json')) throw new HttpError(415, 'Envie JSON');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > BODY_LIMIT) throw new HttpError(413, 'Corpo grande demais');
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'JSON inválido');
  }
}

// ── Progresso: um arquivo JSON, gravado de forma atômica e uma escrita por vez ──
let writeChain = Promise.resolve();
async function loadProgress() {
  try {
    return JSON.parse(await readFile(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
}
// Antes de trocar um progresso v1 pelo v2, guarda uma cópia (uma vez só).
async function backupV1() {
  let atual;
  try {
    atual = JSON.parse(await readFile(DATA_FILE, 'utf8'));
  } catch {
    return; // sem arquivo (ou ilegível): nada a guardar
  }
  if ((atual?.v ?? 1) >= 2) return;
  const bak = path.join(path.dirname(DATA_FILE), 'progress.v1.bak.json');
  try {
    await stat(bak);
  } catch {
    await copyFile(DATA_FILE, bak);
  }
}
function saveProgress(data) {
  const run = writeChain.then(async () => {
    await mkdir(path.dirname(DATA_FILE), { recursive: true });
    await backupV1();
    const tmp = DATA_FILE + '.tmp';
    await writeFile(tmp, JSON.stringify(data, null, 2));
    await rename(tmp, DATA_FILE);
  });
  writeChain = run.catch(() => {});
  return run;
}

// ── Limite de execuções simultâneas ──
let active = 0;
const waiting = [];
async function limited(fn) {
  if (active >= MAX_PARALLEL_RUNS) await new Promise((r) => waiting.push(r));
  active++;
  try {
    return await fn();
  } finally {
    active--;
    waiting.shift()?.();
  }
}

// ── Arquivos estáticos ──
async function serveStatic(req, res, pathname) {
  const rel = pathname === '/' ? 'index.html' : decodeURIComponent(pathname).replace(/^\/+/, '');
  const file = path.join(PUBLIC, rel);
  if (!file.startsWith(PUBLIC + path.sep)) throw new HttpError(403, 'Caminho inválido');
  let info;
  try {
    info = await stat(file);
  } catch {
    if (rel === 'index.html') throw new HttpError(500, 'Rode npm start (ele gera o build) ou npm run dev');
    throw new HttpError(404, 'Arquivo não encontrado');
  }
  if (!info.isFile()) throw new HttpError(404, 'Arquivo não encontrado');
  const type = TYPES[path.extname(file)] ?? 'application/octet-stream';
  res.writeHead(200, { 'content-type': type, 'content-length': info.size, 'cache-control': 'no-store' });
  await pipeline(createReadStream(file), res);
}

// ── Rotas ──
async function handle(req, res) {
  const { pathname } = new URL(req.url, `http://${HOST}`);
  const route = `${req.method} ${pathname}`;

  if (pathname.startsWith('/api/')) {
    // proteção simples contra páginas de outros sites chamando o servidor local
    const origin = req.headers.origin;
    if (origin && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) throw new HttpError(403, 'Origem não permitida');
  }

  switch (route) {
    case 'GET /api/health':
      return sendJson(res, 200, { ok: true, node: process.version, platform: process.platform, dataFile: path.relative(ROOT, DATA_FILE) });
    case 'GET /api/progress':
      return sendJson(res, 200, { state: await loadProgress() });
    case 'PUT /api/progress': {
      const body = await readJson(req);
      if (!body || typeof body.state !== 'object' || typeof body.state.xp !== 'number') throw new HttpError(422, 'Estado inválido');
      await saveProgress(body.state);
      return sendJson(res, 200, { ok: true });
    }
    case 'POST /api/run': {
      const { code, tests } = await readJson(req);
      if (typeof code !== 'string' || typeof tests !== 'string') throw new HttpError(422, 'Envie code e tests');
      return sendJson(res, 200, await limited(() => runChallenge({ code, tests })));
    }
    case 'POST /api/exec': {
      const { code, lang, args, env, files } = await readJson(req);
      if (typeof code !== 'string') throw new HttpError(422, 'Envie code');
      return sendJson(res, 200, await limited(() => runScript({
        code,
        lang: lang === 'cjs' ? 'cjs' : 'mjs',
        args: Array.isArray(args) ? args.map(String) : [],
        env: env && typeof env === 'object' ? env : {},
        files: files && typeof files === 'object' ? files : {},
      })));
    }
  }
  if (pathname.startsWith('/api/')) throw new HttpError(404, 'Rota não encontrada');
  if (vite) return vite.middlewares(req, res, () => sendJson(res, 404, { erro: 'Arquivo não encontrado' }));
  if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Método não permitido');
  return serveStatic(req, res, pathname);
}

const server = createServer(async (req, res) => {
  const t0 = performance.now();
  try {
    await handle(req, res);
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    if (status >= 500) console.error(err);
    if (!res.headersSent) sendJson(res, status, { erro: status >= 500 ? 'Erro interno' : err.message });
    else res.destroy();
  } finally {
    if (process.env.TRILHA_LOG && req.url.startsWith('/api/')) {
      console.log(req.method, req.url, res.statusCode, (performance.now() - t0).toFixed(0) + 'ms');
    }
  }
});

if (DEV) {
  const { createServer: createVite } = await import('vite');
  vite = await createVite({ root: ROOT, server: { middlewareMode: true, ws: { server } }, appType: 'spa' });
}

await rm(RUNS_DIR, { recursive: true, force: true }); // sobras de execuções interrompidas
server.listen(PORT, HOST, () => {
  console.log(`\n  Trilha Web rodando em http://localhost:${PORT}${DEV ? ' (dev)' : ''}`);
  console.log(`  Node ${process.version} · progresso em ${path.relative(process.cwd(), DATA_FILE) || DATA_FILE}`);
  console.log('  Ctrl+C para sair\n');
});
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') console.error(`A porta ${PORT} está em uso. Rode com outra: PORT=4322 npm start`);
  else console.error(err);
  process.exit(1);
});

function shutdown(signal) {
  console.log(`\n${signal} recebido, encerrando...`);
  server.close(async () => {
    await vite?.close();
    await writeChain; // não perde a última gravação de progresso
    process.exit(0);
  });
  server.closeAllConnections?.();
  setTimeout(() => process.exit(0), 3000).unref();
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
