// Conferido em 2026-12-07: React 19.3 (o 19.3.1 do projeto) na documentação do react.dev pelo Context7
// (/reactjs/react.dev): State: A Component's Memory (variável comum não guarda nem redesenha; estado isolado por
// cópia), useState (o set vale para a próxima renderização; Object.is pula a renderização; o StrictMode chama a
// atualizadora duas vezes no desenvolvimento), State as a Snapshot e Queueing a Series of State Updates (a fila de
// atualizadoras), Updating Objects/Arrays in State (a tabela evite/prefira: push, splice, sort contra spread, filter,
// map, cópia antes de ordenar), Rendering Lists (key dos dados, nada de Math.random, o índice só em lista que não
// muda), Preserving and Resetting State (o estado fica na posição; a key troca), <Fragment> com key, <input>
// (value + onChange, checked + e.target.checked, os avisos de value sem onChange e de não controlado para
// controlado, FormData no envio), Responding to Events (preventDefault), Choosing the State Structure (estado
// redundante) e Sharing State Between Components (subir o estado, uma fonte de verdade). Rules of Hooks (só no topo).
// Tailwind CSS 4.3 (o 4.3.5 do projeto) pelo Context7 (/tailwindlabs/tailwindcss.com): a variante aria-pressed:
// ([aria-pressed="true"]), usada na última tela.
// Conferido no Chromium do verificador (playwright-core 1.65.2), com a montagem da tela e o React 19.3.1 de
// desenvolvimento dentro do StrictMode:
// - let curtidas no corpo e curtidas++ no clique: o console mostra 1, 2, 3 e a tela fica em 0;
// - setPontos(pontos + 1) duas vezes e setPontos((p) => p + 1) num clique dão 2;
// - push e setTarefas(tarefas) (o mesmo array): nada aparece; os itens só surgem quando outro estado redesenha a
//   tela, e o setTarefas(TAREFAS) de "voltar ao começo" mostra a lista inicial já mudada pelo push;
// - setTarefas((p) => { p.push(x); return p; }): nada aparece no clique; quando outro estado redesenha, cada item
//   aparece duas vezes (o StrictMode chamou a atualizadora duas vezes, e as duas fizeram push);
// - um id com let proximoId dentro do componente repete: "Encountered two children with the same key, `10`";
//   o proximoId++ dentro de uma atualizadora pula números (o StrictMode a chama duas vezes, e o ++ muda algo de fora:
//   ela deixa de ser pura), sem repetir. Por isso o item nasce antes, no handler, e a atualizadora só o põe no array;
// - key={i} numa lista em que cada item tem useState (detalhes abertos), uma caixa de marcar e um campo sem
//   estado: remover o primeiro ou pôr um no topo passa o aberto, a marca e o texto para o item que chega na
//   posição; key={t.id} leva tudo junto. O React não avisa da key com índice;
// - <details> com key={i}: ao ordenar, o aberto fica na posição; com key={t.id}, acompanha a tarefa; sem key, o aviso
//   "Each child in a list should have a unique "key" prop. Check the render method of `ListaDeTarefas`."; com a key
//   num elemento de dentro do <li>, o aviso continua e o <details> é recriado (fecha);
// - tarefas.sort() na renderização ordena o array das props (o do dados.js): a ordem original se perde;
// - <key={…}> não monta (erro de sintaxe); <Fragment key={…}> monta, sem deixar nada no DOM;
// - crypto.randomUUID existe no app (servido por localhost ou 127.0.0.1) e no verificador (http://trilha.localhost):
//   os dois são contexto seguro, no topo e no iframe sandbox. Numa origem http:// que não é local, ele não existe
//   ("TypeError: crypto.randomUUID is not a function"). toSpliced, toSorted e with existem nos dois;
// - <form onSubmit> com e.preventDefault(): o Enter do userEvent.type(campo, 'x{enter}') envia (com <button> sem type,
//   com type="submit" e sem botão nenhum) e envios() fica vazio; sem o preventDefault, envios() registra o envio e o
//   console mostra "Formulário enviado";
// - value sem onChange: o campo não muda ao digitar, com o aviso "You provided a `value` prop to a form field without
//   an `onChange` handler…" (e o de `checked`); useState() sem valor inicial num campo: "A component is changing an
//   uncontrolled input to be controlled…";
// - checkbox com onChange={(e) => set(e.target.value)}: o valor vira "on", marca no primeiro clique e não desmarca
//   mais, sem aviso;
// - um campo sem estado limpo com form.reset() depois do envio (ou pelo reset do <form action>): o userEvent.type
//   seguinte somava o texto novo ao anterior ("RegarLigar"), porque o reset não passa pelo setter de value que o
//   userEvent acompanha. O harness agora reatribui o value dos campos depois de cada reset, e os dois jeitos funcionam
//   nos testes; nas telas, o formulário pronto continua controlado, e o FormData fica na teoria e no projeto;
// - Tailwind 4.3.5: aria-pressed:bg-teal-700 pinta o botão com aria-pressed="true" e não o com "false".
// Limites aceitos (o comportamento na tela é o mesmo da solução):
// - L1-t2: o proximoId++ dentro de uma atualizadora só pula ids; a teoria e o L1-q3 explicam por que ele fica fora;
// - L2-t2: unshift no array do estado seguido de setTarefas([...tarefas]) muda o array do dados.js, mas a tela não tem
//   um botão que volte a ele, e nada na página mostra a diferença;
// - L3-t1: a validação no onClick do botão de envio, sem onSubmit, também pega o Enter (o navegador clica o botão de
//   envio); a teoria diz por que o onSubmit é o lugar: ele pega todo envio, até um requestSubmit() ou um form sem botão.
import { c, defineModule } from '../../helpers.ts';
import { reactdoc } from '../../refs.ts';

const R = {
  memoria: reactdoc('learn/state-a-components-memory', "State: A Component's Memory"),
  useState: reactdoc('reference/react/useState', 'useState'),
  retrato: reactdoc('learn/state-as-a-snapshot', 'State as a Snapshot'),
  fila: reactdoc('learn/queueing-a-series-of-state-updates', 'Queueing a Series of State Updates'),
  objetos: reactdoc('learn/updating-objects-in-state', 'Updating Objects in State'),
  arrays: reactdoc('learn/updating-arrays-in-state', 'Updating Arrays in State'),
  regrasHooks: reactdoc('reference/rules/rules-of-hooks', 'Rules of Hooks'),
  strictMode: reactdoc('reference/react/StrictMode', '<StrictMode>'),
  listas: reactdoc('learn/rendering-lists', 'Rendering Lists'),
  preservar: reactdoc('learn/preserving-and-resetting-state', 'Preserving and Resetting State'),
  fragment: reactdoc('reference/react/Fragment', '<Fragment> (<>...</>)'),
  input: reactdoc('reference/react-dom/components/input', '<input>'),
  textarea: reactdoc('reference/react-dom/components/textarea', '<textarea>'),
  eventos: reactdoc('learn/responding-to-events', 'Responding to Events'),
  estrutura: reactdoc('learn/choosing-the-state-structure', 'Choosing the State Structure'),
  compartilhar: reactdoc('learn/sharing-state-between-components', 'Sharing State Between Components'),
};

// ─────────────────────────── Arquivos das telas ───────────────────────────

// O main.jsx do template do Vite, sem tirar nem pôr (somente leitura em toda tela).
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
const INDEX_HTML = '<div id="root"></div>\n';

// Os estilos do app, iguais nas telas sem Tailwind (somente leitura).
const ESTILOS = c`/* Os estilos do app de tarefas. Ficam prontos: o assunto aqui é o estado. */
*, *::before, *::after { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  color: #1f2328;
  background: #ffffff;
}

main { padding: 16px 20px; }
h1 { margin: 0 0 12px; font-size: 1.5rem; }
.resumo { margin: 0 0 12px; font-weight: 600; }

/* As barras de botões e as sugestões */
.barra, .sugestoes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0 0 12px;
}
.sugestoes { color: #59636e; }

/* O formulário */
.nova {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0 0 12px;
}
.nova input { flex: 1; min-width: 12rem; }
.nova .contador, .nova .erro, .nova .sugestoes { flex-basis: 100%; margin: 0; }
.contador { color: #59636e; font-size: 0.85rem; }
.erro { color: #b42318; font-weight: 600; }

/* A lista */
.tarefas {
  display: grid;
  gap: 8px;
  margin: 0 0 12px;
  padding: 0;
  list-style: none;
}
.tarefa {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid #d0d7de;
  border-radius: 8px;
  background: #ffffff;
}
.tarefa > span:first-child, .tarefa > details { flex: 1; }
.feita { color: #59636e; text-decoration: line-through; }
.tarefa summary { cursor: pointer; }
.tarefa details p, .detalhes {
  flex-basis: 100%;
  margin: 4px 0 0;
  color: #59636e;
  font-size: 0.9rem;
}

button {
  padding: 4px 12px;
  border: 1px solid #1f7a8c;
  border-radius: 6px;
  background: #ffffff;
  color: #1f7a8c;
  font: inherit;
  cursor: pointer;
}
button[aria-pressed="true"] { background: #1f7a8c; color: #ffffff; }
button:disabled { opacity: 0.5; cursor: not-allowed; }
input { padding: 4px 8px; font: inherit; }
`;

type Arquivo = { nome: string; starter: string; solucao: string; somenteLeitura?: boolean };
const pronto = (nome: string, codigo: string): Arquivo => ({ nome, starter: codigo, solucao: codigo, somenteLeitura: true });
// Os arquivos que o aluno edita primeiro (a primeira aba é a que abre), depois os prontos do projeto do Vite.
const projeto = (...arquivos: Arquivo[]): Arquivo[] => [
  ...arquivos,
  pronto('index.css', ESTILOS),
  pronto('main.jsx', MAIN),
  pronto('index.html', INDEX_HTML),
];

// Trecho dos testes: o que a página não mostra. O React desenha a lista sem key, ou com uma key repetida, e avisa no
// console; os testes leem esses avisos com o errosDoConsole() do harness.
const AVISOS = c`// O React avisa no console (em "Erros") de uma lista sem key, de uma key repetida, de um campo com value e sem
// onChange e de um class no lugar de className: a página certa não deixa aviso. errosDoConsole() devolve as linhas de
// "Erros" até agora.
// O primeiro aviso de key (faltando ou repetida), com a dica de onde ela vem (semKey: a da key que falta, quando é
// outra); '' sem nenhum.
const avisoDeKey = (dica, semKey = dica) => {
  for (const l of errosDoConsole()) {
    if (l.includes('unique "key" prop')) return 'o React avisou no console que os itens da lista estão sem key. ' + semKey;
    const r = /two children with the same key, ´([^´]*)´/.exec(l);
    if (r) return 'o React avisou no console que dois itens têm a mesma key, "' + r[1] + '": ela é única entre os irmãos. ' + dica;
  }
  return '';
};
// A primeira linha de "Erros", com a explicação dos avisos mais comuns; '' sem nenhuma.
const avisoGeral = () => {
  const l = errosDoConsole()[0];
  if (!l) return '';
  const html = /Invalid (?:DOM|event handler) property ´(\w+)´\. Did you mean ´(\w+)´\?/.exec(l);
  if (html) return 'o React avisou no console: "' + html[0] + '". No JSX, o atributo é ' + html[2] + ', e não ' + html[1];
  if (l.includes('without an ´onChange´ handler')) return 'o React avisou no console que um campo tem value (ou checked) e não tem onChange: "' + l.slice(0, 80) + '…". Sem o onChange, o campo fica só de leitura; ele guarda no estado o e.target.value de cada tecla';
  if (l.includes('uncontrolled input to be controlled')) return 'o React avisou no console que um campo deixou de ser não controlado: o estado dele começou undefined e depois ganhou um texto. Comece o estado do campo com \'\'';
  return 'o console tem um erro: "' + l.slice(0, 220) + '"';
};
const texto = (el) => el.textContent.replace(/\s+/g, ' ').trim();`;

// Trecho dos testes da última tela: os módulos locais que um arquivo importa, sem os comentários.
const IMPORTADOS = c`// Os módulos locais que o arquivo importa (de './dados' ou './dados.js', 'dados'), fora dos comentários.
const importados = (arquivo) => [...fonte(arquivo).matchAll(/['"]\.\/([\w-]+)(?:\.jsx?)?['"]/g)].map((m) => m[1]);`;

// Trecho dos testes das telas com Remover: o id usado como posição tira outra tarefa no lugar da clicada.
const REMOVER = c`// Depois de um Remover, a tarefa que saiu no lugar da clicada (o primeiro título que mudou), ou undefined.
const saiu = (antes, depois) => (depois.length === antes.length - 1 ? antes.find((t, i) => t !== depois[i]) : undefined);
const POSICAO = 'o remover recebe o id da tarefa, e ele foi usado como posição no array (num toSpliced, num splice ou no índice de um filter). O id não é a posição: tire a tarefa cujo id é o recebido, com um filter sobre o t.id';`;

// As sugestões de tarefa, prontas (lição 1 e lição 2): cada botão chama aoAdicionar com o título.
const SUGESTOES = c`// As sugestões de tarefa, prontas: cada botão chama aoAdicionar com o título.
const SUGESTOES = ['Beber água', 'Alongar', 'Ler 10 páginas'];

export default function Sugestoes({ aoAdicionar }) {
  return (
    <p className="sugestoes">
      Sugestões:
      {SUGESTOES.map((titulo) => (
        <button key={titulo} type="button" onClick={() => aoAdicionar(titulo)}>
          + {titulo}
        </button>
      ))}
    </p>
  );
}
`;

// As tarefas do app (lição 1 e lição 3).
const DADOS = c`// As tarefas com que o app começa.
export const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', feita: false },
  { id: 2, titulo: 'Comprar pão', feita: true },
  { id: 3, titulo: 'Marcar o dentista', feita: false },
  { id: 4, titulo: 'Responder o e-mail da Ana', feita: false },
];
`;

// ── Lição 1, tela: o Concluir todas ──
const BARRA_DE_ACOES = c`// A barra de ações em lote, pronta. O Concluir todas reaproveita a ação de
// uma tarefa: ele chama a aoConcluir uma vez para cada tarefa aberta.
export default function BarraDeAcoes({ tarefas, aoConcluir, aoRecomecar }) {
  const abertas = tarefas.filter((t) => !t.feita);

  function concluirTodas() {
    for (const tarefa of abertas) {
      aoConcluir(tarefa.id);
    }
  }

  return (
    <div className="barra">
      <button type="button" onClick={concluirTodas} disabled={abertas.length === 0}>
        Concluir todas
      </button>
      <button type="button" onClick={aoRecomecar}>Recomeçar o dia</button>
    </div>
  );
}
`;
const HOJE_APP = (concluir: string) => c`import { useState } from 'react';
import BarraDeAcoes from './BarraDeAcoes';
import { tarefas as TAREFAS } from './dados';

export default function App() {
  const [tarefas, setTarefas] = useState(TAREFAS);
  const [feitasHoje, setFeitasHoje] = useState(0);

${concluir}

  function recomecar() {
    setTarefas(TAREFAS);
    setFeitasHoje(0);
  }

  return (
    <main>
      <h1>Hoje</h1>
      <p className="resumo">Feitas hoje: {feitasHoje}</p>
      <BarraDeAcoes tarefas={tarefas} aoConcluir={concluir} aoRecomecar={recomecar} />
      <ul className="tarefas">
        {tarefas.map((t) => (
          <li key={t.id} className={t.feita ? 'tarefa feita' : 'tarefa'}>
            <span>{t.titulo}</span>
            {!t.feita && (
              <button type="button" onClick={() => concluir(t.id)}>Concluir</button>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
`;

// ── Lição 1, tela: a lista que reage ──
const ITEM_L1 = c`// Uma tarefa, pronta: os botões chamam as funções que vêm do App, com o id.
export default function ItemDeTarefa({ tarefa, aoAlternar, aoRemover }) {
  return (
    <li className={tarefa.feita ? 'tarefa feita' : 'tarefa'}>
      <span>{tarefa.titulo}</span>
      <button type="button" onClick={() => aoAlternar(tarefa.id)}>
        {tarefa.feita ? 'Reabrir' : 'Concluir'}
      </button>
      <button type="button" onClick={() => aoRemover(tarefa.id)}>Remover</button>
    </li>
  );
}
`;

// ── Lição 2, tela: ordenar ──
const DADOS_PRAZO = c`// As tarefas, na ordem em que foram criadas.
export const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', prazo: '2026-12-10', detalhes: 'O código de barras está no e-mail.' },
  { id: 2, titulo: 'Comprar pão', prazo: '2026-12-08', detalhes: 'Seis pães franceses.' },
  { id: 3, titulo: 'Marcar o dentista', prazo: '2026-12-20', detalhes: 'A clínica fecha às 16 h.' },
  { id: 4, titulo: 'Responder o e-mail da Ana', prazo: '2026-12-09', detalhes: 'Ela pediu o relatório.' },
  { id: 5, titulo: 'Estudar listas', prazo: '2026-12-15', detalhes: 'A lição de key, com os exercícios.' },
];
`;
const ORDENAR_APP = c`import { useState } from 'react';
import ListaDeTarefas from './ListaDeTarefas';
import { tarefas } from './dados';

const ORDENS = [
  ['criacao', 'Ordem de criação'],
  ['titulo', 'Por título'],
  ['prazo', 'Por prazo'],
];

export default function App() {
  const [ordem, setOrdem] = useState('criacao');

  return (
    <main>
      <h1>Tarefas</h1>
      <div className="barra">
        {ORDENS.map(([valor, rotulo]) => (
          <button key={valor} type="button" aria-pressed={ordem === valor} onClick={() => setOrdem(valor)}>
            {rotulo}
          </button>
        ))}
      </div>
      <ListaDeTarefas tarefas={tarefas} ordem={ordem} />
    </main>
  );
}
`;

// ── Lição 2, tela: cada item com o seu estado ──
const DADOS_DETALHES = c`// As tarefas com que o app começa.
export const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', detalhes: 'Vence dia 10. O código de barras está no e-mail.' },
  { id: 2, titulo: 'Comprar pão', detalhes: 'Seis pães franceses e um integral.' },
  { id: 3, titulo: 'Marcar o dentista', detalhes: 'Ligar de manhã: a clínica fecha às 16 h.' },
  { id: 4, titulo: 'Responder o e-mail da Ana', detalhes: 'Ela pediu o relatório até sexta.' },
];
`;
const ITEM_L2 = c`import { useState } from 'react';

// Uma tarefa, pronta. Ela guarda se os detalhes estão abertos: é estado
// do item, e nenhum outro componente precisa dele.
export default function ItemDeTarefa({ tarefa, aoRemover }) {
  const [aberto, setAberto] = useState(false);

  return (
    <li className="tarefa">
      <span>{tarefa.titulo}</span>
      <button type="button" aria-expanded={aberto} onClick={() => setAberto((a) => !a)}>
        Detalhes
      </button>
      <button type="button" onClick={() => aoRemover(tarefa.id)}>Remover</button>
      {aberto && <p className="detalhes">{tarefa.detalhes ?? 'Sem detalhes.'}</p>}
    </li>
  );
}
`;

// ── Lição 3, tela: o formulário de nova tarefa ──
const FORM_APP = c`import { useState } from 'react';
import FormNovaTarefa from './FormNovaTarefa';

let proximoId = 3;

export default function App() {
  const [tarefas, setTarefas] = useState([
    { id: 1, titulo: 'Pagar a conta de luz' },
    { id: 2, titulo: 'Comprar pão' },
  ]);

  function adicionar(titulo) {
    setTarefas([...tarefas, { id: proximoId++, titulo }]);
  }

  return (
    <main>
      <h1>Tarefas</h1>
      <FormNovaTarefa aoAdicionar={adicionar} />
      <ul className="tarefas">
        {tarefas.map((t) => (
          <li key={t.id} className="tarefa">{t.titulo}</li>
        ))}
      </ul>
    </main>
  );
}
`;

// ── Lição 3, tela: o app inteiro, com Tailwind ──
const TW_FORM = c`import { useState } from 'react';

// O formulário de nova tarefa, pronto: o campo é controlado, como o da tela
// anterior, e o texto é estado só dele. As tarefas ele entrega ao aoAdicionar.
export default function FormNovaTarefa({ aoAdicionar }) {
  const [titulo, setTitulo] = useState('');

  function enviar(e) {
    e.preventDefault();
    const limpo = titulo.trim();
    if (limpo === '') return;
    aoAdicionar(limpo);
    setTitulo('');
  }

  return (
    <form onSubmit={enviar} className="flex flex-wrap items-center gap-2">
      <label htmlFor="nova" className="font-medium">Nova tarefa</label>
      <input
        id="nova"
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
        placeholder="O que precisa ser feito?"
        className="min-w-0 flex-1 rounded-md border border-slate-300 px-2 py-1"
      />
      <button type="submit" className="rounded-md bg-teal-700 px-3 py-1 font-medium text-white">
        Adicionar
      </button>
    </form>
  );
}
`;
const TW_ITEM = c`// Uma tarefa, pronta: os botões chamam as funções que recebe, com o id.
export default function ItemDeTarefa({ tarefa, aoAlternar, aoRemover }) {
  return (
    <li className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
      <span className={tarefa.feita ? 'flex-1 text-slate-500 line-through' : 'flex-1'}>{tarefa.titulo}</span>
      <button
        type="button"
        onClick={() => aoAlternar(tarefa.id)}
        className="rounded-md border border-teal-700 px-2 py-0.5 text-sm text-teal-800"
      >
        {tarefa.feita ? 'Reabrir' : 'Concluir'}
      </button>
      <button
        type="button"
        onClick={() => aoRemover(tarefa.id)}
        className="rounded-md border border-slate-300 px-2 py-0.5 text-sm text-slate-700"
      >
        Remover
      </button>
    </li>
  );
}
`;
const TW_RESUMO = c`// O resumo, pronto: mostra os números que recebe.
export default function Resumo({ abertas, total }) {
  return (
    <p className="text-sm font-semibold text-slate-600">
      {abertas} {abertas === 1 ? 'aberta' : 'abertas'} de {total}
    </p>
  );
}
`;
const TW_FILTROS = c`const FILTROS = [
  ['todas', 'Todas'],
  ['abertas', 'Abertas'],
  ['feitas', 'Feitas'],
];
`;
const TW_BOTAO_FILTRO = 'rounded-md border border-teal-700 px-3 py-1 text-teal-800 aria-pressed:bg-teal-700 aria-pressed:text-white';

export default defineModule({
  id: 'react-02', num: 2, tecnologia: 'react',
  title: 'Estado, listas e formulários',
  summary: 'Fazer a tela reagir: estado local, listas com key e formulários controlados.',
  goals: [
    c`Guardar estado com ´useState´ e trocá-lo sem mutar: adicionar com spread, remover com ´filter´ e alternar com ´map´ e um objeto novo, usando a função atualizadora quando o próximo valor depende do anterior`,
    c`Desenhar listas com ´map´ e uma ´key´ estável, vinda dos dados ou criada com o item, e reconhecer o que o índice, o título e uma key sorteada estragam quando a lista muda`,
    c`Escrever formulários controlados com ´value´, ´onChange´ e ´onSubmit´ com ´preventDefault()´, validando o envio, limpando o campo e aceitando o Enter`,
    c`Calcular na renderização o que dá para derivar do estado (a lista filtrada, os totais) e subir o estado para o pai quando dois componentes precisam dele`,
  ],
  lessons: [
    // ─────────────────────────────── Lição 1 ───────────────────────────────
    {
      id: 'react-02-l1', title: 'useState e atualizar sem mutar', minutes: 45,
      refs: [R.memoria(), R.useState(), R.retrato(), R.fila(), R.arrays(), R.objetos(), R.regrasHooks()],
      theory: c`
No módulo Componentes, props e eventos, os cliques só avisavam: a tela não mudava. Para mudar, o componente precisa de **estado**, um valor que o React guarda entre uma renderização e a próxima e que, quando muda, faz o React desenhar o componente de novo.

### Uma variável comum não basta

´´´jsx
export default function Curtir() {
  let curtidas = 0;

  function curtir() {
    curtidas = curtidas + 1;
  }

  return <button type="button" onClick={curtir}>{curtidas} curtidas</button>;
}
´´´

- O clique muda a variável, mas nada pede ao React para desenhar de novo: o botão continua em 0.
- E, quando o componente desenha de novo por outro motivo, a função roda do começo, e ´curtidas´ volta a 0.

### ´useState´

´´´jsx
import { useState } from 'react';

export default function Curtir() {
  const [curtidas, setCurtidas] = useState(0);

  return (
    <button type="button" onClick={() => setCurtidas(curtidas + 1)}>
      {curtidas} curtidas
    </button>
  );
}
´´´

- ´useState(0)´ devolve um par: o valor desta renderização e a função que troca o valor. Os nomes são seus; o costume é ´algo´ e ´setAlgo´.
- O valor inicial só vale na primeira renderização. Nas outras, o ´useState´ devolve o que o React guardou.
- Os hooks, as funções ´use…´, são chamados no topo do componente, sempre na mesma ordem: nunca dentro de um ´if´, de um laço ou de uma função interna. É pela ordem das chamadas que o React sabe qual estado é qual.
- Cada cópia do componente tem o seu estado: dois ´<Curtir />´ na tela contam separado.

### O ´set´ vale para a próxima renderização

´setCurtidas(curtidas + 1)´ não muda ´curtidas´ na hora: ele pede ao React uma renderização nova, em que o ´useState´ devolve o valor novo. Até o fim desta renderização, ´curtidas´ continua o mesmo:

´´´jsx
function curtirDuasVezes() {
  setCurtidas(curtidas + 1);
  setCurtidas(curtidas + 1); // curtidas ainda é 0: as duas pedem 1
  console.log(curtidas);     // 0
}
´´´

Quando o próximo valor depende do anterior e o ´set´ pode rodar mais de uma vez antes da próxima renderização, passe uma **função atualizadora**. O React guarda as atualizadoras numa fila e, na próxima renderização, chama cada uma com o valor que saiu da anterior:

´´´jsx
function curtirDuasVezes() {
  setCurtidas((c) => c + 1);
  setCurtidas((c) => c + 1); // 2
}
´´´

Num clique que chama o ´set´ uma vez, ´setCurtidas(curtidas + 1)´ funciona. A atualizadora resolve o caso em que a mesma função roda várias vezes no mesmo evento, como um "Curtir todos" que chama a ´curtir´ de cada comentário.

### Arrays e objetos: troque, não mude

O React compara o valor novo com o de agora, com ´Object.is´. Se é o mesmo array, ele não desenha de novo, mesmo que o conteúdo tenha mudado:

´´´jsx
let proximoId = 3;

function adicionar(nome) {
  itens.push({ id: proximoId++, nome, comprado: false }); // muda o array do estado
  setItens(itens);                                        // o mesmo array: nada acontece
}
´´´

Trate o que está no estado como somente leitura, e entregue ao ´set´ um array novo:

| Para | Evite (muda o array) | Use (devolve um novo) |
|---|---|---|
| adicionar | ´push´, ´unshift´ | ´[...itens, novo]´, ´[novo, ...itens]´ |
| remover | ´splice´, ´pop´, ´shift´ | ´itens.filter((i) => i.id !== id)´, ´itens.toSpliced(posicao, 1)´ |
| trocar um item | ´itens[posicao] = …´, ´item.comprado = true´ | ´itens.map((i) => (i.id === id ? { ...i, comprado: true } : i))´ |
| ordenar | ´sort´, ´reverse´ | ´itens.toSorted(…)´, ´[...itens].sort(…)´ |

- O ´map´ devolve o mesmo objeto para os itens que não mudam e um objeto novo, ´{ ...i, comprado: true }´, para o que muda. ´i.comprado = true´ muda o objeto que ainda está no estado, e em todo lugar que aponta para ele, como a lista inicial de um ´dados.js´.
- O ´...´ copia só o primeiro nível: ´[...itens]´ é um array novo com os mesmos objetos dentro.
- O contador de ids fica fora do componente, no topo do arquivo. Dentro do componente, ´let proximoId = 3´ voltaria a 3 a cada renderização, e os ids se repetiriam.
- A regra vale para o que está no estado. Um array que você acabou de criar dentro da função pode ser mudado à vontade antes de ir para o ´set´.

### A atualizadora também não muda nada

No desenvolvimento, o ´StrictMode´ chama cada atualizadora duas vezes e fica com um dos resultados. Uma atualizadora pura dá o mesmo nas duas; uma que muda o estado se denuncia:

´´´jsx
setItens((anteriores) => {
  anteriores.push(novo); // muda o array do estado
  return anteriores;
});
´´´

No React 19.3 das telas, este ´adicionar´ não mostra nada no clique, porque o array devolvido é o mesmo. Quando a tela desenha de novo por outro motivo, o item aparece duas vezes: ele entrou no array uma vez em cada chamada. Com ´(anteriores) => [...anteriores, novo]´, as duas chamadas dão o mesmo array.

O ´novo´ nasce antes, no handler, que roda uma vez por clique: ´const novo = { id: proximoId++, nome }´. Dentro da atualizadora, o ´proximoId++´ também mudaria algo de fora dela, e nas duas chamadas o contador subiria duas vezes.
`,
      exercises: [
        { id: 'react-02-l1-x1', type: 'exemplo', nivel: 1, stack: 'react',
          refs: [R.memoria(), R.arrays()],
          prompt: c`Uma lista de compras com estado. Clique nas sugestões, em Comprado e em Remover: cada função entrega ao ´set´ um array novo, e a tela acompanha. Depois clique em +2 sacolas: ele chama a mesma função duas vezes, e a atualizadora soma as duas.`,
          tela: [
            { nome: 'App.jsx', codigo: c`import { useState } from 'react';

// Fora do componente: o contador de ids não volta ao começo a cada renderização
let proximoId = 4;

const SUGESTOES = ['Café', 'Arroz', 'Bananas'];

export default function App() {
  const [itens, setItens] = useState([
    { id: 1, nome: 'Pão', comprado: false },
    { id: 2, nome: 'Leite', comprado: true },
    { id: 3, nome: 'Ovos', comprado: false },
  ]);
  const [sacolas, setSacolas] = useState(0);

  // Cada função entrega um array novo; o de antes fica como estava
  function adicionar(nome) {
    setItens([...itens, { id: proximoId++, nome, comprado: false }]);
  }

  function alternar(id) {
    setItens(itens.map((i) => (i.id === id ? { ...i, comprado: !i.comprado } : i)));
  }

  function remover(id) {
    setItens(itens.filter((i) => i.id !== id));
  }

  // A atualizadora recebe o valor que saiu da chamada anterior
  function maisUmaSacola() {
    setSacolas((s) => s + 1);
  }

  const faltam = itens.filter((i) => !i.comprado).length;

  return (
    <main>
      <h1>Compras</h1>
      <p className="resumo">Faltam {faltam} de {itens.length} · {sacolas} sacolas</p>
      <p className="acoes">
        {SUGESTOES.map((nome) => (
          <button key={nome} type="button" onClick={() => adicionar(nome)}>+ {nome}</button>
        ))}
      </p>
      <ul className="itens">
        {itens.map((i) => (
          <li key={i.id} className={i.comprado ? 'comprado' : ''}>
            <span>{i.nome}</span>
            <button type="button" onClick={() => alternar(i.id)}>
              {i.comprado ? 'Desmarcar' : 'Comprado'}
            </button>
            <button type="button" onClick={() => remover(i.id)}>Remover</button>
          </li>
        ))}
      </ul>
      <p className="acoes">
        <button type="button" onClick={maisUmaSacola}>+1 sacola</button>
        <button type="button" onClick={() => { maisUmaSacola(); maisUmaSacola(); }}>+2 sacolas</button>
      </p>
    </main>
  );
}
` },
            { nome: 'index.css', codigo: c`body {
  margin: 0;
  font-family: system-ui, sans-serif;
  color: #1f2328;
}
main { padding: 16px 20px; }
h1 { margin: 0 0 8px; font-size: 1.4rem; }
.resumo { margin: 0 0 12px; font-weight: 600; }
.acoes { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 12px; }
.itens {
  display: grid;
  gap: 6px;
  margin: 0 0 12px;
  padding: 0;
  list-style: none;
}
.itens li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border: 1px solid #d0d7de;
  border-radius: 8px;
}
.itens span { flex: 1; }
.comprado span { color: #59636e; text-decoration: line-through; }
button {
  padding: 2px 10px;
  border: 1px solid #1f7a8c;
  border-radius: 6px;
  background: #ffffff;
  color: #1f7a8c;
  font: inherit;
  cursor: pointer;
}
` },
            { nome: 'main.jsx', codigo: MAIN },
            { nome: 'index.html', codigo: INDEX_HTML },
          ],
          explain: c`O estado começa com três itens, e cada função monta o próximo a partir dele: o spread põe a sugestão no fim, o ´filter´ tira o item do id, e o ´map´ devolve um objeto novo só para o item clicado. O ´faltam´ não é estado: ele se calcula a cada renderização, a partir dos itens. O ´proximoId´ mora fora do componente, por isso continua subindo entre as renderizações. No +2 sacolas, as duas chamadas de ´maisUmaSacola´ entram na fila; a segunda recebe o 1 que saiu da primeira. Com ´setSacolas(sacolas + 1)´, as duas pediriam o mesmo número, e o botão somaria 1.` },

        { id: 'react-02-l1-q1', type: 'quiz', nivel: 1, lang: 'jsx',
          refs: [R.memoria('Adding a state variable')],
          q: 'Depois de três cliques no botão, o que aparece no botão e no console?',
          code: c`export default function Estrelas() {
  let nota = 0;

  function avaliar() {
    nota = nota + 1;
    console.log('nota:', nota);
  }

  return <button type="button" onClick={avaliar}>Nota: {nota}</button>;
}`,
          options: [
            'Nota: 3 no botão, e nota: 1, nota: 2 e nota: 3 no console',
            'Nota: 0 no botão, e nota: 1 três vezes no console',
            'Nota: 0 no botão; nota: 1, nota: 2 e nota: 3 no console',
            'Nota: 1 no botão, e nota: 1 três vezes no console',
          ],
          answer: 2,
          explain: c`O clique muda a variável, e o console mostra cada valor. Mas mudar uma variável comum não pede ao React uma renderização nova: o botão continua com o 0 que ele desenhou da primeira vez. E, se o componente desenhasse de novo, a função rodaria do começo, e ´nota´ voltaria a 0. Para a tela acompanhar, a nota vai para o estado: ´const [nota, setNota] = useState(0)´ e ´setNota(nota + 1)´.` },

        { id: 'react-02-l1-q2', type: 'quiz', nivel: 2, lang: 'jsx',
          refs: [R.fila('Updating the same state multiple times before the next render'), R.retrato('Rendering takes a snapshot in time')],
          q: 'Depois de um clique, quantos pontos o botão mostra?',
          code: c`export default function Placar() {
  const [pontos, setPontos] = useState(0);

  function marcar() {
    setPontos(pontos + 1);
    setPontos(pontos + 1);
    setPontos((p) => p + 1);
  }

  return <button type="button" onClick={marcar}>{pontos} pontos</button>;
}`,
          options: [
            '3 pontos',
            '2 pontos',
            '1 ponto',
            '0 pontos',
          ],
          answer: 1,
          explain: c`Nesta renderização, ´pontos´ vale 0 do começo ao fim do ´marcar´. As duas primeiras chamadas pedem o mesmo valor, ´0 + 1´. A atualizadora entra na fila depois delas e recebe o 1 que a fila tem até ali: devolve 2. Na próxima renderização, o ´useState´ devolve 2. Com as três como atualizadoras, seriam 3.` },

        { id: 'react-02-l1-g1', type: 'lacuna', nivel: 2, lang: 'jsx',
          refs: [R.useState('Updating objects and arrays in state'), R.arrays('Removing from an array'), R.objetos('Copying objects with the spread syntax')],
          prompt: 'Complete a lista de leitura: os livros ficam no estado, e cada função entrega um array novo.',
          contexto: c`O ´adicionar´ põe o livro novo no fim, o ´remover´ tira o livro do id, e o ´alternar´ troca o ´lido´ só do livro clicado, sem mudar o array nem o objeto de antes. O código preenchido monta sem erro.`,
          dicas: [
            'Duas lacunas estão na declaração do estado: o hook e o nome da função que troca o valor, que as outras funções já usam.',
            'Para pôr no fim, o array novo começa com todos os livros de agora, espalhados. Para tirar, o método que guarda só os itens para os quais a função devolve `true`.',
            'No `alternar`, o objeto novo começa com todos os campos do livro de agora, espalhados, e o `lido` vem depois, para valer sobre o que veio no spread.',
          ],
          code: c`import { {{0}} } from 'react';

let proximoId = 3;

export default function Leituras() {
  const [livros, {{1}}] = useState([
    { id: 1, titulo: 'Dom Casmurro', lido: false },
    { id: 2, titulo: 'Vidas Secas', lido: true },
  ]);

  function adicionar(titulo) {
    setLivros([{{2}}, { id: proximoId++, titulo, lido: false }]);
  }

  function remover(id) {
    setLivros(livros.{{3}}((l) => l.id !== id));
  }

  function alternar(id) {
    setLivros(livros.map((l) => (l.id === id ? { {{4}}, lido: !l.lido } : l)));
  }

  return (
    <>
      <button type="button" onClick={() => adicionar('Iracema')}>+ Iracema</button>
      <ul>
        {livros.map((l) => (
          <li key={l.id}>
            {l.titulo} {l.lido ? '(lido)' : ''}
            <button type="button" onClick={() => alternar(l.id)}>Lido</button>
            <button type="button" onClick={() => remover(l.id)}>Remover</button>
          </li>
        ))}
      </ul>
    </>
  );
}`,
          answers: [['useState'], ['setLivros'], ['...livros'], ['filter'], ['...l']],
          explain: c`O ´useState´ devolve o par ´[livros, setLivros]´. ´[...livros, novo]´ é um array novo com os livros de agora e o novo no fim; o ´filter´ devolve outro, sem o livro do id. No ´alternar´, ´{ ...l, lido: !l.lido }´ copia os campos do livro e troca o ´lido´ no objeto novo; os outros livros voltam como estavam, os mesmos objetos.` },

        { id: 'react-02-l1-q3', type: 'quiz', nivel: 2, lang: 'jsx',
          refs: [R.useState('My initializer or updater function runs twice'), R.strictMode('Fixing bugs found by double rendering in development')],
          q: 'Um colega escreveu este `adicionar`. Nas telas da trilha, no desenvolvimento e dentro do `StrictMode`, o que acontece no clique?',
          code: c`function adicionar(nome) {
  setItens((anteriores) => {
    anteriores.push({ id: proximoId++, nome });
    return anteriores;
  });
}`,
          options: [
            'Nada muda no clique, e o item aparece em dobro quando a tela desenha de novo',
            'O item aparece uma vez: o push muda o array, e o set avisa o React',
            'O item aparece duas vezes logo no clique: o StrictMode chama o adicionar duas vezes seguidas',
            'Um erro: no desenvolvimento, o estado fica congelado, e o push lança',
          ],
          answer: 0,
          explain: c`A atualizadora devolve o mesmo array que recebeu, e o React, que compara com ´Object.is´, não vê mudança e não desenha de novo. O ´StrictMode´ chama a atualizadora duas vezes no desenvolvimento (o handler, nunca), e cada chamada fez um ´push´: quando a tela desenha por outro motivo, o item está lá duas vezes. O React não congela o estado, por isso nada lança. Na correção, o item nasce antes, no handler, e a atualizadora fica pura: ´const novo = { id: proximoId++, nome };´ e ´setItens((anteriores) => [...anteriores, novo])´. Com o ´proximoId++´ dentro dela, o contador subiria nas duas chamadas e pularia um número.` },

        { id: 'react-02-l1-t1', type: 'tela', nivel: 2, stack: 'react',
          refs: [R.fila(), R.useState('Updating state based on the previous state'), R.arrays('Replacing items in an array')],
          prompt: c`A tela de hoje tem as tarefas, o contador "Feitas hoje" e a barra de ações, pronta no ´BarraDeAcoes.jsx´. O Concluir de cada tarefa funciona: ele chama a ´concluir´ do ´App´. O Concluir todas, da barra, chama a mesma ´concluir´ uma vez para cada tarefa aberta, no mesmo clique, e aí só a última fica feita, e o contador sobe 1. Conserte a ´concluir´ do ´App.jsx´:

- cada chamada parte do que as chamadas anteriores do mesmo clique deixaram, na lista e no contador;
- a lista continua sem ser mudada: um array novo, com um objeto novo para a tarefa concluída;
- o Recomeçar o dia continua voltando às tarefas do ´dados.js´, com o contador em 0.

A barra fica como está: ela faz o que um componente de ações em lote costuma fazer, reaproveitar a ação de um item.`,
          contexto: c`| Ação | Lista | Feitas hoje |
|---|---|---|
| começo | Pagar a conta de luz, Marcar o dentista e Responder o e-mail da Ana abertas; Comprar pão feita | 0 |
| Concluir em Marcar o dentista | Marcar o dentista feita | 1 |
| Concluir todas | todas feitas | 3 |
| Recomeçar o dia | como no começo | 0 |

Os testes clicam com o ´userEvent´ e conferem a classe ´feita´ de cada ´<li>´ e o número do resumo, também numa segunda rodada depois do Recomeçar o dia. Eles também leem o console: a página certa não deixa aviso.`,
          dicas: [
            'Repare no que cada chamada da `concluir` enxerga: o `tarefas` e o `feitasHoje` desta renderização, que só mudam na próxima. As chamadas do mesmo clique partem todas do mesmo valor.',
            'O `set` aceita, no lugar do valor, uma função que recebe o valor que saiu da atualização anterior da fila e devolve o próximo. O React chama essas funções na ordem.',
            'Nos dois `set` da `concluir`, troque o valor por uma arrow: a do contador recebe o número anterior e devolve um a mais; a da lista recebe a lista anterior e faz nela o mesmo `map` de antes.',
          ],
          arquivos: projeto(
            { nome: 'App.jsx',
              starter: HOJE_APP(`  // Funciona no Concluir de cada tarefa, mas não no Concluir todas, que
  // chama esta função várias vezes no mesmo clique.
  function concluir(id) {
    setTarefas(tarefas.map((t) => (t.id === id ? { ...t, feita: true } : t)));
    setFeitasHoje(feitasHoje + 1);
  }`),
              solucao: HOJE_APP(`  function concluir(id) {
    setTarefas((anteriores) => anteriores.map((t) => (t.id === id ? { ...t, feita: true } : t)));
    setFeitasHoje((n) => n + 1);
  }`) },
            pronto('BarraDeAcoes.jsx', BARRA_DE_ACOES),
            pronto('dados.js', DADOS),
          ),
          tests: c`${AVISOS}
const itens = () => $$('#root .tarefas li');
const tituloDe = (li) => texto(li.querySelector('span') ?? li);
const itemDe = (t) => itens().find((li) => tituloDe(li) === t) ?? null;
const feita = (li) => li.classList.contains('feita');
const abertas = () => itens().filter((li) => !feita(li)).map(tituloDe);
const feitasHoje = () => {
  const m = /Feitas hoje: (\d+)/.exec(texto($('#root')));
  return m ? Number(m[1]) : null;
};
const botao = (n) => screen.queryByRole('button', { name: n });
const vazia = 'a página ficou vazia: confira em "Erros" o que o React avisou';

async function concluirTodas() {
  const antes = abertas();
  const f0 = feitasHoje();
  ok(botao('Concluir todas'), 'não achei o botão Concluir todas da barra');
  await userEvent.click(botao('Concluir todas'));
  const sobrou = abertas();
  const concluidas = antes.filter((t) => !sobrou.includes(t));
  ok(concluidas.length, 'o Concluir todas não concluiu nenhuma tarefa: ele chama a concluir com o id de cada tarefa aberta');
  ok(!sobrou.length, 'o Concluir todas chamou a concluir ' + antes.length + ' vezes no mesmo clique, e só ' + concluidas.join(', ') + ' ficou feita: cada chamada fez o map sobre o tarefas desta renderização, e a última venceu. Passe ao setTarefas uma função atualizadora, que recebe a lista que saiu da chamada anterior');
  const f1 = feitasHoje();
  ok(f1 !== f0 + 1 || antes.length === 1, 'o Concluir todas concluiu ' + antes.length + ' tarefas, e o resumo foi de ' + f0 + ' para ' + f1 + ': com setFeitasHoje(feitasHoje + 1), as ' + antes.length + ' chamadas do mesmo clique pedem o mesmo número. Use a atualizadora, que soma 1 ao número que saiu da chamada anterior');
  ok(f1 === f0 + antes.length, 'o Concluir todas concluiu ' + antes.length + ' tarefas, e o resumo foi de ' + f0 + ' para ' + f1 + ': o esperado é ' + (f0 + antes.length));
}

async function recomecar() {
  ok(botao('Recomeçar o dia'), 'não achei o botão Recomeçar o dia da barra');
  await userEvent.click(botao('Recomeçar o dia'));
  ok(feitasHoje() === 0, 'depois do Recomeçar o dia, o resumo diz "Feitas hoje: ' + feitasHoje() + '", e o esperado é 0');
  const ainda = ['Pagar a conta de luz', 'Marcar o dentista', 'Responder o e-mail da Ana'].filter((t) => itemDe(t) && feita(itemDe(t)));
  ok(!ainda.length, 'depois do Recomeçar o dia, ' + ainda.join(', ') + (ainda.length > 1 ? ' continuam feitas' : ' continua feita') + ': o Recomeçar volta à lista do dados.js, e a concluir mudou os objetos dela (t.feita = true). Não mude a tarefa: dentro do map, crie um objeto novo para a que muda, com o spread dela e o feita novo');
  ok(itemDe('Comprar pão') && feita(itemDe('Comprar pão')), 'Comprar pão começa feita e precisa continuar assim depois do Recomeçar o dia');
}

test('o Concluir de uma tarefa conclui só ela e soma 1', async () => {
  ok($('#root').childElementCount, vazia);
  ok(itens().length === 4, 'a lista precisa das 4 tarefas do dados.js, cada uma num <li>');
  ok(feitasHoje() === 0, 'antes de qualquer clique, o resumo precisa dizer "Feitas hoje: 0"');
  const li = itemDe('Marcar o dentista');
  ok(li && within(li).queryByRole('button', { name: 'Concluir' }), 'não achei o botão Concluir de Marcar o dentista');
  await userEvent.click(within(li).getByRole('button', { name: 'Concluir' }));
  ok(feita(itemDe('Marcar o dentista')), 'o Concluir de Marcar o dentista não a deixou feita (a classe feita no <li>)');
  ok(!feita(itemDe('Pagar a conta de luz')), 'o Concluir de Marcar o dentista concluiu também Pagar a conta de luz: só a tarefa do id recebido muda');
  ok(feitasHoje() === 1, 'depois de concluir uma tarefa, o resumo diz "Feitas hoje: ' + feitasHoje() + '", e o esperado é 1');
});

test('o Concluir todas conclui todas as abertas e soma uma por tarefa', async () => {
  await concluirTodas();
});

test('o Recomeçar o dia volta às tarefas do começo', async () => {
  await recomecar();
});

test('depois de recomeçar, tudo funciona de novo', async () => {
  await concluirTodas();
  await recomecar();
});

test('sem aviso do React no console', () => {
  const aviso = avisoDeKey('A key vai no <li> que o map devolve, com o id da tarefa') || avisoGeral();
  ok(!aviso, aviso);
});`,
          explain: c`A ´concluir´ passa a entregar duas atualizadoras: ´(anteriores) => anteriores.map(…)´ parte da lista que saiu da chamada anterior do mesmo clique, e ´(n) => n + 1´ soma ao número que saiu da anterior. Com duas tarefas abertas, o Concluir todas põe duas de cada na fila, e a próxima renderização mostra as duas feitas e o contador com 2 a mais. O ´map´ com ´{ ...t, feita: true }´ deixa o ´dados.js´ intacto, e por isso o Recomeçar o dia volta ao começo. Um ´with´ (´anteriores.with(posicao, { ...anteriores[posicao], feita: true })´) também passa. Já ´t.feita = true´ seguido de ´setTarefas([...tarefas])´ conclui todas, mas muda os objetos do ´dados.js´: depois do Recomeçar o dia, elas continuam feitas.` },

        { id: 'react-02-l1-t2', type: 'tela', nivel: 3, stack: 'react',
          refs: [R.arrays(), R.objetos('Treat state as read-only'), R.useState('Updating objects and arrays in state')],
          prompt: c`A lista de tarefas tem estado, mas não reage: as sugestões não entram, o Concluir não risca e o Remover não tira nada. As funções do ´App.jsx´ mudam o array e os objetos que estão no estado e entregam ao ´setTarefas´ o mesmo array. Conserte o ´App´:

- ´adicionar´ põe a tarefa da sugestão no fim da lista, com um id novo do ´proximoId´;
- ´alternar´ troca o ´feita´ só da tarefa do id recebido (Concluir e Reabrir);
- ´remover´ tira só a tarefa do id recebido;
- o botão Limpar feitas, ainda sem função, tira todas as feitas de uma vez;
- Descartar alterações volta à lista do ´dados.js´ como ela começou, quantas vezes for preciso.

O ´ItemDeTarefa.jsx´ e o ´Sugestoes.jsx´ estão prontos: eles só chamam as funções que recebem.`,
          contexto: c`| Ação | O que a lista mostra |
|---|---|
| + Beber água | Beber água no fim |
| + Alongar duas vezes | duas tarefas Alongar, no fim |
| Concluir em Pagar a conta de luz | ela riscada, com o botão Reabrir; as outras como estavam |
| Remover em Comprar pão e em Beber água | as outras, na mesma ordem |
| Limpar feitas | só as abertas |
| Descartar alterações | as 4 do ´dados.js´, só Comprar pão feita |

Os testes clicam com o ´userEvent´ e conferem os títulos na ordem e o risco de cada tarefa (o ´text-decoration-line´ calculado). Depois do Descartar alterações, conferem a lista do começo inteira, também depois de um Limpar feitas e numa segunda rodada. Eles também leem o console: um id que se repete vira uma ´key´ repetida, e o React avisa.`,
          dicas: [
            'Comece pelo `adicionar` e veja a diferença: o React só desenha de novo quando recebe um array diferente do que está no estado. Mudar o de agora e entregar ele mesmo não conta.',
            'A tabela da teoria tem uma troca para cada função: o spread para pôr no fim, o `filter` para tirar e o `map` para trocar um item. O Limpar feitas também é um `filter`, com outra condição, ligado ao `onClick` do botão.',
            'No `alternar`, o `map` devolve a própria tarefa para as outras e, para a clicada, um objeto novo com tudo dela e o `feita` invertido. Se o Descartar ainda trouxer alguma mudança de volta, procure o que sobrou de `push`, `splice` ou de atribuição a um campo da tarefa.',
          ],
          arquivos: projeto(
            { nome: 'App.jsx',
              starter: c`import { useState } from 'react';
import ItemDeTarefa from './ItemDeTarefa';
import Sugestoes from './Sugestoes';
import { tarefas as TAREFAS } from './dados';

let proximoId = 5;

export default function App() {
  const [tarefas, setTarefas] = useState(TAREFAS);

  // Estas três funções mudam o array (e os objetos) que está no estado e
  // entregam o mesmo array ao setTarefas. Nenhuma muda a tela.
  function adicionar(titulo) {
    tarefas.push({ id: proximoId++, titulo, feita: false });
    setTarefas(tarefas);
  }

  function alternar(id) {
    const tarefa = tarefas.find((t) => t.id === id);
    tarefa.feita = !tarefa.feita;
    setTarefas(tarefas);
  }

  function remover(id) {
    const posicao = tarefas.findIndex((t) => t.id === id);
    tarefas.splice(posicao, 1);
    setTarefas(tarefas);
  }

  function descartar() {
    setTarefas(TAREFAS);
  }

  return (
    <main>
      <h1>Tarefas</h1>
      <Sugestoes aoAdicionar={adicionar} />
      <ul className="tarefas">
        {tarefas.map((t) => (
          <ItemDeTarefa key={t.id} tarefa={t} aoAlternar={alternar} aoRemover={remover} />
        ))}
      </ul>
      <div className="barra">
        <button type="button">Limpar feitas</button>
        <button type="button" onClick={descartar}>Descartar alterações</button>
      </div>
    </main>
  );
}
`,
              solucao: c`import { useState } from 'react';
import ItemDeTarefa from './ItemDeTarefa';
import Sugestoes from './Sugestoes';
import { tarefas as TAREFAS } from './dados';

let proximoId = 5;

export default function App() {
  const [tarefas, setTarefas] = useState(TAREFAS);

  function adicionar(titulo) {
    setTarefas([...tarefas, { id: proximoId++, titulo, feita: false }]);
  }

  function alternar(id) {
    setTarefas(tarefas.map((t) => (t.id === id ? { ...t, feita: !t.feita } : t)));
  }

  function remover(id) {
    setTarefas(tarefas.filter((t) => t.id !== id));
  }

  function limparFeitas() {
    setTarefas(tarefas.filter((t) => !t.feita));
  }

  function descartar() {
    setTarefas(TAREFAS);
  }

  return (
    <main>
      <h1>Tarefas</h1>
      <Sugestoes aoAdicionar={adicionar} />
      <ul className="tarefas">
        {tarefas.map((t) => (
          <ItemDeTarefa key={t.id} tarefa={t} aoAlternar={alternar} aoRemover={remover} />
        ))}
      </ul>
      <div className="barra">
        <button type="button" onClick={limparFeitas}>Limpar feitas</button>
        <button type="button" onClick={descartar}>Descartar alterações</button>
      </div>
    </main>
  );
}
` },
            pronto('ItemDeTarefa.jsx', ITEM_L1),
            pronto('Sugestoes.jsx', SUGESTOES),
            pronto('dados.js', DADOS),
          ),
          tests: c`${AVISOS}
const INICIAIS = ['Pagar a conta de luz', 'Comprar pão', 'Marcar o dentista', 'Responder o e-mail da Ana'];
const itens = () => $$('#root .tarefas li');
const tituloDe = (li) => texto(li.querySelector('span') ?? li);
const titulos = () => itens().map(tituloDe);
const itemDe = (t) => itens().find((li) => tituloDe(li) === t) ?? null;
const riscada = (li) => css(li, 'text-decoration-line').includes('line-through');
const botao = (n) => screen.queryByRole('button', { name: n });
${REMOVER}
const MESMO = 'e entrega ao setTarefas esse mesmo array. O React compara o valor novo com o de agora (Object.is), vê o mesmo array e não desenha de novo';
const DOBRO = ': o StrictMode chama a função atualizadora duas vezes no desenvolvimento, e ela muda o array (push) em vez de devolver um novo. Devolva um array novo, sem mexer no anterior';

test('as sugestões entram no fim da lista', async () => {
  ok($('#root').childElementCount, 'a página ficou vazia: confira em "Erros" o que o React avisou');
  ok(titulos().join() === INICIAIS.join(), 'a lista precisa começar com as 4 tarefas do dados.js, na ordem');
  ok(botao('+ Beber água'), 'não achei o botão + Beber água das sugestões');
  await userEvent.click(botao('+ Beber água'));
  const t = titulos();
  const n = t.filter((x) => x === 'Beber água').length;
  ok(n > 0, 'o clique em + Beber água não mudou a lista: o adicionar põe a tarefa no array do estado (push) ' + MESMO + '. Entregue um array novo, com as tarefas de agora e a nova no fim');
  ok(n === 1, 'Beber água apareceu ' + n + ' vezes com um clique' + DOBRO);
  ok(t[t.length - 1] === 'Beber água', 'Beber água entrou na posição ' + (t.indexOf('Beber água') + 1) + ' de ' + t.length + ': a tarefa nova vai no fim da lista');
  ok(t.length === 5, 'depois de uma sugestão, a lista tem ' + t.length + ' tarefas, e o esperado é 5: ' + t.join(', '));
  await userEvent.click(botao('+ Alongar'));
  await userEvent.click(botao('+ Alongar'));
  const a = titulos().filter((x) => x === 'Alongar').length;
  ok(a <= 2, 'dois cliques em + Alongar deram ' + a + ' tarefas Alongar' + DOBRO);
  ok(a === 2, 'dois cliques em + Alongar deram ' + a + ' tarefa(s) Alongar, e o esperado é 2: cada clique é uma tarefa nova, com o seu id');
  const k = avisoDeKey('Cada tarefa nova precisa de um id que não se repete: o proximoId, no topo do arquivo, que sobe a cada tarefa (proximoId++). Dentro do componente, ele voltaria ao valor inicial a cada renderização');
  ok(!k, k);
});

test('Concluir e Reabrir alternam só a tarefa clicada', async () => {
  const li = itemDe('Pagar a conta de luz');
  ok(li, 'não achei a tarefa Pagar a conta de luz');
  ok(within(li).queryByRole('button', { name: 'Concluir' }), 'Pagar a conta de luz começa aberta, com o botão Concluir');
  await userEvent.click(within(li).getByRole('button', { name: 'Concluir' }));
  const depois = itemDe('Pagar a conta de luz');
  ok(depois && riscada(depois), 'o Concluir de Pagar a conta de luz não a riscou: o alternar muda o objeto da tarefa (tarefa.feita = …) ' + MESMO + '. Crie um array novo com map, e nele um objeto novo para a tarefa clicada, com o feita invertido');
  ok(within(depois).queryByRole('button', { name: 'Reabrir' }), 'Pagar a conta de luz, feita, precisa mostrar o botão Reabrir');
  ok(!riscada(itemDe('Marcar o dentista')), 'o Concluir de Pagar a conta de luz riscou também Marcar o dentista: só a tarefa do id recebido muda');
  await userEvent.click(within(depois).getByRole('button', { name: 'Reabrir' }));
  ok(!riscada(itemDe('Pagar a conta de luz')), 'o Reabrir de Pagar a conta de luz não tirou o risco: o mesmo alternar inverte o feita, de true para false');
});

test('Remover tira só a tarefa clicada', async () => {
  // Comprar pão tem o id 2 e está na posição 1; depois dela, Beber água tem o id 5 e fica na posição 3.
  for (const alvo of ['Comprar pão', 'Beber água']) {
    const antes = titulos();
    const li = itemDe(alvo);
    ok(li, 'não achei a tarefa ' + alvo + (alvo === 'Beber água' ? ', que o + Beber água do primeiro teste põe na lista: confira o adicionar' : ''));
    await userEvent.click(within(li).getByRole('button', { name: 'Remover' }));
    const depois = titulos();
    const outra = depois.includes(alvo) ? saiu(antes, depois) : undefined;
    ok(!outra, 'o Remover de ' + alvo + ' tirou ' + outra + ' no lugar dela: ' + POSICAO);
    ok(!depois.includes(alvo), 'o Remover de ' + alvo + ' não a tirou da lista: o remover tira a tarefa do array do estado (splice) ' + MESMO + '. Entregue um array novo, só com as outras tarefas');
    const esperado = antes.filter((t) => t !== alvo);
    ok(depois.join() === esperado.join(), 'depois do Remover de ' + alvo + ', a lista ficou ' + depois.join(', ') + ', e o esperado é ' + esperado.join(', ') + ': só ela sai, e as outras ficam na mesma ordem');
  }
});

test('Limpar feitas tira as feitas e deixa as abertas', async () => {
  for (const t of ['Pagar a conta de luz', 'Responder o e-mail da Ana']) {
    const li = itemDe(t);
    ok(li, 'não achei a tarefa ' + t);
    const b = within(li).queryByRole('button', { name: 'Concluir' });
    if (b) await userEvent.click(b);
    ok(itemDe(t) && riscada(itemDe(t)), 'o Concluir de ' + t + ' não a riscou: confira o alternar');
  }
  const abertas = itens().filter((li) => !riscada(li)).map(tituloDe);
  ok(botao('Limpar feitas'), 'não achei o botão Limpar feitas');
  await userEvent.click(botao('Limpar feitas'));
  const depois = titulos();
  ok(depois.length < abertas.length + 2, 'o Limpar feitas não tirou nada: ligue o botão (onClick) a uma função que entrega ao setTarefas só as tarefas abertas');
  ok(depois.join() === abertas.join(), 'depois do Limpar feitas, a lista ficou ' + depois.join(', ') + ', e as abertas eram ' + abertas.join(', '));
});

test('Descartar alterações volta à lista do começo, quantas vezes for', async () => {
  ok(botao('Descartar alterações'), 'não achei o botão Descartar alterações');
  await userEvent.click(botao('Descartar alterações'));
  const t = titulos();
  ok(t.join() === INICIAIS.join(), 'depois do Descartar alterações, a lista é ' + t.join(', ') + ', e a do começo é ' + INICIAIS.join(', ') + ': o estado começou com o array do dados.js, e o push ou o splice mudaram esse array. Entregue sempre um array novo ao setTarefas');
  const erradas = INICIAIS.filter((x) => riscada(itemDe(x)) !== (x === 'Comprar pão'));
  ok(!erradas.length, 'depois do Descartar alterações, ' + erradas.join(', ') + (erradas.length > 1 ? ' voltaram' : ' voltou') + ' com outro estado: o alternar mudou o objeto da tarefa, que é o mesmo do dados.js. Crie um objeto novo, com o spread da tarefa e o feita invertido');
  // Agora o estado é o próprio array do dados.js, com Comprar pão feita: um splice no Limpar feitas mudaria esse array.
  await userEvent.click(botao('Limpar feitas'));
  ok(!titulos().includes('Comprar pão'), 'depois do Descartar alterações, o Limpar feitas não tirou Comprar pão, que é feita: confira o Limpar feitas');
  await userEvent.click(botao('Descartar alterações'));
  ok(titulos().join() === INICIAIS.join(), 'cliquei em Descartar alterações, Limpar feitas e Descartar alterações de novo, e a lista ficou ' + titulos().join(', ') + ': depois do primeiro Descartar, o estado era o array do dados.js, e o Limpar feitas mudou esse array (splice). Entregue ao setTarefas um array novo, só com as abertas, com um filter');
  // Segunda rodada: o estado é de novo o array do dados.js, e um splice logo no primeiro clique o mudaria.
  await userEvent.click(within(itemDe('Responder o e-mail da Ana')).getByRole('button', { name: 'Remover' }));
  await userEvent.click(within(itemDe('Marcar o dentista')).getByRole('button', { name: 'Concluir' }));
  ok(riscada(itemDe('Marcar o dentista')), 'depois do Descartar alterações, o Concluir de Marcar o dentista não a riscou: confira o alternar');
  await userEvent.click(botao('+ Ler 10 páginas'));
  ok(!titulos().includes('Responder o e-mail da Ana'), 'depois do Descartar alterações, o Remover de Responder o e-mail da Ana não a tirou da lista (ficou ' + titulos().join(', ') + '): confira o remover');
  ok(titulos().includes('Ler 10 páginas'), 'depois do Descartar alterações, o + Ler 10 páginas não pôs a tarefa na lista (ficou ' + titulos().join(', ') + '): confira o adicionar');
  await userEvent.click(botao('Descartar alterações'));
  const t2 = titulos();
  const sobrou = t2.filter((x) => !INICIAIS.includes(x));
  const faltou = INICIAIS.filter((x) => !t2.includes(x));
  ok(!sobrou.length, 'no segundo Descartar alterações, ' + sobrou.join(', ') + ' continuou na lista: depois do primeiro, o estado voltou a ser o array do dados.js, e o adicionar mudou esse array (push). Entregue ao setTarefas um array novo, com as tarefas de agora e a nova');
  ok(!faltou.length, 'no segundo Descartar alterações, ' + faltou.join(', ') + ' não voltou: depois do primeiro, o estado voltou a ser o array do dados.js, e o remover mudou esse array (splice). Entregue ao setTarefas um array novo, sem a tarefa do id');
  ok(!riscada(itemDe('Marcar o dentista')), 'concluí Marcar o dentista depois do primeiro Descartar alterações, e o segundo não a reabriu: o estado voltou a ser o array do dados.js, e o alternar mudou um objeto dele. Crie um objeto novo para a tarefa que muda');
});

test('sem aviso do React no console', () => {
  const aviso = avisoDeKey('Cada tarefa precisa de um id que não se repete, e a key vem dele') || avisoGeral();
  ok(!aviso, aviso);
});`,
          explain: c`Cada função entrega ao ´setTarefas´ um array novo: o spread com a tarefa nova no fim, o ´map´ com ´{ ...t, feita: !t.feita }´ só para a clicada, e o ´filter´ para o Remover e o Limpar feitas. O ´dados.js´ nunca muda, e por isso o Descartar alterações sempre volta à lista do começo. As atualizadoras (´setTarefas((ts) => [...ts, nova])´, com a ´nova´ criada antes) e o ´toSpliced´ no remover, com a posição achada pelo id (´tarefas.toSpliced(tarefas.findIndex((t) => t.id === id), 1)´), também passam. Já ´tarefas.toSpliced(id, 1)´ usa o id como posição e tira outra tarefa. ´setTarefas([...tarefas])´ depois do ´push´, do ´splice´ ou do ´tarefa.feita = …´ faz a tela reagir, mas o array e os objetos do ´dados.js´ já mudaram: o Descartar traz as mudanças de volta.` },
      ],
    },

    // ─────────────────────────────── Lição 2 ───────────────────────────────
    {
      id: 'react-02-l2', title: 'Listas com map e key estável', minutes: 40,
      refs: [R.listas(), R.preservar(), R.fragment(), R.arrays('Making other changes to an array')],
      theory: c`
No módulo Componentes, props e eventos, a ´key´ calava um aviso. Com estado, a lista muda: entra tarefa, sai tarefa, a ordem troca. A ´key´ é como o React sabe qual item é qual de uma renderização para a próxima, e com cada item vão o estado do componente dele e o que está no DOM: o texto digitado num campo, uma caixa marcada, um ´<details>´ aberto.

### De onde vem a ´key´

- Dos dados: o ´id´ que veio do banco, da API ou do ´dados.js´.
- De quem cria o item: um id novo no momento em que o item nasce, guardado nele. Pode ser um contador fora do componente (´let proximoId = 4´ no topo do arquivo, e ´proximoId++´ a cada item) ou ´crypto.randomUUID()´. O ´crypto.randomUUID´ só existe em contexto seguro, em HTTPS e no ´localhost´, onde rodam o Vite e a trilha; numa página servida por ´http://´ de outro endereço, ele não existe. O contador funciona em qualquer lugar.
- Nunca criada na hora de desenhar. Com ´key={Math.random()}´, ou ´crypto.randomUUID()´ no JSX, cada renderização dá uma ´key´ nova, e o React cria todos os itens de novo, perdendo o que estava neles.
- O título também não serve: duas tarefas podem ter o mesmo, e o React avisa ´Encountered two children with the same key´.

### O índice só serve para lista que não muda

Sem ´key´, o React usa a posição de cada item e avisa: Each child in a list should have a unique "key" prop., com o nome do componente em Check the render method of ´ListaDeTarefas´. Com ´key={i}´, o índice do ´map´, o aviso some, mas a ´key´ continua sendo a posição. Enquanto a lista só cresce no fim, dá certo. Quando sai um item, entra um no topo ou a ordem troca, o que estava numa posição fica com o item que chega nela:

´´´jsx
{convidados.map((c, i) => (
  <li key={i}>
    <label><input type="checkbox" /> {c.nome}</label>
    <button type="button" onClick={() => remover(c.id)}>Remover</button>
  </li>
))}
´´´

Marque a Ana, a primeira, e remova-a: a caixa marcada continua no primeiro ´<li>´, que agora mostra o Bruno. O React não avisa nada. Com ´key={c.id}´, a caixa sai junto com a Ana. O mesmo vale para o estado de um componente: um ´<ItemDeTarefa>´ com ´useState´ fica na posição, e não com a tarefa.

### Mais de um elemento por item

Quando o ´map´ devolve dois irmãos, a ´key´ vai num Fragment. O atalho ´<>´ não aceita ´key´ (´<key={t.id}>´ é erro de sintaxe): escreva ´Fragment´, importado do ´react´.

´´´jsx
import { Fragment } from 'react';

{termos.map((t) => (
  <Fragment key={t.id}>
    <dt>{t.palavra}</dt>
    <dd>{t.definicao}</dd>
  </Fragment>
))}
´´´

### Ordenar para mostrar

A ordem da tela se calcula na renderização, a partir do estado ou das props. O ´sort´ ordena o próprio array, e o array é o do estado (ou o que chegou por props): a ordem de antes se perde. Ordene uma cópia:

´´´jsx
const visiveis = ordem === 'nome'
  ? convidados.toSorted((a, b) => a.nome.localeCompare(b.nome))
  : convidados;
´´´

´toSorted´ devolve um array novo, como ´[...convidados].sort(…)´. Com a ´key´ no ´id´, cada item leva o seu estado para a posição nova.
`,
      exercises: [
        { id: 'react-02-l2-x1', type: 'exemplo', nivel: 1, stack: 'react',
          refs: [R.listas('Why does React need keys?'), R.preservar()],
          prompt: c`Duas listas de convidados iguais, que só mudam na ´key´. Marque a Ana nas duas e clique em Remover na Ana nas duas: na lista com ´key={i}´, a marca fica no primeiro item, que agora é o Bruno. Na com ´key={c.id}´, ela sai com a Ana. Recomeçar volta as duas listas ao começo.`,
          tela: [
            { nome: 'App.jsx', codigo: c`import ListaDeConvidados from './ListaDeConvidados';

export default function App() {
  return (
    <main>
      <h1>Convidados</h1>
      <div className="lado-a-lado">
        <ListaDeConvidados titulo="key={i}" usarIndice />
        <ListaDeConvidados titulo="key={c.id}" />
      </div>
    </main>
  );
}
` },
            { nome: 'ListaDeConvidados.jsx', codigo: c`import { useState } from 'react';

const CONVIDADOS = [
  { id: 'ana', nome: 'Ana' },
  { id: 'bruno', nome: 'Bruno' },
  { id: 'carla', nome: 'Carla' },
];

export default function ListaDeConvidados({ titulo, usarIndice = false }) {
  // Cada lista tem os seus convidados no estado
  const [convidados, setConvidados] = useState(CONVIDADOS);

  function remover(id) {
    setConvidados(convidados.filter((c) => c.id !== id));
  }

  return (
    <section>
      <h2>{titulo}</h2>
      <ul>
        {/* A única diferença entre as duas listas é a key */}
        {convidados.map((c, i) => (
          <li key={usarIndice ? i : c.id}>
            <label><input type="checkbox" /> {c.nome}</label>
            <button type="button" onClick={() => remover(c.id)}>Remover</button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setConvidados(CONVIDADOS)}>Recomeçar</button>
    </section>
  );
}
` },
            { nome: 'index.css', codigo: c`body {
  margin: 0;
  font-family: system-ui, sans-serif;
  color: #1f2328;
}
main { padding: 16px 20px; }
h1 { margin: 0 0 12px; font-size: 1.4rem; }
h2 { margin: 0 0 8px; font-size: 1rem; font-family: ui-monospace, monospace; }
.lado-a-lado {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}
section {
  padding: 12px;
  border: 1px solid #d0d7de;
  border-radius: 8px;
}
ul { margin: 0 0 12px; padding: 0; list-style: none; }
li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 4px 0;
}
button {
  padding: 2px 10px;
  border: 1px solid #1f7a8c;
  border-radius: 6px;
  background: #ffffff;
  color: #1f7a8c;
  font: inherit;
  cursor: pointer;
}
` },
            { nome: 'main.jsx', codigo: MAIN },
            { nome: 'index.html', codigo: INDEX_HTML },
          ],
          explain: c`A caixa de marcar não tem estado no React: quem guarda a marca é o próprio ´<input>´ do DOM. Depois de remover a Ana, a lista com ´key={i}´ ainda tem as keys 0 e 1, e o React reaproveita os dois primeiros ´<li>´ (o primeiro, com a caixa marcada) para Bruno e Carla. Na lista com ´key={c.id}´, as keys que sobram são ´bruno´ e ´carla´: o ´<li>´ da ´ana´ sai inteiro, com a caixa. Nenhuma das duas listas faz o React avisar.` },

        { id: 'react-02-l2-q1', type: 'quiz', nivel: 1,
          refs: [R.listas('Where to get your key'), R.listas('Rules of keys')],
          q: 'Os comentários chegam de uma API como `{ id, autor, texto }`, e a mesma pessoa pode comentar mais de uma vez. Qual `key` usar no `map`?',
          options: [
            '`key={c.autor}`: o autor diz de quem é cada comentário',
            '`key={i}`: o índice do `map` nunca se repete na lista',
            '`key={Math.random()}`: um número sorteado nunca se repete',
            '`key={c.id}`: ele vem dos dados e não muda',
          ],
          answer: 3,
          explain: c`O ´id´ identifica o comentário e é o mesmo em toda renderização. O autor se repete quando a mesma pessoa comenta duas vezes, e o React avisa da ´key´ repetida. O índice é a posição: quando um comentário sai ou entra no topo, a ´key´ passa a apontar para outro. E um número sorteado muda a cada renderização, e o React cria todos os itens de novo.` },

        { id: 'react-02-l2-q2', type: 'quiz', nivel: 2, lang: 'jsx',
          refs: [R.preservar('State is tied to a position in the render tree'), R.listas('Why does React need keys?')],
          q: 'A lista tem Pão, Leite e Café, nessa ordem, desenhados com `tarefas.map((t, i) => <Item key={i} titulo={t.titulo} />)`. Você abre os detalhes do Pão e depois remove o Pão. O que a lista mostra?',
          code: c`function Item({ titulo }) {
  const [aberto, setAberto] = useState(false);

  return (
    <li>
      {titulo}
      <button type="button" onClick={() => setAberto(!aberto)}>Detalhes</button>
      {aberto && <p>Detalhes de {titulo}</p>}
    </li>
  );
}`,
          options: [
            'Leite e Café, os dois fechados: os detalhes saíram junto com o Pão',
            'Leite com "Detalhes de Leite" aberto, e Café fechado',
            'Leite e Café fechados, e um aviso de key no console',
            'Leite e Café abertos: o React abre todos para não perder estado',
          ],
          answer: 1,
          explain: c`Com ´key={i}´, o ´Item´ da posição 0 guarda o ´aberto: true´. Depois de remover o Pão, quem está na posição 0 é o Leite, e o React entrega a ele aquele mesmo componente, com o estado aberto: aparece "Detalhes de Leite". O Café fica com o estado da posição 1, fechado. A ´key´ com índice não faz o React avisar. Com ´key={t.id}´, o componente do Pão sai com o estado dele.` },

        { id: 'react-02-l2-g1', type: 'lacuna', nivel: 2, lang: 'jsx',
          refs: [R.fragment('Rendering a list of Fragments'), R.arrays('Making other changes to an array'), R.listas('Where to get your key')],
          prompt: 'Complete a playlist: cada música vira um par de `<dt>` e `<dd>`, a ordem por duração não muda o estado, e a música nova ganha um id.',
          contexto: c`O ´map´ devolve um Fragment por música, com a ´key´ no id. Ordenar por duração mostra uma cópia ordenada, e o array do estado continua na ordem de antes. A música nova recebe o próximo número do contador. O código preenchido monta sem erro.`,
          dicas: [
            'Uma lacuna é o que o arquivo importa do `react` além do `useState`; as outras estão na ordenação, no id da música nova e na prop do Fragment.',
            'O atalho `<>` não aceita props: o Fragment com `key` é escrito por extenso, e por isso vem do import. Para ordenar sem mexer no array, o método que devolve um array novo já ordenado.',
            'O id novo usa o contador do topo do arquivo e o faz subir na mesma expressão. A prop do Fragment é a que identifica cada item para o React.',
          ],
          code: c`import { {{0}}, useState } from 'react';

let proximoId = 4;

export default function Playlist() {
  const [musicas, setMusicas] = useState([
    { id: 1, nome: 'Aquarela', segundos: 255 },
    { id: 2, nome: 'Trem das Onze', segundos: 190 },
    { id: 3, nome: 'Garota de Ipanema', segundos: 320 },
  ]);
  const [porDuracao, setPorDuracao] = useState(false);

  const visiveis = porDuracao ? musicas.{{1}}((a, b) => a.segundos - b.segundos) : musicas;

  function adicionar(nome, segundos) {
    setMusicas([...musicas, { id: {{2}}, nome, segundos }]);
  }

  return (
    <>
      <button type="button" onClick={() => setPorDuracao(!porDuracao)}>Ordenar por duração</button>
      <button type="button" onClick={() => adicionar('Asa Branca', 200)}>+ Asa Branca</button>
      <dl>
        {visiveis.map((m) => (
          <Fragment {{3}}={m.id}>
            <dt>{m.nome}</dt>
            <dd>{m.segundos} s</dd>
          </Fragment>
        ))}
      </dl>
    </>
  );
}`,
          answers: [['Fragment'], ['toSorted'], ['proximoId++'], ['key']],
          explain: c`O ´Fragment´ por extenso aceita a ´key´, e por isso é importado do ´react´. ´toSorted´ devolve uma cópia ordenada: o estado continua na ordem em que as músicas entraram, e desligar a ordenação mostra essa ordem de novo. ´proximoId++´ usa o 4 e deixa o contador em 5 para a próxima; ele fica no handler, que roda uma vez por clique (numa atualizadora, que o ´StrictMode´ chama duas vezes, subiria duas). A ´key´ no Fragment identifica o par ´<dt>´ e ´<dd>´ de cada música.` },

        { id: 'react-02-l2-t1', type: 'tela', nivel: 2, stack: 'react',
          refs: [R.listas('Keeping list items in order with key'), R.arrays('Making other changes to an array')],
          prompt: c`A lista de tarefas ordena por título e por prazo, com os botões do ´App´ (pronto). Mas o console mostra um aviso do React, a Ordem de criação não volta à ordem dos dados depois de ordenar, e os detalhes abertos de uma tarefa ficam com outra quando a ordem muda. Conserte a ´ListaDeTarefas.jsx´:

- cada ´<li>´ ganha uma ´key´ que identifica a tarefa;
- ordenar não muda o array que a lista recebe: Ordem de criação mostra as tarefas na ordem do ´dados.js´, sempre;
- os detalhes que a pessoa abriu (o ´<details>´ de cada tarefa) continuam com a mesma tarefa quando a ordem muda.

As funções de comparação, ´porTitulo´ e ´porPrazo´, já estão certas.`,
          contexto: c`| Botão | Ordem da lista |
|---|---|
| Ordem de criação | Pagar a conta de luz, Comprar pão, Marcar o dentista, Responder o e-mail da Ana, Estudar listas |
| Por título | Comprar pão, Estudar listas, Marcar o dentista, Pagar a conta de luz, Responder o e-mail da Ana |
| Por prazo | Comprar pão, Responder o e-mail da Ana, Pagar a conta de luz, Estudar listas, Marcar o dentista |

Os testes leem o console (a lista sem ´key´ faz o React avisar), clicam nos botões com o ´userEvent´ e conferem a ordem dos títulos (o ´<summary>´ de cada ´<li>´), voltando à Ordem de criação depois de ordenar. Também abrem os detalhes de Comprar pão, ordenam Por título e conferem quais detalhes ficaram abertos.`,
          dicas: [
            'O aviso do console diz em qual componente falta a `key`. Ela vai no elemento que o `map` devolve, e o valor vem dos dados.',
            'O `sort` ordena o próprio array e o devolve: a lista ordenada e o array dos dados viram a mesma coisa, e a ordem de criação se perde. A tabela da teoria tem o método que ordena uma cópia.',
            'Troque os dois `sort` pelo método que devolve um array novo, com as mesmas funções de comparação, e ponha no `<li>` a `key` com o `id` da tarefa. Com o índice, os detalhes abertos ficam na posição.',
          ],
          arquivos: projeto(
            { nome: 'ListaDeTarefas.jsx',
              starter: c`const porTitulo = (a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR');
const porPrazo = (a, b) => a.prazo.localeCompare(b.prazo);

export default function ListaDeTarefas({ tarefas, ordem }) {
  let visiveis = tarefas;
  if (ordem === 'titulo') visiveis = tarefas.sort(porTitulo);
  if (ordem === 'prazo') visiveis = tarefas.sort(porPrazo);

  return (
    <ul className="tarefas">
      {visiveis.map((t) => (
        <li className="tarefa">
          <details>
            <summary>{t.titulo}</summary>
            <p>Até {t.prazo.slice(8)}/{t.prazo.slice(5, 7)}. {t.detalhes}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}
`,
              solucao: c`const porTitulo = (a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR');
const porPrazo = (a, b) => a.prazo.localeCompare(b.prazo);

export default function ListaDeTarefas({ tarefas, ordem }) {
  let visiveis = tarefas;
  if (ordem === 'titulo') visiveis = tarefas.toSorted(porTitulo);
  if (ordem === 'prazo') visiveis = tarefas.toSorted(porPrazo);

  return (
    <ul className="tarefas">
      {visiveis.map((t) => (
        <li key={t.id} className="tarefa">
          <details>
            <summary>{t.titulo}</summary>
            <p>Até {t.prazo.slice(8)}/{t.prazo.slice(5, 7)}. {t.detalhes}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}
` },
            pronto('App.jsx', ORDENAR_APP),
            pronto('dados.js', DADOS_PRAZO),
          ),
          tests: c`${AVISOS}
const CRIACAO = ['Pagar a conta de luz', 'Comprar pão', 'Marcar o dentista', 'Responder o e-mail da Ana', 'Estudar listas'];
const TITULO = ['Comprar pão', 'Estudar listas', 'Marcar o dentista', 'Pagar a conta de luz', 'Responder o e-mail da Ana'];
const PRAZO = ['Comprar pão', 'Responder o e-mail da Ana', 'Pagar a conta de luz', 'Estudar listas', 'Marcar o dentista'];
const itens = () => $$('#root .tarefas li');
const tituloDe = (li) => texto(li.querySelector('summary') ?? li);
const ordem = () => itens().map(tituloDe);
const botao = (n) => screen.queryByRole('button', { name: n });
async function ordenar(n) {
  ok(botao(n), 'não achei o botão ' + n);
  await userEvent.click(botao(n));
}

test('sem aviso de key no console', () => {
  ok(itens().length === 5, 'a lista precisa das 5 tarefas, cada uma num <li>: confira em "Erros" o que o React avisou');
  const k = avisoDeKey('A key vai no <li> que o map devolve, com o id da tarefa');
  ok(!k, k);
});

test('Por título põe as tarefas em ordem alfabética', async () => {
  await ordenar('Por título');
  ok(ordem().join() === TITULO.join(), 'com Por título, a lista ficou ' + ordem().join(', ') + ', e a ordem alfabética é ' + TITULO.join(', '));
});

test('Por prazo põe primeiro a que vence antes', async () => {
  await ordenar('Por prazo');
  ok(ordem().join() === PRAZO.join(), 'com Por prazo, a lista ficou ' + ordem().join(', ') + ', e a ordem dos prazos é ' + PRAZO.join(', '));
});

test('Ordem de criação volta à ordem dos dados', async () => {
  await ordenar('Ordem de criação');
  ok(ordem().join() === CRIACAO.join(), 'depois de ordenar, a Ordem de criação mostra ' + ordem().join(', ') + ', e a ordem dos dados é ' + CRIACAO.join(', ') + ': o sort ordena o próprio array que a lista recebe (o do dados.js), e a ordem de antes se perde. Ordene uma cópia, que devolve um array novo');
});

test('os detalhes abertos acompanham a sua tarefa ao ordenar', async () => {
  await ordenar('Ordem de criação');
  for (const li of itens()) {
    const d = li.querySelector('details');
    if (d && d.open) await userEvent.click(li.querySelector('summary'));
  }
  const antes = ordem();
  const pos = antes.indexOf('Comprar pão');
  const li = itens()[pos];
  ok(li && li.querySelector('details') && li.querySelector('summary'), 'cada tarefa precisa do <details> com o título no <summary>');
  await userEvent.click(li.querySelector('summary'));
  ok(li.querySelector('details').open, 'o clique no título de Comprar pão não abriu os detalhes dela');
  await ordenar('Por título');
  const abertos = itens().filter((l) => l.querySelector('details')?.open).map(tituloDe);
  if (!abertos.length) ok(false, 'os detalhes de Comprar pão fecharam ao ordenar: a key mudou, e o React criou o item de novo. A key fica no <li> e é a mesma para a mesma tarefa em toda renderização: o id dela');
  ok(abertos.join() === 'Comprar pão', 'abri os detalhes de Comprar pão e ordenei Por título, e os detalhes abertos agora são os de ' + abertos.join(', ') + ', que está na posição em que Comprar pão estava: com o índice (ou sem key), o React reaproveita o <li> da posição para a tarefa que chega nela. A key identifica a tarefa: o id dela');
});

test('sem aviso do React no console', () => {
  const aviso = avisoDeKey('A key vai no <li> que o map devolve, com o id da tarefa') || avisoGeral();
  ok(!aviso, aviso);
});`,
          explain: c`Com ´key={t.id}´, o React reconhece cada tarefa em qualquer posição: o ´<li>´ de Comprar pão, com o ´<details>´ aberto, vai para o primeiro lugar junto com ela. O ´toSorted´ devolve uma cópia ordenada, e o array do ´dados.js´ continua na ordem de criação, que aparece de novo no botão dela. ´[...tarefas].sort(porTitulo)´ e ´tarefas.slice().sort(porTitulo)´ também passam. Com ´key={i}´, o aviso some, mas o ´<details>´ aberto fica na segunda posição; com a ´key´ no ´<details>´, o aviso continua, porque ela vai no elemento que o ´map´ devolve.` },

        { id: 'react-02-l2-t2', type: 'tela', nivel: 3, stack: 'react',
          refs: [R.listas('Where to get your key'), R.preservar('Option 2: Resetting state with a key'), R.arrays('Adding to an array'), R.arrays('Removing from an array')],
          prompt: c`Cada tarefa tem um botão Detalhes, que abre e fecha os detalhes dela: o ´ItemDeTarefa.jsx´, pronto, guarda isso no próprio estado. Faltam as funções do ´App.jsx´, e a ´ListaDeTarefas.jsx´ usa o índice como ´key´. Termine a tela:

- no ´App´, ´adicionar(titulo)´ põe a tarefa da sugestão no topo da lista (a mais nova primeiro), com um id novo que nunca se repete;
- no ´App´, ´remover(id)´ tira só a tarefa do id;
- na ´ListaDeTarefas´, a ´key´ de cada item identifica a tarefa, para os detalhes abertos ficarem com ela quando a lista muda.

A mesma sugestão pode entrar mais de uma vez: são tarefas diferentes, com o mesmo título.`,
          contexto: c`| Ação | O que a lista mostra |
|---|---|
| Detalhes em Pagar a conta de luz e + Beber água | Beber água no topo, fechada; Pagar a conta de luz continua aberta |
| Detalhes em Marcar o dentista; Remover em Beber água e em Comprar pão | Marcar o dentista continua aberta, e só ela |
| + Alongar duas vezes | duas tarefas Alongar no topo |

Os testes clicam com o ´userEvent´ e conferem a ordem dos títulos e quais detalhes estão abertos (o parágrafo ´.detalhes´ dentro do ´<li>´). Eles também leem o console: uma ´key´ repetida faz o React avisar, e a página certa não deixa aviso.`,
          dicas: [
            'Comece pelas funções do `App`: a tarefa nova é um objeto com `id` e `titulo`, e entra num array novo antes das outras; o remover entrega um array novo sem a tarefa do id.',
            'O id novo vem de um contador que não volta ao começo a cada renderização, por isso ele mora fora do componente. Com `key={i}`, os detalhes abertos ficam na posição: abra uma tarefa, adicione uma sugestão e veja.',
            'Na `ListaDeTarefas`, a `key` sai do mesmo campo que você criou na tarefa nova e que as tarefas do `dados.js` já têm. O título não serve, porque a mesma sugestão pode entrar duas vezes.',
          ],
          arquivos: projeto(
            { nome: 'App.jsx',
              starter: c`import { useState } from 'react';
import ListaDeTarefas from './ListaDeTarefas';
import Sugestoes from './Sugestoes';
import { tarefas as TAREFAS } from './dados';

export default function App() {
  const [tarefas, setTarefas] = useState(TAREFAS);

  function adicionar(titulo) {
    // a tarefa nova entra no topo da lista, com um id novo
  }

  function remover(id) {
    // a tarefa com esse id sai da lista
  }

  return (
    <main>
      <h1>Tarefas</h1>
      <Sugestoes aoAdicionar={adicionar} />
      <ListaDeTarefas tarefas={tarefas} aoRemover={remover} />
    </main>
  );
}
`,
              solucao: c`import { useState } from 'react';
import ListaDeTarefas from './ListaDeTarefas';
import Sugestoes from './Sugestoes';
import { tarefas as TAREFAS } from './dados';

let proximoId = 5;

export default function App() {
  const [tarefas, setTarefas] = useState(TAREFAS);

  function adicionar(titulo) {
    setTarefas([{ id: proximoId++, titulo }, ...tarefas]);
  }

  function remover(id) {
    setTarefas(tarefas.filter((t) => t.id !== id));
  }

  return (
    <main>
      <h1>Tarefas</h1>
      <Sugestoes aoAdicionar={adicionar} />
      <ListaDeTarefas tarefas={tarefas} aoRemover={remover} />
    </main>
  );
}
` },
            { nome: 'ListaDeTarefas.jsx',
              starter: c`import ItemDeTarefa from './ItemDeTarefa';

export default function ListaDeTarefas({ tarefas, aoRemover }) {
  return (
    <ul className="tarefas">
      {tarefas.map((tarefa, i) => (
        <ItemDeTarefa key={i} tarefa={tarefa} aoRemover={aoRemover} />
      ))}
    </ul>
  );
}
`,
              solucao: c`import ItemDeTarefa from './ItemDeTarefa';

export default function ListaDeTarefas({ tarefas, aoRemover }) {
  return (
    <ul className="tarefas">
      {tarefas.map((tarefa) => (
        <ItemDeTarefa key={tarefa.id} tarefa={tarefa} aoRemover={aoRemover} />
      ))}
    </ul>
  );
}
` },
            pronto('ItemDeTarefa.jsx', ITEM_L2),
            pronto('Sugestoes.jsx', SUGESTOES),
            pronto('dados.js', DADOS_DETALHES),
          ),
          tests: c`${AVISOS}
const INICIAIS = ['Pagar a conta de luz', 'Comprar pão', 'Marcar o dentista', 'Responder o e-mail da Ana'];
const itens = () => $$('#root .tarefas li');
const tituloDe = (li) => texto(li.querySelector('span') ?? li);
const titulos = () => itens().map(tituloDe);
const itemDe = (t) => itens().find((li) => tituloDe(li) === t) ?? null;
const aberto = (li) => !!li?.querySelector('.detalhes');
const abertos = () => itens().filter(aberto).map(tituloDe);
const detalhes = (li) => within(li).getByRole('button', { name: 'Detalhes' });
const botao = (n) => screen.queryByRole('button', { name: n });
async function fecharTodos() {
  for (const li of itens()) if (aberto(li)) await userEvent.click(detalhes(li));
}
${REMOVER}
// Uma key numérica repetida é um id que se repetiu; uma de texto, o título usado como key.
const idRepetido = () => errosDoConsole().some((l) => /two children with the same key, ´\d+´/.test(l));
const ID_REPETIDO = 'O id da tarefa nova se repetiu. O contador que gera os ids fica fora do componente, no topo do arquivo: dentro dele, ele volta ao valor inicial a cada renderização. E um id como tarefas.length + 1 se repete depois de um Remover, quando a lista encolhe e o tamanho volta a um número que já é id';
const SOBE = 'com key={i}, o React deixa o estado de cada ItemDeTarefa na posição, e quem chega na posição fica com ele. A key identifica a tarefa: o id dela';
const MUDA = 'a key mudou, e o React criou os itens de novo, sem o estado de antes. A key é a mesma para a mesma tarefa em toda renderização: o id, criado uma vez, quando a tarefa nasce';
// A key que falta, pelo elemento que o map devolve (o aviso do React só diz o componente): um Fragment (<> ou
// <Fragment>) em volta do <ItemDeTarefa> é o elemento de fora, e a key vai nele.
const fragmentoNoMap = () => /\.map\(\s*(?:\([^)]*\)|\w+)\s*=>\s*(?:\{\s*return\s*)?\(?\s*<(?:>|(?:React\.)?Fragment\b)/.test(fonte('ListaDeTarefas.jsx'));
const SEM_KEY = () => (fragmentoNoMap()
  ? 'O map devolve um Fragment (<>…</>) em volta do <ItemDeTarefa>, e a key vai no elemento de fora, o próprio Fragment. O <> não aceita key: use <Fragment key={tarefa.id}>, importado do react, ou tire o Fragment e ponha a key no <ItemDeTarefa>'
  : 'A key vai no <ItemDeTarefa> que o map devolve, com o id da tarefa');

test('a sugestão entra no topo, e os detalhes abertos ficam com a sua tarefa', async () => {
  ok($('#root').childElementCount, 'a página ficou vazia: confira em "Erros" o que o React avisou');
  ok(titulos().join() === INICIAIS.join(), 'a lista precisa começar com as 4 tarefas do dados.js, na ordem');
  await userEvent.click(detalhes(itemDe('Pagar a conta de luz')));
  ok(aberto(itemDe('Pagar a conta de luz')), 'o botão Detalhes de Pagar a conta de luz não abriu os detalhes dela');
  await userEvent.click(botao('+ Beber água'));
  const t = titulos();
  ok(t.includes('Beber água'), 'o clique em + Beber água não mudou a lista: o adicionar do App entrega ao setTarefas um array novo, com a tarefa nova e as de agora');
  ok(t[0] === 'Beber água', 'Beber água entrou na posição ' + (t.indexOf('Beber água') + 1) + ': a tarefa nova vai no topo, antes das outras');
  ok(t.length === 5, 'depois de uma sugestão, a lista tem ' + t.length + ' tarefas, e o esperado é 5: ' + t.join(', '));
  ok(!aberto(itemDe('Beber água')), 'Beber água acabou de entrar e apareceu com os detalhes abertos, e quem estava aberta era Pagar a conta de luz: ' + SOBE);
  ok(aberto(itemDe('Pagar a conta de luz')), 'os detalhes de Pagar a conta de luz fecharam quando Beber água entrou: ' + MUDA);
});

test('Remover tira só a tarefa clicada, e os detalhes abertos ficam com a sua tarefa', async () => {
  await fecharTodos();
  const alvo = itemDe('Marcar o dentista');
  ok(alvo, 'não achei a tarefa Marcar o dentista');
  await userEvent.click(detalhes(alvo));
  // Beber água, no topo, tem o id 5 e está na posição 0; Comprar pão, depois, o id 2 e a posição 1. As duas estão
  // acima de Marcar o dentista, que muda de posição a cada Remover.
  for (const t of ['Beber água', 'Comprar pão']) {
    const antes = titulos();
    const li = itemDe(t);
    ok(li, 'não achei a tarefa ' + t + (t === 'Beber água' ? ', que o + Beber água do primeiro teste põe no topo: confira o adicionar' : ''));
    await userEvent.click(within(li).getByRole('button', { name: 'Remover' }));
    const depois = titulos();
    const outra = depois.includes(t) ? saiu(antes, depois) : undefined;
    ok(!outra, 'o Remover de ' + t + ' tirou ' + outra + ' no lugar dela: ' + POSICAO);
    ok(!depois.includes(t), 'o Remover de ' + t + ' não a tirou da lista: o remover do App entrega ao setTarefas um array novo, sem a tarefa do id (o id, e não a posição na lista)');
    const esperado = antes.filter((x) => x !== t);
    ok(depois.join() === esperado.join(), 'depois do Remover de ' + t + ', a lista ficou ' + depois.join(', ') + ', e o esperado é ' + esperado.join(', '));
    if (!abertos().length) ok(false, 'os detalhes de Marcar o dentista fecharam quando ' + t + ' saiu: ' + MUDA);
    ok(abertos().join() === 'Marcar o dentista', 'depois de remover ' + t + ', os detalhes abertos são os de ' + abertos().join(', ') + ', e eu tinha aberto os de Marcar o dentista: ' + SOBE);
  }
});

test('a mesma sugestão duas vezes vira duas tarefas', async () => {
  await userEvent.click(botao('+ Alongar'));
  await userEvent.click(botao('+ Alongar'));
  // Antes de contar: com uma key repetida, o React pode desenhar a lista errada.
  // a key repetida: o id que se repetiu, ou o título usado como key; a que falta: onde ela vai
  const k = avisoDeKey(idRepetido()
    ? ID_REPETIDO
    : 'O título não serve de key: duas tarefas podem ter o mesmo. Cada tarefa nova ganha um id que não se repete, de um contador fora do componente, e a key vem dele', SEM_KEY());
  ok(!k, k);
  const t = titulos();
  const n = t.filter((x) => x === 'Alongar').length;
  ok(n === 2, 'dois cliques em + Alongar deram ' + n + ' tarefa(s) Alongar, e o esperado é 2: ' + t.join(', '));
  ok(t[0] === 'Alongar' && t[1] === 'Alongar', 'as duas tarefas Alongar vão no topo: ' + t.join(', '));
});

test('sem aviso do React no console', () => {
  const aviso = avisoDeKey(idRepetido() ? ID_REPETIDO : 'A key vai no <ItemDeTarefa> que o map devolve, com o id da tarefa', SEM_KEY()) || avisoGeral();
  ok(!aviso, aviso);
});`,
          explain: c`O ´proximoId´, no topo do arquivo, dá a cada tarefa nova um id que não se repete, e ´[nova, ...tarefas]´ a põe no topo. Com ´key={tarefa.id}´, o React reconhece cada tarefa em qualquer posição: o ´ItemDeTarefa´ de Pagar a conta de luz desce uma posição com o estado aberto, e Beber água nasce com um componente novo, fechado. As atualizadoras (´setTarefas((ts) => [nova, ...ts])´, com a ´nova´ criada antes) e o ´toSpliced´ com a posição achada pelo id também passam, e um id de ´crypto.randomUUID()´ também. Com ´key={i}´, Beber água herda os detalhes abertos da posição 0; com ´key={tarefa.titulo}´, as duas tarefas Alongar dão uma ´key´ repetida; com um ´let proximoId´ dentro do ´App´, o id volta ao começo a cada renderização e se repete; e ´tarefas.length + 1´ repete um id depois de um Remover. ´tarefas.toSpliced(id, 1)´ usa o id como posição: Beber água, de id 5, está na posição 0.` },
      ],
    },

    // ─────────────────────────────── Lição 3 ───────────────────────────────
    {
      id: 'react-02-l3', title: 'Formulário controlado e estado derivado', minutes: 50,
      refs: [R.input(), R.eventos('Preventing default behavior'), R.estrutura('Avoid redundant state'), R.compartilhar()],
      theory: c`
Até aqui, as tarefas novas vinham de botões prontos. Nesta lição, elas vêm de um formulário, e a tela passa a calcular o que mostra a partir do estado.

### O campo controlado

Num campo **controlado**, o valor mora no estado: o ´value´ mostra o estado, e o ´onChange´ guarda nele cada tecla.

´´´jsx
const [nome, setNome] = useState('');

<input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} />
´´´

- Como o valor está no estado, a tela pode usá-lo enquanto a pessoa digita (contar as letras, avisar, ligar um botão), e o código pode mudá-lo (limpar, preencher com uma sugestão).
- O estado de um campo de texto começa com ´''´. Com ´useState()´, o valor começa ´undefined´, o campo nasce não controlado, e o React avisa quando ele ganha um texto: A component is changing an uncontrolled input to be controlled.
- ´value´ sem ´onChange´ deixa o campo só de leitura: as teclas não mudam nada, e o React avisa: You provided a ´value´ prop to a form field without an ´onChange´ handler.
- Numa caixa de marcar, o par é ´checked´ e ´e.target.checked´. O ´e.target.value´ de uma caixa sem ´value´ escrito é o texto ´"on"´, marcada ou não.
- O ´<textarea>´ funciona como o ´<input>´: ´value´ e ´onChange´.

### O ´<form>´ e o ´onSubmit´

´´´jsx
function enviar(e) {
  e.preventDefault();
  const limpo = nome.trim();
  if (limpo === '') {
    setErro('Escreva um nome.');
    return;
  }
  aoAdicionar(limpo);
  setNome('');
  setErro('');
}

<form onSubmit={enviar}>
  <label htmlFor="nome">Nome</label>
  <input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} />
  <button type="submit">Salvar</button>
  {erro && <p className="erro">{erro}</p>}
</form>
´´´

- O ´onSubmit´ fica no ´<form>´, e não no ´onClick´ do botão: ele pega todo envio que dispara o evento ´submit´ num lugar só, venha ele do botão de envio, do Enter num campo, de um ´form.requestSubmit()´ ou de um formulário sem botão nenhum (só o ´form.submit()´ envia sem disparar o evento). O Enter, num formulário com botão de envio, vira um clique nesse botão; o ´requestSubmit()´ e o formulário sem botão não passam por clique nenhum.
- ´e.preventDefault()´, de costume na primeira linha, segura o navegador. Sem ele, o navegador envia o formulário para o endereço da página e a carrega de novo, e o estado se perde. Na prévia da trilha, a navegação fica desligada, e o console mostra "Formulário enviado".
- Um ´<button>´ dentro de um ´<form>´ é de envio, mesmo sem ´type´. Um botão que faz outra coisa ali dentro, como preencher ou limpar o campo, leva ´type="button"´; sem ele, o clique também envia.
- A validação mora no envio: ´trim()´ tira os espaços das pontas, e um valor que não serve para ali, com um aviso. O que é válido segue, e o campo volta para ´''´.

Quando a tela só precisa do valor no envio, o campo pode ficar sem estado: um ´name´ no campo, ´new FormData(e.currentTarget).get('nome')´ no envio e ´e.currentTarget.reset()´ para limpar. O controlado é o caminho quando a tela usa o valor enquanto a pessoa digita.

### Estado derivado: calcule, não guarde

O que dá para calcular a partir do estado não é estado. A lista filtrada, o número de favoritos e o total se calculam na renderização:

´´´jsx
const [contatos, setContatos] = useState(CONTATOS);
const [soFavoritos, setSoFavoritos] = useState(false);

const visiveis = soFavoritos ? contatos.filter((c) => c.favorito) : contatos;
const favoritos = contatos.filter((c) => c.favorito).length;
´´´

Uma cópia filtrada num estado próprio (´const [visiveis, setVisiveis] = useState(contatos)´) só muda quando alguém lembra de mudá-la: o contato novo, adicionado com o filtro ligado, não aparece, e o que deixou de ser favorito continua na lista. Calculado na renderização, o valor nunca fica velho.

### Subir o estado

Quando dois componentes precisam do mesmo estado, ele mora no pai mais próximo dos dois e desce por props: o valor, para mostrar, e uma função, para mudar.

´´´jsx
export default function Agenda() {
  const [contatos, setContatos] = useState(CONTATOS);
  const [soFavoritos, setSoFavoritos] = useState(false);
  // … visiveis e adicionar, como acima

  return (
    <>
      <FormContato aoAdicionar={adicionar} />
      <FiltroFavoritos ligado={soFavoritos} aoMudar={setSoFavoritos} />
      <ListaDeContatos contatos={visiveis} />
    </>
  );
}
´´´

O ´FiltroFavoritos´ não guarda nada: ele mostra ´ligado´ e chama ´aoMudar´. Se ele tivesse uma cópia do filtro no próprio estado, a ´Agenda´ não conseguiria desligá-lo (ao adicionar um contato que não é favorito, por exemplo), e a caixa e a lista discordariam. Cada informação mora num lugar só, e os outros componentes recebem dele.
`,
      exercises: [
        { id: 'react-02-l3-x1', type: 'exemplo', nivel: 1, stack: 'react',
          refs: [R.input('Controlling an input with a state variable'), R.compartilhar('Lifting state up by example')],
          prompt: c`Uma agenda com formulário controlado e um filtro. Digite um nome e aperte Enter; tente salvar com o campo vazio; marque Só favoritos e adicione um contato que não é favorito. O contador de letras acompanha cada tecla, e a lista e os números se calculam do estado a cada renderização.`,
          tela: [
            { nome: 'App.jsx', codigo: c`import { useState } from 'react';
import FormContato from './FormContato';

let proximoId = 4;

export default function App() {
  const [contatos, setContatos] = useState([
    { id: 1, nome: 'Ana Souza', favorito: true },
    { id: 2, nome: 'Bruno Lima', favorito: false },
    { id: 3, nome: 'Carla Dias', favorito: true },
  ]);
  const [soFavoritos, setSoFavoritos] = useState(false);

  // Calculados na renderização: nunca ficam velhos
  const visiveis = soFavoritos ? contatos.filter((c) => c.favorito) : contatos;
  const favoritos = contatos.filter((c) => c.favorito).length;

  function adicionar(nome, favorito) {
    setContatos([...contatos, { id: proximoId++, nome, favorito }]);
  }

  return (
    <main>
      <h1>Agenda</h1>
      <FormContato aoAdicionar={adicionar} />
      <label className="filtro">
        <input type="checkbox" checked={soFavoritos} onChange={(e) => setSoFavoritos(e.target.checked)} />
        {' '}Só favoritos
      </label>
      <p className="resumo">{favoritos} favoritos de {contatos.length}</p>
      <ul>
        {visiveis.map((c) => (
          <li key={c.id}>{c.nome}{c.favorito && ' ★'}</li>
        ))}
      </ul>
    </main>
  );
}
` },
            { nome: 'FormContato.jsx', codigo: c`import { useState } from 'react';

export default function FormContato({ aoAdicionar }) {
  const [nome, setNome] = useState('');
  const [favorito, setFavorito] = useState(false);
  const [erro, setErro] = useState('');

  function enviar(e) {
    e.preventDefault(); // sem isto, o navegador enviaria o formulário e recarregaria a página
    const limpo = nome.trim();
    if (limpo === '') {
      setErro('Escreva um nome.');
      return;
    }
    aoAdicionar(limpo, favorito);
    setNome('');
    setFavorito(false);
    setErro('');
  }

  return (
    <form className="form" onSubmit={enviar}>
      <label htmlFor="nome">Nome</label>
      <input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} />
      <label>
        <input type="checkbox" checked={favorito} onChange={(e) => setFavorito(e.target.checked)} />
        {' '}Favorito
      </label>
      <button type="submit">Salvar</button>
      {/* type="button": este não envia o formulário */}
      <button type="button" onClick={() => setNome('')}>Limpar</button>
      <p className="ajuda">
        {nome.length} letras
        {erro && <strong className="erro"> · {erro}</strong>}
      </p>
    </form>
  );
}
` },
            { nome: 'index.css', codigo: c`body {
  margin: 0;
  font-family: system-ui, sans-serif;
  color: #1f2328;
}
main { padding: 16px 20px; }
h1 { margin: 0 0 12px; font-size: 1.4rem; }
.form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0 0 12px;
}
.ajuda { flex-basis: 100%; margin: 0; color: #59636e; font-size: 0.85rem; }
.erro { color: #b42318; }
.filtro { display: block; margin: 0 0 8px; }
.resumo { margin: 0 0 8px; font-weight: 600; }
ul { margin: 0; padding-left: 20px; }
input { padding: 4px 8px; font: inherit; }
button {
  padding: 4px 12px;
  border: 1px solid #1f7a8c;
  border-radius: 6px;
  background: #ffffff;
  color: #1f7a8c;
  font: inherit;
  cursor: pointer;
}
` },
            { nome: 'main.jsx', codigo: MAIN },
            { nome: 'index.html', codigo: INDEX_HTML },
          ],
          explain: c`O ´FormContato´ guarda o nome e a caixa Favorito no estado: o ´value´ e o ´checked´ mostram o estado, e os ´onChange´ guardam ´e.target.value´ e ´e.target.checked´. O ´enviar´ começa com ´e.preventDefault()´, valida o nome sem os espaços das pontas e, se ele serve, entrega ao ´App´ e limpa o campo. O Limpar tem ´type="button"´ e não envia. No ´App´, ´visiveis´ e ´favoritos´ não são estado: com Só favoritos marcado, o contato novo que não é favorito entra em ´contatos´, conta no total e fica fora da lista, sem nenhum código a mais.` },

        { id: 'react-02-l3-q1', type: 'quiz', nivel: 1, lang: 'jsx',
          refs: [R.input('My text input doesn’t update when I type into it')],
          q: 'O que acontece quando a pessoa digita no campo?',
          code: c`export default function Busca() {
  const [termo, setTermo] = useState('');

  return (
    <>
      <input aria-label="Buscar" value={termo} />
      <p>Buscando: {termo}</p>
    </>
  );
}`,
          options: [
            'O texto aparece no campo, e o parágrafo acompanha cada tecla',
            'O texto aparece no campo, mas o parágrafo continua vazio',
            'Nada muda no campo, e o React avisa no console',
            'A montagem falha: um value exige um onChange',
          ],
          answer: 2,
          explain: c`Com ´value={termo}´, o campo mostra sempre o estado, e nada muda o estado: cada tecla é desfeita na hora, e o campo fica só de leitura. O React monta a página e avisa: You provided a ´value´ prop to a form field without an ´onChange´ handler. Com ´onChange={(e) => setTermo(e.target.value)}´, o campo e o parágrafo acompanham cada tecla.` },

        { id: 'react-02-l3-q2', type: 'quiz', nivel: 2, lang: 'jsx',
          refs: [R.input('My checkbox doesn’t update when I click on it')],
          q: 'A caixa começa desmarcada. O que acontece nos dois primeiros cliques?',
          code: c`const [urgente, setUrgente] = useState(false);

<label>
  <input type="checkbox" checked={urgente} onChange={(e) => setUrgente(e.target.value)} />
  Urgente
</label>`,
          options: [
            'Marca no primeiro e desmarca no segundo, como toda caixa de marcar',
            'Não marca nunca: o value de uma caixa desmarcada é um texto vazio',
            'Marca e desmarca, e o React avisa que o checked espera um boolean',
            'Marca no primeiro e não desmarca: urgente vira o texto "on"',
          ],
          answer: 3,
          explain: c`O ´e.target.value´ de uma caixa de marcar é o atributo ´value´ dela, que sem nada escrito é ´"on"´, marcada ou não. O primeiro clique guarda ´"on"´, um texto que conta como verdadeiro, e a caixa marca. O segundo guarda ´"on"´ de novo, e ela continua marcada. O React não avisa nada. Numa caixa, o valor está em ´e.target.checked´, ´true´ ou ´false´.` },

        { id: 'react-02-l3-g1', type: 'lacuna', nivel: 2, lang: 'jsx',
          refs: [R.textarea(), R.eventos('Preventing default behavior')],
          prompt: 'Complete o formulário de comentário: o texto mora no estado, e o envio não recarrega a página, ignora um comentário só de espaços e limpa a caixa.',
          contexto: c`O ´<textarea>´ é controlado, como um ´<input>´. O envio não deixa o navegador mandar o formulário, entrega o comentário sem os espaços das pontas e esvazia a caixa. O código preenchido monta sem erro.`,
          dicas: [
            'Três lacunas estão no `enviar`: a chamada que segura o navegador, o método que tira os espaços das pontas e o valor que esvazia a caixa.',
            'As outras duas estão no `<textarea>`: o valor que ele mostra vem do estado, e o `onChange` lê o texto no mesmo lugar que leria num `<input>`.',
            'O `value` da caixa é o nome do estado, entre chaves. Para esvaziar, o `setTexto` recebe o mesmo valor com que o estado começou.',
          ],
          code: c`import { useState } from 'react';

export default function NovoComentario({ aoComentar }) {
  const [texto, setTexto] = useState('');

  function enviar(e) {
    e.{{0}}();
    const limpo = texto.{{1}}();
    if (limpo === '') return;
    aoComentar(limpo);
    setTexto({{2}});
  }

  return (
    <form onSubmit={enviar}>
      <label htmlFor="comentario">Comentário</label>
      <textarea id="comentario" value={{{3}}} onChange={(e) => setTexto(e.target.{{4}})} />
      <button type="submit">Comentar</button>
    </form>
  );
}`,
          answers: [['preventDefault'], ['trim'], ["''", '""'], ['texto'], ['value']],
          explain: c`´e.preventDefault()´ segura o envio do navegador, que recarregaria a página. ´texto.trim()´ tira os espaços das pontas, e um comentário só de espaços vira ´''´ e para no ´if´. ´setTexto('')´ volta a caixa ao começo. No ´<textarea>´, ´value={texto}´ mostra o estado, e ´e.target.value´ é o texto da caixa a cada tecla.` },

        { id: 'react-02-l3-q3', type: 'quiz', nivel: 2, lang: 'jsx',
          refs: [R.estrutura('Avoid redundant state')],
          q: 'A pessoa clica em Só em estoque e depois adiciona um produto, que chega com estoque 10. O que a lista mostra?',
          code: c`const [produtos, setProdutos] = useState(PRODUTOS);
const [visiveis, setVisiveis] = useState(PRODUTOS);

function soEmEstoque() {
  setVisiveis(produtos.filter((p) => p.estoque > 0));
}

function adicionar(nome) {
  setProdutos([...produtos, { id: proximoId++, nome, estoque: 10 }]);
}

// a lista desenha visiveis.map(…)`,
          options: [
            'Os em estoque e, no fim, o novo, que tem estoque 10',
            'Os em estoque, sem o novo: visiveis só muda no filtro',
            'Todos os produtos, porque adicionar desliga o filtro sozinho',
            'Só o produto novo: o setProdutos troca a lista que aparece',
          ],
          answer: 1,
          explain: c`´visiveis´ é uma cópia guardada no momento do clique em Só em estoque. O ´adicionar´ muda ´produtos´, e nada muda ´visiveis´: o produto novo fica de fora até alguém filtrar de novo. A lista filtrada dá para calcular a partir de ´produtos´ e do filtro, e por isso não é estado: guarde só o filtro (´const [soEstoque, setSoEstoque] = useState(false)´) e calcule ´const visiveis = soEstoque ? produtos.filter(…) : produtos´ na renderização.` },

        { id: 'react-02-l3-t1', type: 'tela', nivel: 2, stack: 'react',
          refs: [R.input('Controlling an input with a state variable'), R.eventos('Preventing default behavior'), R.input('Reading the input values when submitting a form')],
          prompt: c`O formulário de nova tarefa ainda é HTML puro: o Enter envia a página, e o contador não conta. O ´App.jsx´, pronto, guarda as tarefas e passa ´aoAdicionar(titulo)´. Escreva o ´FormNovaTarefa.jsx´:

- o campo Nova tarefa é controlado: o texto mora num estado;
- o ´<p className="contador">´ mostra, enquanto a pessoa digita, quantos caracteres o campo tem, de 60: ´0/60´, ´3/60´;
- Enter no campo ou o botão Adicionar enviam o formulário, sem o navegador recarregar a página;
- o título vai sem os espaços das pontas. Vazio, ele não entra, e aparece "Escreva o título da tarefa."; com mais de 60 caracteres, também não, e aparece "Use no máximo 60 caracteres."; nos dois casos, o texto fica no campo;
- um título válido chama ´aoAdicionar´, limpa o campo e tira o aviso;
- um clique numa sugestão põe o texto dela no campo, sem adicionar nada, para a pessoa completar antes.`,
          contexto: c`| Ação | Lista | Campo | Contador | Aviso |
|---|---|---|---|---|
| digitar "Pão" | igual | Pão | 3/60 | nenhum |
| "Comprar café" e Enter | + Comprar café | vazio | 0/60 | nenhum |
| "  Regar as plantas  " e Adicionar | + Regar as plantas | vazio | 0/60 | nenhum |
| Adicionar com o campo vazio ou só com espaços | igual | igual | igual | Escreva o título da tarefa. |
| 61 caracteres e Enter | igual | os 61 caracteres | 61/60 | Use no máximo 60 caracteres. |
| um título válido depois de um aviso | + a tarefa | vazio | 0/60 | nenhum |
| clique na sugestão Alongar | igual | Alongar | 7/60 | nenhum |

O aviso fica num parágrafo dentro do formulário; os testes o acham pelo texto. Eles digitam e clicam com o ´userEvent´, conferem a lista, o campo e o contador e leem ´envios()´: um envio que o navegador faria (sem o ´preventDefault´) aparece ali. E leem o console: um ´value´ sem ´onChange´ faz o React avisar.`,
          dicas: [
            'Comece pelo estado do texto, com o `value` e o `onChange` no campo: o contador é o tamanho desse texto. Depois, o `onSubmit` no `<form>`, que começa segurando o navegador.',
            'A validação mora no envio: um texto sem os espaços das pontas, conferido contra vazio e contra o limite. O aviso também é estado, mostrado só quando tem texto, e o campo só é limpo quando o título passa.',
            'Os botões das sugestões estão dentro do `<form>`, e um `<button>` ali dentro envia o formulário, a não ser que tenha o `type` que não envia. O clique deles só troca o estado do texto.',
          ],
          arquivos: projeto(
            { nome: 'FormNovaTarefa.jsx',
              starter: c`const SUGESTOES = ['Beber água', 'Alongar', 'Ler 10 páginas'];

// O formulário ainda é HTML puro: o Enter envia a página, e o contador fica em 0.
export default function FormNovaTarefa({ aoAdicionar }) {
  return (
    <form className="nova">
      <label htmlFor="titulo">Nova tarefa</label>
      <input id="titulo" placeholder="O que precisa ser feito?" />
      <button>Adicionar</button>
      <p className="contador">0/60</p>
      <p className="sugestoes">
        Sugestões:
        {SUGESTOES.map((s) => (
          <button key={s}>{s}</button>
        ))}
      </p>
    </form>
  );
}
`,
              solucao: c`import { useState } from 'react';

const SUGESTOES = ['Beber água', 'Alongar', 'Ler 10 páginas'];
const MAXIMO = 60;

export default function FormNovaTarefa({ aoAdicionar }) {
  const [titulo, setTitulo] = useState('');
  const [erro, setErro] = useState('');

  function enviar(e) {
    e.preventDefault();
    const limpo = titulo.trim();
    if (limpo === '') {
      setErro('Escreva o título da tarefa.');
      return;
    }
    if (limpo.length > MAXIMO) {
      setErro('Use no máximo 60 caracteres.');
      return;
    }
    aoAdicionar(limpo);
    setTitulo('');
    setErro('');
  }

  return (
    <form className="nova" onSubmit={enviar}>
      <label htmlFor="titulo">Nova tarefa</label>
      <input
        id="titulo"
        placeholder="O que precisa ser feito?"
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
      />
      <button type="submit">Adicionar</button>
      <p className="contador">{titulo.length}/{MAXIMO}</p>
      {erro && <p className="erro">{erro}</p>}
      <p className="sugestoes">
        Sugestões:
        {SUGESTOES.map((s) => (
          <button key={s} type="button" onClick={() => setTitulo(s)}>{s}</button>
        ))}
      </p>
    </form>
  );
}
` },
            pronto('App.jsx', FORM_APP),
          ),
          tests: c`${AVISOS}
const VAZIO = 'Escreva o título da tarefa.';
const LONGO = 'Use no máximo 60 caracteres.';
const campo = () => screen.queryByLabelText('Nova tarefa');
const contador = () => ($('#root .contador') ? texto($('#root .contador')) : null);
const itens = () => $$('#root .tarefas li').map((li) => li.textContent);
const botao = (n) => screen.queryByRole('button', { name: n });
const aviso = (t) => !!screen.queryByText(t);
async function limpar() {
  if (campo().value) await userEvent.clear(campo());
}
const PREVENT = 'o formulário foi enviado pelo navegador (no console, "Formulário enviado"): num app de verdade, a página recarregaria e as tarefas sumiriam. No onSubmit do <form>, chame e.preventDefault() antes de tudo';

test('o campo tem rótulo, e o contador começa em 0/60', () => {
  ok($('#root').childElementCount, 'a página ficou vazia: confira em "Erros" o que o React avisou');
  ok(campo(), 'o campo precisa do rótulo Nova tarefa ligado a ele: o htmlFor do <label> igual ao id do campo');
  ok(contador() !== null, 'não achei o contador, o <p className="contador">');
  ok(contador() === '0/60', 'com o campo vazio, o contador mostra "' + contador() + '", e o esperado é 0/60');
});

test('o contador acompanha cada tecla', async () => {
  const e0 = envios().length;
  await userEvent.type(campo(), 'Pão');
  ok(campo().value === 'Pão', 'digitei "Pão", e o campo mostra "' + campo().value + '": com value, o campo precisa de onChange, que guarda no estado o e.target.value de cada tecla (sem ele, o campo fica só de leitura)');
  ok(contador() === '3/60', 'depois de digitar "Pão", o contador mostra "' + contador() + '", e o esperado é 3/60: guarde o texto do campo num estado (value e onChange) e mostre o tamanho dele');
  ok(envios().length === e0, PREVENT);
});

test('Enter adiciona a tarefa, limpa o campo e não envia o formulário', async () => {
  await limpar();
  const e0 = envios().length;
  await userEvent.type(campo(), 'Comprar café{enter}');
  ok(envios().length === e0, 'o Enter: ' + PREVENT);
  ok(itens().includes('Comprar café'), 'o Enter no campo não adicionou Comprar café: o <form> precisa de onSubmit, com uma função que chama aoAdicionar com o título');
  ok(campo().value === '', 'Comprar café entrou, mas o campo continua com "' + campo().value + '": depois de adicionar, volte o estado do texto para \'\'');
  ok(contador() === '0/60', 'depois de adicionar, o contador mostra "' + contador() + '", e o esperado é 0/60');
});

test('o Adicionar também adiciona, com o título sem os espaços das pontas', async () => {
  await limpar();
  const e0 = envios().length;
  await userEvent.type(campo(), '  Regar as plantas  ');
  ok(botao('Adicionar'), 'não achei o botão Adicionar');
  await userEvent.click(botao('Adicionar'));
  ok(envios().length === e0, 'o Adicionar: ' + PREVENT);
  const novo = itens().find((t) => t.includes('Regar as plantas'));
  ok(novo !== undefined, 'o clique em Adicionar não adicionou Regar as plantas');
  ok(novo === 'Regar as plantas', 'a tarefa entrou como "' + novo + '", com os espaços das pontas: o título vai sem eles, com trim()');
  ok(campo().value === '', 'Regar as plantas entrou, mas o campo não foi limpo');
});

test('um título vazio não entra, e aparece o aviso', async () => {
  await limpar();
  const n = itens().length;
  await userEvent.click(botao('Adicionar'));
  ok(itens().length === n, 'com o campo vazio, o Adicionar pôs uma tarefa na lista: confira o título sem os espaços das pontas e, vazio, não chame aoAdicionar');
  ok(aviso(VAZIO), 'com o campo vazio, o Adicionar precisa mostrar o aviso "' + VAZIO + '"');
  await userEvent.type(campo(), '   ');
  await userEvent.click(botao('Adicionar'));
  ok(itens().length === n, 'só com espaços no campo, o Adicionar pôs uma tarefa na lista: o título sem os espaços das pontas (trim) fica vazio, e não entra');
  ok(aviso(VAZIO), 'só com espaços no campo, o Adicionar precisa mostrar o aviso "' + VAZIO + '"');
  ok(campo().value === '   ', 'com o aviso, o campo precisa continuar com o que a pessoa escreveu');
});

test('mais de 60 caracteres não entra, e o texto fica no campo', async () => {
  await limpar();
  const n = itens().length;
  const longo = 'Organizar as fotos da viagem de férias em álbuns, por cidade!';
  await userEvent.type(campo(), longo);
  ok(campo().value === longo, 'digitei ' + longo.length + ' caracteres, e o campo ficou com ' + campo().value.length + ': algo no campo (como um maxLength) corta o texto. O campo aceita o texto todo, e é o envio que confere o limite e mostra o aviso');
  ok(contador() === longo.length + '/60', 'com ' + longo.length + ' caracteres no campo, o contador mostra "' + contador() + '"');
  await userEvent.keyboard('{Enter}');
  ok(itens().length === n, 'um título de ' + longo.length + ' caracteres entrou na lista: o limite é 60');
  ok(aviso(LONGO), 'com mais de 60 caracteres, o envio precisa mostrar o aviso "' + LONGO + '"');
  ok(!aviso(VAZIO), 'com mais de 60 caracteres, o aviso de título vazio precisa sair: um aviso por vez');
  ok(campo().value === longo, 'depois do aviso, o campo ficou com "' + campo().value + '": quando o título não vale, o texto fica no campo, para a pessoa corrigir');
});

test('o aviso some depois de uma tarefa válida', async () => {
  await limpar();
  await userEvent.type(campo(), 'Separar as fotos{enter}');
  ok(itens().includes('Separar as fotos'), 'depois de um aviso, o título válido Separar as fotos não entrou na lista');
  ok(!aviso(LONGO) && !aviso(VAZIO), 'Separar as fotos entrou, e o aviso continua na tela: ao adicionar, limpe o aviso também');
});

test('uma sugestão preenche o campo, sem enviar', async () => {
  await limpar();
  const n = itens().length;
  const e0 = envios().length;
  ok(botao('Alongar'), 'não achei o botão da sugestão Alongar');
  await userEvent.click(botao('Alongar'));
  ok(envios().length === e0, 'o clique na sugestão Alongar enviou o formulário pelo navegador: um <button> dentro do <form> é de envio, a não ser que tenha type="button"');
  ok(!aviso(VAZIO), 'o clique na sugestão Alongar mostrou "' + VAZIO + '": ele enviou o formulário. Um <button> dentro do <form> é de envio, a não ser que tenha type="button"');
  // Sem type, o botão envia; com type="button", a tarefa entrou porque o clique chamou o aoAdicionar.
  ok(itens().length === n, 'o clique na sugestão Alongar pôs uma tarefa na lista: ele só põe o texto no campo, ' + (botao('Alongar')?.type === 'button'
    ? 'com o setTitulo, sem chamar o aoAdicionar. Quem adiciona é o envio, depois que a pessoa confere o texto'
    : 'e o botão da sugestão precisa de type="button" para não enviar o formulário'));
  ok(campo().value === 'Alongar', 'o clique na sugestão Alongar deixou o campo com "' + campo().value + '": ele põe o texto da sugestão no estado do campo');
  ok(contador() === '7/60', 'com Alongar no campo, o contador mostra "' + contador() + '", e o esperado é 7/60');
  await userEvent.type(campo(), ' 5 minutos{enter}');
  ok(itens().includes('Alongar 5 minutos'), 'completei a sugestão com " 5 minutos" e apertei Enter, e Alongar 5 minutos não entrou na lista');
});

test('sem aviso do React no console', () => {
  const aviso = avisoDeKey('A key vai no elemento que o map devolve') || avisoGeral();
  ok(!aviso, aviso);
});`,
          explain: c`O texto mora em ´titulo´, e o campo mostra e atualiza esse estado: o contador é só ´titulo.length´. O ´enviar´ começa com ´e.preventDefault()´, valida o título sem os espaços das pontas e, nos dois avisos, sai sem limpar o campo; um título válido vai para ´aoAdicionar´, e o campo e o aviso voltam ao começo. As sugestões têm ´type="button"´ e só chamam ´setTitulo´. Um ´<button>´ sem ´type´ no Adicionar também passa, porque ele é de envio. Já as sugestões sem ´type´ enviam o formulário no clique. Um campo sem ´value´ (lido com ´FormData´ no envio) não consegue receber o texto da sugestão.` },

        { id: 'react-02-l3-t2', type: 'tela', nivel: 3, stack: 'react', tailwind: true,
          refs: [R.compartilhar('A single source of truth for each state'), R.estrutura('Avoid redundant state'), R.compartilhar('Lifting state up by example')],
          prompt: c`O app de tarefas está dividido em componentes, mas o estado mora nos lugares errados: as tarefas ficam dentro da ´ListaDeTarefas´, e o formulário e o resumo não as alcançam; o filtro fica dentro da ´BarraDeFiltros´, e a lista não fica sabendo dele. Os componentes prontos, ´FormNovaTarefa´, ´ItemDeTarefa´ e ´Resumo´, recebem por props o que mostram e as funções que chamam; o formulário guarda só o texto do campo. Reorganize o ´App.jsx´, a ´BarraDeFiltros.jsx´ e a ´ListaDeTarefas.jsx´:

- as tarefas e o filtro moram no ´App´, o único que importa o ´dados.js´;
- o formulário adiciona a tarefa no fim da lista, com um id novo; cada tarefa tem Concluir e Reabrir, e Remover;
- a ´BarraDeFiltros´ recebe o filtro e a função que o troca, e marca o botão do filtro atual com ´aria-pressed´;
- a lista mostra só as tarefas do filtro (Todas, Abertas ou Feitas), calculadas na renderização; sem nenhuma, mostra "Nenhuma tarefa aqui.";
- o ´Resumo´ recebe ´abertas´ e ´total´, também calculados;
- uma tarefa adicionada com o filtro Feitas não apareceria: nesse caso, o filtro volta para Todas.

As classes do Tailwind já estão nos arquivos e podem ficar como estão.`,
          contexto: c`| Ação | Lista | Resumo |
|---|---|---|
| começo | as 4 do ´dados.js´ | 3 abertas de 4 |
| adicionar Regar as plantas | + Regar as plantas, no fim | 4 abertas de 5 |
| Concluir em Pagar a conta de luz | ela riscada | 3 abertas de 5 |
| filtro Abertas | só as abertas | igual |
| com Abertas, adicionar e concluir | a nova aparece; a concluída sai | acompanha |
| com Feitas, adicionar | o filtro volta para Todas, com a nova | acompanha |
| Remover, em Todas e em Abertas | só a tarefa clicada sai | acompanha |
| com Feitas, reabrir todas | Nenhuma tarefa aqui. | acompanha |

Os testes digitam e clicam com o ´userEvent´ e conferem os títulos na ordem, o risco (o ´text-decoration-line´ calculado do título), o resumo e o ´aria-pressed´ dos botões de filtro. Eles também conferem, no código, que só o ´App´ importa o ´dados.js´, e leem o console: a página certa não deixa aviso.`,
          dicas: [
            'Pergunte quem precisa de cada estado: as tarefas, o formulário (para pôr), a lista (para mostrar) e o resumo (para contar); o filtro, a barra (para marcar) e a lista (para filtrar). O pai comum de todos é o `App`.',
            'Leve o `useState` das tarefas e as funções de alternar e remover para o `App`, com um id novo para as tarefas adicionadas; a lista passa a receber as tarefas e as funções por props. A barra perde o estado e passa a receber o filtro e a função.',
            'No `App`, calcule numa `const` as tarefas visíveis (um `filter` conforme o filtro) e as abertas, e passe essas `const` à lista e ao resumo. No adicionar, depois de pôr a tarefa, confira se o filtro é Feitas e, se for, troque-o para Todas.',
          ],
          arquivos: [
            { nome: 'App.jsx',
              starter: c`import FormNovaTarefa from './FormNovaTarefa';
import BarraDeFiltros from './BarraDeFiltros';
import ListaDeTarefas from './ListaDeTarefas';
import Resumo from './Resumo';

export default function App() {
  function adicionar(titulo) {
    // As tarefas moram na ListaDeTarefas: daqui, não dá para mexer nelas.
  }

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4">
      <h1 className="text-2xl font-bold text-slate-900">Tarefas</h1>
      <FormNovaTarefa aoAdicionar={adicionar} />
      <BarraDeFiltros />
      <Resumo abertas={0} total={0} />
      <ListaDeTarefas />
    </main>
  );
}
`,
              solucao: c`import { useState } from 'react';
import FormNovaTarefa from './FormNovaTarefa';
import BarraDeFiltros from './BarraDeFiltros';
import ListaDeTarefas from './ListaDeTarefas';
import Resumo from './Resumo';
import { tarefas as TAREFAS } from './dados';

let proximoId = 5;

export default function App() {
  const [tarefas, setTarefas] = useState(TAREFAS);
  const [filtro, setFiltro] = useState('todas');

  const visiveis = tarefas.filter((t) => {
    if (filtro === 'abertas') return !t.feita;
    if (filtro === 'feitas') return t.feita;
    return true;
  });
  const abertas = tarefas.filter((t) => !t.feita).length;

  function adicionar(titulo) {
    setTarefas([...tarefas, { id: proximoId++, titulo, feita: false }]);
    if (filtro === 'feitas') setFiltro('todas');
  }

  function alternar(id) {
    setTarefas(tarefas.map((t) => (t.id === id ? { ...t, feita: !t.feita } : t)));
  }

  function remover(id) {
    setTarefas(tarefas.filter((t) => t.id !== id));
  }

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4">
      <h1 className="text-2xl font-bold text-slate-900">Tarefas</h1>
      <FormNovaTarefa aoAdicionar={adicionar} />
      <BarraDeFiltros filtro={filtro} aoEscolher={setFiltro} />
      <Resumo abertas={abertas} total={tarefas.length} />
      <ListaDeTarefas tarefas={visiveis} aoAlternar={alternar} aoRemover={remover} />
    </main>
  );
}
` },
            { nome: 'BarraDeFiltros.jsx',
              starter: c`import { useState } from 'react';

${TW_FILTROS}
export default function BarraDeFiltros() {
  // O filtro mora aqui, e a lista não fica sabendo dele.
  const [filtro, setFiltro] = useState('todas');

  return (
    <div className="flex gap-2">
      {FILTROS.map(([valor, rotulo]) => (
        <button
          key={valor}
          type="button"
          aria-pressed={filtro === valor}
          onClick={() => setFiltro(valor)}
          className="${TW_BOTAO_FILTRO}"
        >
          {rotulo}
        </button>
      ))}
    </div>
  );
}
`,
              solucao: c`${TW_FILTROS}
export default function BarraDeFiltros({ filtro, aoEscolher }) {
  return (
    <div className="flex gap-2">
      {FILTROS.map(([valor, rotulo]) => (
        <button
          key={valor}
          type="button"
          aria-pressed={filtro === valor}
          onClick={() => aoEscolher(valor)}
          className="${TW_BOTAO_FILTRO}"
        >
          {rotulo}
        </button>
      ))}
    </div>
  );
}
` },
            { nome: 'ListaDeTarefas.jsx',
              starter: c`import { useState } from 'react';
import ItemDeTarefa from './ItemDeTarefa';
import { tarefas as TAREFAS } from './dados';

export default function ListaDeTarefas() {
  // As tarefas moram aqui: o formulário e o resumo não as alcançam.
  const [tarefas, setTarefas] = useState(TAREFAS);

  function alternar(id) {
    setTarefas(tarefas.map((t) => (t.id === id ? { ...t, feita: !t.feita } : t)));
  }

  function remover(id) {
    setTarefas(tarefas.filter((t) => t.id !== id));
  }

  return (
    <ul className="space-y-2">
      {tarefas.map((t) => (
        <ItemDeTarefa key={t.id} tarefa={t} aoAlternar={alternar} aoRemover={remover} />
      ))}
    </ul>
  );
}
`,
              solucao: c`import ItemDeTarefa from './ItemDeTarefa';

export default function ListaDeTarefas({ tarefas, aoAlternar, aoRemover }) {
  if (tarefas.length === 0) {
    return <p className="text-slate-500">Nenhuma tarefa aqui.</p>;
  }

  return (
    <ul className="space-y-2">
      {tarefas.map((t) => (
        <ItemDeTarefa key={t.id} tarefa={t} aoAlternar={aoAlternar} aoRemover={aoRemover} />
      ))}
    </ul>
  );
}
` },
            pronto('FormNovaTarefa.jsx', TW_FORM),
            pronto('ItemDeTarefa.jsx', TW_ITEM),
            pronto('Resumo.jsx', TW_RESUMO),
            pronto('dados.js', DADOS),
            pronto('index.css', '@import "tailwindcss";\n'),
            pronto('main.jsx', MAIN),
            pronto('index.html', INDEX_HTML),
          ],
          tests: c`${AVISOS}
${IMPORTADOS}
${REMOVER}
const INICIAIS = ['Pagar a conta de luz', 'Comprar pão', 'Marcar o dentista', 'Responder o e-mail da Ana'];
// Só os itens de tarefa, com os botões: um <li> com "Nenhuma tarefa aqui." dentro do <ul> não conta.
const itens = () => $$('#root ul li').filter((li) => li.querySelector('button'));
const tituloDe = (li) => texto(li.querySelector('span') ?? li);
const titulos = () => itens().map(tituloDe);
const itemDe = (t) => itens().find((li) => tituloDe(li) === t) ?? null;
const riscada = (li) => css(li.querySelector('span') ?? li, 'text-decoration-line').includes('line-through');
// O total do resumo ("de N"), ou -1 sem resumo.
const total = () => {
  const m = /(\d+) abertas? de (\d+)/.exec(texto($('#root')));
  return m ? Number(m[2]) : -1;
};
const resumo = () => {
  const m = /(\d+) abertas? de (\d+)/.exec(texto($('#root')));
  return m ? m[1] + ' de ' + m[2] : 'nada';
};
const FILTROS = ['Todas', 'Abertas', 'Feitas'];
const marcados = () => FILTROS.filter((n) => screen.queryByRole('button', { name: n })?.getAttribute('aria-pressed') === 'true');
async function adicionar(t) {
  const c = screen.queryByLabelText('Nova tarefa');
  ok(c, 'não achei o campo Nova tarefa do formulário');
  await userEvent.type(c, t + '{enter}');
}
async function filtrar(n) {
  const b = screen.queryByRole('button', { name: n });
  ok(b, 'não achei o botão de filtro ' + n);
  await userEvent.click(b);
}
async function clicar(t, nome) {
  const li = itemDe(t);
  ok(li, 'não achei a tarefa ' + t + ' na lista');
  const b = within(li).queryByRole('button', { name: nome });
  ok(b, 'a tarefa ' + t + ' precisa do botão ' + nome);
  await userEvent.click(b);
}
const SUBIR = 'as tarefas moram na ListaDeTarefas, e o adicionar do App não alcança esse estado. Suba as tarefas para o App, o pai comum do formulário, do resumo e da lista: o useState fica lá, e a lista recebe as tarefas e as funções por props';
// As tarefas da lista que não passam no filtro n, pelo risco do título.
const fora = (n) => itens().filter((li) => (n === 'Abertas' ? riscada(li) : n === 'Feitas' ? !riscada(li) : false)).map(tituloDe);
const FILTRO = 'o filtro precisa chegar à lista: ele mora no App (e não na BarraDeFiltros), a barra recebe o filtro e a função que o troca, e a lista mostra só as tarefas que passam nele';
const COPIA = 'a lista mostra uma cópia filtrada, guardada num estado que só muda quando o filtro muda. Calcule as tarefas visíveis na renderização, com um filter sobre as tarefas e o filtro de agora';
const POSICAO_FILTRO = 'o App tirou a tarefa por uma posição. Com um filtro, a posição de uma tarefa na lista visível não é a mesma no array das tarefas, e o id também não é posição. A lista passa ao aoRemover o id da tarefa, e o App tira a tarefa desse id, com um filter sobre o t.id';

test('a tarefa do formulário entra no fim da lista, e o resumo conta', async () => {
  ok($('#root').childElementCount, 'a página ficou vazia: confira em "Erros" o que o React avisou');
  ok(titulos().join() === INICIAIS.join(), 'a lista precisa começar com as 4 tarefas do dados.js, na ordem: ' + (titulos().join(', ') || 'a lista está vazia'));
  ok(resumo() === '3 de 4', 'no começo, o resumo diz "' + resumo() + '", e o esperado é "3 abertas de 4": o App calcula as abertas e o total a partir das tarefas, na renderização, e passa ao Resumo');
  await adicionar('Regar as plantas');
  const t = titulos();
  // O resumo contou a tarefa nova e a lista não: a lista mostra uma cópia guardada, e não as tarefas do App.
  ok(t.includes('Regar as plantas'), 'a tarefa do formulário não apareceu na lista: ' + (resumo() === '4 de 5' ? COPIA : SUBIR));
  ok(t[t.length - 1] === 'Regar as plantas', 'Regar as plantas entrou na posição ' + (t.indexOf('Regar as plantas') + 1) + ': a tarefa nova vai no fim');
  ok(resumo() === '4 de 5', 'depois de adicionar, o resumo diz "' + resumo() + '", e o esperado é "4 abertas de 5": calcule os números a partir das tarefas do App');
});

test('Concluir e Reabrir mudam a tarefa e o resumo', async () => {
  await clicar('Pagar a conta de luz', 'Concluir');
  ok(riscada(itemDe('Pagar a conta de luz')), 'o Concluir de Pagar a conta de luz não a riscou: o App passa à lista a função que troca o feita da tarefa do id');
  ok(resumo() === '3 de 5', 'depois de concluir Pagar a conta de luz, o resumo diz "' + resumo() + '", e o esperado é "3 abertas de 5"');
  await clicar('Pagar a conta de luz', 'Reabrir');
  ok(!riscada(itemDe('Pagar a conta de luz')), 'o Reabrir de Pagar a conta de luz não tirou o risco');
  await clicar('Pagar a conta de luz', 'Concluir');
});

test('cada filtro mostra só as suas tarefas e fica marcado', async () => {
  const esperado = {
    Abertas: ['Marcar o dentista', 'Responder o e-mail da Ana', 'Regar as plantas'],
    Feitas: ['Pagar a conta de luz', 'Comprar pão'],
    Todas: ['Pagar a conta de luz', 'Comprar pão', 'Marcar o dentista', 'Responder o e-mail da Ana', 'Regar as plantas'],
  };
  for (const [n, lista] of Object.entries(esperado)) {
    await filtrar(n);
    const t = titulos();
    const f = fora(n);
    ok(!f.length, 'com o filtro ' + n + ', a lista mostra também ' + (n === 'Abertas' ? 'as feitas' : 'as abertas') + ' (' + f.join(', ') + '): ' + FILTRO);
    ok(t.join() === lista.join(), 'com o filtro ' + n + ', a lista mostra ' + (t.join(', ') || 'nada') + ', e o esperado é ' + lista.join(', '));
    ok(marcados().join() === n, 'com o filtro ' + n + ', os botões marcados (aria-pressed) são ' + (marcados().join(', ') || 'nenhum') + ': só o do filtro atual, ' + n);
  }
});

test('com o filtro Abertas, a tarefa nova aparece, e a concluída sai', async () => {
  await filtrar('Abertas');
  const t0 = total();
  await adicionar('Ligar para a avó');
  // Se o resumo contou a tarefa nova, ela está no App, e a lista mostra outra coisa.
  ok(titulos().includes('Ligar para a avó'), 'com o filtro Abertas, a tarefa nova Ligar para a avó não apareceu: ' + (total() > t0 ? COPIA : SUBIR));
  // O filtro trocou para Todas no adicionar? A conferência vem depois do Concluir, para os testes seguintes partirem
  // das mesmas tarefas.
  const trocou = marcados().join() === 'Todas';
  await clicar('Marcar o dentista', 'Concluir');
  ok(!trocou, 'com o filtro Abertas, adicionar Ligar para a avó trocou o filtro para Todas: só com o filtro Feitas o adicionar volta para Todas, porque ali a tarefa nova, aberta, não apareceria. Com Abertas, a nova já aparece, e o filtro fica');
  // Riscada e ainda na lista: o filtro não chegou; sem risco: a lista mostra uma cópia de antes.
  const marcar = itemDe('Marcar o dentista');
  ok(!marcar, 'com o filtro Abertas, concluí Marcar o dentista, e ela continua na lista: ' + (marcar && riscada(marcar) ? FILTRO : COPIA));
  ok(resumo() === '3 de 6', 'depois de adicionar Ligar para a avó e concluir Marcar o dentista, o resumo diz "' + resumo() + '", e o esperado é "3 abertas de 6"');
  await filtrar('Todas');
  ok(itemDe('Marcar o dentista') && riscada(itemDe('Marcar o dentista')), 'no filtro Todas, Marcar o dentista aparece riscada');
});

test('adicionar com o filtro Feitas volta para Todas', async () => {
  await filtrar('Feitas');
  const t0 = total();
  await adicionar('Pagar o aluguel');
  ok(titulos().includes('Pagar o aluguel'), 'com o filtro Feitas, a tarefa nova Pagar o aluguel não apareceu: ' + (total() > t0 ? 'ao adicionar com o filtro Feitas, o App troca o filtro para Todas' : SUBIR));
  ok(titulos().length === 7, 'depois de adicionar com o filtro Feitas, a lista mostra ' + titulos().join(', ') + ': o filtro volta para Todas, com as 7 tarefas');
  ok(marcados().join() === 'Todas', 'a lista voltou para Todas, e o botão marcado (aria-pressed) é ' + (marcados().join(', ') || 'nenhum') + ': o filtro mora só no App, e a barra marca o filtro que recebe por props, sem um estado próprio');
});

test('Remover tira a tarefa do id, também com um filtro, e o resumo acompanha', async () => {
  await filtrar('Todas');
  const antes = titulos();
  await clicar('Comprar pão', 'Remover');
  const depois = titulos();
  const outra = depois.includes('Comprar pão') ? saiu(antes, depois) : undefined;
  ok(!outra, 'o Remover de Comprar pão tirou ' + outra + ' no lugar dela: ' + POSICAO);
  ok(!depois.includes('Comprar pão'), 'o Remover de Comprar pão não a tirou da lista: o App passa à lista a função que tira a tarefa do id');
  ok(resumo() === '4 de 6', 'depois de remover Comprar pão, o resumo diz "' + resumo() + '", e o esperado é "4 abertas de 6"');
  // As feitas, que o filtro Abertas esconde: um remover que filtra a cópia visível, e não as tarefas, perde todas elas.
  const feitas = itens().filter(riscada).map(tituloDe);
  // Com o filtro Abertas, Responder o e-mail da Ana é a primeira da lista e a terceira do array das tarefas.
  await filtrar('Abertas');
  await clicar('Responder o e-mail da Ana', 'Remover');
  const ficou = titulos().includes('Responder o e-mail da Ana');
  await filtrar('Todas');
  const agora = titulos();
  const sairam = depois.filter((x) => !agora.includes(x));
  ok(!(ficou && sairam.length), 'com o filtro Abertas, o Remover de Responder o e-mail da Ana tirou ' + sairam.join(', ') + ' no lugar dela: ' + POSICAO_FILTRO);
  ok(!ficou, 'com o filtro Abertas, o Remover de Responder o e-mail da Ana não a tirou da lista');
  const perdidas = feitas.filter((x) => !agora.includes(x));
  ok(!perdidas.length, 'com o filtro Abertas, o Remover de Responder o e-mail da Ana apagou também as feitas (' + perdidas.join(', ') + '): o remover tirou a tarefa da cópia filtrada, as visiveis, e guardou essa cópia nas tarefas, e o que o filtro escondia se perdeu. O remover parte de todas as tarefas: setTarefas(tarefas.filter(…)), pelo id');
  const esperado = depois.filter((x) => x !== 'Responder o e-mail da Ana');
  ok(agora.join() === esperado.join(), 'depois de remover Responder o e-mail da Ana com o filtro Abertas, o filtro Todas mostra ' + agora.join(', ') + ', e o esperado é ' + esperado.join(', '));
  ok(resumo() === '3 de 5', 'depois de remover Responder o e-mail da Ana, o resumo diz "' + resumo() + '", e o esperado é "3 abertas de 5"');
});

test('um filtro sem tarefas mostra "Nenhuma tarefa aqui."', async () => {
  await filtrar('Feitas');
  const f = fora('Feitas');
  ok(!f.length, 'com o filtro Feitas, a lista mostra também as abertas (' + f.join(', ') + '): ' + FILTRO);
  for (const t of titulos()) await clicar(t, 'Reabrir');
  ok(!itens().length, 'com o filtro Feitas, reabri todas, e a lista ainda mostra ' + titulos().join(', ') + ': ' + COPIA);
  ok(screen.queryByText('Nenhuma tarefa aqui.'), 'com o filtro Feitas e nenhuma tarefa feita, a lista precisa mostrar "Nenhuma tarefa aqui."');
  await filtrar('Todas');
  ok(titulos().length === 5 && !screen.queryByText('Nenhuma tarefa aqui.'), 'no filtro Todas, as 5 tarefas voltam, sem o aviso');
});

test('só o App importa o dados.js: o resto recebe por props', () => {
  for (const arquivo of ['ListaDeTarefas.jsx', 'BarraDeFiltros.jsx']) {
    ok(!importados(arquivo).includes('dados'), 'o ' + arquivo + ' importa o dados.js: as tarefas moram no App, e só ele importa os dados; a lista recebe as tarefas visíveis por props');
  }
});

test('sem aviso do React no console', () => {
  const aviso = avisoDeKey('A key vai no <ItemDeTarefa> que o map devolve, com o id da tarefa') || avisoGeral();
  ok(!aviso, aviso);
});`,
          explain: c`O ´App´ é o pai comum: as tarefas e o filtro moram nele, e o resto recebe por props. ´visiveis´ e ´abertas´ são ´const´ calculadas a cada renderização, por isso a tarefa nova aparece com o filtro Abertas e a concluída sai sem nenhum código a mais. A ´BarraDeFiltros´ só mostra o filtro que recebe e chama ´aoEscolher´: quando o ´adicionar´ troca o filtro para Todas, o botão marcado acompanha. A lista passa ao ´aoRemover´ o id da tarefa, e não o índice do ´map´: com um filtro, a posição de uma tarefa na lista visível não é a mesma no array das tarefas, e tirar pela posição levaria outra. A ´ListaDeTarefas´ receber o ´filtro´ e calcular as visíveis ela mesma também passa, assim como as atualizadoras nas funções. Uma barra que guarda o filtro no próprio estado e também chama ´aoEscolher´ filtra certo, mas continua marcando Feitas depois que o ´App´ volta para Todas.` },
      ],
    },
  ],
  project: {
    id: 'react-02-p',
    title: 'Lista de tarefas interativa',
    brief: c`Faça o app de tarefas funcionar: adicionar por um formulário validado, marcar como feita, remover e filtrar por status, com o estado vivendo no componente certo. Parta do seu projeto do módulo Componentes, props e eventos (com o Tailwind do módulo Utilitários, layout e responsivo, se você o instalou): a lista fixa do ´dados.js´ passa a ser o estado inicial do ´App´, e as funções que só avisavam passam a mudar a tela.

Rode ´npm run dev´ e deixe o console do navegador aberto: nenhum aviso do React pode sobrar lá, nem de ´key´ nem de campo. Quando terminar, cole os arquivos de ´src/´ na entrega desta página, um depois do outro, cada um com o nome dele num comentário.`,
    starter: c`tarefas-react/             o projeto do módulo Componentes, props e eventos
  src/
    main.jsx               como o Vite criou, com o StrictMode
    dados.js               a lista inicial (o estado começa com ela)
    App.jsx                useState das tarefas e do filtro; adicionar, alternar,
                           remover, limpar feitas; visiveis e abertas calculadas
    components/
      FormNovaTarefa.jsx   campo controlado, contador, validação e onSubmit
      BarraDeFiltros.jsx   Todas, Abertas, Feitas: recebe o filtro e a função
      Resumo.jsx           "N abertas de M", com os números que recebe
      ListaDeTarefas.jsx   as visíveis, com key={tarefa.id}; vazia, avisa
      ItemDeTarefa.jsx     Concluir/Reabrir e Remover

// src/App.jsx: o começo
import { useState } from 'react';
import { tarefas as TAREFAS } from './dados';

let proximoId = 100;

export default function App() {
  const [tarefas, setTarefas] = useState(TAREFAS);
  const [filtro, setFiltro] = useState('todas');
  // …
}`,
    requirements: [
      'As tarefas e o filtro moram no `App`, com `useState`, e só ele importa o `dados.js`; os outros componentes recebem os valores e as funções por props, e nenhum guarda uma cópia deles',
      'O `FormNovaTarefa` tem um campo controlado (`value` e `onChange`) com rótulo, um contador de caracteres ao vivo e `onSubmit` com `e.preventDefault()`: Enter e o botão Adicionar enviam, o título vai com `trim()`, vazio ou com mais de 60 caracteres não entra e mostra um aviso perto do campo, e um título válido entra e limpa o campo',
      'Concluir e Reabrir, Remover e um botão Limpar feitas, sempre entregando ao `set` um array novo (spread, `filter`, `map` com `{ ...t }`): nenhum `push`, `splice`, `sort` ou atribuição a um campo de tarefa no estado',
      'Uma `key` estável em cada item: o `id` dos dados e, nas tarefas novas, um contador fora do componente ou `crypto.randomUUID()`; nunca o índice nem o título. A mesma sugestão ou o mesmo título podem entrar duas vezes, como tarefas diferentes',
      'O filtro Todas, Abertas e Feitas, com o botão atual marcado por `aria-pressed`; a lista visível, as abertas e o total são calculados na renderização, sem uma cópia filtrada no estado, e uma lista vazia mostra "Nenhuma tarefa aqui."',
      'Um botão Concluir todas que reaproveita a função de concluir uma tarefa (chamando-a uma vez por tarefa aberta), com funções atualizadoras para tudo funcionar no mesmo clique',
      'Nenhum aviso do React no console do navegador, com o `StrictMode` do `main.jsx` ligado',
    ],
    stretch: [
      'Ordenar por título e por data de criação com `toSorted`, sem mudar o estado, e um `<details>` em cada tarefa que continua aberto com ela quando a ordem muda',
      'Editar o título no lugar: cada `ItemDeTarefa` com o seu estado `editando` e um campo controlado, que salva com Enter e cancela com Esc',
      'Desfazer a última remoção: guarde a tarefa removida e a posição dela, e devolva-a com `toSpliced(posicao, 0, tarefa)`',
      'Uma versão do formulário sem estado, com `FormData` e `form.reset()`, e compare com a controlada: o que deixa de ser possível',
    ],
  },
});
