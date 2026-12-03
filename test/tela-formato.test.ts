// Formato tela: o rascunho por arquivo (JSON) e a verificação com um runTela falso.
import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import type { ChallengeResult } from '../lib/runner.d.ts';
import { gravarRascunho, lerRascunho } from '../src/formats/tela/rascunho.ts';
import type { TelaEx } from '../src/formats/tela/schema.ts';
import { verify } from '../src/formats/tela/verify.ts';
import type { VerifyCtx } from '../src/formats/types.ts';
import type { ArquivoTela } from '../src/tela/documento.ts';

const ex: TelaEx = { id: 't', type: 'tela', prompt: 'p', tests: 't', arquivos: [
  { nome: 'index.html', starter: '<p>', solucao: '<p>ok</p>' }, { nome: 'base.css', starter: 'b', solucao: 'b', somenteLeitura: true } ] };

test('rascunho inválido cai no inicial', () => eq(lerRascunho(ex, '{x'), { 'index.html': '<p>', 'base.css': 'b' }));
test('sem rascunho: tudo no inicial', () => eq(lerRascunho(ex, undefined), { 'index.html': '<p>', 'base.css': 'b' }));
test('rascunho com arquivo que sumiu', () => eq(lerRascunho(ex, '{"velho.html":"x","index.html":"<h1>"}'), { 'index.html': '<h1>', 'base.css': 'b' }));
test('rascunho com valor que não é texto', () => eq(lerRascunho(ex, '{"index.html":42}'), { 'index.html': '<p>', 'base.css': 'b' }));
test('rascunho que não é objeto (texto do formato antigo)', () => {
  eq(lerRascunho(ex, '"<p>velho</p>"'), { 'index.html': '<p>', 'base.css': 'b' });
  eq(lerRascunho(ex, '["<h1>"]'), { 'index.html': '<p>', 'base.css': 'b' });
  eq(lerRascunho(ex, '<p>velho</p>'), { 'index.html': '<p>', 'base.css': 'b' });
});
test('somente leitura ignora rascunho', () => eq(lerRascunho(ex, '{"base.css":"mexido"}')['base.css'], 'b'));
test('gravar só os editáveis', () => eq(JSON.parse(gravarRascunho({ 'index.html': 'a', 'base.css': 'b' }, ex)), { 'index.html': 'a' }));
test('gravar e ler de volta', () => eq(lerRascunho(ex, gravarRascunho({ 'index.html': '<h2>', 'base.css': 'x' }, ex)), { 'index.html': '<h2>', 'base.css': 'b' }));
test('arquivo não tocado não entra no rascunho, e uma mudança no inicial chega ao aluno', () => {
  const dois: TelaEx = { ...ex, arquivos: [{ nome: 'index.html', starter: '<p>', solucao: '<p>ok</p>' }, { nome: 'estilo.css', starter: 'a {}', solucao: 'a {}' }] };
  const rascunho = gravarRascunho({ 'index.html': '<h1>Tarefas</h1>', 'estilo.css': 'a {}' }, dois);
  eq(JSON.parse(rascunho), { 'index.html': '<h1>Tarefas</h1>' });
  // o conteúdo muda o estilo.css inicial numa atualização: quem não mexeu nele recebe o novo
  const novo: TelaEx = { ...dois, arquivos: [dois.arquivos[0]!, { ...dois.arquivos[1]!, starter: 'a { color: red }' }] };
  eq(lerRascunho(novo, rascunho), { 'index.html': '<h1>Tarefas</h1>', 'estilo.css': 'a { color: red }' });
  // tudo de volta ao inicial: rascunho vazio
  eq(gravarRascunho({ 'index.html': '<p>', 'estilo.css': 'a {}' }, dois), '{}');
});

// runTela falso: cada teste passa se o HTML tem "ok"; "erro" no HTML escreve no console.error.
function ctxFalso(): VerifyCtx & { chamadas: ArquivoTela[][] } {
  const chamadas: ArquivoTela[][] = [];
  const nao = () => { throw new Error('não devia rodar no Node'); };
  return {
    chamadas,
    runChallenge: nao, runScript: nao, checkSyntax: nao, checkTypes: nao,
    async runTela({ arquivos }): Promise<ChallengeResult> {
      chamadas.push(arquivos);
      const html = arquivos.filter((a) => a.nome.endsWith('.html')).map((a) => a.codigo).join('');
      if (html.includes('fatal')) return { fatal: 'quebrou', logs: [] };
      const pass = html.includes('ok');
      return {
        results: [{ name: 'tem ok', pass, ...(pass ? {} : { error: 'esperado ok' }) }, { name: 'carrega', pass: true }],
        logs: [],
        ...(html.includes('erro') ? { stderr: 'TypeError: x' } : {}),
      };
    },
  };
}
const com = (arquivos: TelaEx['arquivos']): TelaEx => ({ ...ex, arquivos });

test('tudo certo: nenhum problema', async () => {
  const ctx = ctxFalso();
  eq(await verify(ex, ctx), []);
  eq(ctx.chamadas, [
    [{ nome: 'index.html', codigo: '<p>ok</p>' }, { nome: 'base.css', codigo: 'b' }],
    [{ nome: 'index.html', codigo: '<p>' }, { nome: 'base.css', codigo: 'b' }],
  ]);
});
test('solução que falha é problema', async () => {
  const p = await verify(com([{ nome: 'index.html', starter: '<p>', solucao: '<p>quase</p>' }]), ctxFalso());
  ok(p.some((m) => m.includes('solução') && m.includes('tem ok') && m.includes('esperado ok')), p.join('\n'));
});
test('solução que não roda é problema', async () => {
  const p = await verify(com([{ nome: 'index.html', starter: '<p>', solucao: '<p>fatal</p>' }]), ctxFalso());
  ok(p.some((m) => m.includes('solução') && m.includes('quebrou')), p.join('\n'));
});
test('solução com erro no console é problema', async () => {
  const p = await verify(com([{ nome: 'index.html', starter: '<p>', solucao: '<p>ok erro</p>' }]), ctxFalso());
  ok(p.some((m) => m.includes('TypeError: x')), p.join('\n'));
});
test('inicial que passa é problema', async () => {
  const p = await verify(com([{ nome: 'index.html', starter: '<p>ok</p>', solucao: '<p>ok</p>' }]), ctxFalso());
  ok(p.some((m) => m.includes('o código inicial já passa')), p.join('\n'));
});
test('dois .html é problema', async () => {
  const p = await verify(com([...ex.arquivos, { nome: 'outra.html', starter: '', solucao: '' }]), ctxFalso());
  ok(p.some((m) => m.includes('.html')), p.join('\n'));
});
test('arquivo sem extensão conhecida é problema', async () => {
  const p = await verify(com([...ex.arquivos, { nome: 'dados.json', starter: '{}', solucao: '{}' }]), ctxFalso());
  ok(p.some((m) => m.includes('dados.json')), p.join('\n'));
});
test('somente leitura diferente é problema', async () => {
  const p = await verify(com([ex.arquivos[0]!, { nome: 'base.css', starter: 'b', solucao: 'c', somenteLeitura: true }]), ctxFalso());
  ok(p.some((m) => m.includes('base.css') && m.includes('somente leitura')), p.join('\n'));
});
