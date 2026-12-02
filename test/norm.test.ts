import { test } from 'node:test';
import { deepStrictEqual as eq } from 'node:assert/strict';
import { normLines, normResposta } from '../src/formats/norm.ts';

test('normResposta: aspas, espaços em volta de pontuação e ; no fim', () => {
  eq(normResposta(' process.argv [ 2 ] ;'), 'process.argv[2]');
  eq(normResposta('"oi"'), normResposta("'oi'"));
  eq(normResposta('a  +  b'), 'a+b');
});

test('normLines: aparas e sem linhas vazias', () => eq(normLines('  2 \r\n\nMaria\n'), ['2', 'Maria']));
