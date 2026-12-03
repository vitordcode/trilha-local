import { test } from 'node:test';
import { deepStrictEqual as eq } from 'node:assert/strict';
import { TIPOS } from '../lib/tipos-tsc.js';
import { erroDoResultado } from '../src/web/exercise/resultado.ts';

// O que a lista de resultados (Resultados, em partes.tsx) mostra depois do nome de cada teste.

test('o nome do resultado do tsc é um só, no runner e na página', () => eq(TIPOS, 'Tipos (tsc)'));

test('erro de JS com quebra de linha fica inteiro ao lado do nome, como sempre foi', () => {
  // o writeJsonAtomic (node-real.ts): o eq põe a string com as quebras de linha na mensagem
  const error = 'esperado {\n  "n": 1\n}\n, recebido {"n":1}';
  eq(erroDoResultado({ name: 'grava o JSON formatado', pass: false, error }), { aoLado: ` — ${error}` });
  eq(erroDoResultado({ name: 'soma', pass: false, error: 'esperado 3, recebido 4' }), { aoLado: ' — esperado 3, recebido 4' });
  eq(erroDoResultado({ name: 'soma', pass: false }), { aoLado: ' — ' });
  eq(erroDoResultado({ name: 'soma', pass: true }), { aoLado: '' });
});

test('só o "Tipos (tsc)" põe os erros embaixo do nome, um por linha', () => {
  const error = "seu-codigo.ts:3:41 — o parâmetro precisa de um tipo (TS7006: …)\ntestes.ts:7:22 — criarTarefa devolve uma Tarefa (TS2344: …)";
  eq(erroDoResultado({ name: TIPOS, pass: false, error }), {
    embaixo: ['seu-codigo.ts:3:41 — o parâmetro precisa de um tipo (TS7006: …)', 'testes.ts:7:22 — criarTarefa devolve uma Tarefa (TS2344: …)'],
  });
  eq(erroDoResultado({ name: TIPOS, pass: false, error: 'seu-codigo.ts:1:1 — x' }), { embaixo: ['seu-codigo.ts:1:1 — x'] });
  eq(erroDoResultado({ name: TIPOS, pass: true }), { aoLado: '' });
  // um teste do aluno com o mesmo jeito de erro, mas outro nome, fica como os outros
  eq(erroDoResultado({ name: 'Tipos', pass: false, error: 'a\nb' }), { aoLado: ' — a\nb' });
});
