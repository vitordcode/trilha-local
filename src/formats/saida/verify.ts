import type { VerifyCtx } from '../types.ts';
import type { SaidaEx } from './schema.ts';
import { execLang } from '../types.ts';
import { norm } from '../norm.ts';

export async function verify(ex: SaidaEx, ctx: VerifyCtx): Promise<string[]> {
  if (ex.noRun) return [];
  const code = ex.run || ex.code;
  const r = await ctx.runScript({ code, lang: execLang(code, ex.lang), args: ex.argv || [], env: ex.env || {}, files: ex.files || {} });
  if (norm(r.stdout) === norm(ex.answer)) return [];
  return [`saída real:\n${r.stdout}${r.stderr ? '\nstderr: ' + r.stderr.slice(0, 400) : ''}\nesperada:\n${ex.answer}`];
}
