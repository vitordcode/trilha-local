// Montagem das telas React e Tailwind no servidor (lib/tela/build.js) e o React local de /sandbox/vendor/.
import { test, describe, after } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { chromium, type Browser } from 'playwright-core';
import {
  buildDisponivel, construirTela, errosDoRolldown, foraDasPastas, IMPORT_MAP, problemaNoPedido, type ArquivoBuild, type PedidoBuild,
} from '../lib/tela/build.js';
import { arquivoSandbox } from '../lib/tela/sandbox.js';
import { prepararVendor } from '../lib/tela/vendor.js';
import { RUNS_DIR, withRunDir } from '../lib/runner.js';

const ROOT = path.join(import.meta.dirname, '..');
const arq = (nome: string, codigo: string): ArquivoBuild => ({ nome, codigo });
const montar = (arquivos: ArquivoBuild[], extra: Partial<PedidoBuild> = {}) => construirTela({ arquivos, entrada: 'main.jsx', ...extra });

// O template do Vite: main.jsx monta o App dentro do StrictMode.
const MAIN = `import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
`;
const APP = `import { useState } from 'react';
import Item from './components/Item';

export default function App() {
  const [n, setN] = useState(0);
  return <main><Item n={n} /><button onClick={() => setN(n + 1)}>Somar</button></main>;
}
`;
const ITEM = `import './item.css';

export default function Item({ n }) {
  return <p className="item">Cliques: {n}</p>;
}
`;
const INDEX_CSS = 'body { margin: 0; }\n';
const ITEM_CSS = '.item { color: teal; }\n';
const CONTADOR = [arq('main.jsx', MAIN), arq('App.jsx', APP), arq('components/Item.jsx', ITEM), arq('index.css', INDEX_CSS), arq('components/item.css', ITEM_CSS)];

test('main.jsx + App.jsx montam: o React fica de fora (import), e os arquivos do aluno entram', async () => {
  const r = await montar(CONTADOR);
  eq(r.erros, []);
  ok(/from "react\/jsx-dev-runtime"/.test(r.js), r.js);
  ok(/from "react-dom\/client"/.test(r.js), r.js);
  ok(/import \{[^}]*\buseState\b[^}]*\} from "react"/.test(r.js), r.js);
  // import './App' sem extensão achou App.jsx, e './components/Item' achou components/Item.jsx
  ok(r.js.includes('Cliques: ') && r.js.includes('Somar'), r.js);
  // nada do código do React dentro: só o do aluno
  ok(!r.js.includes('__CLIENT_INTERNALS') && r.js.length < 4000, `js com ${r.js.length} caracteres`);
  eq(r.tipos, undefined);
});

test('a saída só tem os nomes dos arquivos do aluno: nada do prefixo interno nos comentários e no _jsxFileName', async () => {
  const main = MAIN.replace("import './index.css';", "import './index.css';\nimport('./Lazy').then(console.log);");
  const r = await montar([...CONTADOR.filter((a) => a.nome !== 'main.jsx'), arq('main.jsx', main), arq('Lazy.jsx', 'export default () => <i>lazy</i>;\n')]);
  eq(r.erros, []);
  ok(!r.js.includes('aluno:'), r.js);
  ok(/^\/\/ App\.jsx$/m.test(r.js) && /^\/\/ components\/Item\.jsx$/m.test(r.js), r.js);
  ok(/_jsxFileName(?:\$\d+)? = "components\/Item\.jsx";/.test(r.js), r.js);
  // o módulo do import() roda depois, dentro de uma função: ali o _jsxFileName é atribuído, sem var
  ok(/^\s+_jsxFileName(?:\$\d+)? = "Lazy\.jsx";/m.test(r.js), r.js);
});

test("import './Item' sem extensão acha Item.jsx, e o de uma pasta acha o index", async () => {
  const r = await montar([
    arq('main.jsx', "import Item from './Item';\nimport Lista from './lista';\nconsole.log(Item, Lista);\n"),
    arq('Item.jsx', 'export default function Item() { return <p>item</p>; }\n'),
    arq('lista/index.tsx', 'export default function Lista(): null { return null; }\n'),
  ]);
  eq(r.erros, []);
  ok(r.js.includes('function Item(') && r.js.includes('function Lista('), r.js);
});

test('o css junta os .css importados pelo JS, na ordem dos imports, e deixa de fora o que ninguém importou', async () => {
  const r = await montar([...CONTADOR, arq('sobra.css', '.sobra { color: red; }\n')]);
  eq(r.erros, []);
  // main.jsx importa ./App (que chega em item.css) antes de ./index.css
  eq(r.css, ITEM_CSS + '\n' + INDEX_CSS);
});

// Review Focus 1: só os arquivos do exercício e o react; nada do disco.
test('import de fora do exercício: erro em português com arquivo e linha, e nenhum js', async () => {
  const app = (imp: string) => `${imp}\nexport default function App() {\n  return <p>oi</p>;\n}\n`;
  const casos: Array<[string, string]> = [
    ["import fs from 'fs';", "App.jsx:1:16 — 'fs' é um módulo do Node, que não existe no navegador: só dá para importar os seus arquivos e o react (Could not resolve 'fs' in App.jsx)"],
    ["import x from '../../server.js';", "App.jsx:1:15 — o import de '../../server.js' sai da pasta do exercício: só dá para importar os seus arquivos e o react (Could not resolve '../../server.js' in App.jsx)"],
    ["import _ from 'lodash';", "App.jsx:1:15 — o import de 'lodash' não é permitido: só dá para importar os seus arquivos e o react (Could not resolve 'lodash' in App.jsx)"],
  ];
  for (const [imp, erro] of casos) {
    const r = await montar([arq('main.jsx', "import App from './App';\nconsole.log(App);\n"), arq('App.jsx', app(imp))]);
    eq(r, { js: '', css: '', erros: [erro] }, imp);
  }
});

test('import de um arquivo que não existe: erro com arquivo e linha, e a dica das maiúsculas', async () => {
  const main = "import App from './App';\nimport Item from './Item';\nconsole.log(App, Item);\n";
  const r = await montar([arq('main.jsx', main), arq('App.jsx', 'export default 1;\n')]);
  eq(r, { js: '', css: '', erros: ["main.jsx:2:18 — o import de './Item' não achou o arquivo: confira o nome e a pasta, contando a partir da pasta de main.jsx (Could not resolve './Item' in main.jsx)"] });
  const maiuscula = await montar([arq('main.jsx', main), arq('app.jsx', 'export default 1;\n'), arq('Item.jsx', 'export default 2;\n')]);
  eq(maiuscula.erros, ["main.jsx:1:17 — o import de './App' não achou o arquivo: ele se chama app.jsx, e maiúsculas e minúsculas contam (Could not resolve './App' in main.jsx)"]);
});

test('import() com o caminho montado num template: o erro aponta o import(), não o começo do arquivo', async () => {
  const main = "const n = 'server';\nconst m = await import(`../../${n}.js`);\nconsole.log(m);\n";
  const r = await montar([arq('main.jsx', main)]);
  eq(r.erros, ["main.jsx:2:24 — o import de '../../server.js' sai da pasta do exercício: só dá para importar os seus arquivos e o react (Could not resolve '../../server.js' in main.jsx)"]);
});

test('errosDoRolldown: uma falha sem a lista de erros vira um erro em português, e não uma montagem vazia', () => {
  eq(errosDoRolldown(Object.assign(new Error('Build failed with 0 errors:\n'), { errors: [] })), ['a montagem falhou (Build failed with 0 errors:)']);
  const sintaxe = { code: 'PARSE_ERROR', message: '[PARSE_ERROR] Unexpected token\n  ╭─[ \\0aluno:App.jsx:1:7 ]', id: '\0aluno:App.jsx', loc: { file: '\0aluno:App.jsx', line: 1, column: 6 } };
  eq(errosDoRolldown({ errors: [sintaxe, sintaxe] }), ['App.jsx:1:7 — erro de sintaxe: confira se as tags, os parênteses e as chaves abrem e fecham (Unexpected token)']);
  // um erro que não é do rolldown (sem a lista) sobe como está: o servidor responde 500
  const outro = new Error('outro');
  let lancado: unknown;
  try {
    errosDoRolldown(outro);
  } catch (err) {
    lancado = err;
  }
  eq(lancado, outro);
});

test('tag JSX não fechada: erro de sintaxe com App.jsx:L:C e a mensagem original', async () => {
  const app = 'export default function App() {\n  return (\n    <div>\n      <p>oi\n    </div>\n  );\n}\n';
  const r = await montar([arq('main.jsx', "import App from './App';\nconsole.log(App);\n"), arq('App.jsx', app)]);
  eq(r, { js: '', css: '', erros: ["App.jsx:5:7 — erro de sintaxe: confira se as tags, os parênteses e as chaves abrem e fecham (Expected corresponding JSX closing tag for 'p'.)"] });
});

// As sondas da revisão final: o rolldown é código nativo, e um código aninhado demais estoura a pilha dele, bem abaixo
// do limite de 300 KB, sem exceção que dê para pegar (SIGILL ou SIGSEGV). Antes, isso derrubava o servidor inteiro.
// Agora o rolldown roda num processo à parte por montagem: cai só ele, e a falha é da trilha (infra), sem caminho.
const PAROU = 'A montagem parou de repente; isso costuma acontecer com código aninhado demais (milhares de níveis de tags, parênteses ou operações). Simplifique o trecho e rode de novo.';
const ANINHADOS: Record<string, string> = {
  '2000 <div> aninhados no JSX': `export default function App() { return ${'<div>'.repeat(2000)}${'</div>'.repeat(2000)}; }\n`,
  '5000 parênteses': `export default ${'('.repeat(5000)}1${')'.repeat(5000)};\n`,
  'uma soma de 20 000 termos': `export default 1${'+1'.repeat(20_000)};\n`,
};
test('código aninhado demais (milhares de tags, parênteses ou operações): falha da trilha em português, e a montagem seguinte funciona', async () => {
  for (const [caso, app] of Object.entries(ANINHADOS)) {
    const r = await montar([arq('main.jsx', "import App from './App';\nconsole.log(App);\n"), arq('App.jsx', app)]);
    eq(r, { js: '', css: '', erros: [], infra: PAROU }, caso);
    ok(!JSON.stringify(r).includes(ROOT), caso);
    eq((await montar(CONTADOR)).erros, [], `depois de ${caso}`);
  }
  // com tipos, o parser também lê os .ts e .tsx que a montagem não alcança (as referências e os lugares do JSX, para o
  // tsc): no mesmo processo à parte
  const solto = await construirTela({
    arquivos: [arq('main.tsx', 'export default 1;\n'), arq('Solto.tsx', `export default ${'('.repeat(20_000)}1${')'.repeat(20_000)};\n`)], entrada: 'main.tsx', tipos: true,
  });
  eq(solto, { js: '', css: '', erros: [], infra: PAROU });
});

test('o rolldown roda num processo à parte, com tempo limite: estourou, a montagem para (infra)', async () => {
  process.env.TRILHA_LIMITE_MONTAGEM_MS = '1';
  try {
    eq(await montar(CONTADOR), { js: '', css: '', erros: [], infra: 'Tempo esgotado (1 ms) na montagem do JS: ela não terminou. Tente de novo.' });
  } finally {
    delete process.env.TRILHA_LIMITE_MONTAGEM_MS;
  }
  eq((await montar(CONTADOR)).erros, []);
});

test('nomes e tamanhos inválidos são recusados na validação, antes da montagem', async () => {
  const nomes = ['../x.jsx', 'a\\b.jsx', '.env', 'x.exe', 'App.jsx/', 'pasta//App.jsx', 'App .jsx'];
  for (const nome of nomes) {
    const r = await construirTela({ arquivos: [arq(nome, 'export default 1;')], entrada: nome });
    eq(r.js, '', nome);
    eq(r.erros, [`Nome de arquivo inválido: ${nome}. Use letras, números, - e _, pastas separadas por / e as extensões .html, .css, .js, .jsx, .ts ou .tsx.`], nome);
  }
  const muitos = Array.from({ length: 31 }, (_, i) => arq(`a${i}.js`, ''));
  eq((await construirTela({ arquivos: muitos, entrada: 'a0.js' })).erros, ['São 31 arquivos: o máximo é 30.']);
  const grande = await construirTela({ arquivos: [arq('main.js', 'x'.repeat(300 * 1024 + 1))], entrada: 'main.js' });
  eq(grande.erros, ['Os arquivos passam de 300 KB.']);
  eq((await montar([arq('App.jsx', ''), arq('app.jsx', '')])).erros, ['Dois arquivos com o mesmo nome: app.jsx.']);
  eq((await montar([arq('App.jsx', '')])).erros, ['A entrada main.jsx não está entre os arquivos.']);
  eq((await construirTela({ arquivos: [arq('index.css', '')], entrada: 'index.css' })).erros, ['A entrada precisa ser um arquivo .js, .jsx, .ts ou .tsx: index.css.']);
});

// Uma pasta node_modules entre os arquivos trocaria o Tailwind (o @import "tailwindcss" procura node_modules subindo
// a partir do CSS): no macOS, maiúsculas e minúsculas não contam.
const NODE_MODULES = ['node_modules/tailwindcss.css', 'node_modules/tailwindcss/index.css', 'Node_Modules/tailwindcss.css', 'NODE_MODULES/TAILWINDCSS/index.css', 'components/node_modules/tailwindcss.css', 'node_modules/x.js'];
const semNodeModules = (nome: string) => `Nome de arquivo inválido: ${nome}. Nenhuma pasta pode se chamar node_modules: é nela que ficam os pacotes instalados.`;

test('nenhuma pasta pode se chamar node_modules, em qualquer nível e com qualquer mistura de maiúsculas', () => {
  for (const nome of NODE_MODULES) eq(problemaNoPedido({ arquivos: [arq('main.jsx', ''), arq(nome, '')], entrada: 'main.jsx' }), semNodeModules(nome));
  eq(problemaNoPedido({ arquivos: [arq('main.jsx', ''), arq('node_modules.css', ''), arq('meus_node_modules/a.js', '')], entrada: 'main.jsx' }), undefined);
});

test('nome com mais de 100 caracteres ou com mais de 4 pastas: recusado na validação', async () => {
  const pedido = (nome: string) => ({ arquivos: [arq('main.jsx', ''), arq(nome, '')], entrada: 'main.jsx' });
  eq(problemaNoPedido(pedido(`${'a'.repeat(97)}.js`)), undefined);
  eq(problemaNoPedido(pedido(`${'a'.repeat(98)}.js`)), `Nome de arquivo longo demais: ${'a'.repeat(30)}…. Use até 100 caracteres, contando as pastas.`);
  eq(problemaNoPedido(pedido('a/b/c/d/x.jsx')), undefined);
  eq(problemaNoPedido(pedido('a/b/c/d/e/x.jsx')), 'Pastas demais em a/b/c/d/e/x.jsx: use até 4 pastas, uma dentro da outra.');
  // antes, com o Tailwind, um nome assim chegava ao disco e lançava ENAMETOOLONG (500)
  const fundo = `${Array.from({ length: 600 }, () => 'p').join('/')}/x.jsx`;
  const r = await montar([arq('main.jsx', "import './index.css';\n"), arq('index.css', '@import "tailwindcss";\n'), arq(fundo, '')], { tailwind: true });
  eq(r, { js: '', css: '', erros: [`Nome de arquivo longo demais: ${fundo.slice(0, 30)}…. Use até 100 caracteres, contando as pastas.`] });
});

test('problemaNoPedido confere a forma do pedido (o servidor responde 422 com ela)', () => {
  eq(problemaNoPedido({ arquivos: [{ nome: 'main.jsx', codigo: '' }], entrada: 'main.jsx' }), undefined);
  eq(problemaNoPedido({ arquivos: [{ nome: 'main.jsx', codigo: '' }], entrada: 'main.jsx', tailwind: true, tipos: false }), undefined);
  const ruins: unknown[] = [
    null, {}, { entrada: 'main.jsx' }, { arquivos: 'main.jsx', entrada: 'main.jsx' },
    { arquivos: [{ nome: 'main.jsx' }], entrada: 'main.jsx' }, { arquivos: [{ nome: 1, codigo: '' }], entrada: 'main.jsx' },
    { arquivos: [{ nome: 'main.jsx', codigo: '' }] },
    { arquivos: [{ nome: 'main.jsx', codigo: '' }], entrada: 'main.jsx', tailwind: 'sim' },
    { arquivos: [{ nome: 'main.jsx', codigo: '' }], entrada: 'main.jsx', tipos: 1 },
  ];
  for (const p of ruins) ok(typeof problemaNoPedido(p) === 'string', JSON.stringify(p));
  eq(problemaNoPedido({ arquivos: [{ nome: '../x.jsx', codigo: '' }], entrada: '../x.jsx' })?.startsWith('Nome de arquivo inválido: ../x.jsx.'), true);
});

test('buildDisponivel: rolldown, postcss e Tailwind instalados', () => eq(buildDisponivel(), true));

// ── Tailwind ──

// As pastas de .runs/ que têm um arquivo com este nome (outros testes podem estar usando .runs/ ao mesmo tempo).
async function pastasCom(nome: string): Promise<string[]> {
  const achadas: string[] = [];
  for (const pasta of await readdir(RUNS_DIR).catch(() => [])) {
    const dentro = await readdir(path.join(RUNS_DIR, pasta), { recursive: true }).catch(() => []);
    if (dentro.some((f) => path.basename(f) === nome)) achadas.push(pasta);
  }
  return achadas;
}

describe('Tailwind', () => {
  const tw = (app: string, css = '@import "tailwindcss";\n', extra: ArquivoBuild[] = []) => montar([
    arq('main.jsx', "import App from './App';\nimport './index.css';\nconsole.log(App);\n"), arq('App.jsx', app), arq('index.css', css), ...extra,
  ], { tailwind: true });

  test('as classes do JSX viram CSS (p-4 e md:flex), e o resto do CSS do aluno continua', async () => {
    const r = await tw('export default () => <div className="p-4 md:flex">oi</div>;\n', '@import "tailwindcss";\n.minha { color: teal; }\n');
    eq(r.erros, []);
    ok(r.css.includes('.p-4 {'), r.css);
    ok(r.css.includes('.md\\:flex {'), r.css);
    ok(r.css.includes('.minha {'), r.css);
    ok(!r.css.includes('@import'), 'o @import vira o próprio Tailwind');
  });

  test('classe montada por concatenação não gera CSS, como no Tailwind de verdade, e a montagem segue', async () => {
    const r = await tw("const cor = 'red';\nexport default () => <p className={`bg-${cor}-500 p-2`}>oi</p>;\n");
    eq(r.erros, []);
    ok(r.css.includes('.p-2 {'), r.css);
    ok(!r.css.includes('bg-red-500'), 'bg-red-500 não aparece no JSX: o Tailwind não tem como gerar');
  });

  test('sem @import "tailwindcss", não há utilitários', async () => {
    const r = await tw('export default () => <div className="p-4">oi</div>;\n', '.minha { color: teal; }\n');
    eq(r, { js: r.js, css: '.minha { color: teal; }\n', erros: [] });
    ok(r.js.length > 0);
  });

  test('a pasta de .runs/ some no fim, com e sem erro', async (t) => {
    const marca = `Marca${process.pid}${Date.now()}.jsx`;
    const extra = [arq(`components/${marca}`, 'export const M = () => <i className="underline" />;\n')];
    const ok1 = await tw('export default () => <p className="p-1">oi</p>;\n', undefined, extra);
    eq(ok1.erros, []);
    ok(ok1.css.includes('.underline {'), 'o Tailwind leu o arquivo da pasta');
    eq(await pastasCom(marca), []);
    // erro do próprio Tailwind: o plugin escreve o erro no console antes de lançar, mas no processo dele, não no do servidor
    const console_ = t.mock.method(console, 'error', () => {});
    const comErro = await tw('export default () => <p>oi</p>;\n', '@import "tailwindcss";\n.x {\n  @apply naoexiste;\n}\n', extra);
    eq(comErro, { js: '', css: '', erros: ['index.css:3:3 — o Tailwind não conseguiu montar o CSS (Cannot apply unknown utility class `naoexiste`)'] });
    eq(console_.mock.callCount(), 0, 'nada no console do servidor');
    eq(await pastasCom(marca), []);
  });

  // As mensagens do Tailwind 4.3.5 trazem a regra entre crases (`@variant`, `@utility "x"`, `@custom-variant `): o erro
  // aponta para ela, e não para o começo do arquivo, também quando ela tem um bloco { }.
  test('erro do Tailwind numa at-rule com bloco (@variant, @utility) ou vazia (@custom-variant;): a linha e a coluna dela', async () => {
    const app = 'export default () => <p className="p-4">oi</p>;\n';
    const casos: Array<[string, string]> = [
      ['@import "tailwindcss";\n.x { @variant nope { color: red; } }\n', 'index.css:2:6 — o Tailwind não conseguiu montar o CSS (Cannot use `@variant` with unknown variant: nope)'],
      ['@import "tailwindcss";\n\n@utility "x" { color: red; }\n', 'index.css:3:1 — o Tailwind não conseguiu montar o CSS (`@utility "x"` defines an invalid utility name. Utilities should be alphanumeric and start with a lowercase letter.)'],
      ['@import "tailwindcss";\n.a { color: red; }\n@utility a b { color: red; }\n', 'index.css:3:1 — o Tailwind não conseguiu montar o CSS (`@utility a b` defines an invalid utility name. Utilities should be alphanumeric and start with a lowercase letter.)'],
      ['@import "tailwindcss";\n@custom-variant;\n', 'index.css:2:1 — o Tailwind não conseguiu montar o CSS (`@custom-variant ` defines an invalid variant name. Variants should only contain alphanumeric, dashes, or underscore characters and start with a lowercase letter or number.)'],
    ];
    for (const [css, erro] of casos) eq((await tw(app, css)).erros, [erro], css);
  });

  test('erro de sintaxe no CSS: arquivo, linha e coluna', async () => {
    const r = await tw('export default () => <p>oi</p>;\n', '@import "tailwindcss";\n.a {\n  color: red;\n');
    eq(r, { js: '', css: '', erros: ['index.css:2:1 — erro de sintaxe no CSS: confira se as chaves abrem e fecham e se cada declaração termina com ; (Unclosed block)'] });
  });

  test('no CSS, o @import só traz o Tailwind; @plugin, @source e afins não entram', async () => {
    const app = 'export default () => <p>oi</p>;\n';
    const outro = await tw(app, '@import "tailwindcss";\n@import "./outro.css";\n', [arq('outro.css', '.o {}')]);
    eq(outro.erros, ['index.css:2:1 — no CSS, o @import só traz o Tailwind: importe os outros .css pelo JS, como import \'./outro.css\' (@import "./outro.css")']);
    const plugin = await tw(app, '@import "tailwindcss";\n@plugin "../../server.js";\n');
    eq(plugin.erros, ['index.css:2:1 — @plugin não está disponível na trilha: o Tailwind daqui só usa o CSS e os arquivos do exercício (@plugin "../../server.js")']);
    const source = await tw(app, '@import "tailwindcss" source("/");\n');
    eq(source.erros, ['index.css:1:1 — no CSS, o @import só traz o Tailwind: escreva @import "tailwindcss"; sem nada depois (@import "tailwindcss" source("/"))']);
    // numa tela sem Tailwind, o @import "tailwindcss" também é erro
    const semTw = await montar([arq('main.jsx', "import './index.css';\n"), arq('index.css', '@import "tailwindcss";\n')]);
    eq(semTw.erros, ['index.css:1:1 — esta tela não usa o Tailwind: tire o @import (@import "tailwindcss")']);
  });

  // Um pacote no @import (uma parte do Tailwind, um nome sem .css, um escopo, o node_modules/): a dica não sugere um
  // import './tailwindcss/x.css' no JS, que a montagem também recusa; diz que a tela não importa pacotes.
  test('@import de um pacote no CSS: só o @import "tailwindcss"; existe, e a tela não importa outros pacotes', async () => {
    const app = 'export default () => <p>oi</p>;\n';
    const PACOTE = 'no CSS, só o @import "tailwindcss"; está disponível: a tela não importa outros pacotes';
    for (const alvo of ['tailwindcss/preflight.css', 'bootstrap', '@fontsource/inter', 'node_modules/bootstrap/dist/css/bootstrap.css']) {
      eq((await tw(app, `@import "tailwindcss";\n@import "${alvo}";\n`)).erros, [`index.css:2:1 — ${PACOTE} (@import "${alvo}")`], alvo);
    }
    const semTw = await montar([arq('main.jsx', "import './index.css';\n"), arq('index.css', '@import "bootstrap";\n')]);
    eq(semTw.erros, ['index.css:1:1 — o CSS da tela não importa pacotes: ele vem só dos arquivos do exercício (@import "bootstrap")']);
    // um .css da tela, mesmo sem o ./, continua com a dica do import pelo JS
    const local = await tw(app, '@import "tailwindcss";\n@import "outro.css";\n', [arq('outro.css', '.o {}')]);
    eq(local.erros, ['index.css:2:1 — no CSS, o @import só traz o Tailwind: importe os outros .css pelo JS, como import \'./outro.css\' (@import "outro.css")']);
  });

  test('as regras do CSS valem com qualquer mistura de maiúsculas (@IMPORT, @PLUGIN, @Source)', async () => {
    const app = 'export default () => <p className="p-4">oi</p>;\n';
    const importa = await tw(app, '@import "tailwindcss";\n@IMPORT "./outro.css";\n', [arq('outro.css', '.o {}')]);
    eq(importa.erros, ['index.css:2:1 — no CSS, o @import só traz o Tailwind: importe os outros .css pelo JS, como import \'./outro.css\' (@IMPORT "./outro.css")']);
    const plugin = await tw(app, '@import "tailwindcss";\n@PLUGIN "./evil.js";\n', [arq('evil.js', "throw new Error('o plugin rodou');\n")]);
    eq(plugin.erros, ['index.css:2:1 — @plugin não está disponível na trilha: o Tailwind daqui só usa o CSS e os arquivos do exercício (@PLUGIN "./evil.js")']);
    const source = await tw(app, '@import "tailwindcss";\n@Source "../../";\n');
    eq(source.erros, ['index.css:2:1 — @source não está disponível na trilha: o Tailwind daqui só usa o CSS e os arquivos do exercício (@Source "../../")']);
    const semTw = await montar([arq('main.jsx', "import './index.css';\n"), arq('index.css', '@Import "tailwindcss";\n')]);
    eq(semTw.erros, ['index.css:1:1 — esta tela não usa o Tailwind: tire o @import (@Import "tailwindcss")']);
    // e o @IMPORT "tailwindcss" de uma tela com Tailwind traz o Tailwind do projeto, sem deixar caminho da máquina no CSS
    const maiuscula = await tw(app, '@IMPORT "tailwindcss";\n');
    eq(maiuscula.erros, []);
    ok(maiuscula.css.includes('.p-4 {') && !maiuscula.css.includes(ROOT) && !/@import/i.test(maiuscula.css), maiuscula.css.slice(0, 300));
  });

  // As sondas da revisão: um arquivo do aluno em node_modules/ trocava o Tailwind do projeto e, de dentro dele, lia
  // arquivos de fora (@import), rodava JS no servidor (@plugin) e procurava classes em lib/ (@source).
  test('um arquivo em node_modules/ não troca o Tailwind: a validação recusa antes de gravar qualquer coisa', async () => {
    const segredo = '/etc/hosts';
    const sondas: Array<[string, ArquivoBuild[]]> = [
      ['@import de um arquivo de fora', [arq('node_modules/tailwindcss/index.css', `@import "${segredo}";\n`)]],
      ['@import de fora, no arquivo tailwindcss.css', [arq('node_modules/tailwindcss.css', `@import "${segredo}";\n`)]],
      ['@import do package.json do projeto', [arq('node_modules/tailwindcss/index.css', '@import "../../../../package.json";\n')]],
      ['@plugin com um .js do aluno', [arq('evil.js', "throw new Error('o plugin rodou');\n"), arq('node_modules/tailwindcss/index.css', '@plugin "../../evil.js";\n@tailwind utilities;\n')]],
      ['@source em lib/', [arq('node_modules/tailwindcss/index.css', '@source "../../../../lib";\n@tailwind utilities;\n')]],
      ['Node_Modules/', [arq('Node_Modules/tailwindcss.css', `@import "${segredo}";\n`)]],
      ['NODE_MODULES/TAILWINDCSS/', [arq('NODE_MODULES/TAILWINDCSS/index.css', `@import "${segredo}";\n`)]],
    ];
    for (const [sonda, extra] of sondas) {
      const r = await tw('export default () => <p className="p-4">oi</p>;\n', undefined, extra);
      eq(r, { js: '', css: '', erros: [semNodeModules(extra.at(-1)!.nome)] }, sonda);
    }
    // a pasta node_modules dentro de components/, quando é components/x.css que importa o Tailwind
    const aninhado = await montar([
      arq('main.jsx', "import './components/x.css';\n"), arq('components/x.css', '@import "tailwindcss";\n'),
      arq('components/node_modules/tailwindcss.css', `@import "${segredo}";\n`),
    ], { tailwind: true });
    eq(aninhado, { js: '', css: '', erros: [semNodeModules('components/node_modules/tailwindcss.css')] });
  });

  test('o @import "tailwindcss" traz o Tailwind do projeto, mesmo com um node_modules/tailwindcss acima da pasta da montagem', async () => {
    // .runs/node_modules/ fica no caminho que o Tailwind subiria a partir de .runs/<id>/index.css procurando o pacote
    const acima = path.join(RUNS_DIR, 'node_modules');
    await mkdir(path.join(acima, 'tailwindcss'), { recursive: true });
    await writeFile(path.join(acima, 'segredo.css'), '.segredo { content: "LIDO DO DISCO"; }\n');
    await writeFile(path.join(acima, 'plugin.js'), "throw new Error('o plugin de fora rodou');\n");
    await writeFile(path.join(acima, 'tailwindcss', 'index.css'), '@import "../segredo.css";\n@plugin "../plugin.js";\n@tailwind utilities;\n');
    try {
      const r = await tw('export default () => <p className="p-4">oi</p>;\n');
      eq(r.erros, []);
      ok(r.css.includes('.p-4 {') && r.css.includes('--font-sans'), 'o Tailwind do projeto, com o tema');
      ok(!r.css.includes('LIDO DO DISCO'), r.css.slice(0, 300));
    } finally {
      await rm(acima, { recursive: true, force: true });
    }
  });

  test('foraDasPastas: o que o Tailwind leu fica na pasta da montagem ou no pacote tailwindcss', () => {
    const dir = path.join(RUNS_DIR, 'abc');
    const pacote = path.join(ROOT, 'node_modules', 'tailwindcss');
    const pastas = [dir, pacote];
    eq(foraDasPastas([dir, path.join(dir, 'App.jsx'), path.join(dir, 'components', 'Item.jsx'), path.join(pacote, 'index.css')], pastas), undefined);
    eq(foraDasPastas([path.join(dir, 'App.jsx'), '/etc/hosts'], pastas), '/etc/hosts');
    eq(foraDasPastas([path.join(ROOT, 'lib')], pastas), path.join(ROOT, 'lib'));
    eq(foraDasPastas([path.join(ROOT, 'package.json')], pastas), path.join(ROOT, 'package.json'));
    // o nome que só começa igual não é a pasta
    eq(foraDasPastas([`${dir}x${path.sep}a.css`], pastas), `${dir}x${path.sep}a.css`);
    eq(foraDasPastas([`${pacote}-falso${path.sep}index.css`], pastas), `${pacote}-falso${path.sep}index.css`);
  });

  // O tempo esgotado não é erro do aluno: vem em `infra`, como o do tsc, e a página não conta um erro.
  test('o Tailwind roda num processo à parte, com tempo limite: estourou, a montagem para (infra) e a pasta some', async () => {
    const marca = `Limite${process.pid}${Date.now()}.jsx`;
    process.env.TRILHA_LIMITE_TAILWIND_MS = '1';
    try {
      const r = await tw('export default () => <p className="p-4">oi</p>;\n', undefined, [arq(marca, '')]);
      eq(r, { js: '', css: '', erros: [], infra: 'Tempo esgotado (1 ms) na montagem do CSS: o Tailwind não terminou. Tente de novo.' });
    } finally {
      delete process.env.TRILHA_LIMITE_TAILWIND_MS;
    }
    eq(await pastasCom(marca), []);
    // e o limite volta a ser o normal
    eq((await tw('export default () => <p className="p-4">oi</p>;\n')).erros, []);
  });
});

// ── React local (/sandbox/vendor/) ──

describe('React local em /sandbox/vendor/', () => {
  test('IMPORT_MAP aponta cada pacote permitido para um módulo servido em /sandbox/vendor/', async () => {
    eq(Object.keys(IMPORT_MAP).sort(), ['react', 'react-dom', 'react-dom/client', 'react/jsx-dev-runtime', 'react/jsx-runtime']);
    for (const [pacote, caminho] of Object.entries(IMPORT_MAP)) {
      ok(caminho.startsWith('/sandbox/vendor/') && caminho.endsWith('.js'), caminho);
      const arquivo = await arquivoSandbox(caminho.slice('/sandbox/'.length));
      ok(arquivo, `${pacote} → ${caminho}`);
      eq(arquivo.tipo, 'text/javascript; charset=utf-8');
    }
  });

  test('os módulos são ESM de desenvolvimento, com exports nomeados de verdade', async () => {
    const react = (await arquivoSandbox('vendor/react.js'))!.corpo;
    ok(/export \{[^}]*\buseState\b[^}]*\}/.test(react) && /\bStrictMode\b/.test(react), 'react.js exporta useState e StrictMode');
    const client = (await arquivoSandbox('vendor/react-dom-client.js'))!.corpo;
    ok(/export \{[^}]*\bcreateRoot\b[^}]*\}/.test(client), 'react-dom-client.js exporta createRoot');
    // o aviso de key do React 19 fica no reconciliador (react-dom/client), e só existe no build de desenvolvimento
    ok(/Each child in a list should have a unique \\"key\\" prop/.test(client), 'o aviso de key está no react-dom/client');
  });

  test('os pedaços compartilhados são importados com caminho relativo e servidos também', async () => {
    const vistos = new Set<string>();
    const fila = Object.values(IMPORT_MAP).map((c) => c.slice('/sandbox/vendor/'.length));
    while (fila.length) {
      const nome = fila.shift()!;
      if (vistos.has(nome)) continue;
      vistos.add(nome);
      const corpo = (await arquivoSandbox(`vendor/${nome}`))?.corpo;
      ok(corpo !== undefined, `vendor/${nome}`);
      ok(!/\bprocess\.env\b/.test(corpo), `process.env ficou em ${nome}`);
      for (const [, de] of corpo.matchAll(/^(?:import|export)\b[^;'"]*from\s*"([^"]+)"/gm)) {
        ok(/^\.\/[\w-]+\.js$/.test(de), `${nome} importa ${de}`);
        fila.push(de.slice(2));
      }
    }
    ok(vistos.size > Object.keys(IMPORT_MAP).length, 'há pedaços compartilhados (um React só para todas as entradas)');
  });

  test('vendor desconhecido ou fora da pasta é 404', async () => {
    eq(await arquivoSandbox('vendor/nao-existe.js'), null);
    eq(await arquivoSandbox('vendor/../server.js'), null);
    eq(await arquivoSandbox('vendor/'), null);
  });

  test('é gerado uma vez só, numa pasta de cache: outro processo serve o que está nela, e as pastas de versões antigas somem', async () => {
    // um cache só deste teste, numa pasta de .runs/ que some no fim: o .cache/tela-vendor/ de verdade não muda
    await withRunDir(async (dir) => {
      const cache = path.join(dir, 'cache');
      const antiga = path.join(cache, 'react-0.0.0-0.0.0-0.0.0-00000000');
      await mkdir(antiga, { recursive: true });
      await writeFile(path.join(antiga, 'react.js'), '// versão antiga\n');
      await mkdir(path.join(cache, 'outra-coisa'));
      const gerado = await prepararVendor(cache);
      const react = gerado.get('react.js')!;
      eq(react, (await arquivoSandbox('vendor/react.js'))!.corpo, 'o mesmo React que o servidor serve');
      const pastas = (await readdir(cache)).sort();
      eq(pastas.length, 2, pastas.join(', '));
      eq(pastas[0], 'outra-coisa', 'só as pastas react-* antigas somem');
      ok(pastas[1].startsWith('react-') && pastas[1] !== path.basename(antiga), pastas[1]);
      // uma marca no arquivo do cache: quem lê o cache serve a marca; quem gerasse de novo, não
      const marca = `\n// lido do cache ${process.pid}\n`;
      await writeFile(path.join(cache, pastas[1], 'react.js'), react + marca);
      const script = `const { prepararVendor } = await import(${JSON.stringify(path.join(ROOT, 'lib', 'tela', 'vendor.js'))});
process.stdout.write((await prepararVendor(${JSON.stringify(cache)})).get('react.js'));`;
      const { stdout } = await promisify(execFile)(process.execPath, ['--input-type=module', '-e', script], { cwd: ROOT, maxBuffer: 1e7 });
      eq(stdout, react + marca);
    });
  });
});

// ── No navegador: o React local de verdade, num iframe isolado como o da tela ──

const ORIGEM = 'http://trilha.localhost';
let navegador: Browser | null = null;
try {
  navegador = await chromium.launch();
} catch (err) {
  if (!(err instanceof Error && err.message.includes("Executable doesn't exist"))) throw err;
}
after(() => navegador?.close());

test('no Chromium, a montagem roda com o import map: renderiza e atualiza o estado depois de um clique', { skip: !navegador && 'Chromium não instalado' }, async () => {
  const { js, erros } = await montar(CONTADOR);
  eq(erros, []);
  const context = await navegador!.newContext();
  try {
    await context.route(`${ORIGEM}/**`, async (route) => {
      const { pathname } = new URL(route.request().url());
      const arquivo = pathname.startsWith('/sandbox/') ? await arquivoSandbox(pathname.slice('/sandbox/'.length)) : null;
      if (!pathname.startsWith('/sandbox/')) return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<!doctype html><body></body>' });
      if (!arquivo) return route.fulfill({ status: 404, body: '' });
      return route.fulfill({ status: 200, contentType: arquivo.tipo, headers: { 'access-control-allow-origin': '*' }, body: arquivo.corpo });
    });
    const page = await context.newPage();
    await page.goto(`${ORIGEM}/`);
    const mapa = JSON.stringify({ imports: Object.fromEntries(Object.entries(IMPORT_MAP).map(([k, v]) => [k, ORIGEM + v])) });
    const csp = `default-src 'none'; script-src 'unsafe-inline' ${ORIGEM}/sandbox/; style-src 'unsafe-inline'; connect-src 'none'`;
    // antes de tudo, um script comum junta os erros (e os avisos do React no console.error)
    const erros = `window.__erros = [];
addEventListener('error', (e) => __erros.push(String(e.message)));
const erroOriginal = console.error;
console.error = (...a) => { __erros.push(a.map(String).join(' ')); erroOriginal(...a); };`;
    // depois da montagem, espera a primeira renderização, clica e espera o estado novo
    const sonda = `const esperar = async (fn) => { for (let i = 0; i < 200; i++) { const v = fn(); if (v) return v; await new Promise((r) => setTimeout(r, 10)); } return null; };
const texto = () => document.querySelector('p')?.textContent;
const antes = await esperar(texto);
document.querySelector('button').click();
const depois = await esperar(() => texto() !== antes && texto());
parent.postMessage({ antes, depois, erros: __erros }, '*');`;
    const doc = `<!doctype html><html><head>
<meta http-equiv="Content-Security-Policy" content="${csp}">
<script>${erros}</script>
<script type="importmap">${mapa}</script>
<script type="module">${js.replace(/<\/(script)/gi, '<\\/$1')}</script>
<script type="module">${sonda}</script>
</head><body><div id="root"></div></body></html>`;
    const r = await page.evaluate((doc) => new Promise((resolve) => {
      const iframe = document.createElement('iframe');
      iframe.setAttribute('sandbox', 'allow-scripts allow-forms');
      addEventListener('message', (e) => { if (e.source === iframe.contentWindow) resolve(e.data); });
      setTimeout(() => resolve('o iframe não respondeu em 5 s'), 5000);
      iframe.srcdoc = doc;
      document.body.append(iframe);
    }), doc);
    eq(r, { antes: 'Cliques: 0', depois: 'Cliques: 1', erros: [] });
  } finally {
    await context.close();
  }
});
