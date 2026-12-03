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
 * Nome inválido (vazio, absoluto, com `..`, com barra invertida, ou um arquivo do próprio runner como fetch-falso.js)
 * devolve `{ fatal: 'Arquivo de apoio com nome inválido: <nome>', logs: [] }`.
 */
export function runChallenge(i: { code: string; tests: string; files?: Record<string, string> }): Promise<ChallengeResult>;
/** Com `files` de nome inválido, não roda: `exitCode` 1 e o stderr 'Arquivo de apoio com nome inválido: <nome>'. */
export function runScript(i: {
  code: string;
  lang?: 'mjs' | 'cjs';
  args?: string[];
  env?: Record<string, string>;
  files?: Record<string, string>;
}): Promise<ScriptResult>;
export const RUNS_DIR: string;
/** Apaga as pastas de execução mais velhas que `idadeMs` (padrão 60 s): sobras de um servidor que caiu no meio. */
export function limparSobras(idadeMs?: number): Promise<void>;
