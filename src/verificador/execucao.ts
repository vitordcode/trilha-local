import type { Conteudo, Exercise, WrittenModule } from '../content/schema.ts';
import type { VerifyCtx } from '../formats/types.ts';
import { VERIFIERS } from '../formats/verifiers.ts';
import type { Problema } from './estrutura.ts';

export async function verificarExecucao(c: Conteudo, ctx: VerifyCtx, only?: string): Promise<{ checked: number; modules: number; problems: Problema[] }> {
  const modulos = c.modulos.filter((m): m is WrittenModule => !m.planned && (!only || m.id === only));
  const problems: Problema[] = [];
  let checked = 0;
  for (const m of modulos) {
    for (const l of m.lessons) {
      for (const ex of l.exercises) {
        checked++;
        const verify = VERIFIERS[ex.type] as (ex: Exercise, ctx: VerifyCtx) => Promise<string[]>;
        for (const msg of await verify(ex, ctx)) problems.push({ id: ex.id, msg });
      }
    }
  }
  return { checked, modules: modulos.length, problems };
}
