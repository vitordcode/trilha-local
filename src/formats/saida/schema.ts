import type { ExBase, FormatDef } from '../types.ts';

export interface SaidaEx extends ExBase {
  type: 'saida';
  code: string;
  answer: string;
  hint?: string;
  run?: string;
  noRun?: boolean;
  noExec?: boolean;
  argv?: string[];
  env?: Record<string, string>;
  files?: Record<string, string>;
}

export const def: FormatDef<'saida'> = {
  type: 'saida',
  label: 'Prever a saída',
  plural: 'Prever a saída',
  xp: { base: 10, firstTry: 5 },
  requires: ['node'],
};
