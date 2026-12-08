// As peças de TypeScript do runner (lib/runner.js): o tsconfig e os tipos globais da pasta da execução, o prelúdio
// tipado dos desafios, a leitura da saída do tsc e as explicações em português dos erros mais comuns.
// O tsc confere os tipos; quem roda o código é o Node, que só apaga os tipos (type stripping).
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

// O tsc do projeto (o node_modules/.bin/tsc aponta para ele; roda com o Node da trilha). TRILHA_TSC troca o caminho
// só nos testes: um tsc que não existe, um que quebra, um que nunca termina e um lançador sem o executável nativo.
export const caminhoDoTsc = () => process.env.TRILHA_TSC || path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc');

// O bin/tsc do TypeScript 7 é só um lançador: ele roda o executável do pacote @typescript/typescript-<plataforma>-
// <arquitetura>, que procura a partir da própria pasta (lib/getExePath.js do typescript). O npm instala esse pacote
// como dependência opcional: com --omit=optional, ou num node_modules copiado de outro computador, ele falta, e cada
// execução quebraria com "Unable to resolve @typescript/…", em inglês. Devolve se o executável está lá.
function temExecutavelNativo(pastaDoTypescript) {
  const lib = pastaDoNativo(pastaDoTypescript);
  return lib !== undefined && existsSync(path.join(lib, process.platform === 'win32' ? 'tsc.exe' : 'tsc'));
}

// A pasta lib/ desse pacote nativo, com o executável e os lib.*.d.ts do TypeScript (lib.es5.d.ts, lib.dom.d.ts…), ou
// undefined quando ele falta.
function pastaDoNativo(pastaDoTypescript) {
  const pacote = `@typescript/typescript-${process.platform}-${process.arch}`;
  try {
    return path.join(path.dirname(createRequire(path.join(pastaDoTypescript, 'package.json')).resolve(`${pacote}/package.json`)), 'lib');
  } catch {
    return undefined;
  }
}

/** A pasta dos lib.*.d.ts do tsc do projeto (conferida em 2026-12-07 com o --listFiles do tsc 7.0.2), ou undefined. */
export const pastaDasLibsDoTsc = () => pastaDoNativo(path.join(ROOT, 'node_modules', 'typescript'));

/**
 * O tsc está pronto para rodar? O arquivo existe e, quando é o lançador de um pacote (…/bin/tsc), o executável nativo
 * da plataforma também. Um tsc de teste solto (TRILHA_TSC num script, como test/fixtures/tsc-quebrado.ts) roda sozinho.
 */
export function tscDisponivel() {
  const tsc = caminhoDoTsc();
  if (!existsSync(tsc)) return false;
  const lancador = path.basename(tsc) === 'tsc' && path.basename(path.dirname(tsc)) === 'bin';
  return !lancador || temExecutavelNativo(path.dirname(path.dirname(tsc)));
}

// O tempo limite do tsc. TRILHA_LIMITE_TSC_MS, lido a cada execução (rodarTsc), troca os 10 s só nos testes, como o
// TRILHA_LIMITE_TAILWIND_MS da montagem.
export const LIMITE_TSC_MS = 10_000;
export const TSC_AUSENTE = 'O TypeScript (tsc) não está instalado: rode npm install na pasta da trilha.';
const duracao = (ms) => (ms >= 1000 ? `${ms / 1000} s` : `${ms} ms`);
export const tscEsgotado = (ms) => `Tempo esgotado (${duracao(ms)}) na conferência de tipos: o tsc não terminou. Tente de novo.`;
export { TIPOS } from './tipos-tsc.js';

// As opções do tsc. A pasta da execução fica dentro do projeto (.runs/<id>), então o tsc acha o @types/node subindo
// até o node_modules daqui, como o Node acha o express. O alvo é o ES2024, que o Node 24 roda: Object.groupBy,
// Promise.withResolvers e a flag v das regex não são erro.
const OPCOES_DO_TSC = {
  strict: true,
  noEmit: true,
  target: 'es2024',
  lib: ['es2024'],
  module: 'nodenext',
  moduleResolution: 'nodenext',
  allowImportingTsExtensions: true,
  verbatimModuleSyntax: true,
  erasableSyntaxOnly: true,
  skipLibCheck: true,
  types: ['node'],
};

/**
 * O tsconfig.json da pasta da execução. Sem `arquivos`, entram todos os .ts da pasta (o código, os testes, os arquivos
 * de apoio e os tipos globais), menos o seu-codigo.ts: essa cópia do código do aluno só serve para mostrar a linha
 * certa de um erro de sintaxe, e conferida junto com o desafio.ts daria erros falsos (o mesmo código duas vezes). Com
 * `arquivos`, só eles.
 */
export const tsconfig = (arquivos) => JSON.stringify(
  arquivos ? { compilerOptions: OPCOES_DO_TSC, files: arquivos } : { compilerOptions: OPCOES_DO_TSC, include: ['**/*'], exclude: ['seu-codigo.ts'] },
  null,
  2,
);

// Os testes de tipo: `type _ = Expect<Equal<A, B>>` só compila quando A e B são o mesmo tipo. O Equal compara pelo
// truque das funções genéricas, e não com `extends` dos dois lados: assim Equal<any, string> é false.
const TIPOS_DE_TESTE = `type Equal<X, Y> = (<T>() => T extends X ? 1 : 2) extends (<T>() => T extends Y ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
`;

/** globais.d.ts de exemplo, saída e lacuna: só os testes de tipo (o Node roda o main.ts sem prelúdio). */
export const GLOBAIS_TIPOS = TIPOS_DE_TESTE;

/**
 * globais.d.ts do desafio: o que o preludio.js põe no globalThis. Os testes de tipo ficam no prelúdio do desafio.ts,
 * no mesmo módulo do código do aluno: um Equal ou um Expect dele não os troca em silêncio, vira um nome repetido.
 */
export const GLOBAIS_DESAFIO = `declare function sleep(ms: number): Promise<void>;
declare var simularFetch: typeof import('./fetch-falso.js').simularFetch;
`;

/** Os tipos dos testes de tipo, que o aluno não pode declarar de novo num desafio. */
export const TIPOS_DOS_TESTES = ['Equal', 'Expect'];

/** O fatal de um Equal ou Expect declarado de novo pelo aluno. */
export const tipoDosTestesDeNovo = (nome) => `O nome ${nome} já existe nos desafios (é um dos tipos dos testes de tipo): dê outro nome ao seu tipo.`;

// O prelúdio e a execução dos testes do desafio.ts: os mesmos do desafio.mjs (lib/runner.js), com tipos, e os
// testes de tipo (o Node apaga os dois type).
export const PRELUDE_TS = `
${TIPOS_DE_TESTE}const __cases: { name: string; fn: () => unknown }[] = [];
const test = (name: string, fn: () => unknown): void => { __cases.push({ name, fn }); };
const __fmt = (v: unknown): string => { if (typeof v === 'string') return v; try { return JSON.stringify(v); } catch { return String(v); } };
const __deep = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Map && b instanceof Map) return a.size === b.size && [...a].every(([k, v]) => b.has(k) && __deep(v, b.get(k)));
  if (a instanceof Set && b instanceof Set) return a.size === b.size && [...a].every((v) => b.has(v));
  if (Buffer.isBuffer(a) && Buffer.isBuffer(b)) return a.equals(b);
  const x = a as Record<string, unknown>, y = b as Record<string, unknown>;
  const ka = Object.keys(x), kb = Object.keys(y);
  return ka.length === kb.length && ka.every((k) => __deep(x[k], y[k]));
};
const eq = (actual: unknown, expected: unknown, msg?: string): void => { if (!__deep(actual, expected)) throw new Error((msg ? msg + ': ' : '') + 'esperado ' + __fmt(expected) + ', recebido ' + __fmt(actual)); };
const ok = (v: unknown, msg?: string): void => { if (!v) throw new Error(msg || 'esperado valor verdadeiro, recebido ' + __fmt(v)); };
const throws = async (fn: () => unknown, msg?: string): Promise<void> => { let t = false; try { await fn(); } catch { t = true; } if (!t) throw new Error(msg || 'esperado que lançasse um erro'); };
`;

export const runnerTs = (marcador) => `
;await (async () => {
  const __results: { name: string; pass: boolean; error?: string }[] = [];
  for (const c of __cases) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        Promise.resolve().then(c.fn),
        new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('teste passou de 4 s')), 4000); }),
      ]);
      __results.push({ name: c.name, pass: true });
    } catch (err) {
      __results.push({ name: c.name, pass: false, error: (err as { message?: string } | null | undefined)?.message || String(err) });
    } finally { clearTimeout(timer); }
  }
  process.stdout.write('\\n${marcador}' + JSON.stringify(__results) + '\\n');
})();
`;

const EXPLICACOES = {
  2322: 'o valor não é do tipo que a variável, o campo ou o retorno pede',
  2345: 'o argumento não é do tipo que o parâmetro da função pede',
  2339: 'essa propriedade não existe no tipo do valor: confira o nome, ou declare o campo no tipo',
  2741: 'falta uma propriedade obrigatória no objeto',
  2367: 'essa comparação não faz sentido: os tipos dos dois lados não têm nenhum valor em comum',
  2531: 'o valor pode ser null: confira antes de usar (com if, ?. ou ??)',
  18047: 'o valor pode ser null: confira antes de usar (com if, ?. ou ??)',
  18048: 'o valor pode ser undefined: confira antes de usar (com if, ?. ou ??)',
  7006: 'o parâmetro precisa de um tipo: sem ele, o TypeScript usaria any, que aceita qualquer coisa',
  2578: 'a linha marcada com @ts-expect-error deveria dar erro de tipo, mas compilou: o seu tipo aceita mais do que devia',
  // a dica de cada caso (enum, namespace, parameter property) fica no resumo do fatal do Node
  1294: 'o Node só apaga os tipos (type stripping): enum, namespace e parameter properties não rodam nele',
  2307: 'o import não achou o arquivo ou o pacote: confira o caminho, e use a extensão .ts no import de um arquivo TypeScript',
  2304: 'esse nome não foi declarado nem importado: confira se está escrito igual',
  2552: 'esse nome não foi declarado nem importado: declare-o, ou, se foi erro de digitação, use o nome que o tsc sugere (Did you mean …?)',
  2551: 'essa propriedade não existe no tipo do valor: confira o nome, e veja o que o tsc sugere (Did you mean …?)',
  2355: 'a função anota um tipo de retorno, mas não devolve nada: falta um return com o valor',
  2366: 'algum caminho da função chega ao fim sem return, e o retorno anotado não aceita undefined: confira cada if, cada case e o default',
  2693: 'esse nome é só um tipo, e o código o usa como valor: os tipos somem quando o código roda, então use um valor no lugar (uma constante ou o próprio texto)',
  2488: 'esse valor não é iterável: o spread [...x] e o for...of só funcionam com array, texto, Map, Set e outros iteráveis',
  // o tsc 7.0.2 dá o 2698 para o spread de um número, um texto, um booleano, um unknown e um never; a mensagem não diz o tipo
  2698: 'o spread { ...x } só copia os campos de um objeto, e o tipo desse valor não é de objeto (é um número, um texto, um booleano, um unknown ou um never): confira o tipo dele, e confira um unknown antes de espalhar',
  2554: 'a função foi chamada com um número de argumentos diferente do que ela declara',
  // o erro de todo Expect<Equal<…>> que falha, e o de um Pick com um nome que não é campo
  2344: 'num teste Expect<Equal<…>>, o seu tipo não é o que o teste espera; fora dele, o tipo entre <…> não cumpre a restrição (como um nome que não é campo num Pick)',
  // o tsc sugere './x.js', que o Node não acha para um x.ts; e um import type sem extensão o Node apaga sem reclamar
  2835: 'no ESM, o import relativo precisa da extensão: para um arquivo TypeScript, use .ts, como em ./tarefas.ts (a sugestão .js do tsc só vale para um arquivo .js)',
  1484: 'esse nome é só um tipo: importe com import type, porque o Node apaga os tipos antes de rodar e um import comum procuraria um valor que não existe',
  // o contrário do 1484: um valor (uma função, uma constante) num import type, que o Node apaga inteiro
  1361: 'esse nome veio num import type, que o Node apaga antes de rodar: para usar o valor, importe-o num import comum (só os tipos vão no import type)',
  1064: 'uma função async sempre devolve uma Promise: escreva o retorno como Promise<T>, e não o T sozinho',
  // um dado de fora (JSON.parse, resposta.json()) usado antes de conferir
  18046: 'o valor é unknown: o tsc não sabe o que ele é, e só deixa usar depois de conferir (com typeof, Array.isArray, in ou uma função que valida)',
  // o mesmo, numa expressão sem nome (o resultado de uma chamada, por exemplo)
  2571: 'o valor é unknown: o tsc não sabe o que ele é, e só deixa usar depois de conferir (com typeof, Array.isArray, in ou uma função que valida)',
  // a chave é um string qualquer, e não um keyof do tipo
  7053: 'um texto qualquer não serve de chave para esse tipo: o tsc não sabe se o campo existe. Use uma chave do próprio tipo, como K extends keyof T, ou a union dos nomes dos campos',
  // um K extends string usado em T[K]
  2536: 'esse tipo não é garantidamente uma chave do outro (como um K extends string usado em T[K]): restrinja a chave aos campos, com K extends keyof T',
  // o contrário do 2693: ReturnType<f> sem o typeof
  2749: 'esse nome é um valor (uma função ou uma constante), e o código o usa como tipo: para o tipo de um valor, use typeof, como em ReturnType<typeof f>',
  // um import de um nome que o arquivo não exporta
  2305: 'o arquivo importado não exporta esse nome: confira se está escrito igual e o que o arquivo (ou o pacote) exporta',
  // um type guard (valor is T) com um T fora do tipo do parâmetro, como ehTarefa(valor: string): valor is Tarefa
  2677: 'o tipo depois do is precisa caber no tipo do parâmetro, porque o predicado só estreita o que o parâmetro já aceita: para conferir um dado de fora, receba o parâmetro como unknown',
  // um campo a mais num objeto escrito ali mesmo, contra um tipo declarado
  2353: 'o objeto tem um campo que o tipo não declara: confira o nome do campo, ou acrescente-o no tipo',
  // o mesmo 2353, quando o nome do campo é quase o de um campo do tipo (colour, com color no tipo)
  2561: 'o objeto tem um campo que o tipo não declara, e o nome parece um erro de digitação: confira o nome que o tsc sugere (Did you mean to write …?)',
  // o 2741 de mais de um campo: até 4 nomes (2739), ou os 4 primeiros e "and N more" (2740)
  2739: 'faltam propriedades obrigatórias no objeto: a mensagem do tsc lista quais',
  2740: 'faltam propriedades obrigatórias no objeto: a mensagem do tsc lista as primeiras e conta as outras (and … more)',
  // a mensagem continua com o que não combinou (quase sempre o tipo de um callback, como o evento do addEventListener)
  2769: 'nenhuma das formas (sobrecargas) que a função declara aceita esses argumentos: o resto da mensagem mostra o argumento que não combina, e por quê',
  2786: 'essa função não serve de componente: um componente devolve o que o React sabe mostrar (JSX, texto, número ou null), e ela devolve outra coisa, ou nada (confira o return)',
  // as props desestruturadas sem tipo, como function Item({ tarefa })
  7031: 'o campo desestruturado no parâmetro precisa de um tipo: dê o tipo ao objeto inteiro, como em function Item({ tarefa }: ItemProps)',
};

/** A explicação em português de um erro do tsc, ou undefined (aí só a mensagem original). */
export const explicarErroTs = (codigo) => EXPLICACOES[codigo];

// ── React (as telas e as lacunas tsx) ──

// As duas origens do never: o array vazio sem tipo (o useState([]) de uma tela) e o default de um switch que já
// conferiu todos os casos (o ts-01 ensina esse), onde o erro diz que sobrou um caso.
const ORIGEM_NEVER = 'quase sempre ele vem de um array criado vazio sem tipo, como o de useState([]), que vira never[]: diga o tipo dos itens, como em useState<Tarefa[]>([]). No default de um switch que confere todos os casos, ele quer dizer que sobrou um valor sem case';
const NEVER = `nada cabe no tipo never: ${ORIGEM_NEVER}`;
const CAMPO_NO_NEVER = `o valor é do tipo never, que não tem campos: ${ORIGEM_NEVER}`;
const CHILDREN = 'esse componente não recebe conteúdo entre as tags: para aceitar, declare children: ReactNode na interface das props';
// O tsc sugere o nome certo (Did you mean 'className'?) quando acha um parecido; a explicação não dá o nome por ele.
const ATRIBUTO_DO_HTML = 'essa tag não tem um atributo com esse nome: no JSX, os atributos usam os nomes do DOM, em camelCase (como className, htmlFor e onClick), e não os do HTML; confira o nome, e veja o que o tsc sugere, quando sugere (Did you mean …?)';
const FUNCAO_NO_JSX = 'uma função não aparece na tela: para mostrar o que ela devolve, chame-a entre as chaves, com os parênteses (e os argumentos); se ela é um componente, use-a como tag, entre < e />';

// Mensagens que pedem outra explicação num código de React, na ordem: a primeira que casar vale. O never fica só aqui:
// o desafio TS (explicarErroTs) só olha o código.
const REACT_POR_MENSAGEM = [
  [2322, /Property 'children' does not exist on type 'IntrinsicAttributes\b/, CHILDREN],
  [2559, /^Type '\{ children: [^}]*\}' has no properties in common with type 'IntrinsicAttributes\b/, CHILDREN],
  // a prop que o componente não tem (o tipo das props de um componente sempre começa por IntrinsicAttributes)
  [2322, /Property '[^']+' does not exist on type 'IntrinsicAttributes\b/, 'esse componente não tem essa prop: confira o nome, ou declare-a na interface das props'],
  // o atributo que a tag do HTML (ou do SVG) não tem: class, for, onclick, viewbox, um nome inventado
  [2322, /Property '[^']+' does not exist on type '/, ATRIBUTO_DO_HTML],
  // uma função entre as chaves, sem chamar ({mostrar}, {Item}, {nome.toUpperCase}): o tipo dela é o (…) => … da
  // última frase (numa lista de funções, a mensagem desce até o item, como a do objeto)
  [2322, /Type '(?:<[^']*>)?\([^']*\) => [^']*' is not assignable to type 'ReactNode'\.$/, FUNCAO_NO_JSX],
  [2322, /is not assignable to type 'ReactNode'\.$/, 'esse valor não pode aparecer no JSX, porque um objeto não vira texto na tela: mostre um campo dele (como {tarefa.titulo}), ou transforme a lista em elementos com map'],
  [2322, /is not assignable to type 'never'\.$/, NEVER],
  [2345, /is not assignable to parameter of type 'never'\.$/, NEVER],
  [2339, /on type 'never'\.$/, CAMPO_NO_NEVER],
];

// No nome de uma tag (<Item) ou de uma prop (tarefa=) do JSX, onde o tsc põe os erros das props.
const PROPS_QUE_FALTAM = 'faltam props obrigatórias do componente: passe-as na tag (a mensagem do tsc lista quais), ou, se alguma pode faltar, deixe-a opcional na interface das props (nome?: tipo)';
const REACT_NO_JSX = {
  elemento: {
    2741: 'falta uma prop obrigatória do componente: passe-a na tag, ou, se ela pode faltar, deixe-a opcional na interface das props (nome?: tipo)',
    2739: PROPS_QUE_FALTAM,
    2740: PROPS_QUE_FALTAM,
  },
  atributo: { 2322: 'o valor dessa prop não é do tipo que o componente (ou a tag do HTML) pede para ela: confira o valor, e o tipo dela na interface das props' },
};

const REACT = {
  // na tela, quem apaga os tipos é a montagem, e não o Node
  1484: "esse nome é só um tipo: importe com import type (como import type { ChangeEvent } from 'react'), porque os tipos somem na montagem e um import comum pediria um valor que não existe",
  2686: "o React não é uma variável global aqui: importe o que usar dele, como import { useState } from 'react', e chame useState direto",
  // o { ...t } de um item de useState([]) sem tipo (a mensagem do tsc não diz o tipo; numa tela, o never é o de sempre)
  2698: 'o spread { ...x } só copia os campos de um objeto, e quase sempre aqui o valor é never (um useState([]) sem tipo vira never[]), e o TS não sabe que é um objeto: diga o tipo dos itens, como em useState<Tarefa[]>([])',
};

/**
 * A explicação em português de um erro do tsc num código de React (.tsx): a da mensagem (o never[] de um useState([]),
 * a prop que o componente não tem, o atributo que a tag do HTML não tem, uma função ou um objeto no JSX); senão a do
 * lugar, quando `jsx` diz que o erro caiu no nome de uma tag (`elemento`) ou de uma prop (`atributo`); senão a de React
 * e, por fim, a de sempre (explicarErroTs).
 */
export function explicarErroReact({ codigo, mensagem }, jsx) {
  const porMensagem = REACT_POR_MENSAGEM.find(([c, re]) => c === codigo && re.test(mensagem));
  return porMensagem?.[2] ?? (jsx && REACT_NO_JSX[jsx][codigo]) ?? REACT[codigo] ?? explicarErroTs(codigo);
}

// O TS2552 com a sugestão __dirname ou __filename (o tsc sugere um para dirname, o outro para filename): seguir a
// sugestão daria um nome que o ESM não tem. Uma explicação para cada sugestão.
const SUGESTAO_COMMONJS = {
  __dirname: "esse nome não foi declarado nem importado. Para a pasta de um caminho, importe o dirname de node:path (import { dirname } from 'node:path'); para a pasta do próprio arquivo, use import.meta.dirname. O __dirname que o tsc sugere é do CommonJS e não existe num módulo ESM",
  __filename: 'esse nome não foi declarado nem importado. Para o caminho do próprio arquivo, use import.meta.filename. O __filename que o tsc sugere é do CommonJS e não existe num módulo ESM',
};

/**
 * Lê a saída do `tsc --pretty false`: um erro por linha, `arquivo(L,C): error TSnnnn: mensagem`, com as linhas de
 * detalhe (indentadas) logo abaixo, que entram na mensagem. Um erro sem arquivo (`error TS5023: …`) vem com
 * `arquivo` null.
 */
export function lerSaidaDoTsc(saida) {
  const erros = [];
  for (const linha of saida.split('\n')) {
    const m = /^(.+)\((\d+),(\d+)\): error TS(\d+): (.*)$/.exec(linha);
    const global = /^error TS(\d+): (.*)$/.exec(linha);
    if (m) erros.push({ arquivo: m[1], linha: Number(m[2]), coluna: Number(m[3]), codigo: Number(m[4]), mensagem: m[5] });
    else if (global) erros.push({ arquivo: null, linha: 0, coluna: 0, codigo: Number(global[1]), mensagem: global[2] });
    else if (/^\s+\S/.test(linha) && erros.length) erros.at(-1).mensagem += ' ' + linha.trim();
  }
  return erros;
}

/**
 * Uma linha do resultado: `seu-codigo.ts:L:C — <explicação> (TSnnnn: <mensagem original>)`. `comentario` é o
 * comentário de cima da instrução nos testes (o que o teste de tipo confere, em português). `explicacao` troca a de
 * sempre (a tela passa a de React, explicarErroReact).
 */
export function linhaDoErro(onde, { codigo, mensagem }, comentario, explicacao) {
  // o dirname (ou filename) sem import: o tsc sugere o __dirname (ou __filename) do CommonJS, que num módulo ESM não existe
  const commonjs = codigo === 2552 ? /Did you mean '(__dirname|__filename)'\?/.exec(mensagem)?.[1] : undefined;
  const pt = [comentario, explicacao ?? (commonjs ? SUGESTAO_COMMONJS[commonjs] : explicarErroTs(codigo))].filter(Boolean).join(': ');
  return pt ? `${onde} — ${pt} (TS${codigo}: ${mensagem})` : `${onde} — TS${codigo}: ${mensagem}`;
}

// Uma linha que não termina a instrução: ela continua na linha de baixo (`Expect<`, `= {`, `a,`, `=>`…).
const CONTINUA = /(?:[([{<,=|&?:+]|=>)$/;

/**
 * O comentário `// …` de cima da instrução que tem a `linha` (começa em 1), ou undefined. Numa instrução de várias
 * linhas (um Expect<…> quebrado, um objeto), o erro pode cair numa linha de dentro: sobe pelas linhas que continuam
 * na de baixo até o começo dela. Uma diretiva `// @ts-…` no caminho não conta; uma linha vazia ou uma instrução
 * terminada (`;`, `}`, `)`…) acima dela quer dizer que não há comentário.
 */
export function comentarioAcima(fonte, linha) {
  const linhas = fonte.split('\n');
  for (let i = linha - 2; i >= 0; i--) {
    const l = linhas[i].trim();
    if (/^\/\/\s*@ts-/.test(l)) continue;
    if (l.startsWith('//')) return l.replace(/^\/\/\s*/, '').replace(/[.:;,]\s*$/, '') || undefined;
    if (!CONTINUA.test(l)) return undefined;
  }
  return undefined;
}

// A sintaxe que o Node não apaga (ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX): a dica de cada uma.
const DICAS_NAO_APAGAVEL = {
  enum: 'Troque o enum por uma lista ou um objeto as const e o tipo derivado dele.',
  'namespace declaration': 'Troque o namespace por funções e constantes exportadas do módulo.',
  'parameter property': 'Declare o campo na classe e atribua no construtor (this.campo = campo).',
};

/**
 * O resumo em português do fatal do Node com sintaxe TS que ele não apaga (enum, namespace, parameter property),
 * ou undefined quando o erro é outro. `stderr` já vem limpo, com os nomes que o aluno vê. Só vale para o fatal de
 * verdade, que termina com a versão do Node e traz o código do erro (um console.error com o mesmo texto não).
 */
export function resumoDoNaoApagavel(stderr) {
  const linhas = stderr.split('\n').filter((l) => l.trim());
  if (!/^Node\.js v\d+\.\d+\.\d+$/.test(linhas.at(-1)?.trim() ?? '')) return undefined;
  if (!stderr.includes("code: 'ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX'")) return undefined;
  const oQue = /^SyntaxError \[ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX\]: TypeScript (.+) is not supported in strip-only mode$/m.exec(stderr)?.[1];
  if (oQue === undefined) return undefined;
  const linha = linhas.find((l) => /^(\S+\.ts|\.\/\S+):\d+$/.test(l));
  const onde = linha ? ` (${linha})` : '';
  const dica = DICAS_NAO_APAGAVEL[oQue];
  if (dica) return `O Node só apaga os tipos: enum, namespace e parameter properties não rodam nele${onde}. ${dica}`;
  return `O Node só apaga os tipos, e essa sintaxe do TypeScript (${oQue}) não roda nele${onde}.`;
}
