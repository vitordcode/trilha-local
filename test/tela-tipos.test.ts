// Tipos na tela React (tipos: true): os .ts e .tsx do aluno passam pelo tsc 7.0.2 do projeto depois da montagem, e os
// erros saem como no desafio TS ("App.tsx:L:C — <explicação> (TSnnnn: <mensagem>)"). As mensagens daqui são as do tsc
// de verdade, copiadas da saída dele. A falha do tsc (que falta, que quebra, que passa de 10 s) é da trilha: `infra`.
import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { ChallengeResult } from '../lib/runner.d.ts';
import { RUNS_DIR, explicarErroTs } from '../lib/runner.js';
import { construirTela, type ArquivoBuild, type PedidoBuild, type ResultadoBuild } from '../lib/tela/build.js';
import { conferirTsx, explicarErroReact, tiposNoTsc } from '../lib/tela/tipos.js';
import { TIPOS } from '../lib/tipos-tsc.js';
import { desfecho } from '../src/formats/desafio/desfecho.ts';
import { comTipos, montar } from '../src/tela/montagem.ts';

const arq = (nome: string, codigo: string): ArquivoBuild => ({ nome, codigo });

// O main.tsx do template do Vite e um componente com uma prop obrigatória.
const MAIN = `import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
`;
const ITEM = `export interface Tarefa { titulo: string }
interface ItemProps { tarefa: Tarefa }

export default function Item({ tarefa }: ItemProps) {
  return <li>{tarefa.titulo}</li>;
}
`;
const projeto = (app: string, extra: ArquivoBuild[] = []) => [
  arq('index.html', '<div id="root"></div>'), arq('main.tsx', MAIN), arq('App.tsx', app), arq('components/Item.tsx', ITEM),
  arq('index.css', 'body { margin: 0; }\n'), ...extra,
];
const tipar = (app: string, extra: ArquivoBuild[] = []) => construirTela({ arquivos: projeto(app, extra), entrada: 'main.tsx', tipos: true });

type Jsx = 'elemento' | 'atributo';
// A linha esperada: a explicação de React do erro (no lugar `jsx` do JSX) e a mensagem do tsc ao lado.
const linha = (onde: string, codigo: number, mensagem: string, jsx?: Jsx) => {
  const pt = explicarErroReact({ codigo, mensagem }, jsx);
  ok(pt, `sem explicação para TS${codigo}`);
  return `${onde} — ${pt} (TS${codigo}: ${mensagem})`;
};
// Os tipos de uma montagem que deu certo
async function tiposDe(r: Promise<ResultadoBuild>): Promise<string[] | undefined> {
  const feito = await r;
  eq(feito.erros, []);
  eq(feito.infra, undefined);
  ok(feito.js.length > 0, 'a montagem devolve o js junto com os tipos');
  return feito.tipos;
}

test('uma prop obrigatória faltando (<Item /> sem tarefa): TS2741 com App.tsx:L:C e a explicação da prop', async () => {
  const msg = "Property 'tarefa' is missing in type '{}' but required in type 'ItemProps'.";
  const tipos = await tiposDe(tipar("import Item from './components/Item';\n\nexport default function App() {\n  return <ul><Item /></ul>;\n}\n"));
  eq(tipos, [linha('App.tsx:4:15', 2741, msg, 'elemento')]);
  ok(/prop obrigatória/.test(tipos![0]!) && /opcional/.test(tipos![0]!), tipos![0]);
  // fora do JSX, o mesmo código continua com a explicação de sempre (a do objeto)
  eq(explicarErroReact({ codigo: 2741, mensagem: msg }), explicarErroTs(2741));
});

test('uma prop do tipo errado: TS2322 no nome da prop, com a explicação da prop', async () => {
  const tipos = await tiposDe(tipar("import Item from './components/Item';\n\nexport default function App() {\n  return <ul><Item tarefa={42} /></ul>;\n}\n"));
  eq(tipos, [linha('App.tsx:4:20', 2322, "Type 'number' is not assignable to type 'Tarefa'.", 'atributo')]);
  ok(/valor dessa prop/.test(tipos![0]!), tipos![0]);
});

test('onChange={(e) => setTexto(e.target.value)} num <input> não dá erro: o tipo do evento é inferido', async () => {
  const app = "import { useState } from 'react';\n\nexport default function App() {\n  const [texto, setTexto] = useState('');\n  return <input value={texto} onChange={(e) => setTexto(e.target.value)} />;\n}\n";
  eq(await tiposDe(tipar(app)), []);
});

test('useState([]) seguido de push de um objeto: o erro do never[], com a explicação do useState<Tarefa[]>', async () => {
  const app = `import { useState } from 'react';

export default function App() {
  const [tarefas, setTarefas] = useState([]);
  function adicionar() {
    tarefas.push({ titulo: 'nova' });
    setTarefas([...tarefas, { titulo: 'outra' }]);
  }
  return <button onClick={adicionar}>{tarefas.length}</button>;
}
`;
  const tipos = await tiposDe(tipar(app));
  eq(tipos, [
    linha('App.tsx:6:18', 2345, "Argument of type '{ titulo: string; }' is not assignable to parameter of type 'never'."),
    linha('App.tsx:7:17', 2322, "Type '{ titulo: string; }' is not assignable to type 'never'."),
    linha('App.tsx:7:29', 2322, "Type '{ titulo: string; }' is not assignable to type 'never'."),
  ]);
  for (const l of tipos!) ok(/never\[\]/.test(l) && /useState<Tarefa\[\]>\(\[\]\)/.test(l), l);
  // um 2322 qualquer fica com a explicação de sempre; e o desafio TS (explicarErroTs, que só olha o código) não fala do
  // never[]: lá o never costuma ser o default de um switch completo
  eq(explicarErroReact({ codigo: 2322, mensagem: "Type 'string' is not assignable to type 'number'." }), explicarErroTs(2322));
  ok(!/never/.test(explicarErroTs(2322)! + explicarErroTs(2345)!));
});

// As explicações novas, cada uma num erro de verdade do tsc 7.0.2.
test('TS2786: uma função que não devolve JSX usada como componente', async () => {
  const app = 'function Resumo() {\n  return { total: 3 };\n}\n\nexport default function App() {\n  return <main><Resumo /></main>;\n}\n';
  const msg = "'Resumo' cannot be used as a JSX component. Its type '() => { total: number; }' is not a valid JSX element type. Type '() => { total: number; }' is not assignable to type '(props: any) => Promise<ReactNode> | ReactNode'. Type '{ total: number; }' is not assignable to type 'Promise<ReactNode> | ReactNode'.";
  const tipos = await tiposDe(tipar(app));
  eq(tipos, [linha('App.tsx:6:17', 2786, msg, 'elemento')]);
  ok(/componente/.test(explicarErroTs(2786) ?? '') && /return/.test(explicarErroTs(2786) ?? ''), explicarErroTs(2786));
});

test('TS2769: nenhuma sobrecarga aceita (addEventListener com o tipo de evento errado)', async () => {
  const app = `import { useEffect } from 'react';

export default function App() {
  useEffect(() => {
    document.addEventListener('keydown', (e: MouseEvent) => console.log(e.clientX));
  }, []);
  return <main />;
}
`;
  const msg = "No overload matches this call. The last overload gave the following error. Argument of type '(e: MouseEvent) => void' is not assignable to parameter of type 'EventListenerOrEventListenerObject'. Type '(e: MouseEvent) => void' is not assignable to type 'EventListener'. Types of parameters 'e' and 'evt' are incompatible. Type 'Event' is missing the following properties from type 'MouseEvent': altKey, button, buttons, clientX, and 23 more.";
  eq(await tiposDe(tipar(app)), [linha('App.tsx:5:42', 2769, msg)]);
  ok(/sobrecarga/.test(explicarErroTs(2769) ?? ''), explicarErroTs(2769));
});

test('TS2353: um campo a mais no objeto literal (feita numa Tarefa que não tem)', async () => {
  const app = "import { useState } from 'react';\nimport type { Tarefa } from './components/Item';\n\nexport default function App() {\n  const [tarefas] = useState<Tarefa[]>([{ titulo: 'a', feita: false }]);\n  return <p>{tarefas.length}</p>;\n}\n";
  eq(await tiposDe(tipar(app)), [linha('App.tsx:5:56', 2353, "Object literal may only specify known properties, and 'feita' does not exist in type 'Tarefa'.")]);
  ok(/não declara/.test(explicarErroTs(2353) ?? ''), explicarErroTs(2353));
});

test('TS7031: as props desestruturadas sem tipo', async () => {
  const app = 'function Titulo({ texto }) {\n  return <h1>{texto}</h1>;\n}\n\nexport default function App() {\n  return <Titulo texto="Tarefas" />;\n}\n';
  eq(await tiposDe(tipar(app)), [linha('App.tsx:1:19', 7031, "Binding element 'texto' implicitly has an 'any' type.")]);
  ok(/desestruturad/.test(explicarErroTs(7031) ?? '') && /ItemProps/.test(explicarErroTs(7031) ?? ''), explicarErroTs(7031));
});

test('TS2686: React.useState sem importar o React', async () => {
  const app = 'export default function App() {\n  const [n, setN] = React.useState(0);\n  return <button onClick={() => setN(n + 1)}>{n}</button>;\n}\n';
  const tipos = await tiposDe(tipar(app));
  eq(tipos, [linha('App.tsx:2:21', 2686, "'React' refers to a UMD global, but the current file is a module. Consider adding an import instead.")]);
  ok(tipos![0]!.includes("import { useState } from 'react'"), tipos![0]);
});

test('TS1484: um tipo do React num import comum — na tela, a explicação fala da montagem, não do Node', async () => {
  const app = "import { useState, ChangeEvent } from 'react';\n\nexport default function App() {\n  const [texto, setTexto] = useState('');\n  function mudar(e: ChangeEvent<HTMLInputElement>) {\n    setTexto(e.target.value);\n  }\n  return <input value={texto} onChange={mudar} />;\n}\n";
  const tipos = await tiposDe(tipar(app));
  eq(tipos, [linha('App.tsx:1:20', 1484, "'ChangeEvent' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled.")]);
  ok(/import type/.test(tipos![0]!) && /montagem/.test(tipos![0]!) && !/Node/.test(tipos![0]!.split(' (TS')[0]!), tipos![0]);
});

test('children: conteúdo entre as tags de um componente que não declara children (TS2322 e TS2559)', async () => {
  const app = `import Item from './components/Item';

function Cartao({ titulo }: { titulo?: string }) {
  return <section>{titulo}</section>;
}

export default function App() {
  return (
    <main>
      <Item tarefa={{ titulo: 'a' }}>texto</Item>
      <Cartao>conteúdo</Cartao>
    </main>
  );
}
`;
  const tipos = await tiposDe(tipar(app));
  eq(tipos, [
    linha('App.tsx:10:8', 2322, "Type '{ tarefa: { titulo: string; }; children: string; }' is not assignable to type 'IntrinsicAttributes & ItemProps'. Property 'children' does not exist on type 'IntrinsicAttributes & ItemProps'.", 'elemento'),
    linha('App.tsx:11:8', 2559, "Type '{ children: string; }' has no properties in common with type 'IntrinsicAttributes & { titulo?: string | undefined; }'.", 'elemento'),
  ]);
  for (const l of tipos!) ok(l.includes('children: ReactNode'), l);
});

test('uma prop que o componente não tem: TS2322 com IntrinsicAttributes', async () => {
  const app = "import Item from './components/Item';\n\nexport default function App() {\n  return <ul><Item tarefa={{ titulo: 'a' }} feita /></ul>;\n}\n";
  const tipos = await tiposDe(tipar(app));
  eq(tipos, [linha('App.tsx:4:45', 2322, "Type '{ tarefa: { titulo: string; }; feita: true; }' is not assignable to type 'IntrinsicAttributes & ItemProps'. Property 'feita' does not exist on type 'IntrinsicAttributes & ItemProps'.", 'atributo')]);
  ok(/não tem essa prop/.test(tipos![0]!), tipos![0]);
});

test('um objeto no meio do JSX: TS2322 com ReactNode', async () => {
  const app = "import type { Tarefa } from './components/Item';\n\nexport default function App() {\n  const tarefa: Tarefa = { titulo: 'a' };\n  return <p>{tarefa}</p>;\n}\n";
  const tipos = await tiposDe(tipar(app));
  eq(tipos, [linha('App.tsx:5:13', 2322, "Type 'Tarefa' is not assignable to type 'ReactNode'.")]);
  ok(/tarefa\.titulo/.test(tipos![0]!) && /map/.test(tipos![0]!), tipos![0]);
  // a lista de objetos no JSX: a mensagem desce até o item, e termina no mesmo ReactNode
  const lista = "import type { Tarefa } from './components/Item';\n\nexport default function App() {\n  const tarefas: Tarefa[] = [{ titulo: 'a' }];\n  return <ul>{tarefas}</ul>;\n}\n";
  eq(await tiposDe(tipar(lista)), [linha('App.tsx:5:14', 2322, "Type 'Tarefa[]' is not assignable to type 'ReactNode'. Type 'Tarefa[]' is not assignable to type 'Iterable<ReactNode>'. The types returned by '[Symbol.iterator]().next(...)' are incompatible between these types. Type 'IteratorResult<Tarefa, undefined>' is not assignable to type 'IteratorResult<ReactNode, any>'. Type 'IteratorYieldResult<Tarefa>' is not assignable to type 'IteratorResult<ReactNode, any>'. Type 'IteratorYieldResult<Tarefa>' is not assignable to type 'IteratorYieldResult<ReactNode>'. Type 'Tarefa' is not assignable to type 'ReactNode'.")]);
  eq(explicarErroReact({ codigo: 2322, mensagem: "Type 'Tarefa[]' is not assignable to type 'ReactNode'. Type 'Tarefa' is not assignable to type 'ReactNode'." }), explicarErroReact({ codigo: 2322, mensagem: "Type 'Tarefa' is not assignable to type 'ReactNode'." }));
});

// ── Fix round 1: os enganos clássicos, cada um com a explicação dele (texto real do tsc 7.0.2) ──
const HTML_ATRIBUTO = 'essa tag não tem um atributo com esse nome: no JSX, os atributos usam os nomes do DOM, em camelCase (como className, htmlFor e onClick), e não os do HTML; confira o nome, e veja o que o tsc sugere, quando sugere (Did you mean …?)';
const FUNCAO_NO_JSX = 'uma função não aparece na tela: para mostrar o que ela devolve, chame-a entre as chaves, com os parênteses (e os argumentos); se ela é um componente, use-a como tag, entre < e />';
const ORIGEM_NEVER = 'quase sempre ele vem de um array criado vazio sem tipo, como o de useState([]), que vira never[]: diga o tipo dos itens, como em useState<Tarefa[]>([]). No default de um switch que confere todos os casos, ele quer dizer que sobrou um valor sem case';
const pt = (onde: string, explicacao: string, codigo: number, mensagem: string) => `${onde} — ${explicacao} (TS${codigo}: ${mensagem})`;
const comTag = (jsx: string) => `export default function App() {\n  return ${jsx};\n}\n`;

test('um atributo que a tag do HTML não tem (class, for, onclick, um nome inventado, o viewbox do SVG): a explicação do nome, não a do valor', async () => {
  const casos: [string, string, string, string][] = [
    ['<div class="caixa">oi</div>', 'App.tsx:2:15', 'class', "Type '{ class: string; children: string; }' is not assignable to type 'DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement>'. Property 'class' does not exist on type 'DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement>'. Did you mean 'className'?"],
    ['<label for="nome">Nome</label>', 'App.tsx:2:17', 'for', "Type '{ for: string; children: string; }' is not assignable to type 'DetailedHTMLProps<LabelHTMLAttributes<HTMLLabelElement>, HTMLLabelElement>'. Property 'for' does not exist on type 'DetailedHTMLProps<LabelHTMLAttributes<HTMLLabelElement>, HTMLLabelElement>'. Did you mean 'htmlFor'?"],
    ['<button onclick={() => {}}>ok</button>', 'App.tsx:2:18', 'onclick', "Type '{ onclick: () => void; children: string; }' is not assignable to type 'DetailedHTMLProps<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>'. Property 'onclick' does not exist on type 'DetailedHTMLProps<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>'. Did you mean 'onClick'?"],
    ['<input valor="x" />', 'App.tsx:2:17', 'valor', "Type '{ valor: string; }' is not assignable to type 'DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>'. Property 'valor' does not exist on type 'DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>'."],
    ['<svg viewbox="0 0 10 10" />', 'App.tsx:2:15', 'viewbox', "Type '{ viewbox: string; }' is not assignable to type 'SVGProps<SVGSVGElement>'. Property 'viewbox' does not exist on type 'SVGProps<SVGSVGElement>'. Did you mean 'viewBox'?"],
  ];
  for (const [jsx, onde, , mensagem] of casos) eq(await tiposDe(tipar(comTag(jsx))), [pt(onde, HTML_ATRIBUTO, 2322, mensagem)], jsx);
  // a explicação não entrega a resposta: o nome certo só vem quando o próprio tsc sugere (o value do <input valor>, não)
  ok(!/\bvalue\b/.test(HTML_ATRIBUTO));
  // o valor errado num atributo que existe continua com a explicação do valor
  eq(await tiposDe(tipar(comTag('<img src={42} alt="" />'))), [linha('App.tsx:2:15', 2322, "Type 'number' is not assignable to type 'string'.", 'atributo')]);
  ok(/valor dessa prop/.test(explicarErroReact({ codigo: 2322, mensagem: "Type 'number' is not assignable to type 'string'." }, 'atributo') ?? ''));
});

test('uma função no meio do JSX (sem chamar, ou um componente sem a tag): a explicação da função, não a do objeto', async () => {
  const casos: [string, string, string][] = [
    ['export default function App() {\n  const mostrar = () => <b>oi</b>;\n  return <p>{mostrar}</p>;\n}\n', 'App.tsx:3:14', "Type '() => React.JSX.Element' is not assignable to type 'ReactNode'."],
    ["function saudacao() {\n  return 'oi';\n}\nexport default function App() {\n  return <p>{saudacao}</p>;\n}\n", 'App.tsx:5:14', "Type '() => string' is not assignable to type 'ReactNode'."],
    ["import Item from './components/Item';\nexport default function App() {\n  return <ul>{Item}</ul>;\n}\n", 'App.tsx:3:15', "Type '({ tarefa }: ItemProps) => Element' is not assignable to type 'ReactNode'."],
    ["export default function App() {\n  const nome = 'ana';\n  return <p>{nome.toUpperCase}</p>;\n}\n", 'App.tsx:3:14', "Type '() => string' is not assignable to type 'ReactNode'."],
    ['export default function App() {\n  const somar = (a: number, b: number) => a + b;\n  return <p>{somar}</p>;\n}\n', 'App.tsx:3:14', "Type '(a: number, b: number) => number' is not assignable to type 'ReactNode'."],
  ];
  for (const [app, onde, mensagem] of casos) eq(await tiposDe(tipar(app)), [pt(onde, FUNCAO_NO_JSX, 2322, mensagem)], app);
  // a função opcional (a prop de callback com ?): a mensagem desce até a função, e a explicação vem dela
  const opcional = 'function Cartao({ aoClicar }: { aoClicar?: () => void }) {\n  return <p>{aoClicar}</p>;\n}\nexport default function App() {\n  return <Cartao />;\n}\n';
  eq(await tiposDe(tipar(opcional)), [pt('App.tsx:2:13', FUNCAO_NO_JSX, 2322, "Type '(() => void) | undefined' is not assignable to type 'ReactNode'. Type '() => void' is not assignable to type 'ReactNode'.")]);
  // o objeto continua com a explicação do objeto, mesmo num tipo que começa por parêntese
  const OBJETO = 'esse valor não pode aparecer no JSX, porque um objeto não vira texto na tela: mostre um campo dele (como {tarefa.titulo}), ou transforme a lista em elementos com map';
  const mista = "export default function App() {\n  const itens = ['a', { titulo: 'b' }];\n  return <ul>{itens}</ul>;\n}\n";
  eq(await tiposDe(tipar(mista)), [pt('App.tsx:3:14', OBJETO, 2322, "Type '(string | { titulo: string; })[]' is not assignable to type 'ReactNode'. Type '(string | { titulo: string; })[]' is not assignable to type 'Iterable<ReactNode>'. The types returned by '[Symbol.iterator]().next(...)' are incompatible between these types. Type 'IteratorResult<string | { titulo: string; }, undefined>' is not assignable to type 'IteratorResult<ReactNode, any>'. Type 'IteratorYieldResult<string | { titulo: string; }>' is not assignable to type 'IteratorResult<ReactNode, any>'. Type 'IteratorYieldResult<string | { titulo: string; }>' is not assignable to type 'IteratorYieldResult<ReactNode>'. Type 'string | { titulo: string; }' is not assignable to type 'ReactNode'. Type '{ titulo: string; }' is not assignable to type 'ReactNode'.")]);
  ok(/tarefa\.titulo/.test(explicarErroReact({ codigo: 2322, mensagem: "Type '{ titulo: string; }' is not assignable to type 'ReactNode'." }) ?? ''));
});

test('o never: o campo de um item de useState([]) (TS2339) e o default de um switch completo, cada causa na explicação', async () => {
  const map = "import { useState } from 'react';\nexport default function App() {\n  const [tarefas] = useState([]);\n  return <ul>{tarefas.map((t) => <li key={t.id}>{t.titulo}</li>)}</ul>;\n}\n";
  eq(await tiposDe(tipar(map)), [
    pt('App.tsx:4:45', `o valor é do tipo never, que não tem campos: ${ORIGEM_NEVER}`, 2339, "Property 'id' does not exist on type 'never'."),
    pt('App.tsx:4:52', `o valor é do tipo never, que não tem campos: ${ORIGEM_NEVER}`, 2339, "Property 'titulo' does not exist on type 'never'."),
  ]);
  const sw = "type S = 'a' | 'b';\nfunction rotulo(s: S): string {\n  switch (s) {\n    case 'a': return 'A';\n    default: { const nunca: never = s; return nunca; }\n  }\n}\nexport default function App() {\n  return <p>{rotulo('a')}</p>;\n}\n";
  eq(await tiposDe(tipar(sw)), [pt('App.tsx:5:22', `nada cabe no tipo never: ${ORIGEM_NEVER}`, 2322, `Type '"b"' is not assignable to type 'never'.`)]);
  // um 2339 qualquer continua com a explicação de sempre
  eq(explicarErroReact({ codigo: 2339, mensagem: "Property 'nome' does not exist on type 'Tarefa'." }), explicarErroTs(2339));
});

// O spread { ...t } de um item de useState([]) sem tipo (o código inicial do ts-03 L2-t1): o tsc 7.0.2 diz só
// "Spread types may only be created from object types.", sem o tipo; numa tela, o never é a causa de quase sempre.
test('TS2698: o spread de um item never (useState([]) sem tipo) na tela; no desafio TS, a explicação das causas de sempre', async () => {
  const app = "import { useState } from 'react';\nexport default function App() {\n  const [tarefas] = useState([]);\n  const feitas = tarefas.map((t) => ({ ...t, feita: true }));\n  return <p>{feitas.length}</p>;\n}\n";
  const spread = 'Spread types may only be created from object types.';
  const tipos = await tiposDe(tipar(app));
  eq(tipos, [linha('App.tsx:4:40', 2698, spread)]);
  ok(/never\[\]/.test(tipos![0]!) && /useState<Tarefa\[\]>\(\[\]\)/.test(tipos![0]!), tipos![0]);
  // no desafio TS, sem o React: as causas de sempre (o tsc 7.0.2 dá o 2698 para número, texto, booleano, unknown e never)
  const geral = explicarErroTs(2698) ?? '';
  ok(/objeto/.test(geral) && /unknown/.test(geral) && !/useState/.test(geral), geral);
});

test('TS2561 (o campo com o nome quase certo) e TS2739/TS2740 (faltam vários campos, ou várias props)', async () => {
  const T2561 = 'o objeto tem um campo que o tipo não declara, e o nome parece um erro de digitação: confira o nome que o tsc sugere (Did you mean to write …?)';
  const T2739 = 'faltam propriedades obrigatórias no objeto: a mensagem do tsc lista quais';
  const T2740 = 'faltam propriedades obrigatórias no objeto: a mensagem do tsc lista as primeiras e conta as outras (and … more)';
  const PROPS = 'faltam props obrigatórias do componente: passe-as na tag (a mensagem do tsc lista quais), ou, se alguma pode faltar, deixe-a opcional na interface das props (nome?: tipo)';
  eq(explicarErroTs(2561), T2561);
  eq(explicarErroTs(2739), T2739);
  eq(explicarErroTs(2740), T2740);
  eq(await tiposDe(tipar(comTag("<p style={{ colour: 'red' }}>oi</p>"))), [
    pt('App.tsx:2:22', T2561, 2561, "Object literal may only specify known properties, but 'colour' does not exist in type 'Properties<string | number, string & {}>'. Did you mean to write 'color'?"),
  ]);
  const objeto = "import type { Tarefa } from './components/Item';\nexport const t: Tarefa = { titlo: 'a' };\nexport default function App() {\n  return <p>{t.titulo}</p>;\n}\n";
  eq(await tiposDe(tipar(objeto)), [pt('App.tsx:2:28', T2561, 2561, "Object literal may only specify known properties, but 'titlo' does not exist in type 'Tarefa'. Did you mean to write 'titulo'?")]);
  const cartao = arq('components/Cartao.tsx', 'export interface CartaoProps { titulo: string; texto: string }\nexport default function Cartao({ titulo, texto }: CartaoProps) {\n  return <section><h2>{titulo}</h2><p>{texto}</p></section>;\n}\n');
  const semProps = "import Cartao, { type CartaoProps } from './components/Cartao';\nexport const vazio: CartaoProps = {};\nexport default function App() {\n  return <main><Cartao /></main>;\n}\n";
  eq(await tiposDe(tipar(semProps, [cartao])), [
    pt('App.tsx:2:14', T2739, 2739, "Type '{}' is missing the following properties from type 'CartaoProps': titulo, texto"),
    pt('App.tsx:4:17', PROPS, 2739, "Type '{}' is missing the following properties from type 'CartaoProps': titulo, texto"),
  ]);
  const grande = "interface P { a: number; b: number; c: number; d: number; e: number; f: number }\nexport const g: P = {};\nfunction Grande(p: P) {\n  return <p>{p.a}</p>;\n}\nexport default function App() {\n  return <Grande />;\n}\n";
  eq(await tiposDe(tipar(grande)), [
    pt('App.tsx:2:14', T2740, 2740, "Type '{}' is missing the following properties from type 'P': a, b, c, d, and 2 more."),
    pt('App.tsx:7:11', PROPS, 2740, "Type '{}' is missing the following properties from type 'P': a, b, c, d, and 2 more."),
  ]);
});

test('o evento com o tipo errado no onChange: TS2322 no nome da prop, com o resto da mensagem do tsc junto', async () => {
  const app = "import { useState } from 'react';\n\nexport default function App() {\n  const [texto, setTexto] = useState('');\n  return <input value={texto} onChange={(e: string) => setTexto(e)} />;\n}\n";
  eq(await tiposDe(tipar(app)), [linha('App.tsx:5:31', 2322, "Type '(e: string) => void' is not assignable to type 'ChangeEventHandler<HTMLInputElement, HTMLInputElement>'. Types of parameters 'e' and 'event' are incompatible. Type 'ChangeEvent<HTMLInputElement, HTMLInputElement>' is not assignable to type 'string'.", 'atributo')]);
});

test('o erro num arquivo de pasta sai com o caminho dele (components/Item.tsx:L:C)', async () => {
  const item = ITEM.replace('{tarefa.titulo}', '{tarefa.nome}');
  const r = await construirTela({ arquivos: [...projeto("import Item from './components/Item';\n\nexport default function App() {\n  return <ul><Item tarefa={{ titulo: 'a' }} /></ul>;\n}\n").filter((a) => a.nome !== 'components/Item.tsx'), arq('components/Item.tsx', item)], entrada: 'main.tsx', tipos: true });
  eq(r.tipos, [`components/Item.tsx:5:22 — ${explicarErroTs(2339)} (TS2339: Property 'nome' does not exist on type 'Tarefa'.)`]);
});

// ── Quando o tsc roda ──

test('sem tipos: true, o tsc não roda (nem com erro de tipo), e o resultado não tem o campo tipos', async () => {
  const r = await construirTela({ arquivos: projeto("import Item from './components/Item';\n\nexport default function App() {\n  return <ul><Item /></ul>;\n}\n"), entrada: 'main.tsx' });
  eq(r.erros, []);
  ok(!('tipos' in r), JSON.stringify(Object.keys(r)));
});

test('com erro de montagem, o aluno vê o erro da montagem, e o tsc não roda', async () => {
  // a tag sem fechar e, na mesma tela, um erro de tipo: só a montagem aparece
  const r = await tipar("import Item from './components/Item';\n\nexport default function App() {\n  return <ul><Item /></ul>;\n}\nconst x: number = 'um';\nexport const quebrado = <p>oi;\n");
  eq(r.js, '');
  eq(r.tipos, undefined);
  eq(r.infra, undefined);
  eq(r.erros.length, 1);
  ok(/^App\.tsx:7:\d+ — erro de sintaxe/.test(r.erros[0]!), r.erros[0]);
});

// TRILHA_TSC (só dos testes) troca o caminho do tsc, como em test/runner.test.ts.
async function comTsc<T>(caminho: string, fn: () => Promise<T>): Promise<T> {
  const antes = process.env.TRILHA_TSC;
  process.env.TRILHA_TSC = caminho;
  try {
    return await fn();
  } finally {
    if (antes === undefined) delete process.env.TRILHA_TSC;
    else process.env.TRILHA_TSC = antes;
  }
}
const CERTO = "import Item from './components/Item';\n\nexport default function App() {\n  return <ul><Item tarefa={{ titulo: 'a' }} /></ul>;\n}\n";

test('uma tela com tipos sem nenhum .ts ou .tsx: tipos vazio, sem chamar o tsc', async () => {
  const jsx = [arq('main.jsx', "import App from './App';\nconsole.log(App);\n"), arq('App.jsx', 'export default () => <p>oi</p>;\n')];
  await comTsc(path.join(tmpdir(), 'nao-existe-' + randomUUID(), 'tsc'), async () => {
    const r = await construirTela({ arquivos: jsx, entrada: 'main.jsx', tipos: true });
    eq(r.erros, []);
    eq(r.tipos, []);
  });
});

test('o tsc que falta, que quebra ou que passa do tempo: infra (falha da trilha), sem js e sem tipos', async () => {
  await comTsc(path.join(tmpdir(), 'nao-existe-' + randomUUID(), 'tsc'), async () => {
    eq(await tipar(CERTO), { js: '', css: '', erros: [], infra: 'O TypeScript (tsc) não está instalado: rode npm install na pasta da trilha.' });
  });
  await comTsc(path.join(import.meta.dirname, 'fixtures', 'tsc-quebrado.ts'), async () => {
    eq(await tipar(CERTO), { js: '', css: '', erros: [], infra: 'Não consegui conferir os tipos com o tsc: Error: o tsc quebrou' });
  });
  // TRILHA_LIMITE_TSC_MS (lido a cada conferência) troca os 10 s, como o TRILHA_LIMITE_TAILWIND_MS
  await comTsc(path.join(import.meta.dirname, 'fixtures', 'tsc-lento.ts'), async () => {
    process.env.TRILHA_LIMITE_TSC_MS = '150';
    try {
      const t0 = performance.now();
      eq(await tipar(CERTO), { js: '', css: '', erros: [], infra: 'Tempo esgotado (150 ms) na conferência de tipos: o tsc não terminou. Tente de novo.' });
      ok(performance.now() - t0 < 1000, `${performance.now() - t0} ms`);
    } finally {
      delete process.env.TRILHA_LIMITE_TSC_MS;
    }
  });
  // e o limite volta a ser o normal
  eq(await tiposDe(tipar(CERTO)), []);
});

// ── Só os arquivos do exercício e os tipos do React ──
// O rolldown apaga o import type sem resolver, e o tsc o seguiria até um arquivo de fora. Duas camadas, como o
// Tailwind na montagem: antes do tsc, cada referência que só ele segue passa pelas regras dos imports da montagem (o
// erro sai com a posição); depois, tudo o que o tsc leu tem de estar na pasta da execução, nos tipos do React
// (@types/react, @types/react-dom e o csstype) ou nas libs do TypeScript. Senão, nenhuma linha do tsc chega ao aluno.
const ROOT = path.resolve(import.meta.dirname, '..');
const SO_REACT = 'só dá para importar os seus arquivos e o react';
const LEU_DE_FORA = "A conferência de tipos parou: o tsc leu um arquivo de fora do exercício. Os tipos só podem vir dos seus arquivos e do react: confira os import type, os import('…') dentro dos tipos e os /// <reference>.";
// "App.tsx:L:C" do começo de `trecho` (o texto entre aspas, com a aspa) no código
function onde(nome: string, codigo: string, trecho: string): string {
  const i = codigo.indexOf(trecho);
  ok(i >= 0, trecho);
  const antes = codigo.slice(0, i);
  return `${nome}:${antes.split('\n').length}:${i - antes.lastIndexOf('\n')}`;
}
const recusa = (nome: string, codigo: string, trecho: string, oQue: string, porque: string, especificador: string) =>
  `${onde(nome, codigo, trecho)} — ${oQue} ${porque} (Could not resolve '${especificador}' in ${nome})`;
const SAI = `sai da pasta do exercício: ${SO_REACT}`;
const NAO_PERMITIDO = `não é permitido: ${SO_REACT}`;
const comApp = (linha: string) => `${linha}\nexport default function App() {\n  return <p>oi</p>;\n}\n`;

test('import type, export type, import() nos tipos e import x = require() de fora: o erro da montagem, com a posição, sem rodar o tsc', async () => {
  const casos: [string, string][] = [
    ["import type { ResultadoBuild } from '../../lib/tela/build.js';", '../../lib/tela/build.js'],
    ["import type { ResultadoBuild } from '../../lib/tela/build.d.ts';", '../../lib/tela/build.d.ts'],
    ["import type { VerifyCtx } from '../../src/formats/types.ts';", '../../src/formats/types.ts'],
    ["import type { ResultadoBuild } from '../../../../lib/tela/build.js';", '../../../../lib/tela/build.js'],
    ["import { type ResultadoBuild } from '../../lib/tela/build.js';", '../../lib/tela/build.js'],
    ["export type { ResultadoBuild } from '../../lib/tela/build.js';", '../../lib/tela/build.js'],
    ["export type * from '../../lib/tela/build.js';", '../../lib/tela/build.js'],
    ["type T = import('../../lib/runner.js').ChallengeResult;", '../../lib/runner.js'],
    ["type T = typeof import('../../lib/runner-ts.js');", '../../lib/runner-ts.js'],
    ["import type R = require('../../lib/runner.js');", '../../lib/runner.js'],
    ["declare module '../../lib/runner.js' { interface ChallengeResult { x: 1 } }", '../../lib/runner.js'],
  ];
  // sem um tsc instalado: a recusa vem antes dele
  await comTsc(path.join(tmpdir(), 'nao-existe-' + randomUUID(), 'tsc'), async () => {
    for (const [linha, especificador] of casos) {
      const app = comApp(linha);
      eq(await tipar(app), { js: '', css: '', erros: [recusa('App.tsx', app, `'${especificador}'`, `o import de '${especificador}'`, SAI, especificador)] }, linha);
    }
    // o caminho absoluto e um pacote que não é o React
    const absoluto = `${ROOT}/lib/tela/build.js`;
    for (const especificador of [absoluto, 'csstype', '@types/react']) {
      const app = comApp(`import type { X } from '${especificador}';`);
      eq((await tipar(app)).erros, [recusa('App.tsx', app, `'${especificador}'`, `o import de '${especificador}'`, NAO_PERMITIDO, especificador)], especificador);
    }
    // num arquivo que a montagem nem alcança (o tsc confere todos os .ts e .tsx da pasta), e numa pasta
    const solto = "import type { ChallengeResult } from '../../../lib/runner.js';\nexport type R = ChallengeResult;\n";
    eq((await tipar(CERTO, [arq('components/solto.ts', solto)])).erros, [
      recusa('components/solto.ts', solto, "'../../../lib/runner.js'", "o import de '../../../lib/runner.js'", SAI, '../../../lib/runner.js'),
    ]);
    // o import() com um template sem ${} (o tsc o segue como um texto): o erro com a posição da crase
    const template = 'export const m = import(`../../../lib/runner.js`);\nexport type R = Awaited<typeof m>;\n';
    eq((await tipar(CERTO, [arq('components/solto.ts', template)])).erros, [
      recusa('components/solto.ts', template, '`../../../lib/runner.js`', "o import de '../../../lib/runner.js'", SAI, '../../../lib/runner.js'),
    ]);
    // com ${}, o caminho só existe quando o código roda: o tsc não segue, e não há o que conferir antes
    const montado = "const pasta = 'x';\nexport const m = import(`./${pasta}.js`);\n";
    eq((await tipar(CERTO, [arq('components/solto.ts', montado)])).erros, []);
  });
});

test('/// <reference path> e <reference types>, e o @jsxImportSource: as mesmas regras; <reference lib> vale', async () => {
  await comTsc(path.join(tmpdir(), 'nao-existe-' + randomUUID(), 'tsc'), async () => {
    const path1 = '/// <reference path="../../lib/tela/build.d.ts" />';
    let app = comApp(path1);
    eq((await tipar(app)).erros, [recusa('App.tsx', app, '"../../lib/tela/build.d.ts"', `o ${path1}`, SAI, '../../lib/tela/build.d.ts')]);
    const absoluto = `/// <reference path="${ROOT}/lib/tela/build.d.ts" />`;
    app = comApp(absoluto);
    eq((await tipar(app)).erros, [recusa('App.tsx', app, `"${ROOT}/lib/tela/build.d.ts"`, `o ${absoluto}`, NAO_PERMITIDO, `${ROOT}/lib/tela/build.d.ts`)]);
    const node = '/// <reference types="node" />';
    app = comApp(node);
    eq((await tipar(app)).erros, [recusa('App.tsx', app, '"node"', `o ${node}`, NAO_PERMITIDO, 'node')]);
    // o path sem ./ também conta a partir da pasta do arquivo
    const semPonto = '/// <reference path="nao-existe.d.ts" />';
    app = comApp(semPonto);
    eq((await tipar(app)).erros, [`${onde('App.tsx', app, '"nao-existe.d.ts"')} — o ${semPonto} não achou o arquivo: confira o nome e a pasta, contando a partir da pasta de App.tsx (Could not resolve './nao-existe.d.ts' in App.tsx)`]);
    // um .tsx sem JSX (a montagem não gera o import do runtime) com outro @jsxImportSource
    const pragma = '/** @jsxImportSource preact */\nexport const n = 1;\n';
    eq((await tipar(CERTO, [arq('extra.tsx', pragma)])).erros, [
      recusa('extra.tsx', pragma, 'preact', 'o @jsxImportSource preact', NAO_PERMITIDO, 'preact/jsx-runtime'),
    ]);
  });
  // o que vale: os tipos do React, os arquivos do aluno e as libs do TypeScript
  const valem = [
    "import type { ReactNode } from 'react';\nexport const r: ReactNode = null;",
    "import type { Root } from 'react-dom/client';\nexport let raiz: Root | undefined;",
    "import type { Tarefa } from './components/Item';\nexport const t: Tarefa = { titulo: 'a' };",
    "export type T = import('./components/Item').Tarefa;",
    '/// <reference lib="es2024" />',
    '/// <reference types="react" />',
    '/// <reference path="components/Item.tsx" />',
    '/** @jsxImportSource react */',
  ];
  for (const linha of valem) eq(await tiposDe(tipar(comApp(linha))), [], linha);
});

test('depois do tsc: o que ele leu fora da pasta, dos tipos do React e das libs do TypeScript para tudo, sem nenhuma linha do tsc', async () => {
  // tiposNoTsc é a conferência sem a primeira camada: o tsc segue as referências, e só a lista do que ele leu barra
  const deFora = [
    "import type { ResultadoBuild } from '../../lib/tela/build.js';\nexport const r: ResultadoBuild = 1;",
    "import type { ResultadoBuild } from '../../lib/tela/build.d.ts';\nexport const r: ResultadoBuild = 1;",
    "import type { VerifyCtx } from '../../src/formats/types.ts';\nexport const r: VerifyCtx = 1;",
    `import type { ResultadoBuild } from '${ROOT}/lib/tela/build.js';\nexport const r: ResultadoBuild = 1;`,
    "type T = import('../../lib/runner.js').ChallengeResult;\nexport const r: T = 1;",
    '/// <reference path="../../lib/tela/build.d.ts" />\nexport const r: number = 1;',
    '/// <reference types="node" />\nexport const r: NodeJS.Process = 1;',
    // sem a barreira, o tsc diria "Property 'x' is missing in type '{ logs: never[]; }' but required in type 'ChallengeResult'"
    "import type { ChallengeResult } from '../../lib/runner.js';\ndeclare module '../../lib/runner.js' { interface ChallengeResult { x: 1 } }\nexport const r: ChallengeResult = { logs: [] };",
  ];
  const nome = `Fora${process.pid}${Date.now()}.tsx`;
  for (const app of deFora) {
    const r = await tiposNoTsc([arq(nome, app)]);
    eq(r, { erros: [LEU_DE_FORA] }, app);
    // nem caminho da máquina, nem texto dos tipos de fora
    ok(!JSON.stringify(r).includes(ROOT) && !/ResultadoBuild|ChallengeResult|VerifyCtx|NodeJS/.test(JSON.stringify(r)), JSON.stringify(r));
  }
  // o declare module '…' sozinho não lê nada: o tsc 7.0.2 só aumenta um módulo que já está no programa (TS2664)
  const aumento = "declare module '../../lib/runner.js' { interface ChallengeResult { x: 1 } }\nexport {};";
  eq(await tiposNoTsc([arq(nome, aumento)]), { tipos: [`${nome}:1:16 — TS2664: Invalid module name in augmentation, module '../../lib/runner.js' cannot be found.`] });
  // o projeto com o React (react, react-dom/client, csstype) e as libs do TypeScript passa
  eq(await tiposNoTsc(projeto(CERTO)), { tipos: [] });
  // e nada sobra em .runs/
  for (const pasta of await readdir(RUNS_DIR).catch(() => [])) {
    const dentro = await readdir(path.join(RUNS_DIR, pasta), { recursive: true }).catch((): string[] => []);
    ok(!dentro.includes(nome), `sobrou ${pasta}`);
  }
});

test('a saída do tsc que passa do limite de leitura: a lista do que ele leu pode ter ficado de fora, então para tudo', async () => {
  await comTsc(path.join(import.meta.dirname, 'fixtures', 'tsc-falante.ts'), async () => {
    eq(await tipar(CERTO), { js: '', css: '', erros: ['A conferência de tipos parou: o tsc achou erros demais para a trilha mostrar (a saída dele passou de 200 KB). Corrija os primeiros erros do arquivo e rode de novo.'] });
  });
});

test('a pasta do tsc em .runs/ some no fim, com e sem erro de tipo', async () => {
  const marca = `Marca${process.pid}${Date.now()}`;
  const extra = [arq(`components/${marca}.tsx`, 'export const M = () => <i />;\n')];
  eq(await tiposDe(tipar(CERTO, extra)), []);
  eq((await tiposDe(tipar(CERTO.replace("{{ titulo: 'a' }}", '{42}'), extra)))?.length, 1);
  for (const pasta of await readdir(RUNS_DIR).catch(() => [])) {
    const dentro = await readdir(path.join(RUNS_DIR, pasta), { recursive: true }).catch(() => []);
    ok(!dentro.some((f) => path.basename(f) === `${marca}.tsx`), `sobrou ${pasta}`);
  }
});

// ── A lacuna tsx (o checkSyntax do verificador) ──

test('conferirTsx: o trecho de React com TSX compila, ou os erros um por linha', async () => {
  const lista = (tipo: string) => `import { useState } from 'react';

interface Tarefa { titulo: string }

export default function Lista() {
  const [tarefas, setTarefas] = useState<${tipo}>([]);
  return <button onClick={() => setTarefas([...tarefas, { titulo: 'nova' }])}>{tarefas.length}</button>;
}
`;
  eq(await conferirTsx(lista('Tarefa[]')), null);
  eq(await conferirTsx(lista('string[]')), [
    linha('main.tsx:7:45', 2322, "Type 'string | { titulo: string; }' is not assignable to type 'string'. Type '{ titulo: string; }' is not assignable to type 'string'."),
    linha('main.tsx:7:57', 2322, "Type '{ titulo: string; }' is not assignable to type 'string'."),
  ].join('\n'));
});

// ── Na página e no verificador (src/tela/montagem.ts) ──

test('montar: a falha da trilha na montagem (infra) vira um fatal com infra, que não conta erro', async () => {
  const pedidos: PedidoBuild[] = [];
  const infra = 'Tempo esgotado (10 s) na conferência de tipos: o tsc não terminou. Tente de novo.';
  const build = (r: ResultadoBuild) => async (p: PedidoBuild) => {
    pedidos.push(p);
    return r;
  };
  const m = await montar([arq('main.tsx', '')], { tipos: true }, build({ js: '', css: '', erros: [], infra }));
  // a prévia não pede tipos
  await montar([arq('main.tsx', '')], {}, build({ js: 'x', css: '', erros: [] }));
  eq(pedidos, [{ arquivos: [arq('main.tsx', '')], entrada: 'main.tsx', tipos: true }, { arquivos: [arq('main.tsx', '')], entrada: 'main.tsx' }]);
  const falha: ChallengeResult = 'falha' in m ? m.falha : { logs: [] };
  eq(falha, { fatal: infra, infra: true, logs: [] });
  eq(desfecho(falha, false), 'nada');
});

test('montar devolve os tipos, e comTipos põe "Tipos (tsc)" antes dos testes do iframe, como no desafio TS', async () => {
  const m = await montar([arq('index.html', '<div id="root"></div>'), arq('main.tsx', '')], { tipos: true }, async () => ({ js: 'js', css: '', erros: [], tipos: ['App.tsx:1:1 — a (TS1: b)', 'App.tsx:2:1 — c (TS2: d)'] }));
  ok(!('falha' in m));
  eq(m.tipos, ['App.tsx:1:1 — a (TS1: b)', 'App.tsx:2:1 — c (TS2: d)']);
  const testes: ChallengeResult = { results: [{ name: 't', pass: true }], logs: [] };
  const comErro = comTipos(testes, m.tipos);
  eq(comErro.results, [{ name: TIPOS, pass: false, error: 'App.tsx:1:1 — a (TS1: b)\nApp.tsx:2:1 — c (TS2: d)' }, { name: 't', pass: true }]);
  eq(desfecho(comErro, false), 'errou');
  // tudo certo nos tipos: "Tipos (tsc)" passa, e o resto também
  const certo = comTipos(testes, []);
  eq(certo.results, [{ name: TIPOS, pass: true }, { name: 't', pass: true }]);
  eq(desfecho(certo, false), 'resolveu');
  // sem tipos (tela sem tipos: true), nada muda
  eq(comTipos(testes, undefined), testes);
  // o iframe não rodou os testes (fatal): os erros do tsc vão no começo do stderr
  const fatal: ChallengeResult = { fatal: 'Os testes passaram de 8 s.', stderr: 'ReferenceError: x', logs: [] };
  eq(comTipos(fatal, m.tipos), { ...fatal, stderr: `${TIPOS}:\nApp.tsx:1:1 — a (TS1: b)\nApp.tsx:2:1 — c (TS2: d)\n\nReferenceError: x` });
  eq(comTipos(fatal, []), fatal);
});
