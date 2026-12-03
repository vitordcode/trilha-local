// As peças de TypeScript do runner (lib/runner.js): o tsconfig e os tipos globais da pasta da execução, o prelúdio
// tipado dos desafios, a leitura da saída do tsc e as explicações em português dos erros mais comuns.
// O tsc confere os tipos; quem roda o código é o Node, que só apaga os tipos (type stripping).
import { existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

// O tsc do projeto (o node_modules/.bin/tsc aponta para ele; roda com o Node da trilha). TRILHA_TSC troca o caminho
// só nos testes: um tsc que não existe, um que quebra e um que nunca termina.
export const caminhoDoTsc = () => process.env.TRILHA_TSC || path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc');
export const tscDisponivel = () => existsSync(caminhoDoTsc());

export const LIMITE_TSC_MS = 10_000;
export const TSC_AUSENTE = 'O TypeScript (tsc) não está instalado: rode npm install na pasta da trilha.';
export const TSC_ESGOTADO = `Tempo esgotado (${LIMITE_TSC_MS / 1000} s) na conferência de tipos: o tsc não terminou. Tente de novo.`;
export const TIPOS = 'Tipos (tsc)';

// O tsconfig da pasta da execução. A pasta fica dentro do projeto (.runs/<id>), então o tsc acha o @types/node
// subindo até o node_modules daqui, como o Node acha o express. Entram todos os .ts da pasta: o código, os testes,
// os arquivos de apoio e os tipos globais.
export const TSCONFIG = JSON.stringify({
  compilerOptions: {
    strict: true,
    noEmit: true,
    target: 'es2023',
    lib: ['es2023'],
    module: 'nodenext',
    moduleResolution: 'nodenext',
    allowImportingTsExtensions: true,
    verbatimModuleSyntax: true,
    erasableSyntaxOnly: true,
    skipLibCheck: true,
    types: ['node'],
  },
  include: ['**/*'],
}, null, 2);

// Os testes de tipo: `type _ = Expect<Equal<A, B>>` só compila quando A e B são o mesmo tipo. O Equal compara pelo
// truque das funções genéricas, e não com `extends` dos dois lados: assim Equal<any, string> é false.
const TIPOS_DE_TESTE = `type Equal<X, Y> = (<T>() => T extends X ? 1 : 2) extends (<T>() => T extends Y ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
`;

/** globais.d.ts de exemplo, saída e lacuna: só os testes de tipo (o Node roda o main.ts sem prelúdio). */
export const GLOBAIS_TIPOS = TIPOS_DE_TESTE;

/** globais.d.ts do desafio: os testes de tipo e o que o preludio.js põe no globalThis. */
export const GLOBAIS_DESAFIO = TIPOS_DE_TESTE + `declare function sleep(ms: number): Promise<void>;
declare var simularFetch: typeof import('./fetch-falso.js').simularFetch;
`;

// O prelúdio e a execução dos testes do desafio.ts: os mesmos do desafio.mjs (lib/runner.js), com tipos.
export const PRELUDE_TS = `
const __cases: { name: string; fn: () => unknown }[] = [];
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
  1294: 'o Node só apaga os tipos: enum, namespace e parameter properties não rodam nele. Troque o enum por um objeto as const e uma union',
  2307: 'o import não achou o arquivo ou o pacote: confira o caminho, e use a extensão .ts no import de um arquivo TypeScript',
  2304: 'esse nome não foi declarado nem importado: confira se está escrito igual',
  2554: 'a função foi chamada com um número de argumentos diferente do que ela declara',
};

/** A explicação em português de um erro do tsc, ou undefined (aí só a mensagem original). */
export const explicarErroTs = (codigo) => EXPLICACOES[codigo];

// Os erros TS1xxx que não são de sintaxe: o checker os acusa depois de o arquivo ser lido, e o Node roda o código
// (ou falha nele com a mensagem dele, que o runner resume). Eles entram em "Tipos (tsc)"; os outros TS1xxx viram
// fatal, porque o arquivo nem roda.
const NAO_SAO_SINTAXE = new Set([
  1016, // A required parameter cannot follow an optional parameter
  1055, 1064, // o retorno de uma função async precisa ser Promise<T>
  1192, // Module has no default export
  1196, // o tipo da variável do catch
  1205, // Re-exporting a type ... requires using 'export type'
  1256, 1257, 1265, 1266, // tuplas
  1268, 1337, // assinatura de índice
  1294, // erasableSyntaxOnly: enum, namespace, parameter property
  1345, // void testado como verdadeiro
  1355, // as const
  1360, // satisfies
  1361, 1362, // import type ou export type usado como valor
  1484, 1485, // tipo importado sem import type (verbatimModuleSyntax)
]);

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
 * Os erros são de sintaxe (o arquivo nem roda)? O tsc só confere os tipos quando nenhum arquivo tem erro de
 * sintaxe: um erro fora da faixa TS1xxx na lista quer dizer que a sintaxe passou.
 */
export function saoDeSintaxe(erros) {
  if (erros.some((e) => e.codigo >= 2000)) return false;
  return erros.some((e) => e.codigo >= 1000 && !NAO_SAO_SINTAXE.has(e.codigo));
}

/**
 * Uma linha do resultado: `seu-codigo.ts:L:C — <explicação> (TSnnnn: <mensagem original>)`. `comentario` é o
 * comentário logo acima da linha nos testes (o que o teste de tipo confere, em português).
 */
export function linhaDoErro(onde, { codigo, mensagem }, comentario) {
  const pt = [comentario, explicarErroTs(codigo)].filter(Boolean).join(': ');
  return pt ? `${onde} — ${pt} (TS${codigo}: ${mensagem})` : `${onde} — TS${codigo}: ${mensagem}`;
}

/** O comentário `// …` da linha de cima (a `linha` começa em 1), ou undefined. Uma diretiva `// @ts-…` não conta. */
export function comentarioAcima(fonte, linha) {
  const acima = fonte.split('\n')[linha - 2]?.trim() ?? '';
  if (!acima.startsWith('//') || /^\/\/\s*@ts-/.test(acima)) return undefined;
  return acima.replace(/^\/\/\s*/, '').replace(/[.:;,]\s*$/, '') || undefined;
}

// A sintaxe que o Node não apaga (ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX): a dica de cada uma.
const DICAS_NAO_APAGAVEL = {
  enum: 'Troque o enum por um objeto as const e uma union.',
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
