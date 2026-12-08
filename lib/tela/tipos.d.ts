import type { ArquivoBuild } from './build.d.ts';

/** O resultado da conferência: só um dos três campos vem preenchido. */
export type ConferenciaDeTipos =
  | { tipos: string[]; erros?: undefined; infra?: undefined }
  | { erros: string[]; tipos?: undefined; infra?: undefined }
  | { infra: string; tipos?: undefined; erros?: undefined };

/**
 * Confere os tipos dos .ts e .tsx entre os `arquivos` com o tsc do projeto (strict, JSX automático, DOM, resolução de
 * bundler e os tipos do React), numa pasta de .runs/ apagada no fim. `tipos`: um erro por linha, como no desafio TS
 * ("App.tsx:4:15 — <explicação> (TSnnnn: <mensagem>)"), [] quando compila ou quando não há .ts nem .tsx. `erros`: o
 * tsc só pode ler o exercício, os tipos do React e as libs do TypeScript. Antes dele, uma referência que só ele segue
 * (import type, import() nos tipos, import x = require(), declare module, /// <reference path|types>, @jsxImportSource)
 * e que sai disso vira o erro da montagem, com a posição; depois, se ele leu algo fora disso, um erro só, sem nenhuma
 * linha dele. `infra`: o tsc que falta, que quebra ou que passa de 10 s, em português (a falha é da trilha, não do aluno).
 */
export function conferirTipos(arquivos: ArquivoBuild[], analise?: AnaliseParaOTsc): Promise<ConferenciaDeTipos>;

/**
 * O que o tsc precisa do parser do rolldown: as referências recusadas (a primeira camada, em português, com a posição)
 * e os lugares do JSX de cada .tsx (nome → [[posição, lugar], …]). Na tela, vem do processo da montagem.
 */
export interface AnaliseParaOTsc { recusadas: string[]; lugares: Record<string, [number, 'elemento' | 'atributo'][]> }
export function analisarParaOTsc(arquivos: ArquivoBuild[]): Promise<AnaliseParaOTsc>;

/**
 * Só a segunda camada de conferirTipos: o tsc roda sem a conferência das referências antes, e a lista do que ele leu
 * decide (o teste prova que ela sozinha barra o que vem de fora).
 */
export function tiposNoTsc(arquivos: ArquivoBuild[], lugares?: AnaliseParaOTsc['lugares']): Promise<ConferenciaDeTipos>;

/** A lacuna tsx (checkSyntax do verificador): null quando o trecho compila como main.tsx; senão os erros, um por linha. */
export function conferirTsx(codigo: string): Promise<string | null>;

/**
 * A explicação em português de um erro do tsc num código de React: pela mensagem (never[], prop que não existe,
 * children, objeto no JSX), pelo lugar no JSX (`elemento`: o nome de uma tag; `atributo`: o de uma prop) ou pelo código.
 */
export function explicarErroReact(e: { codigo: number; mensagem: string }, jsx?: 'elemento' | 'atributo'): string | undefined;
