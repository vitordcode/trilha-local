import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { access, mkdir, mkdtemp, rm, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { checkTypes, explicarErroTs, LIMITE_TSC_MS, limparSobras, nomearLinhas, runChallenge, runScript, RUNS_DIR, tscDisponivel, tscEsgotado } from '../lib/runner.js';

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

// O que o aluno vê de uma execução: o fatal, o stderr e as mensagens dos testes. Nenhum traz a pasta da execução
// nem a do projeto.
const ROOT = path.resolve(import.meta.dirname, '..');
type Visto = { fatal?: string; stderr?: string; results?: { error?: string }[] };
const semCaminhoDaExecucao = (r: Visto) => {
  const textos = [r.fatal, r.stderr, ...(r.results ?? []).map((t) => t.error)].filter((s) => s !== undefined);
  ok(textos.every((s) => !s.includes(ROOT) && !s.includes('/.runs/') && !s.includes('desafio.mjs') && !s.includes('desafio.ts')), JSON.stringify(r));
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

// O objeto do erro que o Node despeja depois da pilha de um fatal ("{ code: …, url: … }"): a chave que abre fica no
// último quadro, que é de dentro do Node e sai com a limpeza. Nenhum stderr fica com uma chave solta.
const semChaveSolta = (stderr: string) => {
  const linhas = stderr.split('\n');
  const abre = linhas.filter((l) => /(^| )\{$/.test(l)).length;
  const fecha = linhas.filter((l) => l === '}').length;
  ok(abre === fecha, stderr);
};

test('o objeto do erro despejado pelo Node: sai quando o erro é do Node; o de um erro com quadro do aluno fica preso a ele', async () => {
  // erro do Node sem quadro do aluno (o import que não achou o arquivo), em JS e em TS: o objeto sai inteiro, e o
  // code dele já está no cabeçalho ([ERR_MODULE_NOT_FOUND])
  const casos = [
    await runChallenge({ code: "import { tarefas } from './tarefas';", tests: "test('t', () => {});", files: TAREFAS }),
    await runChallenge({ code: "import { tarefas } from './tarefas';", tests: "test('t', () => {});", files: TAREFAS, lang: 'ts' }),
  ];
  for (const r of casos) {
    ok(/precisa da extensão/.test(r.fatal ?? ''), JSON.stringify(r));
    ok((r.stderr ?? '').includes('[ERR_MODULE_NOT_FOUND]'), r.stderr);
    ok(!/^\s+(code|url): /m.test(r.stderr ?? '') && !/^}$/m.test(r.stderr ?? ''), r.stderr);
    eq((r.stderr ?? '').split('\n').filter((l) => l.trim()).at(-1), `Node.js ${process.version}`, r.stderr);
  }
  const script = await runScript({ code: "import { tarefas } from './tarefas';", files: TAREFAS });
  ok(script.stderr.includes('[ERR_MODULE_NOT_FOUND]') && !/^\s+code: /m.test(script.stderr) && !/^}$/m.test(script.stderr), script.stderr);
  const enumScript = await runScript({ code: 'enum Cor { A }\nconsole.log(Cor.A);', lang: 'ts' });
  ok(enumScript.stderr.includes('[ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]') && !/^\s+code: /m.test(enumScript.stderr) && !/^}$/m.test(enumScript.stderr), enumScript.stderr);

  // um erro com propriedades e um quadro do aluno: o objeto fica, com a chave de volta no quadro, como o Node mostra
  // (o code: 'ENOENT' que as lições de fs ensinam a ler, o [cause] da lição de erros)
  const props = await runChallenge({ code: "const e = new Error('quebrou');\ne.code = 'X';\nthrow e;", tests: "test('t', () => {});" });
  eq(props.fatal, 'Error: quebrou', JSON.stringify(props));
  ok((props.stderr ?? '').includes("    at seu-codigo.js:1:11 {\n  code: 'X'\n}\n"), props.stderr);
  const enoent = await runScript({ code: "import { readFileSync } from 'node:fs';\nreadFileSync('nao-existe.txt');" });
  ok(/ {4}at main\.mjs:2:1 \{\n(?: {2}.*\n)*? {2}code: 'ENOENT',\n(?: {2}.*\n)* *\}\n/.test(enoent.stderr), enoent.stderr);
  const causa = await runScript({ code: "throw new Error('não deu para salvar', { cause: new Error('disco cheio') });" });
  ok(/ {4}at main\.mjs:1:7 \{\n {2}\[cause\]: Error: disco cheio\n/.test(causa.stderr), causa.stderr);
  for (const s of [...casos.map((r) => r.stderr ?? ''), script.stderr, enumScript.stderr, props.stderr ?? '', enoent.stderr, causa.stderr]) semChaveSolta(s);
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

// Uma pasta criada com mkdtemp no os.tmpdir() do processo filho, com um arquivo dentro: o caminho sai no console.
const CRIA_TEMPORARIA = `import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
async function criar() {
  const pasta = await mkdtemp(join(tmpdir(), 'trilha-teste-'));
  await writeFile(join(pasta, 'a.json'), '[]');
  console.log('PASTA=' + pasta);
}`;
const pastaDoLog = (logs: string[]): string => (logs.find((l) => l.startsWith('PASTA=')) ?? '').slice('PASTA='.length);
const naPastaDaExecucao = (p: string): boolean => p.startsWith(RUNS_DIR + path.sep) && p.includes(`${path.sep}.tmp${path.sep}trilha-teste-`);

test('o os.tmpdir() do desafio e do script fica dentro da pasta da execução, apagada no fim', async () => {
  const desafio = await runChallenge({ code: CRIA_TEMPORARIA, tests: "test('t', async () => { await criar(); ok(true); });" });
  eq(desafio.results?.map((t: { pass: boolean }) => t.pass), [true], JSON.stringify(desafio));
  const pasta = pastaDoLog(desafio.logs);
  ok(naPastaDaExecucao(pasta), pasta);
  ok(!(await existe(pasta)), pasta);
  const script = await runScript({ code: CRIA_TEMPORARIA + '\nawait criar();' });
  const doScript = pastaDoLog(script.stdout.split('\n'));
  ok(naPastaDaExecucao(doScript), script.stdout + script.stderr);
  ok(!(await existe(doScript)), doScript);
});

test('a pasta temporária some mesmo quando o desafio passa do tempo e o processo é morto', async () => {
  // o teste cria a pasta e nunca termina: o runner mata o processo (SIGKILL), e nenhum finally dele roda
  const r = await runChallenge({ code: CRIA_TEMPORARIA, tests: "test('t', async () => { await criar(); setInterval(() => {}, 1000); await new Promise(() => {}); });" });
  ok(/^Tempo esgotado \(8 s\)/.test(r.fatal ?? ''), JSON.stringify(r));
  const pasta = pastaDoLog(r.logs);
  ok(naPastaDaExecucao(pasta), pasta);
  ok(!(await existe(pasta)), pasta);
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

// ── TypeScript (lang: 'ts'): o tsc confere os tipos e o Node roda com type stripping ──
const TIPOS = 'Tipos (tsc)';
const rodarTs = (code: string, tests: string, files?: Record<string, string>) => runChallenge({ code, tests, files, lang: 'ts' });
const TAREFAS_TS = { 'tarefas.ts': "export interface Tarefa { id: number; titulo: string }\nexport const tarefas: Tarefa[] = [{ id: 1, titulo: 'a' }];\n" };

test('desafio TS certo: "Tipos (tsc)" vem primeiro e passa, e os testes de execução também', async () => {
  const r = await rodarTs(
    'export interface Tarefa { id: number; titulo: string }\nexport function criar(titulo: string): Tarefa {\n  return { id: 1, titulo };\n}',
    "// criar devolve uma Tarefa\ntype _criar = Expect<Equal<ReturnType<typeof criar>, Tarefa>>;\ntest('cria', () => eq(criar('a'), { id: 1, titulo: 'a' }));",
  );
  eq(r.fatal, undefined, JSON.stringify(r));
  eq(r.results, [{ name: TIPOS, pass: true }, { name: 'cria', pass: true }]);
});

test('erro de tipo no código do aluno: "Tipos (tsc)" falha com a linha e o TS2322, e os testes de execução rodam', async () => {
  const r = await rodarTs(
    'interface Tarefa { id: number; titulo: string }\nexport const t: Tarefa = { id: 1, titulo: 2 };\nexport const dobro = (n: number) => n * 2;',
    "test('dobro', () => eq(dobro(2), 4));",
  );
  eq(r.fatal, undefined, JSON.stringify(r));
  eq(r.results, [
    { name: TIPOS, pass: false, error: `seu-codigo.ts:2:35 — ${explicarErroTs(2322)} (TS2322: Type 'number' is not assignable to type 'string'.)` },
    { name: 'dobro', pass: true },
  ]);
  semCaminhoDaExecucao(r);
});

test('parâmetro sem tipo: TS7006 explicado', async () => {
  const r = await rodarTs('export function dobro(n) {\n  return n * 2;\n}', "test('dobro', () => eq(dobro(2), 4));");
  const tipos = r.results?.[0];
  eq(tipos?.pass, false, JSON.stringify(r));
  eq(tipos?.error, `seu-codigo.ts:1:23 — ${explicarErroTs(7006)} (TS7006: Parameter 'n' implicitly has an 'any' type.)`);
  ok(explicarErroTs(7006)!.startsWith('o parâmetro precisa de um tipo'), explicarErroTs(7006));
  eq(r.results?.[1], { name: 'dobro', pass: true });
});

test('teste de tipo que falha: a linha é a de testes.ts, com o comentário de cima', async () => {
  const r = await rodarTs(
    'export function f() {\n  return 1;\n}',
    "test('f roda', () => eq(f(), 1));\n// f devolve um texto\ntype _f = Expect<Equal<ReturnType<typeof f>, string>>;",
  );
  eq(r.results, [
    { name: TIPOS, pass: false, error: `testes.ts:3:18 — f devolve um texto: ${explicarErroTs(2344)} (TS2344: Type 'false' does not satisfy the constraint 'true'.)` },
    { name: 'f roda', pass: true },
  ], JSON.stringify(r));
});

test('@ts-expect-error sobrando: TS2578 explicado, com o comentário de cima', async () => {
  const r = await rodarTs(
    'export function criar(titulo: string | number) {\n  return { titulo: String(titulo) };\n}',
    "// criar recusa um número no título\n// @ts-expect-error\ncriar(1);\ntest('cria', () => eq(criar('a'), { titulo: 'a' }));",
  );
  ok(/deveria dar erro de tipo, mas compilou/.test(explicarErroTs(2578) ?? ''), explicarErroTs(2578));
  eq(r.results, [
    { name: TIPOS, pass: false, error: `testes.ts:2:1 — criar recusa um número no título: ${explicarErroTs(2578)} (TS2578: Unused '@ts-expect-error' directive.)` },
    { name: 'cria', pass: true },
  ], JSON.stringify(r));
});

test('Equal<any, string> é false: dentro de @ts-expect-error, compila', async () => {
  const r = await rodarTs(
    "export const x: string = 'a';",
    "// any não passa por string\n// @ts-expect-error\ntype _any = Expect<Equal<any, string>>;\ntype _x = Expect<Equal<typeof x, string>>;\ntest('x', () => eq(x, 'a'));",
  );
  eq(r.results, [{ name: TIPOS, pass: true }, { name: 'x', pass: true }], JSON.stringify(r));
});

test('enum, namespace e parameter property: TS1294 explicado e o fatal do Node com resumo em português', async () => {
  const casos: [string, RegExp, string][] = [
    ['export enum Cor { Azul, Verde }\nexport const nome = (c: Cor) => Cor[c];', /Troque o enum por uma lista ou um objeto as const e o tipo derivado dele/, 'seu-codigo.ts:1:13'],
    ['export namespace Util {\n  export const dobro = (n: number) => n * 2;\n}', /Troque o namespace por funções/, 'seu-codigo.ts:1:18'],
    ['export class Tarefa {\n  constructor(public titulo: string) {}\n}', /Declare o campo na classe/, 'seu-codigo.ts:2:15'],
  ];
  for (const [code, dica, posicao] of casos) {
    const r = await rodarTs(code, "test('t', () => ok(true));");
    ok(/^O Node só apaga os tipos: enum, namespace e parameter properties não rodam nele \(seu-codigo\.ts:\d+\)\. /.test(r.fatal ?? ''), JSON.stringify(r));
    ok(dica.test(r.fatal ?? ''), r.fatal);
    ok((r.stderr ?? '').includes(`${posicao} — ${explicarErroTs(1294)} (TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled.)`), r.stderr);
    ok((r.stderr ?? '').includes('ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX'), r.stderr);
    // o Node mostra as linhas em volta do enum: nada do cabeçalho interno nem das linhas que a trilha junta
    ok(!(r.stderr ?? '').includes('triggerUncaughtException') && !(r.stderr ?? '').includes('// ----'), r.stderr);
    // depois da mensagem, só a versão do Node: o objeto do erro ({ code: 'ERR_…' }) não fica com } nem code: soltos
    const depois = (r.stderr ?? '').split('SyntaxError [ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]: ')[1] ?? '';
    eq(depois.split('\n').slice(1).filter((l) => l.trim()), [`Node.js ${process.version}`], r.stderr);
    semCaminhoDaExecucao(r);
  }
});

test('arquivo de apoio .ts importado com ./tarefas.ts e import type: passa', async () => {
  const r = await rodarTs(
    "import type { Tarefa } from './tarefas.ts';\nimport { tarefas } from './tarefas.ts';\nexport const titulos = (lista: Tarefa[] = tarefas): string[] => lista.map((t) => t.titulo);",
    "test('titulos', () => eq(titulos(), ['a']));\ntest('os testes também importam', async () => { const m = await import('./tarefas.ts'); eq(m.tarefas.length, 1); });",
    TAREFAS_TS,
  );
  eq(r.results, [{ name: TIPOS, pass: true }, { name: 'titulos', pass: true }, { name: 'os testes também importam', pass: true }], JSON.stringify(r));
  // o arquivo de apoio também é conferido, com o caminho relativo
  const errado = await rodarTs("import { n } from './util/num.ts';\nexport const m = n;", "test('t', () => ok(true));", { 'util/num.ts': "export const n: number = 'um';\n" });
  eq(errado.results?.[0], { name: TIPOS, pass: false, error: `./util/num.ts:1:14 — ${explicarErroTs(2322)} (TS2322: Type 'string' is not assignable to type 'number'.)` });
});

test('erro de sintaxe TS: fatal com seu-codigo.ts:N, sem rodar o Node', async () => {
  const casos: [string, string][] = [
    ['export const a = (;', 'seu-codigo.ts:1:19 — TS1109: Expression expected.'],
    ['export const t: = 1;', 'seu-codigo.ts:1:17 — TS1110: Type expected.'],
    // a chave que falta: o tsc acusa no fim do código do aluno, e não nos testes que vêm depois dele no desafio
    ['export function f() {\n  return 1;\n', "seu-codigo.ts:3:1 — TS1005: '}' expected."],
  ];
  for (const [code, fatal] of casos) {
    const r = await rodarTs(code, "test('t', () => ok(true));");
    eq([r.fatal, r.results, r.logs], [fatal, undefined, []], JSON.stringify(r));
    semCaminhoDaExecucao(r);
  }
});

test('erro TS1xxx que o Node roda (TS1117, TS1064): vai para "Tipos (tsc)", e os testes rodam', async () => {
  const casos: [string, string, string][] = [
    ['export const t = { id: 1, id: 2 };', "test('t', () => eq(t.id, 2));", 'seu-codigo.ts:1:27 — TS1117: An object literal cannot have multiple properties with the same name.'],
    ['export async function f(): number {\n  return 1;\n}', "test('t', async () => eq(await f(), 1));", `seu-codigo.ts:1:28 — ${explicarErroTs(1064)} (TS1064: The return type of an async function or method must be the global Promise<T> type. Did you mean to write 'Promise<number>'?)`],
  ];
  for (const [code, tests, erro] of casos) {
    const r = await rodarTs(code, tests);
    eq(r.fatal, undefined, JSON.stringify(r));
    eq(r.results, [{ name: TIPOS, pass: false, error: erro }, { name: 't', pass: true }], JSON.stringify(r));
  }
});

test('desafio TS: nome declarado duas vezes no código do aluno dá o fatal do Node, com a linha dele', async () => {
  const r = await rodarTs('let a = 1;\nlet a = 2;\nexport const b = a;', "test('t', () => {});");
  eq(r.fatal, "SyntaxError: Identifier 'a' has already been declared", JSON.stringify(r));
  ok((r.stderr ?? '').startsWith('seu-codigo.ts:2\n'), r.stderr);
  ok(!/^\s+at /m.test(r.stderr ?? ''), r.stderr);
  // a conferência de sintaxe usa recursos experimentais do Node: o aviso deles não chega ao aluno
  ok(!(r.stderr ?? '').includes('ExperimentalWarning'), r.stderr);
  semCaminhoDaExecucao(r);
});

test('desafio TS: o alvo é o ES2024 do Node 24 (Object.groupBy, Promise.withResolvers, a flag v)', async () => {
  const r = await rodarTs(
    'export function agruparPor<T, K extends PropertyKey>(lista: T[], chave: (item: T) => K): Partial<Record<K, T[]>> {\n  return Object.groupBy(lista, chave);\n}\nexport const maiuscula = /[\\p{L}--[a-z]]/v;',
    "test('agrupa', () => eq(agruparPor([1, 2, 3], (n) => (n % 2 ? 'impar' : 'par')), { impar: [1, 3], par: [2] }));\ntest('flag v', () => ok(maiuscula.test('A') && !maiuscula.test('a')));\ntest('withResolvers', async () => {\n  const { promise, resolve } = Promise.withResolvers<number>();\n  resolve(1);\n  eq(await promise, 1);\n});",
  );
  eq(r.results, [{ name: TIPOS, pass: true }, { name: 'agrupa', pass: true }, { name: 'flag v', pass: true }, { name: 'withResolvers', pass: true }], JSON.stringify(r));
  ok(!r.logs.some((l) => l.includes('ExperimentalWarning')), JSON.stringify(r.logs));
  eq(await checkTypes({ code: "const g = Object.groupBy(['a', 'bb'], (s) => s.length);\nconsole.log(g);" }), null);
});

test('desafio TS: o aluno não troca o Equal nem o Expect dos testes de tipo', async () => {
  const casos: [string, string][] = [
    ['type Equal<A, B> = A;\nexport const f = (): string => "a";', 'Equal'],
    ['type Equal<A, B> = true;\nexport const f = (): string => "a";', 'Equal'],
    ['interface Expect { a: 1 }\nexport const f = (): string => "a";', 'Expect'],
  ];
  for (const [code, nome] of casos) {
    const r = await rodarTs(code, "// f devolve um número\ntype _f = Expect<Equal<ReturnType<typeof f>, number>>;\ntest('t', () => {});");
    eq(r.fatal, `O nome ${nome} já existe nos desafios (é um dos tipos dos testes de tipo): dê outro nome ao seu tipo.`, JSON.stringify(r));
    ok(new RegExp(`seu-codigo\\.ts:1:\\d+ — TS2300: Duplicate identifier '${nome}'\\.`).test(r.stderr ?? ''), r.stderr);
    eq(r.results, undefined);
    semCaminhoDaExecucao(r);
  }
});

test('desafio TS: declaração global no código do aluno não vira erro falso', async () => {
  const r = await rodarTs(
    "declare global { const VERSAO: string }\nexport const versao = (): string => VERSAO;\nexport const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));",
    "test('t', () => ok(typeof versao === 'function'));",
  );
  eq(r.results, [{ name: TIPOS, pass: true }, { name: 't', pass: true }], JSON.stringify(r));
});

test('teste de tipo em várias linhas: o comentário de cima da instrução vale para a linha de dentro', async () => {
  const r = await rodarTs(
    'export function f() {\n  return 1;\n}',
    "// f devolve um texto\ntype _f = Expect<\n  Equal<ReturnType<typeof f>, string>\n>;\n// o objeto tem título\nconst o: { titulo: string } = {\n  titulo: 1,\n};\ntest('f roda', () => eq(f(), 1));\n// x é um número\nconst x: number = 1;\nconst y: string =\n  x;",
  );
  eq(r.results?.[0], {
    name: TIPOS,
    pass: false,
    error: [
      `testes.ts:3:3 — f devolve um texto: ${explicarErroTs(2344)} (TS2344: Type 'false' does not satisfy the constraint 'true'.)`,
      `testes.ts:7:3 — o objeto tem título: ${explicarErroTs(2322)} (TS2322: Type 'number' is not assignable to type 'string'.)`,
      // a instrução de cima terminou com ;: o comentário de antes dela não vale para esta
      `testes.ts:12:7 — ${explicarErroTs(2322)} (TS2322: Type 'number' is not assignable to type 'string'.)`,
    ].join('\n'),
  }, JSON.stringify(r));
});

test('pacote sem tipos (TS7016): o caminho do node_modules aparece relativo, sem a pasta do projeto', async () => {
  const r = await rodarTs("import express from 'express';\nexport const app = express();", "test('t', () => ok(app));");
  const tipos = r.results?.[0]?.error ?? '';
  ok(tipos.includes("'node_modules/express/index.js' implicitly has an 'any' type"), JSON.stringify(r));
  ok(!tipos.includes('/Users/') && !tipos.includes(ROOT), tipos);
  semCaminhoDaExecucao(r);
  const conferido = (await checkTypes({ code: "import express from 'express';\nconsole.log(typeof express);" })) ?? '';
  ok(conferido.startsWith('main.ts:1:21 — TS7016: ') && conferido.includes("'node_modules/express/index.js'"), conferido);
  ok(!conferido.includes('/Users/') && !conferido.includes(ROOT), conferido);
});

test('desafio TS: erro em tempo de execução aponta a linha de seu-codigo.ts', async () => {
  const r = await rodarTs("export const a: number = 1;\nthrow new Error('x');", "test('t', () => ok(true));");
  eq(r.fatal, 'Error: x', JSON.stringify(r));
  ok(/seu-codigo\.ts:2\b/.test(r.stderr ?? ''), r.stderr);
  semCaminhoDaExecucao(r);
});

test('desafio TS: nome dos testes declarado de novo dá o fatal em português', async () => {
  const r = await rodarTs('const ok = 1;\nexport const a = ok;', "test('t', () => {});");
  eq(r.fatal, 'O nome ok já existe nos desafios (é uma das funções dos testes): dê outro nome à sua variável ou função.', JSON.stringify(r));
  ok(/seu-codigo\.ts:1\b/.test(r.stderr ?? ''), r.stderr);
  semCaminhoDaExecucao(r);
});

test('desafio TS: os tipos do Node (process.argv, node:fs), e simularFetch, sleep e os ajudantes dos testes tipados', async () => {
  const r = await rodarTs(
    "import { readFileSync } from 'node:fs';\nexport const ler = (p: string): string => readFileSync(p, 'utf8');\nexport const primeiro: string = process.argv[0]!;\nexport const n: number = process.argv[0];",
    "test('fetch simulado', async () => {\n  const f = simularFetch({ '/t': { json: [1] } });\n  globalThis.fetch = f;\n  await sleep(1);\n  eq(await (await fetch('/t')).json(), [1]);\n  eq(f.chamadas[0]!.method, 'GET');\n  ok(primeiro.length > 0);\n  await throws(() => { throw new Error('x'); });\n});",
  );
  eq(r.results, [
    { name: TIPOS, pass: false, error: `seu-codigo.ts:4:14 — ${explicarErroTs(2322)} (TS2322: Type 'string' is not assignable to type 'number'.)` },
    { name: 'fetch simulado', pass: true },
  ], JSON.stringify(r));
});

test('desafio TS: import sem extensão, com .js e de um tipo sem import type: resumo em português', async () => {
  const casos: [string, string][] = [
    ["import { tarefas } from './tarefas';\nexport const n = tarefas.length;", "O import de './tarefas' no seu código não achou o arquivo: no ESM o import precisa da extensão: './tarefas.ts'"],
    ["import { tarefas } from './tarefas.js';\nexport const n = tarefas.length;", "O import de './tarefas.js' no seu código não achou o arquivo: ele é um arquivo TypeScript, então o import leva a extensão .ts: './tarefas.ts'"],
    ["import { Tarefa, tarefas } from './tarefas.ts';\nexport const t: Tarefa | undefined = tarefas[0];", "O arquivo ./tarefas.ts exporta Tarefa só como tipo, e o Node apaga os tipos antes de rodar: importe com import type { Tarefa } from './tarefas.ts'"],
  ];
  for (const [code, fatal] of casos) {
    const r = await rodarTs(code, "test('t', () => ok(true));", TAREFAS_TS);
    eq(r.fatal, fatal, JSON.stringify(r));
    semCaminhoDaExecucao(r);
  }
});

test('desafio TS: arquivo de apoio com nome reservado do modo TS é recusado', async () => {
  for (const nome of ['desafio.ts', 'seu-codigo.ts', 'tsconfig.json', 'globais.d.ts', 'fetch-falso.d.ts', 'preludio.js']) {
    const r = await rodarTs('export const x = 1;', "test('x', () => eq(x, 1));", { [nome]: 'export const y = 2;' });
    eq(r, { fatal: `Arquivo de apoio com nome inválido: ${nome}`, logs: [] });
  }
});

test('runScript com lang ts: grava main.ts e roda no Node', async () => {
  const r = await runScript({
    lang: 'ts',
    code: "import type { Tarefa } from './tarefas.ts';\nimport { tarefas } from './tarefas.ts';\nconst t: Tarefa = tarefas[0]!;\nconsole.log(t.titulo, process.argv[2]);",
    args: ['x'],
    files: TAREFAS_TS,
  });
  eq([r.exitCode, r.stdout, r.stderr], [0, 'a x\n', '']);
  const erro = await runScript({ lang: 'ts', code: "const a: number = 1;\nthrow new Error('quebrou');" });
  eq(erro.exitCode, 1);
  ok(/^main\.ts:2\b/m.test(erro.stderr) && erro.stderr.includes('Error: quebrou'), erro.stderr);
  ok(!erro.stderr.includes(RUNS_DIR), erro.stderr);
});

test('checkTypes: null no código certo e os erros mapeados no errado', async () => {
  eq(await checkTypes({ code: "import { readFileSync } from 'node:fs';\nconst texto: string = readFileSync('x.txt', 'utf8');\nconst n: number = process.argv.length;\nconsole.log(texto, n);" }), null);
  // sem o @types/node, process seria "Cannot find name 'process'"
  eq(await checkTypes({ code: 'const n: number = process.argv[0];' }), `main.ts:1:7 — ${explicarErroTs(2322)} (TS2322: Type 'string' is not assignable to type 'number'.)`);
  // as linhas de detalhe do tsc entram na mesma mensagem; dois erros, duas linhas
  eq(await checkTypes({ code: "function g(p: { a: string }) {}\nconst o = { a: 1 };\ng(o);\ng();" }), [
    `main.ts:3:3 — ${explicarErroTs(2345)} (TS2345: Argument of type '{ a: number; }' is not assignable to parameter of type '{ a: string; }'. Types of property 'a' are incompatible. Type 'number' is not assignable to type 'string'.)`,
    `main.ts:4:1 — ${explicarErroTs(2554)} (TS2554: Expected 1 arguments, but got 0.)`,
  ].join('\n'));
  // os arquivos de apoio entram, e o fetch-falso.js tem tipos (exemplos e saídas importam simularFetch dele)
  eq(await checkTypes({
    // (no @types/node, o json() da Response devolve Promise<unknown>)
    code: "import type { Tarefa } from './tarefas.ts';\nimport { simularFetch } from './fetch-falso.js';\nconst f = simularFetch({ '/t': { json: [] } });\nconst lista = (await (await f('/t')).json()) as Tarefa[];\nconsole.log(lista, f.chamadas.length);",
    files: TAREFAS_TS,
  }), null);
  // os testes de tipo valem em exemplo e saída; sleep e simularFetch globais são só dos desafios
  eq(await checkTypes({ code: 'type _ = Expect<Equal<1, 1>>;' }), null);
  eq(await checkTypes({ code: 'await sleep(1);' }), `main.ts:1:7 — ${explicarErroTs(2304)} (TS2304: Cannot find name 'sleep'.)`);
  // o dirname sem import: o tsc sugere o __dirname do CommonJS, e a explicação troca a sugestão pelo import
  const semImport = (await checkTypes({ code: "console.log(dirname('a/b.json'));" })) ?? '';
  ok(/Did you mean '__dirname'/.test(semImport) && /import \{ dirname \} from 'node:path'/.test(semImport) && /import\.meta\.dirname/.test(semImport), semImport);
  ok(!semImport.includes(explicarErroTs(2552) ?? '-') && !/filename/.test(semImport.split(' (TS2552')[0] ?? ''), semImport);
  // o filename não vem de módulo nenhum: a explicação é só o import.meta.filename
  const semNome = (await checkTypes({ code: 'console.log(filename);' })) ?? '';
  ok(/Did you mean '__filename'/.test(semNome) && /import\.meta\.filename/.test(semNome), semNome);
  ok(!/node:path|dirname/.test(semNome.split(' (TS2552')[0] ?? ''), semNome);
  // um nome sem sugestão (TS2304), como o basename sem import, fica com a explicação comum
  eq(await checkTypes({ code: "console.log(basename('a/b.json'));" }), `main.ts:1:13 — ${explicarErroTs(2304)} (TS2304: Cannot find name 'basename'.)`);
});

test('explicarErroTs: explicação para os erros mais comuns, e nada para os outros', () => {
  // 2353, 2769, 2786, 7031, 2561, 2739 e 2740 vieram com as telas React (test/tela-tipos.test.ts, no texto real do tsc)
  for (const codigo of [2322, 2345, 2339, 2741, 2367, 2531, 18047, 18048, 7006, 2578, 1294, 2307, 2304, 2554, 2344, 2835, 1484, 1064, 2552, 2551, 2355, 2366, 2693, 2488, 18046, 2571, 7053, 2536, 2749, 2305, 1361, 2677, 2353, 2769, 2786, 7031, 2561, 2739, 2740]) {
    ok(explicarErroTs(codigo), `sem explicação para TS${codigo}`);
  }
  eq(explicarErroTs(1005), undefined);
  eq(explicarErroTs(2564), undefined);
  // os dois "Did you mean": a explicação manda olhar a sugestão do tsc
  for (const codigo of [2552, 2551]) ok(/Did you mean/.test(explicarErroTs(codigo) ?? ''), explicarErroTs(codigo));
  // o tipo usado como valor (Status.Aberta sem o enum) e o retorno que falta
  ok(/só um tipo/.test(explicarErroTs(2693) ?? ''), explicarErroTs(2693));
  ok(/return/.test(explicarErroTs(2355) ?? '') && /default/.test(explicarErroTs(2366) ?? ''), explicarErroTs(2366));
  ok(/iterável/.test(explicarErroTs(2488) ?? ''), explicarErroTs(2488));
  // o TS2344 aparece em dois lugares: no teste de tipo que falha (o tipo escrito não é o que o teste espera) e num
  // tipo passado a um genérico que não cumpre a restrição (o Pick com um nome que não é campo)
  ok(/não é o que o teste espera/.test(explicarErroTs(2344) ?? '') && /Pick/.test(explicarErroTs(2344) ?? ''), explicarErroTs(2344));
  // o tsc sugere './x.js', mas aqui o import de um arquivo TypeScript leva .ts
  ok(/\.ts/.test(explicarErroTs(2835) ?? '') && /\.\/tarefas\.ts/.test(explicarErroTs(2835) ?? ''), explicarErroTs(2835));
  ok(/import type/.test(explicarErroTs(1484) ?? ''), explicarErroTs(1484));
  ok(/Promise<T>/.test(explicarErroTs(1064) ?? ''), explicarErroTs(1064));
  // o dado de fora usado sem conferir, e a chave string onde o tipo pede keyof
  ok(/unknown/.test(explicarErroTs(18046) ?? '') && /Array\.isArray/.test(explicarErroTs(18046) ?? ''), explicarErroTs(18046));
  ok(/keyof T/.test(explicarErroTs(7053) ?? ''), explicarErroTs(7053));
  // o unknown sem nome (TS2571) explica igual ao com nome (TS18046), e o K extends string em T[K] pede keyof T
  eq(explicarErroTs(2571), explicarErroTs(18046));
  ok(/K extends keyof T/.test(explicarErroTs(2536) ?? ''), explicarErroTs(2536));
  ok(/não exporta/.test(explicarErroTs(2305) ?? ''), explicarErroTs(2305));
  // a função usada como tipo, sem o typeof
  ok(/ReturnType<typeof f>/.test(explicarErroTs(2749) ?? ''), explicarErroTs(2749));
  // o TS1294 vale para enum, namespace e parameter property: a dica de cada um fica no resumo do Node
  ok(/enum, namespace e parameter properties/.test(explicarErroTs(1294) ?? '') && !/Troque/.test(explicarErroTs(1294) ?? ''), explicarErroTs(1294));
  // o predicado (valor is T) com um T que não cabe no parâmetro: o caminho é receber unknown
  ok(/\bis\b/.test(explicarErroTs(2677) ?? '') && /unknown/.test(explicarErroTs(2677) ?? ''), explicarErroTs(2677));
});

test('predicado com um tipo que não cabe no parâmetro: TS2677 explicado, com a mensagem do tsc', async () => {
  const code = 'interface Tarefa { id: number }\n\nfunction ehTarefa(valor: string): valor is Tarefa {\n  return valor.length > 0;\n}\nconsole.log(ehTarefa(\'a\'));';
  eq(await checkTypes({ code }), `main.ts:3:44 — ${explicarErroTs(2677)} (TS2677: A type predicate's type must be assignable to its parameter's type. Type 'Tarefa' is not assignable to type 'string'.)`);
});

test('import de arquivo TS sem extensão: TS2835 explicado, também no import type (que o Node apaga)', async () => {
  const r = await rodarTs("import type { Tarefa } from './tarefas';\nexport const t: Tarefa = { id: 1, titulo: 'a' };", "test('t', () => eq(t.id, 1));", TAREFAS_TS);
  eq(r.results, [
    { name: TIPOS, pass: false, error: `seu-codigo.ts:1:29 — ${explicarErroTs(2835)} (TS2835: Relative import paths need explicit file extensions in ECMAScript imports when '--moduleResolution' is 'node16' or 'nodenext'. Did you mean './tarefas.js'?)` },
    { name: 't', pass: true },
  ], JSON.stringify(r));
});

// TRILHA_TSC (só dos testes) troca o caminho do tsc: um que não existe e um que nunca termina.
async function comTsc<T>(caminho: string, fn: () => Promise<T>): Promise<T> {
  const antes = process.env.TRILHA_TSC;
  process.env.TRILHA_TSC = caminho;
  try {
    return await fn();
  } finally {
    if (antes === undefined) delete process.env.TRILHA_TSC;
    else process.env.TRILHA_TSC = antes;
  }
}
const SEM_TSC = 'O TypeScript (tsc) não está instalado: rode npm install na pasta da trilha.';

// As falhas do tsc (que falta, que quebra, que passa do tempo) não são do aluno: o resultado vem com infra: true, e a
// página mostra o fatal sem contar um erro (src/formats/desafio/desfecho.ts).
test('sem o tsc: tscDisponivel é false, e o desafio TS (com infra) e o checkTypes dizem para instalar', async () => {
  ok(tscDisponivel());
  await comTsc(path.join(tmpdir(), 'nao-existe-' + randomUUID(), 'tsc'), async () => {
    eq(tscDisponivel(), false);
    eq(await rodarTs('export const x = 1;', "test('x', () => eq(x, 1));"), { fatal: SEM_TSC, infra: true, logs: [] });
    eq(await checkTypes({ code: 'const x = 1;' }), SEM_TSC);
  });
});

// O lançador do TypeScript 7 (node_modules/typescript/bin/tsc) só chama o executável do pacote nativo
// @typescript/typescript-<plataforma>-<arquitetura>. Sem ele (npm install --omit=optional, um node_modules copiado de
// outro computador), cada execução quebraria com "Unable to resolve @typescript/…", em inglês: conta como tsc ausente,
// e a página mostra o aviso de instalar e reiniciar. Aqui, um lançador falso numa pasta temporária, apagada no fim.
test('tscDisponivel: o lançador do typescript sem o executável nativo da plataforma conta como tsc ausente', async () => {
  const raiz = await mkdtemp(path.join(tmpdir(), 'trilha-tsc-'));
  try {
    const typescript = path.join(raiz, 'node_modules', 'typescript');
    await mkdir(path.join(typescript, 'bin'), { recursive: true });
    await writeFile(path.join(typescript, 'package.json'), '{"name":"typescript","version":"7.0.2","type":"module"}');
    await writeFile(path.join(typescript, 'bin', 'tsc'), '#!/usr/bin/env node\nimport "../lib/tsc.js";\n');
    const pacoteNativo = async (nome: string) => {
      const pasta = path.join(raiz, 'node_modules', '@typescript', nome);
      await mkdir(path.join(pasta, 'lib'), { recursive: true });
      await writeFile(path.join(pasta, 'package.json'), JSON.stringify({ name: '@typescript/' + nome, exports: { './package.json': './package.json' } }));
      return pasta;
    };
    await comTsc(path.join(typescript, 'bin', 'tsc'), async () => {
      // nenhum pacote nativo
      eq(tscDisponivel(), false);
      eq(await rodarTs('export const x = 1;', "test('x', () => eq(x, 1));"), { fatal: SEM_TSC, infra: true, logs: [] });
      eq(await checkTypes({ code: 'const x = 1;' }), SEM_TSC);
      // o de outra plataforma não serve
      const outra = process.platform === 'sunos' ? 'typescript-aix-ppc64' : 'typescript-sunos-x64';
      await writeFile(path.join(await pacoteNativo(outra), 'lib', 'tsc'), '');
      eq(tscDisponivel(), false);
      // o desta plataforma sem o executável (lib/tsc) também não
      const nativo = await pacoteNativo(`typescript-${process.platform}-${process.arch}`);
      eq(tscDisponivel(), false);
      await writeFile(path.join(nativo, 'lib', process.platform === 'win32' ? 'tsc.exe' : 'tsc'), '');
      eq(tscDisponivel(), true);
    });
  } finally {
    await rm(raiz, { recursive: true, force: true });
  }
  // o tsc do projeto tem o pacote nativo instalado
  ok(tscDisponivel());
});

test('tsc que quebra sem listar erros: fatal em português com o motivo, com infra', async () => {
  await comTsc(path.join(import.meta.dirname, 'fixtures', 'tsc-quebrado.ts'), async () => {
    const fatal = 'Não consegui conferir os tipos com o tsc: Error: o tsc quebrou';
    eq(await rodarTs('export const x = 1;', "test('x', () => eq(x, 1));"), { fatal, infra: true, logs: [] });
    // com um erro de sintaxe do aluno, a falha do tsc vem antes: ele não chegou a conferir nada
    eq(await rodarTs('export const a = (;', "test('t', () => ok(true));"), { fatal, infra: true, logs: [] });
    eq(await checkTypes({ code: 'const x = 1;' }), fatal);
  });
});

// O limite é de 10 s; TRILHA_LIMITE_TSC_MS (lido a cada execução do tsc) troca o tempo no teste.
test('tsc que passa do tempo limite: fatal em português, com infra, sem travar', async () => {
  eq(LIMITE_TSC_MS, 10_000);
  eq(tscEsgotado(LIMITE_TSC_MS), 'Tempo esgotado (10 s) na conferência de tipos: o tsc não terminou. Tente de novo.');
  await comTsc(path.join(import.meta.dirname, 'fixtures', 'tsc-lento.ts'), async () => {
    process.env.TRILHA_LIMITE_TSC_MS = '150';
    try {
      const t0 = performance.now();
      const r = await rodarTs('export const x = 1;', "test('x', () => eq(x, 1));");
      eq(r, { fatal: 'Tempo esgotado (150 ms) na conferência de tipos: o tsc não terminou. Tente de novo.', infra: true, logs: [] });
      ok(performance.now() - t0 < 1000, `${performance.now() - t0} ms`);
    } finally {
      delete process.env.TRILHA_LIMITE_TSC_MS;
    }
  });
});

test('o erro do aluno não leva infra: tipo, sintaxe, fatal do Node, erro quando roda e tempo esgotado', async () => {
  const casos: [string, string, string][] = [
    ['erro de tipo', "export const n: number = 'um';", "test('n', () => eq(n, 'um'));"],
    ['erro de sintaxe', 'export const a = (;', "test('t', () => ok(true));"],
    ['nome declarado duas vezes (fatal do Node)', 'let a = 1;\nlet a = 2;\nexport const b = a;', "test('t', () => {});"],
    ['erro quando o código roda', "throw new Error('quebrei');", "test('t', () => ok(true));"],
    ['laço infinito (tempo esgotado do código do aluno)', 'while (true) {}', "test('t', () => ok(true));"],
  ];
  for (const [nome, code, tests] of casos) {
    const r = await rodarTs(code, tests);
    ok(r.fatal !== undefined || r.results?.some((t) => !t.pass), nome + ': ' + JSON.stringify(r));
    ok(!('infra' in r), nome + ': ' + JSON.stringify(r));
  }
  // no desafio JS, nada de tsc: nem o erro de sintaxe nem o que roda levam infra
  for (const code of ['const a = (;', "throw new Error('quebrei');"]) {
    const r = await runChallenge({ code, tests: "test('t', () => ok(true));" });
    ok(r.fatal !== undefined && !('infra' in r), JSON.stringify(r));
  }
});
