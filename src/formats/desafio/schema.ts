import type { ExBase, FormatDef } from '../types.ts';

export interface DesafioEx extends ExBase {
  type: 'desafio';
  prompt: string;
  starter: string;
  tests: string;
  solution: string;
}

export const def: FormatDef<'desafio'> = {
  type: 'desafio',
  label: 'Desafio',
  plural: 'Desafios',
  xp: { base: 30, firstTry: 10 },
  requires: ['node'],
};
