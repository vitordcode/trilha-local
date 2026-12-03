import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { access, mkdir, rm, utimes } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { limparSobras, nomearLinhas, runChallenge, runScript, RUNS_DIR } from '../lib/runner.js';

const existe = (p: string) => access(p).then(() => true, () => false);
const passou = (r: Awaited<ReturnType<typeof runChallenge>>) => !r.fatal && !!r.results?.length && r.results.every((t) => t.pass);

test('desafio com fetch real: o teste do aluno falha com "rodam sem internet" em menos de 1 s', async () => {
  const r = await runChallenge({
    code: "export async function buscar() {\n  const r = await fetch('https://exemplo.com/tarefas');\n  return r.json();\n}",
    tests: "test('busca', async () => {\n  const t0 = performance.now();\n  try { await buscar(); } finally { console.log('levou ' + Math.round(performance.now() - t0)); }\n});",
  });
  eq(r.fatal, undefined, r.stderr);
  eq(r.results?.length, 1);
  eq(r.results![0]!.pass, false);
  ok(/rodam sem internet/.test(r.results![0]!.error ?? ''), r.results![0]!.error);
  const ms = Number(/levou (\d+)/.exec(r.logs.join('\n'))?.[1]);
  ok(ms < 1000, `levou ${ms} ms`);
});

test('desafio: simularFetch é global e os testes trocam o fetch por ele', async () => {
  const r = await runChallenge({
    code: "export async function buscarTarefas() {\n  const r = await fetch('/tarefas');\n  if (!r.ok) throw new Error('HTTP ' + r.status);\n  return r.json();\n}",
    tests: "test('lista', async () => {\n  const f = simularFetch({ 'GET /tarefas': { json: [{ id: 1 }] } });\n  globalThis.fetch = f;\n  eq(await buscarTarefas(), [{ id: 1 }]);\n  eq(f.chamadas[0].method, 'GET');\n});",
  });
  ok(passou(r), JSON.stringify(r));
});

test('desafio: fetch para o próprio computador (127.0.0.1) continua indo ao servidor local', async () => {
  const r = await runChallenge({
    code: "export async function saude(base) {\n  return (await fetch(base + '/saude')).json();\n}",
    tests: "const $http = await import('node:http');\nconst $s = $http.createServer((req, res) => res.end('{\"ok\":true}')).listen(0, '127.0.0.1');\nawait new Promise((r) => $s.once('listening', r));\ntest('saude', async () => {\n  try { eq(await saude('http://127.0.0.1:' + $s.address().port), { ok: true }); } finally { $s.close(); }\n});",
  });
  ok(passou(r), JSON.stringify(r));
});

test('desafio com arquivos de apoio: o código do aluno e os testes importam', async () => {
  const r = await runChallenge({
    code: "import { lista } from './tarefas.js';\nimport { dobro } from './util/conta.js';\nexport const total = () => lista.map(dobro).reduce((a, b) => a + b, 0);",
    tests: "test('total', () => eq(total(), 6));\ntest('os testes também importam', async () => { const m = await import('./tarefas.js'); eq(m.lista, [1, 2]); });",
    files: { 'tarefas.js': 'export const lista = [1, 2];', 'util/conta.js': 'export const dobro = (n) => n * 2;' },
  });
  ok(passou(r), JSON.stringify(r));
  eq(r.results!.length, 2);
});

test('arquivo de apoio com nome perigoso: fatal claro e nada gravado fora da pasta da execução', async () => {
  const id = randomUUID();
  const fora = [
    [`../fora-${id}.js`, path.join(RUNS_DIR, `fora-${id}.js`)],
    [`a/../../fora2-${id}.js`, path.join(RUNS_DIR, `fora2-${id}.js`)],
    [path.join(tmpdir(), `abs-${id}.js`), path.join(tmpdir(), `abs-${id}.js`)],
  ];
  for (const [nome, alvo] of fora) {
    const r = await runChallenge({ code: 'export const x = 1;', tests: "test('x', () => eq(x, 1));", files: { 'ok.js': '', [nome!]: 'export const y = 2;' } });
    eq(r, { fatal: `Arquivo de apoio com nome inválido: ${nome}`, logs: [] });
    ok(!(await existe(alvo!)), `gravou ${alvo}`);
  }
  const reservados = ['fetch-falso.js', './fetch-falso.js', 'Fetch-Falso.JS', 'preludio.js', 'seu-codigo.mjs', 'seu-codigo.js', 'desafio.mjs', 'package.json', 'fetch-falso.js/x.js'];
  for (const nome of ['', ' ', '  ', 'a\\b.js', '..', 'pasta/', 'a/.', '.', ...reservados]) {
    const r = await runChallenge({ code: 'export const x = 1;', tests: "test('x', () => eq(x, 1));", files: { [nome]: 'export const y = 2;' } });
    eq(r, { fatal: `Arquivo de apoio com nome inválido: ${nome}`, logs: [] });
  }
});

test('arquivo e pasta com o mesmo nome: fatal em português, sem lançar', async () => {
  const casos: Record<string, string>[] = [{ a: 'x', 'a/b.js': 'y' }, { 'a/b.js': 'y', a: 'x' }, { 'dados.js': 'x', 'Dados.js/b.js': 'y' }];
  for (const files of casos) {
    const r = await runChallenge({ code: '', tests: '', files });
    eq(r.logs, []);
    ok(/^Arquivos de apoio em conflito: /.test(r.fatal ?? ''), JSON.stringify(r));
  }
  const s = await runScript({ code: '', files: { a: 'x', 'a/b.js': 'y' } });
  eq(s.exitCode, 1);
  ok(/^Arquivos de apoio em conflito: /.test(s.stderr), s.stderr);
});

test('arquivo de apoio usa simularFetch no topo e instala um fetch falso: os dois valem', async () => {
  const r = await runChallenge({
    code: "import { api } from './api.js';\nimport './servidor.js';\nexport const buscar = async () => (await api('/t')).json();\nexport const buscarGlobal = async () => (await fetch('/g')).json();",
    tests: "test('api do arquivo de apoio', async () => eq(await buscar(), [1]));\ntest('fetch instalado pelo arquivo de apoio', async () => eq(await buscarGlobal(), [2]));",
    files: {
      'api.js': "export const api = simularFetch({ '/t': { json: [1] } });",
      'servidor.js': "globalThis.fetch = simularFetch({ '/g': { json: [2] } });",
    },
  });
  ok(passou(r), JSON.stringify(r));
});

test('fetch no topo de um arquivo de apoio já pega o fetch sem internet', async () => {
  const r = await runChallenge({
    code: "import { p } from './cedo.js';\nexport const r = await p;",
    tests: "test('d', () => eq(r, 'sem internet'));",
    files: { 'cedo.js': "export const p = fetch('http://bypass.invalid/').then(() => 'resolveu', (e) => (/rodam sem internet/.test(e.message) ? 'sem internet' : 'rede: ' + e.message));" },
  });
  ok(passou(r), JSON.stringify(r));
});

test('o fetch sem internet recusa URL relativa, api.local e imitações de localhost', async () => {
  const urls = [
    "'/relativa'", "'http://api.local/x'", "'http://localhost.evil.invalid/'", "'http://127.0.0.1.nip.io/'",
    "'http://127.0.0.1@bypass.invalid/'", "new URL('https://exemplo.com/')",
    "Object.defineProperty(new Request('http://bypass.invalid/'), 'url', { value: 'http://127.0.0.1:9/' })",
  ];
  const tests = urls.map((u) => `test(${JSON.stringify(u)}, async () => { await fetch(${u}).then(() => { throw new Error('resolveu'); }, (e) => { if (!/rodam sem internet/.test(e.message)) throw new Error('foi à rede: ' + e.message); }); });`).join('\n');
  const r = await runChallenge({ code: '', tests });
  eq(r.results?.length, urls.length, JSON.stringify(r));
  ok(passou(r), JSON.stringify(r.results));
});

test('objeto com toString que muda: a URL conferida é a mesma que vai para a rede', async () => {
  const r = await runChallenge({
    code: '',
    tests: "const $http = await import('node:http');\nconst $s = $http.createServer((req, res) => res.end('local')).listen(0, '127.0.0.1');\nawait new Promise((r) => $s.once('listening', r));\ntest('troca', async () => {\n  const alvo = { n: 0, toString() { return this.n++ ? 'http://bypass.invalid/' : 'http://127.0.0.1:' + $s.address().port + '/'; } };\n  try { eq(await (await fetch(alvo)).text(), 'local'); } finally { $s.close(); }\n});",
  });
  ok(passou(r), JSON.stringify(r));
});

test('o código do aluno não enxerga o fetch de verdade guardado pelo prelúdio', async () => {
  const r = await runChallenge({ code: '', tests: "test('escondido', () => { eq(typeof __fetchReal, 'undefined'); eq(typeof fetchReal, 'undefined'); });" });
  ok(passou(r), JSON.stringify(r));
});

test('erro em tempo de execução aponta a linha do código do aluno', async () => {
  const r = await runChallenge({ code: "export const a = 1;\nconst b = 2;\nthrow new Error('x');", tests: "test('t', () => ok(true));", files: { 'x.js': '' } });
  // o resumo é a linha do erro, não a linha de código ecoada (que também tem "Error")
  eq(r.fatal, 'Error: x', JSON.stringify(r));
  ok(/Error: x/.test(r.stderr ?? ''), r.stderr);
  ok(/seu-codigo\.js:3\b/.test(r.stderr ?? ''), r.stderr);
  ok(!/seu-codigo\.js:(?!3\b)\d/.test(r.stderr ?? ''), r.stderr);
});

test('o fatal é a linha do erro, não um console.error de antes nem a linha de código', async () => {
  const casos: [string, string][] = [
    ["console.error('Error: de mentira');\nthrow new RangeError('fora');", 'RangeError: fora'],
    ["class MeuErro extends Error { name = 'MeuErro'; }\nthrow new MeuErro('meu');", 'MeuErro: meu'],
    ["const o = null;\no.x;", "TypeError: Cannot read properties of null (reading 'x')"],
    // erro de sintaxe (o node --check) numa linha que tem "Error"
    ["throw new Error('x'", 'SyntaxError: missing ) after argument list'],
  ];
  for (const [code, fatal] of casos) {
    const r = await runChallenge({ code, tests: "test('t', () => ok(true));" });
    eq(r.fatal, fatal, JSON.stringify(r));
  }
});

test('a sleep dos testes é global: o aluno pode declarar a própria, e os testes usam a dele', async () => {
  // function sleep: os testes esperam a sleep do aluno (a global devolveria undefined, e não 'minha')
  const funcao = await runChallenge({
    code: "function sleep(ms) {\n  return new Promise((r) => setTimeout(() => r('minha'), ms));\n}",
    tests: "test('a sleep do aluno', async () => eq(await sleep(10), 'minha'));",
  });
  ok(passou(funcao), JSON.stringify(funcao));
  // const sleep no topo, usada pela função do aluno
  const constante = await runChallenge({
    code: "const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\nexport async function depois(ms) {\n  await sleep(ms);\n  return 'pronto';\n}",
    tests: "test('usa a sleep declarada', async () => eq(await depois(20), 'pronto'));",
  });
  ok(passou(constante), JSON.stringify(constante));
  // sem declarar, a sleep continua lá para o aluno e para os testes
  const global = await runChallenge({
    code: 'export const pausa = (ms) => sleep(ms);',
    tests: "test('global', async () => { const t0 = performance.now(); await pausa(30); await sleep(1); ok(performance.now() - t0 >= 25); });",
  });
  ok(passou(global), JSON.stringify(global));
});

test('nome declarado de novo: fatal em português, com a linha do código do aluno', async () => {
  const casos: [string, string, string, RegExp][] = [
    ['export const a = 1;\nconst ok = 1;', "test('t', () => eq(a, 1));", 'O nome ok já existe nos desafios (é uma das funções dos testes): dê outro nome à sua variável ou função.', /seu-codigo\.js:2\b/],
    ['function test() {}', "test('t', () => {});", 'O nome test já existe nos desafios (é uma das funções dos testes): dê outro nome à sua variável ou função.', /seu-codigo\.js:1\b/],
    ["import { eq } from 'node:assert';\nexport const a = 1;", "test('t', () => ok(a));", 'O nome eq já existe nos desafios (é uma das funções dos testes): dê outro nome à sua variável ou função.', /seu-codigo\.js:1\b/],
    ['export const a = 1;\n\nlet throws = 0;', "test('t', () => eq(a, 1));", 'O nome throws já existe nos desafios (é uma das funções dos testes): dê outro nome à sua variável ou função.', /seu-codigo\.js:3\b/],
    ['const __deep = 1;', "test('t', () => {});", 'O nome __deep é reservado pela trilha nos desafios: dê outro nome à sua variável ou função.', /seu-codigo\.js:1\b/],
    // o nome é dos testes do desafio: a segunda declaração (a que o Node aponta) está nos testes
    ['const lampada = 1;', "const lampada = 2;\ntest('t', () => ok(true));", 'O nome lampada também é declarado nos testes deste desafio: dê outro nome à sua variável ou função.', /testes\.mjs:1\b/],
  ];
  for (const [code, tests, fatal, linha] of casos) {
    const r = await runChallenge({ code, tests });
    eq(r.fatal, fatal, JSON.stringify(r));
    ok(linha.test(r.stderr ?? ''), r.stderr);
    ok(/SyntaxError: Identifier '[\w$]+' has already been declared/.test(r.stderr ?? ''), r.stderr);
    ok(!/desafio\.mjs/.test(r.stderr ?? ''), r.stderr);
  }
  // um erro de sintaxe do próprio aluno continua com a mensagem do Node, apontada pelo node --check
  const proprio = await runChallenge({ code: 'const x = 1;\nconst x = 2;', tests: "test('t', () => {});" });
  eq(proprio.fatal, "SyntaxError: Identifier 'x' has already been declared", JSON.stringify(proprio));
});

test('o mesmo texto vindo de um console.error, de um eval ou de um throw do aluno fica com a mensagem do Node', async () => {
  const texto = "SyntaxError: Identifier 'ok' has already been declared";
  const casos: [string, string][] = [
    // o console.error escreve o texto antes do erro de verdade
    [`console.error(${JSON.stringify(texto)});\nthrow new Error('outro');`, 'Error: outro'],
    [`console.error(${JSON.stringify(texto)});\nprocess.exit(1);`, texto],
    // repetido em tempo de execução, dentro de um eval: não é o nome do aluno contra os testes
    ["eval('let a; let a;');", "SyntaxError: Identifier 'a' has already been declared"],
    [`throw new SyntaxError(${JSON.stringify(texto.slice('SyntaxError: '.length))});`, texto],
  ];
  for (const [code, fatal] of casos) {
    const r = await runChallenge({ code, tests: "test('t', () => {});" });
    eq(r.fatal, fatal, JSON.stringify(r));
  }
});

// O que o aluno vê de uma execução: o fatal, o stderr e as mensagens dos testes. Nenhum traz a pasta da execução.
type Visto = { fatal?: string; stderr?: string; results?: { error?: string }[] };
const semCaminhoDaExecucao = (r: Visto) => {
  const textos = [r.fatal, r.stderr, ...(r.results ?? []).map((t) => t.error)].filter((s) => s !== undefined);
  ok(textos.every((s) => !s.includes(RUNS_DIR) && !s.includes('/.runs/') && !s.includes('desafio.mjs')), JSON.stringify(r));
};
const TAREFAS = { 'tarefas.js': 'export const tarefas = [1, 2];\n' };

test('import default de um arquivo que só tem exports nomeados: resumo em português, e a linha do Node no stderr', async () => {
  const casos: [string, Record<string, string>, string][] = [
    ["import tarefas from './tarefas.js';", TAREFAS, "O arquivo ./tarefas.js não tem export default: ele só tem exports nomeados, então importe com chaves: import { tarefas } from './tarefas.js'"],
    ["import t, { tarefas } from './tarefas.js';", TAREFAS, "O arquivo ./tarefas.js não tem export default: ele só tem exports nomeados, então importe com chaves: import { tarefas } from './tarefas.js'"],
    ["import t from './lib.js';", { 'lib.js': 'export const a = 1;\nexport function b() {}\nconst c = 3;\nexport { c as cc };\n' }, "O arquivo ./lib.js não tem export default: ele só tem exports nomeados (a, b, cc), então importe com chaves o que precisar, como import { a } from './lib.js'"],
  ];
  for (const [code, files, fatal] of casos) {
    const r = await runChallenge({ code, tests: "test('t', () => {});", files });
    eq(r.fatal, fatal, JSON.stringify(r));
    ok((r.stderr ?? '').includes("SyntaxError: The requested module './"), r.stderr);
    ok(/^seu-codigo\.js:1\b/.test(r.stderr ?? ''), r.stderr);
    semCaminhoDaExecucao(r);
  }
  // o import está num arquivo de apoio: o caminho e o resumo partem da pasta dele
  const apoio = await runChallenge({
    code: "import r from './relatorios/resumo.js';\nconsole.log(r());",
    tests: "test('t', () => {});",
    files: { ...TAREFAS, 'relatorios/resumo.js': "import tarefas from '../tarefas.js';\nexport default () => tarefas.length;\n" },
  });
  eq(apoio.fatal, "O arquivo ../tarefas.js não tem export default: ele só tem exports nomeados, então importe com chaves: import { tarefas } from '../tarefas.js'", JSON.stringify(apoio));
  ok(/^\.\/relatorios\/resumo\.js:1\b/.test(apoio.stderr ?? ''), apoio.stderr);
  semCaminhoDaExecucao(apoio);
});

test('import de um nome que o arquivo não exporta: diz o nome que falta e os que existem', async () => {
  const casos: [string, Record<string, string>, string][] = [
    ["import { tarefa } from './tarefas.js';", TAREFAS, 'O arquivo ./tarefas.js não exporta o nome tarefa. Os exports nomeados dele são: tarefas. Confira se o nome está escrito igual no import e no export'],
    // import em várias linhas: o Node aponta a linha do nome
    ["import {\n  tarefa,\n} from './tarefas.js';", TAREFAS, 'O arquivo ./tarefas.js não exporta o nome tarefa. Os exports nomeados dele são: tarefas. Confira se o nome está escrito igual no import e no export'],
    ["import { resumo } from './resumo.js';", { 'resumo.js': "export default function resumo() { return 'ok'; }\n" }, "O arquivo ./resumo.js não exporta o nome resumo: ele só tem o export default, então importe sem chaves: import resumo from './resumo.js'"],
    ["import { naoExiste } from 'node:fs';", {}, 'O módulo node:fs não exporta o nome naoExiste: confira se o nome está escrito igual no import e no export, e se ele é mesmo exportado'],
    // exports em comentário não contam; o // de uma URL não corta o resto da linha
    ["import { b } from './x.js';", { 'x.js': "// export const b = 1;\n/* export function c() {}\n   export default 3; */\nexport const a = 1; export const url = 'http://x'; export const d = 2;\n" }, 'O arquivo ./x.js não exporta o nome b. Os exports nomeados dele são: a, url, d. Confira se o nome está escrito igual no import e no export'],
    ["import t from './x.js';", { 'x.js': '// export default function () {}\nexport const a = 1; // export const z = 0;\n' }, "O arquivo ./x.js não tem export default: ele só tem exports nomeados, então importe com chaves: import { a } from './x.js'"],
  ];
  for (const [code, files, fatal] of casos) {
    const r = await runChallenge({ code, tests: "test('t', () => {});", files });
    eq(r.fatal, fatal, JSON.stringify(r));
    ok(/SyntaxError: The requested module '[^']+' does not provide an export named '\w+'/.test(r.stderr ?? ''), r.stderr);
    semCaminhoDaExecucao(r);
  }
});

test('import sem a extensão, com o .js na pasta: resumo diz que o ESM precisa da extensão', async () => {
  const casos: [string, Record<string, string>, string][] = [
    ["import { tarefas } from './tarefas';", TAREFAS, "O import de './tarefas' no seu código não achou o arquivo: no ESM o import precisa da extensão: './tarefas.js'"],
    ["import { lista } from './dados/lista';", { 'dados/lista.js': 'export const lista = [];\n' }, "O import de './dados/lista' no seu código não achou o arquivo: no ESM o import precisa da extensão: './dados/lista.js'"],
    ["const m = await import('./tarefas');", TAREFAS, "O import de './tarefas' no seu código não achou o arquivo: no ESM o import precisa da extensão: './tarefas.js'"],
  ];
  for (const [code, files, fatal] of casos) {
    const r = await runChallenge({ code, tests: "test('t', () => {});", files });
    eq(r.fatal, fatal, JSON.stringify(r));
    ok(/Error \[ERR_MODULE_NOT_FOUND\]: Cannot find module '\.\/[\w/]+' imported from seu-codigo\.js/.test(r.stderr ?? ''), r.stderr);
    ok((r.stderr ?? '').includes('Did you mean to import'), r.stderr);
    semCaminhoDaExecucao(r);
  }
  // o import sem extensão está num arquivo de apoio: o caminho do resumo é o que ele escreveu
  const apoio = await runChallenge({
    code: "import r from './relatorios/resumo.js';",
    tests: "test('t', () => {});",
    files: { ...TAREFAS, 'relatorios/resumo.js': "import { tarefas } from '../tarefas';\nexport default () => tarefas;\n" },
  });
  eq(apoio.fatal, "O import de '../tarefas' em ./relatorios/resumo.js não achou o arquivo: no ESM o import precisa da extensão: '../tarefas.js'", JSON.stringify(apoio));
  semCaminhoDaExecucao(apoio);
});

test('import de um arquivo que não existe: resumo com o caminho como foi escrito e os arquivos de apoio', async () => {
  const casos: [string, Record<string, string>, string][] = [
    ["import { x } from './nada.js';", TAREFAS, "O import de './nada.js' no seu código não achou o arquivo: confira o nome, a extensão e a pasta (o caminho parte da pasta do arquivo que faz o import). Os arquivos de apoio são: tarefas.js"],
    ["import { x } from '../fora/x.js';", {}, "O import de '../fora/x.js' no seu código não achou o arquivo: confira o nome, a extensão e a pasta (o caminho parte da pasta do arquivo que faz o import)"],
  ];
  for (const [code, files, fatal] of casos) {
    const r = await runChallenge({ code, tests: "test('t', () => {});", files });
    eq(r.fatal, fatal, JSON.stringify(r));
    ok(/Cannot find module '\.\.?\/[\w/.]+' imported from seu-codigo\.js/.test(r.stderr ?? ''), r.stderr);
    semCaminhoDaExecucao(r);
  }
  // um pacote que não existe fica com a mensagem do Node
  const pacote = await runChallenge({ code: "import x from 'pacote-que-nao-existe';", tests: "test('t', () => {});" });
  eq(pacote.fatal, "Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'pacote-que-nao-existe' imported from seu-codigo.js", JSON.stringify(pacote));
});

test('nenhum caminho da pasta da execução no stderr, no fatal nem nas mensagens dos testes', async () => {
  // um import() que falha dentro de um teste: a mensagem do teste fica com o caminho relativo
  const teste = await runChallenge({ code: 'export const a = 1;', tests: "test('import()', async () => { await import('./nada.js'); });" });
  eq(teste.results?.[0]?.error, "Cannot find module './nada.js' imported from seu-codigo.js", JSON.stringify(teste));
  semCaminhoDaExecucao(teste);
  // um erro com pilha num arquivo de apoio
  const pilha = await runChallenge({ code: "import { quebra } from './lib/q.js';\nquebra();", tests: "test('t', () => {});", files: { 'lib/q.js': "export function quebra() { throw new Error('quebrou'); }\n" } });
  eq(pilha.fatal, 'Error: quebrou', JSON.stringify(pilha));
  ok((pilha.stderr ?? '').includes('./lib/q.js:1'), pilha.stderr);
  semCaminhoDaExecucao(pilha);
  // runScript (exemplo, saída e playground): o mesmo stderr limpo, sem o resumo em português
  for (const code of ["import { tarefas } from './tarefas';", "import { x } from './nada.js';", "import { x } from '../fora/x.js';"]) {
    const r = await runScript({ code, files: TAREFAS });
    eq(r.exitCode, 1);
    ok(/Cannot find module '\.\.?\/[\w/.]+' imported from main\.mjs/.test(r.stderr), r.stderr);
    ok(!r.stderr.includes(RUNS_DIR) && !r.stderr.includes('/.runs/'), r.stderr);
  }
});

test('o mesmo texto de um erro de import num throw ou num console.error fica com a mensagem do Node', async () => {
  const texto = "SyntaxError: The requested module './tarefas.js' does not provide an export named 'default'";
  const casos: [string, string][] = [
    [`throw new SyntaxError(${JSON.stringify(texto.slice('SyntaxError: '.length))});`, texto],
    [`console.error(${JSON.stringify('seu-codigo.js:1\n' + texto)});\nprocess.exit(1);`, texto],
    // o formato inteiro do Node (posição, linha do import e ^), mas sem a versão do Node no fim
    [`console.error(${JSON.stringify("seu-codigo.js:1\nimport tarefas from './tarefas.js';\n       ^^^^^^^\n" + texto)});\nprocess.exit(1);`, texto],
    [`console.error(${JSON.stringify("./tarefas.js:1\nimport x\n^\n" + texto)});\nprocess.exit(1);`, texto],
    [`console.error(${JSON.stringify("Error [ERR_MODULE_NOT_FOUND]: Cannot find module './tarefas' imported from seu-codigo.js\n  code: 'ERR_MODULE_NOT_FOUND',")});\nprocess.exit(1);`, "Error [ERR_MODULE_NOT_FOUND]: Cannot find module './tarefas' imported from seu-codigo.js"],
    ["const e = new Error(\"Cannot find module './tarefas' imported from seu-codigo.js\");\nthrow e;", "Error: Cannot find module './tarefas' imported from seu-codigo.js"],
  ];
  for (const [code, fatal] of casos) {
    const r = await runChallenge({ code, tests: "test('t', () => {});", files: TAREFAS });
    eq(r.fatal, fatal, JSON.stringify(r));
  }
});

test('runScript recusa o mesmo nome inválido, sem consertar o caminho', async () => {
  const id = randomUUID();
  const r = await runScript({ code: "console.log('rodou')", files: { [`../fora-${id}.js`]: 'x' } });
  eq(r.exitCode, 1);
  eq(r.stdout, '');
  eq(r.stderr, `Arquivo de apoio com nome inválido: ../fora-${id}.js`);
  eq(r.killed, false);
  ok(!(await existe(path.join(RUNS_DIR, `fora-${id}.js`))));
  const sombra = await runScript({ code: "console.log('rodou')", files: { 'fetch-falso.js': 'export const simularFetch = 1;' } });
  eq([sombra.exitCode, sombra.stderr], [1, 'Arquivo de apoio com nome inválido: fetch-falso.js']);
  const pacote = await runScript({ lang: 'cjs', code: "console.log('rodou')", files: { 'package.json': '{"type":"module"}' } });
  eq([pacote.exitCode, pacote.stderr], [1, 'Arquivo de apoio com nome inválido: package.json']);
});

test('runScript continua gravando arquivos de apoio válidos, inclusive em subpastas', async () => {
  const r = await runScript({ code: "import { a } from './lib/a.js';\nconsole.log(a)", files: { 'lib/a.js': 'export const a = 42;' } });
  eq([r.exitCode, r.stdout, r.stderr], [0, '42\n', '']);
});

test('runScript grava fetch-falso.js: exemplo e saída importam simularFetch', async () => {
  const r = await runScript({
    code: "import { simularFetch } from './fetch-falso.js';\nconst f = simularFetch({ '/oi': { texto: 'olá' } });\nconsole.log(await (await f('/oi')).text());",
  });
  eq([r.exitCode, r.stdout, r.stderr], [0, 'olá\n', '']);
});

test('runScript em CommonJS: require do fetch-falso.js também funciona', async () => {
  const r = await runScript({
    lang: 'cjs',
    code: "const { simularFetch } = require('./fetch-falso.js');\nconst f = simularFetch({ '/oi': { json: { ok: true } } });\nf('/oi').then((r) => r.json()).then((j) => console.log(j.ok));",
  });
  eq([r.exitCode, r.stdout, r.stderr], [0, 'true\n', '']);
});

test('limparSobras apaga só as execuções antigas: as recentes podem ser de outro processo rodando agora', async () => {
  const velha = path.join(RUNS_DIR, 'velha-' + randomUUID());
  const nova = path.join(RUNS_DIR, 'nova-' + randomUUID());
  await mkdir(velha, { recursive: true });
  await mkdir(nova, { recursive: true });
  const ontem = new Date(Date.now() - 24 * 3600_000);
  await utimes(velha, ontem, ontem);
  try {
    await limparSobras();
    ok(!(await existe(velha)));
    ok(await existe(nova));
  } finally {
    // limparSobras(0) aqui apagaria também execuções de outros arquivos de teste rodando em paralelo
    await rm(velha, { recursive: true, force: true });
    await rm(nova, { recursive: true, force: true });
  }
});

test('nomearLinhas remapeia as linhas também quando o caminho da pasta precisa de percent-encoding', () => {
  const file = '/tmp/pasta com espaço/ação/desafio.mjs';
  const url = pathToFileURL(file).href;
  ok(url.includes('%20') && url.includes('%C3%A7'), url);
  const trechos: [string, number, number][] = [['seu-codigo.js', 20, 40]];
  eq(nomearLinhas(`${url}:23\nthrow x\n^`, file, trechos), 'seu-codigo.js:3\nthrow x\n^');
  eq(nomearLinhas(`at f (${url}:25:7)\nat g (${file}:26:9)`, file, trechos), 'at f (seu-codigo.js:5:7)\nat g (seu-codigo.js:6:9)');
});
