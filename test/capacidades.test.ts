import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { avisoFalta, capacidadesDe, capacidadesDoServidor, faltamPara } from '../src/formats/capacidades.ts';
import type { Exercise } from '../src/content/schema.ts';

const apoio = { nivel: 1 as const, refs: [] };
const desafio: Exercise = { id: 'd', type: 'desafio', prompt: 'p', starter: '', tests: '', solution: '', ...apoio };
const exemploBase = { id: 'e', type: 'exemplo' as const, ...apoio };
const exemplo: Exercise = { ...exemploBase, code: '1' };
const quiz: Exercise = { id: 'q', type: 'quiz', q: '?', options: ['a', 'b'], answer: 0, ...apoio };
const lacuna: Exercise = { id: 'l', type: 'lacuna', code: '', answers: [], ...apoio };

test('desafio precisa de node', () => eq(capacidadesDe(desafio).join(), 'node'));
test('exemplo sem execução não precisa de nada', () => eq(capacidadesDe({ ...exemplo, noExec: true } as Exercise).length, 0));
test('exemplo executável precisa de node', () => eq(capacidadesDe(exemplo).join(), 'node'));
test('quiz e lacuna não precisam de nada', () => {
  eq(capacidadesDe(quiz).length, 0);
  eq(capacidadesDe(lacuna).length, 0);
});
test('exemplo com tela precisa da tela', () => eq(capacidadesDe({ ...exemploBase, tela: [{ nome: 'index.html', codigo: '<p>' }] }).join(), 'tela'));

// O desafio TS confere os tipos no tsc antes de rodar no Node. Exemplo e saída TS só rodam no Node na página
// (os tipos deles o verificador confere), e a lacuna não roda nada.
const desafioTs: Exercise = { ...desafio, lang: 'ts' };
test('desafio TS precisa de node e tsc', () => eq(capacidadesDe(desafioTs), ['node', 'tsc']));
test('exemplo, saída e lacuna TS não pedem o tsc', () => {
  eq(capacidadesDe({ ...exemplo, lang: 'ts' } as Exercise), ['node']);
  eq(capacidadesDe({ id: 's', type: 'saida', lang: 'ts', code: '1', answer: '1', ...apoio }), ['node']);
  eq(capacidadesDe({ ...lacuna, lang: 'ts' } as Exercise), []);
});
test('faltamPara: servidor sem o tsc deixa o desafio TS só com o aviso', () => {
  eq(faltamPara(desafioTs, ['node', 'tela']), ['tsc']);
  eq(faltamPara(desafioTs, capacidadesDoServidor({ node: 'v24.22.0' })), ['tsc']);
  eq(faltamPara(desafioTs, ['node', 'tsc', 'tela']), []);
  eq(faltamPara(desafioTs, null), []);
  // o desafio JS não muda
  eq(faltamPara(desafio, ['node', 'tela']), []);
  ok(avisoFalta(['tsc']).includes('o TypeScript'), avisoFalta(['tsc']));
});

// O cartão só monta o executor (a prévia, os testes) quando nada falta; null é o servidor que ainda não respondeu.
const tela: Exercise = { id: 't', type: 'tela', prompt: 'p', tests: '', arquivos: [{ nome: 'index.html', starter: '', solucao: '' }], ...apoio };
const exemploTela: Exercise = { ...exemploBase, tela: [{ nome: 'index.html', codigo: '<p>' }] };
test('faltamPara: servidor sem a tela (iniciado antes da atualização) deixa a tela e o exemplo de página sem executor', () => {
  eq(faltamPara(tela, ['node']), ['tela']);
  eq(faltamPara(exemploTela, ['node']), ['tela']);
  eq(faltamPara(desafio, ['node']), []);
});
test('faltamPara: com tudo, ou antes de o servidor responder, nada falta', () => {
  eq(faltamPara(tela, ['node', 'tela']), []);
  eq(faltamPara(tela, null), []);
});
test('health sem capacidades (o server.js de antes da etapa) vale como só node', () => {
  const healthAntigo = { ok: true, node: 'v24.22.0', platform: 'darwin', dataFile: 'data/progress.json' };
  const antigo = capacidadesDoServidor(healthAntigo);
  eq(antigo, ['node']);
  // com ele, o desafio de Node continua montado; tela e exemplo de página mostram o aviso
  eq(faltamPara(desafio, antigo), []);
  eq(faltamPara(tela, antigo), ['tela']);
  eq(faltamPara(exemploTela, antigo), ['tela']);
  eq(capacidadesDoServidor({ node: 'v24.22.0', capacidades: ['node', 'tela'] }), ['node', 'tela']);
});
test('o aviso diz o que fazer: reiniciar o npm run dev ou instalar o que falta', () => {
  const aviso = avisoFalta(['tela']);
  ok(aviso.includes('a prévia de páginas'), aviso);
  ok(aviso.includes('`npm run dev`') && aviso.includes('`npm install`'), aviso);
});
