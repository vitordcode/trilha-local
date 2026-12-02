import type { ExBase, FormatDef } from '../types.ts';

/** Um arquivo da tela: .html (o corpo da página), .css ou .js. Somente leitura: já vem pronto (starter igual à solução). */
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
}

export const def: FormatDef<'tela'> = {
  type: 'tela',
  label: 'tela',
  plural: 'telas',
  xp: { base: 30, firstTry: 10 },
  requires: ['tela'],
};
