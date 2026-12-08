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

// Um emHover que passa do limite do caso: o finally dele só roda depois, já no meio do caso seguinte. O harness desfaz
// a simulação no fim do caso, e o finally atrasado não desfaz a simulação do caso seguinte. O limite do primeiro caso
// cai de 4 s para 200 ms: o harness pede o timer dele ao setTimeout global, na hora.
test('emHover que passa do limite do caso: o caso seguinte começa sem hover, e o finally atrasado não mexe no hover dele', comNavegador, async () => {
  const pagina = '<style>button { background: rgb(0, 0, 255) } button:hover { background: rgb(255, 0, 0) }</style><button>Ok</button>';
  const r = await rodar([html(pagina)], `
    const setTimeoutOriginal = setTimeout;
    let encurtar = true;
    globalThis.setTimeout = (f, ms, ...args) => {
      if (ms === 4000 && encurtar) { encurtar = false; ms = 200; }
      return setTimeoutOriginal(f, ms, ...args);
    };
    const b = () => $('button');
    const fundo = () => css(b(), 'background-color');
    test('lento', () => emHover(b(), () => sleep(500)));
    test('outro emHover, vivo quando o finally do lento roda', () => emHover(b(), async () => { await sleep(600); eq(fundo(), 'rgb(255, 0, 0)'); }));
    test('semHover', () => semHover(() => eq(fundo(), 'rgb(0, 0, 255)')));
    test('css() sem nada', () => eq(fundo(), 'rgb(0, 0, 255)'));
    test('nenhuma marca', () => eq($$('[data-trilha-hover]').length, 0));
  `);
  eq(r.results?.[0]?.pass, false, JSON.stringify(r));
  ok(r.results?.[0]?.error?.includes('passou de 4 s'), JSON.stringify(r));
  eq(r.results?.slice(1).map((c) => [c.name, c.pass, c.error]), [
    ['outro emHover, vivo quando o finally do lento roda', true, undefined],
    ['semHover', true, undefined], ['css() sem nada', true, undefined], ['nenhuma marca', true, undefined],
  ]);
});

test('console.log vai para logs', comNavegador, async () => {
  const r = await rodar([html('<p>oi</p>'), { nome: 'app.js', codigo: "console.log('carregou', 1, { a: 2 });\nconsole.error('ops');" }], `
    test('loga', () => { console.info('no teste'); console.log($('p')); });
  `);
  eq(r.logs, ['carregou 1 {"a":2}', 'no teste', '<p>oi</p>']);
  eq(r.stderr, 'ops');
});

// Como o console do navegador (e os avisos do React, que vêm com %s): o texto recebe os argumentos seguintes.
test('console com %s, %d, %o e %c: os argumentos entram no texto', comNavegador, async () => {
  const r = await rodar([html('<p>oi</p>'), {
    nome: 'app.js',
    codigo: "console.log('%s tem %d anos e %i gatos', 'Ana', 30.7, '2', 'sobra');\nconsole.log('%o e %O', { a: 1 }, [2]);\nconsole.warn('%cestilo', 'color: red');\nconsole.error('Faltou %s.%s', 'a key', '');\nconsole.log('100% certo', 'x');\nconsole.log('%s', 'só um', '%s fica');",
  }], `test('nada', () => {});`);
  eq(r.logs, ['Ana tem 30 anos e 2 gatos sobra', '{"a":1} e [2]', 'estilo', '100% certo x', 'só um %s fica']);
  eq(r.stderr, 'Faltou a key.');
});

// O console do aluno nunca quebra por causa do formato da trilha: o Symbol no %d, o valueOf que lança, o objeto sem
// toString e que se referencia, o Proxy que lança em tudo. O código segue depois de cada linha. (O '%s' de um objeto
// sem toString lança no próprio console do Chromium, como num navegador sem a trilha: esse fica como está.)
test('console com valores que não viram texto nem número: uma linha sem erro, e o código segue', comNavegador, async () => {
  const r = await rodar([html('<p>oi</p>'), {
    nome: 'app.js',
    codigo: [
      "console.log('%d %i %f', Symbol('s'), Symbol('t'), Symbol('u'));",
      "console.log('%d', { valueOf() { throw new Error('v'); } });",
      'const o = Object.create(null);\no.o = o;',
      'console.log(o, o);',
      "const lanca = () => { throw new Error('p'); };",
      'console.log(new Proxy({}, { get: lanca, getPrototypeOf: lanca, ownKeys: lanca, has: lanca }));',
      "console.log('depois');",
    ].join('\n'),
  }], `test('nada', () => {});`);
  eq([r.logs, r.stderr], [['NaN NaN NaN', 'NaN', '[object Object] [object Object]', '[valor que não dá para mostrar]', 'depois'], undefined]);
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

// Dentro de um <script>, um texto "<!--<script>" põe o leitor de HTML no estado "double-escaped": sem escapar o
// <!--, o </script> seguinte não fecha nada e o resto da página (testes e corpo) vira parte do script.
// O escape também vale numa regex com /u (ali `\!` seria erro de sintaxe; `\x21` não) e depois de uma barra.
test('"<!--<script>" no JS do aluno e nos testes não engole a página', comNavegador, async () => {
  const r = await rodar([
    html('<h1>Oi</h1>'),
    { nome: 'app.js', codigo: "const s = '<!--<script>';\nconsole.log(s.length);\nconsole.log(/<!--/u.test(s), /^<!--/v.test(s), '\\<!--' === '<!--', `<!--`.length);" },
  ], `
    test('tem h1', () => ok($('h1'), 'sumiu o h1'));
    test('o texto chega inteiro', () => eq('<!--<script>'.length, 12));
    test('regex com /u nos testes', () => ok(/<!--/u.test('a<!--b')));
  `);
  eq([r.fatal, r.stderr, r.logs], [undefined, undefined, ['12', 'true true true 4']], JSON.stringify(r));
  eq(r.results?.map((c) => c.pass), [true, true, true], JSON.stringify(r));
});

// ── largura(px) ──
const LISTA: ArquivoTela[] = [
  html('<ul class="lista"><li>Lavar</li><li>Secar</li></ul>'),
  { nome: 'estilo.css', codigo: '.lista { display: block }\n@media (min-width: 700px) { .lista { display: grid } }' },
];
const passaram = (r: { fatal?: string; results?: { pass: boolean }[] }) => !r.fatal && !!r.results?.length && r.results.every((c) => c.pass);

test('largura muda a media query', comNavegador, async () => {
  const r = await rodar(LISTA, `
    test('390 e depois 1024', async () => {
      await largura(390);
      eq(css($('.lista'), 'display'), 'block', 'a 390');
      eq(innerWidth, 390);
      await largura(1024);
      eq(css($('.lista'), 'display'), 'grid', 'a 1024');
      eq(innerWidth, 1024);
    });
    test('a largura vale para o caso seguinte', async () => {
      await largura(500);
    });
    test('continua 500', () => { eq(innerWidth, 500); eq(innerHeight, 600); });
  `);
  ok(passaram(r), JSON.stringify(r));
});

test('largura igual à atual resolve logo', comNavegador, async () => {
  const r = await rodar(LISTA, `
    test('1024 de novo', async () => {
      const t0 = performance.now();
      await largura(1024);
      const ms = Math.round(performance.now() - t0);
      ok(ms < 200, 'levou ' + ms + ' ms');
    });
  `);
  ok(passaram(r), JSON.stringify(r));
});

test('largura inválida lança erro em português e não muda nada', comNavegador, async () => {
  const r = await rodar(LISTA, `
    test('throws', () => throws(() => largura(5000)));
    test('mensagens', async () => {
      for (const v of [5000, 0, 239, 1921, 390.5, '390', NaN, undefined, null]) {
        let msg = 'não lançou';
        try { await largura(v); } catch (err) { msg = err.message; }
        ok(msg.includes('240 a 1920'), String(v) + ': ' + msg);
      }
    });
    test('recebeu o valor', async () => {
      let msg = '';
      try { await largura('390'); } catch (err) { msg = err.message; }
      eq(msg, 'largura(px) aceita de 240 a 1920 px; recebeu "390"');
    });
    test('a página ficou em 1024', async () => { await sleep(100); eq(innerWidth, 1024); });
  `);
  ok(passaram(r), JSON.stringify(r));
});

test('duas chamadas seguidas terminam na última largura', comNavegador, async () => {
  const r = await rodar(LISTA, `
    test('500 e depois 800', async () => {
      await largura(500);
      await largura(800);
      eq(innerWidth, 800);
    });
  `);
  ok(passaram(r), JSON.stringify(r));
});

// Uma chamada mais nova resolve a que ainda esperava: nada de recusa 2 s depois (sem await, seria uma "Promise
// rejeitada sem tratamento" no stderr).
test('a chamada mais nova de largura() resolve a anterior', comNavegador, async () => {
  const r = await rodar(LISTA, `
    test('300, 500 e 800 sem esperar', async () => {
      let terminaram = 0;
      largura(300).then(() => terminaram++);
      largura(500).then(() => terminaram++);
      await largura(800);
      eq(innerWidth, 800);
      eq(terminaram, 2, 'as chamadas substituídas');
      await sleep(2500);
      eq(innerWidth, 800);
    });
    test('sem then nenhum', async () => {
      largura(300);
      largura(500);
      await largura(700);
      await sleep(2500);
      eq(innerWidth, 700);
    });
  `);
  ok(passaram(r), JSON.stringify(r));
  eq(r.stderr, undefined);
});

// Numa aba em segundo plano o resize pode não vir: no limite de 2 s, se a largura já é a pedida, vale.
test('largura() sem o evento resize resolve no limite se a largura mudou', comNavegador, async () => {
  const r = await rodar(LISTA, `
    test('resize engolido', async () => {
      // na janela, o ouvinte de captura roda antes do ouvinte do harness
      addEventListener('resize', (e) => e.stopImmediatePropagation(), { capture: true });
      const t0 = performance.now();
      await largura(500);
      eq(innerWidth, 500);
      ok(performance.now() - t0 >= 1900, 'resolveu antes do limite: o resize passou?');
    });
  `);
  ok(passaram(r), JSON.stringify(r));
});

// ── Navegação pelo JS do aluno ──
test('form.submit() pelo JS aparece em envios() e não navega', comNavegador, async () => {
  const form = '<form action="/enviar"><label for="t">Título</label><input id="t" name="titulo"><button type="button" id="salvar">Salvar</button></form>';
  const r = await rodar([html(form), { nome: 'app.js', codigo: "document.querySelector('#salvar').addEventListener('click', () => document.querySelector('form').submit());" }], `
    test('envia pelo JS', async () => {
      await userEvent.type(screen.getByLabelText('Título'), 'Lavar');
      await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));
      eq(envios(), [{ titulo: 'Lavar' }]);
      await sleep(300);
    });
    test('a página continua a mesma', () => eq($('#t').value, 'Lavar'));
  `);
  ok(passaram(r), JSON.stringify(r));
  ok(r.logs.includes('Formulário enviado: {"titulo":"Lavar"}'), r.logs.join('\n'));
});

// Como num navegador de verdade: o submit que o código da página cancelou com preventDefault() não é envio. No
// padrão "valida e chama submit()", a entrada válida dá 1 envio e a inválida, 0.
test('submit cancelado pelo aluno não conta em envios()', comNavegador, async () => {
  const r = await rodar([
    html(`
      <form id="valida"><label for="t">Título</label><input id="t" name="titulo"><button>Salvar</button></form>
      <form id="cancela"><label for="n">Nota</label><input id="n" name="nota"><button>Anotar</button></form>
    `),
    {
      nome: 'app.js',
      codigo: `const valida = document.querySelector('#valida');
valida.addEventListener('submit', (e) => {
  e.preventDefault();
  if (valida.titulo.value.trim() === '') return;
  valida.submit();
});
document.querySelector('#cancela').addEventListener('submit', (e) => e.preventDefault());`,
    },
  ], `
    test('inválido: 0 envios', async () => {
      await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));
      eq(envios(), []);
    });
    test('válido: 1 envio', async () => {
      await userEvent.type(screen.getByLabelText('Título'), 'Lavar');
      await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));
      eq(envios(), [{ titulo: 'Lavar' }]);
    });
    test('só preventDefault: 0 envios', async () => {
      await userEvent.type(screen.getByLabelText('Nota'), 'oi');
      await userEvent.click(screen.getByRole('button', { name: 'Anotar' }));
      eq(envios(), [{ titulo: 'Lavar' }]);
    });
  `);
  ok(passaram(r), JSON.stringify(r));
});

// O harness escuta o submit na fase de captura e decide no fim do despacho: um stopPropagation() (ou
// stopImmediatePropagation()) do código da página não esconde o envio, que o navegador faria do mesmo jeito; o
// preventDefault() continua valendo. A decisão sai antes de o requestSubmit() voltar.
test('stopPropagation() do aluno não esconde o envio', comNavegador, async () => {
  const r = await rodar([
    html(`
      <form id="para"><label for="t">Título</label><input id="t" name="titulo"><button>Salvar</button></form>
      <form id="imediato"><label for="n">Nota</label><input id="n" name="nota"><button>Anotar</button></form>
      <form id="cancela"><label for="c">Cor</label><input id="c" name="cor"><button>Pintar</button></form>
    `),
    {
      nome: 'app.js',
      codigo: `document.querySelector('#para').addEventListener('submit', (e) => e.stopPropagation());
document.querySelector('#imediato').addEventListener('submit', (e) => e.stopImmediatePropagation());
document.querySelector('#cancela').addEventListener('submit', (e) => { e.stopPropagation(); e.preventDefault(); });
document.addEventListener('submit', () => console.log('chegou ao document'));`,
    },
  ], `
    test('stopPropagation: 1 envio', async () => {
      await userEvent.type(screen.getByLabelText('Título'), 'Lavar');
      await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));
      eq(envios(), [{ titulo: 'Lavar' }]);
    });
    test('requestSubmit com stopPropagation: já conta quando volta', () => {
      $('#para').requestSubmit();
      eq(envios().length, 2);
    });
    test('stopImmediatePropagation: também conta', async () => {
      await userEvent.type(screen.getByLabelText('Nota'), 'oi');
      await userEvent.click(screen.getByRole('button', { name: 'Anotar' }));
      eq(envios()[2], { nota: 'oi' });
    });
    test('stopPropagation e preventDefault: não conta', async () => {
      await userEvent.type(screen.getByLabelText('Cor'), 'azul');
      await userEvent.click(screen.getByRole('button', { name: 'Pintar' }));
      eq(envios().length, 3);
    });
    test('a página continua a mesma', () => eq($('#t').value, 'Lavar'));
  `);
  ok(passaram(r), JSON.stringify(r));
  eq(r.logs.filter((l) => l === 'chegou ao document'), []);
});

// Num formulário de um campo só, sem botão, o Enter do userEvent dispara um submit sintético (isTrusted false), como
// o envio implícito do navegador: conta como envio.
test('Enter num formulário de um campo só conta como envio', comNavegador, async () => {
  const r = await rodar([html('<form><label for="b">Busca</label><input id="b" name="q"></form>')], `
    test('enter envia', async () => {
      await userEvent.type(screen.getByLabelText('Busca'), 'gatos{Enter}');
      eq(envios(), [{ q: 'gatos' }]);
    });
  `);
  ok(passaram(r), JSON.stringify(r));
});

// O userEvent guarda o texto que digitou e o esquece só pelo setter de value; o reset do formulário não passa por ele.
// Sem o ouvinte de reset do harness, o segundo type somava o texto ao anterior ("RegarLigar").
const FORM_RESET = `<form id="nova">
  <label for="t">Nova tarefa</label><input id="t" name="titulo">
  <label for="u">Urgente</label><input id="u" type="checkbox" name="urgente">
  <label for="n">Notas</label><textarea id="n" name="notas"></textarea>
  <button>Adicionar</button><button type="reset">Limpar</button>
</form>
<ul id="lista"></ul>
<form id="fixo"><label for="f">Fixo</label><input id="f"><button type="reset">Desfazer</button></form>`;
const FORM_RESET_JS = `const nova = document.querySelector('#nova');
nova.addEventListener('submit', (e) => {
  e.preventDefault();
  const li = document.createElement('li');
  li.textContent = new FormData(nova).get('titulo');
  document.querySelector('#lista').append(li);
  nova.reset();
});
document.querySelector('#fixo').addEventListener('reset', (e) => e.preventDefault());`;
test('depois de um reset do formulário, o userEvent.type escreve no campo limpo; um reset cancelado não mexe no texto', comNavegador, async () => {
  const r = await rodar([html(FORM_RESET), { nome: 'app.js', codigo: FORM_RESET_JS }], `
    test('form.reset() no envio', async () => {
      const c = screen.getByLabelText('Nova tarefa');
      await userEvent.type(c, 'Regar{Enter}');
      eq(c.value, '');
      await userEvent.type(c, 'Ligar{Enter}');
      eq($$('#lista li').map((li) => li.textContent), ['Regar', 'Ligar']);
    });
    test('<button type="reset">: campo e textarea; a caixa de marcar fica sem atributo value', async () => {
      const [c, n, u] = ['Nova tarefa', 'Notas', 'Urgente'].map((r) => screen.getByLabelText(r));
      await userEvent.type(c, 'abc');
      await userEvent.type(n, 'linha');
      await userEvent.click(u);
      await userEvent.click(screen.getByRole('button', { name: 'Limpar' }));
      eq([c.value, n.value, u.checked], ['', '', false]);
      await userEvent.type(c, 'x');
      await userEvent.type(n, 'y');
      eq([c.value, n.value, u.hasAttribute('value')], ['x', 'y', false]);
    });
    test('reset cancelado', async () => {
      const f = screen.getByLabelText('Fixo');
      await userEvent.type(f, 'abc');
      await userEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
      eq(f.value, 'abc');
      await userEvent.type(f, 'd');
      eq(f.value, 'abcd');
    });
  `);
  eq([r.fatal, r.stderr], [undefined, undefined], JSON.stringify(r));
  eq(r.results, [
    { name: 'form.reset() no envio', pass: true },
    { name: '<button type="reset">: campo e textarea; a caixa de marcar fica sem atributo value', pass: true },
    { name: 'reset cancelado', pass: true },
  ]);
});

// A origem do verificador (http://trilha.localhost) é contexto seguro, como a do app (127.0.0.1): as APIs que pedem um,
// como crypto.randomUUID, existem nos dois. O iframe continua isolado, de origem opaca.
test('a tela do verificador é contexto seguro, como a do app: crypto.randomUUID existe', comNavegador, async () => {
  const r = await rodar([html('<p>oi</p>')], `
    test('isSecureContext', () => eq(isSecureContext, true));
    test('crypto.randomUUID', () => ok(/^[0-9a-f-]{36}$/.test(crypto.randomUUID())));
    test('origem opaca', () => eq(origin, 'null'));
  `);
  eq(r.results?.map((c) => c.pass), [true, true, true], JSON.stringify(r));
});

test('form method="dialog" fecha o dialog', comNavegador, async () => {
  const r = await rodar([html(`
    <dialog open id="apagar"><p>Apagar?</p><form method="dialog"><button value="sim">Sim</button></form></dialog>
    <dialog open id="editar"><form><input name="nome" aria-label="Nome"><button formmethod="dialog" value="fechar">Fechar</button></form></dialog>
    <dialog open id="pelojs"><form method="dialog"></form></dialog>
  `)], `
    test('method="dialog"', async () => {
      await userEvent.click(screen.getByRole('button', { name: 'Sim' }));
      ok(!$('#apagar').open, 'o dialog continuou aberto');
      eq($('#apagar').returnValue, 'sim');
    });
    test('formmethod="dialog"', async () => {
      await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));
      ok(!$('#editar').open, 'o dialog continuou aberto');
      eq($('#editar').returnValue, 'fechar');
    });
    test('form.submit() num form method="dialog"', () => {
      $('#pelojs form').submit();
      ok(!$('#pelojs').open, 'o dialog continuou aberto');
    });
    test('fechar um dialog não é envio', () => eq(envios(), []));
  `);
  ok(passaram(r), JSON.stringify(r));
});

test("location.href = '/x' e location.assign não derrubam os testes", comNavegador, async () => {
  const r = await rodar([html('<p>oi</p>'), { nome: 'app.js', codigo: "document.querySelector('p').addEventListener('click', () => { location.href = '/x'; });" }], `
    test('o JS do aluno muda o endereço', async () => { await userEvent.click($('p')); await sleep(300); });
    test('assign', async () => { location.assign('/y'); await sleep(300); });
    test('a página continua a mesma', () => eq($('p').textContent, 'oi'));
  `);
  ok(passaram(r), JSON.stringify(r));
  eq(r.results?.length, 3);
  ok(r.logs.some((l) => l.includes('navegação')), r.logs.join('\n'));
});

// Durante o carregamento: um <meta http-equiv="refresh"> e uma navegação no DOMContentLoaded ficam paradas e os
// testes rodam (o harness dispara o load que o stop() cancelou). No topo do JS do aluno, o stop() também descarta os
// módulos que ainda não rodaram, inclusive o dos testes: sai na hora um fatal que explica, não o tempo esgotado.
test('navegação enquanto a página carrega', comNavegador, async () => {
  const CONTINUA = "test('a página continua a mesma', async () => { await sleep(500); eq($('p').textContent, 'oi'); });";
  const meta = await rodar([html('<p>oi</p><meta http-equiv="refresh" content="0; url=/m">')], CONTINUA);
  ok(passaram(meta) && meta.logs.some((l) => l.includes('navegação')), JSON.stringify(meta));
  const noDcl = await rodar([
    html('<p>oi</p>'),
    { nome: 'app.js', codigo: "document.addEventListener('DOMContentLoaded', () => { location.href = '/x'; });\naddEventListener('load', () => console.log('load do aluno'));" },
  ], CONTINUA);
  ok(passaram(noDcl), JSON.stringify(noDcl));
  ok(noDcl.logs.some((l) => l.includes('navegação')) && noDcl.logs.includes('load do aluno'), JSON.stringify(noDcl));
  const t0 = performance.now();
  const noTopo = await rodar([html('<p>oi</p>'), { nome: 'app.js', codigo: "location.href = '/x';" }], CONTINUA);
  ok(performance.now() - t0 < 4000, 'esperou o tempo esgotado');
  ok(/enquanto a página carregava, e aqui a navegação fica desligada/.test(noTopo.fatal ?? ''), JSON.stringify(noTopo));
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
  else if (pathname.startsWith('/sandbox/')) res.writeHead(404).end();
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

  // O iframe como na View numa tela estreita: 1024 px encolhido por transform. A media query segue a largura do
  // próprio iframe (a do CSS, não a desenhada), e no fim ele volta à largura que tinha.
  test('rodarTela atende largura() e devolve a largura do iframe no fim', async () => {
    const r = await comPagina((page) => page.evaluate(async (lista) => {
      const { rodarTela } = (globalThis as unknown as { __host: typeof Host }).__host;
      document.body.innerHTML = '<iframe sandbox="allow-scripts allow-forms" style="width: 1024px; height: 600px; border: 0; transform: scale(0.5); transform-origin: 0 0"></iframe>';
      const iframe = document.querySelector('iframe')!;
      const vistas = new Set<string>();
      new MutationObserver(() => vistas.add(iframe.style.width)).observe(iframe, { attributes: true, attributeFilter: ['style'] });
      const res = await rodarTela(iframe, { arquivos: lista, tests: `
        test('390', async () => {
          await largura(390);
          eq([innerWidth, innerHeight], [390, 600]);
          eq(css($('.lista'), 'display'), 'block');
        });
        test('1440', async () => {
          await largura(1440);
          eq(innerWidth, 1440);
          eq(css($('.lista'), 'display'), 'grid');
        });
      ` });
      return { res, vistas: [...vistas], depois: iframe.style.width, altura: iframe.style.height };
    }, LISTA));
    ok(passaram(r.res), JSON.stringify(r.res));
    eq(r.vistas, ['390px', '1440px', '1024px']);
    eq([r.depois, r.altura], ['1024px', '600px']);
  });

  // Abaixo de 1100 px de janela a prévia fica embaixo do editor e pode estar toda fora da área visível ao rodar. Aí o
  // Chromium não entrega a largura nova ao iframe (de outra origem) nem roda o requestAnimationFrame dele: o host
  // traz o iframe à vista. Com um pixel à vista já funciona, e a página não rola. Como na trilha: a rolagem é num
  // .main com overflow-y: auto, e o palco (overflow: hidden) tem o iframe encolhido por transform.
  test('largura() com o iframe fora da área visível: o host traz o iframe à vista', async () => {
    const r = await comPagina((page) => page.evaluate(async (lista) => {
      const { rodarTela } = (globalThis as unknown as { __host: typeof Host }).__host;
      const rodarEm = async (topo: number) => {
        document.documentElement.style.height = '100%';
        document.body.style.cssText = 'height: 100%; margin: 0';
        document.body.innerHTML = `<div class="main" style="height: 100%; overflow-y: auto">
          <div class="palco" style="margin-top: ${topo}px; width: 512px; height: 300px; overflow: hidden">
            <iframe sandbox="allow-scripts allow-forms" style="display: block; width: 1024px; height: 600px; border: 0; transform: scale(0.5); transform-origin: 0 0"></iframe>
          </div>
          <div style="height: 3000px"></div>
        </div>`;
        const main = document.querySelector<HTMLElement>('.main')!;
        const palco = document.querySelector<HTMLElement>('.palco')!;
        const res = await rodarTela(document.querySelector('iframe')!, { arquivos: lista, tests: `
          test('390 e 1440', async () => {
            const t0 = performance.now();
            await largura(390);
            eq(css($('.lista'), 'display'), 'block');
            await largura(1440);
            eq(css($('.lista'), 'display'), 'grid');
            const ms = Math.round(performance.now() - t0);
            ok(ms < 1000, 'levou ' + ms + ' ms');
          });
        ` });
        const p = palco.getBoundingClientRect();
        return { res, rolou: main.scrollTop > 0, palcoAVista: p.top >= 0 && p.bottom <= innerHeight, palcoParado: palco.scrollTop + palco.scrollLeft === 0 };
      };
      return { fora: await rodarEm(5000), umPixel: await rodarEm(innerHeight - 1) };
    }, LISTA));
    ok(passaram(r.fora.res), JSON.stringify(r.fora.res));
    eq([r.fora.rolou, r.fora.palcoAVista, r.fora.palcoParado], [true, true, true]);
    ok(passaram(r.umPixel.res), JSON.stringify(r.umPixel.res));
    eq([r.umPixel.rolou, r.umPixel.palcoParado], [false, true]);
  });

  // O token está no DOM do iframe (data-token do harness): o JS da página pode postar o pedido direto, e o host confere.
  test('rodarTela ignora pedido de largura fora de 240–1920', async () => {
    const r = await comPagina((page) => page.evaluate(async () => {
      const { rodarTela } = (globalThis as unknown as { __host: typeof Host }).__host;
      document.body.innerHTML = '<iframe sandbox="allow-scripts allow-forms" style="width: 1024px; height: 600px; border: 0"></iframe>';
      const iframe = document.querySelector('iframe')!;
      const vistas = new Set<string>();
      new MutationObserver(() => vistas.add(iframe.style.width)).observe(iframe, { attributes: true, attributeFilter: ['style'] });
      const res = await rodarTela(iframe, { arquivos: [], tests: `
        test('pedidos inválidos', async () => {
          const token = document.querySelector('script[data-token]').dataset.token;
          for (const px of [5000, 100, 0, '390', 390.5, null]) parent.postMessage({ __trilha: token, tipo: 'largura', px }, '*');
          await sleep(300);
          eq(innerWidth, 1024);
        });
      ` });
      return { res, vistas: [...vistas] };
    }));
    ok(passaram(r.res), JSON.stringify(r.res));
    eq(r.vistas, []); // nem a devolução do fim mexe: o valor já é o de antes
  });

  test('rodarTela cancelado ou com tempo esgotado também devolve a largura', async () => {
    const r = await comPagina((page) => page.evaluate(async () => {
      const { rodarTela } = (globalThis as unknown as { __host: typeof Host }).__host;
      document.body.innerHTML = '<iframe id="a" sandbox="allow-scripts allow-forms" style="width: 1024px"></iframe><iframe id="b" sandbox="allow-scripts allow-forms" style="width: 768px"></iframe>';
      const [a, b] = [...document.querySelectorAll('iframe')];
      const ate = (iframe: HTMLIFrameElement, w: string) => new Promise((r, rej) => {
        const fim = Date.now() + 3000;
        const t = setInterval(() => {
          if (iframe.style.width !== w && Date.now() < fim) return;
          clearInterval(t);
          if (iframe.style.width === w) r(null);
          else rej(new Error(`${iframe.id} não chegou a ${w}`));
        }, 10);
      });
      // a: cancelado no meio do caso, depois de a largura mudar
      const ac = new AbortController();
      const cancelada = rodarTela(a!, { arquivos: [], tests: "test('muda e espera', async () => { await largura(390); await sleep(3000); })" }, { signal: ac.signal });
      // b: muda a largura e trava (o host desiste em 8 s)
      const travada = rodarTela(b!, { arquivos: [], tests: "test('muda e trava', async () => { await largura(500); for (;;) {} })" });
      await ate(a!, '390px');
      ac.abort();
      const resA = await cancelada;
      const larguraA = a!.style.width;
      await ate(b!, '500px');
      const resB = await travada;
      const larguraB = b!.style.width;
      b!.remove();
      return { resA, larguraA, fatalB: resB.fatal, larguraB };
    }));
    eq(r, { resA: { fatal: 'Execução cancelada.', logs: [] }, larguraA: '1024px', fatalB: 'Os testes passaram de 8 s. Tem um laço infinito ou uma espera que nunca termina?', larguraB: '768px' });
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

  // Na prévia de uma tela React, o React de /sandbox/vendor/ que não chega (404): uma linha em português no console.
  test('mostrarPrevia de uma tela React sem o React (404 no vendor): uma linha em português no console', async () => {
    const r = await comPagina((page) => page.evaluate(() => new Promise<unknown[]>((resolve) => {
      const { mostrarPrevia } = (globalThis as unknown as { __host: typeof Host }).__host;
      document.body.innerHTML = '<iframe sandbox="allow-scripts allow-forms"></iframe>';
      const logs: unknown[] = [];
      const fim = setTimeout(() => resolve(logs), 3000);
      const mapa = { react: '/sandbox/vendor/nao-existe.js' };
      mostrarPrevia(document.querySelector('iframe')!, [{ nome: 'index.html', codigo: '<div id="root"></div>' }, { nome: 'montagem.js', codigo: "import { createElement } from 'react';\nconsole.log(typeof createElement);" }], (l) => {
        logs.push(l);
        clearTimeout(fim);
        setTimeout(() => resolve(logs), 300); // e mais nada depois dela
      }, undefined, mapa);
    })));
    eq(r, [{ nivel: 'erro', texto: 'O React da trilha não carregou (o servidor local não entregou os arquivos dele): reinicie o servidor e atualize a página.' }]);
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
