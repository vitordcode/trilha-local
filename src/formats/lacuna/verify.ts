import type { VerifyCtx } from '../types.ts';
import type { LacunaEx } from './schema.ts';

export async function verify(ex: LacunaEx, ctx: VerifyCtx): Promise<string[]> {
  if (ex.noParse) return [];
  const out: string[] = [];
  const blanks = [...ex.code.matchAll(/\{\{(\d+)\}\}/g)].length;
  if (blanks !== ex.answers.length) out.push(`${blanks} lacunas e ${ex.answers.length} respostas`);
  // HTML não tem erro de sintaxe que pare a página: só a contagem vale
  if (ex.lang === 'html') return out;
  const filled = ex.code.replace(/\{\{(\d+)\}\}/g, (_, k) => ex.answers[Number(k)]?.[0] ?? '');
  // CSS precisa ser uma folha inteira (seletor e bloco): declarações soltas não compilam. TS e TSX conferem também os
  // tipos; JSX, só a sintaxe.
  const lang = ex.lang === 'css' || ex.lang === 'cjs' || ex.lang === 'ts' || ex.lang === 'jsx' || ex.lang === 'tsx' ? ex.lang : 'mjs';
  const err = await ctx.checkSyntax(filled, lang);
  if (err !== null) out.push('não compila preenchida: ' + err);
  return out;
}
