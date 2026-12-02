import type { ChallengeResult } from '../../../lib/runner.d.ts';
import type { VerifyCtx } from '../types.ts';
import type { TelaEx } from './schema.ts';

const trecho = (s: string) => s.slice(0, 600);

export async function verify(ex: TelaEx, ctx: VerifyCtx): Promise<string[]> {
  const out: string[] = [];
  for (const a of ex.arquivos) {
    if (!/\.(html|css|js)$/.test(a.nome)) out.push(`arquivo ${a.nome} sem extensão .html, .css ou .js`);
    if (a.somenteLeitura && a.starter !== a.solucao) out.push(`${a.nome} é somente leitura, mas o código inicial é diferente da solução`);
  }
  const htmls = ex.arquivos.filter((a) => a.nome.endsWith('.html')).length;
  if (htmls > 1) out.push(`mais de um arquivo .html (${htmls}): a tela tem uma página só`);

  const rodar = (campo: 'starter' | 'solucao'): Promise<ChallengeResult> =>
    ctx.runTela({ arquivos: ex.arquivos.map((a) => ({ nome: a.nome, codigo: a[campo] })), tests: ex.tests });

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

  const st = await rodar('starter');
  if (!st.fatal && st.results?.length && st.results.every((r) => r.pass)) out.push('o código inicial já passa em todos os testes');
  return out;
}
