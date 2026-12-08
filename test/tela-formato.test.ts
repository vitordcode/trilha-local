// Formato tela: o rascunho por arquivo (JSON) e a verificação com um runTela falso.
import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import type { ChallengeResult } from '../lib/runner.d.ts';
import { gravarRascunho, lerRascunho } from '../src/formats/tela/rascunho.ts';
import type { TelaEx } from '../src/formats/tela/schema.ts';
import { verify } from '../src/formats/tela/verify.ts';
import type { VerifyCtx } from '../src/formats/types.ts';
import type { ArquivoTela } from '../src/tela/documento.ts';
import { IMPORT_MAP_TELA } from '../src/tela/montagem.ts';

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
    runChallenge: nao, runScript: nao, checkSyntax: nao, checkTypes: nao, buildTela: nao,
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

// Tela React: monta no servidor (buildTela) e roda o resultado com o import map. buildTela falso: "quebra" no App.jsx
// é erro de montagem; o JS montado leva o App.jsx, e o runTela falso passa quando ele tem "ok".
function ctxReact(): VerifyCtx & { pedidos: unknown[]; rodadas: { arquivos: ArquivoTela[]; importMap?: Record<string, string> }[] } {
  const pedidos: unknown[] = [];
  const rodadas: { arquivos: ArquivoTela[]; importMap?: Record<string, string> }[] = [];
  const nao = () => { throw new Error('não devia rodar no Node'); };
  return {
    pedidos, rodadas,
    runChallenge: nao, runScript: nao, checkSyntax: nao, checkTypes: nao,
    async buildTela(p) {
      pedidos.push(p);
      const app = p.arquivos.find((a) => a.nome === 'App.jsx')!.codigo;
      return app.includes('quebra') ? { js: '', css: '', erros: ['App.jsx:2:5 — erro de sintaxe (Unexpected token)'] } : { js: app, css: '', erros: [] };
    },
    async runTela({ arquivos, importMap }) {
      rodadas.push({ arquivos, importMap });
      const pass = arquivos.some((a) => a.nome.endsWith('.js') && a.codigo.includes('ok'));
      return { results: [{ name: 'tem ok', pass, ...(pass ? {} : { error: 'esperado ok' }) }], logs: [] };
    },
  };
}
const react = (app: { starter: string; solucao: string }, extra: Partial<TelaEx> = {}): TelaEx => ({
  id: 'r', type: 'tela', prompt: 'p', tests: 't', stack: 'react', ...extra,
  arquivos: [
    { nome: 'index.html', starter: '<div id="root"></div>', solucao: '<div id="root"></div>', somenteLeitura: true },
    { nome: 'main.jsx', starter: 'm', solucao: 'm', somenteLeitura: true },
    { nome: 'App.jsx', ...app },
  ],
});
test('tela React: monta a solução e o inicial e roda com o import map', async () => {
  const ctx = ctxReact();
  eq(await verify(react({ starter: 'App()', solucao: 'App() ok' }, { tailwind: true }), ctx), []);
  eq(ctx.pedidos.map((p) => (p as { entrada: string; tailwind?: boolean }).entrada + ' ' + (p as { tailwind?: boolean }).tailwind), ['main.jsx true', 'main.jsx true']);
  eq(ctx.rodadas.length, 2);
  ok(ctx.rodadas.every((r) => r.importMap === IMPORT_MAP_TELA), JSON.stringify(ctx.rodadas));
});
test('tela React: solução que não monta é problema, com o erro da montagem', async () => {
  const ctx = ctxReact();
  const p = await verify(react({ starter: 'App()', solucao: 'quebra' }), ctx);
  ok(p.some((m) => m.includes('a solução') && m.includes('o projeto não montou: App.jsx:2:5')), p.join('\n'));
});
test('tela React: código inicial que não monta vale como código que falha', async () => {
  eq(await verify(react({ starter: 'quebra', solucao: 'App() ok' }), ctxReact()), []);
});
// A falha da trilha (o tsc ou o Tailwind que passou do tempo) no código inicial não prova que ele falha: é problema.
test('tela React: código inicial que esbarra numa falha da trilha (infra) é problema, e não código que falha', async () => {
  const ctx = ctxReact();
  const infra = 'Tempo esgotado (10 s) na conferência de tipos: o tsc não terminou. Tente de novo.';
  const montarAntes = ctx.buildTela;
  ctx.buildTela = async (p) => (p.arquivos.some((a) => a.codigo === 'inicial') ? { js: '', css: '', erros: [], infra } : montarAntes(p));
  eq(await verify(react({ starter: 'inicial', solucao: 'App() ok' }), ctx), [`o código inicial não rodou, por uma falha da trilha (e não do código): ${infra}`]);
});
test('tela React aceita .jsx, .ts e .tsx; a de HTML, não', async () => {
  const comArquivo = (t: TelaEx) => ({ ...t, arquivos: [...t.arquivos, { nome: 'Item.tsx', starter: 'x', solucao: 'x' }] });
  eq(await verify(comArquivo(react({ starter: 'App()', solucao: 'App() ok' })), ctxReact()), []);
  const p = await verify(comArquivo(com(ex.arquivos.map((a) => ({ ...a, solucao: a.nome === 'index.html' ? '<p>ok</p>' : a.solucao })))), ctxFalso());
  ok(p.some((m) => m.includes('Item.tsx')), p.join('\n'));
});
test('tailwind numa tela de HTML é problema: a montagem é das telas React', async () => {
  const p = await verify({ ...com([{ nome: 'index.html', starter: '<p>', solucao: '<p>ok</p>' }]), tailwind: true }, ctxFalso());
  ok(p.some((m) => m.includes('tailwind') && m.includes("stack: 'react'")), p.join('\n'));
});
