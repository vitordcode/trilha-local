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

export function runChallenge(i: { code: string; tests: string }): Promise<ChallengeResult>;
export function runScript(i: {
  code: string;
  lang?: 'mjs' | 'cjs';
  args?: string[];
  env?: Record<string, string>;
  files?: Record<string, string>;
}): Promise<ScriptResult>;
export const RUNS_DIR: string;
