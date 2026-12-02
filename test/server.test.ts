import { test, before, after } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { createServer } from 'node:net';
import { chmod, mkdtemp, readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const ROOT = path.join(import.meta.dirname, '..');
let child: ChildProcess;
let base = '';
let dir = '';
let dataFile = '';
let bak = '';

function portaLivre(): Promise<number> {
  return new Promise((resolve, reject) => {
    const s = createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address() as { port: number };
      s.close(() => resolve(port));
    });
  });
}

function put(state: object) {
  return fetch(`${base}/api/progress`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ state }) });
}

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'trilha-test-'));
  dataFile = path.join(dir, 'progress.json');
  bak = path.join(dir, 'progress.v1.bak.json');
  await writeFile(dataFile, JSON.stringify({ v: 1, xp: 275, done: {} }));
  const port = await portaLivre();
  base = `http://127.0.0.1:${port}`;
  child = spawn(process.execPath, ['server.js'], { cwd: ROOT, env: { ...process.env, PORT: String(port), TRILHA_DATA: dataFile }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise<void>((resolve, reject) => {
    child.once('exit', (code) => reject(new Error(`servidor saiu com ${code}`)));
    child.stdout!.on('data', (d) => { if (String(d).includes('rodando em')) resolve(); });
  });
});

after(async () => {
  child?.kill();
  await rm(dir, { recursive: true, force: true });
});

test('health responde', async () => {
  const r = await fetch(`${base}/api/health`);
  eq(r.status, 200);
  ok(((await r.json()) as { ok: boolean }).ok);
});

test('origem estranha é recusada', async () => {
  const r = await fetch(`${base}/api/run`, { method: 'POST', headers: { origin: 'http://exemplo.com', 'content-type': 'application/json' }, body: '{}' });
  eq(r.status, 403);
});

test('gravar v2 sobre um arquivo v1 cria o .bak uma vez só', async () => {
  eq((await put({ v: 2, xp: 280 })).status, 200);
  eq(JSON.parse(await readFile(bak, 'utf8')).xp, 275);
  eq((await put({ v: 2, xp: 290 })).status, 200);
  eq(JSON.parse(await readFile(bak, 'utf8')).xp, 275); // o .bak não é sobrescrito
  eq(JSON.parse(await readFile(dataFile, 'utf8')).xp, 290);
  eq(await copias(), []); // xp maior: nenhuma cópia "antes"
});

// As cópias de segurança progress.antes-<data>.json, em ordem de criação (o nome leva a data).
async function copias(): Promise<string[]> {
  return (await readdir(dir)).filter((f) => /^progress\.antes-.+\.json$/.test(f)).sort();
}
async function novaCopia(antes: string[]): Promise<string> {
  const novas = (await copias()).filter((f) => !antes.includes(f));
  eq(novas.length, 1, `esperava uma cópia nova, vieram ${novas.length}`);
  return readFile(path.join(dir, novas[0]), 'utf8');
}

test('arquivo ilegível: guarda os bytes originais numa cópia antes de gravar por cima', async () => {
  const quebrado = '{"v": 2, "xp": 29';
  await writeFile(dataFile, quebrado);
  const antes = await copias();
  eq((await put({ v: 2, xp: 10 })).status, 200);
  eq(await novaCopia(antes), quebrado);
  eq(JSON.parse(await readFile(dataFile, 'utf8')).xp, 10);
});

test('arquivo sem xp numérico: guarda uma cópia antes de gravar por cima', async () => {
  const semXp = JSON.stringify({ v: 2, xp: '300', done: { 'm00-l1-e1': {} } });
  await writeFile(dataFile, semXp);
  const antes = await copias();
  eq((await put({ v: 2, xp: 10 })).status, 200);
  eq(await novaCopia(antes), semXp);
  eq(JSON.parse(await readFile(dataFile, 'utf8')).xp, 10);
});

test('xp menor que o do arquivo: guarda uma cópia antes de gravar', async () => {
  const antes = await copias();
  eq((await put({ v: 2, xp: 4 })).status, 200);
  eq(JSON.parse(await novaCopia(antes)).xp, 10);
  eq(JSON.parse(await readFile(dataFile, 'utf8')).xp, 4);
});

test('xp igual ou maior: não guarda cópia', async () => {
  const antes = await copias();
  eq((await put({ v: 2, xp: 4 })).status, 200);
  eq((await put({ v: 2, xp: 50 })).status, 200);
  eq(await copias(), antes);
  eq(JSON.parse(await readFile(dataFile, 'utf8')).xp, 50);
});

test('cópias seguidas (mesmo no mesmo milissegundo) não se sobrescrevem', async () => {
  const antes = await copias();
  for (const xp of [40, 30, 20]) eq((await put({ v: 2, xp })).status, 200);
  const novas = (await copias()).filter((f) => !antes.includes(f));
  eq(novas.length, 3);
  const xps = await Promise.all(novas.map(async (f) => JSON.parse(await readFile(path.join(dir, f), 'utf8')).xp));
  eq(xps.sort((a, b) => b - a), [50, 40, 30]);
});

test('sem conseguir ler o arquivo para a cópia, recusa a gravação e não toca nele', { skip: process.getuid?.() === 0 && 'root lê qualquer arquivo' }, async () => {
  const conteudo = await readFile(dataFile, 'utf8');
  await chmod(dataFile, 0o000);
  try {
    eq((await put({ v: 2, xp: 1 })).status, 500);
  } finally {
    await chmod(dataFile, 0o644);
  }
  eq(await readFile(dataFile, 'utf8'), conteudo);
  eq((await put({ v: 2, xp: 60 })).status, 200); // a fila de gravação segue funcionando
});
