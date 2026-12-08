// Montagem das telas React e Tailwind no servidor: os arquivos do aluno viram um módulo ESM (js) e um CSS (css), ou
// uma lista de erros em português. O rolldown trabalha em memória, num sistema de arquivos virtual: só vê os arquivos
// do exercício e os pacotes do React, que ficam externos (o import map do iframe aponta para /sandbox/vendor/), num
// processo à parte (montar-js.js): um código aninhado demais derruba esse processo, e não o servidor. Nada do disco
// entra na montagem, a não ser o próprio Tailwind, que também roda num processo à parte (compilar-tailwind.js). Com
// `tipos`, os .ts e .tsx passam depois pelo tsc (tipos.js), que também só lê o exercício e os tipos do React. As
// regras do que pode ser importado ficam em imports.js. O tempo esgotado do Tailwind e a falha do tsc são da trilha,
// e não do aluno: voltam em `infra`, e não em `erros`.
// APIs conferidas em 2026-12-07: rolldown 1.3.4 (tipos em node_modules/rolldown: transform.jsx, tsconfig, resolveId
// com external, parseSync de rolldown/utils) e Tailwind CSS 4.3.5 (@tailwindcss/postcss e a opção base, no
// node_modules e no Context7 /tailwindlabs/tailwindcss.com, "Detecting classes in source files").
import { fork } from 'node:child_process';
import { realpath } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gravarNaPasta, withRunDir } from '../runner.js';
import { PACOTES, explicarImport, foraDasPastas, linhaColuna, relativo, resolver } from './imports.js';
import { conferirTipos } from './tipos.js';
import { IMPORT_MAP } from './pacotes.js';

export { IMPORT_MAP, foraDasPastas };

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const PREFIXO = '\0aluno:';
const MAX_ARQUIVOS = 30;
const MAX_BYTES = 300 * 1024;
// Nome com as pastas: o caminho na pasta do Tailwind fica bem abaixo dos limites do sistema (ENAMETOOLONG)
const MAX_NOME = 100;
const MAX_PASTAS = 4;
const NOME_VALIDO = /^(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.(?:html|css|js|jsx|ts|tsx)$/;
const COMPILADOR = path.join(import.meta.dirname, 'compilar-tailwind.js');
const LIMITE_TAILWIND_MS = 10_000;
const MONTADOR = path.join(import.meta.dirname, 'montar-js.js');
const LIMITE_MONTAGEM_MS = 10_000;
const PAROU = 'A montagem parou de repente; isso costuma acontecer com código aninhado demais (milhares de níveis de tags, parênteses ou operações). Simplifique o trecho e rode de novo.';
const SCRIPT = /\.(?:js|jsx|ts|tsx)$/;
const SINTAXE_CSS = 'erro de sintaxe no CSS: confira se as chaves abrem e fecham e se cada declaração termina com ;';
// No CSS do Tailwind, as regras que leem o disco (outro CSS, um plugin em JS, outra pasta para procurar classes)
const LEEM_O_DISCO = new Set(['plugin', 'config', 'source', 'reference', 'tailwind']);
// A explicação de cada erro do rolldown, pelo código
const EXPLICACOES = {
  PARSE_ERROR: 'erro de sintaxe: confira se as tags, os parênteses e as chaves abrem e fecham',
  MISSING_EXPORT: 'o import pede um nome que o arquivo não exporta: confira o nome no import e no export',
};

/**
 * O primeiro problema do pedido, em português, ou undefined. O servidor responde 422 com ele, e construirTela o
 * devolve como erro, sem montar nada.
 */
export function problemaNoPedido(p) {
  if (p === null || typeof p !== 'object') return 'Envie o pedido como { arquivos, entrada }.';
  const { arquivos, entrada, tailwind, tipos } = p;
  const arquivo = (a) => a !== null && typeof a === 'object' && typeof a.nome === 'string' && typeof a.codigo === 'string';
  if (!Array.isArray(arquivos) || !arquivos.every(arquivo)) return 'Envie arquivos como uma lista de { nome, codigo }.';
  if (typeof entrada !== 'string') return 'Envie entrada com o nome do arquivo que começa a montagem, como main.jsx.';
  if (tailwind !== undefined && typeof tailwind !== 'boolean') return 'Envie tailwind como true ou false.';
  if (tipos !== undefined && typeof tipos !== 'boolean') return 'Envie tipos como true ou false.';
  if (arquivos.length > MAX_ARQUIVOS) return `São ${arquivos.length} arquivos: o máximo é ${MAX_ARQUIVOS}.`;
  for (const { nome } of arquivos) {
    const problema = problemaNoNome(nome);
    if (problema) return problema;
  }
  // comparado em minúsculas: no macOS, App.jsx e app.jsx seriam o mesmo arquivo na pasta do Tailwind
  const vistos = new Set();
  for (const { nome } of arquivos) {
    if (vistos.has(nome.toLowerCase())) return `Dois arquivos com o mesmo nome: ${nome}.`;
    vistos.add(nome.toLowerCase());
  }
  if (arquivos.reduce((total, a) => total + Buffer.byteLength(a.codigo), 0) > MAX_BYTES) return 'Os arquivos passam de 300 KB.';
  if (!arquivos.some((a) => a.nome === entrada)) return `A entrada ${entrada} não está entre os arquivos.`;
  if (!SCRIPT.test(entrada)) return `A entrada precisa ser um arquivo .js, .jsx, .ts ou .tsx: ${entrada}.`;
  return undefined;
}

function problemaNoNome(nome) {
  if (nome.length > MAX_NOME) return `Nome de arquivo longo demais: ${nome.slice(0, 30)}…. Use até ${MAX_NOME} caracteres, contando as pastas.`;
  if (!NOME_VALIDO.test(nome)) return `Nome de arquivo inválido: ${nome}. Use letras, números, - e _, pastas separadas por / e as extensões .html, .css, .js, .jsx, .ts ou .tsx.`;
  const partes = nome.split('/');
  // Na pasta do Tailwind, um node_modules/ do aluno ficaria no caminho em que pacotes são procurados (e no macOS,
  // Node_Modules é a mesma pasta)
  if (partes.some((p) => p.toLowerCase() === 'node_modules')) {
    return `Nome de arquivo inválido: ${nome}. Nenhuma pasta pode se chamar node_modules: é nela que ficam os pacotes instalados.`;
  }
  if (partes.length - 1 > MAX_PASTAS) return `Pastas demais em ${nome}: use até ${MAX_PASTAS} pastas, uma dentro da outra.`;
  return undefined;
}

/** O rolldown, o postcss e o Tailwind estão instalados? Sem eles (um npm install que faltou), o /api/health não anuncia a montagem. */
export function buildDisponivel() {
  try {
    for (const pacote of ['rolldown', 'postcss', 'tailwindcss', '@tailwindcss/postcss']) import.meta.resolve(pacote);
    return true;
  } catch {
    return false;
  }
}

const falhou = (erros) => ({ js: '', css: '', erros });
// A falha da trilha, e não do aluno (o Tailwind ou o tsc que passou do tempo, o tsc que falta ou quebrou)
const daTrilha = (infra) => ({ js: '', css: '', erros: [], infra });

export async function construirTela(p) {
  const problema = problemaNoPedido(p);
  if (problema) return falhou([problema]);
  const { arquivos, entrada, tailwind = false, tipos = false } = p;
  const mapa = new Map(arquivos.map((a) => [a.nome, a.codigo]));
  const js = await montarNoFilho(arquivos, entrada, tipos);
  if (js.infra) return daTrilha(js.infra);
  if (js.erros.length) return falhou(js.erros);
  const css = await montarCss(js.css.map((nome) => ({ nome, codigo: mapa.get(nome) })), arquivos, tailwind);
  if (css.infra) return daTrilha(css.infra);
  if (css.erros.length) return falhou(css.erros);
  if (!tipos) return { js: js.codigo, css: css.codigo, erros: [] };
  // os tipos só depois de montar: com erro de montagem, o aluno vê esse erro primeiro. O que o tsc precisa do parser
  // (as referências recusadas e os lugares do JSX) já veio do processo da montagem.
  const t = await conferirTipos(arquivos, js);
  if (t.infra !== undefined) return daTrilha(t.infra);
  // uma referência de tipo de fora do exercício para tudo, como um import recusado na montagem
  if (t.erros !== undefined) return falhou(t.erros);
  return { js: js.codigo, css: css.codigo, erros: [], tipos: t.tipos };
}

/**
 * O primeiro erro de sintaxe de um .js, .jsx, .ts ou .tsx, como os da montagem ("main.jsx:2:22 — erro de sintaxe: …
 * (<mensagem do parser>)"), ou null quando o parser do rolldown (o mesmo da montagem) aceita o código. Só lê o código:
 * nada é resolvido nem roda. É o checkSyntax da lacuna jsx no verificador, com o código da trilha: nenhuma rota do
 * servidor a chama, então ela roda neste processo (o código do aluno vai sempre para o de montarNoFilho).
 */
export async function erroDeSintaxe(nome, codigo) {
  const { parseSync } = await import('rolldown/utils');
  const e = parseSync(nome, codigo).errors[0];
  if (!e) return null;
  const [linha, coluna] = linhaColuna(codigo, e.labels[0]?.start ?? 0);
  return `${nome}:${linha}:${coluna} — ${EXPLICACOES.PARSE_ERROR} (${e.message})`;
}

// ── JS ──

// Onde está o especificador no arquivo: no primeiro import, export … from ou import() com ele. Sem achar (um
// require, ou um import() com o caminho numa variável), o primeiro texto entre aspas igual a ele; depois, o primeiro
// import() com o caminho montado no código (um template com ${}, que o rolldown resolve); senão, o começo.
function posicaoDoImport(parseSync, nome, codigo, especificador) {
  const { module: m } = parseSync(nome, codigo);
  const pedidos = [...m.staticImports.map((i) => i.moduleRequest), ...m.staticExports.flatMap((e) => e.entries.map((x) => x.moduleRequest))]
    .filter((r) => r?.value === especificador);
  const textoDe = (r) => codigo.slice(r.start, r.end);
  const dinamicos = m.dynamicImports.map((d) => d.moduleRequest);
  const iguais = dinamicos.filter((r) => /^(['"`])(.*)\1$/s.exec(textoDe(r))?.[2] === especificador);
  const inicios = [...pedidos, ...iguais].map((r) => r.start);
  const entreAspas = ['"', "'", '`'].map((q) => codigo.indexOf(q + especificador + q)).filter((i) => i >= 0);
  const literal = (texto) => /^['"]/.test(texto) || (texto.startsWith('`') && !texto.includes('${'));
  const montados = dinamicos.filter((r) => !literal(textoDe(r)));
  const onde = [inicios, entreAspas, montados.map((r) => r.start)].find((lista) => lista.length);
  return linhaColuna(codigo, onde ? Math.min(...onde) : 0);
}

// Sem o prefixo dos módulos virtuais (cru ou escapado como \0, como o rolldown escreve nas mensagens) e sem caminhos
// da máquina: o aluno vê só os nomes dos arquivos dele.
const nomesDoAluno = (texto) => texto.replaceAll(PREFIXO, '').replaceAll(PREFIXO.replace('\0', '\\0'), '').replaceAll(ROOT + path.sep, '');

// O rolldown escreve o id de cada módulo do aluno (com o prefixo) no comentário que abre o código dele e no
// _jsxFileName do JSX de desenvolvimento (var _jsxFileName$2 = "\\0aluno:App.jsx", ou só a atribuição, dentro da
// função de um import()): na saída, fica o nome do arquivo.
const semPrefixo = (codigo) => codigo
  .replace(/^(\s*\/\/ )\\0aluno:/gm, '$1')
  .replace(/^(\s*(?:var )?_jsxFileName(?:\$\d+)? = ")\\\\0aluno:/gm, '$1');

// Um erro do rolldown → "App.jsx:5:7 — <explicação> (<mensagem original>)". A mensagem original é a primeira linha,
// sem o código entre colchetes ([PARSE_ERROR]) e sem o trecho do código desenhado embaixo.
function erroDoRolldown(e) {
  const original = nomesDoAluno(e.message.split('\n')[0].replace(/^\[\w+\] /, ''));
  const arquivo = e.loc?.file ?? e.id;
  const onde = arquivo === undefined ? '' : nomesDoAluno(arquivo) + (e.loc ? `:${e.loc.line}:${e.loc.column + 1}` : '') + ' — ';
  return `${onde}${EXPLICACOES[e.code] ?? 'a montagem falhou'} (${original})`;
}

/**
 * Os erros de uma falha do build do rolldown, em português; um erro sem a lista `errors` (que não é do rolldown) é
 * lançado de novo. Nunca devolve uma lista vazia: uma falha sem erros listados vira "a montagem falhou (…)".
 */
export function errosDoRolldown(err) {
  if (!Array.isArray(err?.errors)) throw err;
  const erros = [];
  // depois do primeiro erro de sintaxe, os outros do mesmo arquivo costumam ser consequência dele
  const comSintaxe = new Set();
  for (const e of err.errors) {
    const arquivo = e.loc?.file ?? e.id;
    if (e.code === 'PARSE_ERROR' && comSintaxe.has(arquivo)) continue;
    if (e.code === 'PARSE_ERROR') comSintaxe.add(arquivo);
    erros.push(erroDoRolldown(e));
  }
  return erros.length ? erros : [`a montagem falhou (${nomesDoAluno(String(err.message).split('\n')[0])})`];
}

// O rolldown é código nativo: um código aninhado demais (milhares de níveis de tags, parênteses ou operações; uns
// 10 KB bastam) estoura a pilha dele, e o processo cai inteiro (SIGILL ou SIGSEGV), sem exceção que dê para pegar.
// Por isso tudo o que o rolldown faz com o código do aluno (a montagem e o parser) roda em montar-js.js, um processo
// novo por montagem, com tempo limite (TRILHA_LIMITE_MONTAGEM_MS troca os 10 s nos testes). Se ele cai ou passa do
// tempo, a falha é da trilha (infra), sem conta de erro e sem nada do stderr dele (que teria caminhos da máquina).
// Devolve o de montarJs e, com `tipos`, o de analisarParaOTsc; ou { infra }.
async function montarNoFilho(arquivos, entrada, tipos) {
  const limite = Number(process.env.TRILHA_LIMITE_MONTAGEM_MS) || LIMITE_MONTAGEM_MS;
  const r = await rodarNoFilho(MONTADOR, { arquivos, entrada, tipos }, { cwd: ROOT, limite });
  if (r.esgotado) return { infra: `Tempo esgotado (${duracao(limite)}) na montagem do JS: ela não terminou. Tente de novo.` };
  if (r.parou !== undefined) return { infra: PAROU };
  return r.resposta;
}

/**
 * Empacota a partir da entrada (`mapa`: nome → código). Devolve o código, os .css importados (na ordem em que os
 * módulos rodam) e os erros. Roda no processo da montagem (montar-js.js, aberto por montarNoFilho), nunca no servidor.
 */
export async function montarJs(mapa, entrada) {
  const { build } = await import('rolldown');
  const { parseSync } = await import('rolldown/utils');
  const nomes = [...mapa.keys()];
  const errosDeImport = []; // [nome, linha, coluna, texto]
  const css = [];
  const plugin = {
    name: 'trilha-arquivos-do-aluno',
    // Todo import passa por aqui e nenhum volta null: o rolldown nunca procura nada no disco. Um import recusado vira
    // erro com posição e um módulo externo qualquer, para a montagem seguir e juntar os outros erros.
    resolveId(especificador, importador) {
      if (importador === undefined) return especificador; // a entrada, já com o prefixo
      if (PACOTES.has(especificador)) return { id: especificador, external: true };
      const de = importador.slice(PREFIXO.length);
      const achado = relativo(especificador) ? resolver(mapa, de, especificador) : {};
      if (achado.nome) return PREFIXO + achado.nome;
      const [linha, coluna] = posicaoDoImport(parseSync, de, mapa.get(de), especificador);
      errosDeImport.push([de, linha, coluna, `${de}:${linha}:${coluna} — ${explicarImport(especificador, de, achado)} (Could not resolve '${especificador}' in ${de})`]);
      return { id: `\0recusado:${especificador}`, external: true };
    },
    load(id) {
      if (!id.startsWith(PREFIXO)) return null;
      const nome = id.slice(PREFIXO.length);
      const ext = nome.slice(nome.lastIndexOf('.') + 1);
      // o .css sai à parte (montarCss): no JS, um módulo vazio
      return ext === 'css' ? { code: '', moduleType: 'js' } : { code: mapa.get(nome), moduleType: ext };
    },
    // A ordem do CSS é a ordem em que os módulos rodam: em profundidade, os imports de um módulo antes dele, cada
    // módulo uma vez só (como no Vite).
    buildEnd(err) {
      if (err) return;
      const vistos = new Set();
      const visitar = (id) => {
        if (vistos.has(id)) return;
        vistos.add(id);
        const info = this.getModuleInfo(id);
        for (const filho of [...(info?.importedIds ?? []), ...(info?.dynamicallyImportedIds ?? [])]) visitar(filho);
        if (id.startsWith(PREFIXO) && id.endsWith('.css')) css.push(id.slice(PREFIXO.length));
      };
      visitar(PREFIXO + entrada);
    },
  };
  let codigo = '';
  const erros = [];
  try {
    const saida = await build({
      input: PREFIXO + entrada,
      cwd: ROOT,
      platform: 'browser',
      tsconfig: false, // sem ler o tsconfig.json do projeto
      write: false,
      logLevel: 'silent',
      plugins: [plugin],
      transform: { jsx: { runtime: 'automatic', development: true } },
      output: { format: 'esm', codeSplitting: false }, // um módulo só, com os import() de arquivos do aluno dentro
    });
    codigo = semPrefixo(saida.output[0].code);
  } catch (err) {
    erros.push(...errosDoRolldown(err));
  }
  // os de import na ordem dos arquivos e das linhas (o rolldown resolve em paralelo), cada um uma vez
  const deImport = errosDeImport
    .sort((a, b) => nomes.indexOf(a[0]) - nomes.indexOf(b[0]) || a[1] - b[1] || a[2] - b[2])
    .map((e) => e[3]);
  return { codigo, css, erros: [...new Set(deImport), ...erros] };
}

// ── CSS ──

// O que uma at-rule do CSS do aluno tem de errado, ou undefined. O @import só serve para trazer o Tailwind, e só nas
// telas com Tailwind (os outros .css entram pelo JS); com Tailwind, nada que leia o disco. O nome vale com qualquer
// mistura de maiúsculas (@IMPORT, @Plugin).
function problemaNaRegra({ name, params }, tailwind) {
  const nome = name.toLowerCase();
  if (nome === 'import') {
    const alvo = /^(["'])(.*?)\1/.exec(params)?.[2];
    if (alvo === 'tailwindcss') {
      if (!tailwind) return 'esta tela não usa o Tailwind: tire o @import';
      return /^(["'])tailwindcss\1$/.test(params) ? undefined : 'no CSS, o @import só traz o Tailwind: escreva @import "tailwindcss"; sem nada depois';
    }
    // um pacote (uma parte do Tailwind, um nome sem .css, um escopo, o node_modules/), e não um .css da tela: o import
    // pelo JS também não o acharia
    if (alvo && !/^\.{1,2}\//.test(alvo) && (/^(@|node_modules\/|tailwindcss\/)/.test(alvo) || !/\.css$/i.test(alvo))) {
      return tailwind
        ? 'no CSS, só o @import "tailwindcss"; está disponível: a tela não importa outros pacotes'
        : 'o CSS da tela não importa pacotes: ele vem só dos arquivos do exercício';
    }
    const exemplo = alvo && /^[\w.-][\w./-]*\.css$/.test(alvo) ? (alvo.startsWith('.') ? alvo : `./${alvo}`) : './outro.css';
    const motivo = tailwind ? 'no CSS, o @import só traz o Tailwind' : 'o CSS da tela não importa outros arquivos';
    return `${motivo}: importe os outros .css pelo JS, como import '${exemplo}'`;
  }
  if (tailwind && LEEM_O_DISCO.has(nome)) return `@${nome} não está disponível na trilha: o Tailwind daqui só usa o CSS e os arquivos do exercício`;
  return undefined;
}

// Confere os .css importados (sintaxe e at-rules) e junta, na ordem. Com Tailwind, compila cada um.
async function montarCss(css, arquivos, tailwind) {
  if (!css.length) return { codigo: '', erros: [] };
  const { default: postcss } = await import('postcss');
  const erros = [];
  const raizes = new Map();
  for (const { nome, codigo } of css) {
    let raiz;
    try {
      // map: false — o postcss não procura um source map anterior (um /*# sourceMappingURL */ no CSS) no disco
      raiz = postcss.parse(codigo, { from: nome, map: false });
    } catch (err) {
      if (err.name !== 'CssSyntaxError') throw err;
      erros.push(`${nome}:${err.line}:${err.column} — ${SINTAXE_CSS} (${err.reason})`);
      continue;
    }
    raizes.set(nome, raiz);
    raiz.walkAtRules((regra) => {
      const problema = problemaNaRegra(regra, tailwind);
      if (problema) erros.push(`${nome}:${regra.source.start.line}:${regra.source.start.column} — ${problema} (@${regra.name} ${regra.params})`);
    });
  }
  if (erros.length) return { codigo: '', erros };
  if (!tailwind) return { codigo: css.map((c) => c.codigo).join('\n'), erros: [] };
  return compilarTailwind(css, arquivos, raizes);
}

// Um erro do Tailwind ao compilar (uma classe desconhecida no @apply, um theme() que não existe, um @variant ou um
// @utility inválido) aponta o começo do arquivo. A posição certa é a da primeira declaração ou at-rule que tem o trecho
// entre crases da mensagem (sem os espaços das pontas: "`@custom-variant `"); da at-rule com bloco, só o cabeçalho
// conta (o nome e os parâmetros), e não o que vai dentro das chaves.
// Um caminho da pasta de execução (`dir`) na mensagem fica relativo a ela, como os nomes do aluno.
const cabecalho = (r) => `@${r.name}${r.params ? (r.raws.afterName || ' ') + r.params : ''}`;
function erroDoTailwind(nome, err, raiz, dir) {
  const trecho = /`([^`]+)`/.exec(err.reason)?.[1].trim();
  let no;
  if (trecho) {
    raiz.walk((n) => {
      const texto = n.type === 'decl' ? String(n) : n.type === 'atrule' ? cabecalho(n) : '';
      if (texto.includes(trecho)) {
        no = n;
        return false;
      }
    });
  }
  const { line, column } = no?.source.start ?? { line: err.line ?? 1, column: err.column ?? 1 };
  return `${nome}:${line}:${column} — o Tailwind não conseguiu montar o CSS (${nomesDoAluno(err.reason.replaceAll(dir + path.sep, ''))})`;
}

// O @import "tailwindcss" (a validação garante que, numa tela com Tailwind, todo @import é esse) vira o caminho do
// index.css do pacote do projeto: o Tailwind não procura o pacote subindo pastas a partir do CSS, onde um node_modules/
// de fora do pacote instalado poderia trocá-lo.
function comTailwindDoProjeto(raiz, indexCss) {
  const copia = raiz.clone();
  copia.walkAtRules((regra) => {
    if (regra.name.toLowerCase() === 'import') Object.assign(regra, { name: 'import', params: JSON.stringify(indexCss) });
  });
  return copia.toString();
}

const duracao = (ms) => (ms >= 1000 ? `${ms / 1000} s` : `${ms} ms`);

// Roda `script` num processo novo, manda `mensagem` e espera a resposta até `limite` ms. Estourou, o processo é morto.
// Resolve com { resposta }, { esgotado: true } ou, quando o processo termina sem responder (morto por um sinal, ou
// saiu com erro), { parou: '<sinal ou código>', stderr }. Só resolve depois que o processo termina: a pasta dele pode
// ser apagada em seguida. `tmp`: a pasta temporária do processo (TMPDIR).
function rodarNoFilho(script, mensagem, { cwd, tmp, limite }) {
  return new Promise((resolve, reject) => {
    const filho = fork(script, [], {
      cwd,
      execArgv: [],
      env: { ...process.env, ...(tmp ? { TMPDIR: tmp, TMP: tmp, TEMP: tmp } : {}), NODE_NO_WARNINGS: '1', FORCE_COLOR: '0' },
      stdio: ['ignore', 'ignore', 'pipe', 'ipc'],
    });
    let resposta;
    let esgotado = false;
    let stderr = '';
    filho.stderr.setEncoding('utf8').on('data', (c) => { if (stderr.length < 20_000) stderr += c; });
    const timer = setTimeout(() => { esgotado = true; filho.kill('SIGKILL'); }, limite);
    filho.once('message', (m) => {
      clearTimeout(timer);
      resposta = m;
    });
    filho.once('error', (err) => {
      clearTimeout(timer);
      filho.kill('SIGKILL');
      reject(err);
    });
    filho.once('close', (code, signal) => {
      clearTimeout(timer);
      if (resposta) resolve({ resposta });
      else if (esgotado) resolve({ esgotado: true });
      else resolve({ parou: String(signal ?? code), stderr });
    });
    filho.send(mensagem);
  });
}

// Roda compilar-tailwind.js num processo novo, com a pasta da montagem como cwd e pasta temporária, até o tempo limite
// (TRILHA_LIMITE_TAILWIND_MS, lido a cada montagem, troca os 10 s nos testes). Estourou: a resposta é { esgotado }, a
// mensagem para o aluno, porque a falha é da trilha, como o tsc que passa de 10 s.
async function compilarNoFilho(dir, css) {
  const limite = Number(process.env.TRILHA_LIMITE_TAILWIND_MS) || LIMITE_TAILWIND_MS;
  const r = await rodarNoFilho(COMPILADOR, { dir, css }, { cwd: dir, tmp: path.join(dir, '.tmp'), limite });
  if (r.esgotado) return { esgotado: `Tempo esgotado (${duracao(limite)}) na montagem do CSS: o Tailwind não terminou. Tente de novo.` };
  if (r.parou !== undefined) throw new Error(`o processo do Tailwind terminou sem responder (${r.parou})\n${r.stderr}`);
  return r.resposta;
}

// Os arquivos do aluno vão para uma pasta de execução em .runs/, que a detecção automática de classes do Tailwind lê
// (base), e cada .css passa pelo @tailwindcss/postcss com `from` nela, num processo à parte (compilarNoFilho). Depois,
// tudo o que o Tailwind leu tem de estar na pasta ou no pacote tailwindcss. A pasta some no fim, mesmo com erro ou com
// o processo morto (withRunDir).
async function compilarTailwind(css, arquivos, raizes) {
  const indexCss = fileURLToPath(import.meta.resolve('tailwindcss/index.css'));
  return withRunDir(async (dir) => {
    await gravarNaPasta(dir, arquivos.map((a) => [a.nome, a.codigo]));
    const pacote = path.dirname(indexCss);
    const pastas = [...new Set([dir, await realpath(dir), pacote, await realpath(pacote)])];
    const r = await compilarNoFilho(dir, css.map(({ nome }) => ({ nome, codigo: comTailwindDoProjeto(raizes.get(nome), indexCss) })));
    if (r.esgotado) return { codigo: '', erros: [], infra: r.esgotado };
    if (r.erro?.inesperado) throw new Error(`o Tailwind falhou em ${r.erro.nome}: ${r.erro.inesperado}`);
    if (r.erro) return { codigo: '', erros: [erroDoTailwind(r.erro.nome, r.erro, raizes.get(r.erro.nome), dir)] };
    for (const { nome, lidos } of r.saida) {
      if (foraDasPastas(lidos, pastas) !== undefined) {
        return { codigo: '', erros: [`${nome} — o Tailwind leu um arquivo de fora do exercício, e a montagem parou: o CSS só pode usar o Tailwind e os arquivos do exercício`] };
      }
    }
    return { codigo: r.saida.map((s) => s.css).join('\n'), erros: [] };
  });
}
