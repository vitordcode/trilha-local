import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { IDX } from '../src/content/index.ts';
import type { WrittenModule } from '../src/content/schema.ts';
import { defaultState } from '../src/engine/state.ts';
import type { Progress } from '../src/engine/state.ts';
import { doneCount, etapaStats, isEtapaUnlocked, isModuleOpen, lessonStats, moduleStats, nextStep, reviewQueue, UNLOCK_PCT } from '../src/engine/stats.ts';
import { IDX_MINI as idx } from './fixtures/conteudo-mini.ts';

const mod = (id: string) => idx.modules.get(id)!;
const et = (n: number) => idx.conteudo.etapas.find((e) => e.num === n)!;
const feito = (ids: string[]): Progress => {
  const s = defaultState();
  for (const id of ids) s.done[id] = { at: 1, firstTry: true, revealed: false };
  return s;
};
const livre = (s: Progress): Progress => ({ ...s, settings: { ...s.settings, freeMode: true } });
const projetoFeito = (s: Progress, pid: string): Progress => ({ ...s, projects: { ...s.projects, [pid]: { done: true, by: 'self', at: 1 } } });
const passo = (s: Progress): string | null => {
  const p = nextStep(s, idx);
  return p === null ? null : p.kind === 'licao' ? p.lesson.id : `projeto:${p.module.id}`;
};

test('opcional não conta no módulo', () => { const s = feito(['a-l1-e1', 'a-l1-e2']); eq(moduleStats(s, mod('a')).total, 3); eq(moduleStats(s, mod('a')).done, 2); });
test('módulo planejado dá zeros', () => eq(moduleStats(feito([]), mod('p1')), { total: 0, done: 0, pct: 0, projectDone: false }));
test('lessonStats conta todos os exercícios', () => { const l = idx.lessons.get('a-l2')!.lesson; eq(lessonStats(feito(['a-l2-e1']), l), { total: 1, done: 1, pct: 1 }); });
test('E2 só com em breve não trava a E3', () => { const s = feito(['a-l1-e1', 'a-l1-e2']); eq(etapaStats(s, idx, et(2)).emBreve, true); eq(isEtapaUnlocked(s, idx, 2), true); eq(isEtapaUnlocked(s, idx, 3), true); });
test('E3 fechada abaixo de 60% da E1', () => eq(isEtapaUnlocked(feito(['a-l1-e1']), idx, 3), false));
test('etapa começada não fecha', () => eq(isEtapaUnlocked(feito(['b-l1-e1']), idx, 3), true));
test('modo livre abre tudo', () => eq(isEtapaUnlocked(livre(feito([])), idx, 3), true));
test('módulo planejado nunca abre', () => { eq(isModuleOpen(feito([]), idx, 'p1'), false); eq(isModuleOpen(feito([]), idx, 'a'), true); eq(isModuleOpen(feito([]), idx, 'b'), false); });
test('ids desconhecidos são ignorados', () => {
  const s = { ...feito(['a-l1-e1', 'sumiu-e9']), review: ['sumiu-e9', 'a-l1-e1'] };
  eq(doneCount(s, idx), 1); eq(reviewQueue(s, idx).join(), 'a-l1-e1');
});
test('continuar pula opcional e planejado', () => { eq(passo(feito(['a-l1-e1'])), 'a-l1'); eq(passo(feito(['a-l1-e1', 'a-l1-e2'])), 'projeto:a'); });
test('continuar chega na E3 passando pela E2 em breve', () => eq(passo(projetoFeito(feito(['a-l1-e1', 'a-l1-e2']), 'a-p')), 'b-l1'));
test('continuar fica na lição pendente da E1', () => eq(passo(feito(['a-l1-e1'])), 'a-l1'));

// ── Com o conteúdo de verdade (IDX): as Etapas 3 e 4 já têm módulos escritos; a 5 só tem módulos "em breve" e fica entre a 4 e a 6 ──
const etReal = (n: number) => IDX.conteudo.etapas.find((e) => e.num === n)!;
const escritosObrigatorios = (n: number): WrittenModule[] =>
  etReal(n).modulos.map((id) => IDX.modules.get(id)!).filter((m): m is WrittenModule => !m.planned && !m.opcional);
const exerciciosObrigatorios = (n: number): string[] =>
  escritosObrigatorios(n).flatMap((m) => m.lessons.filter((l) => !l.opcional).flatMap((l) => l.exercises.map((e) => e.id)));
// Os primeiros exercícios obrigatórios da etapa, quantos bastam para `faltando` abaixo de 60% (0 = exatamente o mínimo).
const minimo = (n: number, faltando = 0): string[] => {
  const total = etapaStats(defaultState(), IDX, etReal(n)).total;
  return exerciciosObrigatorios(n).slice(0, Math.ceil(total * UNLOCK_PCT) - faltando);
};

test('conteúdo real: a Etapa 5 só tem módulos em breve, e as 1, 2, 3, 4 e 6 têm módulos escritos', () => {
  eq(etapaStats(defaultState(), IDX, etReal(5)).emBreve, true, 'etapa 5');
  for (const n of [1, 2, 3, 4, 6]) ok(escritosObrigatorios(n).length > 0, `etapa ${n}`);
});
test('conteúdo real: Etapas 1 e 2 com 60% abrem a Etapa 3, e a 3 em 0% mantém as 4 a 6 fechadas', () => {
  const s = feito([...minimo(1), ...minimo(2)]);
  for (const n of [1, 2]) ok(etapaStats(s, IDX, etReal(n)).pct >= UNLOCK_PCT, `etapa ${n}`);
  eq(isEtapaUnlocked(s, IDX, 3), true);
  for (const n of [4, 5, 6]) eq(isEtapaUnlocked(s, IDX, n), false, `etapa ${n}`);
});
test('conteúdo real: Etapas 1 a 3 com 60% abrem a Etapa 4, e a 4 em 0% mantém as 5 e 6 fechadas', () => {
  const s = feito([...minimo(1), ...minimo(2), ...minimo(3)]);
  for (const n of [1, 2, 3]) ok(etapaStats(s, IDX, etReal(n)).pct >= UNLOCK_PCT, `etapa ${n}`);
  eq(isEtapaUnlocked(s, IDX, 4), true);
  for (const n of [5, 6]) eq(isEtapaUnlocked(s, IDX, n), false, `etapa ${n}`);
  eq(isModuleOpen(s, IDX, 'm04'), false);
});
test('conteúdo real: Etapas 1 a 4 com 60% abrem a Etapa 6, passando pela 5 em breve', () => {
  const s = feito([...minimo(1), ...minimo(2), ...minimo(3), ...minimo(4)]);
  for (const n of [1, 2, 3, 4]) ok(etapaStats(s, IDX, etReal(n)).pct >= UNLOCK_PCT, `etapa ${n}`);
  for (const n of [2, 3, 4, 5, 6]) eq(isEtapaUnlocked(s, IDX, n), true, `etapa ${n}`);
  eq(isModuleOpen(s, IDX, 'm04'), true);
  eq(isEtapaUnlocked(s, IDX, 7), false); // a 6 ainda está em 0%
});
test('conteúdo real: Etapa 2 um exercício abaixo de 60% mantém as Etapas 3 a 6 fechadas', () => {
  const s = feito([...minimo(1), ...minimo(2, 1)]);
  ok(etapaStats(s, IDX, etReal(2)).pct < UNLOCK_PCT);
  for (const n of [3, 4, 5, 6]) eq(isEtapaUnlocked(s, IDX, n), false, `etapa ${n}`);
  eq(isModuleOpen(s, IDX, 'm04'), false);
});
test('conteúdo real: Etapa 3 um exercício abaixo de 60% mantém as Etapas 4 a 6 fechadas', () => {
  const s = feito([...minimo(1), ...minimo(2), ...minimo(3, 1)]);
  ok(etapaStats(s, IDX, etReal(3)).pct < UNLOCK_PCT);
  for (const n of [4, 5, 6]) eq(isEtapaUnlocked(s, IDX, n), false, `etapa ${n}`);
  eq(isModuleOpen(s, IDX, 'm04'), false);
});
test('conteúdo real: com as Etapas 1 e 2 completas, "Continuar" vai para a Etapa 3', () => {
  let s = feito([...exerciciosObrigatorios(1), ...exerciciosObrigatorios(2)]);
  for (const m of [...escritosObrigatorios(1), ...escritosObrigatorios(2)]) if (m.project) s = projetoFeito(s, m.project.id);
  const p = nextStep(s, IDX);
  eq(p && p.module.id, escritosObrigatorios(3)[0]!.id);
  eq(IDX.etapaOf.get(p!.module.id)!.num, 3);
});
test('conteúdo real: com as Etapas 1 a 3 completas, "Continuar" vai para a Etapa 4', () => {
  let s = feito([...exerciciosObrigatorios(1), ...exerciciosObrigatorios(2), ...exerciciosObrigatorios(3)]);
  for (const m of [...escritosObrigatorios(1), ...escritosObrigatorios(2), ...escritosObrigatorios(3)]) if (m.project) s = projetoFeito(s, m.project.id);
  const p = nextStep(s, IDX);
  eq(p && p.module.id, escritosObrigatorios(4)[0]!.id);
  eq(IDX.etapaOf.get(p!.module.id)!.num, 4);
});
test('conteúdo real: com as Etapas 1 a 4 completas, "Continuar" pula a 5 e vai para a 6', () => {
  const etapas = [1, 2, 3, 4];
  let s = feito(etapas.flatMap(exerciciosObrigatorios));
  for (const m of etapas.flatMap(escritosObrigatorios)) if (m.project) s = projetoFeito(s, m.project.id);
  const p = nextStep(s, IDX);
  eq(p && p.module.id, escritosObrigatorios(6)[0]!.id);
  eq(IDX.etapaOf.get(p!.module.id)!.num, 6);
});
