import { test } from 'node:test';
import { deepStrictEqual as eq } from 'node:assert/strict';
import { defaultState } from '../src/engine/state.ts';
import type { Progress } from '../src/engine/state.ts';
import { doneCount, etapaStats, isEtapaUnlocked, isModuleOpen, lessonStats, moduleStats, nextStep, reviewQueue } from '../src/engine/stats.ts';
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
