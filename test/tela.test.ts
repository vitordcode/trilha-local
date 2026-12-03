// Roda documentos de tela de verdade num Chromium sem cabeça (o mesmo caminho do verificador)
// e o host.ts (o lado da página da trilha) num Chromium com isolamento de sites, como o Chrome de mesa.
import { test, describe, before, after } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { build } from 'rolldown';
import { chromium, type Browser, type Page } from 'playwright-core';
import { abrirNavegador } from '../scripts/tela-playwright.ts';
import { arquivoSandbox } from '../lib/tela/sandbox.js';
import { montarDocumento, type ArquivoTela } from '../src/tela/documento.ts';
import type * as Host from '../src/tela/host.ts';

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
  eq(r.fatal, 'Os testes não rodaram: confira se o HTML não deixou aberto um comentário <!--, <textarea>, <title> ou <style>, ou se há erro de sintaxe nos testes.');
  eq(r.results, undefined);
});

// O HTML do aluno fica sozinho no <body>, depois de todos os scripts: uma tag aberta não engole os testes.
const TEM_H1 = `test('tem h1', () => ok(screen.queryByRole('heading', { level: 1 }), 'falta o h1'));`;
test('HTML com um comentário <!-- aberto: os testes rodam mesmo assim', comNavegador, async () => {
  const r = await rodar([html('<!-- rascunho\n<h1>Tarefas</h1>')], TEM_H1);
  eq(r.fatal, undefined, JSON.stringify(r));
  eq(r.results, [{ name: 'tem h1', pass: false, error: 'falta o h1' }]);
});

test('HTML com <textarea>, <title> ou <style> aberto: os testes rodam mesmo assim', comNavegador, async () => {
  for (const resto of ['<label>Descrição <textarea name="d"></label>', '<title>oi', '<style>h1 { color: red }']) {
    const r = await rodar([html(`<h1>Tarefas</h1>\n${resto}`), { nome: 'app.js', codigo: "console.log('rodou')" }], TEM_H1);
    eq([r.fatal, r.results, r.logs], [undefined, [{ name: 'tem h1', pass: true }], ['rodou']], resto);
  }
});

test('o JS do aluno roda com o body e os elementos já na página', comNavegador, async () => {
  const r = await rodar([
    html('<h1>Oi</h1><ul id="lista"></ul>'),
    { nome: 'app.js', codigo: "console.log(String(document.body?.tagName));\ndocument.querySelector('h1').textContent = 'Tarefas';\ndocument.querySelector('#lista').innerHTML = '<li>Lavar</li>';" },
  ], `
    test('o script mexeu na página', () => {
      eq($('h1').textContent, 'Tarefas');
      eq($$('#lista li').length, 1);
    });
  `);
  eq([r.fatal, r.stderr, r.logs], [undefined, undefined, ['BODY']], JSON.stringify(r));
  eq(r.results, [{ name: 'o script mexeu na página', pass: true }]);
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

test('erro da Testing Library vem curto, sem o DOM da página', comNavegador, async () => {
  const r = await rodar([html(FORM)], `test('acha o campo', () => screen.getByLabelText('Nada'));`);
  const erro = r.results?.[0]?.error ?? '';
  eq(r.results?.[0]?.pass, false);
  ok(erro.includes('Nada'), erro);
  ok(!erro.includes('<body') && !erro.includes('Ignored nodes'), erro);
});

test('testes vazios: zero casos, sem fatal', comNavegador, async () => {
  const r = await rodar([html('<p>oi</p>')], '');
  eq(r.fatal, undefined);
  eq(r.results, []);
});

// ── host.ts numa página de verdade ──
// Chromium com --site-per-process, como o Chrome de mesa: o iframe sandbox roda noutro processo e um laço infinito
// lá não trava a página de fora. Um servidor HTTP de verdade em 127.0.0.1 (contexto seguro: crypto.randomUUID
// existe) serve /sandbox/* como o server.js: com --site-per-process a interceptação de rotas do Playwright deixa
// escapar pedidos do iframe.
const TRAVOU = 'A prévia travou: a página passou de 8 s sem terminar de carregar. Tem um laço infinito?';
const servidor = createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://127.0.0.1');
  const arquivo = pathname.startsWith('/sandbox/') ? await arquivoSandbox(pathname.slice('/sandbox/'.length)) : null;
  if (arquivo) res.writeHead(200, { 'content-type': arquivo.tipo }).end(arquivo.corpo);
  else res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end('<!doctype html><body></body>');
});
let navHost: Browser | undefined;
let ORIGEM = '';
let hostJs = '';

// Cada teste numa página de um contexto próprio: processos separados, um iframe travado não afeta os outros.
async function comPagina<T>(fn: (page: Page) => Promise<T>): Promise<T> {
  const context = await navHost!.newContext();
  try {
    const page = await context.newPage();
    await page.goto(`${ORIGEM}/`);
    await page.addScriptTag({ content: hostJs });
    return await fn(page);
  } finally {
    await context.close();
  }
}

describe('host.ts e o aviso de pronto', { ...comNavegador, concurrency: true }, () => {
  before(async () => {
    navHost = await chromium.launch({ args: ['--site-per-process'] });
    await new Promise<void>((r) => servidor.listen(0, '127.0.0.1', r));
    ORIGEM = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
    const saida = await build({ input: path.join(import.meta.dirname, '..', 'src', 'tela', 'host.ts'), platform: 'browser', write: false, logLevel: 'silent', output: { format: 'iife', name: '__host' } });
    hostJs = saida.output[0].code;
  });
  after(async () => {
    await navHost?.close();
    servidor.closeAllConnections();
    servidor.close();
  });

  test('o harness avisa pronto no load, na prévia e no teste', async () => {
    const previa = montarDocumento({ arquivos: [html('<p>oi</p>')], origem: ORIGEM, token: 'p' });
    const teste = montarDocumento({ arquivos: [html('<p>oi</p>')], origem: ORIGEM, token: 't', tests: '' });
    const tipos = await comPagina((page) => page.evaluate(async ({ previa, teste }) => {
      // tipos das mensagens do iframe até chegar `ate` (ou 3 s)
      const coletar = (doc: string, ate: string) => new Promise<string[]>((resolve) => {
        const iframe = document.createElement('iframe');
        iframe.setAttribute('sandbox', 'allow-scripts allow-forms');
        const vistos: string[] = [];
        const fim = setTimeout(() => resolve(vistos), 3000);
        addEventListener('message', (e) => {
          if (e.source !== iframe.contentWindow) return;
          vistos.push(`${e.data.__trilha}:${e.data.tipo}`);
          if (e.data.tipo === ate) { clearTimeout(fim); resolve(vistos); }
        });
        iframe.srcdoc = doc;
        document.body.append(iframe);
      });
      return { previa: await coletar(previa, 'pronto'), teste: await coletar(teste, 'resultado') };
    }, { previa, teste }));
    eq(tipos, { previa: ['p:pronto'], teste: ['t:pronto', 't:resultado'] });
  });

  test('rodarTela devolve o foco quando ele ficou no iframe', async () => {
    const r = await comPagina((page) => page.evaluate(async () => {
      const { rodarTela } = (globalThis as unknown as { __host: typeof Host }).__host;
      document.body.innerHTML = '<input id="fora"><iframe sandbox="allow-scripts allow-forms"></iframe>';
      const fora = document.querySelector<HTMLInputElement>('#fora')!;
      fora.focus();
      const res = await rodarTela(document.querySelector('iframe')!, { arquivos: [], tests: "test('t', () => ok(true))" });
      return { res, voltou: document.activeElement === fora };
    }));
    eq(r.res.results, [{ name: 't', pass: true }]);
    ok(r.voltou);
  });

  test('rodarTela não tira o foco de onde a pessoa clicou durante a execução', async () => {
    const ficou = await comPagina((page) => page.evaluate(async () => {
      const { rodarTela } = (globalThis as unknown as { __host: typeof Host }).__host;
      document.body.innerHTML = '<input id="fora"><textarea id="editor"></textarea><iframe sandbox="allow-scripts allow-forms"></iframe>';
      const iframe = document.querySelector('iframe')!;
      const editor = document.querySelector<HTMLTextAreaElement>('#editor')!;
      document.querySelector<HTMLInputElement>('#fora')!.focus();
      const pronto = new Promise((r) => addEventListener('message', (e) => { if (e.source === iframe.contentWindow && e.data.tipo === 'pronto') r(null); }));
      const corrida = rodarTela(iframe, { arquivos: [], tests: "test('demora', () => sleep(800))" });
      await pronto;
      await new Promise((r) => setTimeout(r, 100));
      editor.focus(); // a pessoa volta para o editor no meio da execução
      await corrida;
      return document.activeElement === editor;
    }));
    ok(ficou);
  });

  test('rodarTela cancelado: resolve na hora e depois não mexe em nada (nem no foco, nem com o tempo esgotado)', async () => {
    const r = await comPagina((page) => page.evaluate(async () => {
      const { rodarTela } = (globalThis as unknown as { __host: typeof Host }).__host;
      document.body.innerHTML = '<input id="fora"><iframe sandbox="allow-scripts allow-forms"></iframe>';
      const iframe = document.querySelector('iframe')!;
      document.querySelector<HTMLInputElement>('#fora')!.focus();
      let resultadoDoIframe = false;
      const pronto = new Promise((r) => addEventListener('message', (e) => {
        if (e.source !== iframe.contentWindow) return;
        if (e.data.tipo === 'pronto') r(null);
        if (e.data.tipo === 'resultado') resultadoDoIframe = true;
      }));
      const ac = new AbortController();
      const corrida = rodarTela(iframe, { arquivos: [], tests: "test('demora', () => sleep(500))" }, { signal: ac.signal });
      await pronto; // carregou: o caso de 500 ms começa agora
      await new Promise((r) => setTimeout(r, 50));
      const focoNoIframe = document.activeElement === iframe;
      ac.abort();
      const res = await corrida;
      await new Promise((r) => setTimeout(r, 8500)); // passa do resultado do iframe e do limite de 8 s
      return { res, focoNoIframe, resultadoDoIframe, focoDepois: document.activeElement === iframe };
    }));
    eq(r.res, { fatal: 'Execução cancelada.', logs: [] });
    ok(r.focoNoIframe, 'o foco devia estar no iframe durante a execução');
    ok(r.resultadoDoIframe, 'o iframe devia ter mandado o resultado depois do cancelamento');
    ok(r.focoDepois, 'o foco não devia ter saído do iframe');
  });

  test('mostrarPrevia avisa quando a prévia trava', async () => {
    const r = await comPagina((page) => page.evaluate(() => new Promise<{ logs: unknown[]; travou: boolean; ms: number }>((resolve) => {
      const { mostrarPrevia } = (globalThis as unknown as { __host: typeof Host }).__host;
      document.body.innerHTML = '<iframe sandbox="allow-scripts allow-forms"></iframe>';
      const iframe = document.querySelector('iframe')!;
      const logs: unknown[] = [];
      const t0 = performance.now();
      const fim = (travou: boolean) => { iframe.remove(); resolve({ logs, travou, ms: Math.round(performance.now() - t0) }); };
      setTimeout(() => fim(false), 12000);
      mostrarPrevia(iframe, [{ nome: 'app.js', codigo: 'while (true) {}' }], (l) => logs.push(l), () => fim(true));
    })));
    eq({ logs: r.logs, travou: r.travou }, { logs: [{ nivel: 'erro', texto: TRAVOU }], travou: true });
    ok(r.ms >= 8000, `avisou em ${r.ms} ms`);
  });

  test('mostrarPrevia sem aviso quando a página carrega', async () => {
    const r = await comPagina((page) => page.evaluate(async () => {
      const { mostrarPrevia } = (globalThis as unknown as { __host: typeof Host }).__host;
      document.body.innerHTML = '<iframe sandbox="allow-scripts allow-forms"></iframe>';
      const logs: unknown[] = [];
      let travou = false;
      mostrarPrevia(document.querySelector('iframe')!, [{ nome: 'app.js', codigo: "console.log('oi')" }], (l) => logs.push(l), () => { travou = true; });
      await new Promise((r) => setTimeout(r, 8500));
      return { logs, travou };
    }));
    eq(r, { logs: [{ nivel: 'log', texto: 'oi' }], travou: false });
  });

  test('mostrarPrevia desligada não avisa nada', async () => {
    const r = await comPagina((page) => page.evaluate(async () => {
      const { mostrarPrevia } = (globalThis as unknown as { __host: typeof Host }).__host;
      document.body.innerHTML = '<iframe sandbox="allow-scripts allow-forms"></iframe>';
      const iframe = document.querySelector('iframe')!;
      const logs: unknown[] = [];
      let travou = false;
      const desligar = mostrarPrevia(iframe, [{ nome: 'app.js', codigo: 'while (true) {}' }], (l) => logs.push(l), () => { travou = true; });
      desligar();
      await new Promise((r) => setTimeout(r, 8500));
      iframe.remove();
      return { logs, travou };
    }));
    eq(r, { logs: [], travou: false });
  });
});
