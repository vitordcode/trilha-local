import type { VerifyCtx } from '../types.ts';
import type { SaidaEx } from './schema.ts';
import { execLang } from '../types.ts';
import { norm } from '../norm.ts';

export async function verify(ex: SaidaEx, ctx: VerifyCtx): Promise<string[]> {
  if (ex.noRun) return [];
  const code = ex.run || ex.code;
  const out: string[] = [];
  // TS: o código compila no tsc e roda no Node
  if (ex.lang === 'ts') {
    const erro = await ctx.checkTypes(code, ex.files);
    if (erro !== null) out.push('não compila no tsc:\n' + erro);
  }
  const lang = ex.lang === 'ts' ? 'ts' : execLang(code, ex.lang);
  const r = await ctx.runScript({ code, lang, args: ex.argv || [], env: ex.env || {}, files: ex.files || {} });
  if (norm(r.stdout) !== norm(ex.answer)) out.push(`saída real:\n${r.stdout}${r.stderr ? '\nstderr: ' + r.stderr.slice(0, 400) : ''}\nesperada:\n${ex.answer}`);
  return out;
}
