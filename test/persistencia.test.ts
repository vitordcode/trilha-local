import { test } from 'node:test';
import { deepStrictEqual as eq, ok, throws } from 'node:assert/strict';
import { defaultState, setSettings } from '../src/engine/index.ts';
import type { EngineEvent, Progress } from '../src/engine/index.ts';
import { criarPersistencia, DEBOUNCE_MS, LS_V2 } from '../src/web/persistencia.ts';
import type { PersistenciaDeps, Sync } from '../src/web/persistencia.ts';

const tick = () => new Promise<void>((r) => setImmediate(r));
const recolher = (s: Progress) => setSettings(s, { sidebarCollapsed: true });

// Servidor, localStorage, relógio e timers falsos; a abertura só passa do health quando o teste libera.
function cenario(o: { disco?: unknown; falha?: 'health' | 'progress'; local?: Record<string, unknown>; segurarPut?: boolean } = {}) {
  const local = new Map<string, unknown>(Object.entries(o.local ?? {}));
  const puts: { state: Progress; keepalive: boolean }[] = [];
  const timers: (() => void)[] = [];
  const syncs: Sync[] = [];
  const eventos: EngineEvent[][] = [];
  const segurados: (() => void)[] = [];
  let relogio = 10_000;
  let liberarHealth!: () => void;
  const healthLiberado = new Promise<void>((r) => { liberarHealth = r; });
  const deps: PersistenciaDeps = {
    async health() {
      await healthLiberado;
      if (o.falha === 'health') throw new Error('fora do ar');
      return { node: 'v24', dataFile: 'data/progress.json' };
    },
    async getProgress() {
      if (o.falha === 'progress') throw new Error('Erro interno');
      return { state: structuredClone(o.disco ?? null) };
    },
    async putProgress(state, opts) {
      puts.push({ state: structuredClone(state), keepalive: !!opts?.keepalive });
      if (o.segurarPut) await new Promise<void>((r) => segurados.push(r));
      return { ok: true };
    },
    lerLocal: (k) => (local.has(k) ? structuredClone(local.get(k)) : null),
    salvarLocal: (s) => { local.set(LS_V2, structuredClone(s)); },
    agora: () => ++relogio,
    agendar(fn, ms) {
      eq(ms, DEBOUNCE_MS);
      timers.push(fn);
      return () => { const i = timers.indexOf(fn); if (i >= 0) timers.splice(i, 1); };
    },
    aviso() {},
  };
  const p = criarPersistencia(deps);
  p.ouvir({ estado() {}, sync: (s) => syncs.push(s), servidor() {}, eventos: (e) => { if (e.length) eventos.push(e); } });
  const abrir = async () => { const abrindo = p.abrir(); liberarHealth(); await abrindo; };
  const rodarTimers = async () => { for (const fn of timers.splice(0)) fn(); await tick(); };
  const soltarPuts = async () => { for (const r of segurados.splice(0)) r(); await tick(); await tick(); };
  const lsV2 = () => local.get(LS_V2) as Progress | undefined;
  return { p, puts, timers, syncs, eventos, liberarHealth, abrir, rodarTimers, soltarPuts, lsV2 };
}

const discoV2 = (xp: number, updatedAt: number): Progress => ({ ...defaultState(), xp, updatedAt });

test('alteração antes da abertura não ganha do disco e é refeita sobre ele', async () => {
  const c = cenario({ disco: discoV2(275, 5_000), local: { [LS_V2]: discoV2(100, 1_000) } });
  const abrindo = c.p.abrir();
  c.p.apply(recolher);
  // durante a espera: só a prévia muda; nada carimbado, nada no localStorage, nada no disco
  eq(c.p.estado.settings.sidebarCollapsed, true);
  eq(c.p.estado.updatedAt, 1_000);
  eq(c.lsV2()?.xp, 100);
  eq(c.lsV2()?.settings.sidebarCollapsed, false);
  eq(c.puts.length, 0);
  c.liberarHealth();
  await abrindo;
  eq(c.p.estado.xp, 275); // o disco, mais novo, ganhou da cópia velha
  eq(c.p.estado.settings.sidebarCollapsed, true); // e a alteração foi refeita sobre ele
  ok(c.p.estado.updatedAt > 5_000);
  eq(c.lsV2()?.xp, 275);
  eq(c.puts.length, 0); // disco v2 já era o mais novo: a abertura não grava
  await c.rodarTimers();
  eq(c.puts.map((x) => [x.state.xp, x.state.settings.sidebarCollapsed, x.keepalive]), [[275, true, false]]);
});

test('sem cópia no navegador, alteração antes da abertura não grava o estado padrão no disco', async () => {
  const disco = { xp: 275, done: {}, updatedAt: 5_000 }; // progresso v1
  const c = cenario({ disco });
  const abrindo = c.p.abrir();
  c.p.apply(recolher);
  eq(c.lsV2(), undefined);
  c.liberarHealth();
  await abrindo;
  await c.rodarTimers();
  ok(c.puts.length >= 1);
  ok(c.puts.every((x) => x.state.xp === 275), 'nenhum PUT com o estado padrão');
  eq(c.puts.at(-1)!.state.settings.sidebarCollapsed, true);
  eq(c.puts.at(-1)!.state.v, 2);
});

test('eventos de uma alteração refeita aparecem uma vez', async () => {
  const xp: EngineEvent = { kind: 'xp', amount: 5, label: 'teste' };
  const c = cenario({ disco: null });
  const abrindo = c.p.abrir();
  c.p.apply((s) => ({ state: { ...s, xp: s.xp + 5 }, events: [xp] }));
  eq(c.eventos, []);
  c.liberarHealth();
  await abrindo;
  eq(c.eventos, [[xp]]);
  eq(c.p.estado.xp, 5);
});

test('alteração que lança erro antes da abertura não entra na fila nem quebra a abertura', async () => {
  const c = cenario({ disco: discoV2(10, 1) });
  const abrindo = c.p.abrir();
  throws(() => c.p.apply(() => { throw new Error('quebrou'); }), /quebrou/);
  c.p.apply(recolher);
  eq(c.p.estado.settings.sidebarCollapsed, true); // a prévia da alteração boa
  c.liberarHealth();
  await abrindo; // a alteração com erro não é refeita aqui
  eq(c.p.estado.settings.sidebarCollapsed, true); // a boa foi refeita sobre o disco
  eq(c.p.estado.xp, 10);
  eq(c.syncs.at(-1), 'disk');
  await c.rodarTimers();
  eq(c.puts.map((x) => x.state.settings.sidebarCollapsed), [true]);
});

test('leitura do disco falhou na abertura: nenhum PUT na sessão inteira', async () => {
  const casos = [{ falha: 'health' as const }, { falha: 'progress' as const }, { disco: { foo: 1 } }];
  for (const caso of casos) {
    const c = cenario(caso);
    await c.abrir();
    c.p.apply(recolher);
    await c.rodarTimers();
    c.p.despedida();
    await tick();
    eq(c.puts.length, 0, JSON.stringify(caso));
    eq(c.timers.length, 0);
    eq(c.syncs.at(-1), 'error');
    eq(c.lsV2()?.settings.sidebarCollapsed, true); // segue salvo no navegador
  }
});

test('um PUT por vez; mudança durante um PUT gera mais um depois dele', async () => {
  const c = cenario({ disco: discoV2(10, 1), segurarPut: true });
  await c.abrir();
  c.p.apply((s) => ({ ...s, xp: 11 }));
  await c.rodarTimers();
  c.p.apply((s) => ({ ...s, xp: 12 }));
  await c.rodarTimers();
  eq(c.puts.map((x) => x.state.xp), [11]); // o segundo espera o primeiro
  await c.soltarPuts();
  eq(c.puts.map((x) => x.state.xp), [11, 12]);
  await c.soltarPuts();
  eq(c.syncs.at(-1), 'disk');
});

test('pagehide manda na hora, com keepalive, o que o disco não confirmou', async () => {
  const c = cenario({ disco: discoV2(10, 1) });
  await c.abrir();
  c.p.despedida();
  eq(c.puts.length, 0); // nada pendente
  c.p.apply(recolher);
  c.p.despedida();
  await tick();
  eq(c.puts.map((x) => [x.keepalive, x.state.settings.sidebarCollapsed]), [[true, true]]);
  eq(c.timers.length, 0); // o PUT com debounce foi cancelado
});
