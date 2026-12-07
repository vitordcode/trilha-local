// Executa código do aluno num processo Node separado.
// - runChallenge: código + testes da trilha, devolve o resultado de cada teste
// - runScript: executa um arquivo livre (playground e "prever saída") e devolve stdout/stderr
// - checkTypes: confere os tipos de um código TS com o tsc (exemplo, saída e lacuna, no verificador)
// Os três gravam na pasta da execução os arquivos de apoio (`files`) e o fetch-falso.js (o fetch simulado).
// Em TypeScript (lang 'ts'), o tsc do projeto confere os tipos e o Node roda o código só apagando os tipos.
import { spawn } from 'node:child_process';
import { access, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  GLOBAIS_DESAFIO, GLOBAIS_TIPOS, LIMITE_TSC_MS, PRELUDE_TS, TIPOS, TIPOS_DOS_TESTES, TSC_AUSENTE, caminhoDoTsc,
  comentarioAcima, explicarErroTs, lerSaidaDoTsc, linhaDoErro, resumoDoNaoApagavel, runnerTs, tipoDosTestesDeNovo, tscDisponivel, tscEsgotado,
  tsconfig,
} from './runner-ts.js';

const ROOT = path.resolve(import.meta.dirname, '..');
// As execuções ficam dentro do projeto para que `import 'express'` resolva o node_modules daqui
const RUNS_DIR = path.join(ROOT, '.runs');
const MARKER = '__TRILHA_RESULTS__';
const MAX_OUTPUT = 200_000;
const FETCH_FALSO = 'fetch-falso.js';
const FETCH_FALSO_TIPOS = 'fetch-falso.d.ts';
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

// Os nomes que o aluno vê para os arquivos que o runner monta: o código dele, os testes e o resto do desafio
// (prelúdio e execução dos testes), em JS e em TS.
const NOMES_DO_RUNNER = String.raw`seu-codigo\.js|testes\.mjs|trilha\.mjs|seu-codigo\.ts|testes\.ts|trilha\.ts`;

// O código do aluno passou no node --check, mas o desafio.mjs juntado não compila porque um nome foi declarado duas
// vezes: pelo aluno e pelo prelúdio (uma das funções dos testes ou um nome interno), ou pelo aluno e pelos testes.
// Devolve a explicação em português, ou undefined quando o erro é outro.
// Só vale para o erro de ligação do módulo: o stderr dele começa pela posição no desafio.mjs (já como seu-codigo.js,
// testes.mjs ou trilha.mjs) e não tem quadros de pilha nesses arquivos. Um console.error com o mesmo texto, um eval
// ou um throw do próprio aluno ficam com a mensagem do Node. O mesmo no desafio.ts.
function nomeDeclaradoDeNovo(stderr) {
  const linhas = stderr.split('\n');
  if (!new RegExp(`^(${NOMES_DO_RUNNER}):\\d+$`).test(linhas[0] ?? '')) return undefined;
  if (linhas.some((l) => new RegExp(`^\\s+at .*\\b(${NOMES_DO_RUNNER}):\\d+`).test(l))) return undefined;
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

// Grava os pares [nome, conteúdo] na pasta da execução, criando as subpastas. Quem chama já recusou os nomes que
// sairiam da pasta (problemaNosArquivos aqui, a validação da montagem na tela); isto é só uma segunda trava.
async function gravarNaPasta(dir, arquivos) {
  for (const [nome, conteudo] of arquivos) {
    const alvo = path.join(dir, nome);
    if (!alvo.startsWith(dir + path.sep)) throw new Error(INVALIDO + nome);
    await mkdir(path.dirname(alvo), { recursive: true });
    await writeFile(alvo, conteudo);
  }
}

// Grava os arquivos de apoio e o fetch-falso.js (no CommonJS, com module.exports no lugar do export), mais os
// `extras` do próprio runner (o preludio.js do desafio; o tsconfig.json e os tipos, onde o tsc roda).
async function gravarApoio(dir, files, lang, extras = []) {
  let fetchFalso = await readFile(path.join(import.meta.dirname, FETCH_FALSO), 'utf8');
  if (lang === 'cjs') fetchFalso = fetchFalso.replace(/^export \{ simularFetch \};$/m, 'module.exports = { simularFetch };');
  await gravarNaPasta(dir, [...Object.entries(files), [FETCH_FALSO, fetchFalso], ...extras]);
}

// A linha `n` do desafio juntado → [arquivo de quem escreveu, linha nele]. `trechos`: [nome, primeira linha - 1,
// última linha]. O que fica fora deles (prelúdio e execução dos testes) aparece como `fora`.
function trechoDe(n, trechos, fora) {
  const t = trechos.find(([, antes, ultima]) => n > antes && n <= ultima);
  return t ? [t[0], n - t[1]] : [fora, n];
}

// Linhas de desafio.mjs (ou desafio.ts) → arquivo de quem escreveu, pelos `trechos`; o resto vira `fora`.
function nomearLinhas(stderr, file, trechos, fora = 'trilha.mjs') {
  // O Node escreve o caminho cru (no stack) ou como URL, com % no lugar de espaço e acento (na posição do erro)
  const escapar = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const caminho = `(?:file://)?(?:${escapar(file)}|${escapar(pathToFileURL(file).href.replace(/^file:\/\//, ''))})`;
  return stderr.replace(new RegExp(`${caminho}:(\\d+)(:\\d+)?`, 'g'), (_, linha, coluna = '') => {
    const [nome, n] = trechoDe(Number(linha), trechos, fora);
    return `${nome}:${n}${coluna}`;
  });
}

const contarLinhas = (s) => s.split('\n').length - 1;

function needsRequireShim(code) {
  return /\brequire\s*\(/.test(code) && !/\b(const|let|var|function)\s+require\b/.test(code);
}

// A pasta temporária do processo filho (TMPDIR, TMP e TEMP) fica dentro da pasta da execução: o os.tmpdir() e o
// mkdtemp do código e dos testes caem ali, e o rm do withRunDir apaga tudo mesmo quando o filho é morto pelo tempo
// (SIGKILL), caso em que o finally de limpeza dentro dele nunca roda.
const PASTA_TEMPORARIA = '.tmp';

async function withRunDir(fn) {
  const dir = path.join(RUNS_DIR, randomUUID());
  await mkdir(path.join(dir, PASTA_TEMPORARIA), { recursive: true });
  try {
    return await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

function exec(file, { cwd, args = [], env = {}, timeoutMs = 8000, checkOnly = false, flags = [] }) {
  // cwd é sempre a pasta da execução (withRunDir), que já tem a pasta temporária
  const tmp = path.join(cwd, PASTA_TEMPORARIA);
  return new Promise((resolve) => {
    const t0 = performance.now();
    const child = spawn(process.execPath, checkOnly ? ['--check', file] : [...flags, file, ...args], {
      cwd,
      env: { ...process.env, ...env, TMPDIR: tmp, TMP: tmp, TEMP: tmp, NODE_NO_WARNINGS: '1', FORCE_COLOR: '0' },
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

// Os caminhos absolutos da pasta da execução viram relativos a ela, como o aluno os escreveu: '/…/.runs/<id>/tarefas'
// vira './tarefas', e um caminho que saiu dela ('/…/.runs/fora/x.js', de um import '../fora/x.js') vira '../fora/x.js'.
// O resto do projeto fica relativo à pasta dele: '/…/node_modules/express/index.js' vira 'node_modules/express/index.js'
// (o tsc mostra esse caminho num pacote sem tipos). Com e sem file:// na frente.
function caminhosRelativos(texto, dir) {
  let t = texto;
  for (const [absoluto, relativo] of [[dir, './'], [RUNS_DIR, '../'], [ROOT, '']]) {
    t = t.split(pathToFileURL(absoluto).href + '/').join(relativo).split(absoluto + path.sep).join(relativo);
  }
  return t;
}

// O arquivo executado vira `shown`, e os outros da pasta da execução ficam relativos a ela.
function trocarCaminhos(texto, file, shown) {
  const semArquivo = texto.split(pathToFileURL(file).href).join(shown).split(file).join(shown);
  return caminhosRelativos(semArquivo, path.dirname(file));
}

// Limpa caminhos internos das mensagens de erro para o aluno ver só o essencial: os caminhos de trocarCaminhos, e
// sem os quadros de pilha de dentro do Node (nem o cabeçalho `triggerUncaughtException(` de um erro ao carregar um
// .ts, como o enum que o Node não apaga).
function cleanStderr(stderr, file, shown = 'seu-codigo.js') {
  return trocarCaminhos(stderr.replace(/^node:internal\/modules\/run_main:\d+\n\s*triggerUncaughtException\(\n\s*\^+\n/m, ''), file, shown)
    .split('\n')
    .filter((l) => !/node:internal|node:diagnostics_channel|^\s+at (async )?(ModuleJob|ModuleLoader|onImport|process\.processTicksAndRejections)/.test(l))
    .join('\n')
    .trim();
}

// Depois da pilha de um erro fatal com propriedades, o Node despeja o objeto do erro ("{ code: 'ERR_…', url: … }"),
// com a chave que abre no último quadro, que é de dentro do Node e sai na limpeza. Sem quadro do aluno antes dele (o
// erro é do Node: um import que não achou o arquivo, um enum), o objeto sai inteiro, e o code já está no cabeçalho
// ([ERR_MODULE_NOT_FOUND]). Com um quadro do aluno, a chave volta para ele, como o Node mostraria se a pilha fosse só
// do aluno: o code: 'ENOENT' que as lições de fs ensinam a ler, o [cause] da lição de erros. Só no stderr que o aluno
// vê: os diagnósticos (erroDeImport, resumoDoNaoApagavel) leem o code no stderr limpo, antes disso.
function semObjetoSolto(stderr) {
  const linhas = stderr.split('\n');
  const anteriorCheia = (i) => {
    while (i >= 0 && !linhas[i].trim()) i--;
    return i;
  };
  // um fatal de verdade termina com a versão do Node, e o objeto fecha logo antes dela
  const versao = anteriorCheia(linhas.length - 1);
  if (versao < 0 || !/^Node\.js v\d+\.\d+\.\d+$/.test(linhas[versao].trim())) return stderr;
  const fecha = anteriorCheia(versao - 1);
  if (fecha < 1 || linhas[fecha] !== '}') return stderr;
  // as propriedades: indentadas, sem ser quadro de pilha do erro (os da pilha de um [cause] têm mais recuo)
  let inicio = fecha;
  while (inicio > 0 && /^ {2}/.test(linhas[inicio - 1]) && !/^ {4}at /.test(linhas[inicio - 1])) inicio--;
  if (inicio === fecha || inicio === 0) return stderr;
  const antes = linhas[inicio - 1];
  if (/(^| )\{$/.test(antes)) return stderr;
  if (/^ {4}at /.test(antes)) linhas[inicio - 1] = antes + ' {';
  else linhas.splice(inicio, fecha - inicio + 1);
  return linhas.join('\n');
}

// Os nomes que o stderr limpo dá aos arquivos que o runner monta: o import feito neles parte da pasta da execução.
const ARQUIVOS_DO_RUNNER = new Set(['seu-codigo.js', 'testes.mjs', 'trilha.mjs', 'seu-codigo.ts', 'testes.ts', 'trilha.ts']);

// A pasta de quem fez o import, a partir do nome que o stderr limpo mostra ('seu-codigo.js', './relatorios/resumo.js').
const pastaDe = (dir, arquivo) => (ARQUIVOS_DO_RUNNER.has(arquivo) ? dir : path.dirname(path.resolve(dir, arquivo)));
const onde = (arquivo) => (ARQUIVOS_DO_RUNNER.has(arquivo) ? 'no seu código' : 'em ' + arquivo);

// O caminho como um import escreveria, partindo da pasta de quem importa: './tarefas', '../tarefas.js'.
function comoEscrito(de, alvo) {
  const relativo = path.relative(de, alvo).split(path.sep).join('/');
  return relativo.startsWith('../') ? relativo : './' + relativo;
}

const existe = (p) => access(p).then(() => true, () => false);

// Os exports de um arquivo, lidos do texto dele, sem rodar: os nomeados (export const/let/var/function/class e
// export { … }), se ele tem um default e, num .ts, os que são só tipo (export interface/type, export type { … } e
// export { type … }). undefined quando o caminho não é relativo ou o arquivo não abre.
async function exportsDe(pasta, especificador) {
  if (!/^\.\.?\//.test(especificador)) return undefined;
  let fonte;
  try {
    fonte = await readFile(path.resolve(pasta, especificador), 'utf8');
  } catch {
    return undefined;
  }
  // sem os comentários: um "// export const b" não é export (o [^:] poupa o // de uma URL, como 'http://…')
  const codigo = fonte.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  const nomes = new Set();
  const tipos = new Set();
  let temDefault = /\bexport\s+default\b/.test(codigo);
  for (const m of codigo.matchAll(/\bexport\s+(?:async\s+)?(?:function\s*\*?|const|let|var|class)\s*([\w$]+)/g)) nomes.add(m[1]);
  for (const m of codigo.matchAll(/\bexport\s+(?:interface|type)\s+([\w$]+)/g)) tipos.add(m[1]);
  for (const m of codigo.matchAll(/\bexport\s*(type\s*)?\{([^}]*)\}/g)) {
    for (const parte of m[2].split(',')) {
      // `type A` é só tipo; `type` sozinho e `type as x` são um valor chamado type
      const marcado = /^type\s+(?!as\s)[\w$]/.test(parte.trim());
      const soTipo = m[1] !== undefined || marcado;
      const nome = (marcado ? parte.trim().replace(/^type\s+/, '') : parte).trim().split(/\s+as\s+/).at(-1)?.trim();
      if (nome === 'default') temDefault = true;
      else if (nome) (soTipo ? tipos : nomes).add(nome);
    }
  }
  return { nomes: [...nomes], temDefault, tipos: [...tipos] };
}

// Um import que falhou na ligação dos módulos, antes de rodar a primeira linha: o export que não existe e o arquivo
// que não existe. Devolve o resumo em português (o stderr continua com a linha do Node, que a teoria ensina), ou
// undefined quando o erro é outro. `stderr` já vem limpo, com caminhos relativos; `apoio`: os arquivos de apoio.
async function erroDeImport(stderr, dir, apoio) {
  const linhas = stderr.split('\n');
  const resumo = resumoDoErro(stderr) ?? '';
  // Um erro fatal de verdade termina com a versão do Node ("Node.js v24.22.0"). Um console.error seguido de
  // process.exit(1) não termina assim, mesmo que imite o resto do formato.
  if (!/^Node\.js v\d+\.\d+\.\d+$/.test(linhas.filter((l) => l.trim()).at(-1)?.trim() ?? '')) return undefined;

  // O export que não existe: o stderr começa pela posição do import, com um dos nomes que a limpeza do stderr dá
  // ("seu-codigo.js:1", "./relatorios/resumo.js:1"), a linha do import e o ^ embaixo do nome, e não tem quadros de
  // pilha. Um throw do aluno com o mesmo texto tem pilha.
  const semExport = /^SyntaxError: The requested module '([^']+)' does not provide an export named '([^']+)'$/.exec(resumo);
  const posicao = new RegExp(`^((?:${NOMES_DO_RUNNER})|\\./\\S+):\\d+$`).exec(linhas[0] ?? '');
  if (semExport && posicao && /^\s*\^+\s*$/.test(linhas[2] ?? '') && !linhas.some((l) => /^\s+at /.test(l))) {
    const [, especificador, nome] = semExport;
    const exportsDoAlvo = await exportsDe(pastaDe(dir, posicao[1]), especificador);
    const quem = /^\.\.?\//.test(especificador) ? 'O arquivo ' + especificador : 'O módulo ' + especificador;
    if (nome === 'default') {
      if (!exportsDoAlvo) return `${quem} não tem export default: importe com chaves o nome que ele exporta, como import { nome } from '${especificador}'`;
      const { nomes } = exportsDoAlvo;
      if (nomes.length === 0) return `${quem} não tem export default nem exports nomeados: confira os exports dele`;
      if (nomes.length === 1) return `${quem} não tem export default: ele só tem exports nomeados, então importe com chaves: import { ${nomes[0]} } from '${especificador}'`;
      return `${quem} não tem export default: ele só tem exports nomeados (${nomes.join(', ')}), então importe com chaves o que precisar, como import { ${nomes[0]} } from '${especificador}'`;
    }
    // um tipo importado sem import type: o Node apaga a interface do arquivo, e o import procura um valor
    if (exportsDoAlvo?.tipos.includes(nome)) return `${quem} exporta ${nome} só como tipo, e o Node apaga os tipos antes de rodar: importe com import type { ${nome} } from '${especificador}'`;
    if (exportsDoAlvo?.nomes.length) return `${quem} não exporta o nome ${nome}. Os exports nomeados dele são: ${exportsDoAlvo.nomes.join(', ')}. Confira se o nome está escrito igual no import e no export`;
    if (exportsDoAlvo?.temDefault) return `${quem} não exporta o nome ${nome}: ele só tem o export default, então importe sem chaves: import ${nome} from '${especificador}'`;
    if (exportsDoAlvo) return `${quem} não exporta o nome ${nome}, nem nenhum outro: confira os exports dele`;
    return `${quem} não exporta o nome ${nome}: confira se o nome está escrito igual no import e no export, e se ele é mesmo exportado`;
  }

  // O arquivo que não existe, num import relativo (o de um pacote fica com a mensagem do Node). O caminho do stderr
  // limpo parte da pasta da execução; o resumo mostra o caminho como o import o escreveu, a partir de quem importou.
  const semArquivo = /^Error \[ERR_MODULE_NOT_FOUND\]: Cannot find module '([^']+)' imported from (.+)$/.exec(resumo);
  if (semArquivo && stderr.includes("code: 'ERR_MODULE_NOT_FOUND'")) {
    const [, caminho, importador] = semArquivo;
    const alvo = path.resolve(dir, caminho);
    const especificador = comoEscrito(pastaDe(dir, importador), alvo);
    if (await existe(alvo + '.js')) return `O import de '${especificador}' ${onde(importador)} não achou o arquivo: no ESM o import precisa da extensão: '${especificador}.js'`;
    if (await existe(alvo + '.ts')) return `O import de '${especificador}' ${onde(importador)} não achou o arquivo: no ESM o import precisa da extensão: '${especificador}.ts'`;
    // o tsc aceita './tarefas.js' para o tarefas.ts, mas o Node procura o .js mesmo
    if (alvo.endsWith('.js') && (await existe(alvo.slice(0, -3) + '.ts'))) {
      return `O import de '${especificador}' ${onde(importador)} não achou o arquivo: ele é um arquivo TypeScript, então o import leva a extensão .ts: '${especificador.slice(0, -3)}.ts'`;
    }
    const nomes = Object.keys(apoio);
    const lista = nomes.length ? `. Os arquivos de apoio são: ${nomes.join(', ')}` : '';
    return `O import de '${especificador}' ${onde(importador)} não achou o arquivo: confira o nome, a extensão e a pasta (o caminho parte da pasta do arquivo que faz o import)${lista}`;
  }
  return undefined;
}

// O desafio juntado: o preludio.js é o primeiro import (roda antes dos arquivos de apoio que o código do aluno
// importa), o require para quem usa require, o prelúdio dos testes, o código do aluno, os testes e a execução deles.
// `nomes`: como o aluno vê o código dele e os testes; `trechos` diz em que linhas cada um ficou. `marcas`: as linhas
// que separam o prelúdio, o código e os testes (no TS ficam vazias: o Node mostra as linhas em volta de um enum, e
// um comentário da trilha ali só confundiria).
function juntarDesafio({ code, tests, prelude, runner, nomes: [aluno, testes], marcas = ['// ---- seu código ----', '// ---- testes ----'] }) {
  const shim = needsRequireShim(code + tests)
    ? "import { createRequire as __createRequire } from 'node:module';\nconst require = __createRequire(import.meta.url);\n"
    : '';
  const antes = `import './${PRELUDIO}';\n` + shim + prelude + '\n' + marcas[0] + '\n';
  const meio = code + '\n' + marcas[1] + '\n';
  const trechos = [
    [aluno, contarLinhas(antes), contarLinhas(antes) + contarLinhas(code) + 1],
    [testes, contarLinhas(antes + meio), contarLinhas(antes + meio) + contarLinhas(tests) + 1],
  ];
  return { source: antes + meio + tests + '\n' + runner, trechos };
}

// Roda o desafio juntado (`file`) no Node e lê os resultados. `aluno` e `fora`: os nomes que o aluno vê para o
// código dele e para o resto do desafio (seu-codigo.js e trilha.mjs, ou seu-codigo.ts e trilha.ts).
async function rodarDesafio({ dir, file, trechos, files, aluno, fora }) {
  const r = await exec(file, { cwd: dir });
  // as linhas do desafio viram as do código do aluno (seu-codigo.js) e as dos testes (testes.mjs)
  const limpo = () => cleanStderr(nomearLinhas(r.stderr, file, trechos, fora), file, aluno);
  const at = r.stdout.lastIndexOf(MARKER);
  const logs = (at === -1 ? r.stdout : r.stdout.slice(0, at)).trimEnd().split('\n').filter(Boolean);
  if (r.killed) return { fatal: 'Tempo esgotado (8 s). Tem algum loop infinito, servidor que não foi fechado ou Promise que nunca resolve?', logs };
  if (at === -1) {
    const err = limpo();
    const fatal = nomeDeclaradoDeNovo(err) || resumoDoNaoApagavel(err) || (await erroDeImport(err, dir, files)) || resumoDoErro(err) || err.split('\n')[0] || 'o processo terminou sem rodar os testes';
    return { fatal, stderr: semObjetoSolto(err), logs };
  }
  // a mensagem de um teste que falhou também pode trazer um caminho da pasta da execução (um import() que não achou)
  const results = JSON.parse(r.stdout.slice(at + MARKER.length).trim().split('\n')[0])
    .map((t) => (typeof t.error === 'string' ? { ...t, error: trocarCaminhos(nomearLinhas(t.error, file, trechos, fora), file, aluno) } : t));
  if (r.stderr.trim()) logs.push(...semObjetoSolto(limpo()).split('\n').filter(Boolean));
  return { results, logs, ms: r.ms };
}

export async function runChallenge({ code, tests, files = {}, lang = 'js' }) {
  if (lang === 'ts') return runChallengeTs({ code, tests, files });
  const problema = problemaNosArquivos(files, [FETCH_FALSO, PRELUDIO, 'package.json', 'seu-codigo.mjs', 'seu-codigo.js', 'desafio.mjs']);
  if (problema) return { fatal: problema, logs: [] };
  return withRunDir(async (dir) => {
    await gravarApoio(dir, files, 'mjs', [[PRELUDIO, PRELUDIO_JS]]);
    const { source, trechos } = juntarDesafio({ code, tests, prelude: PRELUDE, runner: RUNNER, nomes: ['seu-codigo.js', 'testes.mjs'] });
    // 1º: só o código do aluno, para que um erro de sintaxe aponte a linha certa dele
    const own = path.join(dir, 'seu-codigo.mjs');
    await writeFile(own, code);
    const check = await exec(own, { cwd: dir, args: [], timeoutMs: 5000, checkOnly: true });
    if (check.code !== 0) {
      const err = cleanStderr(check.stderr, own);
      return { fatal: resumoDoErro(err) || 'Erro de sintaxe', stderr: semObjetoSolto(err), logs: [] };
    }
    const file = path.join(dir, 'desafio.mjs');
    await writeFile(file, source);
    return rodarDesafio({ dir, file, trechos, files, aluno: 'seu-codigo.js', fora: 'trilha.mjs' });
  });
}

// ── TypeScript ──

const RESERVADOS_TS = [FETCH_FALSO, FETCH_FALSO_TIPOS, PRELUDIO, 'package.json', 'desafio.ts', 'seu-codigo.ts', 'tsconfig.json', 'globais.d.ts'];

// Os tipos do fetch-falso.js, para o tsc (o globais.d.ts do desafio e quem importa simularFetch dele).
const tiposDoFetchFalso = () => readFile(path.join(import.meta.dirname, FETCH_FALSO_TIPOS), 'utf8');

// Roda o tsc na pasta (o tsconfig.json dela). Devolve os erros lidos, ou um fatal: passou do limite, ou o tsc não
// conseguiu conferir (um erro sem arquivo, como uma opção do tsconfig, ou o tsc que quebrou sem dizer nada).
// Nenhum desses fatais é do código do aluno: no desafio, eles saem com `infra: true` (falhaDoTsc). O limite é o
// LIMITE_TSC_MS, ou o TRILHA_LIMITE_TSC_MS dos testes, lido a cada execução.
// Com `listarArquivos` (a tela), o tsc roda com --listFiles, que escreve depois dos erros o caminho absoluto de cada
// arquivo que ele leu: eles voltam em `lidos`. `cortada`: a saída passou de MAX_OUTPUT, e a lista pode ter ficado de fora.
async function rodarTsc(dir, { listarArquivos = false } = {}) {
  const limite = Number(process.env.TRILHA_LIMITE_TSC_MS) || LIMITE_TSC_MS;
  const args = ['-p', '.', '--pretty', 'false', ...(listarArquivos ? ['--listFiles'] : [])];
  const r = await exec(caminhoDoTsc(), { cwd: dir, args, timeoutMs: limite });
  if (r.killed) return { fatal: tscEsgotado(limite) };
  const erros = lerSaidaDoTsc(r.stdout);
  const semArquivo = erros.find((e) => e.arquivo === null);
  let problema;
  if (semArquivo) problema = `TS${semArquivo.codigo}: ${semArquivo.mensagem}`;
  else if (r.code !== 0 && !erros.length) problema = resumoDoErro(r.stderr) || r.stdout.trim().split('\n')[0] || 'o tsc parou sem dizer o motivo';
  if (problema !== undefined) return { fatal: caminhosRelativos(`Não consegui conferir os tipos com o tsc: ${problema}`, dir) };
  if (!listarArquivos) return { erros };
  // os erros saem com o caminho relativo à pasta (App.tsx(4,15): …), e as linhas de detalhe, indentadas
  const lidos = r.stdout.split('\n').map((l) => l.trimEnd()).filter((l) => path.isAbsolute(l));
  return { erros, lidos, cortada: r.stdout.length > MAX_OUTPUT };
}

// O resultado do desafio quando a falha é da trilha, e não do aluno: o tsc que falta, que quebrou ou que passou do
// tempo. A página mostra o fatal e não conta um erro.
const falhaDoTsc = (fatal) => ({ fatal, infra: true, logs: [] });

// A posição de um erro do tsc num arquivo que não é o desafio juntado: o código (seu-codigo.ts ou main.ts) com o
// nome dele, e um arquivo de apoio com ./ na frente, como o stderr do Node mostra.
function ondeNoArquivo(e) {
  const nome = ['seu-codigo.ts', 'main.ts'].includes(e.arquivo) || /^\.\.?\//.test(e.arquivo) ? e.arquivo : './' + e.arquivo;
  return `${nome}:${e.linha}:${e.coluna}`;
}

// Confere com o Node se ele aceita o código do aluno sozinho (lib/sintaxe-ts.js).
const SINTAXE_TS = path.join(import.meta.dirname, 'sintaxe-ts.js');
const checarSintaxeTs = (dir, own) => exec(SINTAXE_TS, { cwd: dir, args: [own], flags: ['--experimental-vm-modules'], timeoutMs: 5000 });

// O Node recusou o código do aluno: o fatal. A mensagem é a do tsc no seu-codigo.ts sozinho, que aponta a linha certa
// (no desafio.ts, uma chave que falta só seria acusada no fim, depois dos testes), quando ele acha um erro de
// sintaxe: aí só vêm erros TS1xxx, porque o tsc só confere os tipos de um código que ele consegue ler. Senão, o erro
// é do JavaScript (um nome declarado duas vezes, que o tsc chama de erro de tipo), e a mensagem é a do Node.
async function erroDeSintaxeTs(dir, own, stderr) {
  await writeFile(path.join(dir, 'tsconfig.json'), tsconfig(['seu-codigo.ts']));
  const tsc = await rodarTsc(dir);
  if (tsc.fatal) return falhaDoTsc(tsc.fatal);
  if (tsc.erros.length && tsc.erros.every((e) => e.codigo < 2000)) {
    const texto = caminhosRelativos(tsc.erros.map((e) => linhaDoErro(ondeNoArquivo(e), e)).join('\n'), dir);
    return { fatal: texto.split('\n')[0], stderr: texto, logs: [] };
  }
  // sem os quadros de pilha: numa conferência de sintaxe, nenhum é do aluno
  const err = cleanStderr(stderr, own, 'seu-codigo.ts').split('\n').filter((l) => !/^\s+at /.test(l)).join('\n');
  return { fatal: resumoDoErro(err) || 'Erro de sintaxe', stderr: semObjetoSolto(err), logs: [] };
}

// Desafio TS: o tsc confere desafio.ts (prelúdio tipado + código + testes) e os arquivos de apoio, enquanto o Node
// confere a sintaxe do código do aluno sozinho (seu-codigo.ts). Só o Node decide se é erro de sintaxe: o que ele
// recusa vira fatal; um erro TS1xxx do tsc que o Node roda (propriedade repetida num objeto, flag de regex nova) é
// erro de tipo. Erro de tipo vira o primeiro resultado, "Tipos (tsc)", e o Node roda o desafio.ts mesmo assim: os
// testes de execução aparecem ao lado.
async function runChallengeTs({ code, tests, files }) {
  const problema = problemaNosArquivos(files, RESERVADOS_TS);
  if (problema) return { fatal: problema, logs: [] };
  if (!tscDisponivel()) return falhaDoTsc(TSC_AUSENTE);
  return withRunDir(async (dir) => {
    const own = path.join(dir, 'seu-codigo.ts');
    await gravarApoio(dir, files, 'mjs', [
      [PRELUDIO, PRELUDIO_JS], [FETCH_FALSO_TIPOS, await tiposDoFetchFalso()], ['tsconfig.json', tsconfig()],
      ['globais.d.ts', GLOBAIS_DESAFIO], ['seu-codigo.ts', code],
    ]);
    const { source, trechos } = juntarDesafio({ code, tests, prelude: PRELUDE_TS, runner: runnerTs(MARKER), nomes: ['seu-codigo.ts', 'testes.ts'], marcas: ['', ''] });
    const file = path.join(dir, 'desafio.ts');
    await writeFile(file, source);

    const [tsc, sintaxe] = await Promise.all([rodarTsc(dir), checarSintaxeTs(dir, own)]);
    if (tsc.fatal) return falhaDoTsc(tsc.fatal);
    if (sintaxe.code !== 0 && !sintaxe.killed) return erroDeSintaxeTs(dir, own, sintaxe.stderr);

    // Um erro na linha dos testes leva o comentário de cima (o que o teste de tipo confere, em português)
    const ondeNoDesafio = (e) => trechoDe(e.linha, trechos, 'trilha.ts');
    const linha = (e) => {
      if (e.arquivo !== 'desafio.ts') return linhaDoErro(ondeNoArquivo(e), e);
      const [nome, n] = ondeNoDesafio(e);
      return linhaDoErro(`${nome}:${n}:${e.coluna}`, e, nome === 'testes.ts' ? comentarioAcima(tests, n) : undefined);
    };
    const mostrar = (erros) => caminhosRelativos(erros.map(linha).join('\n'), dir);
    // Equal ou Expect declarado de novo pelo aluno: os testes de tipo deixariam de conferir o que dizem
    const trocado = tsc.erros
      .filter((e) => e.codigo === 2300 && e.arquivo === 'desafio.ts' && ondeNoDesafio(e)[0] === 'seu-codigo.ts')
      .map((e) => /^Duplicate identifier '([^']+)'\.$/.exec(e.mensagem)?.[1])
      .find((nome) => TIPOS_DOS_TESTES.includes(nome));
    if (trocado) return { fatal: tipoDosTestesDeNovo(trocado), stderr: mostrar(tsc.erros), logs: [] };
    const tipos = tsc.erros.length ? { name: TIPOS, pass: false, error: mostrar(tsc.erros) } : { name: TIPOS, pass: true };
    const r = await rodarDesafio({ dir, file, trechos, files, aluno: 'seu-codigo.ts', fora: 'trilha.ts' });
    if (r.fatal) {
      // o Node não rodou os testes: os erros do tsc vão antes do stderr dele (um enum aparece nos dois)
      if (!tipos.error) return r;
      return { ...r, stderr: [`${TIPOS}:`, tipos.error, ...(r.stderr ? ['', r.stderr] : [])].join('\n') };
    }
    return { ...r, results: [tipos, ...r.results] };
  });
}

/**
 * Confere os tipos de um código TS (exemplo, saída e lacuna, no verificador): null quando compila, senão os erros
 * mapeados, um por linha (`main.ts:L:C — …`). Só os testes de tipo são globais: no runScript não há prelúdio.
 */
export async function checkTypes({ code, files = {} }) {
  const problema = problemaNosArquivos(files, [FETCH_FALSO, FETCH_FALSO_TIPOS, 'package.json', 'main.ts', 'tsconfig.json', 'globais.d.ts']);
  if (problema) return problema;
  if (!tscDisponivel()) return TSC_AUSENTE;
  return withRunDir(async (dir) => {
    await gravarApoio(dir, files, 'mjs', [
      [FETCH_FALSO_TIPOS, await tiposDoFetchFalso()], ['tsconfig.json', tsconfig()], ['globais.d.ts', GLOBAIS_TIPOS], ['main.ts', code],
    ]);
    const tsc = await rodarTsc(dir);
    if (tsc.fatal) return tsc.fatal;
    if (!tsc.erros.length) return null;
    return caminhosRelativos(tsc.erros.map((e) => linhaDoErro(ondeNoArquivo(e), e)).join('\n'), dir);
  });
}

export async function runScript({ code, lang = 'mjs', args = [], env = {}, files = {} }) {
  const ext = lang === 'cjs' ? 'cjs' : lang === 'ts' ? 'ts' : 'mjs';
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
      stderr: semObjetoSolto(cleanStderr(r.stderr, file, 'main.' + ext)),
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

export { LIMITE_TSC_MS, RUNS_DIR, caminhosRelativos, explicarErroTs, gravarNaPasta, nomearLinhas, rodarTsc, tscDisponivel, tscEsgotado, withRunDir };
