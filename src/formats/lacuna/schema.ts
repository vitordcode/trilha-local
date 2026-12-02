import type { ExBase, FormatDef } from '../types.ts';

export interface LacunaEx extends ExBase {
  type: 'lacuna';
  code: string;
  answers: string[][];
  hint?: string;
  noParse?: boolean;
  argv?: string[];
}

export const def: FormatDef<'lacuna'> = {
  type: 'lacuna',
  label: 'Lacuna',
  plural: 'Lacunas',
  xp: { base: 10, firstTry: 5 },
};
