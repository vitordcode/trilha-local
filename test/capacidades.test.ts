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

// Todo exercício TS que roda no Node (desafio, exemplo, saída) pede também o tsc: o typescript é dependência do
// projeto, então um servidor com tsc é um servidor da Etapa 3 em diante. Um de antes rodaria o TS como .mjs e
// mostraria um SyntaxError, sem dizer que é só reiniciar. A lacuna não roda nada, e o exemplo sem execução também não.
const desafioTs: Exercise = { ...desafio, lang: 'ts' };
const exemploTs = { ...exemplo, lang: 'ts' } as Exercise;
const saidaTs: Exercise = { id: 's', type: 'saida', lang: 'ts', code: '1', answer: '1', ...apoio };
test('desafio, exemplo e saída TS precisam de node e tsc', () => {
  eq(capacidadesDe(desafioTs), ['node', 'tsc']);
  eq(capacidadesDe(exemploTs), ['node', 'tsc']);
  eq(capacidadesDe(saidaTs), ['node', 'tsc']);
});
test('lacuna TS e exemplo TS sem execução não pedem nada', () => {
  eq(capacidadesDe({ ...lacuna, lang: 'ts' } as Exercise), []);
  eq(capacidadesDe({ ...exemplo, lang: 'ts', noExec: true } as Exercise), []);
});
test('faltamPara: servidor sem o tsc deixa o desafio, o exemplo e a saída TS só com o aviso', () => {
  for (const ex of [desafioTs, exemploTs, saidaTs]) {
    eq(faltamPara(ex, ['node', 'tela']), ['tsc']);
    eq(faltamPara(ex, capacidadesDoServidor({ node: 'v24.22.0' })), ['tsc']);
    eq(faltamPara(ex, ['node', 'tsc', 'tela']), []);
    eq(faltamPara(ex, null), []);
  }
  // os de JS não mudam
  eq(faltamPara(desafio, ['node', 'tela']), []);
  eq(faltamPara(exemplo, ['node', 'tela']), []);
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
// Tela e exemplo de página com React (ou Tailwind) passam pela montagem do servidor: um servidor de antes da Etapa 4
// não a anuncia, e o cartão pede o reinício em vez de mostrar um iframe que não monta.
test('tela e exemplo React ou Tailwind pedem a tela e a montagem', () => {
  const telaReact: Exercise = { ...tela, stack: 'react' };
  eq(capacidadesDe(telaReact), ['tela', 'build']);
  eq(capacidadesDe({ ...telaReact, tailwind: true }), ['tela', 'build']);
  eq(capacidadesDe({ ...tela, tailwind: true }), ['tela', 'build']);
  eq(capacidadesDe({ ...exemploTela, stack: 'react' } as Exercise), ['tela', 'build']);
  eq(capacidadesDe({ ...exemploTela, tailwind: true } as Exercise), ['tela', 'build']);
  // as de HTML seguem só com a tela
  eq(capacidadesDe({ ...tela, stack: 'html' }), ['tela']);
  eq(capacidadesDe(exemploTela), ['tela']);
  eq(faltamPara(telaReact, ['node', 'tsc', 'tela']), ['build']);
  eq(faltamPara(tela, ['node', 'tsc', 'tela']), []);
});
// A tela com tipos: true passa os .ts e .tsx pelo tsc do servidor. Sem o tsc (o executável nativo que faltou no
// npm install), o cartão mostra o aviso logo de cara, como no desafio TS, em vez de um fatal só ao rodar os testes.
test('tela React com tipos pede também o tsc', () => {
  const telaTipos: Exercise = { ...tela, stack: 'react', tipos: true, arquivos: [{ nome: 'main.tsx', starter: '', solucao: '' }] };
  eq(capacidadesDe(telaTipos), ['tela', 'build', 'tsc']);
  eq(faltamPara(telaTipos, ['node', 'tela', 'build']), ['tsc']);
  eq(faltamPara(telaTipos, ['node', 'tela', 'build', 'tsc']), []);
  ok(avisoFalta(faltamPara(telaTipos, ['node', 'tela', 'build'])).includes('o TypeScript'));
  // sem tipos, nada muda
  eq(capacidadesDe({ ...telaTipos, tipos: false }), ['tela', 'build']);
  eq(capacidadesDe({ ...tela, stack: 'react' }), ['tela', 'build']);
});
test('o aviso diz o nome da montagem de React e Tailwind', () => {
  const aviso = avisoFalta(['tela', 'build']);
  ok(aviso.includes('a prévia de páginas, a montagem de React e Tailwind'), aviso);
});
