import type { ChallengeResult, ScriptResult } from '../../lib/runner.d.ts';
import type { PedidoBuild, ResultadoBuild } from '../../lib/tela/build.d.ts';
import type { ArquivoTela } from '../tela/documento.ts';

export type Capability = 'node' | 'tsc' | 'tela' | 'build' | 'vitest' | 'oficina';

export interface ExBase {
  id: string;
  prompt?: string;
  explain?: string;
  /**
   * Linguagem do código: 'cjs' (CommonJS no Node), 'ts' (TypeScript: o tsc confere os tipos e o Node roda apagando
   * os tipos), 'css' e 'html' (lacuna e leitura de HTML/CSS), ou 'jsx' e 'tsx' (lacuna de React, ou a cor do código
   * de um quiz; nos outros formatos, a estrutura do verificador recusa). Sem ela, JS.
   */
  lang?: 'cjs' | 'ts' | 'css' | 'html' | 'jsx' | 'tsx';
  runtime?: 'node';
}

export interface FormatDef<T extends string> {
  type: T;
  label: string;
  plural: string;
  xp: { base: number; firstTry: number };
  requires?: Capability[];
}

// O `lang` do /api/exec. TS vai como 'ts'. No JS, a regra herdada da v1: CommonJS explícito, ou `require(` sem `import`.
export function execLang(code: string, lang?: string): 'cjs' | 'mjs' | 'ts' {
  if (lang === 'ts') return 'ts';
  return lang === 'cjs' || (/\brequire\(/.test(code) && !/\bimport\s/.test(code)) ? 'cjs' : 'mjs';
}

export interface VerifyCtx {
  runChallenge(i: { code: string; tests: string; files?: Record<string, string>; lang?: 'js' | 'ts' }): Promise<ChallengeResult>;
  runScript(i: { code: string; lang: 'mjs' | 'cjs' | 'ts'; args?: string[]; env?: Record<string, string>; files?: Record<string, string> }): Promise<ScriptResult>;
  /**
   * null quando o código compila; senão, a mensagem do erro. JS pelo `node --check`; CSS pelo lightningcss; TS pelo
   * checkTypes (sintaxe e tipos, no Node); JSX pelo parser da montagem (erroDeSintaxe); TSX pelo tsc da tela
   * (conferirTsx: sintaxe e tipos, com o React e o DOM).
   */
  checkSyntax(code: string, lang: 'mjs' | 'cjs' | 'css' | 'ts' | 'jsx' | 'tsx'): Promise<string | null>;
  /** null quando o código TS compila no tsc (com os arquivos de apoio); senão, os erros (lib/runner.js). */
  checkTypes(code: string, files?: Record<string, string>): Promise<string | null>;
  /**
   * Roda a tela num Chromium sem cabeça, a 1024 × 600 (scripts/tela-playwright.ts). Com `importMap`, a tela React já
   * montada (montagem.ts), com o React local. `fontes`: os arquivos do aluno como ele os escreveu (o fonte() dos testes).
   */
  runTela(i: { arquivos: ArquivoTela[]; tests: string; importMap?: Record<string, string>; fontes?: ArquivoTela[] }): Promise<ChallengeResult>;
  /** Monta a tela React como o POST /api/tela/build, chamando o construirTela de lib/tela/build.js direto. */
  buildTela(p: PedidoBuild): Promise<ResultadoBuild>;
}
