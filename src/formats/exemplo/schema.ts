import type { ArquivoTela } from '../../tela/documento.ts';
import type { ExBase, FormatDef } from '../types.ts';

interface ExemploBase extends ExBase {
  type: 'exemplo';
}

/** Exemplo de Node: o código, a saída esperada e "Executar no Node". */
export interface ExemploNode extends ExemploBase {
  code: string;
  tela?: undefined;
  output?: string;
  outputVaries?: boolean;
  noExec?: boolean;
  run?: string;
  argv?: string[];
  env?: Record<string, string>;
  files?: Record<string, string>;
}

/**
 * Exemplo de página: os arquivos (.html, .css, .js) para ler e a prévia deles, só de leitura. Com `stack: 'react'`,
 * `entrada` e `tailwind`, como na tela: o projeto passa pela montagem do servidor antes da prévia.
 */
export interface ExemploTela extends ExemploBase {
  tela: ArquivoTela[];
  stack?: 'html' | 'react';
  entrada?: string;
  tailwind?: boolean;
  code?: undefined;
}

export type ExemploEx = ExemploNode | ExemploTela;

export const def: FormatDef<'exemplo'> = {
  type: 'exemplo',
  label: 'exemplo resolvido',
  plural: 'exemplos',
  xp: { base: 3, firstTry: 0 },
  requires: ['node'],
};
