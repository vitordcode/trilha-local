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
const INVALIDO = 'Arquivo de apoio com nome inválido: ';

// Mesmo contrato de testes do navegador: test, eq, ok, throws, sleep. Mais o simularFetch global e o fetch sem
// internet: um fetch esquecido recusa na hora, em vez de esperar a rede. Só o próprio computador continua
// respondendo, porque os desafios de Node real sobem um servidor na porta 0 e o testam com fetch.
const PRELUDE = `
import { simularFetch as __simularFetch } from './${FETCH_FALSO}';
globalThis.simularFetch = __simularFetch;
const __fetchReal = globalThis.fetch;
const __local = (input) => {
  try {
    const { hostname } = new URL(input instanceof Request ? input.url : String(input));
    return hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '[::1]';
  } catch { return false; }
};
globalThis.fetch = (input, init) => __local(input) ? __fetchReal(input, init) : Promise.reject(new Error('Os desafios rodam sem internet: os testes trocam o fetch por simularFetch.'));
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
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
`;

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
// vazio, absoluto, com um segmento `..`, com barra invertida, terminado em `/` ou um dos arquivos que o próprio
// runner grava (comparado em minúsculas: no macOS, Fetch-Falso.js e fetch-falso.js são o mesmo arquivo).
// Devolve o primeiro nome inválido (ou undefined).
function nomeInvalido(files, reservados) {
  return Object.keys(files).find((nome) => {
    if (!nome || nome.includes('\\') || nome.includes('\0') || path.isAbsolute(nome) || nome.endsWith('/')) return true;
    if (nome.split('/').includes('..')) return true;
    const normal = path.posix.normalize(nome);
    return normal === '.' || reservados.includes(normal.toLowerCase());
  });
}

// Grava os arquivos de apoio e o fetch-falso.js (no CommonJS, com module.exports no lugar do export).
async function gravarApoio(dir, files, lang) {
  let fetchFalso = await readFile(path.join(import.meta.dirname, FETCH_FALSO), 'utf8');
  if (lang === 'cjs') fetchFalso = fetchFalso.replace(/^export \{ simularFetch \};$/m, 'module.exports = { simularFetch };');
  for (const [nome, conteudo] of [...Object.entries(files), [FETCH_FALSO, fetchFalso]]) {
    const alvo = path.join(dir, nome);
    // nomeInvalido já recusou o que sairia da pasta; isto é só uma segunda trava
    if (!alvo.startsWith(dir + path.sep)) throw new Error(INVALIDO + nome);
    await mkdir(path.dirname(alvo), { recursive: true });
    await writeFile(alvo, conteudo);
  }
}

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
  const invalido = nomeInvalido(files, [FETCH_FALSO, 'seu-codigo.mjs', 'desafio.mjs']);
  if (invalido !== undefined) return { fatal: INVALIDO + invalido, logs: [] };
  return withRunDir(async (dir) => {
    await gravarApoio(dir, files, 'mjs');
    const shim = needsRequireShim(code + tests)
      ? "import { createRequire as __createRequire } from 'node:module';\nconst require = __createRequire(import.meta.url);\n"
      : '';
    const source = shim + PRELUDE + '\n// ---- seu código ----\n' + code + '\n// ---- testes ----\n' + tests + '\n' + RUNNER;
    // 1º: só o código do aluno, para que um erro de sintaxe aponte a linha certa dele
    const own = path.join(dir, 'seu-codigo.mjs');
    await writeFile(own, code);
    const check = await exec(own, { cwd: dir, args: [], timeoutMs: 5000, checkOnly: true });
    if (check.code !== 0) {
      const err = cleanStderr(check.stderr, own);
      return { fatal: err.split('\n').find((l) => /Error/.test(l)) || 'Erro de sintaxe', stderr: err, logs: [] };
    }
    const file = path.join(dir, 'desafio.mjs');
    await writeFile(file, source);
    const r = await exec(file, { cwd: dir });
    const at = r.stdout.lastIndexOf(MARKER);
    const logs = (at === -1 ? r.stdout : r.stdout.slice(0, at)).trimEnd().split('\n').filter(Boolean);
    if (r.killed) return { fatal: 'Tempo esgotado (8 s). Tem algum loop infinito, servidor que não foi fechado ou Promise que nunca resolve?', logs };
    if (at === -1) {
      const err = cleanStderr(r.stderr, file);
      const first = err.split('\n').find((l) => /Error|error:/.test(l)) || err.split('\n')[0] || 'o processo terminou sem rodar os testes';
      return { fatal: first, stderr: err, logs };
    }
    const results = JSON.parse(r.stdout.slice(at + MARKER.length).trim().split('\n')[0]);
    if (r.stderr.trim()) logs.push(...cleanStderr(r.stderr, file).split('\n').filter(Boolean));
    return { results, logs, ms: r.ms };
  });
}

export async function runScript({ code, lang = 'mjs', args = [], env = {}, files = {} }) {
  const ext = lang === 'cjs' ? 'cjs' : 'mjs';
  const invalido = nomeInvalido(files, [FETCH_FALSO, 'main.' + ext]);
  if (invalido !== undefined) return { stdout: '', stderr: INVALIDO + invalido, exitCode: 1, killed: false, ms: 0 };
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
