import type { ExBase, FormatDef } from '../types.ts';

export interface ExemploEx extends ExBase {
  type: 'exemplo';
  code: string;
  output?: string;
  outputVaries?: boolean;
  noExec?: boolean;
  run?: string;
  argv?: string[];
  env?: Record<string, string>;
  files?: Record<string, string>;
}

export const def: FormatDef<'exemplo'> = {
  type: 'exemplo',
  label: 'exemplo resolvido',
  plural: 'exemplos resolvidos',
  xp: { base: 3, firstTry: 0 },
  requires: ['node'],
};
