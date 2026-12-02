import type { ChallengeResult, ScriptResult } from '../../lib/runner.d.ts';
import type { ArquivoTela } from '../tela/documento.ts';

export type Capability = 'node' | 'tsc' | 'tela' | 'vitest' | 'oficina';

export interface ExBase {
  id: string;
  prompt?: string;
  explain?: string;
  lang?: 'cjs';
  runtime?: 'node';
}

export interface FormatDef<T extends string> {
  type: T;
  label: string;
  plural: string;
  xp: { base: number; firstTry: number };
  requires?: Capability[];
}

// Regra herdada da v1: CommonJS explícito, ou `require(` sem `import`.
export function execLang(code: string, lang?: string): 'cjs' | 'mjs' {
  return lang === 'cjs' || (/\brequire\(/.test(code) && !/\bimport\s/.test(code)) ? 'cjs' : 'mjs';
}

export interface VerifyCtx {
  runChallenge(i: { code: string; tests: string }): Promise<ChallengeResult>;
  runScript(i: { code: string; lang: 'mjs' | 'cjs'; args?: string[]; env?: Record<string, string>; files?: Record<string, string> }): Promise<ScriptResult>;
  checkSyntax(code: string, lang: 'mjs' | 'cjs'): Promise<string | null>;
  /** Roda a tela num Chromium sem cabeça, a 1024 × 600 (scripts/tela-playwright.ts). */
  runTela(i: { arquivos: ArquivoTela[]; tests: string }): Promise<ChallengeResult>;
}
