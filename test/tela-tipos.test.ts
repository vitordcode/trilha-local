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
import { conferirTsx, explicarErroReact } from '../lib/tela/tipos.js';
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

test('o tsc que falta, que quebra ou que passa de 10 s: infra (falha da trilha), sem js e sem tipos', async () => {
  await comTsc(path.join(tmpdir(), 'nao-existe-' + randomUUID(), 'tsc'), async () => {
    eq(await tipar(CERTO), { js: '', css: '', erros: [], infra: 'O TypeScript (tsc) não está instalado: rode npm install na pasta da trilha.' });
  });
  await comTsc(path.join(import.meta.dirname, 'fixtures', 'tsc-quebrado.ts'), async () => {
    eq(await tipar(CERTO), { js: '', css: '', erros: [], infra: 'Não consegui conferir os tipos com o tsc: Error: o tsc quebrou' });
  });
  await comTsc(path.join(import.meta.dirname, 'fixtures', 'tsc-lento.ts'), async () => {
    const t0 = performance.now();
    eq(await tipar(CERTO), { js: '', css: '', erros: [], infra: 'Tempo esgotado (10 s) na conferência de tipos: o tsc não terminou. Tente de novo.' });
    ok(performance.now() - t0 < 13_000);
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
