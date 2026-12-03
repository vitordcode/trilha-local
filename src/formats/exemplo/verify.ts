import type { ArquivoTela } from '../../tela/documento.ts';
import type { VerifyCtx } from '../types.ts';
import type { ExemploEx } from './schema.ts';
import { norm } from '../norm.ts';

const trecho = (s: string) => s.slice(0, 600);

export async function verify(ex: ExemploEx, ctx: VerifyCtx): Promise<string[]> {
  if (ex.tela) return verificarPagina(ex.tela, ctx);
  const out: string[] = [];
  // TS: o código que roda compila no tsc, mesmo sem saída para comparar (um exemplo que não roda fica de fora)
  if (ex.lang === 'ts' && !ex.noExec) {
    const erro = await ctx.checkTypes(ex.run || ex.code, ex.files);
    if (erro !== null) out.push('exemplo: não compila no tsc:\n' + erro);
  }
  if (!ex.output || ex.outputVaries || ex.noExec) return out;
  const lang = ex.lang === 'cjs' ? 'cjs' : ex.lang === 'ts' ? 'ts' : 'mjs';
  const r = await ctx.runScript({ code: ex.run || ex.code, lang, args: ex.argv || [], env: ex.env || {}, files: ex.files || {} });
  if (norm(r.stdout) !== norm(ex.output)) out.push(`exemplo: saída real:\n${r.stdout}${r.stderr ? '\nstderr: ' + r.stderr.slice(0, 400) : ''}\nmostrada:\n${ex.output}`);
  return out;
}

// A página do exemplo carrega no mesmo lugar dos testes da tela, sem nenhum caso (tests ''): tem de carregar
// sem fatal (laço infinito, por exemplo) e sem erro no console.
async function verificarPagina(arquivos: ArquivoTela[], ctx: VerifyCtx): Promise<string[]> {
  const out: string[] = [];
  for (const a of arquivos) if (!/\.(html|css|js)$/.test(a.nome)) out.push(`arquivo ${a.nome} sem extensão .html, .css ou .js`);
  const r = await ctx.runTela({ arquivos, tests: '' });
  if (r.fatal) out.push('exemplo: a página não carregou: ' + r.fatal);
  if (r.stderr) out.push('exemplo: a página escreve erros no console: ' + trecho(r.stderr));
  return out;
}
