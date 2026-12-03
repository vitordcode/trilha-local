import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import type { ChallengeResult } from '../lib/runner.d.ts';
import { TIPOS } from '../lib/tipos-tsc.js';
import { IDX } from '../src/content/index.ts';
import { promptDica } from '../src/formats/desafio/dica.ts';
import { desfecho } from '../src/formats/desafio/desfecho.ts';
import type { DesafioEx } from '../src/formats/desafio/schema.ts';

// ── O que uma execução dos testes vale (a View chama onSolve, onMiss ou nada) ──

const passou: ChallengeResult = { results: [{ name: 'a', pass: true }, { name: 'b', pass: true }], logs: [] };
const falhou: ChallengeResult = { results: [{ name: TIPOS, pass: false, error: 'seu-codigo.ts:1:7 — …' }, { name: 'a', pass: true }], logs: [] };
const fatalDoAluno: ChallengeResult = { fatal: 'seu-codigo.ts:1:19 — TS1109: Expression expected.', logs: [] };

test('desfecho: tudo passando resolve; teste que falha e fatal do aluno contam um erro', () => {
  eq(desfecho(passou, false), 'resolveu');
  eq(desfecho(falhou, false), 'errou');
  eq(desfecho(fatalDoAluno, false), 'errou');
  eq(desfecho({ results: [], logs: [] }, false), 'errou');
});

test('desfecho: a falha da trilha (infra) e o código inicial intocado não contam erro', () => {
  // o tsc que falta, que quebrou ou que passou do tempo (lib/runner.js) e o servidor fora do ar (a View)
  for (const fatal of [
    'O TypeScript (tsc) não está instalado: rode npm install na pasta da trilha.',
    'Não consegui conferir os tipos com o tsc: Error: o tsc quebrou',
    'Tempo esgotado (10 s) na conferência de tipos: o tsc não terminou. Tente de novo.',
    'Não consegui falar com o servidor local (Failed to fetch). Ele está rodando?',
  ]) eq(desfecho({ fatal, infra: true, logs: [] }, false), 'nada', fatal);
  eq(desfecho(falhou, true), 'nada');
  eq(desfecho(fatalDoAluno, true), 'nada');
  // o código inicial que já passa (não acontece no conteúdo, o verificador recusa) ainda resolve
  eq(desfecho(passou, true), 'resolveu');
});

// ── A dica do Claude ──

const desafio = (id: string) => {
  const hit = IDX.exercises.get(id);
  ok(hit && hit.ex.type === 'desafio', id);
  return hit.ex as DesafioEx & { files?: Record<string, string> };
};
const LINHA_TS = /TypeScript.*strict.*erasableSyntaxOnly.*\.ts.*import type/;

test('promptDica: desafio TS diz que o código é TypeScript e o que o tsc e o Node exigem', () => {
  const ts = promptDica(desafio('ts-02-l1-d1'), 'const x = 1;', null);
  ok(ts.includes('estudando TypeScript'), ts);
  ok(LINHA_TS.test(ts), ts);
  // no módulo de Node em TypeScript, a tecnologia é o Node.js, e o código continua sendo TypeScript
  const node = promptDica(desafio('m15-l1-d1'), 'const x = 1;', null);
  ok(node.includes('estudando Node.js'), node);
  ok(LINHA_TS.test(node), node);
  // o arquivo de apoio aparece com o nome .ts, ao lado do seu-codigo.ts
  ok(ts.includes('Arquivo de apoio tarefas.ts (somente leitura, na mesma pasta de seu-codigo.ts)'), ts);
});

test('promptDica: desafio JS não fala de TypeScript', () => {
  const js = promptDica(desafio('js-01-l1-d1'), 'const x = 1;', null);
  ok(!/TypeScript|tsc/.test(js), js);
  ok(js.includes('estudando JavaScript'), js);
});

test('promptDica: com o último resultado do mesmo código, os erros do "Tipos (tsc)" entram, um por linha', () => {
  const erros = [
    "seu-codigo.ts:3:7 — o valor não é do tipo que a variável, o campo ou o retorno pede (TS2322: Type 'string' is not assignable to type 'number'.)",
    'testes.ts:4:18 — filtrar recebe um Criterio: num teste Expect<Equal<…>>, o seu tipo não é o que o teste espera (TS2344: …)',
  ];
  const res: ChallengeResult = { results: [{ name: TIPOS, pass: false, error: erros.join('\n') }, { name: 'filtra', pass: true }], logs: [] };
  const p = promptDica(desafio('ts-02-l1-d1'), 'const x = 1;', res);
  ok(p.includes(`Erros de tipo (tsc) da última execução deste código:\n${erros[0]}\n${erros[1]}`), p);
  // num fatal do Node (um enum), os erros do tsc vêm na seção "Tipos (tsc):" do começo do stderr (lib/runner.js)
  const enumErro = "seu-codigo.ts:1:13 — o Node só apaga os tipos (type stripping): enum, namespace e parameter properties não rodam nele (TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled.)";
  const fatalNode: ChallengeResult = { fatal: 'O Node só apaga os tipos…', stderr: `${TIPOS}:\n${enumErro}\n\nseu-codigo.ts:1\nexport enum Cor { Azul }`, logs: [] };
  const comEnum = promptDica(desafio('ts-02-l1-d1'), 'export enum Cor { Azul }', fatalNode);
  ok(comEnum.includes(`Erros de tipo (tsc) da última execução deste código:\n${enumErro}\n\nDê UMA dica`), comEnum);
  // sem resultado, com os tipos passando ou com um fatal sem erros do tsc, a seção não aparece
  const tiposOk: ChallengeResult = { results: [{ name: TIPOS, pass: true }, { name: 'filtra', pass: false, error: 'x' }], logs: [] };
  for (const r of [null, tiposOk, fatalDoAluno]) ok(!promptDica(desafio('ts-02-l1-d1'), 'x', r).includes('Erros de tipo (tsc)'), JSON.stringify(r));
});
