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
test('tudo vazio dá o padrão sem gravar', () => { const r = escolherEstadoInicial({ disco: null, discoFalhou: false, lsV1: null, lsV2: null }); eq(r.gravarNoDisco, false); eq(r.state.xp, 0); });
test('disco v1 é escolhido e regravado como v2', () => { const r = escolherEstadoInicial({ disco: fixture(), discoFalhou: false, lsV1: null, lsV2: null }); eq(r.state.xp, 275); eq(r.gravarNoDisco, true); });
test('navegador mais novo ganha e vai para o disco', () => {
  const r = escolherEstadoInicial({ disco: { ...fixture(), v: 2, updatedAt: 1 }, discoFalhou: false, lsV1: { ...fixture(), xp: 300, updatedAt: 9 }, lsV2: null });
  eq(r.state.xp, 300); eq(r.gravarNoDisco, true);
});
