import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { defaultState } from '../src/engine/state.ts';
import type { Progress } from '../src/engine/state.ts';
import { checkAchievements } from '../src/engine/achievements.ts';
import { registerProjectReview, resetProgress, selfCompleteProject, setProjectCheck, solve } from '../src/engine/progress.ts';
import { IDX_MINI as idx } from './fixtures/conteudo-mini.ts';

const now = new Date('2026-12-02T10:00');
const vazio = (): Progress => defaultState();
const primeira = { firstTry: true, revealed: false };
const feito = (ids: string[]): Progress => {
  const s = defaultState();
  for (const id of ids) s.done[id] = { at: 1, firstTry: true, revealed: false };
  return s;
};
const fb = (aprovado: boolean) => ({ aprovado, nota: aprovado ? 9 : 4 });

test('desafio de primeira: 40 XP e evento', () => {
  const r = solve(vazio(), idx, 'a-l1-e2', 'normal', primeira, now);
  eq(r.state.xp, 40); ok(r.events.some((e) => e.kind === 'xp' && e.amount === 40)); eq(r.state.xpByDay['2026-12-02'], 40);
});
test('revelar: 0 XP e vai para a revisão', () => {
  const r = solve(vazio(), idx, 'a-l1-e2', 'normal', { firstTry: false, revealed: true }, now);
  eq(r.state.xp, 0); eq(r.state.review.join(), 'a-l1-e2');
});
test('lição perfeita dá 30 de bônus', () => {
  let s = solve(vazio(), idx, 'a-l1-e1', 'normal', primeira, now).state;
  s = solve(s, idx, 'a-l1-e2', 'normal', primeira, now).state;
  eq(s.xp, 10 + 40 + 30); eq(s.lessonsDone['a-l1'].perfect, true);
});
test('módulo fecha sem a lição opcional', () => {
  const s0 = feito(['a-l1-e1', 'a-l1-e2']);
  const r = selfCompleteProject(s0, idx, 'a', 'codigo', now);
  ok(r.state.modulesDone.a); eq(r.state.xp, 100 + 100);
});
test('acerto na revisão: +3, sai da fila, reviewCleared+1', () => {
  const s0 = { ...feito(['a-l1-e1']), review: ['a-l1-e1'] };
  const r = solve(s0, idx, 'a-l1-e1', 'review', primeira, now);
  eq(r.state.xp, 3); eq(r.state.review, []); eq(r.state.reviewCleared, 1);
});
test('prática não dá XP', () => {
  const r = solve(vazio(), idx, 'a-l1-e2', 'practice', primeira, now);
  eq(r.state.xp, 0); eq(r.state.done, {});
});
test('projeto aprovado pelo Claude: +150 e by claude', () => {
  const r = registerProjectReview(vazio(), idx, 'a', 'codigo', fb(true), now);
  eq(r.state.xp, 150); eq(r.state.projects['a-p'].by, 'claude'); eq(r.state.projects['a-p'].done, true);
  eq(r.state.projects['a-p'].code, 'codigo'); ok(r.state.achievements.projeto);
});
test('projeto reprovado guarda feedback e conta revisões', () => {
  const r = registerProjectReview(vazio(), idx, 'a', 'codigo', fb(false), now);
  eq(r.state.projects['a-p'].done, undefined); eq(r.state.projects['a-p'].reviews, 1);
  eq(r.state.projects['a-p'].feedback, fb(false)); eq(r.state.xp, 0);
});
test('subir de nível emite levelUp', () => {
  const r = solve({ ...vazio(), xp: 90 }, idx, 'a-l1-e2', 'normal', primeira, now);
  const e = r.events.find((x) => x.kind === 'levelUp');
  ok(e && e.kind === 'levelUp' && e.n === 2);
});
test('meta diária emite meta uma vez', () => {
  const s = vazio(); s.settings.dailyGoal = 30;
  const a = solve(s, idx, 'a-l1-e2', 'normal', primeira, now);
  eq(a.events.filter((e) => e.kind === 'meta').length, 1);
  const b = solve(a.state, idx, 'b-l1-e2', 'normal', primeira, now);
  eq(b.events.filter((e) => e.kind === 'meta').length, 0);
});
test('conquista da etapa só sem em breve', () => {
  const e3 = solve(feito(['b-l1-e1']), idx, 'b-l1-e2', 'normal', primeira, now).state;
  ok(e3.achievements['etapa-3']);
  const e1 = selfCompleteProject(feito(['a-l1-e1', 'a-l1-e2']), idx, 'a', '', now).state;
  eq(e1.achievements['etapa-1'], undefined);
});
test('resetProgress mantém settings', () => {
  const s = vazio(); s.settings.freeMode = true; s.xp = 500;
  const r = resetProgress(s);
  eq(r.settings.freeMode, true); eq(r.xp, 0);
});
test('solve não muta o estado de entrada', () => {
  const s = vazio(); const antes = structuredClone(s);
  solve(s, idx, 'a-l1-e2', 'normal', primeira, now);
  eq(s, antes);
});
test('setProjectCheck não muta a entrada', () => {
  const s = vazio(); const r = setProjectCheck(s, 'a-p', 1, true);
  eq(r.projects['a-p'].checks, { 1: true }); eq(s.projects, {});
});
test('checkAchievements não muta a entrada', () => {
  const s = feito(['a-l1-e1']); const antes = structuredClone(s);
  const r = checkAchievements(s, idx, now);
  eq(s, antes); ok(r.state.achievements.primeiro);
});
