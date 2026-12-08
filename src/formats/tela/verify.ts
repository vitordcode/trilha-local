import type { ChallengeResult } from '../../../lib/runner.d.ts';
import { TIPOS } from '../../../lib/tipos-tsc.js';
import { comTipos, IMPORT_MAP_TELA, montar } from '../../tela/montagem.ts';
import type { VerifyCtx } from '../types.ts';
import { montada, type TelaEx } from './schema.ts';

const trecho = (s: string) => s.slice(0, 600);

export async function verify(ex: TelaEx, ctx: VerifyCtx): Promise<string[]> {
  const out: string[] = [];
  const react = montada(ex);
  const extensoes = react ? /\.(html|css|js|jsx|ts|tsx)$/ : /\.(html|css|js)$/;
  for (const a of ex.arquivos) {
    if (!extensoes.test(a.nome)) out.push(`arquivo ${a.nome} sem extensão ${react ? '.html, .css, .js, .jsx, .ts ou .tsx' : '.html, .css ou .js'}`);
    if (a.somenteLeitura && a.starter !== a.solucao) out.push(`${a.nome} é somente leitura, mas o código inicial é diferente da solução`);
  }
  const htmls = ex.arquivos.filter((a) => a.nome.endsWith('.html')).length;
  if (htmls > 1) out.push(`mais de um arquivo .html (${htmls}): a tela tem uma página só`);
  if (ex.tailwind && ex.stack !== 'react') out.push("tailwind: true só vale numa tela React (stack: 'react'): a montagem com Tailwind começa pelo main.jsx");
  if (ex.tipos && ex.stack !== 'react') out.push("tipos: true só vale numa tela React (stack: 'react'): o tsc confere os .ts e .tsx da montagem");
  else if (ex.tipos && !ex.arquivos.some((a) => /\.tsx?$/.test(a.nome))) out.push('tipos: true sem nenhum arquivo .ts ou .tsx: não há o que o tsc conferir');

  // A tela React monta no servidor (construirTela, como a página faz pelo /api/tela/build) e roda com o import map;
  // a que não monta não chega ao navegador, e o erro da montagem vem no fatal. Com tipos, como em "Rodar testes", o
  // tsc confere os .ts e .tsx, e "Tipos (tsc)" é o primeiro resultado.
  const rodar = async (campo: 'starter' | 'solucao'): Promise<ChallengeResult> => {
    const arquivos = ex.arquivos.map((a) => ({ nome: a.nome, codigo: a[campo] }));
    if (!react) return ctx.runTela({ arquivos, tests: ex.tests, fontes: arquivos });
    const m = await montar(arquivos, { entrada: ex.entrada, tailwind: ex.tailwind, tipos: ex.tipos }, (p) => ctx.buildTela(p));
    if ('falha' in m) return m.falha;
    return comTipos(await ctx.runTela({ arquivos: m.arquivos, tests: ex.tests, importMap: IMPORT_MAP_TELA, fontes: arquivos }), m.tipos);
  };

  const sol = await rodar('solucao');
  const results = sol.results ?? [];
  const bad = results.filter((r) => !r.pass);
  // "Tipos (tsc)" não é um teste da tela: sem nenhum outro, nenhum teste rodou
  const testes = results.filter((r) => r.name !== TIPOS);
  if (sol.fatal || bad.length || !testes.length) {
    const partes = ['a solução não passa em todos os testes'];
    if (sol.fatal) partes.push('fatal: ' + sol.fatal);
    else if (!testes.length) partes.push('nenhum teste registrado');
    const tipos = bad.find((b) => b.name === TIPOS);
    if (tipos) partes.push('erros de tipo (tsc):\n' + tipos.error);
    const outros = bad.filter((b) => b !== tipos);
    if (outros.length) partes.push('falham: ' + outros.map((b) => `${b.name} → ${b.error}`).join(' | '));
    if (sol.stderr) partes.push('stderr: ' + trecho(sol.stderr));
    out.push(partes.join('\n'));
  } else if (sol.stderr) {
    out.push('a solução escreve erros no console: ' + trecho(sol.stderr));
  }

  // O código inicial que não monta vale como código que falha (o aluno vê o erro e corrige), e o que só erra nos
  // tipos também ("Tipos (tsc)" vermelho). A falha da trilha (infra: o tsc ou o Tailwind que passou do tempo) não
  // prova nada: o código inicial nem rodou.
  const st = await rodar('starter');
  if (st.infra) out.push(`o código inicial não rodou, por uma falha da trilha (e não do código): ${st.fatal}`);
  else if (!st.fatal && st.results?.length && st.results.every((r) => r.pass)) out.push('o código inicial já passa em todos os testes');
  return out;
}
