import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { checkTypes } from '../lib/runner.js';
import { CONTEUDO } from '../src/content/index.ts';
import { tsdoc } from '../src/content/refs.ts';
import type { Conteudo, Exercise, TecSlug, WrittenModule } from '../src/content/schema.ts';
import type { VerifyCtx } from '../src/formats/types.ts';
import { verificarEstrutura } from '../src/verificador/estrutura.ts';
import { verificarExecucao } from '../src/verificador/execucao.ts';

const escrito = (c: Conteudo, id: string) => c.modulos.find((m) => m.id === id) as WrittenModule;
const acha = (c: Conteudo, id: string) => {
  for (const m of c.modulos) if (!m.planned) for (const l of m.lessons) for (const e of l.exercises) if (e.id === id) return e;
  throw new Error(id);
};

function comExercicioDuplicado(): Conteudo {
  const c = structuredClone(CONTEUDO);
  const m = escrito(c, 'm01');
  m.lessons[1]!.exercises.push(structuredClone(m.lessons[0]!.exercises[0]!));
  return c;
}
function comRef(tec: TecSlug, url: string): Conteudo {
  const c = structuredClone(CONTEUDO);
  const m = escrito(c, 'm01');
  m.tecnologia = tec;
  m.lessons[0]!.exercises[0]!.refs[0]!.u = url;
  return c;
}
function semEtapa(id: string): Conteudo {
  const c = structuredClone(CONTEUDO);
  for (const e of c.etapas) e.modulos = e.modulos.filter((x) => x !== id);
  return c;
}
function comDicas(id: string, n: number): Conteudo {
  const c = structuredClone(CONTEUDO);
  const ex = acha(c, id);
  ex.dicas = ex.dicas!.slice(0, n);
  return c;
}

test('conteúdo real sem problemas de estrutura', () => eq(verificarEstrutura(CONTEUDO), []));
test('id repetido', () => ok(verificarEstrutura(comExercicioDuplicado()).some((p) => /repetido/.test(p.msg))));
test('ref fora das fontes da tecnologia', () => ok(verificarEstrutura(comRef('react', 'https://nodejs.org/api/fs.html')).some((p) => /fonte/.test(p.msg))));
test('ref http é recusada', () => ok(verificarEstrutura(comRef('node', 'http://nodejs.org/api/fs.html')).some((p) => /fonte/.test(p.msg))));
test('tsdoc monta a ref do handbook do TypeScript, aceita nas fontes de TS', () => {
  const ref = tsdoc('2/narrowing.html', 'Narrowing')('typeof');
  eq(ref, { t: 'TypeScript · Narrowing', u: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html', busca: 'typeof' });
  eq(verificarEstrutura(comRef('ts', ref.u)).filter((p) => p.msg.includes(ref.u)), []);
});
test('módulo fora das etapas', () => ok(verificarEstrutura(semEtapa('m03')).some((p) => /etapa/.test(p.msg))));
test('módulo em duas etapas', () => {
  const c = structuredClone(CONTEUDO);
  c.etapas[1]!.modulos.push(c.etapas[0]!.modulos[0]!);
  ok(verificarEstrutura(c).some((p) => /etapa/.test(p.msg)));
});
test('etapa citando módulo inexistente', () => {
  const c = structuredClone(CONTEUDO);
  c.etapas[0]!.modulos.push('zz99');
  ok(verificarEstrutura(c).some((p) => /etapa/.test(p.msg)));
});
test('desafio com 2 dicas', () => ok(verificarEstrutura(comDicas('m02-l1-e4', 2)).some((p) => /3 dicas/.test(p.msg))));

const telaCom = (id: string, dicas: number): Exercise => ({
  id, type: 'tela', prompt: 'p', tests: 't', nivel: 2, contexto: 'c', refs: [{ t: 'label', u: 'https://developer.mozilla.org/pt-BR/docs/Web/HTML/Element/label' }],
  dicas: Array.from({ length: dicas }, (_, i) => `dica ${i + 1}`),
  arquivos: [{ nome: 'index.html', starter: '<p>', solucao: '<p>ok</p>' }],
});
function comTelaEm(id: string, ex: Exercise): Conteudo {
  const c = structuredClone(CONTEUDO);
  escrito(c, id).lessons[0]!.exercises.push(ex);
  return c;
}
test('tela sem 3 dicas reprova', () => {
  const doExercicio = (c: Conteudo) => verificarEstrutura(c).filter((p) => p.id === 'm01-t').map((p) => p.msg);
  eq(doExercicio(comTelaEm('m01', telaCom('m01-t', 2))), ['tela com menos de 3 dicas']);
  eq(doExercicio(comTelaEm('m01', telaCom('m01-t', 0))), ['sem dicas', 'tela com menos de 3 dicas']);
  eq(doExercicio(comTelaEm('m01', { ...telaCom('m01-t', 3), contexto: undefined })), ['sem "o que se espera"']);
  eq(doExercicio(comTelaEm('m01', telaCom('m01-t', 3))), []);
});

// Cotas por módulo novo (fora da v1): o módulo zz-01, com n exercícios, dos quais `praticos` são desafios.
function comModuloNovo(n: number, praticos: number): Conteudo {
  const c = structuredClone(CONTEUDO);
  const base = escrito(c, 'm02');
  const todos = base.lessons.flatMap((l) => l.exercises);
  const desafio = todos.find((e) => e.type === 'desafio')!;
  const quiz = todos.find((e) => e.type === 'quiz')!;
  const exercises = Array.from({ length: n }, (_, i) => ({ ...structuredClone(i < praticos ? desafio : quiz), id: `zz-01-l1-e${i}` }));
  c.modulos.push({ ...base, id: 'zz-01', project: undefined, lessons: [{ ...base.lessons[0]!, id: 'zz-01-l1', exercises }] });
  c.etapas[0]!.modulos.push('zz-01');
  return c;
}
const cotas = (c: Conteudo) => verificarEstrutura(c).filter((p) => p.msg.startsWith('módulo com menos'));

test('módulo novo com 15 exercícios e 2 práticos passa', () => eq(verificarEstrutura(comModuloNovo(15, 2)), []));
test('módulo novo com 14 exercícios reprova', () => eq(cotas(comModuloNovo(14, 2)), [{ id: 'zz-01', msg: 'módulo com menos de 15 exercícios (14)' }]));
test('módulo novo com 1 prático reprova', () => eq(cotas(comModuloNovo(15, 1)), [{ id: 'zz-01', msg: 'módulo com menos de 2 exercícios práticos (desafio ou tela)' }]));
test('tela conta como exercício prático', () => {
  const c = comModuloNovo(15, 1);
  escrito(c, 'zz-01').lessons[0]!.exercises[14] = telaCom('zz-01-l1-e14', 3);
  eq(cotas(c), []);
});
test('lição opcional não conta na cota', () => {
  // 14 exercícios obrigatórios (1 prático) e uma lição opcional com mais 1 desafio: as duas cotas faltam
  const c = comModuloNovo(14, 1);
  const m = escrito(c, 'zz-01');
  const desafio = structuredClone(m.lessons[0]!.exercises[0]!);
  m.lessons.push({ ...m.lessons[0]!, id: 'zz-01-l2', opcional: true, exercises: [{ ...desafio, id: 'zz-01-l2-e0' }] });
  eq(cotas(c), [
    { id: 'zz-01', msg: 'módulo com menos de 15 exercícios (14)' },
    { id: 'zz-01', msg: 'módulo com menos de 2 exercícios práticos (desafio ou tela)' },
  ]);
  // a mesma lição, obrigatória, completa as duas
  m.lessons[1]!.opcional = false;
  eq(cotas(c), []);
});
test('m06 continua isento', () => {
  ok(escrito(CONTEUDO, 'm06').lessons.flatMap((l) => l.exercises).length < 15, 'm06 tem 14 exercícios desde a v1');
  eq(verificarEstrutura(CONTEUDO).filter((p) => p.id === 'm06'), []);
});

// Execução: lacunas de CSS e HTML e o exemplo com prévia, num m01 só com eles e um ctx falso.
const nao = () => { throw new Error('não devia rodar'); };
const ctxFalso = (c: Partial<VerifyCtx>): VerifyCtx => ({ runChallenge: nao, runScript: nao, checkSyntax: nao, checkTypes: nao, buildTela: nao, runTela: nao, ...c });
function soCom(...exercises: Exercise[]): Conteudo {
  const c = structuredClone(CONTEUDO);
  const m = escrito(c, 'm01');
  m.lessons = [{ ...m.lessons[0]!, exercises }];
  return c;
}
test('lacuna css que não compila preenchida reprova', async () => {
  const pedidos: string[][] = [];
  const ctx = ctxFalso({ async checkSyntax(code, lang) { pedidos.push([code, lang]); return 'Unexpected end of input (linha 1, coluna 12)'; } });
  const lacuna: Exercise = { id: 'm01-g', type: 'lacuna', lang: 'css', code: 'a { {{0}}: red; }', answers: [['color']], nivel: 1, refs: [] };
  const r = await verificarExecucao(soCom(lacuna), ctx, 'm01');
  eq(pedidos, [['a { color: red; }', 'css']]);
  eq(r.problems, [{ id: 'm01-g', msg: 'não compila preenchida: Unexpected end of input (linha 1, coluna 12)' }]);
});
test('lacuna html só confere o número de lacunas', async () => {
  const lacuna: Exercise = { id: 'm01-g', type: 'lacuna', lang: 'html', code: '<label for="{{0}}">{{1}}</label>', answers: [['t']], nivel: 1, refs: [] };
  const r = await verificarExecucao(soCom(lacuna), ctxFalso({}), 'm01');
  eq(r.problems, [{ id: 'm01-g', msg: '2 lacunas e 1 respostas' }]);
});
test('exemplo com tela: a página carrega sem fatal e sem erro no console', async () => {
  const exemplo = (id: string, codigo: string): Exercise => ({ id, type: 'exemplo', tela: [{ nome: 'index.html', codigo }], nivel: 1, refs: [] });
  const testes: string[] = [];
  const ctx = ctxFalso({
    async runTela({ arquivos, tests }) {
      testes.push(tests);
      const codigo = arquivos[0]!.codigo;
      if (codigo === 'erro') return { results: [], logs: [], stderr: 'ReferenceError: x is not defined' };
      if (codigo === 'trava') return { fatal: 'Os testes passaram de 8 s.', logs: [] };
      return { results: [], logs: [] };
    },
  });
  const r = await verificarExecucao(soCom(exemplo('m01-x1', '<p>ok</p>'), exemplo('m01-x2', 'erro'), exemplo('m01-x3', 'trava')), ctx, 'm01');
  eq(testes, ['', '', '']);
  eq(r.problems.map((p) => p.id), ['m01-x2', 'm01-x3']);
  ok(/ReferenceError/.test(r.problems[0]!.msg) && /8 s/.test(r.problems[1]!.msg), JSON.stringify(r.problems));
});

test('desafio com arquivos de apoio: a solução e o código inicial rodam com eles', async () => {
  const pedidos: Parameters<VerifyCtx['runChallenge']>[0][] = [];
  const ctx = ctxFalso({
    async runChallenge(i) {
      pedidos.push(i);
      const pass = i.code === 'solucao';
      return { results: [{ name: 't', pass, ...(pass ? {} : { error: 'não' }) }], logs: [] };
    },
  });
  const files = { 'tarefas.js': 'export const lista = [];' };
  const desafio: Exercise = { id: 'm01-d', type: 'desafio', prompt: 'p', starter: 'inicial', tests: 't', solution: 'solucao', files, nivel: 1, refs: [] };
  const r = await verificarExecucao(soCom(desafio), ctx, 'm01');
  eq(r.problems, []);
  eq(pedidos, [{ code: 'solucao', tests: 't', files }, { code: 'inicial', tests: 't', files }]);
});

// TypeScript: o verificador repassa lang 'ts' e confere os tipos de exemplo, saída e lacuna.
test('desafio TS: a solução e o código inicial rodam com lang ts', async () => {
  const pedidos: Parameters<VerifyCtx['runChallenge']>[0][] = [];
  const ctx = ctxFalso({
    async runChallenge(i) {
      pedidos.push(i);
      const pass = i.code === 'solucao';
      return { results: [{ name: 'Tipos (tsc)', pass }, { name: 't', pass: true }], logs: [] };
    },
  });
  const desafio: Exercise = { id: 'm01-d', type: 'desafio', lang: 'ts', prompt: 'p', starter: 'inicial', tests: 't', solution: 'solucao', nivel: 1, refs: [] };
  const r = await verificarExecucao(soCom(desafio), ctx, 'm01');
  eq(r.problems, []);
  eq(pedidos, [{ code: 'solucao', tests: 't', files: undefined, lang: 'ts' }, { code: 'inicial', tests: 't', files: undefined, lang: 'ts' }]);
});

test('saída e exemplo TS: rodam com lang ts e o código precisa compilar no tsc', async () => {
  const rodados: string[] = [];
  const conferidos: [string, Record<string, string> | undefined][] = [];
  const ctx = ctxFalso({
    async runScript(i) {
      rodados.push(i.lang);
      return { stdout: 'ok\n', stderr: '', exitCode: 0, killed: false, ms: 1 };
    },
    async checkTypes(code, files) {
      conferidos.push([code, files]);
      return code.includes('errado') ? "main.ts:1:7 — TS2322: Type 'string' is not assignable to type 'number'." : null;
    },
  });
  const files = { 'tarefas.ts': 'export const t = 1;' };
  const saida = (id: string, code: string): Exercise => ({ id, type: 'saida', lang: 'ts', code, answer: 'ok', files, nivel: 1, refs: [] });
  const exemplo = (id: string, code: string): Exercise => ({ id, type: 'exemplo', lang: 'ts', code, output: 'ok', nivel: 1, refs: [] });
  const r = await verificarExecucao(soCom(saida('m01-s1', 'certo'), saida('m01-s2', 'errado'), exemplo('m01-x1', 'certo'), exemplo('m01-x2', 'errado')), ctx, 'm01');
  eq(rodados, ['ts', 'ts', 'ts', 'ts']);
  eq(conferidos, [['certo', files], ['errado', files], ['certo', undefined], ['errado', undefined]]);
  eq(r.problems, [
    { id: 'm01-s2', msg: "não compila no tsc:\nmain.ts:1:7 — TS2322: Type 'string' is not assignable to type 'number'." },
    { id: 'm01-x2', msg: "exemplo: não compila no tsc:\nmain.ts:1:7 — TS2322: Type 'string' is not assignable to type 'number'." },
  ]);
});

test('lacuna TS: preenchida, confere com checkSyntax(…, "ts")', async () => {
  const pedidos: string[][] = [];
  const ctx = ctxFalso({ async checkSyntax(code, lang) { pedidos.push([code, lang]); return null; } });
  // um trecho que compila sozinho: a lacuna não tem arquivos de apoio
  const lacuna: Exercise = { id: 'm01-g', type: 'lacuna', lang: 'ts', code: "type Status = 'aberta' | 'feita';\nconst s: {{0}} = 'feita';\nconsole.log(s);", answers: [['Status']], nivel: 1, refs: [] };
  const r = await verificarExecucao(soCom(lacuna), ctx, 'm01');
  const preenchida = "type Status = 'aberta' | 'feita';\nconst s: Status = 'feita';\nconsole.log(s);";
  eq(pedidos, [[preenchida, 'ts']]);
  eq(r.problems, []);
  // e o checkTypes de verdade (o do npm run verificar) aceita o trecho preenchido
  eq(await checkTypes({ code: preenchida }), null);
});

// npm run verificar -- mXX: a estrutura também é conferida, só que filtrada para o módulo
test('só um módulo: a estrutura confere o módulo pedido e deixa os outros de fora', () => {
  const c = semEtapa('m03');
  ok(verificarEstrutura(c, 'm03').some((p) => p.id === 'm03' && /etapa/.test(p.msg)));
  eq(verificarEstrutura(c, 'm01'), []);
});
test('só um módulo: entram os problemas das lições e dos exercícios dele', () => {
  ok(verificarEstrutura(comDicas('m02-l1-e4', 2), 'm02').some((p) => p.id === 'm02-l1-e4' && /3 dicas/.test(p.msg)));
  eq(verificarEstrutura(comDicas('m02-l1-e4', 2), 'm03'), []);
  ok(verificarEstrutura(comExercicioDuplicado(), 'm01').some((p) => /repetido/.test(p.msg)));
  eq(verificarEstrutura(comExercicioDuplicado(), 'm02'), []);
});
// Um módulo só com um quiz e uma tela; o ctx falso conta quem chamou o navegador.
function comTela(): { c: Conteudo; ctx: VerifyCtx; telas: () => number } {
  const c = structuredClone(CONTEUDO);
  const m = escrito(c, 'm01');
  const quiz: Exercise = { id: 'm01-q', type: 'quiz', q: 'q', options: ['a', 'b'], answer: 0, nivel: 1, refs: [] };
  const tela: Exercise = {
    id: 'm01-t', type: 'tela', prompt: 'p', tests: 't', nivel: 1, refs: [],
    arquivos: [{ nome: 'index.html', starter: '<p>', solucao: '<p>ok</p>' }],
  };
  m.lessons = [{ ...m.lessons[0]!, exercises: [quiz, tela] }];
  let telas = 0;
  const nao = () => { throw new Error('não devia rodar no Node'); };
  const ctx: VerifyCtx = {
    runChallenge: nao, runScript: nao, checkSyntax: nao, checkTypes: nao, buildTela: nao,
    async runTela({ arquivos }) {
      telas++;
      const pass = arquivos[0]!.codigo.includes('ok');
      return { results: [{ name: 'ok', pass, ...(pass ? {} : { error: 'não' }) }], logs: [] };
    },
  };
  return { c, ctx, telas: () => telas };
}
test('semNavegador pula telas e conta', async () => {
  const { c, ctx, telas } = comTela();
  const r = await verificarExecucao(c, ctx, 'm01', { semNavegador: true });
  eq({ checked: r.checked, pulados: r.pulados, problems: r.problems }, { checked: 1, pulados: 1, problems: [] });
  eq(telas(), 0);
});
test('sem a flag, a tela roda no navegador (solução e código inicial)', async () => {
  const { c, ctx, telas } = comTela();
  const r = await verificarExecucao(c, ctx, 'm01');
  eq({ checked: r.checked, pulados: r.pulados, problems: r.problems }, { checked: 2, pulados: 0, problems: [] });
  eq(telas(), 2);
});
test('npm run verificar -- --opcao-errada: avisa e sai com 1', () => {
  const r = spawnSync(process.execPath, ['scripts/verificar.ts', '--sem-navegdor'], { cwd: path.join(import.meta.dirname, '..'), encoding: 'utf8' });
  eq(r.status, 1);
  ok(/--sem-navegdor/.test(r.stderr) && /--sem-navegador/.test(r.stderr), r.stderr);
  ok(!/exercícios conferidos/.test(r.stdout), r.stdout);
});
test('npm run verificar -- <id que não existe>: mostra o erro e sai com 1, sem rodar nada', () => {
  const r = spawnSync(process.execPath, ['scripts/verificar.ts', 'zz99'], { cwd: path.join(import.meta.dirname, '..'), encoding: 'utf8' });
  eq(r.status, 1);
  ok(/zz99/.test(r.stderr) && /não existe/.test(r.stderr), r.stderr);
  ok(!/exercícios conferidos/.test(r.stdout), r.stdout);
});
