export interface TestResult { name: string; pass: boolean; error?: string }

export interface ChallengeResult {
  /** Presente quando o processo não chegou a rodar os testes. */
  fatal?: string;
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
 */
export function runChallenge(i: { code: string; tests: string; files?: Record<string, string> }): Promise<ChallengeResult>;
/** Com `files` inválido (as mesmas regras, com package.json e main.<ext> reservados), não roda: `exitCode` 1 e a mensagem no stderr. */
export function runScript(i: {
  code: string;
  lang?: 'mjs' | 'cjs';
  args?: string[];
  env?: Record<string, string>;
  files?: Record<string, string>;
}): Promise<ScriptResult>;
export const RUNS_DIR: string;
/** Troca as posições `arquivo:linha[:coluna]` do desafio.mjs juntado pelas do arquivo de quem escreveu (cru ou como URL com %). */
export function nomearLinhas(stderr: string, file: string, trechos: Array<[string, number, number]>): string;
/** Apaga as pastas de execução mais velhas que `idadeMs` (padrão 60 s): sobras de um servidor que caiu no meio. */
export function limparSobras(idadeMs?: number): Promise<void>;
