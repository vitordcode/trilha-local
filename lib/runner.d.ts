export interface TestResult { name: string; pass: boolean; error?: string }

export interface ChallengeResult {
  /** Presente quando o processo não chegou a rodar os testes. */
  fatal?: string;
  /**
   * Presente quando o `fatal` é uma falha da trilha, e não do código do aluno: o tsc que não está instalado, que
   * quebrou sem listar erros ou que passou de 10 s. A página mostra o fatal e não conta um erro.
   */
  infra?: true;
  stderr?: string;
  logs: string[];
  results?: TestResult[];
  ms?: number;
}

export interface ScriptResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  killed: boolean;
  ms: number;
}

/**
 * `files`: arquivos de apoio gravados na pasta da execução (o código do aluno e os testes importam com './nome.js').
 * Eles rodam depois do preludio.js, então já veem `simularFetch` global e o fetch sem internet.
 * Nome inválido (vazio ou só espaços, absoluto, com `..`, com barra invertida, terminado em `/` ou `/.`, ou um arquivo
 * do próprio runner: fetch-falso.js, preludio.js, package.json, seu-codigo.js...) devolve
 * `{ fatal: 'Arquivo de apoio com nome inválido: <nome>', logs: [] }`; um nome que é arquivo e também pasta de outro
 * devolve `{ fatal: 'Arquivos de apoio em conflito: …', logs: [] }`.
 *
 * `lang: 'ts'`: o tsc confere os tipos (o código do aluno é `seu-codigo.ts`, os testes `testes.ts`, e os arquivos de
 * apoio `.ts` entram, importados com './tarefas.ts') e o Node roda só apagando os tipos. Os testes têm `Equal` e
 * `Expect` (`type _ = Expect<Equal<A, B>>`) e `// @ts-expect-error`; o aluno que declara um `Equal` ou um `Expect`
 * recebe um `fatal` em português.
 * - `results` começa por `{ name: 'Tipos (tsc)', pass, error? }`; `error` lista cada erro numa linha,
 *   `seu-codigo.ts:L:C — <explicação> (TSnnnn: <mensagem do tsc>)`, com o comentário `// …` de cima da instrução
 *   nos testes.
 * - Código que o Node recusa vira `fatal`, sem rodar os testes: a mensagem do tsc (`seu-codigo.ts:L:C — TSnnnn: …`)
 *   num erro de sintaxe, ou a do Node num erro do JavaScript (nome declarado duas vezes). Um erro TS1xxx que o Node
 *   roda fica em "Tipos (tsc)".
 * - Um fatal do Node (enum, import de um tipo sem import type…) leva os erros do tsc no começo do `stderr`.
 * - Sem o tsc instalado, com o tsc que quebra ou passando de 10 s, um `fatal` em português, com `infra: true`.
 */
export function runChallenge(i: { code: string; tests: string; files?: Record<string, string>; lang?: 'js' | 'ts' }): Promise<ChallengeResult>;
/**
 * `lang: 'ts'` grava main.ts e roda no Node (sem conferir os tipos: isso é o checkTypes).
 * Com `files` inválido (as mesmas regras, com package.json e main.<ext> reservados), não roda: `exitCode` 1 e a mensagem no stderr.
 */
export function runScript(i: {
  code: string;
  lang?: 'mjs' | 'cjs' | 'ts';
  args?: string[];
  env?: Record<string, string>;
  files?: Record<string, string>;
}): Promise<ScriptResult>;
/**
 * Confere os tipos de um código TS (main.ts) com os arquivos de apoio: null quando compila; senão os erros, um por
 * linha (`main.ts:L:C — <explicação> (TSnnnn: …)`), ou o motivo de não ter conferido. Só `Equal` e `Expect` são
 * globais (sleep e simularFetch globais são só dos desafios).
 */
export function checkTypes(i: { code: string; files?: Record<string, string> }): Promise<string | null>;
/** A explicação em português de um erro do tsc pelo código (2322 → …), ou undefined para os que não têm. */
export function explicarErroTs(codigo: number): string | undefined;
/** O tsc do projeto está instalado (node_modules/typescript, com o executável nativo @typescript/typescript-<plataforma>-<arquitetura>)? */
export function tscDisponivel(): boolean;
export const RUNS_DIR: string;
/** Roda `fn` numa pasta de execução nova em .runs/ (com a subpasta .tmp), apagada no fim, mesmo com erro. */
export function withRunDir<T>(fn: (dir: string) => Promise<T>): Promise<T>;
/** Grava os pares [nome, conteúdo] em `dir`, criando as subpastas; um nome que sairia de `dir` lança um erro. */
export function gravarNaPasta(dir: string, arquivos: Iterable<[string, string]>): Promise<void>;
/** Um erro do tsc, lido da saída `arquivo(L,C): error TSnnnn: mensagem` (as linhas de detalhe entram na mensagem). */
export interface ErroTsc { arquivo: string | null; linha: number; coluna: number; codigo: number; mensagem: string }
/**
 * Roda o tsc do projeto em `dir` (com o tsconfig.json de lá), até LIMITE_TSC_MS (TRILHA_LIMITE_TSC_MS nos testes).
 * Devolve os erros, ou um `fatal` em português quando o tsc não conseguiu conferir (passou do tempo, quebrou, ou deu
 * um erro sem arquivo): nenhum deles é do aluno. Com `listarArquivos`, também `lidos`, o caminho absoluto de cada
 * arquivo que o tsc leu (--listFiles), e `cortada`, quando a saída passou do limite e a lista pode estar incompleta.
 */
export function rodarTsc(dir: string, opcoes?: { listarArquivos?: boolean }): Promise<
  | { erros: ErroTsc[]; lidos?: string[]; cortada?: boolean; fatal?: undefined }
  | { fatal: string; erros?: undefined; lidos?: undefined; cortada?: undefined }
>;
/** O tempo limite do tsc em produção: 10 s. */
export const LIMITE_TSC_MS: number;
/** A mensagem do tsc que passou de `ms`: "Tempo esgotado (10 s) na conferência de tipos: …". */
export function tscEsgotado(ms: number): string;
/** Os caminhos absolutos da pasta da execução (`dir`) viram './…', os de .runs/, '../…', e os do projeto, relativos a ele. */
export function caminhosRelativos(texto: string, dir: string): string;
/**
 * Troca as posições `arquivo:linha[:coluna]` do desafio juntado pelas do arquivo de quem escreveu (cru ou como URL
 * com %). O que fica fora dos `trechos` vira `fora` (padrão trilha.mjs).
 */
export function nomearLinhas(stderr: string, file: string, trechos: Array<[string, number, number]>, fora?: string): string;
/** Apaga as pastas de execução mais velhas que `idadeMs` (padrão 60 s): sobras de um servidor que caiu no meio. */
export function limparSobras(idadeMs?: number): Promise<void>;
