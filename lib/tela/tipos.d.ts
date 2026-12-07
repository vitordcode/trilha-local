import type { ArquivoBuild } from './build.d.ts';

/**
 * Confere os tipos dos .ts e .tsx entre os `arquivos` com o tsc do projeto (strict, JSX automático, DOM, resolução de
 * bundler e os tipos do React), numa pasta de .runs/ apagada no fim. `tipos`: um erro por linha, como no desafio TS
 * ("App.tsx:4:15 — <explicação> (TSnnnn: <mensagem>)"), [] quando compila ou quando não há .ts nem .tsx. `infra`: o
 * tsc que falta, que quebra ou que passa de 10 s, em português (a falha é da trilha, não do aluno).
 */
export function conferirTipos(arquivos: ArquivoBuild[]): Promise<{ tipos: string[]; infra?: undefined } | { infra: string; tipos?: undefined }>;

/** A lacuna tsx (checkSyntax do verificador): null quando o trecho compila como main.tsx; senão os erros, um por linha. */
export function conferirTsx(codigo: string): Promise<string | null>;

/**
 * A explicação em português de um erro do tsc num código de React: pela mensagem (never[], prop que não existe,
 * children, objeto no JSX), pelo lugar no JSX (`elemento`: o nome de uma tag; `atributo`: o de uma prop) ou pelo código.
 */
export function explicarErroReact(e: { codigo: number; mensagem: string }, jsx?: 'elemento' | 'atributo'): string | undefined;
