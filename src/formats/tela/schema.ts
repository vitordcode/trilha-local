import type { ExBase, FormatDef } from '../types.ts';

/**
 * Um arquivo da tela: .html (o corpo da página), .css ou .js; numa tela React, também .jsx, .ts e .tsx, e pastas
 * (components/Item.jsx). Somente leitura: já vem pronto (starter igual à solução).
 */
export interface TelaArquivo {
  nome: string;
  starter: string;
  solucao: string;
  somenteLeitura?: boolean;
}

export interface TelaEx extends ExBase {
  type: 'tela';
  prompt: string;
  arquivos: TelaArquivo[];
  tests: string;
  /**
   * 'react': o projeto passa pela montagem do servidor (o main.jsx do Vite, imports entre os arquivos, JSX) e roda
   * com o React local. Sem ele, 'html': os arquivos entram direto na página, como até a Etapa 3.
   */
  stack?: 'html' | 'react';
  /** O arquivo que começa a montagem (React): padrão main.tsx, se existir, senão main.jsx. */
  entrada?: string;
  /** O CSS passa pelo Tailwind (o index.css com @import "tailwindcss"). Só numa tela React. */
  tailwind?: boolean;
  /**
   * Em "Rodar testes" (a prévia não), os .ts/.tsx passam pelo tsc depois da montagem, e "Tipos (tsc)" é o primeiro
   * resultado, como no desafio TS. Só numa tela React, com algum .ts ou .tsx.
   */
  tipos?: boolean;
}

/** A tela (ou o exemplo de página) passa pela montagem do servidor. */
export const montada = (ex: { stack?: 'html' | 'react'; tailwind?: boolean }): boolean => ex.stack === 'react' || ex.tailwind === true;

export const def: FormatDef<'tela'> = {
  type: 'tela',
  label: 'tela',
  plural: 'telas',
  xp: { base: 30, firstTry: 10 },
  requires: ['tela'],
};
