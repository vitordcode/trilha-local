import type { Conteudo, Exercise, WrittenModule } from '../content/schema.ts';
import { capacidadesDe } from '../formats/capacidades.ts';
import type { VerifyCtx } from '../formats/types.ts';
import { VERIFIERS } from '../formats/verifiers.ts';
import type { Problema } from './estrutura.ts';

/**
 * Roda o verificador de cada exercício escrito (ou só dos módulos de `only`: um id ou vários). Com `semNavegador`, os
 * exercícios que precisam da tela ficam de fora e são contados em `pulados` (o resto roda igual).
 */
export async function verificarExecucao(
  c: Conteudo,
  ctx: VerifyCtx,
  only?: string | string[],
  opts: { semNavegador?: boolean } = {},
): Promise<{ checked: number; modules: number; problems: Problema[]; pulados: number }> {
  const ids = only === undefined ? undefined : [only].flat();
  const modulos = c.modulos.filter((m): m is WrittenModule => !m.planned && (!ids || ids.includes(m.id)));
  const problems: Problema[] = [];
  let checked = 0;
  let pulados = 0;
  for (const m of modulos) {
    for (const l of m.lessons) {
      for (const ex of l.exercises) {
        if (opts.semNavegador && capacidadesDe(ex).includes('tela')) {
          pulados++;
          continue;
        }
        checked++;
        const verify = VERIFIERS[ex.type] as (ex: Exercise, ctx: VerifyCtx) => Promise<string[]>;
        for (const msg of await verify(ex, ctx)) problems.push({ id: ex.id, msg });
      }
    }
  }
  return { checked, modules: modulos.length, problems, pulados };
}
