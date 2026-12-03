import { test } from 'node:test';
import { deepStrictEqual as eq } from 'node:assert/strict';
import { runChallenge } from '../lib/runner.js';
import { FONTE_DO_ALUNO } from '../src/content/helpers.ts';

// O $fonte dos desafios TS que conferem um construto no código do aluno (src/content/helpers.ts), rodando como roda
// num desafio: nos testes do desafio.ts, conferido pelo tsc strict e lendo o seu-codigo.ts da pasta da execução.
const CODIGO = [
  "export const url = 'https://exemplo.dev/a'; // comentário de linha",
  'export const dupla = "http://b.dev"; /* bloco na linha */ export const depois = 1;',
  'export const crase = `veja // isto`;',
  "export const escapada = 'it\\'s // ainda texto';",
  'export const re = /https?:\\/\\//;',
  '/* bloco',
  '   em duas linhas */',
  'export const fim = 2; // outro comentário',
].join('\n');

// Cada comentário de bloco vira um espaço (como o JavaScript o lê); o de linha some até o fim da linha.
const SEM_COMENTARIOS = [
  "export const url = 'https://exemplo.dev/a'; ",
  'export const dupla = "http://b.dev";   export const depois = 1;',
  'export const crase = `veja // isto`;',
  "export const escapada = 'it\\'s // ainda texto';",
  'export const re = /https?:\\/\\//;',
  ' ',
  'export const fim = 2; ',
].join('\n');

test('$fonte: o // dentro de aspas, crases e regex fica; os comentários de linha e de bloco saem', async () => {
  const tests = `import * as $fs from 'node:fs';
${FONTE_DO_ALUNO}

test('o // dentro de um texto fica', () => {
  const f = $fonte();
  for (const t of ["'https://exemplo.dev/a'", '"http://b.dev"', '\`veja // isto\`', "'it\\\\'s // ainda texto'", '/https?:\\\\/\\\\//']) ok(f.includes(t), 'sumiu: ' + t + ' de ' + JSON.stringify(f));
});
test('o comentário de linha sai', () => {
  const f = $fonte();
  ok(!f.includes('comentário de linha') && !f.includes('outro comentário'), JSON.stringify(f));
});
test('o comentário de bloco sai', () => {
  const f = $fonte();
  ok(!f.includes('bloco') && !f.includes('em duas linhas'), JSON.stringify(f));
});
test('o resto fica igual', () => eq($fonte(), ${JSON.stringify(SEM_COMENTARIOS)}));`;
  const r = await runChallenge({ code: CODIGO, tests, lang: 'ts' });
  eq(r.fatal, undefined, JSON.stringify(r));
  eq(r.results, [
    { name: 'Tipos (tsc)', pass: true },
    { name: 'o // dentro de um texto fica', pass: true },
    { name: 'o comentário de linha sai', pass: true },
    { name: 'o comentário de bloco sai', pass: true },
    { name: 'o resto fica igual', pass: true },
  ], JSON.stringify(r.results, null, 2));
});
