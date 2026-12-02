import { test } from 'node:test';
import assert, { deepStrictEqual as eq } from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { migrate, escolherEstadoInicial } from '../src/engine/state.ts';

const fixture = (): Record<string, any> => JSON.parse(readFileSync(new URL('./fixtures/progress-v1.json', import.meta.url), 'utf8'));

test('migrate preserva tudo da v1', () => {
  const v1 = fixture(); const s = migrate(v1);
  const sv = s as unknown as Record<string, unknown>;
  for (const k of Object.keys(v1)) if (k !== 'settings' && k !== 'v') assert.deepEqual(sv[k], v1[k], k);
  eq(s.v, 2); eq(s.settings.dailyGoal, 60); eq(s.settings.sidebarCollapsed, false);
});
test('migrate é idempotente', () => assert.deepEqual(migrate(migrate(fixture())), migrate(fixture())));
test('backup inválido lança erro', () => { assert.throws(() => migrate(null)); assert.throws(() => migrate({ xp: '10' })); assert.throws(() => migrate('texto')); });
test('disco com falha nunca é sobrescrito', () => {
  const r = escolherEstadoInicial({ disco: null, discoFalhou: true, lsV1: null, lsV2: { ...fixture(), updatedAt: 5 } });
  eq(r.gravarNoDisco, false); eq(r.state.updatedAt, 5);
});
test('disco inválido não é sobrescrito', () => {
  const r = escolherEstadoInicial({ disco: { v: 2, xp: '10' }, discoFalhou: false, lsV1: null, lsV2: { ...fixture(), updatedAt: 9 } });
  eq(r.gravarNoDisco, false); eq(r.state.updatedAt, 9);
});
test('disco v2 vencedor não é regravado', () => {
  const r = escolherEstadoInicial({ disco: { ...fixture(), v: 2, updatedAt: 9 }, discoFalhou: false, lsV1: { ...fixture(), updatedAt: 1 }, lsV2: null });
  eq(r.gravarNoDisco, false);
});
test('updatedAt inválido vira 0', () => { eq(migrate({ ...fixture(), updatedAt: 'abc' }).updatedAt, 0); });
test('backup com campos de tipo errado: cada um volta ao padrão e o xp fica', () => {
  const s = migrate({ xp: 120, done: null, lessonsDone: 'x', review: 5, settings: { dailyGoal: 'muito' } });
  eq(s.xp, 120);
  eq(s.done, {});
  eq(s.lessonsDone, {});
  eq(s.review, []);
  eq(s.settings, { freeMode: false, dailyGoal: 60, sidebarCollapsed: false });
  eq(Object.keys(s.done), []); // o que a tela faz primeiro com o progresso (Object.keys(null) dava tela branca)
});
test('mapas, contadores e ajustes de tipo errado voltam ao padrão; os campos válidos passam como vieram', () => {
  const v1 = fixture();
  const s = migrate({
    ...v1, attempts: [1, 2], xpByDay: 'ontem', achievements: 7, modulesDone: true, projects: null, drafts: [],
    reviewCleared: '2', firstTryRun: null, bestFirstTryRun: {}, updatedAt: Infinity,
    settings: { freeMode: 'sim', dailyGoal: 80, sidebarCollapsed: 1, extra: 'fica' },
  });
  eq([s.attempts, s.xpByDay, s.achievements, s.modulesDone, s.projects, s.drafts], [{}, {}, {}, {}, {}, {}]);
  eq([s.reviewCleared, s.firstTryRun, s.bestFirstTryRun, s.updatedAt], [0, 0, 0, 0]);
  eq(s.settings, { freeMode: false, dailyGoal: 80, sidebarCollapsed: false, extra: 'fica' } as typeof s.settings);
  eq([s.xp, s.done, s.review, s.lessonsDone], [v1.xp, v1.done, v1.review, v1.lessonsDone]);
});
test('settings que não é objeto vira o padrão', () => {
  for (const settings of ['abc', null, [true], 3]) eq(migrate({ xp: 1, settings }).settings, { freeMode: false, dailyGoal: 60, sidebarCollapsed: false });
});
test('erro de backup inválido tem mensagem', () => { assert.throws(() => migrate(null), /backup inválido/); });
test('tudo vazio dá o padrão sem gravar', () => { const r = escolherEstadoInicial({ disco: null, discoFalhou: false, lsV1: null, lsV2: null }); eq(r.gravarNoDisco, false); eq(r.state.xp, 0); });
test('disco v1 é escolhido e regravado como v2', () => { const r = escolherEstadoInicial({ disco: fixture(), discoFalhou: false, lsV1: null, lsV2: null }); eq(r.state.xp, 275); eq(r.gravarNoDisco, true); });
test('navegador mais novo ganha e vai para o disco', () => {
  const r = escolherEstadoInicial({ disco: { ...fixture(), v: 2, updatedAt: 1 }, discoFalhou: false, lsV1: { ...fixture(), xp: 300, updatedAt: 9 }, lsV2: null });
  eq(r.state.xp, 300); eq(r.gravarNoDisco, true);
});
