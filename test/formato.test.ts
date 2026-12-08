import { test } from 'node:test';
import { deepStrictEqual as eq } from 'node:assert/strict';
import { pct } from '../src/web/ui/formato.ts';

// A porcentagem da jornada arredonda para baixo: 59,76% aparece como 59%, e não como os 60% que liberam a etapa
// seguinte (stats.ts confere pct >= 0,6). O epsilon segura a conta de ponto flutuante: 0,29 * 100 é 28,999…
test('pct: arredonda para baixo, sem perder um ponto na conta de ponto flutuante', () => {
  eq(pct(0.5976), '59%');
  eq(pct(0.6), '60%');
  eq(pct(0.29), '29%');
  eq(pct(0.57), '57%');
  eq(pct(7 / 12), '58%');
  eq(pct(0.999), '99%');
  eq([pct(0), pct(1)], ['0%', '100%']);
});
