import type { VerifyCtx } from '../types.ts';
import type { ExemploEx } from './schema.ts';
import { norm } from '../norm.ts';

export async function verify(ex: ExemploEx, ctx: VerifyCtx): Promise<string[]> {
  if (!ex.output || ex.outputVaries || ex.noExec) return [];
  const lang = ex.lang === 'cjs' ? 'cjs' : 'mjs';
  const r = await ctx.runScript({ code: ex.run || ex.code, lang, args: ex.argv || [], env: ex.env || {}, files: ex.files || {} });
  if (norm(r.stdout) === norm(ex.output)) return [];
  return [`exemplo: saída real:\n${r.stdout}${r.stderr ? '\nstderr: ' + r.stderr.slice(0, 400) : ''}\nmostrada:\n${ex.output}`];
}
