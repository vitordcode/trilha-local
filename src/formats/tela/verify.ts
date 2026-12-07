import type { ChallengeResult } from '../../../lib/runner.d.ts';
import { IMPORT_MAP_TELA, montar } from '../../tela/montagem.ts';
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

  // A tela React monta no servidor (construirTela, como a página faz pelo /api/tela/build) e roda com o import map;
  // a que não monta não chega ao navegador, e o erro da montagem vem no fatal.
  const rodar = async (campo: 'starter' | 'solucao'): Promise<ChallengeResult> => {
    const arquivos = ex.arquivos.map((a) => ({ nome: a.nome, codigo: a[campo] }));
    if (!react) return ctx.runTela({ arquivos, tests: ex.tests });
    const m = await montar(arquivos, { entrada: ex.entrada, tailwind: ex.tailwind }, (p) => ctx.buildTela(p));
    if ('falha' in m) return m.falha;
    return ctx.runTela({ arquivos: m.arquivos, tests: ex.tests, importMap: IMPORT_MAP_TELA });
  };

  const sol = await rodar('solucao');
  const results = sol.results ?? [];
  const bad = results.filter((r) => !r.pass);
  if (sol.fatal || bad.length || !results.length) {
    const partes = ['a solução não passa em todos os testes'];
    if (sol.fatal) partes.push('fatal: ' + sol.fatal);
    else if (!results.length) partes.push('nenhum teste registrado');
    if (bad.length) partes.push('falham: ' + bad.map((b) => `${b.name} → ${b.error}`).join(' | '));
    if (sol.stderr) partes.push('stderr: ' + trecho(sol.stderr));
    out.push(partes.join('\n'));
  } else if (sol.stderr) {
    out.push('a solução escreve erros no console: ' + trecho(sol.stderr));
  }

  // O código inicial que não monta vale como código que falha (o aluno vê o erro e corrige).
  const st = await rodar('starter');
  if (!st.fatal && st.results?.length && st.results.every((r) => r.pass)) out.push('o código inicial já passa em todos os testes');
  return out;
}
