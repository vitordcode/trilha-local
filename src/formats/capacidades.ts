import type { Exercise } from '../content/schema.ts';
import { FORMAT_DEFS } from './defs.ts';
import type { Capability } from './types.ts';

/** O que o servidor local precisa saber fazer para este exercício funcionar. */
export function capacidadesDe(ex: Exercise): Capability[] {
  if (ex.type === 'exemplo') {
    // a prévia de um exemplo de página roda na tela; o resto é exemplo de Node
    if (ex.tela) return ['tela'];
    if (ex.noExec) return [];
  }
  return FORMAT_DEFS[ex.type].requires ?? [];
}
