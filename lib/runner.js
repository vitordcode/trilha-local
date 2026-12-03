// Executa código do aluno num processo Node separado.
// - runChallenge: código + testes da trilha, devolve o resultado de cada teste
// - runScript: executa um arquivo livre (playground e "prever saída") e devolve stdout/stderr
// Os dois gravam na pasta da execução os arquivos de apoio (`files`) e o fetch-falso.js (o fetch simulado).
import { spawn } from 'node:child_process';
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
// As execuções ficam dentro do projeto para que `import 'express'` resolva o node_modules daqui
const RUNS_DIR = path.join(ROOT, '.runs');
const MARKER = '__TRILHA_RESULTS__';
const MAX_OUTPUT = 200_000;
const FETCH_FALSO = 'fetch-falso.js';
const PRELUDIO = 'preludio.js';
const INVALIDO = 'Arquivo de apoio com nome inválido: ';
const SEM_INTERNET = 'Os desafios rodam sem internet: os testes trocam o fetch por simularFetch.';

// preludio.js, o PRIMEIRO import do desafio.mjs. No ESM, os módulos importados rodam antes do corpo de quem importa:
// se isto ficasse no desafio.mjs, os arquivos de apoio rodariam antes (sem simularFetch, e com o fetch de verdade).
// Aqui ele roda antes de tudo, então o código do aluno e os arquivos de apoio já veem o simularFetch global e o fetch
// sem internet; um arquivo de apoio que instala o próprio fetch falso roda depois e vale.
// O fetch sem internet recusa na hora. Só o próprio computador responde: os desafios de Node real sobem um servidor
// na porta 0 e o testam com fetch. A URL é lida uma vez só e vira um Request (com o construtor guardado aqui): o que
// vai para a rede é o que foi conferido, mesmo com um toString que muda ou um Request com `url` redefinida. O fetch de
// verdade fica neste módulo, fora do alcance do código do aluno.
const PRELUDIO_JS = `import { simularFetch } from './${FETCH_FALSO}';
globalThis.simularFetch = simularFetch;
// A sleep dos testes é global, e não uma const do desafio.mjs: o aluno que escreve a própria sleep (a teoria ensina)
// só a sombreia no módulo dele, sem "Identifier 'sleep' has already been declared".
globalThis.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fetchReal = globalThis.fetch;
const RequestReal = Request;
const URLReal = URL;
const urlDoRequest = Object.getOwnPropertyDescriptor(RequestReal.prototype, 'url').get;
const hostDaUrl = Object.getOwnPropertyDescriptor(URLReal.prototype, 'hostname').get;
const LOCAL = new Set(['127.0.0.1', 'localhost', '[::1]']);
const semInternet = () => Promise.reject(new Error(${JSON.stringify(SEM_INTERNET)}));
const local = (url) => URLReal.canParse(url) && LOCAL.has(hostDaUrl.call(new URLReal(url)));
globalThis.fetch = (input, init) => {
  try {
    // Um texto só (toString uma vez), ou a URL interna do Request (o getter original, não uma \`url\` redefinida):
    // é ela que é conferida e é ela que vai para a rede.
    const ehRequest = input instanceof RequestReal;
    const alvo = ehRequest ? urlDoRequest.call(input) : String(input);
    if (!local(alvo)) return semInternet();
    return fetchReal(new RequestReal(ehRequest ? input : alvo, init));
  } catch (err) {
    return Promise.reject(err);
  }
};
`;

// Mesmo contrato de testes do navegador: test, eq, ok, throws e sleep (esta vem do preludio.js, global).
// test, eq, ok e throws ficam const do desafio.mjs: sombreados pelo aluno, os testes quebrariam ("ok is not a
// function"); declarados de novo, o fatal vira a mensagem de nomeDeclaradoDeNovo.
const AJUDANTES = ['test', 'eq', 'ok', 'throws'];
const INTERNOS = ['__cases', '__fmt', '__deep', '__createRequire', 'require'];
const PRELUDE = `
const __cases = [];
const test = (name, fn) => { __cases.push({ name, fn }); };
const __fmt = (v) => { if (typeof v === 'string') return v; try { return JSON.stringify(v); } catch { return String(v); } };
const __deep = (a, b) => {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Map && b instanceof Map) return a.size === b.size && [...a].every(([k, v]) => b.has(k) && __deep(v, b.get(k)));
  if (a instanceof Set && b instanceof Set) return a.size === b.size && [...a].every((v) => b.has(v));
  if (Buffer.isBuffer(a) && Buffer.isBuffer(b)) return a.equals(b);
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => __deep(a[k], b[k]));
};
const eq = (actual, expected, msg) => { if (!__deep(actual, expected)) throw new Error((msg ? msg + ': ' : '') + 'esperado ' + __fmt(expected) + ', recebido ' + __fmt(actual)); };
const ok = (v, msg) => { if (!v) throw new Error(msg || 'esperado valor verdadeiro, recebido ' + __fmt(v)); };
const throws = async (fn, msg) => { let t = false; try { await fn(); } catch { t = true; } if (!t) throw new Error(msg || 'esperado que lançasse um erro'); };
`;

// O código do aluno passou no node --check, mas o desafio.mjs juntado não compila porque um nome foi declarado duas
// vezes: pelo aluno e pelo prelúdio (uma das funções dos testes ou um nome interno), ou pelo aluno e pelos testes.
// Devolve a explicação em português, ou undefined quando o erro é outro.
// Só vale para o erro de ligação do módulo: o stderr dele começa pela posição no desafio.mjs (já como seu-codigo.mjs,
// testes.mjs ou trilha.mjs) e não tem quadros de pilha nesses arquivos. Um console.error com o mesmo texto, um eval
// ou um throw do próprio aluno ficam com a mensagem do Node.
function nomeDeclaradoDeNovo(stderr) {
  const linhas = stderr.split('\n');
  if (!/^(seu-codigo|testes|trilha)\.mjs:\d+$/.test(linhas[0] ?? '')) return undefined;
  if (linhas.some((l) => /^\s+at .*\b(seu-codigo|testes|trilha)\.mjs:\d+/.test(l))) return undefined;
  const nome = /^SyntaxError: Identifier '([^']+)' has already been declared$/.exec(resumoDoErro(stderr) ?? '')?.[1];
  if (nome === undefined) return undefined;
  if (AJUDANTES.includes(nome)) return `O nome ${nome} já existe nos desafios (é uma das funções dos testes): dê outro nome à sua variável ou função.`;
  if (INTERNOS.includes(nome)) return `O nome ${nome} é reservado pela trilha nos desafios: dê outro nome à sua variável ou função.`;
  return `O nome ${nome} também é declarado nos testes deste desafio: dê outro nome à sua variável ou função.`;
}

const RUNNER = `
;await (async () => {
  const __results = [];
  for (const c of __cases) {
    let timer;
    try {
      await Promise.race([
        Promise.resolve().then(c.fn),
        new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('teste passou de 4 s')), 4000); }),
      ]);
      __results.push({ name: c.name, pass: true });
    } catch (err) {
      __results.push({ name: c.name, pass: false, error: (err && err.message) || String(err) });
    } finally { clearTimeout(timer); }
  }
  process.stdout.write('\\n${MARKER}' + JSON.stringify(__results) + '\\n');
})();
`;

// Nome de arquivo de apoio: caminho relativo que fica dentro da pasta da execução. Recusa em vez de consertar:
// vazio ou só espaços, absoluto, com um segmento `..`, com barra invertida, terminado em `/` ou `/.`, ou um dos
// arquivos que o próprio runner grava, nem como pasta (comparado em minúsculas: no macOS, Fetch-Falso.js e
// fetch-falso.js são o mesmo arquivo).
function nomeInvalido(nome, reservados) {
  if (!nome.trim() || nome.includes('\\') || nome.includes('\0') || path.isAbsolute(nome)) return true;
  const partes = nome.split('/');
  if (partes.includes('..') || partes.at(-1) === '' || partes.at(-1) === '.') return true;
  const normal = path.posix.normalize(nome).toLowerCase();
  return normal === '.' || reservados.includes(normal.split('/')[0]);
}

// O primeiro problema dos arquivos de apoio, como mensagem para o aluno (ou undefined): nome inválido, ou um nome
// que é arquivo e também pasta de outro ({ 'a': …, 'a/b.js': … }), que o disco não aceita.
function problemaNosArquivos(files, reservados) {
  const nomes = Object.keys(files);
  const invalido = nomes.find((nome) => nomeInvalido(nome, reservados));
  if (invalido !== undefined) return INVALIDO + invalido;
  const normais = nomes.map((nome) => [nome, path.posix.normalize(nome).toLowerCase()]);
  for (const [arquivo, a] of normais) {
    const dentro = normais.find(([, b]) => b.startsWith(a + '/'));
    if (dentro) return `Arquivos de apoio em conflito: ${arquivo} é um arquivo, então não pode ser a pasta de ${dentro[0]}`;
  }
  return undefined;
}

// Grava os arquivos de apoio e o fetch-falso.js (no CommonJS, com module.exports no lugar do export), mais os
// `extras` do próprio runner (o preludio.js do desafio).
async function gravarApoio(dir, files, lang, extras = []) {
  let fetchFalso = await readFile(path.join(import.meta.dirname, FETCH_FALSO), 'utf8');
  if (lang === 'cjs') fetchFalso = fetchFalso.replace(/^export \{ simularFetch \};$/m, 'module.exports = { simularFetch };');
  for (const [nome, conteudo] of [...Object.entries(files), [FETCH_FALSO, fetchFalso], ...extras]) {
    const alvo = path.join(dir, nome);
    // problemaNosArquivos já recusou o que sairia da pasta; isto é só uma segunda trava
    if (!alvo.startsWith(dir + path.sep)) throw new Error(INVALIDO + nome);
    await mkdir(path.dirname(alvo), { recursive: true });
    await writeFile(alvo, conteudo);
  }
}

// Linhas de desafio.mjs → arquivo de quem escreveu. `trechos`: [nome, primeira linha - 1, última linha].
// O que fica fora deles (prelúdio e execução dos testes) aparece como trilha.mjs.
function nomearLinhas(stderr, file, trechos) {
  const escapado = file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return stderr.replace(new RegExp(`(?:file://)?${escapado}:(\\d+)(:\\d+)?`, 'g'), (_, linha, coluna = '') => {
    const n = Number(linha);
    const t = trechos.find(([, antes, ultima]) => n > antes && n <= ultima);
    return t ? `${t[0]}:${n - t[1]}${coluna}` : `trilha.mjs:${n}${coluna}`;
  });
}

const contarLinhas = (s) => s.split('\n').length - 1;

function needsRequireShim(code) {
  return /\brequire\s*\(/.test(code) && !/\b(const|let|var|function)\s+require\b/.test(code);
}

async function withRunDir(fn) {
  const dir = path.join(RUNS_DIR, randomUUID());
  await mkdir(dir, { recursive: true });
  try {
    return await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

function exec(file, { cwd, args = [], env = {}, timeoutMs = 8000, checkOnly = false }) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const child = spawn(process.execPath, checkOnly ? ['--check', file] : [file, ...args], {
      cwd,
      env: { ...process.env, ...env, NODE_NO_WARNINGS: '1', FORCE_COLOR: '0' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '', stderr = '', killed = false;
    const cap = (s, chunk) => (s.length > MAX_OUTPUT ? s : s + chunk);
    child.stdout.setEncoding('utf8').on('data', (c) => { stdout = cap(stdout, c); });
    child.stderr.setEncoding('utf8').on('data', (c) => { stderr = cap(stderr, c); });
    const timer = setTimeout(() => { killed = true; child.kill('SIGKILL'); }, timeoutMs);
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, code, signal, killed, ms: Math.round(performance.now() - t0) });
    });
  });
}

// A linha que resume um erro fatal. O Node escreve o arquivo e a linha, o código dessa linha, um ^ embaixo do ponto
// do erro e então o erro ("Error: x", "TypeError: …", "SyntaxError: …"): o resumo é a primeira linha depois do ^,
// não o código ecoado (que pode ter "Error") nem um console.error de antes. Sem ^, a primeira linha com "Error".
function resumoDoErro(stderr) {
  const linhas = stderr.split('\n');
  const marca = linhas.findIndex((l) => /^\s*\^+\s*$/.test(l));
  const depois = marca === -1 ? undefined : linhas.slice(marca + 1).find((l) => l.trim());
  return depois?.trim() || linhas.find((l) => /Error|error:/.test(l));
}

// Limpa caminhos internos das mensagens de erro para o aluno ver só o essencial
function cleanStderr(stderr, file, shown = 'seu-codigo.mjs') {
  return stderr
    .split('file://' + file).join(shown)
    .split(file).join(shown)
    .split('\n')
    .filter((l) => !/node:internal|^\s+at (async )?(ModuleJob|ModuleLoader|onImport|process\.processTicksAndRejections)/.test(l))
    .join('\n')
    .trim();
}

export async function runChallenge({ code, tests, files = {} }) {
  const problema = problemaNosArquivos(files, [FETCH_FALSO, PRELUDIO, 'package.json', 'seu-codigo.mjs', 'seu-codigo.js', 'desafio.mjs']);
  if (problema) return { fatal: problema, logs: [] };
  return withRunDir(async (dir) => {
    await gravarApoio(dir, files, 'mjs', [[PRELUDIO, PRELUDIO_JS]]);
    const shim = needsRequireShim(code + tests)
      ? "import { createRequire as __createRequire } from 'node:module';\nconst require = __createRequire(import.meta.url);\n"
      : '';
    // o preludio.js é o primeiro import: roda antes dos arquivos de apoio que o código do aluno importa
    const antes = `import './${PRELUDIO}';\n` + shim + PRELUDE + '\n// ---- seu código ----\n';
    const meio = code + '\n// ---- testes ----\n';
    const source = antes + meio + tests + '\n' + RUNNER;
    const trechos = [
      ['seu-codigo.mjs', contarLinhas(antes), contarLinhas(antes) + contarLinhas(code) + 1],
      ['testes.mjs', contarLinhas(antes + meio), contarLinhas(antes + meio) + contarLinhas(tests) + 1],
    ];
    // 1º: só o código do aluno, para que um erro de sintaxe aponte a linha certa dele
    const own = path.join(dir, 'seu-codigo.mjs');
    await writeFile(own, code);
    const check = await exec(own, { cwd: dir, args: [], timeoutMs: 5000, checkOnly: true });
    if (check.code !== 0) {
      const err = cleanStderr(check.stderr, own);
      return { fatal: resumoDoErro(err) || 'Erro de sintaxe', stderr: err, logs: [] };
    }
    const file = path.join(dir, 'desafio.mjs');
    await writeFile(file, source);
    const r = await exec(file, { cwd: dir });
    // as linhas do desafio.mjs viram as do código do aluno (seu-codigo.mjs) e as dos testes (testes.mjs)
    const limpo = () => cleanStderr(nomearLinhas(r.stderr, file, trechos), file);
    const at = r.stdout.lastIndexOf(MARKER);
    const logs = (at === -1 ? r.stdout : r.stdout.slice(0, at)).trimEnd().split('\n').filter(Boolean);
    if (r.killed) return { fatal: 'Tempo esgotado (8 s). Tem algum loop infinito, servidor que não foi fechado ou Promise que nunca resolve?', logs };
    if (at === -1) {
      const err = limpo();
      const fatal = nomeDeclaradoDeNovo(err) || resumoDoErro(err) || err.split('\n')[0] || 'o processo terminou sem rodar os testes';
      return { fatal, stderr: err, logs };
    }
    const results = JSON.parse(r.stdout.slice(at + MARKER.length).trim().split('\n')[0]);
    if (r.stderr.trim()) logs.push(...limpo().split('\n').filter(Boolean));
    return { results, logs, ms: r.ms };
  });
}

export async function runScript({ code, lang = 'mjs', args = [], env = {}, files = {} }) {
  const ext = lang === 'cjs' ? 'cjs' : 'mjs';
  const problema = problemaNosArquivos(files, [FETCH_FALSO, 'package.json', 'main.' + ext]);
  if (problema) return { stdout: '', stderr: problema, exitCode: 1, killed: false, ms: 0 };
  return withRunDir(async (dir) => {
    const file = path.join(dir, 'main.' + ext);
    // o projeto é "type": "module"; num exercício CommonJS os .js auxiliares precisam ser CJS
    if (ext === 'cjs') await writeFile(path.join(dir, 'package.json'), '{"type":"commonjs"}');
    // arquivos auxiliares (ex.: ./contador.js num exercício de módulos) e o fetch-falso.js
    await gravarApoio(dir, files, ext);
    await writeFile(file, code);
    const r = await exec(file, { cwd: dir, args, env });
    return {
      stdout: r.stdout,
      stderr: cleanStderr(r.stderr, file, 'main.' + ext),
      exitCode: r.code,
      killed: r.killed,
      ms: r.ms,
    };
  });
}

// Apaga as pastas de execuções interrompidas (o servidor caiu no meio de uma). As recentes ficam: podem ser de outro
// processo rodando agora (npm test, npm run verificar, um segundo servidor), e uma execução não passa de uns 15 s.
export async function limparSobras(idadeMs = 60_000) {
  let nomes;
  try {
    nomes = await readdir(RUNS_DIR);
  } catch {
    return; // sem pasta: nada a limpar
  }
  const limite = Date.now() - idadeMs;
  await Promise.all(nomes.map(async (nome) => {
    const p = path.join(RUNS_DIR, nome);
    try {
      if ((await stat(p)).mtimeMs < limite) await rm(p, { recursive: true, force: true });
    } catch {
      // sumiu no meio (outro processo limpou antes): nada a fazer
    }
  }));
}

export { RUNS_DIR };
