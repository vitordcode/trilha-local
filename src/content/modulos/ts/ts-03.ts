// Conferido em 2026-12-08, pelo Context7: react.dev (Using TypeScript: props, useState, DOM Events, children) e a
// documentação do Vite (o template react-ts traz typescript ~7.0.2 e o build "tsc -b && vite build"; o dev só
// transpila, sem conferir tipos). Todas as refs do módulo respondem 200.
// Conferido no @types/react 19.3.3 do projeto (React 19.3.1):
// - o onSubmit é SubmitEventHandler<T>, com SubmitEvent<T>; o FormEvent continua lá, marcado @deprecated;
// - ChangeEvent<CurrentTarget = Element, Target = Element> tem target: EventTarget & CurrentTarget, e por isso
//   ChangeEvent<HTMLSelectElement> dá e.target.value; no MouseEvent, e.target é só EventTarget;
// - FC não acrescenta children, e PropsWithChildren acrescenta children?: ReactNode; ComponentProps<'button'> traz a
//   ref; o "export as namespace React" deixa React.ChangeEvent valer em posição de tipo sem import.
// Conferido no tsc 7.0.2 do projeto, com as opções das telas (strict, jsx react-jsx, verbatimModuleSyntax,
// moduleResolution bundler, types []):
// - as mensagens citadas na teoria, nos quizzes e nas explicações saem iguais (TS7031, TS2741 e TS2322 do Prazo,
//   children sem declarar, TS2322 do Function no onClick e da função com outro parâmetro, TS2578, TS7006, TS2345 do
//   useState(null) e do <select>, never no useState([]), TS2339 do EventTarget, TS2315 do MouseEvent sem import,
//   TS2820 da variante, TS2741 do Record, TS2322 e TS2339 da union de props, o disabled num <a>);
// - um literal num objeto novo, numa const sem tipo, vira string (TS2345 no set), e direto no set continua literal;
//   const inicial: Filtro = 'todas' é estreitada para 'todas', e useState(inicial) recusa os outros filtros;
// - um usos.tsx que nenhum arquivo importa também é conferido, e um @ts-expect-error que sobra vira TS2578: é assim
//   que as telas pegam um tipo largo demais; o fonte() dos testes tira os comentários, e por isso um @ts-ignore só
//   aparece pelo que ele deixa passar (o usos.tsx, o comportamento e as formas que os testes leem no código).
// Limites aceitos: a tela não lê o tsconfig do Vite (noUnusedLocals e afins ficam de fora); um useState('todas' as
// Filtro) ou useState([] as Tarefa[]) passa, porque o tipo é o certo.
import { c, defineModule } from '../../helpers.ts';
import { reactdoc, tsdoc } from '../../refs.ts';

const R = {
  usandoTs: reactdoc('learn/typescript', 'Using TypeScript'),
  props: reactdoc('learn/passing-props-to-a-component', 'Passing Props to a Component'),
  eventos: reactdoc('learn/responding-to-events', 'Responding to Events'),
  comuns: reactdoc('reference/react-dom/components/common', 'Common components (e.g. <div>)'),
  select: reactdoc('reference/react-dom/components/select', '<select>'),
  useState: reactdoc('reference/react/useState', 'useState'),
  jsx: tsdoc('jsx.html', 'JSX'),
  tipos: tsdoc('2/everyday-types.html', 'Everyday Types'),
  objetos: tsdoc('2/objects.html', 'Object Types'),
  funcoes: tsdoc('2/functions.html', 'More on Functions'),
  narrowing: tsdoc('2/narrowing.html', 'Narrowing'),
  inferencia: tsdoc('type-inference.html', 'Type Inference'),
  utilitarios: tsdoc('utility-types.html', 'Utility Types'),
  ts39: tsdoc('release-notes/typescript-3-9.html', 'TypeScript 3.9 (@ts-expect-error)'),
};

// ─────────────────────────── Arquivos das telas ───────────────────────────

// O main.tsx do template react-ts do Vite, sem tirar nem pôr (somente leitura em toda tela).
const MAIN = `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
`;
const INDEX_HTML = '<div id="root"></div>\n';

// Os estilos do app, iguais em todas as telas (somente leitura).
const ESTILOS = c`/* Os estilos do app de tarefas. Ficam prontos: o assunto aqui são os tipos. */
*, *::before, *::after { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  color: #1f2328;
  background: #ffffff;
}

main { padding: 16px 20px; }
h1 { margin: 0 0 12px; font-size: 1.5rem; }
h2 { margin: 0 0 8px; font-size: 1.1rem; }
.resumo { margin: 0 0 12px; font-weight: 600; }
.vazio { margin: 0 0 12px; color: #59636e; }

/* As listas */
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
}
.tarefa > :first-child { flex: 1; }
.destaque { border-color: #1f7a8c; background: #eef8fa; }
.feita { color: #59636e; text-decoration: line-through; }
.status, time { color: #59636e; font-size: 0.85rem; }

/* Os painéis e os detalhes */
.painel {
  margin: 0 0 16px;
  padding: 12px 16px;
  border: 1px solid #d0d7de;
  border-radius: 10px;
}
.painel footer {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #d0d7de;
  color: #59636e;
}
.detalhes {
  margin: 0 0 12px;
  padding: 12px 16px;
  border-left: 4px solid #1f7a8c;
  background: #f6f8fa;
}
.detalhes p { margin: 0 0 8px; }

/* Os formulários e as barras */
.nova, .barra {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0 0 12px;
}
.nova input { flex: 1; min-width: 10rem; }
input, select { padding: 4px 8px; font: inherit; }

/* Os botões */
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
button.titulo {
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  text-align: left;
}
.botao { background: #1f7a8c; color: #ffffff; }
.botao.perigo { border-color: #b42318; background: #b42318; }
.botao.discreto { border-color: transparent; background: transparent; color: #1f7a8c; }
.botao[aria-pressed="true"] { background: #1f7a8c; color: #ffffff; }

/* Os alertas */
.alerta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0 0 12px;
  padding: 8px 12px;
  border-radius: 8px;
}
.alerta p { flex: 1; margin: 0; }
.alerta.sucesso { background: #e6f4ea; color: #1a7f37; }
.alerta.erro { background: #fdecea; color: #b42318; }
.alerta.erro button { border-color: #b42318; color: #b42318; }
`;

type Arquivo = { nome: string; starter: string; solucao: string; somenteLeitura?: boolean };
const pronto = (nome: string, codigo: string): Arquivo => ({ nome, starter: codigo, solucao: codigo, somenteLeitura: true });
// Os arquivos que o aluno edita primeiro (a primeira aba é a que abre), depois os prontos do projeto do Vite.
const projeto = (...arquivos: Arquivo[]): Arquivo[] => [
  ...arquivos,
  pronto('index.css', ESTILOS),
  pronto('main.tsx', MAIN),
  pronto('index.html', INDEX_HTML),
];

// O cabeçalho de todo usos.tsx: o que o arquivo é, e o que um TS2578 nele quer dizer.
const CABECALHO_USOS = c`// Usos dos componentes que o tsc confere. Este arquivo não entra na página: ele só
// existe para o tsc, que confere todos os arquivos da tela.
// Cada linha embaixo de um @ts-expect-error é um uso errado, e precisa dar erro de tipo.
// Se uma delas compila, o "Tipos (tsc)" aponta a linha do @ts-expect-error (TS2578):
// o tipo daquela prop aceita mais do que devia. O motivo vem no próprio comentário.
// Um erro numa linha sem @ts-expect-error (um uso certo) quer dizer que o tipo de uma prop
// falta no componente ou é estreito demais: conserte o componente, e não este arquivo.`;

// Os tipos do app (lição 1).
const TIPOS = c`// Os tipos do app de tarefas.
export type Status = 'aberta' | 'fazendo' | 'feita';

export interface Tarefa {
  readonly id: number;
  titulo: string;
  status: Status;
  prazo?: string;
}
`;

// As tarefas com que o app começa (lição 1).
const DADOS = c`import type { Tarefa } from './tipos';

// As tarefas com que o app começa.
export const tarefas: Tarefa[] = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'aberta', prazo: '2026-12-10' },
  { id: 2, titulo: 'Comprar pão', status: 'feita' },
  { id: 3, titulo: 'Marcar o dentista', status: 'fazendo' },
  { id: 4, titulo: 'Responder o e-mail da Ana', status: 'aberta' },
];
`;

// Trecho comum dos testes: o texto de um elemento e o que o console mostrou.
const APOIO = c`const texto = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
// A primeira linha de "Erros" do console, com a explicação dos casos mais comuns; '' sem nenhuma.
const avisoGeral = () => {
  const l = errosDoConsole()[0];
  if (!l) return '';
  const nulo = /Cannot read properties of (null|undefined) \(reading '(\w+)'\)/.exec(l);
  if (nulo) return 'a página quebrou ao desenhar: "' + nulo[0] + '". Algum valor era ' + nulo[1] + ' quando o código leu o campo ' + nulo[2] + ' dele. Um ! depois do valor só cala o tsc: confira antes de usar (com um if, um ternário ou ?.)';
  if (l.includes('unique "key" prop')) return 'o React avisou no console que os itens de uma lista estão sem key';
  return 'o console tem um erro: "' + l.slice(0, 220) + '"';
};
const vazia = () => 'a página ficou vazia' + (avisoGeral() ? ': ' + avisoGeral() : ': confira em "Erros" o que o React avisou');`;

// ── Lição 1, tela 1: o item e o resumo ──
const L1T1_ITEM_INICIO = c`// Sem tipo, as props são any: o tsc acusa cada uma, e nenhum uso errado vira erro.
export default function ItemDeTarefa({ tarefa, destaque }) {
  return (
    <li className={destaque ? 'tarefa destaque' : 'tarefa'}>
      <span className={tarefa.status === 'feita' ? 'feita' : ''}>{tarefa.titulo}</span>
      {tarefa.prazo && <time>{tarefa.prazo}</time>}
      <span className="status">{tarefa.status}</span>
    </li>
  );
}
`;
const L1T1_ITEM_FIM = c`import type { Tarefa } from './tipos';

interface ItemDeTarefaProps {
  tarefa: Tarefa;
  destaque?: boolean;
}

export default function ItemDeTarefa({ tarefa, destaque = false }: ItemDeTarefaProps) {
  return (
    <li className={destaque ? 'tarefa destaque' : 'tarefa'}>
      <span className={tarefa.status === 'feita' ? 'feita' : ''}>{tarefa.titulo}</span>
      {tarefa.prazo && <time>{tarefa.prazo}</time>}
      <span className="status">{tarefa.status}</span>
    </li>
  );
}
`;
const L1T1_RESUMO_INICIO = c`export default function Resumo({ titulo, pendentes, total }) {
  return (
    <p className="resumo">
      {titulo}: {pendentes} de {total} por fazer
    </p>
  );
}
`;
const L1T1_RESUMO_FIM = c`interface ResumoProps {
  titulo?: string;
  pendentes: number;
  total: number;
}

export default function Resumo({ titulo = 'Hoje', pendentes, total }: ResumoProps) {
  return (
    <p className="resumo">
      {titulo}: {pendentes} de {total} por fazer
    </p>
  );
}
`;
const L1T1_APP = (prop: string) => c`import ItemDeTarefa from './ItemDeTarefa';
import Resumo from './Resumo';
import { tarefas } from './dados';

export default function App() {
  const pendentes = tarefas.filter((t) => t.status !== 'feita').length;

  return (
    <main>
      <h1>Tarefas</h1>
      <Resumo pendentes={pendentes} total={tarefas.length} />
      <ul className="tarefas">
        {tarefas.map((t) => (
          <ItemDeTarefa key={t.id} tarefa={t} ${prop}={t.status === 'fazendo'} />
        ))}
      </ul>
    </main>
  );
}
`;
const L1T1_USOS = c`${CABECALHO_USOS}
import ItemDeTarefa from './ItemDeTarefa';
import Resumo from './Resumo';
import type { Tarefa } from './tipos';

const tarefa: Tarefa = { id: 9, titulo: 'Regar as plantas', status: 'aberta' };

// Estes precisam compilar:
export const certos = (
  <ul>
    {/* sem destaque: ele é opcional */}
    <ItemDeTarefa tarefa={tarefa} />
    <ItemDeTarefa tarefa={tarefa} destaque />
    <ItemDeTarefa tarefa={tarefa} destaque={false} />
    {/* sem titulo: ele é opcional */}
    <Resumo pendentes={1} total={3} />
    <Resumo titulo="Amanhã" pendentes={0} total={2} />
  </ul>
);

// Estes não podem compilar:
export const errados = (
  <ul>
    {/* @ts-expect-error: o item sem a tarefa */}
    <ItemDeTarefa />
    {/* @ts-expect-error: um objeto sem status não é uma Tarefa */}
    <ItemDeTarefa tarefa={{ id: 10, titulo: 'Sem status' }} />
    {/* @ts-expect-error: 'arquivada' não é um dos status da Tarefa */}
    <ItemDeTarefa tarefa={{ id: 11, titulo: 'Arquivar', status: 'arquivada' }} />
    {/* @ts-expect-error: destaque é um boolean, e não um texto */}
    <ItemDeTarefa tarefa={tarefa} destaque="sim" />
    {/* @ts-expect-error: uma prop que o ItemDeTarefa não declara */}
    <ItemDeTarefa tarefa={tarefa} urgente />
    {/* @ts-expect-error: os números do resumo são number, e não texto */}
    <Resumo pendentes="1" total={3} />
    {/* @ts-expect-error: o resumo sem o total */}
    <Resumo pendentes={1} />
    {/* @ts-expect-error: o título é um texto, e não um número */}
    <Resumo titulo={2026} pendentes={1} total={3} />
  </ul>
);
`;

// ── Lição 1, tela 2: o painel e o Remover que não remove ──
const L1T2_PAINEL_INICIO = c`// O painel ainda não mostra o rodapé, e as props estão sem tipo.
export default function Painel({ titulo, children }) {
  return (
    <section className="painel">
      <h2>{titulo}</h2>
      {children}
    </section>
  );
}
`;
const L1T2_PAINEL_FIM = c`import type { ReactNode } from 'react';

interface PainelProps {
  titulo: string;
  children: ReactNode;
  rodape?: ReactNode;
}

export default function Painel({ titulo, children, rodape }: PainelProps) {
  return (
    <section className="painel">
      <h2>{titulo}</h2>
      {children}
      {rodape && <footer>{rodape}</footer>}
    </section>
  );
}
`;
const L1T2_ITEM_CORPO = c`  return (
    <li className="tarefa">
      <span className={tarefa.status === 'feita' ? 'feita' : ''}>{tarefa.titulo}</span>
      {tarefa.status !== 'feita' && (
        <button type="button" onClick={() => aoConcluir(tarefa.id)}>
          Concluir
        </button>
      )}
      <button type="button" onClick={() => aoRemover(tarefa.id)}>
        Remover
      </button>
    </li>
  );
}
`;
const L1T2_ITEM_INICIO = c`export default function ItemDeTarefa({ tarefa, aoConcluir, aoRemover }) {
${L1T2_ITEM_CORPO}`;
const L1T2_ITEM_FIM = c`import type { Tarefa } from './tipos';

interface ItemDeTarefaProps {
  tarefa: Tarefa;
  aoConcluir: (id: number) => void;
  aoRemover: (id: number) => void;
}

export default function ItemDeTarefa({ tarefa, aoConcluir, aoRemover }: ItemDeTarefaProps) {
${L1T2_ITEM_CORPO}`;
const L1T2_APP = (importTipo: string, remover: string) => c`import { useState } from 'react';
import Painel from './Painel';
import ItemDeTarefa from './ItemDeTarefa';
import { tarefas as TAREFAS } from './dados';
${importTipo}
export default function App() {
  const [tarefas, setTarefas] = useState(TAREFAS);

  function concluir(id: number) {
    setTarefas(tarefas.map((t) => (t.id === id ? { ...t, status: 'feita' } : t)));
  }

${remover}

  const porFazer = tarefas.filter((t) => t.status !== 'feita');
  const feitas = tarefas.filter((t) => t.status === 'feita');

  return (
    <main>
      <h1>Tarefas</h1>
      <Painel titulo="Por fazer">
        <ul className="tarefas">
          {porFazer.map((t) => (
            <ItemDeTarefa key={t.id} tarefa={t} aoConcluir={concluir} aoRemover={remover} />
          ))}
        </ul>
      </Painel>
      <Painel titulo="Feitas" rodape={<span>{feitas.length} de {tarefas.length}</span>}>
        {feitas.length > 0 ? (
          <ul className="tarefas">
            {feitas.map((t) => (
              <ItemDeTarefa key={t.id} tarefa={t} aoConcluir={concluir} aoRemover={remover} />
            ))}
          </ul>
        ) : (
          'Nenhuma ainda.'
        )}
      </Painel>
    </main>
  );
}
`;
const L1T2_USOS = c`${CABECALHO_USOS}
import Painel from './Painel';
import ItemDeTarefa from './ItemDeTarefa';
import type { Tarefa } from './tipos';

const tarefa: Tarefa = { id: 9, titulo: 'Regar as plantas', status: 'aberta' };
const ids: number[] = [];

// Estes precisam compilar:
export const certos = (
  <>
    {/* um texto como conteúdo */}
    <Painel titulo="Hoje">Nada por aqui.</Painel>
    {/* vários elementos como conteúdo, e um rodapé de texto */}
    <Painel titulo="Hoje" rodape="2 feitas">
      <p>Um</p>
      <p>Dois</p>
    </Painel>
    {/* um número como conteúdo, e um elemento no rodapé */}
    <Painel titulo="Amanhã" rodape={<strong>3 feitas</strong>}>
      {ids.length}
    </Painel>
    {/* o id que chega nas funções é um number */}
    <ItemDeTarefa tarefa={tarefa} aoConcluir={(id) => ids.push(id)} aoRemover={(id) => console.log(id.toFixed(0))} />
  </>
);

// Estes não podem compilar:
export const errados = (
  <>
    {/* @ts-expect-error: o painel sem título */}
    <Painel>Nada por aqui.</Painel>
    {/* @ts-expect-error: o título é um texto, e não um número */}
    <Painel titulo={3}>Nada por aqui.</Painel>
    {/* @ts-expect-error: um objeto não aparece na tela, então não serve de rodapé */}
    <Painel titulo="Hoje" rodape={{ texto: '2 feitas' }}>Nada por aqui.</Painel>
    {/* @ts-expect-error: nem de conteúdo entre as tags */}
    <Painel titulo="Hoje">{{ texto: '2 feitas' }}</Painel>
    {/* @ts-expect-error: aoRemover recebe o id da tarefa, e não a tarefa */}
    <ItemDeTarefa tarefa={tarefa} aoConcluir={() => {}} aoRemover={(t: Tarefa) => console.log(t.titulo)} />
    {/* @ts-expect-error: aoConcluir é uma função, e não um texto */}
    <ItemDeTarefa tarefa={tarefa} aoConcluir="concluir" aoRemover={() => {}} />
    {/* @ts-expect-error: o item sem aoRemover */}
    <ItemDeTarefa tarefa={tarefa} aoConcluir={() => {}} />
  </>
);
`;

// ── Lição 2, tela 1: o estado com tipo ──
const L2T1_TIPOS = c`// Os tipos do app de tarefas.
export type Status = 'aberta' | 'fazendo' | 'feita';

export interface Tarefa {
  readonly id: number;
  titulo: string;
  status: Status;
}

// Os filtros da barra.
export type Filtro = 'todas' | 'abertas' | 'feitas';
`;
const L2T1_FILTROS = c`import type { Filtro } from './tipos';

const FILTROS: { valor: Filtro; rotulo: string }[] = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'abertas', rotulo: 'Abertas' },
  { valor: 'feitas', rotulo: 'Feitas' },
];

interface BarraDeFiltrosProps {
  filtro: Filtro;
  aoEscolher: (filtro: Filtro) => void;
}

export default function BarraDeFiltros({ filtro, aoEscolher }: BarraDeFiltrosProps) {
  return (
    <p className="barra">
      {FILTROS.map((f) => (
        <button key={f.valor} type="button" aria-pressed={f.valor === filtro} onClick={() => aoEscolher(f.valor)}>
          {f.rotulo}
        </button>
      ))}
    </p>
  );
}
`;
const L2T1_SUGESTOES = c`const SUGESTOES = ['Beber água', 'Alongar', 'Ler 10 páginas'];

interface SugestoesProps {
  aoAdicionar: (titulo: string) => void;
}

export default function Sugestoes({ aoAdicionar }: SugestoesProps) {
  return (
    <p className="barra">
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
const L2T1_DETALHES = c`import type { Tarefa } from './tipos';

interface DetalhesProps {
  tarefa: Tarefa;
  aoFechar: () => void;
}

export default function Detalhes({ tarefa, aoFechar }: DetalhesProps) {
  return (
    <section className="detalhes" aria-label="Detalhes">
      <h2>{tarefa.titulo}</h2>
      <p>Status: {tarefa.status}</p>
      <button type="button" onClick={aoFechar}>
        Fechar
      </button>
    </section>
  );
}
`;
const L2T1_APP = (importTipos: string, estados: string, detalhes: string) => c`import { useState } from 'react';
import BarraDeFiltros from './BarraDeFiltros';
import Sugestoes from './Sugestoes';
import Detalhes from './Detalhes';
${importTipos}

let proximoId = 1;

export default function App() {
${estados}

  function adicionar(titulo: string) {
    const nova: Tarefa = { id: proximoId++, titulo, status: 'aberta' };
    setTarefas([...tarefas, nova]);
  }

  function alternar(id: number) {
    setTarefas(tarefas.map((t) => (t.id === id ? { ...t, status: t.status === 'feita' ? 'aberta' : 'feita' } : t)));
  }

  function limparFeitas() {
    setTarefas(tarefas.filter((t) => t.status !== 'feita'));
  }

  const visiveis = tarefas.filter((t) =>
    filtro === 'todas' ? true : filtro === 'feitas' ? t.status === 'feita' : t.status !== 'feita',
  );
  const escolhida = tarefas.find((t) => t.id === escolhidaId);

  return (
    <main>
      <h1>Tarefas</h1>
      <Sugestoes aoAdicionar={adicionar} />
      <BarraDeFiltros filtro={filtro} aoEscolher={setFiltro} />
      {visiveis.length === 0 ? (
        <p className="vazio">Nenhuma tarefa aqui.</p>
      ) : (
        <ul className="tarefas">
          {visiveis.map((t) => (
            <li key={t.id} className="tarefa">
              <button type="button" className="titulo" onClick={() => setEscolhidaId(t.id)}>
                {t.titulo}
              </button>
              <button type="button" onClick={() => alternar(t.id)}>
                {t.status === 'feita' ? 'Reabrir' : 'Concluir'}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="barra">
        <button type="button" onClick={limparFeitas}>
          Limpar feitas
        </button>
      </p>
${detalhes}
    </main>
  );
}
`;
const L2T1_APP_INICIO = L2T1_APP(
  "import type { Tarefa } from './tipos';",
  c`  const [tarefas, setTarefas] = useState([]);
  const [filtro, setFiltro] = useState('todas');
  const [escolhidaId, setEscolhidaId] = useState(null);`,
  c`      {/* Os detalhes da tarefa escolhida entram aqui. */}`,
);
const L2T1_APP_FIM = L2T1_APP(
  "import type { Filtro, Tarefa } from './tipos';",
  c`  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [escolhidaId, setEscolhidaId] = useState<number | null>(null);`,
  c`      {escolhida ? (
        <Detalhes tarefa={escolhida} aoFechar={() => setEscolhidaId(null)} />
      ) : (
        <p className="vazio">Escolha uma tarefa para ver os detalhes.</p>
      )}`,
);

// ── Lição 2, tela 2: o formulário com eventos ──
const L2T2_TIPOS = c`// Os status numa lista, e o tipo que sai dela.
export const STATUS = ['aberta', 'fazendo', 'feita'] as const;
export type Status = (typeof STATUS)[number];

export interface Tarefa {
  readonly id: number;
  titulo: string;
  status: Status;
}

// Os dados de uma tarefa nova: tudo menos o id, que o App cria.
export type NovaTarefa = Omit<Tarefa, 'id'>;

// O nome de cada status na tela.
export const ROTULOS: Record<Status, string> = {
  aberta: 'Aberta',
  fazendo: 'Fazendo',
  feita: 'Feita',
};
`;
const L2T2_APP = c`import { useState } from 'react';
import FormularioDeTarefa from './FormularioDeTarefa';
import { ROTULOS } from './tipos';
import type { NovaTarefa, Tarefa } from './tipos';

let proximoId = 1;

export default function App() {
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);

  function adicionar(nova: NovaTarefa) {
    const tarefa: Tarefa = { ...nova, id: proximoId++ };
    setTarefas((anteriores) => [...anteriores, tarefa]);
  }

  return (
    <main>
      <h1>Tarefas</h1>
      <FormularioDeTarefa aoAdicionar={adicionar} />
      {tarefas.length === 0 ? (
        <p className="vazio">Nenhuma tarefa ainda.</p>
      ) : (
        <ul className="tarefas">
          {tarefas.map((t) => (
            <li key={t.id} className="tarefa" data-status={t.status}>
              <span>{t.titulo}</span>
              <span className="status">{ROTULOS[t.status]}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
`;
const L2T2_FORM_JSX = c`  return (
    <form className="nova" onSubmit={enviar}>
      <label htmlFor="titulo">Título</label>
      <input id="titulo" value={titulo} onChange={mudarTitulo} />
      <label htmlFor="status">Status</label>
      <select id="status" value={status} onChange={mudarStatus}>
        <option value="aberta">Aberta</option>
        <option value="fazendo">Fazendo</option>
        <option value="feita">Feita</option>
      </select>
      <button type="submit">Adicionar</button>
    </form>
  );
}
`;
const L2T2_FORM_INICIO = c`import { useState } from 'react';

export default function FormularioDeTarefa({ aoAdicionar }) {
  const [titulo, setTitulo] = useState('');
  const [status, setStatus] = useState('aberta');

  function mudarTitulo(e) {
    setTitulo(e.target.value);
  }

  function mudarStatus(e) {
    setStatus(e.target.value);
  }

  function enviar(e) {
    e.preventDefault();
    if (!titulo.trim()) return;
    aoAdicionar({ titulo: titulo.trim(), status });
    setTitulo('');
  }

${L2T2_FORM_JSX}`;
const L2T2_FORM_FIM = c`import { useState } from 'react';
import type { ChangeEvent, SubmitEvent } from 'react';
import { STATUS } from './tipos';
import type { NovaTarefa, Status } from './tipos';

interface FormularioDeTarefaProps {
  aoAdicionar: (nova: NovaTarefa) => void;
}

export default function FormularioDeTarefa({ aoAdicionar }: FormularioDeTarefaProps) {
  const [titulo, setTitulo] = useState('');
  const [status, setStatus] = useState<Status>('aberta');

  function mudarTitulo(e: ChangeEvent<HTMLInputElement>) {
    setTitulo(e.target.value);
  }

  function mudarStatus(e: ChangeEvent<HTMLSelectElement>) {
    // O value de um <select> é string: só vira Status depois de achado na lista
    const escolhido = STATUS.find((s) => s === e.target.value);
    if (escolhido) setStatus(escolhido);
  }

  function enviar(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!titulo.trim()) return;
    aoAdicionar({ titulo: titulo.trim(), status });
    setTitulo('');
  }

${L2T2_FORM_JSX}`;
const L2T2_USOS = c`${CABECALHO_USOS}
import FormularioDeTarefa from './FormularioDeTarefa';
import type { NovaTarefa } from './tipos';

const recebidas: NovaTarefa[] = [];

// Estes precisam compilar:
export const certos = (
  <>
    {/* a função recebe a tarefa nova inteira, com o status como Status */}
    <FormularioDeTarefa aoAdicionar={(nova) => recebidas.push(nova)} />
    <FormularioDeTarefa aoAdicionar={(nova: NovaTarefa) => console.log(nova.status.toUpperCase())} />
  </>
);

// Estes não podem compilar:
export const errados = (
  <>
    {/* @ts-expect-error: o formulário sem aoAdicionar */}
    <FormularioDeTarefa />
    {/* @ts-expect-error: aoAdicionar recebe a tarefa nova, e não só o título */}
    <FormularioDeTarefa aoAdicionar={(titulo: string) => console.log(titulo)} />
  </>
);
`;

// ── Lição 3, tela 1: um Botao que aceita tudo do <button> ──
const L3T1_BOTAO_INICIO = c`// O Botao de antes: só um texto e um clique. O App já o usa como um <button> de verdade.
interface BotaoProps {
  texto: string;
  aoClicar: () => void;
}

export default function Botao({ texto, aoClicar }: BotaoProps) {
  return (
    <button type="button" className="botao" onClick={aoClicar}>
      {texto}
    </button>
  );
}
`;
const L3T1_BOTAO_FIM = c`import type { ComponentProps } from 'react';

type Variante = 'primario' | 'perigo' | 'discreto';

// As classes de cada variante, que estão no index.css
const CLASSES: Record<Variante, string> = {
  primario: 'botao',
  perigo: 'botao perigo',
  discreto: 'botao discreto',
};

interface BotaoProps extends ComponentProps<'button'> {
  variante?: Variante;
}

export default function Botao({ variante = 'primario', type = 'button', ...resto }: BotaoProps) {
  return <button type={type} className={CLASSES[variante]} {...resto} />;
}
`;
const L3T1_APP = c`import { useState } from 'react';
import Botao from './Botao';

export default function App() {
  const [enviadas, setEnviadas] = useState(0);
  const [limpezas, setLimpezas] = useState(0);
  const [remocoes, setRemocoes] = useState(0);
  const [pausado, setPausado] = useState(false);

  return (
    <main>
      <h1>Botões</h1>
      <form
        className="nova"
        onSubmit={(e) => {
          e.preventDefault();
          setEnviadas((n) => n + 1);
        }}
      >
        <input aria-label="Título" />
        <Botao type="submit">Adicionar</Botao>
        <Botao variante="discreto" onClick={() => setLimpezas((n) => n + 1)}>
          Limpar
        </Botao>
      </form>
      <p className="barra">
        <Botao variante="perigo" onClick={() => setRemocoes((n) => n + 1)}>
          Remover feitas
        </Botao>
        <Botao disabled>Desfazer</Botao>
        <Botao
          variante="discreto"
          aria-pressed={pausado}
          title="Pausar os lembretes"
          onClick={() => setPausado((p) => !p)}
        >
          Pausar
        </Botao>
      </p>
      <p className="resumo">
        {enviadas} enviadas · {limpezas} limpezas · {remocoes} remoções
      </p>
    </main>
  );
}
`;
const L3T1_USOS = c`${CABECALHO_USOS}
import Botao from './Botao';

// Estes precisam compilar:
export const certos = (
  <>
    {/* sem variante e sem type: os dois têm valor padrão */}
    <Botao>Salvar</Botao>
    {/* qualquer prop do <button> passa */}
    <Botao variante="perigo" type="submit" disabled name="acao" value="apagar">
      Apagar
    </Botao>
    <Botao variante="discreto" aria-label="Fechar" title="Fechar" onClick={(e) => console.log(e.currentTarget.name)}>
      ×
    </Botao>
  </>
);

// Estes não podem compilar:
export const errados = (
  <>
    {/* @ts-expect-error: uma variante que não existe */}
    <Botao variante="aviso">Cuidado</Botao>
    {/* @ts-expect-error: o type de um <button> é submit, reset ou button */}
    <Botao type="enviar">Enviar</Botao>
    {/* @ts-expect-error: o onClick recebe uma função, e não um texto */}
    <Botao onClick="apagar()">Apagar</Botao>
    {/* @ts-expect-error: um <button> não tem href (um link é um <a>) */}
    <Botao href="/tarefas">Tarefas</Botao>
  </>
);
`;

// ── Lição 3, tela 2: o alerta com uma union ──
const L3T2_ALERTA_INICIO = c`// Uma interface só, com um texto qualquer no tipo e a função opcional:
// o tsc aceita alertas que não fazem sentido.
interface AlertaProps {
  tipo: string;
  mensagem: string;
  aoTentarDeNovo?: () => void;
}

export default function Alerta({ tipo, mensagem, aoTentarDeNovo }: AlertaProps) {
  return (
    <div role={tipo === 'erro' ? 'alert' : 'status'} className={'alerta ' + tipo}>
      <p>{mensagem}</p>
      {aoTentarDeNovo && (
        <button type="button" onClick={aoTentarDeNovo}>
          Tentar de novo
        </button>
      )}
    </div>
  );
}
`;
const L3T2_ALERTA_FIM = c`type AlertaProps =
  | { tipo: 'sucesso'; mensagem: string }
  | { tipo: 'erro'; mensagem: string; aoTentarDeNovo: () => void };

export default function Alerta(props: AlertaProps) {
  if (props.tipo === 'erro') {
    return (
      <div role="alert" className="alerta erro">
        <p>{props.mensagem}</p>
        <button type="button" onClick={props.aoTentarDeNovo}>
          Tentar de novo
        </button>
      </div>
    );
  }
  return (
    <div role="status" className="alerta sucesso">
      <p>{props.mensagem}</p>
    </div>
  );
}
`;
const L3T2_APP = (sucesso: string, erro: string) => c`import { useState } from 'react';
import Alerta from './Alerta';

type Resultado = 'sincronizado' | 'falhou';

export default function App() {
  const [semConexao, setSemConexao] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  function sincronizar() {
    setResultado(semConexao ? 'falhou' : 'sincronizado');
  }

  return (
    <main>
      <h1>Sincronizar</h1>
      <p className="barra">
        <label>
          <input type="checkbox" checked={semConexao} onChange={(e) => setSemConexao(e.target.checked)} /> Sem conexão
        </label>
        <button type="button" onClick={sincronizar}>
          Sincronizar
        </button>
      </p>
      {resultado === 'sincronizado' && ${sucesso}}
      {resultado === 'falhou' && ${erro}}
    </main>
  );
}
`;
const L3T2_USOS = c`${CABECALHO_USOS}
import Alerta from './Alerta';

// Estes precisam compilar:
export const certos = (
  <>
    <Alerta tipo="sucesso" mensagem="Tudo certo." />
    <Alerta tipo="erro" mensagem="Falhou." aoTentarDeNovo={() => console.log('de novo')} />
  </>
);

// Estes não podem compilar:
export const errados = (
  <>
    {/* @ts-expect-error: só existem os tipos sucesso e erro */}
    <Alerta tipo="aviso" mensagem="Cuidado." />
    {/* @ts-expect-error: um erro sem aoTentarDeNovo deixa a pessoa sem saída */}
    <Alerta tipo="erro" mensagem="Falhou." />
    {/* @ts-expect-error: um sucesso não tem o que tentar de novo */}
    <Alerta tipo="sucesso" mensagem="Tudo certo." aoTentarDeNovo={() => {}} />
    {/* @ts-expect-error: a mensagem é obrigatória nos dois tipos */}
    <Alerta tipo="sucesso" />
  </>
);
`;

// ── Exemplos ──
const X1_CSS = c`body { margin: 0; font-family: system-ui, sans-serif; color: #1f2328; }
main { display: grid; gap: 12px; padding: 16px 20px; }
.cartao { padding: 12px 16px; border: 1px solid #d0d7de; border-radius: 10px; }
.cartao header { display: flex; align-items: center; justify-content: space-between; }
.cartao h2 { margin: 0 0 8px; font-size: 1.1rem; }
.cartao p { margin: 4px 0; }
.etiqueta { margin-left: 6px; padding: 1px 8px; border-radius: 999px; font-size: 0.8rem; }
.etiqueta.cinza { background: #eaeef2; color: #424a53; }
.etiqueta.laranja { background: #fff1e5; color: #9a3412; }
button { padding: 2px 10px; border: 1px solid #1f7a8c; border-radius: 6px; background: #ffffff; color: #1f7a8c; font: inherit; cursor: pointer; }
`;
const X2_CSS = c`body { margin: 0; font-family: system-ui, sans-serif; color: #1f2328; }
main { padding: 16px 20px; }
form { display: grid; gap: 6px; max-width: 28rem; margin: 0 0 12px; }
textarea { font: inherit; padding: 6px 8px; }
ul { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
li { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 10px; border: 1px solid #d0d7de; border-radius: 8px; }
.dica { margin: 0 0 12px; color: #59636e; font-size: 0.9rem; }
button { justify-self: start; padding: 2px 10px; border: 1px solid #1f7a8c; border-radius: 6px; background: #ffffff; color: #1f7a8c; font: inherit; cursor: pointer; }
`;
const X3_CSS = c`body { margin: 0; font-family: system-ui, sans-serif; color: #1f2328; }
main { display: grid; gap: 12px; padding: 16px 20px; max-width: 32rem; }
.campo { display: grid; gap: 4px; font-weight: 600; }
.campo input { padding: 4px 8px; font: inherit; font-weight: 400; }
.barra { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; }
p { margin: 0; }
.selo { padding: 1px 8px; border-radius: 999px; font-size: 0.8rem; }
.selo.baixa { background: #eaeef2; color: #424a53; }
.selo.media { background: #fff8c5; color: #7d4e00; }
.selo.alta { background: #fdecea; color: #b42318; }
button { padding: 4px 8px; border: 1px solid #d0d7de; border-radius: 6px; background: #ffffff; font: inherit; cursor: pointer; }
button[aria-pressed="true"] { border-color: #1f7a8c; outline: 2px solid #1f7a8c; }
`;

export default defineModule({
  id: 'ts-03', num: 3, tecnologia: 'ts',
  title: 'Tipando props e eventos',
  summary: 'Os tipos que você mais usa em React: props, estado, eventos e filhos.',
  goals: [
    c`Tipar as props de um componente com ´interface´: obrigatórias, opcionais com valor padrão, ´children´ como ´ReactNode´ e funções com o tipo dos parâmetros, para que um uso errado vire erro no editor`,
    c`Dar tipo ao estado quando o valor inicial não basta (´useState<Tarefa[]>([])´, ´useState<number | null>(null)´, unions) e usar um valor que pode faltar sem o ´!´`,
    c`Tipar os handlers fora do JSX com ´ChangeEvent´, ´SubmitEvent´ e ´MouseEvent´ do ´react´, e transformar o ´value´ de um ´<select>´ num tipo do app sem ´as´`,
    c`Estender as props de uma tag com ´ComponentProps<'button'>´, escolher variantes com unions e ´Record´, e separar com uma union as props que dependem umas das outras`,
  ],
  lessons: [
    // ─────────────────────────────── Lição 1 ───────────────────────────────
    {
      id: 'ts-03-l1', title: 'Props com tipo', minutes: 45,
      refs: [R.usandoTs('TypeScript with React Components'), R.usandoTs('Children'), R.jsx(), R.objetos('Optional Properties'), R.funcoes('Function Type Expressions'), R.ts39('// @ts-expect-error Comments')],
      theory: c`
Até aqui, o app de tarefas em React era JavaScript: um componente recebia qualquer coisa nas props, e uma prop com o nome errado só aparecia como uma tela errada. Com TypeScript, cada componente diz o que recebe, e o editor acusa o uso errado antes de a página rodar.

### Do ´.jsx´ ao ´.tsx´

O template ´react-ts´ do Vite (´npm create vite@latest tarefas-ts -- --template react-ts´) cria o mesmo projeto do template ´react´, com três diferenças:

- os componentes ficam em arquivos ´.tsx´ (TypeScript com JSX), e os módulos sem JSX, em ´.ts´;
- o ´main.tsx´ escreve ´document.getElementById('root')!´. O ´getElementById´ devolve ´HTMLElement | null´, e o ´!´ diz ao tsc "aqui não é null". É uma promessa sem conferência, que o ´index.html´ cumpre com o ´<div id="root">´; a lição 2 mostra o que ela esconde quando é falsa;
- o ´npm run build´ roda ´tsc -b´ antes do ´vite build´, e um erro de tipo para o build. O ´npm run dev´ não confere tipos: o Vite só apaga os tipos e roda o código. Quem mostra os erros enquanto você escreve é o editor.

Nas telas deste módulo, "Rodar testes" passa o projeto pelo tsc, com as opções do template (o ´strict´ ligado), e o resultado "Tipos (tsc)" vem primeiro. A tela só fica verde com ele sem erro e com os testes passando.

### Props sem tipo são ´any´

´´´tsx
export default function Prazo({ data, atrasado }) {
  return <time className={atrasado ? 'atrasado' : ''}>{data}</time>;
}
´´´

Com o ´strict´, o tsc recusa: ´Binding element 'data' implicitly has an 'any' type.´ (TS7031). Sem tipo, ´data´ seria ´any´, e qualquer valor passaria no lugar dela.

### Uma ´interface´ para as props

As props chegam num objeto só, o primeiro parâmetro. O tipo dele é uma ´interface´, que costuma se chamar ´<Componente>Props´:

´´´tsx
interface PrazoProps {
  data: string;
  atrasado?: boolean;
}

export default function Prazo({ data, atrasado = false }: PrazoProps) {
  return <time className={atrasado ? 'atrasado' : ''}>{data}</time>;
}
´´´

- O ´?´ deixa a prop opcional: quem usa pode não passar. Sem valor padrão, dentro do componente ela é ´boolean | undefined´.
- O ´= false´ na desestruturação vale quando a prop não vem, ou vem ´undefined´. Com ele, dentro do componente, ´atrasado´ é ´boolean´. ´const emAtraso = atrasado ?? false´ chega ao mesmo resultado.
- ´type PrazoProps = { data: string; atrasado?: boolean }´ funciona igual. Escolha um dos dois e use sempre o mesmo no projeto.

Agora cada uso do ´<Prazo>´ é conferido:

| Uso | O que o tsc diz |
|---|---|
| ´<Prazo atrasado />´ | ´Property 'data' is missing in type '{ atrasado: true; }' but required in type 'PrazoProps'.´ (TS2741) |
| ´<Prazo data="2026-12-10" cor="azul" />´ | ´Property 'cor' does not exist on type 'IntrinsicAttributes & PrazoProps'.´ (TS2322) |
| ´<Prazo data={10} />´ | ´Type 'number' is not assignable to type 'string'.´ (TS2322) |
| ´<Prazo data="2026-12-10" />´ | nada: ´atrasado´ é opcional |

O ´IntrinsicAttributes´ da mensagem são as props que todo componente aceita, como a ´key´.

### ´children´ é uma prop como as outras

O conteúdo entre as tags chega na prop ´children´, e ela também precisa estar na interface. O tipo dela costuma ser ´ReactNode´, tudo o que o React sabe mostrar: texto, número, elemento, uma lista deles, e ´null´, ´undefined´ e ´boolean´, que não mostram nada.

´´´tsx
import type { ReactNode } from 'react';

interface CaixaProps {
  titulo: string;
  children: ReactNode;
}
´´´

- O ´ReactNode´ é só um tipo, e o template liga o ´verbatimModuleSyntax´: ele vem num ´import type´. Num ´import´ comum, o tsc acusa ´'ReactNode' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled.´ (TS1484).
- Sem ´children´ na interface, ´<Caixa titulo="Hoje"><p>…</p></Caixa>´ dá ´Property 'children' does not exist on type 'IntrinsicAttributes & CaixaProps'.´. Nenhum componente recebe ´children´ sem declarar, nem um tipado como ´FC<CaixaProps>´.
- ´ReactElement´ (ou ´JSX.Element´) aceita só um elemento: um texto entre as tags vira erro. Para conteúdo, prefira ´ReactNode´.
- ´PropsWithChildren<{ titulo: string }>´ acrescenta a um tipo um ´children´ opcional, do tipo ´ReactNode´.

Uma prop que não é ´children´ também pode ser ´ReactNode´, como um ´icone´ ou uma ´legenda´.

### Props de função

Um componente que avisa o pai recebe uma função, e o tipo dela diz o que ela recebe e o que devolve:

´´´tsx
interface ComentarioProps {
  comentario: Comentario;
  aoResponder: (texto: string) => void;
}
´´´

- No uso, a arrow escrita ali mesmo ganha o tipo do parâmetro sem anotação: em ´aoResponder={(texto) => enviar(texto.trim())}´, ´texto´ é ´string´.
- Uma função com menos parâmetros também serve (´aoResponder={() => setAberto(false)}´), e uma que devolve alguma coisa também: o ´void´ diz que o componente não usa o retorno.
- Uma função com o parâmetro de outro tipo não serve. Com ´function destacar(c: Comentario)´ no pai, ´aoResponder={destacar}´ dá ´Type '(c: Comentario) => void' is not assignable to type '(texto: string) => void'.´.
- ´Function´ aceita qualquer função e deixa chamá-la com qualquer argumento, com retorno ´any´. E ela não entra num ´onClick´: ´Type 'Function' is not assignable to type 'MouseEventHandler<HTMLButtonElement>'.´.

### Os usos que não podem compilar

O tipo das props pode errar para os dois lados: apertado, ele recusa um uso certo; frouxo, aceita um errado. O primeiro aparece sozinho, como erro. Para provar o segundo, o TypeScript tem o comentário ´// @ts-expect-error´: ele espera um erro de tipo na linha de baixo, e, se ela compila, o próprio comentário vira erro, ´Unused '@ts-expect-error' directive.´ (TS2578).

As telas deste módulo têm um ´usos.tsx´ somente leitura, que não entra na página: o tsc confere todos os arquivos, e esse usa os seus componentes do jeito certo e do errado. Cada uso errado fica embaixo de um ´@ts-expect-error´, com o motivo. Um TS2578 no ´usos.tsx´ quer dizer que o seu tipo aceitou o uso daquela linha.

Os parentes ´// @ts-ignore´ (uma linha) e ´// @ts-nocheck´ (o arquivo inteiro) calam o tsc. Eles não deixam nenhum tipo mais certo: o ´usos.tsx´ continua acusando, e o código roda do mesmo jeito, com o erro dentro.
`,
      exercises: [
        { id: 'ts-03-l1-x1', type: 'exemplo', nivel: 1, stack: 'react',
          refs: [R.usandoTs('TypeScript with React Components'), R.objetos('Optional Properties')],
          prompt: c`Dois componentes tipados. Leia as interfaces: a ´Etiqueta´ tem uma prop opcional com valor padrão, e o ´Cartao´ recebe o conteúdo em ´children´ e uma função em ´aoFechar´. Feche os cartões, e veja como o ´App´ passa cada prop.`,
          tela: [
            { nome: 'App.tsx', codigo: c`import { useState } from 'react';
import Cartao from './Cartao';
import Etiqueta from './Etiqueta';

export default function App() {
  const [abertos, setAbertos] = useState(['hoje', 'semana']);

  function fechar(id: string) {
    setAbertos(abertos.filter((a) => a !== id));
  }

  return (
    <main>
      {abertos.includes('hoje') && (
        <Cartao titulo="Hoje" aoFechar={() => fechar('hoje')}>
          <p>
            Pagar a conta de luz <Etiqueta texto="vence hoje" cor="laranja" />
          </p>
          <p>
            Comprar pão <Etiqueta texto="rápida" />
          </p>
        </Cartao>
      )}
      {abertos.includes('semana') && (
        <Cartao titulo="Esta semana" aoFechar={() => fechar('semana')}>
          Nada marcado.
        </Cartao>
      )}
      {abertos.length === 0 && (
        <button type="button" onClick={() => setAbertos(['hoje', 'semana'])}>
          Mostrar os cartões
        </button>
      )}
    </main>
  );
}
` },
            { nome: 'Cartao.tsx', codigo: c`import type { ReactNode } from 'react';

interface CartaoProps {
  titulo: string;
  // o conteúdo entre as tags: texto, elementos, ou os dois
  children: ReactNode;
  // o Cartao só avisa; quem fecha é o App
  aoFechar: () => void;
}

export default function Cartao({ titulo, children, aoFechar }: CartaoProps) {
  return (
    <article className="cartao">
      <header>
        <h2>{titulo}</h2>
        <button type="button" aria-label={'Fechar ' + titulo} onClick={aoFechar}>
          ×
        </button>
      </header>
      {children}
    </article>
  );
}
` },
            { nome: 'Etiqueta.tsx', codigo: c`interface EtiquetaProps {
  texto: string;
  cor?: 'cinza' | 'laranja';
}

// cor é opcional: quando não vem, vale 'cinza'
export default function Etiqueta({ texto, cor = 'cinza' }: EtiquetaProps) {
  return <span className={'etiqueta ' + cor}>{texto}</span>;
}
` },
            { nome: 'index.css', codigo: X1_CSS },
            { nome: 'main.tsx', codigo: MAIN },
            { nome: 'index.html', codigo: INDEX_HTML },
          ],
          explain: c`O ´Cartao´ declara ´children: ReactNode´, e por isso aceita os dois usos do ´App´: dois parágrafos com etiquetas, e só um texto. O ´aoFechar´ é ´() => void´, e o ´App´ passa uma arrow que chama ´fechar´ com o id do cartão: o ´Cartao´ não sabe nada da lista, só avisa. Na ´Etiqueta´, ´cor´ tem ´?´ na interface e ´= 'cinza'´ na desestruturação: "rápida" sai cinza sem dizer a cor, e dentro do componente ´cor´ é ´'cinza' | 'laranja'´, sem ´undefined´. No editor, um ´<Etiqueta texto="x" cor="azul" />´ ou um ´<Cartao titulo="Hoje" />´ sem ´aoFechar´ e sem conteúdo ficaria sublinhado.` },

        { id: 'ts-03-l1-q1', type: 'quiz', nivel: 1, lang: 'tsx',
          refs: [R.objetos('Optional Properties'), R.tipos('Literal Types')],
          q: 'Com esta interface, qual uso da `Etiqueta` o tsc aceita?',
          code: c`interface EtiquetaProps {
  texto: string;
  cor?: 'cinza' | 'laranja';
}

export default function Etiqueta({ texto, cor = 'cinza' }: EtiquetaProps) {
  return <span className={'etiqueta ' + cor}>{texto}</span>;
}`,
          options: [
            '`<Etiqueta cor="laranja" />`',
            '`<Etiqueta texto="Urgente" cor="vermelha" />`',
            '`<Etiqueta texto="Urgente" />`',
            '`<Etiqueta texto={1} cor="cinza" />`',
          ],
          answer: 2,
          explain: c`´texto´ é obrigatório, e ´cor´ é opcional (o ´?´): sem ela, vale o ´'cinza'´ da desestruturação. O primeiro uso esquece o ´texto´ (´Property 'texto' is missing…´); o segundo passa uma cor fora da union ´'cinza' | 'laranja'´; o quarto passa um número onde a interface pede ´string´ (´Type 'number' is not assignable to type 'string'.´).` },

        { id: 'ts-03-l1-q2', type: 'quiz', nivel: 2, lang: 'tsx',
          refs: [R.usandoTs('Children')],
          q: 'O que o tsc diz do uso da `Secao` no `App`?',
          code: c`interface SecaoProps {
  titulo: string;
}

function Secao({ titulo }: SecaoProps) {
  return (
    <section>
      <h2>{titulo}</h2>
    </section>
  );
}

export default function App() {
  return (
    <Secao titulo="Hoje">
      <p>Nada por aqui.</p>
    </Secao>
  );
}`,
          options: [
            'Nada: o React entrega o `<p>` à `Secao` sozinho, e ele aparece depois do `<h2>`',
            'Um erro: a `Secao` não declara `children`, e o conteúdo entre as tags não cabe nas props',
            'Nada, mas o `<p>` some da tela: a `Secao` recebe o conteúdo e não o mostra em lugar nenhum',
            'Um erro: com conteúdo entre as tags, o tsc deixa de ver o `titulo` e acusa que ele falta',
          ],
          answer: 1,
          explain: c`O conteúdo entre as tags é a prop ´children´, e a ´SecaoProps´ não a declara: ´Type '{ titulo: string; children: Element; }' is not assignable to type 'IntrinsicAttributes & SecaoProps'. Property 'children' does not exist on type 'IntrinsicAttributes & SecaoProps'.´. Sem TypeScript, a terceira opção é o que aconteceria: a função receberia o ´<p>´ e não o mostraria. Para aceitar, acrescente ´children: ReactNode´ à interface e ponha ´{children}´ no JSX.` },

        { id: 'ts-03-l1-g1', type: 'lacuna', nivel: 2, lang: 'tsx',
          refs: [R.usandoTs('Children'), R.funcoes('Function Type Expressions'), R.objetos('Optional Properties')],
          prompt: 'Complete o aviso de prazo: título obrigatório, `urgente` opcional (falso quando não vem), conteúdo entre as tags e uma função que recebe quantos dias adiar.',
          contexto: c`O ´Exemplo´ do fim usa o ´Aviso´ sem ´urgente´ e com um parágrafo entre as tags; a função recebe um número. O código preenchido compila sem erro.`,
          dicas: [
            'A primeira lacuna é o tipo de "tudo o que o React sabe mostrar", que vem do `react` num `import type`.',
            'Uma prop que pode faltar leva um sinal logo depois do nome, na interface; o valor de quando ela falta vai na desestruturação, depois de um `=`.',
            'O botão chama `aoAdiar(1)`: o parâmetro da função é um número. E a desestruturação é anotada com o nome da interface.',
          ],
          code: c`import type { {{0}} } from 'react';

interface AvisoProps {
  titulo: string;
  urgente{{1}}: boolean;
  children: ReactNode;
  aoAdiar: (dias: {{2}}) => void;
}

export default function Aviso({ titulo, urgente {{3}}, children, aoAdiar }: {{4}}) {
  return (
    <section className={urgente ? 'aviso urgente' : 'aviso'}>
      <h2>{titulo}</h2>
      {children}
      <button type="button" onClick={() => aoAdiar(1)}>
        Adiar 1 dia
      </button>
    </section>
  );
}

export function Exemplo() {
  return (
    <Aviso titulo="Conta de luz" aoAdiar={(dias) => console.log(dias)}>
      <p>Vence amanhã.</p>
    </Aviso>
  );
}`,
          answers: [['ReactNode'], ['?'], ['number'], ['= false'], ['AvisoProps']],
          explain: c`´ReactNode´ vem num ´import type´, porque é só um tipo. O ´?´ deixa ´urgente´ opcional, e o ´= false´ dá o valor de quando ela não vem: dentro do ´Aviso´, ela é ´boolean´. ´aoAdiar´ recebe ´dias: number´, e por isso o ´(dias) => …´ do ´Exemplo´ dispensa anotação. A desestruturação inteira é anotada com ´AvisoProps´. Sem o ´?´, o ´Exemplo´ daria ´Property 'urgente' is missing…´.` },

        { id: 'ts-03-l1-t1', type: 'tela', nivel: 2, stack: 'react', tipos: true,
          refs: [R.usandoTs('TypeScript with React Components'), R.objetos('Optional Properties'), R.ts39('// @ts-expect-error Comments')],
          prompt: c`O app mostra as tarefas do ´dados.ts´ com dois componentes, ´ItemDeTarefa´ e ´Resumo´, ainda sem tipo nas props: o "Tipos (tsc)" acusa cada uma. Tipe os dois:

- ´ItemDeTarefa´ recebe ´tarefa´, uma ´Tarefa´ do ´tipos.ts´, e ´destaque´, um ´boolean´ opcional que vale ´false´ quando não vem;
- ´Resumo´ recebe ´pendentes´ e ´total´, dois números, e ´titulo´, um texto opcional que vale ´'Hoje'´ quando não vem.

Com os tipos no lugar, o tsc aponta no ´App.tsx´ um erro que a página já mostra: a tarefa em andamento devia estar em destaque. Conserte o ´App´ pelo que o tsc disser.

O ´usos.tsx´, somente leitura, usa os dois componentes: os usos embaixo de um ´@ts-expect-error´ estão errados, e precisam dar erro de tipo.`,
          contexto: c`| O que | Esperado |
|---|---|
| a lista | as 4 tarefas do ´dados.ts´, cada uma num ´<li>´ |
| o destaque | só em Marcar o dentista, a de status ´fazendo´ (a classe ´destaque´ no ´<li>´) |
| o resumo | "Hoje: 3 de 4 por fazer", com o título padrão |
| o "Tipos (tsc)" | sem erro, também no ´usos.tsx´ |

Os testes leem a lista, a classe ´destaque´ e o texto do resumo, e conferem que o console ficou sem aviso. Um TS2578 no ´usos.tsx´ quer dizer que um uso errado compilou: leia o motivo no comentário daquela linha.`,
          dicas: [
            'Comece pelo tipo das props: uma `interface` com um campo para cada prop, e a desestruturação do parâmetro anotada com ela. O tipo `Tarefa` vem do `tipos.ts` num `import type`.',
            'Uma prop que pode faltar leva `?` na interface, e o valor de quando ela falta vai na desestruturação, depois de um `=`. Sem o `?`, o `usos.tsx` acusa os usos que não passam a prop.',
            'Com as duas interfaces prontas, rode os testes: o tsc aponta no `App.tsx` a prop que o `ItemDeTarefa` não tem. Troque-a pelo nome que a interface declara.',
          ],
          arquivos: projeto(
            { nome: 'ItemDeTarefa.tsx', starter: L1T1_ITEM_INICIO, solucao: L1T1_ITEM_FIM },
            { nome: 'Resumo.tsx', starter: L1T1_RESUMO_INICIO, solucao: L1T1_RESUMO_FIM },
            { nome: 'App.tsx', starter: L1T1_APP('destacada'), solucao: L1T1_APP('destaque') },
            pronto('usos.tsx', L1T1_USOS),
            pronto('tipos.ts', TIPOS),
            pronto('dados.ts', DADOS),
          ),
          tests: c`${APOIO}
const itens = () => $$('#root .tarefas li');
const tituloDe = (li) => texto(li.querySelector('span'));
const itemDe = (t) => itens().find((li) => tituloDe(li) === t) ?? null;

test('as quatro tarefas aparecem', () => {
  ok($('#root').childElementCount, vazia());
  ok(itens().length === 4, 'a lista precisa das 4 tarefas do dados.ts, cada uma num <li> (achei ' + itens().length + ')');
});

test('a tarefa em andamento fica em destaque, e só ela', () => {
  const li = itemDe('Marcar o dentista');
  ok(li, 'não achei a tarefa Marcar o dentista na lista');
  ok(li.classList.contains('destaque'), 'Marcar o dentista está com status fazendo e não ficou em destaque (a classe destaque no <li>): o App passa ao ItemDeTarefa uma prop com um nome que ele não lê. Com as props tipadas, o tsc aponta a linha do App.tsx e diz que prop é essa');
  const outras = itens().filter((x) => x !== li && x.classList.contains('destaque')).map(tituloDe);
  ok(!outras.length, 'só a tarefa com status fazendo fica em destaque, e ' + outras.join(', ') + (outras.length > 1 ? ' também ficaram' : ' também ficou') + ': sem a prop, o destaque vale false');
});

test('o resumo, com o título padrão', () => {
  const r = $('#root .resumo');
  ok(r, 'não achei o resumo (o <p className="resumo"> do Resumo)');
  const t = texto(r);
  ok(t.startsWith('Hoje:'), 'o resumo diz "' + t + '": o App não passa o titulo, e o Resumo precisa usar Hoje quando ele não vem, com um valor padrão na desestruturação');
  ok(t === 'Hoje: 3 de 4 por fazer', 'o resumo diz "' + t + '", e o esperado é "Hoje: 3 de 4 por fazer"');
});

test('sem aviso do React no console', () => {
  const aviso = avisoGeral();
  ok(!aviso, aviso);
});`,
          explain: c`As duas interfaces dizem o que cada componente recebe: ´tarefa: Tarefa´ e ´destaque?: boolean´ com ´destaque = false´; ´pendentes´ e ´total´ como ´number´, e ´titulo?: string´ com ´titulo = 'Hoje'´. Com elas, o tsc acusa o ´destacada={…}´ do ´App´: ´Property 'destacada' does not exist on type 'IntrinsicAttributes & ItemDeTarefaProps'.´. Sem tipo, a prop chegava num nome que ninguém lia, e o destaque sumia sem erro nenhum. Um ´type´ no lugar da ´interface´, o tipo escrito direto no parâmetro e um ´titulo ?? 'Hoje'´ no JSX também passam. Já ´any´ nas props, ou um ´@ts-nocheck´ no arquivo, faz o ´usos.tsx´ acusar: os usos errados passam a compilar.` },

        { id: 'ts-03-l1-t2', type: 'tela', nivel: 3, stack: 'react', tipos: true,
          refs: [R.usandoTs('Children'), R.funcoes('Function Type Expressions'), R.props()],
          prompt: c`A tela separa as tarefas em dois painéis, Por fazer e Feitas. O Concluir funciona, mas o Remover não tira nada, e o painel Feitas devia mostrar um rodapé com a contagem. Nada disso aparece como erro, porque o ´Painel´ e o ´ItemDeTarefa´ não têm tipo nas props. Tipe os dois:

- ´Painel´ recebe ´titulo´ (texto), o conteúdo entre as tags e ´rodape´, opcional, que pode ser qualquer coisa que o React mostra. O rodapé aparece num ´<footer>´ depois do conteúdo, e só quando vem;
- ´ItemDeTarefa´ recebe ´tarefa´ e duas funções, ´aoConcluir´ e ´aoRemover´, que recebem o id da tarefa e não devolvem nada que o item use.

Com os tipos, o tsc aponta no ´App.tsx´ o motivo do Remover não remover: conserte o ´App´, e não o ´ItemDeTarefa´, que deve continuar entregando o id. O ´usos.tsx´ confere os dois componentes, como na tela anterior.`,
          contexto: c`| Ação | Por fazer | Feitas (rodapé) |
|---|---|---|
| começo | Pagar a conta de luz, Marcar o dentista, Responder o e-mail da Ana | Comprar pão (1 de 4) |
| Concluir em Pagar a conta de luz | Marcar o dentista, Responder o e-mail da Ana | Pagar a conta de luz, Comprar pão (2 de 4) |
| Remover em Marcar o dentista | Responder o e-mail da Ana | as mesmas |
| Remover em Responder o e-mail da Ana | vazio | as mesmas |

Cada painel é uma ´<section>´ com o título num ´<h2>´. Os testes clicam com o ´userEvent´, leem os painéis e o ´<footer>´, e conferem que o console ficou sem aviso. O "Tipos (tsc)" precisa ficar sem erro, também no ´usos.tsx´.`,
          dicas: [
            'O conteúdo entre as tags chega na prop `children`. O tipo que aceita texto, número, elemento e lista deles é o `ReactNode`, que vem do `react` num `import type`; o `rodape` pode usar o mesmo.',
            'O tipo de uma prop de função escreve os parâmetros e o retorno, como uma arrow: o nome do parâmetro, o tipo dele, e `void` depois da seta. Mostre o `<footer>` dentro de uma condição sobre o `rodape`.',
            'Com o `ItemDeTarefa` tipado, o tsc diz que a função de remover do `App` recebe uma `Tarefa`, e a prop pede um `number`. Mude o parâmetro dela para o id, e compare `t.id` com ele no `filter`.',
          ],
          arquivos: projeto(
            { nome: 'Painel.tsx', starter: L1T2_PAINEL_INICIO, solucao: L1T2_PAINEL_FIM },
            { nome: 'ItemDeTarefa.tsx', starter: L1T2_ITEM_INICIO, solucao: L1T2_ITEM_FIM },
            { nome: 'App.tsx',
              starter: L1T2_APP("import type { Tarefa } from './tipos';\n", `  function remover(tarefa: Tarefa) {
    setTarefas(tarefas.filter((t) => t.id !== tarefa.id));
  }`),
              solucao: L1T2_APP('', `  function remover(id: number) {
    setTarefas(tarefas.filter((t) => t.id !== id));
  }`) },
            pronto('usos.tsx', L1T2_USOS),
            pronto('tipos.ts', TIPOS),
            pronto('dados.ts', DADOS),
          ),
          tests: c`${APOIO}
const secao = (nome) => $$('#root section').find((s) => texto(s.querySelector('h2')) === nome) ?? null;
const titulosEm = (nome) => (secao(nome) ? [...secao(nome).querySelectorAll('li')].map((li) => texto(li.querySelector('span'))) : []);
const todas = () => [...titulosEm('Por fazer'), ...titulosEm('Feitas')];
const itemDe = (t) => $$('#root li').find((li) => texto(li.querySelector('span')) === t) ?? null;
const botaoEm = (t, nome) => (itemDe(t) ? within(itemDe(t)).queryByRole('button', { name: nome }) : null);
const rodapeDe = (nome) => (secao(nome) ? secao(nome).querySelector('footer') : null);
const POSICAO = 'o remover recebe o id da tarefa, e ele foi usado como posição no array (num toSpliced, num splice ou no índice de um filter). O id não é a posição: tire a tarefa cujo id é o recebido, com um filter sobre o t.id';

async function remover(t) {
  const b = botaoEm(t, 'Remover');
  ok(b, 'não achei o botão Remover de ' + t);
  const antes = todas();
  await userEvent.click(b);
  const depois = todas();
  const sumiram = antes.filter((x) => !depois.includes(x));
  ok(sumiram.length, 'o Remover de ' + t + ' não tirou nada da lista. O ItemDeTarefa chama aoRemover com o id da tarefa, e a função de remover do App precisa tirar a tarefa cujo t.id é esse id (com um filter). Se ela espera outra coisa, como a tarefa inteira, o tsc mostra a diferença na linha do App, com as props do ItemDeTarefa tipadas; e o id também não é a posição no array');
  ok(sumiram.join() === t, 'o Remover de ' + t + ' tirou ' + sumiram.join(', ') + ': ' + POSICAO);
}

test('os dois painéis, cada um com o título e as tarefas', () => {
  ok($('#root').childElementCount, vazia());
  ok(secao('Por fazer'), 'não achei o painel Por fazer: cada Painel é uma <section> com o título num <h2>');
  ok(secao('Feitas'), 'não achei o painel Feitas: cada Painel é uma <section> com o título num <h2>');
  ok(titulosEm('Por fazer').length === 3, 'o painel Por fazer precisa mostrar, entre as tags, as 3 tarefas que não estão feitas (achei ' + titulosEm('Por fazer').length + ')');
  ok(titulosEm('Feitas').join() === 'Comprar pão', 'o painel Feitas precisa mostrar só Comprar pão, a única feita');
});

test('o rodapé aparece só no painel que o recebe', () => {
  ok(secao('Feitas') && secao('Por fazer'), 'não achei os dois painéis');
  const r = rodapeDe('Feitas');
  ok(r, 'o painel Feitas recebe a prop rodape, e ela não apareceu: o Painel mostra o rodape num <footer>, depois do conteúdo');
  ok(texto(r) === '1 de 4', 'o rodapé do painel Feitas diz "' + texto(r) + '", e o esperado é "1 de 4"');
  ok(!rodapeDe('Por fazer'), 'o painel Por fazer não recebe rodape e mostrou um <footer> mesmo assim: o <footer> só aparece quando o rodape vier');
});

test('o Concluir passa a tarefa para as feitas', async () => {
  const b = botaoEm('Pagar a conta de luz', 'Concluir');
  ok(b, 'não achei o botão Concluir de Pagar a conta de luz');
  await userEvent.click(b);
  ok(titulosEm('Feitas').includes('Pagar a conta de luz'), 'o Concluir de Pagar a conta de luz não a levou para o painel Feitas');
  ok(texto(rodapeDe('Feitas')) === '2 de 4', 'depois do Concluir, o rodapé do painel Feitas precisa dizer "2 de 4" (diz "' + texto(rodapeDe('Feitas')) + '")');
});

test('o Remover tira a tarefa clicada, pelo id', async () => {
  await remover('Marcar o dentista');
  await remover('Responder o e-mail da Ana');
  ok(titulosEm('Por fazer').length === 0, 'depois dos dois Remover, o painel Por fazer precisa ficar sem tarefas');
});

test('sem aviso do React no console', () => {
  const aviso = avisoGeral();
  ok(!aviso, aviso);
});`,
          explain: c`O ´Painel´ declara ´children: ReactNode´ e ´rodape?: ReactNode´, e mostra o ´<footer>´ só quando o rodapé vem (´{rodape && <footer>{rodape}</footer>}´). O ´ItemDeTarefa´ declara ´aoConcluir´ e ´aoRemover´ como ´(id: number) => void´. Com isso, o tsc acusa o ´aoRemover={remover}´ do ´App´: ´Type '(tarefa: Tarefa) => void' is not assignable to type '(id: number) => void'.´. Sem tipo, a função recebia o id num parâmetro chamado ´tarefa´, lia ´tarefa.id´ de um número, ´undefined´, e o ´filter´ não tirava nada. A correção é o ´remover´ receber ´id: number´. ´PropsWithChildren<{ titulo: string; rodape?: ReactNode }>´ também passa, assim como ´rodape !== undefined´ na condição. Já ´Function´ nas props, ou ´children: ReactElement´, faz o ´usos.tsx´ acusar.` },
      ],
    },
    // ─────────────────────────────── Lição 2 ───────────────────────────────
    {
      id: 'ts-03-l2', title: 'Estado e eventos com tipo', minutes: 45,
      refs: [R.usandoTs('useState'), R.usandoTs('DOM Events'), R.inferencia('Contextual Typing'), R.tipos('Non-null Assertion Operator (Postfix !)'), R.select()],
      theory: c`
### O ´useState´ quase sempre descobre o tipo

O tipo do estado sai do valor inicial, e o ´set´ só aceita esse tipo:

´´´tsx
const [texto, setTexto] = useState('');          // string
const [aberto, setAberto] = useState(false);     // boolean
const [notas, setNotas] = useState(NOTAS);       // Nota[], se NOTAS é um Nota[]
´´´

Passe o tipo entre ´<>´ quando o valor inicial não diz tudo. Há três casos comuns.

**Um array vazio.** Sem nenhum item, o tsc não tem de onde tirar o tipo dos itens, e o array vira ´never[]´, uma lista em que nada cabe:

´´´tsx
const [notas, setNotas] = useState([]);
setNotas([...notas, nova]); // Type 'Nota' is not assignable to type 'never'.
´´´

Com ´useState<Nota[]>([])´, ´notas´ é ´Nota[]´.

**Um valor que começa vazio.** ´useState(null)´ cria um estado que só aceita ´null´: ´setAbertaId(3)´ dá ´Argument of type '3' is not assignable to parameter of type 'SetStateAction<null>'.´. Diga os dois tipos: ´useState<number | null>(null)´. Sem valor nenhum, ´useState<Nota>()´ é ´Nota | undefined´.

**Uma union de textos.** ´useState('recentes')´ deixa o estado ´string´, e ´setOrdem('recentse')´ compila. Com ´type Ordem = 'recentes' | 'antigas'´ e ´useState<Ordem>('recentes')´, o erro de digitação vira erro de tipo.

### Um texto solto num objeto vira ´string´

´´´tsx
const novas = notas.map((n) => (n.id === id ? { ...n, cor: 'amarela' } : n));
setNotas(novas); // erro: no objeto novo, cor é string, e a Nota pede uma Cor
´´´

Numa constante sem tipo, o ´'amarela'´ do objeto novo vira ´string´. Escrito direto no ´set´, como em ´setNotas(notas.map(…))´, o tipo que o ´set´ pede chega até o objeto, e o texto continua ´'amarela'´. Numa constante separada, anote: ´const novas: Nota[] = …´.

### O ´!´ não confere nada

O ´!´ depois de um valor diz ao tsc que ele não é ´null´ nem ´undefined´, e o erro some. O código continua o mesmo: se o valor faltar quando a linha rodar, a página quebra.

´´´tsx
const aberta = notas.find((n) => n.id === abertaId); // Nota | undefined
return <h2>{aberta!.texto}</h2>;
// sem nenhuma aberta: TypeError: Cannot read properties of undefined (reading 'texto')
´´´

O ´!´ do ´main.tsx´ é uma promessa que o ´index.html´ cumpre. Num valor que pode mesmo faltar, confira antes: ´{aberta ? <h2>{aberta.texto}</h2> : <p>Nenhuma nota aberta.</p>}´, ou ´aberta?.texto´.

### Eventos: no JSX, o tipo vem de graça

Num handler escrito no próprio JSX, o tsc sabe qual é o evento, e o parâmetro dispensa anotação:

´´´tsx
<textarea value={texto} onChange={(e) => setTexto(e.target.value)} />
´´´

Aqui ´e´ é um ´ChangeEvent´ do ´<textarea>´ (passe o mouse sobre ele no editor), e ´e.target.value´ é ´string´. Numa função separada, nada diz ao tsc de onde ela vai ser chamada, e o parâmetro precisa de tipo: sem ele, ´Parameter 'e' implicitly has an 'any' type.´ (TS7006). Os tipos dos eventos do React vêm do ´react´, num ´import type´:

´´´tsx
import type { ChangeEvent, MouseEvent, SubmitEvent } from 'react';

function mudarTexto(e: ChangeEvent<HTMLTextAreaElement>) {
  setTexto(e.target.value);
}

function enviar(e: SubmitEvent<HTMLFormElement>) {
  e.preventDefault();
  // …
}

function curtir(e: MouseEvent<HTMLButtonElement>) {
  console.log(e.currentTarget.value);
}
´´´

| Evento | Tipo do parâmetro |
|---|---|
| ´onChange´ de ´<input>´, ´<select>´ e ´<textarea>´ | ´ChangeEvent<HTMLInputElement>´, ´ChangeEvent<HTMLSelectElement>´ e ´ChangeEvent<HTMLTextAreaElement>´ |
| ´onSubmit´ de ´<form>´ | ´SubmitEvent<HTMLFormElement>´ |
| ´onClick´ | ´MouseEvent<HTMLButtonElement>´ (ou o elemento do clique) |
| ´onKeyDown´ | ´KeyboardEvent<HTMLInputElement>´ (ou o elemento da tecla) |

- O tipo entre ´<>´ é o elemento em que o handler está: ele é o tipo de ´e.currentTarget´ e, no ´ChangeEvent´, também o de ´e.target´. Num ´MouseEvent´, ´e.target´ é onde o clique começou, que pode ser um filho, e o tipo dele é só ´EventTarget´: ´e.target.value´ dá ´Property 'value' does not exist on type 'EventTarget'.´. Use ´e.currentTarget´.
- ´MouseEvent´, ´KeyboardEvent´ e ´SubmitEvent´ também são nomes do DOM, que existem sem import. Sem o ´import type´ do ´react´, ´MouseEvent<HTMLButtonElement>´ é o do DOM, que não recebe tipo: ´Type 'MouseEvent' is not generic.´ (TS2315). ´React.MouseEvent<HTMLButtonElement>´, com o ´React.´ na frente, também é o do React.
- No ´@types/react´ 19.3 das telas, o ´onSubmit´ recebe um ´SubmitEvent´. Muito código e tutorial usa ´FormEvent<HTMLFormElement>´: ele ainda compila, mas está marcado como obsoleto, e o editor risca o nome.

### O ´value´ de um ´<select>´ é ´string´

O TypeScript não lê as ´<option>´: para ele, o ´e.target.value´ de um ´<select>´ é um texto qualquer. E um texto qualquer pode mesmo chegar ali, de uma ´<option>´ que outro código acrescentou ou que alguém editou no DevTools. Num estado com union, o ´set´ recusa:

´´´tsx
const [ordem, setOrdem] = useState<Ordem>('recentes');

function mudarOrdem(e: ChangeEvent<HTMLSelectElement>) {
  setOrdem(e.target.value);
  // Argument of type 'string' is not assignable to parameter of type 'SetStateAction<Ordem>'.
}
´´´

´setOrdem(e.target.value as Ordem)´ compila e não confere nada: um valor fora da lista entra no estado. O que resolve é conferir o valor contra a lista dos válidos, com o par ´as const´ e tipo derivado do módulo Tipos, interfaces e narrowing, e um type guard:

´´´tsx
const ORDENS = ['recentes', 'antigas'] as const;
type Ordem = (typeof ORDENS)[number];

function ehOrdem(v: string): v is Ordem {
  return ORDENS.some((o) => o === v);
}

function mudarOrdem(e: ChangeEvent<HTMLSelectElement>) {
  if (ehOrdem(e.target.value)) setOrdem(e.target.value);
}
´´´

- Dentro do ´if´, ´e.target.value´ é ´Ordem´. Um valor fora da lista não passa, e o estado fica como estava.
- Um ´find´ na lista também estreita: ele devolve um item dela, que já tem o tipo dos itens, ou ´undefined´ quando não acha.
- O ´ORDENS.includes(e.target.value)´ não compila, pela mesma pegadinha daquele módulo: o ´includes´ de uma lista de ´Ordem´ só aceita ´Ordem´.
`,
      exercises: [
        { id: 'ts-03-l2-x1', type: 'exemplo', nivel: 1, stack: 'react',
          refs: [R.usandoTs('DOM Events'), R.eventos()],
          prompt: c`Comentários de uma tarefa, com o estado e os eventos tipados. Escreva e envie alguns, curta, e aperte Esc no campo para limpá-lo. Repare em quais handlers têm o tipo do evento escrito e quais não têm.`,
          tela: [
            { nome: 'App.tsx', codigo: c`import { useState } from 'react';
import type { ChangeEvent, MouseEvent, SubmitEvent } from 'react';

interface Comentario {
  id: number;
  texto: string;
  curtidas: number;
}

let proximoId = 1;

export default function App() {
  // Começa vazia: sem o tipo, a lista seria never[]
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  // O '' já diz o tipo: string
  const [texto, setTexto] = useState('');

  // Fora do JSX, o parâmetro precisa do tipo do evento
  function mudarTexto(e: ChangeEvent<HTMLTextAreaElement>) {
    setTexto(e.target.value);
  }

  function enviar(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!texto.trim()) return;
    setComentarios([...comentarios, { id: proximoId++, texto: texto.trim(), curtidas: 0 }]);
    setTexto('');
  }

  // currentTarget é o botão do onClick; o value dele traz o id do comentário
  function curtir(e: MouseEvent<HTMLButtonElement>) {
    const id = Number(e.currentTarget.value);
    setComentarios(comentarios.map((c) => (c.id === id ? { ...c, curtidas: c.curtidas + 1 } : c)));
  }

  return (
    <main>
      <form onSubmit={enviar}>
        <label htmlFor="comentario">Comentário</label>
        <textarea
          id="comentario"
          rows={2}
          value={texto}
          onChange={mudarTexto}
          // No JSX, o tsc já sabe que e é um KeyboardEvent<HTMLTextAreaElement>
          onKeyDown={(e) => {
            if (e.key === 'Escape') setTexto('');
          }}
        />
        <button type="submit">Comentar</button>
      </form>
      <p className="dica">Esc limpa o campo.</p>
      <ul>
        {comentarios.map((c) => (
          <li key={c.id}>
            {c.texto}
            <button type="button" value={c.id} onClick={curtir}>
              ♥ {c.curtidas}
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
` },
            { nome: 'index.css', codigo: X2_CSS },
            { nome: 'main.tsx', codigo: MAIN },
            { nome: 'index.html', codigo: INDEX_HTML },
          ],
          explain: c`A lista começa vazia, e por isso leva o tipo: ´useState<Comentario[]>([])´. O texto começa com ´''´, que já diz ´string´. Os três handlers de fora do JSX anotam o evento com os tipos do ´react´: ´ChangeEvent´ no ´<textarea>´, ´SubmitEvent´ no ´<form>´ e ´MouseEvent´ no ´<button>´. No ´curtir´, ´e.currentTarget´ é o botão, e o ´value´ dele é o id, em texto. O ´onKeyDown´ escrito no JSX não anota nada: o tsc deduz o tipo do evento pelo lugar onde a função está.` },

        { id: 'ts-03-l2-q1', type: 'quiz', nivel: 1, lang: 'tsx',
          refs: [R.usandoTs('useState'), R.useState()],
          q: 'O que acontece com este `adicionar`?',
          code: c`const [notas, setNotas] = useState([]);

function adicionar(texto: string) {
  const nova: Nota = { id: Date.now(), texto };
  setNotas([...notas, nova]);
}`,
          options: [
            'Compila: o tsc descobre o tipo da lista no primeiro `setNotas`, que traz uma `Nota`',
            'Compila, e `notas` fica `any[]`: sem nenhum item no começo, a lista aceita qualquer coisa',
            'Roda e quebra: o `useState` não aceita um array vazio como valor inicial do estado',
            'Não compila: sem itens no começo, a lista é `never[]`, e uma `Nota` não cabe em `never`',
          ],
          answer: 3,
          explain: c`O tipo do estado sai do valor inicial, e um ´[]´ sem tipo vira ´never[]´: ´Type 'Nota' is not assignable to type 'never'.´. O tsc não olha para os ´set´ seguintes para descobrir o tipo. A correção é dizer o tipo dos itens no ´useState´: ´useState<Nota[]>([])´.` },

        { id: 'ts-03-l2-q2', type: 'quiz', nivel: 2, lang: 'tsx',
          refs: [R.usandoTs('DOM Events')],
          q: 'Este handler está num arquivo sem nenhum import de tipos, e o tsc acusa `Type \'MouseEvent\' is not generic.`. Por quê?',
          code: c`function marcar(e: MouseEvent<HTMLButtonElement>) {
  console.log(e.currentTarget.name);
}`,
          options: [
            'Sem import, `MouseEvent` é o evento do DOM, que não recebe tipo; o do React vem do `react`',
            'O `MouseEvent` nunca recebe tipo: escreva só `MouseEvent`, e o `currentTarget` vira o botão',
            'Um clique num botão usa `ClickEvent<HTMLButtonElement>`; o `MouseEvent` é do movimento',
            'Falta `type="button"` no botão: sem ele, o clique é um envio, e o tipo vira `SubmitEvent`',
          ],
          answer: 0,
          explain: c`´MouseEvent´ existe sem import: é o tipo do evento do DOM, que não recebe nada entre ´<>´. O do React, que recebe o elemento, vem de ´import type { MouseEvent } from 'react'´ (ou se escreve ´React.MouseEvent<HTMLButtonElement>´). Não existe ´ClickEvent´, e o ´type´ do botão não muda o tipo do evento do ´onClick´.` },

        { id: 'ts-03-l2-g1', type: 'lacuna', nivel: 2, lang: 'tsx',
          refs: [R.usandoTs('useState'), R.usandoTs('DOM Events')],
          prompt: 'Complete os marcadores: a lista começa vazia, o escolhido começa sem nenhum, e os dois handlers ficam fora do JSX.',
          contexto: c`Os marcadores são ´Marcador´es; o escolhido é um deles ou ´null´. O campo é um ´<input>´, e o ´enviar´ é o ´onSubmit´ do ´<form>´. O código preenchido compila sem erro.`,
          dicas: [
            'Um `useState` com um array vazio precisa do tipo dos itens entre `<` e `>`, com os colchetes de lista.',
            'O escolhido começa `null` e depois recebe um `Marcador`: os dois tipos entram no `useState`, separados pela barra da union.',
            'O tipo do evento recebe, entre `<` e `>`, o elemento em que o handler está: o do campo e o do formulário.',
          ],
          code: c`import { useState } from 'react';
import type { ChangeEvent, SubmitEvent } from 'react';

interface Marcador {
  id: number;
  nome: string;
}

let proximoId = 1;

export default function Marcadores() {
  const [nome, setNome] = useState('');
  const [marcadores, setMarcadores] = useState<{{0}}>([]);
  const [escolhido, setEscolhido] = useState<Marcador {{1}}>(null);

  function mudarNome(e: ChangeEvent<{{2}}>) {
    setNome(e.target.value);
  }

  function enviar(e: SubmitEvent<{{3}}>) {
    e.preventDefault();
    setMarcadores([...marcadores, { id: proximoId++, nome }]);
    setNome('');
  }

  return (
    <form onSubmit={enviar}>
      <input aria-label="Marcador" value={nome} onChange={mudarNome} />
      <button type="submit">Criar</button>
      <ul>
        {marcadores.map((m) => (
          <li key={m.id}>
            <button type="button" onClick={() => setEscolhido(m)}>
              {m.nome}
            </button>
          </li>
        ))}
      </ul>
      <p>{escolhido ? 'Escolhido: ' + escolhido.nome : 'Nenhum escolhido'}</p>
    </form>
  );
}`,
          answers: [['Marcador[]', 'Array<Marcador>'], ['| null'], ['HTMLInputElement'], ['HTMLFormElement']],
          explain: c`´useState<Marcador[]>([])´ evita o ´never[]´, e ´useState<Marcador | null>(null)´ aceita os dois estados do escolhido: por isso o JSX confere ´escolhido ?´ antes de ler o ´nome´. O ´ChangeEvent´ recebe o elemento do campo, ´HTMLInputElement´, e o ´SubmitEvent´, o do formulário, ´HTMLFormElement´. Os handlers escritos no JSX, como o ´onClick´ de cada marcador, não precisam de nada.` },

        { id: 'ts-03-l2-t1', type: 'tela', nivel: 2, stack: 'react', tipos: true,
          refs: [R.usandoTs('useState'), R.tipos('Non-null Assertion Operator (Postfix !)'), R.useState()],
          prompt: c`O ´App´ desta tela começa sem tarefas: as sugestões acrescentam, os filtros escolhem o que aparece, clicar no título de uma tarefa a escolhe, e o Limpar feitas tira as concluídas da lista. Os três estados foram criados sem tipo, e o tsc acusa o uso de cada um. Dê o tipo a eles:

- ´tarefas´ começa vazia e guarda ´Tarefa´s;
- ´filtro´ só aceita os valores do tipo ´Filtro´, do ´tipos.ts´;
- ´escolhidaId´ guarda o id da tarefa escolhida, ou ´null´ quando não há nenhuma.

Depois, no lugar do comentário do fim, mostre os ´Detalhes´ da tarefa escolhida (o Fechar dele volta a não ter nenhuma); sem nenhuma escolhida, ou com a escolhida fora da lista, um parágrafo com "Escolha uma tarefa para ver os detalhes.".

Os componentes prontos (´BarraDeFiltros´, ´Sugestoes´ e ´Detalhes´) já têm tipo, e não mudam. Nada de ´any´, nem de calar o tsc (´@ts-ignore´, ´@ts-expect-error´, ´!´).`,
          contexto: c`| Ação | Lista | Detalhes |
|---|---|---|
| começo | "Nenhuma tarefa aqui." | "Escolha uma tarefa para ver os detalhes." |
| + Beber água, + Alongar | Beber água, Alongar | o mesmo parágrafo |
| clique em Alongar | as duas | Alongar, Status: aberta |
| Concluir em Alongar | as duas | Alongar, Status: feita |
| Fechar | as duas | "Escolha uma tarefa para ver os detalhes." |
| Feitas, Abertas, Todas | Alongar; Beber água; as duas | o mesmo parágrafo |
| clique em Alongar, Limpar feitas | Beber água | "Escolha uma tarefa para ver os detalhes." |

Os testes clicam com o ´userEvent´, leem a lista, os ´Detalhes´ (a região com o rótulo Detalhes) e o parágrafo, e conferem que o console ficou sem aviso. Eles também leem o ´App.tsx´, sem os comentários: um ´useState([])´, ´useState(null)´ ou ´useState('todas')´ sem tipo, um ´string´ no tipo de um estado e um ´any´ não passam.`,
          dicas: [
            'Os três erros do tsc vêm do valor inicial: um array vazio vira `never[]`, um `null` só aceita `null`, e um texto vira `string`. O tipo de cada estado vai entre `<` e `>`, logo depois do `useState`.',
            'O `Filtro` vem do `tipos.ts`, no mesmo `import type` da `Tarefa`. O estado que guarda um id ou nada leva os dois tipos, separados por `|`.',
            'O `escolhida` do código é uma `Tarefa` ou `undefined` (é o que o `find` devolve; o Limpar feitas pode tirar da lista a tarefa do id escolhido). No lugar do comentário, use um ternário sobre ele: com uma tarefa, os `Detalhes`, com um `aoFechar` que volta o id a `null`; sem, o parágrafo.',
          ],
          arquivos: projeto(
            { nome: 'App.tsx', starter: L2T1_APP_INICIO, solucao: L2T1_APP_FIM },
            pronto('BarraDeFiltros.tsx', L2T1_FILTROS),
            pronto('Sugestoes.tsx', L2T1_SUGESTOES),
            pronto('Detalhes.tsx', L2T1_DETALHES),
            pronto('tipos.ts', L2T1_TIPOS),
          ),
          tests: c`${APOIO}
const titulos = () => $$('#root .tarefas li').map((li) => texto(li.querySelector('button')));
const linhaDe = (t) => $$('#root .tarefas li').find((li) => texto(li.querySelector('button')) === t) ?? null;
const botao = (n) => screen.queryByRole('button', { name: n });
const detalhes = () => screen.queryByRole('region', { name: 'Detalhes' });
const ESCOLHA = 'Escolha uma tarefa para ver os detalhes.';
const pagina = () => texto($('#root'));

test('começa sem tarefas e sem nenhuma escolhida', () => {
  ok($('#root').childElementCount, vazia());
  ok(pagina().includes('Nenhuma tarefa aqui.'), 'a lista começa vazia, e a página precisa dizer "Nenhuma tarefa aqui."');
  ok(!detalhes(), 'os Detalhes apareceram sem nenhuma tarefa escolhida: eles só aparecem quando há uma');
  ok(pagina().includes(ESCOLHA), 'sem nenhuma tarefa escolhida, a página precisa dizer "' + ESCOLHA + '" no lugar dos detalhes');
});

test('as sugestões entram na lista', async () => {
  for (const s of ['Beber água', 'Alongar']) {
    ok(botao('+ ' + s), 'não achei a sugestão + ' + s);
    await userEvent.click(botao('+ ' + s));
  }
  ok(titulos().join() === 'Beber água,Alongar', 'depois de duas sugestões, a lista mostra ' + (titulos().join(', ') || 'nada') + ', e o esperado é Beber água e Alongar');
});

test('escolher uma tarefa mostra os detalhes dela', async () => {
  const b = linhaDe('Alongar') && linhaDe('Alongar').querySelector('button');
  ok(b, 'não achei Alongar na lista');
  await userEvent.click(b);
  const d = detalhes();
  ok(d, 'escolhi Alongar, e os Detalhes não apareceram: com uma tarefa escolhida, mostre o componente Detalhes com ela');
  ok(texto(d.querySelector('h2')) === 'Alongar', 'os Detalhes mostram ' + texto(d.querySelector('h2')) + ', e a escolhida foi Alongar');
  ok(texto(d).includes('Status: aberta'), 'os Detalhes de Alongar precisam mostrar Status: aberta');
  ok(!pagina().includes(ESCOLHA), 'com uma tarefa escolhida, o "' + ESCOLHA + '" sai da página');
  await userEvent.click(within(linhaDe('Alongar')).getByRole('button', { name: 'Concluir' }));
  ok(texto(detalhes()).includes('Status: feita'), 'depois de concluir Alongar, os Detalhes precisam mostrar Status: feita');
});

test('o Fechar volta a não ter nenhuma escolhida', async () => {
  const d = detalhes();
  ok(d, 'não achei os Detalhes abertos');
  await userEvent.click(within(d).getByRole('button', { name: 'Fechar' }));
  ok(!detalhes(), 'depois do Fechar, os Detalhes continuam na página: o aoFechar volta o id escolhido a null');
  ok(pagina().includes(ESCOLHA), 'depois do Fechar, a página volta a dizer "' + ESCOLHA + '"');
});

test('os filtros escolhem o que aparece', async () => {
  const casos = [['Feitas', 'Alongar'], ['Abertas', 'Beber água'], ['Todas', 'Beber água,Alongar']];
  for (const [f, esperado] of casos) {
    ok(botao(f), 'não achei o filtro ' + f);
    await userEvent.click(botao(f));
    ok(titulos().join() === esperado, 'com o filtro ' + f + ', a lista mostra ' + (titulos().join(', ') || 'nada') + ', e o esperado é ' + esperado.replace(',', ' e '));
  }
});

test('o Limpar feitas tira também a escolhida', async () => {
  const b = linhaDe('Alongar') && linhaDe('Alongar').querySelector('button');
  ok(b, 'não achei Alongar na lista');
  await userEvent.click(b);
  ok(detalhes() && texto(detalhes().querySelector('h2')) === 'Alongar', 'escolhi Alongar, e os Detalhes não mostraram Alongar');
  ok(botao('Limpar feitas'), 'não achei o botão Limpar feitas');
  await userEvent.click(botao('Limpar feitas'));
  ok($('#root').childElementCount, vazia());
  ok(titulos().join() === 'Beber água', 'depois do Limpar feitas, a lista mostra ' + (titulos().join(', ') || 'nada') + ', e o esperado é só Beber água');
  ok(!detalhes(), 'o Limpar feitas tirou Alongar da lista, e os Detalhes continuam na página: o escolhida vem do find na lista, e sem a tarefa na lista ele é undefined. Mostre os Detalhes só quando o escolhida existir');
  ok(pagina().includes(ESCOLHA), 'com a escolhida fora da lista, a página precisa dizer "' + ESCOLHA + '"');
});

test('o estado tem tipo, sem nada calado', () => {
  const app = fonte('App.tsx');
  const calado = ' Se o "Tipos (tsc)" não acusa nada, alguma linha está calada (um @ts-ignore, um @ts-expect-error, um as ou um any): tire o que cala, e dê o tipo ao estado';
  ok(!/useState\(\s*\[\s*\]\s*\)/.test(app), 'o App ainda tem useState([]) sem tipo: um array vazio sem tipo vira never[], e nenhuma tarefa cabe nele. Diga o tipo dos itens entre < e >.' + calado);
  ok(!/useState\(\s*null\s*\)/.test(app), 'o App ainda tem useState(null) sem tipo: o estado só aceita null, e um id não cabe nele. Diga os dois tipos que ele aceita.' + calado);
  ok(!/useState\(\s*(['"])todas\1\s*\)/.test(app), "o App ainda tem useState('todas') sem tipo: o filtro fica string, e aceita qualquer texto (um 'feitass' passaria). Use o tipo Filtro do tipos.ts." + calado);
  // O estado do filtro: o useState que começa em 'todas', ou o do setter que vai para a BarraDeFiltros. Só as formas do
  // código contam: um outro useState<string> do App (o de um campo) e um "as string" no texto do JSX não são o filtro.
  const barra = /<BarraDeFiltros\b[\s\S]*?\/>/.exec(app)?.[0] ?? '';
  const daBarra = [...barra.matchAll(/\bset\w+/g)].map((m) => m[0]);
  const estados = [...app.matchAll(/(?:\[\s*\w+\s*,\s*(\w+)\s*\]\s*=\s*)?useState\s*(<[^>]*>)?\s*\(([^)]*)\)/g)];
  const filtroString = estados.some(([, setter, tipo = '', inicial]) =>
    (/^\s*(['"])todas\1/.test(inicial) || daBarra.includes(setter)) && (/\bstring\b/.test(tipo) || /\bas\s+string\b/.test(inicial)));
  ok(!filtroString, "o estado do filtro tem string no tipo: como string, ele aceita qualquer texto (um 'feitass' passaria), e o tsc acusa a BarraDeFiltros, que só aceita um Filtro. Use o tipo Filtro do tipos.ts no useState, e não um as Filtro ou um @ts-expect-error na BarraDeFiltros." + calado);
  ok(!/\bany\b/.test(app), 'o App usa any, que desliga a conferência: troque pelo tipo de verdade (Tarefa, Filtro, number)');
});

test('sem aviso do React no console', () => {
  const aviso = avisoGeral();
  ok(!aviso, aviso);
});`,
          explain: c`Os três estados levam o tipo entre ´<>´: ´useState<Tarefa[]>([])´, ´useState<Filtro>('todas')´ e ´useState<number | null>(null)´. O ´escolhida´ do ´find´ é ´Tarefa | undefined´, e o ternário confere antes de entregar a tarefa aos ´Detalhes´: ´{escolhida ? <Detalhes tarefa={escolhida} aoFechar={() => setEscolhidaId(null)} /> : <p>…</p>}´. Um ´escolhida && …´ com o parágrafo à parte também passa, assim como ´useState<Tarefa['id'] | null>(null)´. Um ´<Detalhes tarefa={escolhida!} />´ compila e quebra a página logo na primeira renderização, porque ainda não há nenhuma escolhida; conferindo só o id (´escolhidaId !== null´), ele quebra quando o Limpar feitas tira a escolhida da lista.` },

        { id: 'ts-03-l2-t2', type: 'tela', nivel: 3, stack: 'react', tipos: true,
          refs: [R.usandoTs('DOM Events'), R.select(), R.narrowing('Using type predicates')],
          prompt: c`O ´FormularioDeTarefa´ cria uma tarefa com título e status, e entrega os dados ao ´App´ por ´aoAdicionar´. Ele funciona, mas não tem tipo nenhum: o "Tipos (tsc)" acusa as props e os três handlers. Tipe o formulário:

- ´aoAdicionar´ recebe uma ´NovaTarefa´ (do ´tipos.ts´) e não devolve nada que o formulário use;
- o estado do status é um ´Status´, e não um texto qualquer;
- os handlers têm o tipo do evento de cada elemento. Eles podem continuar fora do JSX, com o evento anotado, ou ir para dentro dele.

Um ´<select>´ entrega o ´value´ da ´<option>´ escolhida, e uma ´<option>´ que não é de nenhum status pode aparecer nele (acrescentada por outro código, ou editada no DevTools). Um valor que não está em ´STATUS´ não muda o status: ele continua o último válido. O ´App.tsx´ e o ´tipos.ts´ estão prontos.`,
          contexto: c`| Ação | A tarefa que entra |
|---|---|
| Regar as plantas, status Fazendo, Adicionar | Regar as plantas, fazendo; o campo volta vazio |
| só espaços e Enter | nenhuma |
| Ler 10 páginas e Enter | Ler 10 páginas, com o status de antes |
| status Feita, depois uma ´<option>´ "arquivada" acrescentada pelo teste, Ligar para a Ana, Adicionar | Ligar para a Ana, feita |

Os testes digitam e escolhem com o ´userEvent´ e leem o ´data-status´ de cada ´<li>´ da lista. O "Tipos (tsc)" precisa ficar sem erro, também no ´usos.tsx´, e o console, sem aviso.`,
          dicas: [
            'As props ganham uma interface com o `aoAdicionar`, e o status vira `useState<Status>`. Os tipos dos eventos vêm do `react` num `import type`, cada um com o elemento entre `<` e `>`: o campo, o `<select>` e o `<form>`.',
            'Com o status como `Status`, o `set` recusa o `e.target.value`, que é `string`. Um `as Status` compila e deixa entrar qualquer texto: o teste da option "arquivada" pega. O valor precisa ser achado na lista `STATUS`, do `tipos.ts`.',
            'Um `find` em `STATUS` que compara cada item com o valor do `<select>` devolve um `Status` ou `undefined`. Guarde o resultado numa constante e chame o `set` só dentro de um `if` sobre ela.',
          ],
          arquivos: projeto(
            { nome: 'FormularioDeTarefa.tsx', starter: L2T2_FORM_INICIO, solucao: L2T2_FORM_FIM },
            pronto('App.tsx', L2T2_APP),
            pronto('usos.tsx', L2T2_USOS),
            pronto('tipos.ts', L2T2_TIPOS),
          ),
          tests: c`${APOIO}
const campo = () => screen.queryByLabelText('Título');
const select = () => screen.queryByLabelText('Status');
const adicionar = () => screen.queryByRole('button', { name: 'Adicionar' });
const itens = () => $$('#root .tarefas li');
const ultima = () => itens().at(-1) ?? null;
const tituloDe = (li) => texto(li.querySelector('span'));
const statusDe = (li) => li.dataset.status;

test('o formulário, com o título e o status', () => {
  ok($('#root').childElementCount, vazia());
  ok(campo(), 'não achei o campo Título (um <input> com o rótulo Título)');
  ok(select() && select().tagName === 'SELECT', 'não achei o <select> de Status');
  ok(adicionar(), 'não achei o botão Adicionar');
});

test('o título e o status escolhidos entram na lista', async () => {
  await userEvent.type(campo(), 'Regar as plantas');
  await userEvent.selectOptions(select(), 'fazendo');
  await userEvent.click(adicionar());
  const li = ultima();
  ok(li && tituloDe(li) === 'Regar as plantas', 'depois de Adicionar, a lista precisa terminar com Regar as plantas');
  ok(statusDe(li) === 'fazendo', 'Regar as plantas entrou com o status ' + (statusDe(li) ?? 'vazio') + ', e o escolhido foi fazendo');
  ok(campo().value === '', 'depois de adicionar, o campo Título precisa voltar vazio');
});

test('o Enter também envia, e um título vazio não entra', async () => {
  const n = itens().length;
  await userEvent.type(campo(), '   {enter}');
  ok(itens().length === n, 'um título só de espaços entrou na lista: ele não entra');
  await userEvent.clear(campo());
  await userEvent.type(campo(), 'Ler 10 páginas{enter}');
  ok(itens().length === n + 1 && tituloDe(ultima()) === 'Ler 10 páginas', 'o Enter no campo Título precisa adicionar a tarefa, como o botão');
  ok(statusDe(ultima()) === 'fazendo', 'Ler 10 páginas entrou com o status ' + (statusDe(ultima()) ?? 'vazio') + ': o status escolhido antes (fazendo) continua valendo');
});

test('um valor fora da lista não vira status', async () => {
  const s = select();
  const extra = new Option('Arquivada', 'arquivada');
  s.add(extra);
  try {
    await userEvent.selectOptions(s, 'feita');
    await userEvent.selectOptions(s, 'arquivada');
    await userEvent.type(campo(), 'Ligar para a Ana');
    await userEvent.click(adicionar());
  } finally {
    extra.remove();
  }
  const li = ultima();
  ok(li && tituloDe(li) === 'Ligar para a Ana', 'depois de Adicionar, a lista precisa terminar com Ligar para a Ana');
  const st = statusDe(li);
  ok(st !== 'arquivada', 'o <select> entregou "arquivada", que não está em STATUS, e a tarefa entrou com ele: o e.target.value de um <select> é string, e um as Status, um any (num e: any ou num ChangeEvent<any>) ou um @ts-ignore só calam o tsc. Procure o valor na lista STATUS, e troque o status só quando ele estiver lá');
  ok(st !== undefined, 'com "arquivada" escolhida, a tarefa entrou sem status: o find não achou nada e devolveu undefined, e um ! depois dele só cala o tsc. Troque o status só quando o find achar um valor');
  ok(st === 'feita', 'com "arquivada" escolhida depois de feita, a tarefa entrou como ' + st + ': um valor fora da lista não muda o status, que continua o último válido (feita)');
});

test('o status sai da lista, sem as', () => {
  ok(!/\bas\s+(?:Status\b|\(?\s*typeof\b)/.test(fonte('FormularioDeTarefa.tsx')), 'o FormularioDeTarefa usa um as para dizer que o valor é um Status: o as não confere nada, só cala o tsc. Deixe a conferência dar o tipo: o find em STATUS devolve um Status (ou undefined), e um type guard estreita o valor dentro do if');
});

test('sem aviso do React no console', () => {
  const aviso = avisoGeral();
  ok(!aviso, aviso);
});`,
          explain: c`A interface das props declara ´aoAdicionar: (nova: NovaTarefa) => void´, e o status vira ´useState<Status>('aberta')´. Os handlers recebem ´ChangeEvent<HTMLInputElement>´, ´ChangeEvent<HTMLSelectElement>´ e ´SubmitEvent<HTMLFormElement>´. No ´<select>´, ´STATUS.find((s) => s === e.target.value)´ devolve ´Status | undefined´, e o ´set´ só roda quando acha: o "arquivada" não muda nada, e o React volta o ´<select>´ ao status do estado. Um type guard (´function ehStatus(v: string): v is Status´, com ´STATUS.some´) também passa, assim como os handlers escritos dentro do JSX e ´FormEvent´ no lugar do ´SubmitEvent´. Já ´e.target.value as Status´ compila e deixa o "arquivada" entrar na tarefa.` },
      ],
    },
    // ─────────────────────────────── Lição 3 ───────────────────────────────
    {
      id: 'ts-03-l3', title: 'Props nativas e variantes', minutes: 45,
      refs: [R.comuns(), R.objetos('Extending Types'), R.utilitarios('Record<Keys, Type>'), R.narrowing('Discriminated unions'), R.tipos('Union Types')],
      theory: c`
### Todas as props de uma tag

Um ´Botao´ com o estilo do app precisa aceitar o que um ´<button>´ aceita: ´onClick´, ´disabled´, ´type´, ´title´, os ´aria-*´… Escrever cada uma na interface não tem fim. ´ComponentProps<'button'>´ é o tipo das props da tag ´<button>´ no JSX, e uma interface pode estender dele. O mesmo vale para qualquer tag; com um ´<input>´:

´´´tsx
import type { ComponentProps } from 'react';

interface CampoProps extends ComponentProps<'input'> {
  rotulo: string;
}

export default function Campo({ rotulo, ...resto }: CampoProps) {
  return (
    <label>
      {rotulo}
      <input {...resto} />
    </label>
  );
}
´´´

- O ´...resto´ junta as props que não foram desestruturadas, e o ´{...resto}´ as entrega ao ´<input>´. ´<Campo rotulo="Título" value={titulo} onChange={(e) => setTitulo(e.target.value)} required />´ funciona, e o ´e´ do ´onChange´ chega tipado, como o de um ´<input>´.
- Uma prop que o ´<input>´ não tem continua sendo erro, como na tag: ´<Campo rotulo="Título" href="/" />´ não compila.
- O ´rotulo´ fica fora do ´resto´ porque foi desestruturado: ele não vai parar no ´<input>´ como um atributo que o HTML não conhece.
- ´ComponentProps<'button'>´ inclui a ´ref´, que no React 19 é uma prop como as outras, e o spread a leva junto. ´ComponentPropsWithoutRef<'button'>´ é o mesmo tipo sem ela. E ´ComponentProps<typeof Campo>´ dá as props de um componente seu.

### A ordem do spread decide

Quando uma prop vem num spread e também escrita na tag, vale a que vem por último. É assim que o componente escolhe o que quem usa pode trocar:

´´´tsx
<input type="text" {...resto} /> // o type que vier nas props vence o "text"
<input {...resto} type="text" /> // o "text" vence sempre
´´´

Um ´<button>´ sem ´type´ é de envio: dentro de um ´<form>´, ele envia. Por isso um ´Botao´ de app costuma ser ´"button"´ quando ninguém diz nada, e deixar quem usa pedir ´"submit"´. Um valor padrão na desestruturação também faz isso, ´{ type = 'button', ...resto }´, e o tipo do ´type´ continua sendo ´'submit' | 'reset' | 'button'´.

### Variantes com union, e um ´Record´ que não esquece nenhuma

´´´tsx
type Prioridade = 'baixa' | 'media' | 'alta';

const CLASSES: Record<Prioridade, string> = {
  baixa: 'selo',
  media: 'selo selo-media',
  alta: 'selo selo-alta',
};
´´´

- Uma prop ´prioridade: Prioridade´ recusa um valor de fora, e o editor completa os três. Com ´prioridade: string´, ´<Selo prioridade="urgente" />´ compila, e o erro só aparece na tela.
- O ´Record<Prioridade, string>´ exige uma chave para cada valor da union. Quando ´'urgente'´ entrar no tipo, o tsc acusa o objeto: ´Property 'urgente' is missing in type '…' but required in type 'Record<Prioridade, string>'.´ (TS2741). Um ´switch´ com um ´case´ para cada valor também funciona.
- Num valor quase certo, o tsc às vezes sugere o nome: ´Type '"perigoso"' is not assignable to type 'Variante | undefined'. Did you mean '"perigo"'?´ (TS2820).

### Props que andam juntas: uma union

Um aviso de envio pode estar enviando, enviado (com a hora) ou com falha (com o motivo e um Reenviar). Com uma interface só, e ´quando?´, ´motivo?´ e ´aoReenviar?´ opcionais, o tsc aceita uma falha sem o Reenviar e um "enviado" com motivo. Uma union de tipos de props, separados por um campo de texto (o discriminante), diz o que vai com o quê:

´´´tsx
type EnvioProps =
  | { estado: 'enviando' }
  | { estado: 'enviado'; quando: string }
  | { estado: 'falhou'; motivo: string; aoReenviar: () => void };

export default function Envio(props: EnvioProps) {
  switch (props.estado) {
    case 'enviando':
      return <p>Enviando…</p>;
    case 'enviado':
      return <p>Enviado às {props.quando}.</p>;
    case 'falhou':
      return (
        <p>
          Falhou: {props.motivo}
          <button type="button" onClick={props.aoReenviar}>Reenviar</button>
        </p>
      );
  }
}
´´´

- No uso, ´<Envio estado="falhou" motivo="Sem conexão" />´ não compila, porque falta o ´aoReenviar´; e ´<Envio estado="enviado" quando="10:42" motivo="x" />´ também não, porque o ´enviado´ não tem ´motivo´.
- Dentro, ´props.motivo´ só existe depois de conferir ´props.estado´, num ´if´ ou num ´switch´: é o narrowing do módulo Tipos, interfaces e narrowing, aplicado às props.
- Desestruturar no parâmetro um campo que só existe num dos tipos não funciona. Em ´function Envio({ estado, quando, motivo }: EnvioProps)´, ´quando´ não existe em todos os tipos da union, e o tsc acusa ´Property 'quando' does not exist on type 'EnvioProps'.´. Receba ´props´ e confira antes; dentro de um ´case´, desestruture à vontade.
- A union pede ´type´: uma ´interface´ não pode ser uma union, mas cada tipo dela pode ser uma ´interface´ com nome.
`,
      exercises: [
        { id: 'ts-03-l3-x1', type: 'exemplo', nivel: 1, stack: 'react',
          refs: [R.comuns(), R.utilitarios('Record<Keys, Type>')],
          prompt: c`Um ´Campo´ que aceita tudo o que um ´<input>´ aceita, e um ´Selo´ com uma prioridade de uma union. Digite um título e troque a prioridade: repare em quantas props do ´<input>´ o ´App´ passa ao ´Campo´ sem que a interface dele as escreva.`,
          tela: [
            { nome: 'App.tsx', codigo: c`import { useState } from 'react';
import Campo from './Campo';
import Selo from './Selo';
import type { Prioridade } from './Selo';

const PRIORIDADES: Prioridade[] = ['baixa', 'media', 'alta'];

export default function App() {
  const [titulo, setTitulo] = useState('');
  const [prioridade, setPrioridade] = useState<Prioridade>('media');

  return (
    <main>
      {/* value, onChange, placeholder, maxLength e required são props do <input> */}
      <Campo
        rotulo="Título"
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
        placeholder="Ex.: Regar as plantas"
        maxLength={40}
        required
      />
      <p className="barra">
        {PRIORIDADES.map((p) => (
          <button key={p} type="button" aria-pressed={p === prioridade} onClick={() => setPrioridade(p)}>
            <Selo prioridade={p} />
          </button>
        ))}
      </p>
      <p>
        {titulo || 'Sem título'} · <Selo prioridade={prioridade} />
      </p>
    </main>
  );
}
` },
            { nome: 'Campo.tsx', codigo: c`import type { ComponentProps } from 'react';

interface CampoProps extends ComponentProps<'input'> {
  rotulo: string;
}

// O rotulo fica aqui; todo o resto vai para o <input>
export default function Campo({ rotulo, ...resto }: CampoProps) {
  return (
    <label className="campo">
      {rotulo}
      <input {...resto} />
    </label>
  );
}
` },
            { nome: 'Selo.tsx', codigo: c`export type Prioridade = 'baixa' | 'media' | 'alta';

// Um nome para cada prioridade: se uma nova entrar na union, o tsc acusa a que falta aqui
const NOMES: Record<Prioridade, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
};

interface SeloProps {
  prioridade: Prioridade;
}

export default function Selo({ prioridade }: SeloProps) {
  return <span className={'selo ' + prioridade}>{NOMES[prioridade]}</span>;
}
` },
            { nome: 'index.css', codigo: X3_CSS },
            { nome: 'main.tsx', codigo: MAIN },
            { nome: 'index.html', codigo: INDEX_HTML },
          ],
          explain: c`A ´CampoProps´ só escreve o ´rotulo´: o resto vem de ´ComponentProps<'input'>´, e por isso o ´App´ passa ´value´, ´onChange´, ´placeholder´, ´maxLength´ e ´required´ sem erro, com o ´e´ do ´onChange´ já tipado. O ´{...resto}´ entrega tudo ao ´<input>´, e o ´rotulo´, desestruturado antes, fica de fora. No ´Selo´, a prop é uma ´Prioridade´, e o ´Record<Prioridade, string>´ obriga a ter um nome para cada uma: acrescentar ´'urgente'´ à union faz o tsc acusar o objeto ´NOMES´.` },

        { id: 'ts-03-l3-q1', type: 'quiz', nivel: 1, lang: 'tsx',
          refs: [R.comuns(), R.objetos('Extending Types')],
          q: 'Com este `Link`, qual uso o tsc recusa?',
          code: c`import type { ComponentProps } from 'react';

interface LinkProps extends ComponentProps<'a'> {
  externo?: boolean;
}

export default function Link({ externo = false, ...resto }: LinkProps) {
  return <a {...resto} target={externo ? '_blank' : undefined} />;
}`,
          options: [
            '`<Link href="/ajuda" aria-current="page">Ajuda</Link>`',
            '`<Link externo href="https://react.dev">React</Link>`',
            '`<Link href="/ajuda" title="A página de ajuda">Ajuda</Link>`',
            '`<Link href="/ajuda" title="Ajuda" disabled>Ajuda</Link>`',
          ],
          answer: 3,
          explain: c`A ´LinkProps´ tem tudo o que um ´<a>´ aceita, mais o ´externo´: ´href´, ´title´, ´aria-current´ e o conteúdo entre as tags passam. Um ´<a>´ não tem ´disabled´ (esse atributo é de botões e campos), e o tsc recusa como recusaria na tag: ´Property 'disabled' does not exist on type 'IntrinsicAttributes & LinkProps'.´.` },

        { id: 'ts-03-l3-q2', type: 'quiz', nivel: 2, lang: 'tsx',
          refs: [R.comuns()],
          q: 'O `App` usa `<Campo type="email" />` e `<Campo />`. Qual versão do `Campo` fica de e-mail no primeiro e de busca (`type="search"`) no segundo?',
          code: c`import type { ComponentProps } from 'react';

type CampoProps = ComponentProps<'input'>;`,
          options: [
            '`function Campo(props: CampoProps) { return <input {...props} type="search" />; }`',
            '`function Campo(props: CampoProps) { return <input type="search" {...props} />; }`',
            '`function Campo(props: CampoProps) { return <input {...props} />; }`',
            '`function Campo({ type, ...resto }: CampoProps) { return <input {...resto} />; }`',
          ],
          answer: 1,
          explain: c`Entre um spread e a mesma prop escrita na tag, vale a que vem por último. Em ´type="search" {...props}´, o ´type="email"´ das props passa por cima, e sem ele fica o ´"search"´. A primeira versão é sempre de busca, porque o ´"search"´ vem depois. Na terceira, o segundo campo fica sem ´type´, e o navegador o trata como um campo de texto comum, e não de busca. Na quarta, o ´type´ desestruturado nunca chega ao ´<input>´, e o primeiro campo não fica de e-mail.` },

        { id: 'ts-03-l3-g1', type: 'lacuna', nivel: 2, lang: 'tsx',
          refs: [R.utilitarios('Record<Keys, Type>'), R.comuns()],
          prompt: 'Complete o `Atalho`: um link para um destino da lista, que aceita tudo o que um `<a>` aceita.',
          contexto: c`Cada ´Destino´ tem um endereço no objeto ´ENDERECOS´, e o tsc acusa um destino sem endereço. O ´Rodape´ do fim passa ´target´ e ´rel´, props do ´<a>´. O código preenchido compila sem erro.`,
          dicas: [
            'O tipo das props de uma tag vem do `react`, num `import type`: é o mesmo nome que aparece na interface, sem o `<…>`.',
            'O utilitário que monta um objeto com uma chave para cada valor de uma union recebe a union e o tipo dos valores.',
            'Entre `<` e `>`, a tag vai como texto entre aspas. E o resto das props se junta com os três pontos antes do nome.',
          ],
          code: c`import type { {{0}} } from 'react';

type Destino = 'docs' | 'ajuda' | 'contato';

const ENDERECOS: {{1}}<Destino, string> = {
  docs: 'https://react.dev',
  ajuda: 'https://www.typescriptlang.org/docs/',
  contato: 'mailto:contato@exemplo.com',
};

interface AtalhoProps extends ComponentProps<{{2}}> {
  destino: Destino;
}

export default function Atalho({ destino, {{3}}resto }: AtalhoProps) {
  return <a href={ENDERECOS[destino]} {...resto} />;
}

export function Rodape() {
  return (
    <Atalho destino="ajuda" target="_blank" rel="noreferrer">
      Ajuda do TypeScript
    </Atalho>
  );
}`,
          answers: [['ComponentProps'], ['Record'], ["'a'", '"a"'], ['...']],
          explain: c`´ComponentProps<'a'>´ traz as props de um ´<a>´, e por isso o ´Rodape´ passa ´target´, ´rel´ e o conteúdo sem escrever nada na interface. O ´Record<Destino, string>´ exige um endereço para cada destino: um ´'blog'´ novo na union faria o tsc acusar o objeto. O ´...resto´ junta tudo menos o ´destino´, e o ´{...resto}´ o entrega ao ´<a>´ depois do ´href´; um ´href´ vindo nas props passaria por cima.` },

        { id: 'ts-03-l3-q3', type: 'quiz', nivel: 2, lang: 'tsx',
          refs: [R.narrowing('Discriminated unions')],
          q: 'O tsc acusa a primeira linha do `Resultado`: `Property \'pontos\' does not exist on type \'ResultadoProps\'.`. O que fazer?',
          code: c`type ResultadoProps =
  | { situacao: 'aprovado'; pontos: number }
  | { situacao: 'reprovado'; faltaram: number };

export default function Resultado({ situacao, pontos, faltaram }: ResultadoProps) {
  return situacao === 'aprovado' ? <p>Aprovado com {pontos} pontos</p> : <p>Faltaram {faltaram}</p>;
}`,
          options: [
            'Trocar a union por uma interface só, com `pontos?` e `faltaram?`: uma union não serve de tipo das props',
            'Dar valores padrão, `pontos = 0` e `faltaram = 0`, para os dois campos existirem nos dois tipos',
            'Receber `props` inteiro e ler `props.pontos` depois de conferir `props.situacao`, que estreita a union',
            'Nada: é só um aviso do editor, e o código compila, com `pontos` e `faltaram` como `number | undefined`',
          ],
          answer: 2,
          explain: c`´pontos´ só existe no tipo ´aprovado´, e na desestruturação o tsc ainda não sabe qual dos dois chegou. Recebendo ´props´, a conferência ´props.situacao === 'aprovado'´ estreita a union, e ´props.pontos´ passa a existir dentro dela. A interface com os dois opcionais compila, mas aceita um aprovado sem pontos; e o valor padrão não faz o campo existir no tipo. O erro é de tipo, e não um aviso: o ´tsc -b´ do build para nele.` },

        { id: 'ts-03-l3-t1', type: 'tela', nivel: 2, stack: 'react', tipos: true,
          refs: [R.comuns(), R.objetos('Extending Types'), R.utilitarios('Record<Keys, Type>')],
          prompt: c`O ´App´ desta tela já usa o ´Botao´ como um ´<button>´ de verdade: com o texto entre as tags, ´onClick´, ´type´, ´disabled´, ´title´, ´aria-pressed´ e uma ´variante´. O ´Botao.tsx´ ainda é o de antes, que só recebe ´texto´ e ´aoClicar´, e o tsc acusa cada uso. Reescreva o ´Botao´:

- as props são todas as de um ´<button>´, mais ´variante´, opcional: ´'primario'´ (quando não vem), ´'perigo'´ ou ´'discreto'´;
- tudo o que o ´Botao´ recebe chega ao ´<button>´, o conteúdo entre as tags inclusive;
- sem ´type´ nas props, o botão é ´"button"´; com ´type´, vale o que veio;
- as classes estão no ´index.css´: ´botao´ em todos, e mais ´perigo´ ou ´discreto´ conforme a variante (o primário fica só com ´botao´).

O ´App.tsx´ fica como está. O ´usos.tsx´ confere o ´Botao´ dos dois lados, como nas telas da lição 1.`,
          contexto: c`| Botão do App | O que passa | O que se espera |
|---|---|---|
| Adicionar | ´type="submit"´, dentro do formulário | envia: "1 enviadas" |
| Limpar | ´variante="discreto"´, ´onClick´, dentro do formulário | conta a limpeza e não envia |
| Remover feitas | ´variante="perigo"´, ´onClick´ | conta a remoção, com o fundo vermelho |
| Desfazer | ´disabled´ | desabilitado |
| Pausar | ´aria-pressed´, ´title´, ´onClick´ | alterna o ´aria-pressed´ |

Os testes clicam com o ´userEvent´, leem o resumo, o ´type´, o ´disabled´, o ´title´ e o ´aria-pressed´ de cada botão e a cor de fundo de cada variante (o primário em rgb(31, 122, 140), o perigo em rgb(180, 35, 24), o discreto transparente). O "Tipos (tsc)" precisa ficar sem erro, também no ´usos.tsx´.`,
          dicas: [
            'A interface pode estender o tipo das props da tag, que vem do `react` num `import type`; ela só acrescenta a `variante`, uma union dos três nomes.',
            'Desestruture o que o `Botao` usa (a variante, e o `type` com o valor padrão) e junte o resto com `...`; o resto inteiro vai para o `<button>` num spread, e o `children` vai junto.',
            'Para a classe, um objeto com uma chave para cada variante (um `Record` da union em texto) dá o nome certo sem `if`. Confira que o `type` desestruturado volta ao `<button>`.',
          ],
          arquivos: projeto(
            { nome: 'Botao.tsx', starter: L3T1_BOTAO_INICIO, solucao: L3T1_BOTAO_FIM },
            pronto('App.tsx', L3T1_APP),
            pronto('usos.tsx', L3T1_USOS),
          ),
          tests: c`${APOIO}
const botao = (n) => screen.queryByRole('button', { name: n });
const resumo = () => texto($('#root .resumo'));
const conta = (rotulo) => {
  const m = new RegExp('(\\d+) ' + rotulo).exec(resumo());
  return m ? Number(m[1]) : null;
};
const NOMES = ['Adicionar', 'Limpar', 'Remover feitas', 'Desfazer', 'Pausar'];

test('o conteúdo entre as tags vira o texto do botão', () => {
  ok($('#root').childElementCount, vazia());
  const faltam = NOMES.filter((n) => !botao(n));
  ok(!faltam.length, 'não achei ' + (faltam.length > 1 ? 'os botões ' : 'o botão ') + faltam.join(', ') + ': o App escreve o texto entre as tags do Botao, e ele chega na prop children, que o Botao precisa entregar ao <button>');
});

test('o type: submit quando o App pede, button quando não diz nada', async () => {
  const add = botao('Adicionar');
  ok(add, 'não achei o botão Adicionar');
  ok(add.type === 'submit', 'o Adicionar saiu com type="' + add.type + '", e o App pede type="submit": o type que vem nas props precisa chegar ao <button> (um type="button" escrito depois do spread passa por cima dele)');
  await userEvent.click(add);
  ok(conta('enviadas') === 1, 'o Adicionar não enviou o formulário (o resumo diz "' + resumo() + '")');
  const limpar = botao('Limpar');
  ok(limpar, 'não achei o botão Limpar');
  ok(limpar.type === 'button', 'o Limpar saiu com type="' + limpar.type + '": sem type, um <button> dentro de um <form> envia o formulário. O Botao é "button" quando ninguém diz nada, e o App troca quando passa outro');
  await userEvent.click(limpar);
  ok(conta('limpezas') === 1, 'o Limpar não chamou o onClick que o App passa: as props que o Botao recebe precisam chegar ao <button> (um spread entrega todas)');
  ok(conta('enviadas') === 1, 'o Limpar também enviou o formulário');
});

test('cada variante com a sua classe', () => {
  const COR = { primario: 'rgb(31, 122, 140)', perigo: 'rgb(180, 35, 24)', discreto: 'rgba(0, 0, 0, 0)' };
  const casos = [['Adicionar', 'primario'], ['Remover feitas', 'perigo'], ['Limpar', 'discreto']];
  for (const [n, v] of casos) {
    const b = botao(n);
    ok(b, 'não achei o botão ' + n);
    const cor = css(b, 'background-color');
    ok(cor === COR[v], 'o fundo do ' + n + ' saiu ' + cor + ', e o esperado é ' + COR[v] + ': ' + (v === 'primario' ? 'sem variante, o Botao fica com a primario, só com a classe botao' : 'com variante="' + v + '", as classes são botao e ' + v) + ' (a classe dele saiu "' + b.className + '")');
  }
});

test('as outras props do <button> chegam nele', async () => {
  ok(botao('Desfazer') && botao('Desfazer').disabled, 'o App passa disabled ao Desfazer, e ele não ficou desabilitado: a prop precisa chegar ao <button>');
  const p = botao('Pausar');
  ok(p, 'não achei o botão Pausar');
  ok(p.title === 'Pausar os lembretes', 'o Pausar precisa do title que o App passa ("Pausar os lembretes")');
  ok(p.getAttribute('aria-pressed') === 'false', 'o Pausar precisa começar com o aria-pressed="false" que o App passa');
  await userEvent.click(p);
  ok(botao('Pausar').getAttribute('aria-pressed') === 'true', 'depois do clique, o Pausar precisa ficar com aria-pressed="true"');
  await userEvent.click(botao('Remover feitas'));
  ok(conta('remoções') === 1, 'o Remover feitas não chamou o onClick que o App passa');
});

test('sem aviso do React no console', () => {
  const aviso = avisoGeral();
  ok(!aviso, aviso);
});`,
          explain: c`A ´BotaoProps´ estende ´ComponentProps<'button'>´ e só acrescenta ´variante?: Variante´. A desestruturação separa o que o ´Botao´ decide, ´variante = 'primario'´ e ´type = 'button'´, e o ´...resto´ leva o resto ao ´<button>´: ´onClick´, ´disabled´, ´title´, ´aria-pressed´ e o ´children´. O ´Record<Variante, string>´ dá a classe de cada variante, e o tsc acusaria uma variante sem classe. ´type="button" {...resto}´ sem desestruturar o ´type´, ´ComponentPropsWithoutRef<'button'>´, um ´type´ no lugar da ´interface´ e um ´switch´ para a classe também passam. ´{...resto} type="button"´ deixa o Adicionar sem enviar, e ´variante?: string´ faz o ´usos.tsx´ acusar.` },

        { id: 'ts-03-l3-t2', type: 'tela', nivel: 3, stack: 'react', tipos: true,
          refs: [R.narrowing('Discriminated unions'), R.tipos('Literal Types')],
          prompt: c`O ´App´ sincroniza as tarefas e mostra um ´Alerta´ com o resultado. O ´Alerta´ aceita um ´tipo´ qualquer e uma função ´aoTentarDeNovo´ opcional, e a página tem dois defeitos que o tsc não vê: o alerta de sucesso sai sem a cor, e o de erro sai sem o botão Tentar de novo. Reescreva as props do ´Alerta´ como uma union:

- ´tipo: 'sucesso'´ com ´mensagem´: um ´<div role="status">´ com as classes ´alerta sucesso´ e a mensagem num ´<p>´;
- ´tipo: 'erro'´ com ´mensagem´ e ´aoTentarDeNovo´, obrigatória: um ´<div role="alert">´ com as classes ´alerta erro´, a mensagem num ´<p>´ e o botão Tentar de novo, que chama a função.

Com a union no lugar, o tsc aponta os dois defeitos no ´App.tsx´: conserte-os por lá. O Tentar de novo sincroniza de novo. O ´usos.tsx´ confere o ´Alerta´, como nas outras telas.`,
          contexto: c`| Ação | O que aparece |
|---|---|
| começo | nenhum alerta |
| marca Sem conexão, Sincronizar | o alerta de erro, "Não deu para sincronizar.", com o Tentar de novo |
| desmarca Sem conexão, Tentar de novo | o alerta de sucesso, "Tudo sincronizado.", sem botão; o de erro some |

Os testes clicam com o ´userEvent´, acham os alertas pelo papel (´alert´ e ´status´) e conferem a cor de fundo de cada um, o botão e o console sem aviso. O "Tipos (tsc)" precisa ficar sem erro, também no ´usos.tsx´.`,
          dicas: [
            'A union vai num `type`, com dois tipos de objeto separados por `|`; o `tipo` de cada um é um texto só (`\'sucesso\'` ou `\'erro\'`), e só o de erro tem a função.',
            'Na desestruturação do parâmetro, a função não existe nos dois lados da union, e o tsc recusa. Receba as props inteiras e confira o `tipo` antes de ler a função, num `if` que devolve o alerta de erro.',
            'Com o `Alerta` pronto, o tsc acusa as duas linhas do `App` que o usam: uma passa um tipo que não existe (compare a grafia), e a outra esquece a função; passe a `sincronizar`.',
          ],
          arquivos: projeto(
            { nome: 'Alerta.tsx', starter: L3T2_ALERTA_INICIO, solucao: L3T2_ALERTA_FIM },
            { nome: 'App.tsx',
              starter: L3T2_APP('<Alerta tipo="sucess" mensagem="Tudo sincronizado." />', '<Alerta tipo="erro" mensagem="Não deu para sincronizar." />'),
              solucao: L3T2_APP('<Alerta tipo="sucesso" mensagem="Tudo sincronizado." />', '<Alerta tipo="erro" mensagem="Não deu para sincronizar." aoTentarDeNovo={sincronizar} />') },
            pronto('usos.tsx', L3T2_USOS),
          ),
          tests: c`${APOIO}
const semConexao = () => screen.queryByLabelText('Sem conexão');
const sincronizar = () => screen.queryByRole('button', { name: 'Sincronizar' });
const erro = () => screen.queryByRole('alert');
const sucesso = () => screen.queryByRole('status');
const tentar = () => (erro() ? within(erro()).queryByRole('button', { name: 'Tentar de novo' }) : null);

test('começa sem alerta', () => {
  ok($('#root').childElementCount, vazia());
  ok(semConexao() && sincronizar(), 'não achei a caixa Sem conexão e o botão Sincronizar');
  ok(!erro() && !sucesso(), 'antes de sincronizar, nenhum alerta aparece');
});

test('sem conexão, o alerta de erro, com o Tentar de novo', async () => {
  await userEvent.click(semConexao());
  await userEvent.click(sincronizar());
  const a = erro();
  ok(a, 'sem conexão, o Sincronizar precisa mostrar o alerta de erro (role="alert")');
  ok(texto(a).includes('Não deu para sincronizar.'), 'o alerta de erro precisa dizer "Não deu para sincronizar."');
  ok(css(a, 'background-color') === 'rgb(253, 236, 234)', 'o alerta de erro está sem a cor de erro: as classes dele são alerta e erro (saíram "' + a.className + '")');
  ok(tentar(), 'o alerta de erro está sem o botão Tentar de novo: o App não passa aoTentarDeNovo. Com as props do Alerta numa union, o tsc exige a função no tipo erro e aponta a linha');
});

test('o Tentar de novo sincroniza de novo', async () => {
  ok(tentar(), 'não achei o Tentar de novo no alerta de erro');
  await userEvent.click(semConexao());
  await userEvent.click(tentar());
  const s = sucesso();
  const e = erro();
  ok(s || !(e && texto(e).includes('Não deu para sincronizar.')), 'o Tentar de novo não sincronizou, e o alerta de erro continua na página: o botão precisa chamar a aoTentarDeNovo, e o App precisa passar a sincronizar nela. Se o tsc não acusa um alerta de erro sem a função, alguma linha está calada');
  ok(s, 'com a conexão de volta, o Tentar de novo precisa sincronizar e mostrar o alerta de sucesso (role="status")');
  ok(!erro(), 'depois de sincronizar, o alerta de erro continua na página');
  ok(texto(s).includes('Tudo sincronizado.'), 'o alerta de sucesso precisa dizer "Tudo sincronizado."');
  ok(css(s, 'background-color') === 'rgb(230, 244, 234)', 'o alerta de sucesso está sem a cor de sucesso: as classes dele são alerta e sucesso (saíram "' + s.className + '"). Confira o tipo que o App passa: com a union nas props, o tsc acusa um tipo que não existe');
  ok(!within(s).queryByRole('button'), 'o alerta de sucesso não tem botão: o Tentar de novo é só do erro');
});

test('o App passa só tipos que existem', () => {
  ok(!/(['"])sucess\1/.test(fonte('App.tsx')), 'o App ainda passa tipo="sucess" ao Alerta. O tipo é "sucesso", e com a union nas props o tsc acusa essa grafia; a página não mostra a diferença, porque o Alerta trata como sucesso tudo o que não é erro. Se o "Tipos (tsc)" não acusa nada, alguma linha está calada (um @ts-expect-error ou um @ts-ignore): tire o que cala e conserte o tipo no App');
});

test('sem aviso do React no console', () => {
  const aviso = avisoGeral();
  ok(!aviso, aviso);
});`,
          explain: c`´type AlertaProps = { tipo: 'sucesso'; mensagem: string } | { tipo: 'erro'; mensagem: string; aoTentarDeNovo: () => void }´ amarra a função ao tipo erro. Dentro do ´Alerta´, ´if (props.tipo === 'erro')´ estreita a union, e só ali ´props.aoTentarDeNovo´ existe. Com isso, o tsc acusa o ´tipo="sucess"´ do ´App´ (´Type '"sucess"' is not assignable to type '"erro" | "sucesso"'. Did you mean '"sucesso"'?´) e o erro sem a função (´Property 'aoTentarDeNovo' is missing…´), os dois defeitos que a página mostrava. Um ´switch´, duas ´interface´s unidas num ´type´ e ´aoTentarDeNovo?: never´ no tipo sucesso também passam. A interface de antes, só com o ´tipo´ trocado por ´'sucesso' | 'erro'´, faz o ´usos.tsx´ acusar o erro sem a função e o sucesso com ela.` },
      ],
    },
  ],
  project: {
    id: 'ts-03-p',
    title: 'Componentes de tarefas tipados',
    brief: c`Tipe os componentes do app de tarefas em React (´ItemDeTarefa´, ´FormularioDeTarefa´, ´Filtro´) com props e eventos precisos, de modo que passar uma prop errada seja erro no editor.

Comece um projeto com o template ´react-ts´ do Vite (´npm create vite@latest tarefas-ts -- --template react-ts´) e traga para ele os componentes do seu projeto do módulo Estado, listas e formulários, um por um, trocando ´.jsx´ por ´.tsx´. Com o editor aberto, cada arquivo trazido mostra o que falta tipar. O ´npm run dev´ roda mesmo com erro de tipo; quem confere é o ´npm run build´, que roda ´tsc -b´ antes. Quando terminar, cole os arquivos de ´src/´ na entrega desta página, um depois do outro, cada um com o nome dele num comentário.`,
    starter: c`tarefas-ts/                  criado com o template react-ts do Vite
  src/
    main.tsx                 como o Vite criou, com o StrictMode
    tipos.ts                 STATUS, Status, Tarefa, NovaTarefa e OpcaoDeFiltro
    dados.ts                 as tarefas do começo, como Tarefa[]
    App.tsx                  o estado tipado; adicionar, mudar o status, remover
    components/
      Botao.tsx              ComponentProps<'button'> + variante
      FormularioDeTarefa.tsx aoAdicionar, ChangeEvent e SubmitEvent
      Filtro.tsx             a opção atual e aoEscolher
      ItemDeTarefa.tsx       a tarefa, aoMudarStatus e aoRemover
    usos.tsx                 os usos errados, com @ts-expect-error

// src/usos.tsx: o começo
import ItemDeTarefa from './components/ItemDeTarefa';
import type { Tarefa } from './tipos';

const tarefa: Tarefa = { id: 1, titulo: 'Regar as plantas', status: 'aberta' };

export const errados = (
  <>
    {/* @ts-expect-error: aoRemover recebe o id, e não a tarefa */}
    <ItemDeTarefa tarefa={tarefa} aoMudarStatus={() => {}} aoRemover={(t: Tarefa) => console.log(t)} />
  </>
);`,
    requirements: [
      '`src/tipos.ts` exporta `STATUS` (a lista `as const`), `Status` derivado dela, `Tarefa`, `NovaTarefa` (`Omit<Tarefa, \'id\'>`) e `OpcaoDeFiltro` (`\'todas\' | \'abertas\' | \'feitas\'`); os outros arquivos importam esses tipos com `import type`, sem escrever nenhum de novo',
      '`ItemDeTarefa` recebe `tarefa: Tarefa`, `aoMudarStatus: (id: number, status: Status) => void` e `aoRemover: (id: number) => void`, e muda o status por um `<select>`, conferindo o `value` contra `STATUS` antes de chamar a função',
      '`FormularioDeTarefa` recebe `aoAdicionar: (nova: NovaTarefa) => void`; os handlers fora do JSX usam `ChangeEvent` e `SubmitEvent` do `react`, e o status escolhido é um `Status`, nunca um texto qualquer',
      '`Filtro` recebe `atual: OpcaoDeFiltro` e `aoEscolher: (opcao: OpcaoDeFiltro) => void`, e usa o seu `Botao` com `aria-pressed` na opção atual (o componente e o tipo têm nomes diferentes: um `import type { Filtro }` e um `function Filtro` no mesmo arquivo dão conflito)',
      '`Botao` estende `ComponentProps<\'button\'>` com `variante?: \'primario\' | \'perigo\' | \'discreto\'`, entrega o resto das props ao `<button>` e é `type="button"` quando ninguém passa outro; o Remover usa a variante `perigo`',
      'No `App`, `useState<Tarefa[]>` (ou o tipo vindo do `dados.ts`) e `useState<OpcaoDeFiltro>`; nenhum `useState([])` ou `useState(null)` sem tipo',
      '`src/usos.tsx` tem pelo menos um uso errado de cada componente embaixo de um `// @ts-expect-error` com o motivo (uma prop que falta, um tipo errado, uma variante ou um filtro que não existe), e `npm run build` termina sem nenhum erro; nada de `any`, `@ts-ignore` ou `as` fora do `as const`, e o único `!` é o do `main.tsx`',
    ],
    stretch: [
      'Um `Alerta` com as props numa union (`sucesso` só com a mensagem, `erro` com a mensagem e `aoTentarDeNovo`), mostrado quando uma tarefa é removida, com um Desfazer',
      'Uma tarefa escolhida com `useState<number | null>(null)` e um painel de detalhes que aparece só quando há uma, sem `!`',
      'Um `Record<Status, string>` com o nome de cada status na tela; acrescente `\'arquivada\'` ao `STATUS` e siga os erros do tsc até o app aceitar o status novo',
      'Ligue `noUncheckedIndexedAccess` no `tsconfig.app.json` e conserte o que o tsc passar a acusar nos acessos por índice',
    ],
  },
});
