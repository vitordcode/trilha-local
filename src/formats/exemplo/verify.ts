import { IMPORT_MAP_TELA, montar } from '../../tela/montagem.ts';
import { montada } from '../tela/schema.ts';
import type { VerifyCtx } from '../types.ts';
import type { ExemploEx, ExemploTela } from './schema.ts';
import { norm } from '../norm.ts';

const trecho = (s: string) => s.slice(0, 600);

export async function verify(ex: ExemploEx, ctx: VerifyCtx): Promise<string[]> {
  if (ex.tela) return verificarPagina(ex, ctx);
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
// sem fatal (laço infinito, por exemplo) e sem erro no console. A de React monta antes, como na tela: um aviso do
// React (a key que falta numa lista) é erro no console.
async function verificarPagina(ex: ExemploTela, ctx: VerifyCtx): Promise<string[]> {
  const out: string[] = [];
  const react = montada(ex);
  const extensoes = react ? /\.(html|css|js|jsx|ts|tsx)$/ : /\.(html|css|js)$/;
  for (const a of ex.tela) if (!extensoes.test(a.nome)) out.push(`arquivo ${a.nome} sem extensão ${react ? '.html, .css, .js, .jsx, .ts ou .tsx' : '.html, .css ou .js'}`);
  let pedido: Parameters<VerifyCtx['runTela']>[0] = { arquivos: ex.tela, tests: '' };
  if (react) {
    const m = await montar(ex.tela, { entrada: ex.entrada, tailwind: ex.tailwind }, (p) => ctx.buildTela(p));
    if ('falha' in m) return [...out, 'exemplo: ' + [m.falha.fatal, m.falha.stderr].filter(Boolean).join('\n')];
    pedido = { arquivos: m.arquivos, tests: '', importMap: IMPORT_MAP_TELA };
  }
  const r = await ctx.runTela(pedido);
  if (r.fatal) out.push('exemplo: a página não carregou: ' + r.fatal);
  if (r.stderr) out.push('exemplo: a página escreve erros no console: ' + trecho(r.stderr));
  return out;
}
