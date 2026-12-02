// Roda documentos de tela de verdade num Chromium sem cabeça (o mesmo caminho do verificador).
import { test, after } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { abrirNavegador } from '../scripts/tela-playwright.ts';
import type { ArquivoTela } from '../src/tela/documento.ts';

const nav = await abrirNavegador();
const comNavegador = { skip: !nav && 'Chromium não instalado' };
after(() => nav?.fechar());

const html = (codigo: string): ArquivoTela => ({ nome: 'index.html', codigo });
const rodar = (arquivos: ArquivoTela[], tests: string) => nav!.runTela({ arquivos, tests });
const FORM = '<form><label for="t">Título</label><input id="t" name="titulo" required><button>Salvar</button></form>';

test('teste que passa e teste que falha', comNavegador, async () => {
  const r = await rodar([html('<h1>Oi</h1>')], `
    test('título', () => eq($('h1').textContent, 'Oi'));
    test('saudação', () => eq($('h1').textContent, 'Tchau'));
  `);
  eq(r.fatal, undefined);
  eq(r.results, [
    { name: 'título', pass: true },
    { name: 'saudação', pass: false, error: 'esperado Tchau, recebido Oi' },
  ]);
  ok(typeof r.ms === 'number');
});

test('erro de sintaxe no JS do aluno', comNavegador, async () => {
  const r = await rodar([html('<p>oi</p>'), { nome: 'app.js', codigo: 'const = 1;' }], `test('a página carrega', () => ok($('p')));`);
  ok(r.stderr?.includes('SyntaxError'), `stderr: ${r.stderr}`);
  eq(r.results, [{ name: 'a página carrega', pass: true }]);
});

test('erro de sintaxe nos testes vira fatal', comNavegador, async () => {
  const r = await rodar([html('<p>oi</p>')], `test('quebrado', () => {`);
  eq(r.fatal, 'Os testes não rodaram (erro de sintaxe nos testes?)');
  eq(r.results, undefined);
});

test('css() lê o estilo computado', comNavegador, async () => {
  const r = await rodar([html('<h1>Oi</h1>'), { nome: 'estilo.css', codigo: 'h1 { color: rgb(255, 0, 0) }' }], `
    test('cor', () => eq(css($('h1'), 'color'), 'rgb(255, 0, 0)'));
    test('tela de 1024 × 600', () => eq([innerWidth, innerHeight], [1024, 600]));
    test('rect arredonda', () => eq(rect($('h1')).width, Math.round($('h1').getBoundingClientRect().width)));
  `);
  eq(r.results?.map((c) => c.pass), [true, true, true], JSON.stringify(r));
});

test('screen e userEvent funcionam', comNavegador, async () => {
  const r = await rodar([html(FORM)], `
    test('digita no campo', async () => {
      const campo = screen.getByLabelText('Título');
      await userEvent.type(campo, 'Lavar');
      eq(campo.value, 'Lavar');
    });
  `);
  eq(r.results, [{ name: 'digita no campo', pass: true }], JSON.stringify(r));
});

test('envio de formulário não navega e aparece em envios()', comNavegador, async () => {
  const r = await rodar([html(FORM)], `
    test('envia', async () => {
      await userEvent.type(screen.getByLabelText('Título'), 'Lavar');
      $('form').requestSubmit();
      eq(envios(), [{ titulo: 'Lavar' }]);
    });
    test('a página continua a mesma', () => ok($('form')));
  `);
  eq(r.results?.map((c) => c.pass), [true, true], JSON.stringify(r));
  ok(r.logs.includes('Formulário enviado: {"titulo":"Lavar"}'), r.logs.join('\n'));
});

test('campo required impede o envio', comNavegador, async () => {
  const r = await rodar([html(FORM)], `
    test('vazio não envia', () => {
      $('form').requestSubmit();
      eq(envios().length, 0);
    });
  `);
  eq(r.results, [{ name: 'vazio não envia', pass: true }], JSON.stringify(r));
});

test('clique em link não navega', comNavegador, async () => {
  const r = await rodar([html('<a href="/outra">Outra</a><a href="#topo">Topo</a>')], `
    test('clica', async () => { await userEvent.click(screen.getByRole('link', { name: 'Outra' })); });
    test('a página continua a mesma', () => ok($('a')));
  `);
  eq(r.results?.map((c) => c.pass), [true, true], JSON.stringify(r));
  eq(r.logs, ['Link para /outra (a navegação fica desligada aqui)']);
});

test('caso que nunca resolve falha em 4 s', comNavegador, async () => {
  const r = await rodar([html('<p>oi</p>')], `
    test('trava', () => new Promise(() => {}));
    test('segue', () => ok(true));
  `);
  eq(r.results?.[0]?.pass, false);
  ok(r.results?.[0]?.error?.includes('passou de 4 s'), JSON.stringify(r));
  eq(r.results?.[1], { name: 'segue', pass: true });
});

test('console.log vai para logs', comNavegador, async () => {
  const r = await rodar([html('<p>oi</p>'), { nome: 'app.js', codigo: "console.log('carregou', 1, { a: 2 });\nconsole.error('ops');" }], `
    test('loga', () => { console.info('no teste'); console.log($('p')); });
  `);
  eq(r.logs, ['carregou 1 {"a":2}', 'no teste', '<p>oi</p>']);
  eq(r.stderr, 'ops');
});

test('testes vazios: zero casos, sem fatal', comNavegador, async () => {
  const r = await rodar([html('<p>oi</p>')], '');
  eq(r.fatal, undefined);
  eq(r.results, []);
});
