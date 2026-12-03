import { test, afterEach } from 'node:test';
import { deepStrictEqual as eq, ok, rejects } from 'node:assert/strict';
import { defaultState, setSettings } from '../src/engine/index.ts';
import type { Progress } from '../src/engine/index.ts';
import { execLang } from '../src/formats/types.ts';
import { exec, getProgress, health, putProgress, runTests } from '../src/web/api.ts';
import { criarPersistencia, LS_V2 } from '../src/web/persistencia.ts';
import type { Sync } from '../src/web/persistencia.ts';

const fetchReal = globalThis.fetch;
const timeoutReal = AbortSignal.timeout;
afterEach(() => {
  globalThis.fetch = fetchReal;
  AbortSignal.timeout = timeoutReal;
});

const tick = () => new Promise<void>((r) => setImmediate(r));
const json = (corpo: unknown) => new Response(JSON.stringify(corpo), { status: 200, headers: { 'content-type': 'application/json' } });
// Fica pendente até o signal abortar (um servidor que aceitou a conexão e não responde).
const travado = (init: RequestInit | undefined) => new Promise<never>((_, reject) => {
  init?.signal?.addEventListener('abort', () => reject(init.signal!.reason));
});

// AbortSignal.timeout falso: registra cada limite e deixa o teste esgotar o tempo na hora.
function relogio() {
  const limites: number[] = [];
  const controles: AbortController[] = [];
  AbortSignal.timeout = (ms: number) => {
    limites.push(ms);
    const c = new AbortController();
    controles.push(c);
    return c.signal;
  };
  const esgotar = () => { for (const c of controles) c.abort(new DOMException('tempo esgotado', 'TimeoutError')); };
  return { limites, esgotar };
}

// fetch falso: guarda cada chamada; `responder` decide a resposta (por padrão, 200 com { ok: true }).
function servidor(responder: (path: string, init: RequestInit | undefined) => Promise<Response> = async () => json({ ok: true })) {
  const chamadas: { path: string; init: RequestInit }[] = [];
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    chamadas.push({ path: String(input), init: init ?? {} });
    return responder(String(input), init);
  }) as typeof fetch;
  return chamadas;
}

test('health, leitura do progresso e PUT normal desistem depois de 10 s', async () => {
  const r = relogio();
  const chamadas = servidor(async () => json({ ok: true, state: null, node: 'v24', dataFile: 'data/progress.json' }));
  await health();
  await getProgress();
  await putProgress(defaultState());
  eq(r.limites, [10_000, 10_000, 10_000]);
  ok(chamadas.every((c) => c.init.signal instanceof AbortSignal));
});

test('o PUT do pagehide (keepalive), /api/run e /api/exec ficam sem limite', async () => {
  const r = relogio();
  const chamadas = servidor();
  await putProgress(defaultState(), { keepalive: true });
  await runTests('código', 'testes');
  await exec({ code: 'console.log(1)' });
  eq(r.limites, []);
  eq(chamadas.map((c) => c.init.signal ?? null), [null, null, null]);
  eq(chamadas[0]!.init.keepalive, true);
});

test('runTests manda os arquivos de apoio junto do código e dos testes', async () => {
  const chamadas = servidor();
  await runTests('código', 'testes', { 'tarefas.js': 'export const lista = [];' });
  await runTests('código', 'testes');
  eq(chamadas.map((c) => [c.path, c.init.method, c.init.headers]), [
    ['/api/run', 'POST', { 'content-type': 'application/json', 'x-trilha': '1' }],
    ['/api/run', 'POST', { 'content-type': 'application/json', 'x-trilha': '1' }],
  ]);
  eq(JSON.parse(String(chamadas[0]!.init.body)), { code: 'código', tests: 'testes', files: { 'tarefas.js': 'export const lista = [];' } });
  eq(JSON.parse(String(chamadas[1]!.init.body)), { code: 'código', tests: 'testes' });
});

test("runTests manda lang 'ts' no desafio TypeScript, e o JS segue sem lang", async () => {
  const chamadas = servidor();
  await runTests('código', 'testes', { 'tarefas.ts': 'export interface Tarefa { id: number }' }, 'ts');
  await runTests('código', 'testes', undefined, 'ts');
  await runTests('código', 'testes', { 'tarefas.js': 'export const lista = [];' });
  eq(chamadas.map((c) => JSON.parse(String(c.init.body))), [
    { code: 'código', tests: 'testes', files: { 'tarefas.ts': 'export interface Tarefa { id: number }' }, lang: 'ts' },
    { code: 'código', tests: 'testes', lang: 'ts' },
    { code: 'código', tests: 'testes', files: { 'tarefas.js': 'export const lista = [];' } },
  ]);
});

test("exec manda lang 'ts' para o exemplo e a saída TypeScript", async () => {
  const chamadas = servidor();
  await exec({ code: 'const n: number = 1;\nconsole.log(n);', lang: 'ts' });
  eq(JSON.parse(String(chamadas[0]!.init.body)), { code: 'const n: number = 1;\nconsole.log(n);', lang: 'ts' });
});

// O ExecBox (exemplo e saída) escolhe o lang do /api/exec com execLang.
test("execLang: TS vai como 'ts'; o JS continua como antes", () => {
  eq(execLang('const n: number = 1;', 'ts'), 'ts');
  eq(execLang("const fs = require('node:fs');", 'ts'), 'ts');
  eq(execLang('console.log(1)'), 'mjs');
  eq(execLang("const fs = require('node:fs');"), 'cjs');
  eq(execLang("import fs from 'node:fs';\nconst x = require('y');"), 'mjs');
  eq(execLang('console.log(1)', 'cjs'), 'cjs');
  eq(execLang('a { color: red }', 'css'), 'mjs');
});

test('servidor que não responde: a leitura do progresso falha quando o tempo acaba', async () => {
  const r = relogio();
  servidor(async (_path, init) => travado(init));
  const lendo = getProgress();
  r.esgotar();
  await rejects(lendo, { name: 'TimeoutError' });
});

test('tempo esgotado no meio do corpo é falha, não um progresso vazio', async () => {
  const r = relogio();
  // o 200 chega, mas o corpo para no meio; o fetch de verdade derruba o corpo quando o signal aborta
  servidor(async (_path, init) => new Response(new ReadableStream({
    start(ctl) {
      ctl.enqueue(new TextEncoder().encode('{"state": {"xp": 2'));
      init?.signal?.addEventListener('abort', () => ctl.error(init.signal!.reason));
    },
  }), { status: 200 }));
  const lendo = getProgress();
  await tick();
  r.esgotar();
  await rejects(lendo, { name: 'TimeoutError' });
});

test('abertura com a leitura do progresso travada: igual a uma leitura que falhou (portão fechado, nenhum PUT, erro na tela)', async () => {
  const r = relogio();
  let chegouNoProgress!: () => void;
  const noProgress = new Promise<void>((ok) => { chegouNoProgress = ok; });
  const chamadas = servidor(async (path, init) => {
    if (path === '/api/health') return json({ ok: true, node: 'v24', platform: 'darwin', dataFile: 'data/progress.json' });
    if (path === '/api/progress' && !init?.method) { chegouNoProgress(); return travado(init); }
    return json({ ok: true });
  });
  const local = new Map<string, unknown>([[LS_V2, { ...defaultState(), xp: 40, updatedAt: 5 }]]);
  const timers: (() => void)[] = [];
  const syncs: Sync[] = [];
  const p = criarPersistencia({
    health, getProgress, putProgress,
    lerLocal: (k) => local.get(k) ?? null,
    salvarLocal: (s: Progress) => { local.set(LS_V2, s); },
    agora: () => 10,
    agendar: (fn) => { timers.push(fn); return () => {}; },
    aviso() {},
  });
  p.ouvir({ estado() {}, sync: (s) => syncs.push(s), servidor() {}, eventos() {} });
  const abrindo = p.abrir();
  await noProgress;
  r.esgotar();
  await abrindo;
  eq(syncs.at(-1), 'error');
  eq(p.estado.xp, 40); // segue com a cópia do navegador
  p.apply((s) => setSettings(s, { sidebarCollapsed: true }));
  for (const fn of timers.splice(0)) fn();
  p.despedida();
  await tick();
  eq(chamadas.filter((c) => c.init.method === 'PUT').length, 0);
  eq(timers.length, 0);
});
