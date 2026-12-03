import type { VerifyCtx } from '../types.ts';
import type { DesafioEx } from './schema.ts';

export async function verify(ex: DesafioEx, ctx: VerifyCtx): Promise<string[]> {
  const out: string[] = [];
  // num desafio TS, "Tipos (tsc)" é o primeiro resultado: a solução também precisa compilar
  const lang = ex.lang === 'ts' ? { lang: 'ts' as const } : {};
  const sol = await ctx.runChallenge({ code: ex.solution, tests: ex.tests, files: ex.files, ...lang });
  if (sol.fatal) out.push('solução não roda: ' + sol.fatal + (sol.stderr ? '\n' + sol.stderr.slice(0, 600) : ''));
  else {
    const results = sol.results ?? [];
    const bad = results.filter((r) => !r.pass);
    if (bad.length) out.push('solução falha: ' + bad.map((b) => `${b.name} → ${b.error}`).join(' | '));
    if (!results.length) out.push('nenhum teste registrado');
  }
  const st = await ctx.runChallenge({ code: ex.starter, tests: ex.tests, files: ex.files, ...lang });
  if (!st.fatal && st.results?.length && st.results.every((r) => r.pass)) out.push('o código inicial já passa em todos os testes');
  return out;
}
