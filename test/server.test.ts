import { test, before, after } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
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
});
