import type { Exercise } from '../content/schema.ts';
import { FORMAT_DEFS } from './defs.ts';
import type { Capability } from './types.ts';

/** O que o servidor local precisa saber fazer para este exercício funcionar. */
export function capacidadesDe(ex: Exercise): Capability[] {
  if (ex.type === 'exemplo' && ex.noExec) return [];
  return FORMAT_DEFS[ex.type].requires ?? [];
}
