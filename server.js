#!/usr/bin/env node
// Servidor local da Trilha Web: serve a interface e executa seu código no Node de verdade.
// Só aceita conexões de 127.0.0.1: ele roda qualquer código que receber.
import { createServer } from 'node:http';
import { readFile, writeFile, rename, mkdir, stat, copyFile } from 'node:fs/promises';
import { constants as fsConstants, createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';
import { limparSobras, runChallenge, runScript, tscDisponivel } from './lib/runner.js';
import { buildDisponivel, construirTela, problemaNoPedido } from './lib/tela/build.js';
import { arquivoSandbox } from './lib/tela/sandbox.js';

// 22.18 é a primeira versão que roda .ts sem flag (o conteúdo e o verificador são TypeScript).
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 18)) {
  console.error(`A trilha precisa do Node 22.18 ou mais novo. Você está no ${process.version}.`);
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
// Antes de gravar por cima de um arquivo ilegível (JSON quebrado ou sem `xp` numérico) ou de um progresso com
// mais XP do que o que chega (restaurar, apagar, uma cópia velha do navegador), guarda o arquivo atual em
// progress.antes-<data>.json, na mesma pasta. Se não der para ler ou copiar, a gravação é recusada: perder o
// arquivo antigo sem aviso é pior que um erro na tela.
async function backupAntesDeGravar(novo) {
  let bruto;
  try {
    bruto = await readFile(DATA_FILE, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') return; // primeira gravação: nada a guardar
    throw err;
  }
  let xpAtual;
  try {
    xpAtual = JSON.parse(bruto)?.xp;
  } catch {
    // ilegível: guarda
  }
  if (typeof xpAtual === 'number' && novo.xp >= xpAtual) return;
  const carimbo = new Date().toISOString().replace(/[:.]/g, '-');
  for (let n = 0; ; n++) {
    const copia = path.join(path.dirname(DATA_FILE), `progress.antes-${carimbo}${n ? '-' + n : ''}.json`);
    try {
      await copyFile(DATA_FILE, copia, fsConstants.COPYFILE_EXCL); // nunca sobrescreve uma cópia anterior
      console.log(`  Cópia de segurança do progresso: ${path.relative(process.cwd(), copia) || copia}`);
      return;
    } catch (err) {
      if (err.code !== 'EEXIST') throw err;
    }
  }
}
function saveProgress(data) {
  const run = writeChain.then(async () => {
    await mkdir(path.dirname(DATA_FILE), { recursive: true });
    await backupV1();
    try {
      await backupAntesDeGravar(data);
    } catch (err) {
      console.error(`Não consegui guardar uma cópia de ${DATA_FILE} antes de gravar por cima; a gravação foi recusada.`);
      throw err;
    }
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
    // Uma página (ou a prévia de uma tela) não consegue mandar este cabeçalho sem pedir permissão (CORS).
    // Vale para todo método que muda algo (não só POST e PUT): uma rota DELETE ou PATCH nova já nasce protegida.
    if (req.method !== 'GET' && req.method !== 'HEAD' && req.headers['x-trilha'] !== '1') throw new HttpError(403, 'Pedido sem o cabeçalho x-trilha');
  }

  switch (route) {
    case 'GET /api/health':
      return sendJson(res, 200, {
        ok: true, node: process.version, platform: process.platform, dataFile: path.relative(ROOT, DATA_FILE),
        // tsc: os desafios em TypeScript (o typescript do node_modules); build: as telas React e Tailwind
        capacidades: ['node', ...(tscDisponivel() ? ['tsc'] : []), 'tela', ...(buildDisponivel() ? ['build'] : [])],
      });
    case 'GET /api/progress':
      return sendJson(res, 200, { state: await loadProgress() });
    case 'PUT /api/progress': {
      const body = await readJson(req);
      if (!body || typeof body.state !== 'object' || typeof body.state.xp !== 'number') throw new HttpError(422, 'Estado inválido');
      await saveProgress(body.state);
      return sendJson(res, 200, { ok: true });
    }
    case 'POST /api/run': {
      const { code, tests, files, lang } = await readJson(req);
      if (typeof code !== 'string' || typeof tests !== 'string') throw new HttpError(422, 'Envie code e tests');
      // arquivos de apoio: { nome: conteúdo }, só texto; os nomes o runner confere
      const textos = files !== null && typeof files === 'object' && !Array.isArray(files) && Object.values(files).every((v) => typeof v === 'string');
      if (files !== undefined && !textos) throw new HttpError(422, 'Envie files como { nome: conteúdo }');
      if (lang !== undefined && lang !== 'js' && lang !== 'ts') throw new HttpError(422, "Envie lang 'js' ou 'ts'");
      return sendJson(res, 200, await limited(() => runChallenge({ code, tests, files, lang })));
    }
    case 'POST /api/tela/build': {
      const pedido = await readJson(req);
      const problema = problemaNoPedido(pedido);
      if (problema) throw new HttpError(422, problema);
      const { arquivos, entrada, tailwind, tipos } = pedido;
      return sendJson(res, 200, await limited(() => construirTela({ arquivos: arquivos.map(({ nome, codigo }) => ({ nome, codigo })), entrada, tailwind, tipos })));
    }
    case 'POST /api/exec': {
      const { code, lang, args, env, files } = await readJson(req);
      if (typeof code !== 'string') throw new HttpError(422, 'Envie code');
      return sendJson(res, 200, await limited(() => runScript({
        code,
        lang: lang === 'cjs' || lang === 'ts' ? lang : 'mjs',
        args: Array.isArray(args) ? args.map(String) : [],
        env: env && typeof env === 'object' ? env : {},
        files: files && typeof files === 'object' ? files : {},
      })));
    }
  }
  if (pathname.startsWith('/api/')) throw new HttpError(404, 'Rota não encontrada');
  // Scripts do iframe da tela (origem opaca): a única rota com CORS aberto
  if (req.method === 'GET' && pathname.startsWith('/sandbox/')) {
    const arquivo = await arquivoSandbox(pathname.slice('/sandbox/'.length));
    if (!arquivo) throw new HttpError(404, 'Arquivo não encontrado');
    res.writeHead(200, { 'content-type': arquivo.tipo, 'content-length': Buffer.byteLength(arquivo.corpo), 'access-control-allow-origin': '*', 'cache-control': 'no-store' });
    return res.end(arquivo.corpo);
  }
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

await limparSobras(); // sobras de execuções interrompidas (as recentes podem ser de outro processo rodando agora)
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
