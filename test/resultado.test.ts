import { test } from 'node:test';
import { deepStrictEqual as eq } from 'node:assert/strict';
import { TIPOS } from '../lib/tipos-tsc.js';
import { erroDoResultado, textoDoFatal } from '../src/web/exercise/resultado.ts';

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

// O fatal do código do aluno vem com "Seu código não rodou:"; o da trilha (infra: o servidor que não respondeu, a
// montagem que caiu, o tsc que falta ou passou do tempo, o Tailwind que passou do tempo) vem como está: a frase já diz
// o que houve, e o prefixo culparia o código.
test('textoDoFatal: o prefixo "Seu código não rodou:" só no fatal do aluno', () => {
  eq(textoDoFatal({ fatal: 'ReferenceError: x is not defined', logs: [] }), 'Seu código não rodou: ReferenceError: x is not defined');
  eq(textoDoFatal({ fatal: 'o projeto não montou: App.tsx:4:1 — erro de sintaxe: …', logs: [] }), 'Seu código não rodou: o projeto não montou: App.tsx:4:1 — erro de sintaxe: …');
  for (const fatal of [
    'O TypeScript (tsc) não está instalado: rode npm install na pasta da trilha.',
    'Tempo esgotado (10 s) na conferência de tipos: o tsc não terminou. Tente de novo.',
    'Tempo esgotado (10 s) na montagem do CSS: o Tailwind não terminou. Tente de novo.',
    'Não consegui montar o projeto (Erro interno): o servidor local falhou ao montar; veja o terminal onde ele roda.',
    'A montagem parou de repente; isso costuma acontecer com código aninhado demais (milhares de níveis de tags, parênteses ou operações). Simplifique o trecho e rode de novo.',
    'Não consegui falar com o servidor local (Failed to fetch). Ele está rodando?',
  ]) eq(textoDoFatal({ fatal, infra: true, logs: [] }), fatal);
  eq(textoDoFatal({ results: [], logs: [] }), undefined);
});
