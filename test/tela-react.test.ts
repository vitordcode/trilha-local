// Telas React de verdade: montagem no servidor (construirTela) e o documento com o import map num Chromium sem cabeça,
// pelo mesmo caminho do verificador. Sem o Chromium, os testes de navegador são pulados, como em tela.test.ts.
import { test, after } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { construirTela } from '../lib/tela/build.js';
import { abrirNavegador } from '../scripts/tela-playwright.ts';
import { verify as verificarExemplo } from '../src/formats/exemplo/verify.ts';
import type { ExemploEx } from '../src/formats/exemplo/schema.ts';
import type { TelaEx } from '../src/formats/tela/schema.ts';
import { verify as verificarTela } from '../src/formats/tela/verify.ts';
import type { VerifyCtx } from '../src/formats/types.ts';
import type { ArquivoTela } from '../src/tela/documento.ts';
import { IMPORT_MAP_TELA, montar } from '../src/tela/montagem.ts';

const nav = await abrirNavegador();
const comNavegador = { skip: !nav && 'Chromium não instalado' };
after(() => nav?.fechar());

const nao = () => { throw new Error('não devia rodar aqui'); };
const ctx: VerifyCtx = {
  runChallenge: nao, runScript: nao, checkSyntax: nao, checkTypes: nao,
  buildTela: construirTela,
  runTela: (i) => (nav ? nav.runTela(i) : nao()),
};

// O main.jsx do template do Vite, sem tirar nem pôr.
const MAIN = `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
`;
const ROOT = '<div id="root"></div>';
const CSS = 'body { font-family: sans-serif; }';
const projeto = (app: string, css = CSS): ArquivoTela[] => [
  { nome: 'index.html', codigo: ROOT },
  { nome: 'main.jsx', codigo: MAIN },
  { nome: 'App.jsx', codigo: app },
  { nome: 'index.css', codigo: css },
];
async function rodar(arquivos: ArquivoTela[], tests: string, opcoes: { tailwind?: boolean } = {}) {
  const m = await montar(arquivos, opcoes, construirTela);
  if ('falha' in m) throw new Error(`não montou: ${m.falha.fatal}\n${m.falha.stderr ?? ''}`);
  return nav!.runTela({ arquivos: m.arquivos, fontes: arquivos, tests, importMap: IMPORT_MAP_TELA });
}
const passaram = (r: { fatal?: string; results?: { pass: boolean }[] }) => !r.fatal && !!r.results?.length && r.results.every((c) => c.pass);

const CONTADOR = `import { useState } from 'react';

export default function App() {
  const [contador, setContador] = useState(0);
  return (
    <main>
      <h1>Contador</h1>
      <p>{contador}</p>
      <button onClick={() => setContador(contador + 1)}>Somar</button>
    </main>
  );
}
`;
// O código inicial: o número muda numa variável comum, e a tela não renderiza de novo.
const CONTADOR_INICIAL = `export default function App() {
  let contador = 0;
  return (
    <main>
      <h1>Contador</h1>
      <p>{contador}</p>
      <button onClick={() => { contador = contador + 1; }}>Somar</button>
    </main>
  );
}
`;
const CONTADOR_TESTES = `
test('começa em 0', () => { ok(screen.getByText('0')); });
test('um clique mostra 1', async () => {
  const botao = screen.getByRole('button', { name: 'Somar' });
  await userEvent.click(botao);
  ok(screen.getByText('1'));
});
test('mais dois cliques mostram 3', async () => {
  const botao = screen.getByRole('button', { name: 'Somar' });
  await userEvent.click(botao);
  await userEvent.click(botao);
  ok(screen.getByText('3'));
});
`;
const telaContador: TelaEx = {
  id: 'r', type: 'tela', prompt: 'p', stack: 'react', tests: CONTADOR_TESTES,
  arquivos: [
    { nome: 'index.html', starter: ROOT, solucao: ROOT, somenteLeitura: true },
    { nome: 'main.jsx', starter: MAIN, solucao: MAIN, somenteLeitura: true },
    { nome: 'App.jsx', starter: CONTADOR_INICIAL, solucao: CONTADOR },
    { nome: 'index.css', starter: CSS, solucao: CSS },
  ],
};

test('contador com useState: a solução passa e o código inicial falha (verificador)', comNavegador, async () => {
  eq(await verificarTela(telaContador, ctx), []);
  const inicial = await rodar(projeto(CONTADOR_INICIAL), CONTADOR_TESTES);
  eq(inicial.results?.map((t) => t.pass), [true, false, false], JSON.stringify(inicial));
});

// Review Focus 3: depois do await userEvent.click, o getByText já vê o estado novo, sem aviso de act. A prova de 50
// seguidas está no relatório da Tarefa 2; aqui ficam 5, para o npm test seguir rápido.
test('Review Focus 3: clique e getByText veem o valor novo, 5 vezes seguidas, sem aviso no console', comNavegador, async () => {
  for (let i = 0; i < 5; i++) {
    const r = await rodar(projeto(CONTADOR), CONTADOR_TESTES);
    eq([r.fatal, r.stderr, passaram(r)], [undefined, undefined, true], JSON.stringify(r));
  }
});

// A primeira renderização acontece dentro do act: os efeitos do mount (e o que eles mudam) já valem no primeiro teste.
// Um timer que muda o estado fora do act segue o caminho normal, sem aviso.
test('efeitos do mount já aplicados no primeiro teste; timer fora do act sem aviso', comNavegador, async () => {
  const r = await rodar(projeto(`import { useEffect, useState } from 'react';

export default function App() {
  const [estado, setEstado] = useState('carregando');
  const [tiques, setTiques] = useState(0);
  useEffect(() => { setEstado('pronto'); }, []);
  useEffect(() => {
    const id = setInterval(() => setTiques((t) => t + 1), 20);
    return () => clearInterval(id);
  }, []);
  return <><p>{estado}</p><p>{tiques > 2 ? 'andou' : 'parado'}</p></>;
}
`), `
test('pronto já no começo', () => ok(screen.getByText('pronto')));
test('o timer anda', async () => { await esperar(() => ok(screen.getByText('andou'))); await sleep(60); });
`);
  eq([r.fatal, r.stderr, passaram(r)], [undefined, undefined, true], JSON.stringify(r));
});

// Review Focus 4: o aviso do React vai para "Erros" (stderr), formatado, e os testes rodam assim mesmo.
test('Review Focus 4: lista sem key põe o aviso do React no stderr, e os testes rodam', comNavegador, async () => {
  const r = await rodar(projeto(`export default function App() {
  const itens = ['Lavar', 'Secar'];
  return <ul>{itens.map((t) => <li>{t}</li>)}</ul>;
}
`), `test('dois itens', () => eq($$('li').length, 2));`);
  eq([r.fatal, r.results], [undefined, [{ name: 'dois itens', pass: true }]], JSON.stringify(r));
  ok(r.stderr?.includes('Each child in a list should have a unique "key" prop.'), r.stderr);
  ok(r.stderr?.includes('Check the render method of `App`.') && !r.stderr.includes('%s'), r.stderr);
});

// errosDoConsole(): os testes leem as linhas de "Erros" até agora. Os avisos do React (class, for, lista sem key) saem
// na primeira renderização, no StrictMode do main.jsx, que acontece dentro do act antes de os testes começarem.
const COM_AVISOS = `export default function App() {
  const itens = ['Lavar', 'Secar'];
  return (
    <main>
      <label for="campo" class="rotulo">Campo</label>
      <input id="campo" />
      <ul>{itens.map((t) => <li>{t}</li>)}</ul>
    </main>
  );
}
`;
test('errosDoConsole(): os avisos do React (class, for e key) da primeira renderização já estão lá', comNavegador, async () => {
  const r = await rodar(projeto(COM_AVISOS), `
const linhas = () => JSON.stringify(errosDoConsole());
test('class', () => ok(errosDoConsole().some((l) => l.includes('Invalid DOM property \`class\`. Did you mean \`className\`?')), linhas()));
test('for', () => ok(errosDoConsole().some((l) => l.includes('Invalid DOM property \`for\`. Did you mean \`htmlFor\`?')), linhas()));
test('key', () => ok(errosDoConsole().some((l) => l.includes('Each child in a list should have a unique "key" prop.')), linhas()));
test('é uma cópia', () => { errosDoConsole().length = 0; eq(errosDoConsole().length, 3, linhas()); });
`);
  ok(passaram(r), JSON.stringify(r));
});

test('errosDoConsole(): numa página sem aviso, a lista vem vazia', comNavegador, async () => {
  const r = await rodar(projeto(CONTADOR), `test('limpa', () => eq(errosDoConsole(), []));`);
  eq([r.fatal, r.stderr, passaram(r)], [undefined, undefined, true], JSON.stringify(r));
});

// fonte(nome): o arquivo do aluno sem os comentários, para os requisitos de estrutura que nenhum comportamento prova.
const COMENTADO = `// cabeçalho do arquivo
import './index.css';
/* um bloco
   de várias linhas */
export default function App() {
  const site = 'https://react.dev'; // o // da URL fica
  return <main>{/* nota do JSX */}<p>{site}</p></main>;
}
`;
test('fonte(): o arquivo do aluno sem comentários (o // de um texto fica); nome desconhecido lança um erro claro', comNavegador, async () => {
  const r = await rodar(projeto(COMENTADO, '/* tema */ body { color: red; }'), `
test('App.jsx sem comentários', () => {
  const f = fonte('App.jsx');
  for (const c of ['cabeçalho do arquivo', 'de várias linhas', 'nota do JSX', 'o // da URL fica']) ok(!f.includes(c), c + ' ficou: ' + f);
  ok(f.includes("const site = 'https://react.dev';"), f);
  ok(f.includes('<main>{ }<p>{site}</p></main>'), f);
});
test('o css e o html também', () => {
  eq(fonte('index.css').trim(), 'body { color: red; }');
  eq(fonte('index.html'), '<div id="root"></div>');
});
test('nome desconhecido', () => {
  let msg = '';
  try { fonte('Nada.jsx'); } catch (e) { msg = e.message; }
  ok(msg.includes('Nada.jsx') && msg.includes('App.jsx'), msg);
});
test('o bloco com os arquivos sai da página', () => ok(!document.getElementById('trilha-fontes')));
`);
  ok(passaram(r), JSON.stringify(r));
});

// O fonte() lê o arquivo como JavaScript. No texto do JSX, o // de uma URL (depois de :) e o apóstrofo colado numa
// letra (d'água) não abrem comentário nem texto entre aspas: o resto da linha continua lá, e o comentário sai.
test('fonte(): no texto do JSX, a URL e o apóstrofo não confundem os comentários', comNavegador, async () => {
  const r = await rodar(projeto(`export default function App() {
  const fim = 'ok'; // este sai
  return (
    <main>
      <p>Ajuda: https://react.dev</p><p>depois da URL</p>
      <p>Copo d'água {/* este também */}</p>
      <p title="d'água">{fim}</p>
    </main>
  );
}
`), `
test('URL no texto', () => ok(fonte('App.jsx').includes('<p>Ajuda: https://react.dev</p><p>depois da URL</p>'), fonte('App.jsx')));
test('apóstrofo no texto', () => {
  const f = fonte('App.jsx');
  ok(f.includes("<p>Copo d'água { }</p>") && !f.includes('este também'), f);
});
test('o resto continua como JavaScript', () => {
  const f = fonte('App.jsx');
  ok(f.includes("const fim = 'ok'; \\n") && !f.includes('este sai'), f);
  ok(f.includes('<p title="d\\'água">{fim}</p>'), f);
});
`);
  ok(passaram(r), JSON.stringify(r));
});

// Review Focus 2: o componente que lança ao renderizar não trava a página: o erro vai para "Erros" e os testes rodam
// (e falham, porque a tela ficou vazia). Num clique, o mesmo: o teste segue e o erro aparece.
test('Review Focus 2: erro ao renderizar vai para o stderr, sem travar a página', comNavegador, async () => {
  const r = await rodar(projeto(`export default function App() {
  const tarefas = undefined;
  return <ul>{tarefas.map((t) => <li key={t}>{t}</li>)}</ul>;
}
`), `test('tem a lista', () => ok($('ul'), 'a lista não apareceu'));`);
  eq([r.fatal, r.results], [undefined, [{ name: 'tem a lista', pass: false, error: 'a lista não apareceu' }]], JSON.stringify(r));
  ok(r.stderr?.includes('TypeError') && r.stderr.includes("reading 'map'"), r.stderr);

  const clique = await rodar(projeto(`import { useState } from 'react';

export default function App() {
  const [quebrou, setQuebrou] = useState(false);
  if (quebrou) throw new Error('quebrou no clique');
  return <button onClick={() => setQuebrou(true)}>Quebrar</button>;
}
`), `
test('clica', async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Quebrar' }));
  ok(!$('button'), 'o botão continuou na tela');
});
test('o teste seguinte roda', () => ok(true));
`);
  ok(passaram(clique), JSON.stringify(clique));
  ok(clique.stderr?.includes('Error: quebrou no clique'), clique.stderr);
});

// Review Focus 5: o md: do Tailwind 4 (48rem = 768 px) responde ao largura() dos testes.
test('Review Focus 5: md:flex responde a largura(800)', comNavegador, async () => {
  const r = await rodar(projeto(`export default function App() {
  return <nav className="md:flex gap-4"><a href="#a">A</a><a href="#b">B</a></nav>;
}
`, '@import "tailwindcss";'), `
test('bloco até 768 px, flex a partir dele', async () => {
  const nav = $('nav');
  await largura(700);
  eq(css(nav, 'display'), 'block');
  await largura(800);
  eq(css(nav, 'display'), 'flex');
});
`, { tailwind: true });
  eq([r.fatal, r.stderr, passaram(r)], [undefined, undefined, true], JSON.stringify(r));
});

// emHover e semHover: o :hover do CSS gerado pelo Tailwind 4, simulado sem mouse. O hover: fica dentro de
// @media (hover: hover), que vale no Chromium sem cabeça; o enabled:hover: e o md:hover: trazem um \:hover escapado no
// nome da classe, que não pode virar outra coisa.
const HOVER_APP = `export default function App() {
  return (
    <main>
      <span data-ref className="bg-teal-600 text-slate-900" />
      <span data-ref-hover className="bg-teal-700 text-teal-700" />
      <button className="bg-teal-600 hover:bg-teal-700">Simples</button>
      <button className="bg-teal-600 enabled:hover:bg-teal-700">Ligado</button>
      <button disabled className="bg-teal-600 enabled:hover:bg-teal-700">Desligado</button>
      <button className="bg-teal-600 md:hover:bg-teal-700">Largo</button>
      <button className="bg-teal-600 transition-colors duration-1000 hover:bg-teal-700">Lento</button>
      <a href="#c" className="group block">
        <h2 className="text-slate-900 group-hover:text-teal-700">Título</h2>
        <p>Resumo</p>
      </a>
      <div className="rolagem h-8 overflow-auto"><p className="h-20">rola</p></div>
    </main>
  );
}
`;
const HOVER_CSS = `@import "tailwindcss";
.rolagem::-webkit-scrollbar-thumb:hover { background: red; }
`;
const HOVER_TESTES = `
const botao = (nome) => screen.getByRole('button', { name: nome });
const fundo = (el) => css(el, 'background-color');
const base = () => css($('[data-ref]'), 'background-color');
const escuro = () => css($('[data-ref-hover]'), 'background-color');
const seletores = () => {
  const todos = [];
  const andar = (lista) => { for (const r of lista) { if (r.selectorText) todos.push(r.selectorText); if (r.cssRules) andar(r.cssRules); } };
  for (const f of document.styleSheets) andar(f.cssRules);
  return todos;
};
const ORIGINAIS = seletores();
const intacta = () => {
  eq(seletores(), ORIGINAIS, 'os seletores voltaram');
  eq($$('[data-trilha-hover]').length, 0, 'nenhum elemento ficou marcado');
};
test('a página tem as regras com o \\\\:hover escapado', () => {
  ok(ORIGINAIS.some((s) => s.includes('enabled\\\\:hover\\\\:bg-teal-700:enabled:hover')), ORIGINAIS.join(' | '));
  ok(ORIGINAIS.some((s) => s.includes('md\\\\:hover\\\\:bg-teal-700:hover')), ORIGINAIS.join(' | '));
  ok(matchMedia('(hover: hover)').matches, 'o Chromium dos testes tem hover');
});
test('hover: simples; semHover lê o estado de antes; o vizinho não muda', async () => {
  const b = botao('Simples');
  eq(await semHover(() => fundo(b)), base());
  eq(await emHover(b, () => [fundo(b), fundo(botao('Ligado'))]), [escuro(), base()]);
  eq(fundo(b), base());
  intacta();
});
test('group-hover: com o mouse no <p>, o título do grupo muda', async () => {
  const h2 = $('h2'), p = $('a p');
  const cor = await emHover(p, () => css(h2, 'color'));
  eq(cor, css($('[data-ref-hover]'), 'color'));
  eq(css(h2, 'color'), css($('[data-ref]'), 'color'));
  intacta();
});
test('enabled:hover: vale no botão ligado e não no desligado', async () => {
  eq(await emHover(botao('Ligado'), () => fundo(botao('Ligado'))), escuro());
  eq(await emHover(botao('Desligado'), () => fundo(botao('Desligado'))), base());
  intacta();
});
test('md:hover: vale a 1024 e não a 390', async () => {
  const b = botao('Largo');
  await largura(1024);
  eq(await emHover(b, () => fundo(b)), escuro());
  await largura(390);
  eq(await emHover(b, () => fundo(b)), base());
  await largura(1024);
  intacta();
});
test('transition-colors: o valor final já dentro, e o de antes logo depois', async () => {
  const b = botao('Lento');
  eq(await emHover(b, () => fundo(b)), escuro());
  eq(fundo(b), base());
  intacta();
});
test('o :hover de um pseudo-elemento fica de fora, sem erro', async () => {
  const b = botao('Simples');
  eq(await emHover(b, () => ORIGINAIS.some((s) => s.includes('::-webkit-scrollbar-thumb:hover')) && seletores().some((s) => s.includes('::-webkit-scrollbar-thumb:hover'))), true);
  intacta();
});
test('um erro na função passa adiante, e tudo volta', async () => {
  let msg = '';
  try {
    await emHover(botao('Simples'), () => { throw new Error('quebrou dentro'); });
  } catch (err) { msg = err.message; }
  eq(msg, 'quebrou dentro');
  intacta();
  eq(await emHover(botao('Simples'), () => fundo(botao('Simples'))), escuro());
});
test('um dentro do outro, e um el que não é elemento: erro claro', async () => {
  let msg = '';
  try { await emHover(botao('Simples'), () => semHover(() => 1)); } catch (err) { msg = err.message; }
  ok(msg.includes('um não vai dentro do outro'), msg);
  intacta();
  msg = '';
  try { await emHover(null, () => 1); } catch (err) { msg = err.message; }
  ok(msg.startsWith('emHover(el, fn): el é um elemento da página'), msg);
  msg = '';
  try { await semHover(); } catch (err) { msg = err.message; }
  ok(msg.startsWith('semHover: falta a função'), msg);
  intacta();
});
`;
test('emHover e semHover: hover:, group-hover:, enabled:hover:, md:hover: e transition-colors; tudo volta, até com erro', comNavegador, async () => {
  const r = await rodar(projeto(HOVER_APP, HOVER_CSS), HOVER_TESTES, { tailwind: true });
  eq([r.fatal, r.stderr, passaram(r)], [undefined, undefined, true], JSON.stringify(r));
  eq(r.results?.length, 9);
});

// O onSubmit do React com preventDefault não é envio (o navegador não enviaria); um form sem onSubmit é.
test('<form onSubmit> do React com preventDefault não aparece em envios()', comNavegador, async () => {
  const r = await rodar(projeto(`import { useState } from 'react';

export default function App() {
  const [nome, setNome] = useState('');
  const [salvo, setSalvo] = useState('');
  function salvar(e) {
    e.preventDefault();
    setSalvo(nome);
  }
  return (
    <>
      <form onSubmit={salvar}>
        <label htmlFor="nome">Nome</label>
        <input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} />
        <button>Salvar</button>
        {salvo && <p>Salvo: {salvo}</p>}
      </form>
      <form>
        <input name="q" aria-label="Busca" defaultValue="tarefas" />
        <button>Buscar</button>
      </form>
    </>
  );
}
`), `
test('salva sem enviar', async () => {
  await userEvent.type(screen.getByLabelText('Nome'), 'Ana');
  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));
  ok(screen.getByText('Salvo: Ana'));
  eq(envios(), []);
});
test('o form sem onSubmit envia', async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
  eq(envios(), [{ q: 'tarefas' }]);
});
`);
  eq([r.fatal, r.stderr, passaram(r)], [undefined, undefined, true], JSON.stringify(r));
});

// Um campo sem estado, lido com FormData e limpo pelo reset: o e.currentTarget.reset() no onSubmit e o reset que o
// React 19 faz sozinho depois de um <form action>. O reset não passa pelo setter de value que o userEvent acompanha;
// sem o ouvinte de reset do harness, o segundo type somava o texto ao anterior ("RegarLigar").
const lista = (form: string, funcao: string) => `import { useState } from 'react';

export default function App() {
  const [itens, setItens] = useState([]);
${funcao}
  return (
    <>
      ${form}
        <label htmlFor="t">Nova tarefa</label>
        <input id="t" name="titulo" />
        <button>Adicionar</button>
      </form>
      <ul>{itens.map((t, i) => <li key={i}>{t}</li>)}</ul>
    </>
  );
}
`;
const COM_RESET = lista('<form onSubmit={enviar}>', `  function enviar(e) {
    e.preventDefault();
    const titulo = String(new FormData(e.currentTarget).get('titulo')).trim();
    if (titulo) setItens((anteriores) => [...anteriores, titulo]);
    e.currentTarget.reset();
  }`);
const COM_ACTION = lista('<form action={adicionar}>', `  function adicionar(dados) {
    const titulo = String(dados.get('titulo')).trim();
    if (titulo) setItens((anteriores) => [...anteriores, titulo]);
  }`);
const DUAS_TAREFAS = `
test('duas tarefas seguidas, cada uma no campo limpo', async () => {
  const campo = screen.getByLabelText('Nova tarefa');
  await userEvent.type(campo, 'Regar{Enter}');
  await esperar(() => eq([campo.value, $$('li').length], ['', 1]));
  await userEvent.type(campo, 'Ligar{Enter}');
  await esperar(() => eq($$('li').map((li) => li.textContent), ['Regar', 'Ligar']));
});
`;
test('form.reset() no onSubmit e o reset do <form action> do React 19: o segundo userEvent.type escreve no campo limpo', comNavegador, async () => {
  for (const app of [COM_RESET, COM_ACTION]) {
    const r = await rodar(projeto(app), DUAS_TAREFAS);
    eq([r.fatal, r.stderr, passaram(r)], [undefined, undefined, true], JSON.stringify(r));
  }
});

// O React de /sandbox/vendor/ que não chega (o servidor responde 404): a página fica em branco, e os testes falhariam
// como erro do aluno. A falha é da trilha: fatal com infra, que não conta erro.
test('o React da trilha que não carrega (404 no vendor): fatal com infra, sem resultados de teste', comNavegador, async () => {
  const arquivos = projeto(CONTADOR);
  const m = await montar(arquivos, {}, construirTela);
  if ('falha' in m) throw new Error(m.falha.fatal);
  for (const pacote of ['react', 'react-dom/client']) {
    const importMap = { ...IMPORT_MAP_TELA, [pacote]: '/sandbox/vendor/nao-existe.js' };
    const r = await nav!.runTela({ arquivos: m.arquivos, fontes: arquivos, tests: CONTADOR_TESTES, importMap });
    eq([r.fatal, r.infra, r.results], ['O React da trilha não carregou (o servidor local não entregou os arquivos dele), e os testes não rodaram: reinicie o servidor e rode de novo.', true, undefined], pacote);
  }
});

const exemplo = (app: string): ExemploEx => ({ id: 'e', type: 'exemplo', stack: 'react', tela: projeto(app) });
test('exemplo React: monta e carrega sem erro no console; com aviso do React, é problema', comNavegador, async () => {
  eq(await verificarExemplo(exemplo(CONTADOR), ctx), []);
  const p = await verificarExemplo(exemplo('export default function App() {\n  return <ul>{[1, 2].map((n) => <li>{n}</li>)}</ul>;\n}\n'), ctx);
  ok(p.some((m) => m.includes('erros no console') && m.includes('unique "key" prop')), p.join('\n'));
});

// Sem navegador: a solução que não monta para antes do iframe, com o erro do rolldown em português e a posição.
test('tela React cuja solução não monta: problema com arquivo e linha, sem abrir o navegador', async () => {
  const quebrada: TelaEx = { ...telaContador, arquivos: telaContador.arquivos.map((a) => (a.nome === 'App.jsx' ? { ...a, solucao: 'export default function App() {\n  return <main><p>oi</main>;\n}\n' } : a)) };
  const semNavegador: VerifyCtx = { ...ctx, runTela: async () => ({ results: [{ name: 'x', pass: false }], logs: [] }) };
  const p = await verificarTela(quebrada, semNavegador);
  ok(p.some((m) => m.includes('o projeto não montou') && /App\.jsx:2:\d+/.test(m)), p.join('\n'));
  const e = await verificarExemplo({ ...exemplo('export default function App( {'), id: 'e2' }, semNavegador);
  ok(e.some((m) => m.includes('não montou') && m.includes('App.jsx:1:')), e.join('\n'));
});
