// Conferido em 2026-12-07: React 19.3 (o 19.3.1 do projeto) na documentação do react.dev pelo Context7
// (/reactjs/react.dev): Your First Component, Importing and Exporting Components, Writing Markup with JSX, JavaScript
// in JSX with Curly Braces, Passing Props to a Component (valor padrão só com a prop faltando ou undefined; children),
// Conditional Rendering (o 0 à esquerda do &&, return null), Rendering Lists (key única entre irmãos, no elemento do
// map, não é prop), Responding to Events (passar e não chamar, handlers por props, onChange a cada tecla),
// StrictMode e Keeping Components Pure (o corpo do componente roda duas vezes no desenvolvimento; os handlers, não),
// Installation (o Create React App foi descontinuado) e Build a React App from Scratch (o Vite). Vite 8 pelo Context7
// (/vitejs/vite): npm create vite@latest <pasta> -- --template react (o -- extra no npm 7+), templates react e
// react-ts, o main.jsx do template, Node 20.19+ ou 22.12+, os scripts dev, build e preview; a porta 5173 no Vite 8.4.1
// do projeto.
// Conferido no Chromium do verificador (playwright-core 1.65.2), com a montagem da tela e o React 19.3.1 de
// desenvolvimento:
// - class e for montam e chegam ao DOM, com o aviso "Invalid DOM property `class`. Did you mean `className`?" (e o de
//   for); onclick em minúsculas não liga nada e avisa "Invalid event handler property `onclick`"; um texto no
//   onClick lança "Expected `onClick` listener to be a function, instead got a value of `string` type." no clique;
// - <cabecalho /> vira uma tag <cabecalho> vazia, com "The tag <cabecalho> is unrecognized in this browser…";
//   function Cartao(titulo, children) quebra com "Objects are not valid as a React child"; um return sozinho na
//   linha não desenha nada, sem aviso; props.titulo = 'x' lança "Cannot assign to read only property 'titulo'";
//   props.key é undefined, com o aviso "`key` is not a prop";
// - {0} e {NaN} aparecem; {false}, {null}, {undefined}, {true} e {''} não; {pendentes && …} com 0 desenha "0";
// - sem key no map: "Each child in a list should have a unique "key" prop."; key repetida: "Encountered two children
//   with the same key"; key={índice} não avisa;
// - as mensagens do rolldown: "Adjacent JSX elements must be wrapped in an enclosing tag.", "Expected corresponding
//   JSX closing tag for 'input'.", e "Unexpected token" no comentário <!-- -->; '"default" is not exported by
//   "App.jsx".' sem o export default;
// - o alert é ignorado no iframe isolado (sem allow-modals), sem erro;
// - os avisos de class, for, onclick e de key (faltando ou repetida) saem no console.error já na primeira
//   renderização, dentro do StrictMode, e o errosDoConsole() dos testes os vê.
import { c, defineModule } from '../../helpers.ts';
import { reactdoc } from '../../refs.ts';

const R = {
  inicio: reactdoc('learn', 'Quick Start'),
  componente: reactdoc('learn/your-first-component', 'Your First Component'),
  importar: reactdoc('learn/importing-and-exporting-components', 'Importing and Exporting Components'),
  jsx: reactdoc('learn/writing-markup-with-jsx', 'Writing Markup with JSX'),
  chaves: reactdoc('learn/javascript-in-jsx-with-curly-braces', 'JavaScript in JSX with Curly Braces'),
  props: reactdoc('learn/passing-props-to-a-component', 'Passing Props to a Component'),
  listas: reactdoc('learn/rendering-lists', 'Rendering Lists'),
  condicional: reactdoc('learn/conditional-rendering', 'Conditional Rendering'),
  eventos: reactdoc('learn/responding-to-events', 'Responding to Events'),
  puros: reactdoc('learn/keeping-components-pure', 'Keeping Components Pure'),
  pensar: reactdoc('learn/thinking-in-react', 'Thinking in React'),
  strictMode: reactdoc('reference/react/StrictMode', '<StrictMode>'),
  createRoot: reactdoc('reference/react-dom/client/createRoot', 'createRoot'),
  fragment: reactdoc('reference/react/Fragment', '<Fragment> (<>...</>)'),
  comuns: reactdoc('reference/react-dom/components/common', 'Common components (props e eventos do DOM)'),
  input: reactdoc('reference/react-dom/components/input', '<input>'),
  instalacao: reactdoc('learn/installation', 'Installation'),
  doZero: reactdoc('learn/build-a-react-app-from-scratch', 'Build a React App from Scratch'),
  ferramentas: reactdoc('learn/react-developer-tools', 'React Developer Tools'),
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

// Os estilos do app, iguais em todas as telas (somente leitura).
const ESTILOS = c`/* Os estilos do app de tarefas. Ficam prontos: o assunto aqui é o JSX. */
*, *::before, *::after { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  color: #1f2328;
  background: #ffffff;
}

main { padding: 16px 20px; }
h1, h2 { margin: 0 0 8px; }
h2 { font-size: 1.1rem; }

/* O cabeçalho */
.topo {
  padding: 16px 20px;
  background: #1f7a8c;
  color: #ffffff;
}
.topo h1 { margin: 0; font-size: 1.5rem; }
.topo p { margin: 4px 0 0; }

/* O resumo e o formulário */
.resumo { margin: 0 0 16px; font-weight: 600; }
.nova {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

/* Os cartões e as listas */
.cartao {
  margin: 0 0 16px;
  padding: 12px 14px;
  border: 1px solid #d0d7de;
  border-radius: 8px;
  background: #f6f8fa;
}
.rodape { margin: 8px 0 0; color: #59636e; font-size: 0.9rem; }
.tarefas {
  display: grid;
  gap: 8px;
  margin: 0;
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
.feita { color: #59636e; text-decoration: line-through; }
.etiqueta {
  padding: 2px 8px;
  border-radius: 999px;
  background: #ddf4ff;
  font-size: 0.8rem;
}
.comentarios { color: #59636e; font-size: 0.85rem; }
.vazia { margin: 0; color: #59636e; }

/* A barra de filtros */
.barra {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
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
input { padding: 4px 8px; font: inherit; }

/* O balão do avisos.js */
.aviso {
  position: fixed;
  right: 16px;
  bottom: 16px;
  margin: 0;
  padding: 8px 14px;
  border-radius: 8px;
  background: #1f2328;
  color: #ffffff;
}
.aviso:empty { display: none; }
`;

// Uma biblioteca de avisos de mentira: a tela não tem estado ainda (o useState é do módulo seguinte), e os cliques
// precisam de um efeito que os testes enxerguem. O alert não serve: o iframe isolado o ignora.
const AVISOS_JS = c`// avisos.js: faz o papel de uma biblioteca de avisos (os "toasts" dos apps).
// avisar(texto) mostra a mensagem num balão no canto da tela. Ele mexe no DOM
// direto, fora do React, e por isso vem pronto: no seu código, é só chamar.
const balao = document.createElement('p');
balao.className = 'aviso';
balao.setAttribute('role', 'status');
document.body.append(balao);

export function avisar(texto) {
  balao.textContent = texto;
}
`;

type Arquivo = { nome: string; starter: string; solucao: string; somenteLeitura?: boolean };
const pronto = (nome: string, codigo: string): Arquivo => ({ nome, starter: codigo, solucao: codigo, somenteLeitura: true });
// Os arquivos que o aluno edita primeiro (a primeira aba é a que abre), depois os prontos do projeto do Vite.
const projeto = (...doAluno: Arquivo[]): Arquivo[] => [
  ...doAluno,
  pronto('index.css', ESTILOS),
  pronto('main.jsx', MAIN),
  pronto('index.html', INDEX_HTML),
];

// Trecho dos testes: o que a página não mostra. O React aceita um class, um for ou uma lista sem key, desenha a página
// igual e avisa no console; os testes leem esses avisos com o errosDoConsole() do harness.
const AVISOS = c`// O React aceita um class ou uma lista sem key, desenha a página e avisa no console (em "Erros"): a página
// certa não deixa aviso. errosDoConsole() devolve as linhas de "Erros" até agora.
// O primeiro aviso de um nome do HTML no JSX (class, for, onclick…), já explicado; '' sem nenhum.
const avisoDoHtml = () => {
  for (const l of errosDoConsole()) {
    const m = /Invalid (?:DOM|event handler) property ´(\w+)´\. Did you mean ´(\w+)´\?/.exec(l);
    if (m) return 'o React avisou no console: "' + m[0] + '". No JSX, o atributo é ' + m[2] + ', e não ' + m[1] + ' como no HTML';
  }
  return '';
};
// O primeiro aviso de key (faltando ou repetida), com a dica de onde ela vai; '' sem nenhum.
const avisoDeKey = (onde) => {
  for (const l of errosDoConsole()) {
    if (l.includes('unique "key" prop')) return 'o React avisou no console que os itens da lista estão sem key. ' + onde;
    const r = /two children with the same key, ´([^´]*)´/.exec(l);
    if (r) return 'o React avisou no console que dois itens têm a mesma key, "' + r[1] + '": ela é única entre os irmãos. ' + onde;
  }
  return '';
};
const texto = (el) => el.textContent.replace(/\s+/g, ' ').trim();`;

// Trecho dos testes das telas com dados.js ou avisos.js: os módulos locais que um arquivo importa, sem os comentários.
// './dados' e './dados.js' dão os dois 'dados'. Só o App importa os dados e os avisos: os filhos recebem por props.
const IMPORTADOS = c`// Os módulos locais que o arquivo importa (de './dados' ou './dados.js', 'dados'), fora dos comentários.
const importados = (arquivo) => [...fonte(arquivo).matchAll(/['"]\.\/([\w-]+)(?:\.jsx?)?['"]/g)].map((m) => m[1]);`;

// ── Lição 1, tela: o HTML colado vira JSX e componentes ──
const HTML_COLADO = c`// A página antiga, colada do HTML como veio. Ela ainda não é JSX:
// faça o App montar, e depois tire o cabeçalho para o Cabecalho.jsx.
export default function App() {
  const tarefas = [
    { titulo: 'Pagar a conta de luz', feita: false },
    { titulo: 'Comprar pão', feita: true },
    { titulo: 'Marcar o dentista', feita: false },
    { titulo: 'Responder o e-mail da Ana', feita: false },
  ];

  return (
    <header class="topo">
      <h1>Tarefas</h1>
      <p>Quarta, 3 de dezembro</p>
    </header>
    <main>
      <!-- o resumo do dia -->
      <p class="resumo">Você tem 2 tarefas abertas.</p>
      <form class="nova">
        <label for="titulo">Nova tarefa</label>
        <input id="titulo" name="titulo" placeholder="O que precisa ser feito?">
        <button>Adicionar</button>
      </form>
    </main>
  );
}
`;
const HTML_COLADO_APP = c`import Cabecalho from './Cabecalho';

export default function App() {
  const tarefas = [
    { titulo: 'Pagar a conta de luz', feita: false },
    { titulo: 'Comprar pão', feita: true },
    { titulo: 'Marcar o dentista', feita: false },
    { titulo: 'Responder o e-mail da Ana', feita: false },
  ];
  const abertas = tarefas.filter((t) => !t.feita).length;

  return (
    <>
      <Cabecalho />
      <main>
        {/* o resumo do dia */}
        <p className="resumo">Você tem {abertas} tarefas abertas.</p>
        <form className="nova">
          <label htmlFor="titulo">Nova tarefa</label>
          <input id="titulo" name="titulo" placeholder="O que precisa ser feito?" />
          <button>Adicionar</button>
        </form>
      </main>
    </>
  );
}
`;
const HTML_COLADO_CABECALHO = c`export default function Cabecalho() {
  const hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <header className="topo">
      <h1>Tarefas</h1>
      <p>{hoje}</p>
    </header>
  );
}
`;

// ── Lição 2, tela: o Cartao com children ──
const CARTAO_APP = c`import Cartao from './Cartao';

export default function App() {
  return (
    <main>
      <h1>Painel</h1>
      <Cartao titulo="Hoje">
        <ul>
          <li>Pagar a conta de luz</li>
          <li>Comprar pão</li>
        </ul>
      </Cartao>
      <Cartao titulo="Amanhã" rodape="1 tarefa">
        <p>Marcar o dentista</p>
      </Cartao>
      <Cartao titulo="Algum dia" rodape="Nada planejado" />
    </main>
  );
}
`;

// ── Lição 2, tela: cabeçalho, lista e item ──
const LISTA_DADOS = c`// As tarefas do app: por enquanto, uma lista fixa.
export const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', lista: 'Casa' },
  { id: 2, titulo: 'Responder o e-mail da Ana', lista: 'Trabalho' },
  { id: 3, titulo: 'Comprar pão' },
  { id: 4, titulo: 'Estudar props', lista: 'Estudos' },
];
`;
const LISTA_APP_INICIO = c`import Cabecalho from './Cabecalho';
import ListaDeTarefas from './ListaDeTarefas';
import { tarefas } from './dados';

export default function App() {
  return (
    <>
      <Cabecalho />
      <main>
        <ListaDeTarefas />
      </main>
    </>
  );
}
`;

// ── Lição 3, tela: a barra de filtros ──
const BARRA_APP_INICIO = c`import { avisar } from './avisos';
import BarraDeFiltros from './BarraDeFiltros';

export default function App() {
  function escolherFiltro(filtro) {
    avisar('Filtro: ' + filtro);
  }

  function buscar(texto) {
    avisar('Busca: ' + texto);
  }

  return (
    <main>
      <h1>Tarefas</h1>
      <BarraDeFiltros />
    </main>
  );
}
`;

// ── Lição 3, tela: a tela de tarefas com filtro, condições e ação ──
const TELA_DADOS = c`// As tarefas do app: por enquanto, uma lista fixa.
export const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', feita: false, comentarios: 2 },
  { id: 2, titulo: 'Comprar pão', feita: true, comentarios: 0 },
  { id: 3, titulo: 'Marcar o dentista', feita: false, comentarios: 0 },
  { id: 4, titulo: 'Responder o e-mail da Ana', feita: true, comentarios: 3 },
  { id: 5, titulo: 'Estudar eventos', feita: false, comentarios: 4 },
];
`;
const TELA_CABECALHO = c`export default function Cabecalho({ titulo }) {
  return (
    <header className="topo">
      <h1>{titulo}</h1>
    </header>
  );
}
`;

export default defineModule({
  id: 'react-01', num: 1, tecnologia: 'react',
  title: 'Componentes, props e eventos',
  summary: 'Quebrar a tela em componentes e passar dados e ações de um para o outro.',
  goals: [
    c`Escrever componentes como funções que devolvem JSX, um por arquivo, com ´export default´, e seguir as regras do JSX (uma raiz, tags fechadas, ´className´, ´htmlFor´ e expressões entre chaves)`,
    c`Passar dados por props desestruturadas, com valor padrão, e conteúdo por ´children´, compondo ´Cabecalho´, ´ListaDeTarefas´ e ´ItemDeTarefa´ com ´map´ e ´key´`,
    c`Responder a cliques e teclas com ´onClick´ e ´onChange´, passando a função sem chamá-la, e receber do pai, por props, as funções que tratam cada ação`,
    c`Mostrar ou esconder partes da tela com ´&&´, ternário e retorno antecipado, sem deixar um ´0´ solto na tela`,
  ],
  lessons: [
    // ─────────────────────────────── Lição 1 ───────────────────────────────
    {
      id: 'react-01-l1', title: 'Componentes e JSX', minutes: 40,
      refs: [R.inicio(), R.componente(), R.importar(), R.jsx(), R.chaves(), R.strictMode()],
      theory: c`
Até aqui, a página era HTML escrito à mão, e o JavaScript mexia nela depois. No React, a tela sai de funções: cada **componente** é uma função que devolve, em JSX, o pedaço da tela que ele desenha, e o React cuida do DOM.

### Um componente

´´´jsx
export default function Rodape() {
  return (
    <footer className="rodape">
      <p>Trilha Tarefas · feito com React</p>
    </footer>
  );
}
´´´

- O nome começa com maiúscula. No JSX, ´<footer>´ (minúscula) é uma tag do HTML, e ´<Rodape />´ (maiúscula) é o seu componente. Com ´<rodape />´, o React cria uma tag ´<rodape>´ vazia e avisa: ´The tag <rodape> is unrecognized in this browser. If you meant to render a React component, start its name with an uppercase letter.´
- O JSX do ´return´ vai entre parênteses. Um ´return´ sozinho na linha devolve ´undefined´, e o componente não desenha nada, sem erro nenhum.
- Toda tag fecha. Uma tag sem nada dentro pode fechar nela mesma, com ´/>´, inclusive a de um componente: ´<Rodape />´ é o mesmo que ´<Rodape></Rodape>´. As tags do HTML que não têm fechamento, como ´<input>´, ´<img>´ e ´<br>´, no JSX precisam do ´/>´: ´<input />´.

### Um arquivo por componente

Cada componente fica num arquivo com o nome dele e sai com ´export default´. Quem usa importa sem a extensão, como no Vite:

´´´jsx
// App.jsx
import Saudacao from './Saudacao';
import Rodape from './Rodape';

export default function App() {
  return (
    <>
      <Saudacao />
      <main>…</main>
      <Rodape />
    </>
  );
}
´´´

- O ´import´ de um ´export default´ não leva chaves. Já um ´export function Etiqueta()´, o export com nome, é importado com chaves: ´import { Etiqueta } from './Etiqueta'´. Um arquivo tem um ´default´ só e quantos exports com nome quiser.
- Sem o ´export default´, a montagem para com ´"default" is not exported by "Rodape.jsx".´
- Componente se usa como tag. Chamar a função, ´{Rodape()}´, até desenha, mas o React não vê um componente ali: o JSX dela vira parte do ´App´.

### Onde a tela começa

As telas deste módulo têm os arquivos de um projeto criado com o Vite (a lição opcional no fim mostra como criar o seu):

- ´index.html´: só a ´<div id="root"></div>´, onde o React desenha;
- ´main.jsx´: pega essa ´div´, cria a raiz do React (´createRoot´) e desenha o ´<App />´ dentro de ´<StrictMode>´. É o do template do Vite, somente leitura;
- ´App.jsx´ e os outros componentes: o que você escreve;
- ´index.css´: os estilos, já prontos.

O ´StrictMode´ só age no desenvolvimento: ele chama a função de cada componente duas vezes, para pegar código que muda alguma coisa enquanto desenha. Por isso um ´console.log´ no corpo de um componente aparece duas vezes no console; no build de produção, uma.

### As regras do JSX

JSX parece HTML, mas é JavaScript: cada tag vira uma chamada de função. Daí vêm as diferenças, e um HTML colado num componente quase nunca monta de primeira:

| No HTML | No JSX | Por quê |
|---|---|---|
| duas tags soltas no topo | uma raiz só: ´<>´ e ´</>´ (o Fragment) ou uma ´<div>´ | uma função devolve um valor |
| ´<input>´, ´<img>´, ´<br>´ | ´<input />´, ´<img />´, ´<br />´ | toda tag fecha |
| ´class="topo"´ | ´className="topo"´ | ´class´ é palavra reservada do JS |
| ´for="titulo"´ | ´htmlFor="titulo"´ | ´for´ também |
| ´onclick´, ´tabindex´ | ´onClick´, ´tabIndex´ | camelCase, como as propriedades do DOM |
| ´<!-- nota -->´ | ´{/* nota */}´ | é um comentário de JS |

- ´aria-*´ e ´data-*´ continuam com hífen, como no HTML.
- O Fragment, ´<>´ e ´</>´, agrupa as tags sem deixar nada no HTML.
- Os erros de montagem aparecem com a mensagem original. Duas tags soltas dão ´Adjacent JSX elements must be wrapped in an enclosing tag.´; um ´<input>´ sem fechar, ´Expected corresponding JSX closing tag for 'input'.´.
- ´class´ e ´for´ montam e até funcionam, mas o React avisa no console: Invalid DOM property ´class´. Did you mean ´className´? Nas telas, esses avisos aparecem em "Erros".

### Chaves: JavaScript dentro do JSX

Entre ´{´ e ´}´ vai qualquer **expressão** de JS: uma variável, uma conta, uma chamada de função, um texto montado.

´´´jsx
export default function Resumo() {
  const listas = ['Casa', 'Trabalho', 'Estudos'];
  const dia = new Date().toLocaleDateString('pt-BR', { weekday: 'long' });

  return (
    <p className="resumo" title={'Listas: ' + listas.join(', ')}>
      Hoje é {dia}, e você tem {listas.length} listas.
    </p>
  );
}
´´´

- As chaves valem no texto e nos atributos: ´title={…}´, sem aspas em volta. Com aspas, ´title="{dia}"´ é o texto ´{dia}´ mesmo.
- ´if´ e ´for´ não cabem nas chaves: são instruções, e não expressões. A lição 3 mostra o que usar no lugar.
- Texto e número aparecem, inclusive o ´0´. ´true´, ´false´, ´null´ e ´undefined´ não aparecem. Um objeto quebra a tela: ´Objects are not valid as a React child´.
- O ´style´ recebe um objeto, por isso as chaves dobram: ´style={{ color: 'gray' }}´. As chaves de fora são do JSX; as de dentro, do objeto.
`,
      exercises: [
        { id: 'react-01-l1-x1', type: 'exemplo', nivel: 1, stack: 'react',
          refs: [R.componente(), R.importar(), R.chaves()],
          prompt: c`Um app em três componentes, cada um no seu arquivo. Leia as abas na ordem: o ´main.jsx´ desenha o ´App´, e o ´App´ usa a ´Saudacao´ e o ´Rodape´ como tags. Compare o texto da prévia com as chaves do ´App.jsx´: o que é expressão vira valor, e ´false´, ´null´ e ´undefined´ não aparecem.`,
          tela: [
            { nome: 'App.jsx', codigo: c`import Saudacao from './Saudacao';
import Rodape from './Rodape';

export default function App() {
  const tarefas = ['Pagar a conta de luz', 'Comprar pão', 'Marcar o dentista'];
  const primeira = tarefas[0];

  // Uma raiz só: o Fragment (<> e </>) agrupa sem deixar nada no HTML
  return (
    <>
      <Saudacao />
      <main>
        {/* Entre chaves vai qualquer expressão de JS */}
        <p>Você tem {tarefas.length} tarefas. A primeira é {primeira.toLowerCase()}.</p>
        <p title={'Total: ' + tarefas.length}>Passe o mouse aqui: o title veio de uma conta.</p>
        <p>Feitas: {0}. Aqui não aparece nada: {false}{null}{undefined}</p>
        <p style={{ color: '#1f7a8c', fontWeight: 600 }}>O style recebe um objeto.</p>
      </main>
      <Rodape />
    </>
  );
}
` },
            { nome: 'Saudacao.jsx', codigo: c`// Um componente: função com nome em maiúscula que devolve JSX
export default function Saudacao() {
  const hora = new Date().getHours();
  const periodo = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
  const dia = new Date().toLocaleDateString('pt-BR', { weekday: 'long' });

  return (
    <header className="topo">
      <h1>{periodo}, Ana!</h1>
      <p>Hoje é {dia}.</p>
    </header>
  );
}
` },
            { nome: 'Rodape.jsx', codigo: c`export default function Rodape() {
  return (
    <footer className="rodape">
      <p>Trilha Tarefas · feito com React</p>
    </footer>
  );
}
` },
            { nome: 'index.css', codigo: c`body {
  margin: 0;
  font-family: system-ui, sans-serif;
  color: #1f2328;
}
main { padding: 8px 20px; }
.topo {
  padding: 16px 20px;
  background: #1f7a8c;
  color: #ffffff;
}
.topo h1 { margin: 0; font-size: 1.5rem; }
.topo p { margin: 4px 0 0; }
.rodape {
  padding: 8px 20px;
  border-top: 1px solid #d0d7de;
  color: #59636e;
  font-size: 0.9rem;
}
` },
            { nome: 'main.jsx', codigo: MAIN },
            { nome: 'index.html', codigo: INDEX_HTML },
          ],
          explain: c`O ´main.jsx´ só liga o React à ´div´ do ´index.html´ e desenha o ´App´. O ´App´ importa os outros dois sem chaves (são ´export default´) e sem extensão, e os usa como tags com maiúscula. A ´Saudacao´ calcula o período e o dia antes do ´return´ e só põe os valores entre chaves. No terceiro parágrafo, o ´{0}´ aparece, porque é um número, e ´{false}´, ´{null}´ e ´{undefined}´ somem. No ´style´, as chaves de fora são do JSX e as de dentro, do objeto, com as propriedades em camelCase (´fontWeight´).` },

        { id: 'react-01-l1-q1', type: 'quiz', nivel: 1, lang: 'jsx',
          refs: [R.componente('Capitalize'), R.jsx()],
          q: 'O componente do cabeçalho foi escrito com o nome em minúscula. O que aparece na tela?',
          code: c`function cabecalho() {
  return <h1>Tarefas</h1>;
}

export default function App() {
  return (
    <main>
      <cabecalho />
    </main>
  );
}`,
          options: [
            'O título Tarefas: o React acha a função pelo nome, com maiúscula ou minúscula',
            'Nada do cabeçalho: com minúscula, o React cria uma tag HTML `<cabecalho>` vazia e avisa no console',
            'Um erro de montagem: o JSX não aceita nome de tag que o HTML não conhece',
            'O texto "cabecalho" no lugar do componente, porque a tag não foi reconhecida',
          ],
          answer: 1,
          explain: c`No JSX, a primeira letra decide: minúscula é tag do HTML (´div´, ´header´), maiúscula é componente. ´<cabecalho />´ vira um elemento ´<cabecalho>´ vazio no DOM, e a função nem é chamada. A montagem não reclama, porque para o JSX é só mais uma tag; quem avisa é o React, no console: ´The tag <cabecalho> is unrecognized in this browser. If you meant to render a React component, start its name with an uppercase letter.´ A correção é ´function Cabecalho()´ e ´<Cabecalho />´.` },

        { id: 'react-01-l1-q2', type: 'quiz', nivel: 2, lang: 'jsx',
          refs: [R.chaves(), R.condicional()],
          q: 'O que aparece na tela, e no `title` do parágrafo?',
          code: c`export default function Resumo() {
  const nome = 'Ana';
  const tarefas = ['Pão', 'Luz', 'E-mail'];

  return (
    <p title={nome + ': ' + tarefas.length}>
      {nome} tem {tarefas.length} tarefas{null}{tarefas.length > 5}
    </p>
  );
}`,
          options: [
            '"Ana tem 3 tarefasnullfalse", e o title é "Ana: 3"',
            '"{nome} tem {tarefas.length} tarefas", e o title é "{nome}: {tarefas.length}"',
            '"Ana tem 3 tarefas", e o title é "Ana: 3"',
            '"Ana tem 3 tarefas", e o parágrafo fica sem title: atributo entre chaves não aceita uma conta',
          ],
          answer: 2,
          explain: c`Entre chaves, o JSX calcula a expressão: ´{nome}´ vale ´Ana´ e ´{tarefas.length}´ vale 3. ´{null}´ não aparece, e ´{tarefas.length > 5}´ é ´false´, que também não aparece. No atributo, as chaves aceitam qualquer expressão, inclusive a conta que monta ´Ana: 3´. O texto só sairia com as chaves e os nomes se fosse texto comum, fora de JSX.` },

        { id: 'react-01-l1-q3', type: 'quiz', nivel: 2, lang: 'jsx',
          refs: [R.jsx('single root element'), R.fragment()],
          q: 'Este App não monta: a montagem diz `Adjacent JSX elements must be wrapped in an enclosing tag.` Qual mudança resolve?',
          code: c`export default function App() {
  return (
    <h1>Tarefas</h1>
    <p>3 abertas</p>
  );
}`,
          options: [
            'Embrulhar as duas tags num Fragment, `<>` e `</>`, ou numa `<div>`',
            'Pôr um `;` depois do `</h1>`, para o JSX separar as duas tags',
            'Escrever dois `return`, um para cada tag, um depois do outro',
            'Trocar os parênteses do `return` por chaves, que agrupam as tags',
          ],
          answer: 0,
          explain: c`Cada tag do JSX vira uma chamada de função, e um ´return´ devolve um valor só: duas tags irmãs soltas não formam uma expressão. O Fragment agrupa as duas sem deixar nada no HTML; uma ´<div>´ também resolve, mas acrescenta um elemento na página. O ´;´ dentro dos parênteses continua sendo erro de sintaxe, o segundo ´return´ nunca rodaria, e chaves depois do ´return´ abririam um objeto, que não aceita tags.` },

        { id: 'react-01-l1-g1', type: 'lacuna', nivel: 2, lang: 'jsx',
          refs: [R.importar(), R.jsx(), R.chaves()],
          prompt: 'Complete o componente do cartão de contato, para ele montar sem erro e mostrar os dados do contato.',
          contexto: c`O componente é o export padrão do arquivo. Ele devolve três tags irmãs sem uma ´<div>´ em volta: o título com a classe ´nome´ e o nome do contato, o parágrafo e a caixa de marcar, que fecha sozinha. Na tela: "Bruno Lima", "4 tarefas abertas" e a caixa. O código preenchido monta sem erro.`,
          dicas: [
            'As lacunas seguem a tabela "No HTML / No JSX" da teoria: o jeito de exportar, a raiz, o nome do atributo da classe, o valor entre chaves e o fim de uma tag vazia.',
            'A raiz que não acrescenta elemento nenhum na página é o Fragment: veja como ela fecha, lá embaixo, e escreva a abertura que combina.',
            'Entre as chaves do título vai o caminho até o nome dentro do objeto `contato`. A caixa de marcar não tem tag de fechamento: no JSX, uma tag assim se fecha sozinha, como o `<Rodape />` da teoria.',
          ],
          code: c`{{0}} function CartaoDeContato() {
  const contato = { nome: 'Bruno Lima', email: 'bruno@exemplo.com', tarefas: 4 };

  return (
    {{1}}
      <h2 {{2}}="nome">{{{3}}}</h2>
      <p>{contato.tarefas} tarefas abertas</p>
      <input type="checkbox" aria-label={'Favoritar ' + contato.nome} {{4}}
    </>
  );
}`,
          answers: [['export default'], ['<>'], ['className'], ['contato.nome', "contato['nome']"], ['/>']],
          explain: c`´export default´ deixa o ´App´ importar o cartão sem chaves. O Fragment (´<>´ e ´</>´) é a raiz única das três tags, sem acrescentar um elemento. ´className´ é o ´class´ do HTML. Entre chaves, ´contato.nome´ é uma expressão, e o JSX mostra o valor dela. E a ´<input>´, que no HTML fica aberta, no JSX fecha com ´/>´.` },

        { id: 'react-01-l1-t1', type: 'tela', nivel: 3, stack: 'react',
          refs: [R.jsx(), R.importar(), R.chaves(), R.fragment(), R.comuns('className')],
          prompt: c`A página de tarefas antiga foi colada no ´App.jsx´ como veio do HTML, e não monta: rode os testes e veja o erro. Deixe ela em JSX e separe o cabeçalho:

- o ´App´ monta: uma raiz só (um Fragment, ´<>´ e ´</>´), toda tag fechada, o comentário no jeito do JSX e os atributos com os nomes do React;
- o cabeçalho vai para um componente próprio, no ´Cabecalho.jsx´, com ´export default´, e o ´App´ o usa como ´<Cabecalho />´;
- a data do cabeçalho deixa de ser fixa: é a de hoje, de ´new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })´, mostrada com chaves;
- o resumo conta as tarefas abertas da lista ´tarefas´ (as que têm ´feita: false´), também com chaves.

O ´index.css´ já tem os estilos das classes ´topo´, ´resumo´ e ´nova´.`,
          contexto: c`Os testes conferem a página desenhada: o ´<header>´ com o ´<h1>´ Tarefas e a data de hoje no formato do enunciado, com o dia da semana por extenso (como "segunda-feira, 7 de dezembro"); o parágrafo ´.resumo´ com "Você tem 3 tarefas abertas."; o campo com o rótulo Nova tarefa e o botão Adicionar. Eles também leem o console: o React aceita um ´class´ ou um ´for´ escrito como no HTML, mas avisa, e a página certa não deixa aviso. E, no código, conferem que o ´<header>´ está no ´Cabecalho.jsx´, que o ´App´ usa ´<Cabecalho />´ e que o número do resumo não está escrito à mão.`,
          dicas: [
            'Comece pelo primeiro erro de montagem e conserte um de cada vez: a linha e a coluna apontam onde o JSX deixou de fazer sentido. A tabela "No HTML / No JSX" da teoria tem todos os que aparecem aqui.',
            'O componente novo é uma função com nome em maiúscula, que devolve o `<header>` inteiro e sai do arquivo com `export default`. No `App`, ele entra com um `import` sem chaves e sem a extensão.',
            'A data e o número são valores de JS: calcule cada um numa `const` antes do `return` (a data, no componente do cabeçalho; as abertas, com `filter` e `length`) e ponha o nome da `const` entre chaves, no lugar do texto fixo.',
          ],
          arquivos: projeto(
            { nome: 'App.jsx', starter: HTML_COLADO, solucao: HTML_COLADO_APP },
            { nome: 'Cabecalho.jsx',
              starter: c`// O cabeçalho do app: escreva aqui o componente Cabecalho.
`,
              solucao: HTML_COLADO_CABECALHO },
          ),
          tests: c`${AVISOS}
const hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
const cabecalho = () => $('#root header');

test('o App monta e mostra o cabeçalho com o título', () => {
  ok($('#root').childElementCount, 'a página ficou vazia: confira em "Erros" o que o React avisou');
  const minuscula = [...$$('#root *')].find((el) => el.tagName.toLowerCase() === 'cabecalho');
  ok(!minuscula, 'o App usa <cabecalho />, com minúscula: no JSX, nome em minúscula é tag do HTML, e o React cria uma tag <cabecalho> vazia. O componente (e a função) começa com maiúscula: <Cabecalho />');
  const h = cabecalho();
  ok(h, 'não achei o <header> do cabeçalho na página');
  ok(within(h).queryByRole('heading', { level: 1, name: 'Tarefas' }), 'o cabeçalho precisa continuar com o <h1> Tarefas');
});

test('a data do cabeçalho é a de hoje, calculada no JS', () => {
  const h = cabecalho();
  ok(h, 'não achei o <header> do cabeçalho na página');
  const mostra = texto(h).replace(/^Tarefas\s*/, '');
  ok(texto(h).toLowerCase().includes(hoje.toLowerCase()), 'o cabeçalho mostra "' + mostra + '", e hoje é ' + hoje + ': calcule a data com o toLocaleDateString do enunciado e mostre a const entre chaves no JSX');
});

test('o resumo conta as tarefas abertas', () => {
  const p = $('#root .resumo');
  ok(p, 'não achei o parágrafo do resumo com a classe resumo');
  ok(texto(p) === 'Você tem 3 tarefas abertas.', 'o resumo diz "' + texto(p) + '": nos dados há 3 tarefas abertas (feita: false). Conte com tarefas.filter e mostre o número entre chaves');
  const fixo = ['App.jsx', 'Cabecalho.jsx'].find((nome) => /Você tem\s*\{?\s*3\b/.test(fonte(nome)));
  ok(!fixo, 'o 3 do resumo está escrito à mão no ' + fixo + ': conte as abertas da lista tarefas (com filter e length) numa const e mostre a const entre chaves, para o número acompanhar os dados');
});

test('o formulário continua, com o rótulo ligado ao campo', () => {
  ok(screen.queryByLabelText('Nova tarefa'), 'o campo precisa do rótulo Nova tarefa ligado a ele: o htmlFor do <label> igual ao id do campo');
  ok(screen.queryByRole('button', { name: 'Adicionar' }), 'falta o botão Adicionar');
});

test('sem aviso do React no console: className e htmlFor', () => {
  const aviso = avisoDoHtml();
  ok(!aviso, aviso);
});

test('o cabeçalho fica no Cabecalho.jsx, e o App o usa como tag', () => {
  const app = fonte('App.jsx'), cab = fonte('Cabecalho.jsx');
  ok(/<header\b/.test(cab), 'o Cabecalho.jsx ainda não tem o <header>: escreva ali o componente Cabecalho, que devolve o <header> inteiro e sai com export default');
  ok(!/\{\s*Cabecalho\s*\(/.test(app), 'o App chama {Cabecalho()} como função: use o componente como tag, <Cabecalho />. Chamado como função, ele não vira um componente, e o JSX dele vira parte do App');
  ok(/<Cabecalho\b/.test(app), 'o App não usa o <Cabecalho />: importe o componente do Cabecalho.jsx e use-o como tag, com maiúscula');
  ok(!/<header\b/.test(app), 'o App ainda escreve um <header>: ele fica só no Cabecalho.jsx, e o App usa <Cabecalho />');
});`,
          explain: c`No ´App´, o Fragment é a raiz das duas partes da página, o comentário vira ´{/* … */}´, a ´<input>´ fecha com ´/>´, e ´class´ e ´for´ viram ´className´ e ´htmlFor´. O ´Cabecalho´ calcula a data numa ´const´ e a mostra entre chaves; o ´App´ conta as abertas com ´tarefas.filter((t) => !t.feita).length´. Uma ´<div>´ como raiz também passa, assim como um ´Cabecalho´ com export nomeado (´export function Cabecalho´), importado com chaves, ou um import com a extensão (´'./Cabecalho.jsx'´). Com ´class´, a página até fica igual, mas o React avisa no console, e o teste lê esse aviso.` },
      ],
    },

    // ─────────────────────────────── Lição 2 ───────────────────────────────
    {
      id: 'react-01-l2', title: 'Props e children', minutes: 45,
      refs: [R.props(), R.listas(), R.pensar()],
      theory: c`
Um componente que mostra sempre a mesma coisa serve uma vez. Com **props**, o pai passa dados para o filho, escritos como atributos da tag:

´´´jsx
<CartaoDeLista nome="Casa" quantidade={4} cor="verde" />
´´´

- Texto vai entre aspas; qualquer outro valor (número, ´boolean´, objeto, função) vai entre chaves.
- Uma prop sem valor vale ´true´: ´<CartaoDeLista nome="Casa" destaque />´ é o mesmo que ´destaque={true}´.

### Receber as props

O React junta as props num objeto só e o passa como o primeiro parâmetro do componente. O jeito mais comum é desestruturar ali mesmo:

´´´jsx
export default function CartaoDeLista({ nome, quantidade, cor = 'azul' }) {
  return (
    <li className={'cartao-lista ' + cor}>
      <strong>{nome}</strong> · {quantidade} tarefas
    </li>
  );
}
´´´

- ´function CartaoDeLista(props)´, com ´props.nome´, funciona igual. O engano é escrever um parâmetro por prop, ´function CartaoDeLista(nome, quantidade)´: o ´nome´ recebe o objeto inteiro, e a tela quebra com ´Objects are not valid as a React child´.
- O valor padrão, ´cor = 'azul'´, vale quando a prop falta ou chega ´undefined´. Com ´null´, ´0´ ou ´''´, não: é a regra do valor padrão da desestruturação do JS.
- Props são só de leitura. No desenvolvimento, o React congela o objeto, e ´props.nome = 'x'´ lança ´Cannot assign to read only property 'nome' of object´. Para mostrar outra coisa, calcule numa variável nova.
- Um objeto inteiro passa numa prop só (´lista={lista}´) ou espalhado, uma prop por campo (´{...lista}´). Os dois servem: escolha o que deixa o componente mais fácil de ler.

### ´children´: o que vai entre as tags

O que você escreve entre a abertura e o fechamento de um componente chega numa prop chamada ´children´:

´´´jsx
function Lembrete({ titulo, children }) {
  return (
    <aside className="lembrete">
      <strong>{titulo}</strong>
      {children}
    </aside>
  );
}

<Lembrete titulo="Atenção">
  <p>Duas tarefas de Casa vencem hoje.</p>
</Lembrete>
´´´

O ´Lembrete´ não sabe o que vai dentro dele: ele é uma moldura, e quem usa decide o conteúdo. Se ele não puser ´{children}´ em lugar nenhum, o conteúdo some, sem erro.

### Uma lista de componentes: ´map´ e ´key´

Uma lista sai de um array com ´map´: um elemento por item. Cada elemento que o ´map´ devolve leva uma ´key´ única entre os irmãos, tirada dos dados:

´´´jsx
const listas = [
  { id: 'casa', nome: 'Casa', quantidade: 4, cor: 'verde' },
  { id: 'trabalho', nome: 'Trabalho', quantidade: 7 },
];

<ul className="listas">
  {listas.map((lista) => (
    <CartaoDeLista key={lista.id} nome={lista.nome} quantidade={lista.quantidade} cor={lista.cor} />
  ))}
</ul>
´´´

- A ´key´ vai no elemento que o ´map´ devolve: aqui, no ´<CartaoDeLista>´, e não no ´<li>´ de dentro dele.
- Sem ela, a tela aparece, mas o React avisa: ´Each child in a list should have a unique "key" prop.´ Ele usa a ´key´ para saber qual item é qual quando a lista muda; o módulo Estado, listas e formulários mostra o que dá errado sem ela, ou com o índice no lugar dela.
- O componente não recebe a ´key´: ´props.key´ é ´undefined´, e o React avisa. Se ele precisa do id, passe numa prop comum também.
- Arrow com chaves precisa de ´return´: ´listas.map((lista) => { <CartaoDeLista … /> })´ devolve uma lista de ´undefined´, e nada aparece. Com parênteses, o JSX é o valor devolvido.

### Compor a tela

O componente de cima guarda os dados e monta a tela com os outros, passando a cada um só o que ele usa:

´´´jsx
export default function Painel() {
  return (
    <>
      <Saudacao nome="Ana" />
      <Lembrete titulo="Atenção">
        <p>Duas tarefas de Casa vencem hoje.</p>
      </Lembrete>
      <ListaDeListas listas={listas} />
    </>
  );
}
´´´

Os dados descem: do ´Painel´ para a ´ListaDeListas´, e dela para cada ´CartaoDeLista´. Nenhum filho muda o que recebeu.
`,
      exercises: [
        { id: 'react-01-l2-x1', type: 'exemplo', nivel: 1, stack: 'react',
          refs: [R.props(), R.listas()],
          prompt: c`Props, valor padrão e ´children´ juntos. O ´App´ passa um parágrafo para dentro do ´Lembrete´ e desenha um ´CartaoDeLista´ para cada lista, com ´map´ e ´key´. Repare no cartão Trabalho: os dados não têm cor, e ele fica com a cor padrão.`,
          tela: [
            { nome: 'App.jsx', codigo: c`import Lembrete from './Lembrete';
import CartaoDeLista from './CartaoDeLista';

const listas = [
  { id: 'casa', nome: 'Casa', quantidade: 4, cor: 'verde' },
  { id: 'trabalho', nome: 'Trabalho', quantidade: 7 },
  { id: 'estudos', nome: 'Estudos', quantidade: 2, cor: 'roxo' },
];

export default function App() {
  return (
    <main>
      <h1>Minhas listas</h1>
      {/* o parágrafo chega no Lembrete como children */}
      <Lembrete titulo="Atenção">
        <p>Duas tarefas de <strong>Casa</strong> vencem hoje.</p>
      </Lembrete>
      <ul className="listas">
        {listas.map((lista) => (
          <CartaoDeLista
            key={lista.id}
            nome={lista.nome}
            quantidade={lista.quantidade}
            cor={lista.cor}
          />
        ))}
      </ul>
    </main>
  );
}
` },
            { nome: 'CartaoDeLista.jsx', codigo: c`// cor tem valor padrão: a lista Trabalho não traz cor e fica azul
export default function CartaoDeLista({ nome, quantidade, cor = 'azul' }) {
  return (
    <li className={'cartao-lista ' + cor}>
      <strong>{nome}</strong>
      <span>{quantidade} tarefas</span>
    </li>
  );
}
` },
            { nome: 'Lembrete.jsx', codigo: c`// children: o que vem entre <Lembrete> e </Lembrete>
export default function Lembrete({ titulo, children }) {
  return (
    <aside className="lembrete">
      <strong>{titulo}</strong>
      {children}
    </aside>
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
.lembrete {
  display: block;
  margin: 0 0 16px;
  padding: 10px 14px;
  border-left: 4px solid #bf8700;
  background: #fff8c5;
}
.lembrete p { margin: 4px 0 0; }
.listas {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.cartao-lista {
  display: grid;
  gap: 4px;
  padding: 12px;
  border: 1px solid #d0d7de;
  border-top: 6px solid;
  border-radius: 8px;
}
.azul { border-top-color: #0969da; }
.verde { border-top-color: #1a7f37; }
.roxo { border-top-color: #8250df; }
` },
            { nome: 'main.jsx', codigo: MAIN },
            { nome: 'index.html', codigo: INDEX_HTML },
          ],
          explain: c`O ´CartaoDeLista´ desestrutura as props no parâmetro e dá à ´cor´ o padrão ´'azul'´: na lista Trabalho, ´lista.cor´ é ´undefined´, e o padrão entra. O ´Lembrete´ não sabe o que mostra: o parágrafo escrito entre as tags chega em ´children´ e aparece onde ele pôs ´{children}´. No ´map´, a ´key´ vai no ´<CartaoDeLista>´, que é o elemento devolvido, e vem do ´id´ dos dados.` },

        { id: 'react-01-l2-q1', type: 'quiz', nivel: 1, lang: 'jsx',
          refs: [R.props('Specifying a default value for a prop')],
          q: 'Com o componente abaixo, quais usos mostram a etiqueta cinza?',
          code: c`function Etiqueta({ texto, cor = 'cinza' }) {
  return <span className={'etiqueta ' + cor}>{texto}</span>;
}

<Etiqueta texto="Casa" />                 // 1
<Etiqueta texto="Casa" cor={undefined} /> // 2
<Etiqueta texto="Casa" cor={null} />      // 3
<Etiqueta texto="Casa" cor="" />          // 4`,
          options: [
            'Só o 1: qualquer valor escrito na tag, até `undefined`, troca o padrão',
            'O 1, o 3 e o 4: todo valor vazio usa o padrão',
            'Os quatro: o padrão vale sempre que a cor não é um texto com letras',
            'O 1 e o 2: o padrão só vale quando a prop falta ou chega `undefined`',
          ],
          answer: 3,
          explain: c`O valor padrão da desestruturação só entra no lugar de ´undefined´, e uma prop que falta chega ´undefined´. ´null´ e ´''´ são valores: no 3, a classe fica ´etiqueta null´; no 4, ´etiqueta ´. A documentação do React diz o mesmo: o padrão não vale para ´null´ nem para ´0´. Para tratar esses casos também, use ´??´ (só ´null´ e ´undefined´) ou ´||´ (qualquer valor falso) no corpo.` },

        { id: 'react-01-l2-q2', type: 'quiz', nivel: 2, lang: 'jsx',
          refs: [R.props('Passing JSX as children')],
          q: 'O que aparece na tela?',
          code: c`function Receita({ nome }) {
  return (
    <article>
      <h3>{nome}</h3>
    </article>
  );
}

export default function App() {
  return (
    <Receita nome="Bolo de cenoura">
      <p>3 cenouras e 2 xícaras de farinha</p>
    </Receita>
  );
}`,
          options: [
            'O nome Bolo de cenoura e, embaixo, os ingredientes: o que vem entre as tags entra sozinho',
            'Só o nome Bolo de cenoura: o parágrafo chega na prop `children`, e a Receita não a usa',
            'Só os ingredientes: o que vem entre as tags toma o lugar do que a Receita devolve',
            'Nada: com algo entre as tags, a Receita precisa receber `children`, senão a montagem falha',
          ],
          answer: 1,
          explain: c`O ´<p>´ entre ´<Receita>´ e ´</Receita>´ vira a prop ´children´, e só aparece onde o componente a puser. Esta ´Receita´ nem a desestrutura: o parágrafo some, sem erro e sem aviso. Para mostrar, ´function Receita({ nome, children })´ e ´{children}´ dentro do ´<article>´.` },

        { id: 'react-01-l2-g1', type: 'lacuna', nivel: 2, lang: 'jsx',
          refs: [R.props(), R.listas('Keeping list items in order with key')],
          prompt: 'Complete a lista de compras: o produto tem quantidade padrão, a seção mostra o que vem entre as tags, e cada produto vem do array.',
          contexto: c`Na tela: o título Mercado e a lista "Pão × 6" e "Leite × 1". O Leite não tem quantidade nos dados, e fica com 1. Cada ´<Produto>´ do ´map´ leva a ´key´ com o ´id´, e o código preenchido monta sem erro.`,
          dicas: [
            'Três lacunas estão nas desestruturações e no corpo da Secao; as outras duas, no `map`.',
            'O valor padrão entra na própria desestruturação, com `=`. O que vem entre `<Secao>` e `</Secao>` chega numa prop de nome fixo, que a Secao põe entre chaves.',
            'O método de array que transforma cada produto num elemento é o mesmo do JS. A prop especial que identifica cada item da lista não chega ao componente: ela é para o React.',
          ],
          code: c`function Produto({ nome, {{0}} }) {
  return (
    <li>
      {nome} × {quantidade}
    </li>
  );
}

function Secao({ titulo, {{1}} }) {
  return (
    <section>
      <h2>{titulo}</h2>
      {{{2}}}
    </section>
  );
}

const produtos = [
  { id: 'p1', nome: 'Pão', quantidade: 6 },
  { id: 'p2', nome: 'Leite' },
];

export default function ListaDeCompras() {
  return (
    <Secao titulo="Mercado">
      <ul>
        {produtos.{{3}}((p) => (
          <Produto {{4}}={p.id} nome={p.nome} quantidade={p.quantidade} />
        ))}
      </ul>
    </Secao>
  );
}`,
          answers: [['quantidade = 1'], ['children'], ['children'], ['map'], ['key']],
          explain: c`´quantidade = 1´ é o padrão para o Leite, que chega com ´quantidade´ ´undefined´. A ´<ul>´ escrita entre as tags da ´Secao´ chega em ´children´, e aparece onde ´{children}´ está. O ´map´ devolve um ´<Produto>´ por item, e a ´key´ com o ´id´ vai nele, o elemento que o ´map´ devolve.` },

        { id: 'react-01-l2-q3', type: 'quiz', nivel: 2, lang: 'jsx',
          refs: [R.listas('Rules of keys'), R.listas('Keeping list items in order with key')],
          q: 'O React avisa `Each child in a list should have a unique "key" prop.` Onde vai a `key`?',
          code: c`function ItemDeCompra({ nome }) {
  return <li>{nome}</li>;
}

export default function Compras({ itens }) {
  return (
    <ul>
      {itens.map((item) => (
        <ItemDeCompra nome={item.nome} />
      ))}
    </ul>
  );
}`,
          options: [
            'No `<li>` do `ItemDeCompra`, `<li key={nome}>`, porque é ele que vira o item da lista',
            'No `<ul>`, `<ul key="compras">`: uma key para a lista toda',
            'No `<ItemDeCompra>` que o `map` devolve: `<ItemDeCompra key={item.id} nome={item.nome} />`',
            'Em lugar nenhum: a key só é necessária quando o `map` devolve um `<li>` direto',
          ],
          answer: 2,
          explain: c`O React confere a ´key´ nos elementos do array, e o array é o que o ´map´ devolveu: os ´<ItemDeCompra>´. O ´<li>´ de dentro do componente não está num array, e uma ´key´ nele não silencia o aviso. A ´key´ do ´<ul>´ não diz nada sobre os itens. E o ´ItemDeCompra´ não recebe a ´key´: se ele precisar do id, passe também numa prop comum.` },

        { id: 'react-01-l2-t1', type: 'tela', nivel: 2, stack: 'react',
          refs: [R.props('Passing JSX as children'), R.props('Specifying a default value for a prop')],
          prompt: c`O painel tem três cartões, e o ´Cartao´ ainda mostra sempre o mesmo título e nada dentro. O ´App.jsx´, somente leitura, já usa o cartão do jeito certo; escreva o ´Cartao.jsx´ para que ele:

- mostre no ´<h2>´ o ´titulo´ que recebeu;
- mostre, entre o título e o rodapé, o conteúdo escrito entre ´<Cartao>´ e ´</Cartao>´;
- mostre no rodapé (o ´<p className="rodape">´) o ´rodape´ que recebeu, ou "Sem observações" quando ele não vem.`,
          contexto: c`| Cartão | Conteúdo | Rodapé |
|---|---|---|
| Hoje | a lista com Pagar a conta de luz e Comprar pão | Sem observações |
| Amanhã | o parágrafo Marcar o dentista | 1 tarefa |
| Algum dia | nada | Nada planejado |

Os testes acham cada cartão pelo título (um ´<h2>´ dentro de um ´<section>´), conferem o conteúdo entre o título e o rodapé e o texto do ´.rodape´, e leem o console: um ´class´ no lugar de ´className´ faz o React avisar, e a página certa não deixa aviso.`,
          dicas: [
            'As props chegam num objeto só, o primeiro parâmetro da função: desestruture ali os nomes que o `App` usa nas tags.',
            'O conteúdo escrito entre as tags do componente chega numa prop de nome fixo, `children`. Ponha-a entre chaves no lugar em que ele deve aparecer.',
            'O "Sem observações" é o valor padrão da prop do rodapé: ele entra na própria desestruturação, com `=` depois do nome.',
          ],
          arquivos: projeto(
            { nome: 'Cartao.jsx',
              starter: c`// O cartão do painel. Por enquanto, ele mostra sempre
// o mesmo título e o mesmo rodapé, e nada dentro.
export default function Cartao() {
  return (
    <section className="cartao">
      <h2>Título</h2>
      <p className="rodape">Rodapé</p>
    </section>
  );
}
`,
              solucao: c`export default function Cartao({ titulo, rodape = 'Sem observações', children }) {
  return (
    <section className="cartao">
      <h2>{titulo}</h2>
      {children}
      <p className="rodape">{rodape}</p>
    </section>
  );
}
` },
            pronto('App.jsx', CARTAO_APP),
          ),
          tests: c`${AVISOS}
const cartao = (titulo) => screen.queryByRole('heading', { level: 2, name: titulo })?.closest('section') ?? null;
const vazia = 'a página ficou vazia. Se "Erros" diz "Objects are not valid as a React child", o Cartao recebeu as props como parâmetros separados: elas chegam num objeto só, o primeiro parâmetro, desestruturado com chaves';

test('cada cartão mostra o título que recebeu', () => {
  ok($('#root').childElementCount && $('#root section'), vazia);
  ok(!screen.queryAllByRole('heading', { name: 'Título' }).length, 'ainda há cartão com o título fixo "Título": o <h2> mostra a prop titulo');
  for (const t of ['Hoje', 'Amanhã', 'Algum dia']) ok(cartao(t), 'não achei o cartão ' + t + ': um <section> com o <h2> ' + t);
});

test('o conteúdo entre as tags aparece no cartão, entre o título e o rodapé', () => {
  const hoje = cartao('Hoje'), amanha = cartao('Amanhã');
  ok(hoje && amanha, 'não achei os cartões Hoje e Amanhã');
  ok(within(hoje).queryAllByRole('listitem').length === 2, 'o cartão Hoje não mostra a lista escrita entre <Cartao> e </Cartao>: ela chega na prop children, e o Cartao a põe entre chaves');
  ok(within(amanha).queryByText('Marcar o dentista'), 'o cartão Amanhã não mostra o parágrafo Marcar o dentista, que chega em children');
  const h2 = hoje.querySelector('h2'), ul = hoje.querySelector('ul'), rodape = hoje.querySelector('.rodape');
  ok(rodape, 'o cartão Hoje perdeu o rodapé <p className="rodape">');
  const depois = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  ok(depois(h2, ul) && depois(ul, rodape), 'no cartão Hoje, a lista precisa ficar entre o título e o rodapé');
});

test('o rodapé mostra o que veio, ou "Sem observações"', () => {
  for (const [t, esperado] of [['Amanhã', '1 tarefa'], ['Algum dia', 'Nada planejado'], ['Hoje', 'Sem observações']]) {
    const c = cartao(t);
    ok(c, 'não achei o cartão ' + t);
    const r = c.querySelector('.rodape');
    ok(r, 'o cartão ' + t + ' perdeu o rodapé <p className="rodape">');
    const visto = texto(r);
    ok(!(t === 'Hoje' && visto === ''), 'o rodapé do cartão Hoje está vazio: o App não passa rodape para ele, e a prop chega undefined. Dê a ela o valor padrão "Sem observações" na desestruturação');
    ok(visto === esperado, 'o rodapé do cartão ' + t + ' mostra "' + visto + '", e o esperado é "' + esperado + '"');
  }
});

test('sem aviso do React no console: className', () => {
  const aviso = avisoDoHtml();
  ok(!aviso, aviso);
});`,
          explain: c`O ´Cartao´ desestrutura as três props no parâmetro, e o ´rodape´ ganha o padrão ali mesmo: o cartão Hoje não passa ´rodape´, que chega ´undefined´ e vira "Sem observações". O ´{children}´ entre o ´<h2>´ e o rodapé mostra o que o ´App´ escreveu entre as tags; no cartão Algum dia, que não tem nada entre elas, ele não desenha nada. ´function Cartao(props)´ com ´props.rodape ?? 'Sem observações'´ também passa.` },

        { id: 'react-01-l2-t2', type: 'tela', nivel: 3, stack: 'react',
          refs: [R.props(), R.listas(), R.pensar(), R.importar()],
          prompt: c`A tela de tarefas tem três componentes, cada um no seu arquivo, e nenhum recebe nada ainda. As tarefas estão no ´dados.js´, que o ´App´ já importa, e só ele: os outros recebem tudo por props. Ligue as partes com props:

- o ´Cabecalho´ recebe ´titulo´ e ´total´, e mostra o título no ´<h1>´ e, num parágrafo, "N tarefas". O ´App´ passa ´titulo="Minhas tarefas"´ e o total da lista;
- a ´ListaDeTarefas´ recebe ´tarefas´ e desenha, com ´map´, um ´ItemDeTarefa´ para cada uma, na ordem, com a ´key´ no ´id´;
- o ´ItemDeTarefa´ recebe ´titulo´ e ´lista´ e mostra os dois. A ´lista´ tem o padrão "Sem lista", para a tarefa que não tem.`,
          contexto: c`Os testes conferem a página: o ´<h1>´ Minhas tarefas e "4 tarefas" no ´<header>´; quatro ´<li>´ na ´<ul>´, cada um começando pelo título da tarefa, na ordem dos dados; e, no ´<span className="etiqueta">´ de cada item, a lista dele: Casa, Trabalho, Sem lista (Comprar pão) e Estudos. Eles também leem o console, onde o React avisa de uma ´key´ que falta ou se repete e de um ´class´ no lugar de ´className´: a página certa não deixa aviso. E, no código, conferem que o ´App´ usa ´<Cabecalho>´ e ´<ListaDeTarefas>´, que a lista desenha cada tarefa com um ´<ItemDeTarefa>´ e que só o ´App´ importa o ´dados.js´.`,
          dicas: [
            'Siga os dados de cima para baixo: primeiro o que o `App` passa em cada tag, depois o que cada componente desestrutura e mostra. O total é uma propriedade do array de tarefas.',
            'Na `ListaDeTarefas`, o `map` vai entre chaves dentro da `<ul>` e devolve um `<ItemDeTarefa>` por tarefa. Se a lista sair vazia, confira se a arrow devolve o JSX: com chaves, ela precisa de `return`.',
            'A `key` fica na tag `<ItemDeTarefa>` de dentro do `map`, com o `id` da tarefa, ao lado do `titulo` e da `lista`. O "Sem lista" é o valor padrão da `lista`, na desestruturação do `ItemDeTarefa`.',
          ],
          arquivos: projeto(
            { nome: 'App.jsx', starter: LISTA_APP_INICIO,
              solucao: c`import Cabecalho from './Cabecalho';
import ListaDeTarefas from './ListaDeTarefas';
import { tarefas } from './dados';

export default function App() {
  return (
    <>
      <Cabecalho titulo="Minhas tarefas" total={tarefas.length} />
      <main>
        <ListaDeTarefas tarefas={tarefas} />
      </main>
    </>
  );
}
` },
            { nome: 'Cabecalho.jsx',
              starter: c`export default function Cabecalho() {
  return (
    <header className="topo">
      <h1>Título</h1>
    </header>
  );
}
`,
              solucao: c`export default function Cabecalho({ titulo, total }) {
  return (
    <header className="topo">
      <h1>{titulo}</h1>
      <p>{total} tarefas</p>
    </header>
  );
}
` },
            { nome: 'ListaDeTarefas.jsx',
              starter: c`import ItemDeTarefa from './ItemDeTarefa';

export default function ListaDeTarefas() {
  return (
    <ul className="tarefas">
      <ItemDeTarefa />
    </ul>
  );
}
`,
              solucao: c`import ItemDeTarefa from './ItemDeTarefa';

export default function ListaDeTarefas({ tarefas }) {
  return (
    <ul className="tarefas">
      {tarefas.map((tarefa) => (
        <ItemDeTarefa key={tarefa.id} titulo={tarefa.titulo} lista={tarefa.lista} />
      ))}
    </ul>
  );
}
` },
            { nome: 'ItemDeTarefa.jsx',
              starter: c`export default function ItemDeTarefa() {
  return (
    <li className="tarefa">
      <span>Tarefa</span>
      <span className="etiqueta">Lista</span>
    </li>
  );
}
`,
              solucao: c`export default function ItemDeTarefa({ titulo, lista = 'Sem lista' }) {
  return (
    <li className="tarefa">
      <span>{titulo}</span>
      <span className="etiqueta">{lista}</span>
    </li>
  );
}
` },
            pronto('dados.js', LISTA_DADOS),
          ),
          tests: c`${AVISOS}
${IMPORTADOS}
const TAREFAS = [
  ['Pagar a conta de luz', 'Casa'],
  ['Responder o e-mail da Ana', 'Trabalho'],
  ['Comprar pão', 'Sem lista'],
  ['Estudar props', 'Estudos'],
];
const lista = () => $('#root ul');
const itens = () => (lista() ? [...lista().querySelectorAll('li')] : []);
const vazia = 'a página ficou vazia: confira em "Erros" o que o React avisou. Se ele fala de "reading \'map\'", a ListaDeTarefas não recebeu as tarefas: no App, passe tarefas={tarefas}';

test('o cabeçalho mostra o título e o total', () => {
  ok($('#root').childElementCount, vazia);
  const h = $('#root header');
  ok(h, 'não achei o <header> do Cabecalho');
  const h1 = h.querySelector('h1');
  ok(within(h).queryByRole('heading', { level: 1, name: 'Minhas tarefas' }), 'o <h1> do cabeçalho mostra "' + (h1 ? texto(h1) : '') + '": ele mostra a prop titulo, e o App passa titulo="Minhas tarefas"');
  ok(texto(h).includes('4 tarefas'), 'o cabeçalho precisa mostrar "4 tarefas": o App passa o total (o tamanho da lista de tarefas), e o Cabecalho o mostra entre chaves');
});

test('a lista tem um item por tarefa, na ordem dos dados', () => {
  ok($('#root').childElementCount, vazia);
  ok(lista(), 'não achei a <ul> da ListaDeTarefas');
  const li = itens();
  ok(li.length, 'a lista está vazia: o map devolve o JSX de cada item? Com chaves na arrow, ela precisa de return; com parênteses, o JSX já é o valor devolvido');
  ok(li.length === 4, 'a lista tem ' + li.length + ' item(ns), e são 4 tarefas: a ListaDeTarefas recebe tarefas e desenha um ItemDeTarefa para cada uma, com tarefas.map');
  li.forEach((el, i) => ok(texto(el).startsWith(TAREFAS[i][0]), 'o item ' + (i + 1) + ' mostra "' + texto(el) + '", e a tarefa ' + (i + 1) + ' é ' + TAREFAS[i][0] + ': passe o titulo de cada tarefa ao ItemDeTarefa'));
});

test('cada item mostra a lista dele, ou "Sem lista"', () => {
  const li = itens();
  ok(li.length === 4, 'a lista precisa dos 4 itens');
  li.forEach((el, i) => {
    const [titulo, nome] = TAREFAS[i];
    const etiqueta = el.querySelector('.etiqueta');
    ok(etiqueta, 'o item ' + titulo + ' perdeu a etiqueta <span className="etiqueta">');
    const visto = texto(etiqueta);
    ok(!(nome === 'Sem lista' && visto === ''), 'a etiqueta de Comprar pão está vazia: essa tarefa não tem lista, e a prop chega undefined. Dê à prop lista o valor padrão "Sem lista"');
    ok(visto === nome, 'a etiqueta de ' + titulo + ' mostra "' + visto + '", e o esperado é "' + nome + '"');
  });
});

test('sem aviso do React no console: uma key em cada item', () => {
  ok(itens().length === 4, 'a lista precisa dos 4 itens');
  const aviso = avisoDeKey('A key vai no <ItemDeTarefa> de dentro do map, o elemento que o map devolve, com o id da tarefa: key={tarefa.id}. No <li> de dentro do ItemDeTarefa, ela não conta');
  ok(!aviso, aviso);
});

test('cabeçalho, lista e item ficam cada um no seu componente', () => {
  const app = fonte('App.jsx'), listaJsx = fonte('ListaDeTarefas.jsx');
  ok(/<Cabecalho\b/.test(app) && !/<header\b/.test(app), 'o App escreve o <header> ele mesmo: o cabeçalho vem do Cabecalho, usado como <Cabecalho … />');
  ok(/<ListaDeTarefas\b/.test(app) && !/<ul\b/.test(app), 'o App escreve a <ul> ele mesmo: a lista vem da ListaDeTarefas, usada como <ListaDeTarefas … />');
  ok(/<ItemDeTarefa\b/.test(listaJsx) && !/<li\b/.test(listaJsx), 'a ListaDeTarefas escreve os <li> ela mesma: cada tarefa vem de um <ItemDeTarefa … /> dentro do map');
});

test('só o App importa o dados.js: o resto chega por props', () => {
  const recebe = { 'Cabecalho.jsx': 'o Cabecalho recebe o total na prop total', 'ListaDeTarefas.jsx': 'a ListaDeTarefas recebe a lista na prop tarefas', 'ItemDeTarefa.jsx': 'o ItemDeTarefa recebe titulo e lista' };
  for (const [arquivo, como] of Object.entries(recebe)) {
    ok(!importados(arquivo).includes('dados'), 'o ' + arquivo + ' importa o dados.js: só o App importa as tarefas, e elas descem por props (' + como + ', que o App passa)');
  }
});

test('sem aviso do React no console: className', () => {
  const aviso = avisoDoHtml();
  ok(!aviso, aviso);
});`,
          explain: c`Os dados descem: o ´App´ passa ´titulo´ e ´total={tarefas.length}´ ao ´Cabecalho´ e a lista inteira à ´ListaDeTarefas´, que desenha um ´<ItemDeTarefa>´ por tarefa, com a ´key´ no elemento que o ´map´ devolve. O ´ItemDeTarefa´ só mostra o que recebeu, e o padrão de ´lista´ cobre o Comprar pão, que não tem o campo. Espalhar a tarefa, ´<ItemDeTarefa key={tarefa.id} {...tarefa} />´, também passa: o item recebe ´id´, ´titulo´ e ´lista´ como props. Sem a ´key´, ou com ela só no ´<li>´ de dentro do item, a tela aparece igual, e o React avisa no console; o teste lê esse aviso. Um ´import { tarefas } from './dados'´ na ´ListaDeTarefas´ também desenharia a lista, mas pula as props, e ela só serviria para essa lista: o teste confere que só o ´App´ importa os dados.` },
      ],
    },

    // ─────────────────────────────── Lição 3 ───────────────────────────────
    {
      id: 'react-01-l3', title: 'Eventos e renderização condicional', minutes: 50,
      refs: [R.eventos(), R.condicional(), R.comuns('Event handler'), R.input()],
      theory: c`
Até aqui, a tela só mostra. Nesta lição, ela responde: um clique chama uma função, e o que aparece depende dos dados.

### Eventos: passe a função, não chame

´´´jsx
function BotaoDeSalvar() {
  function salvar() {
    console.log('Salvo!');
  }

  return <button type="button" onClick={salvar}>Salvar</button>;
}
´´´

- O nome do evento é camelCase, como as outras props: ´onClick´, ´onChange´, ´onSubmit´. Com ´onclick´, o React avisa (Invalid event handler property ´onclick´. Did you mean ´onClick´?) e o clique não faz nada.
- O ´onClick´ recebe uma **função**, que o React guarda e chama no clique. ´onClick={salvar}´ passa a função. ´onClick={salvar()}´ chama ´salvar´ na hora em que o React desenha o botão, sem clique nenhum (duas vezes no desenvolvimento, por causa do ´StrictMode´), e o ´onClick´ fica com o que ela devolveu: ´undefined´.
- Para mandar um valor junto, embrulhe numa arrow: ´onClick={() => curtir(comentario.id)}´. A arrow é a função passada; o ´curtir´ só roda dentro dela, no clique.
- A função recebe o evento como argumento. Num campo, o ´onChange´ roda a cada tecla (como o evento ´input´ do navegador), e o texto está em ´e.target.value´:

´´´jsx
<input aria-label="Seu apelido" onChange={(e) => console.log('Apelido:', e.target.value)} />
´´´

O ´alert´ não funciona na prévia da trilha: o iframe isolado ignora as janelas. Nos exemplos, as ações escrevem no console, que aparece embaixo da prévia.

### Funções que descem por props

Quem decide o que um clique faz costuma ser o pai, que tem os dados. O filho recebe a função numa prop com nome que começa por ´on´ ou, em português, por ´ao´ (´aoCurtir´, ´aoExcluir´), e só a chama:

´´´jsx
function Comentario({ autor, aoCurtir }) {
  return (
    <li>
      {autor} <button type="button" onClick={() => aoCurtir(autor)}>Curtir</button>
    </li>
  );
}

export default function Comentarios() {
  function curtir(autor) {
    console.log('Curtiu o comentário de ' + autor);
  }

  return (
    <ul>
      <Comentario autor="Ana" aoCurtir={curtir} />
      <Comentario autor="Bruno" aoCurtir={curtir} />
    </ul>
  );
}
´´´

O mesmo ´Comentario´ serve a qualquer pai: um curte, outro denuncia. Uma função também serve de critério: com ´<ListaDeComentarios filtro={(c) => c.curtidas > 0} />´, a lista desenha ´comentarios.filter(filtro)´. Por enquanto, as ações só escrevem no console; no módulo Estado, listas e formulários, elas mudam a tela.

### Mostrar ou não: ´&&´, ternário e retorno antecipado

O ´if´ não cabe nas chaves do JSX, mas as expressões que escolhem cabem:

´´´jsx
function Comentario({ autor, texto, curtidas, editado }) {
  return (
    <li className={editado ? 'comentario editado' : 'comentario'}>
      <strong>{autor}</strong> {editado ? '(editado)' : 'agora há pouco'}
      <p>{texto}</p>
      {curtidas > 0 && <span>{curtidas} curtidas</span>}
    </li>
  );
}
´´´

- ´condição && <JSX>´ mostra o JSX quando a condição é verdadeira, e nada quando ela é ´false´.
- ´condição ? a : b´ escolhe entre dois: dois textos, duas classes, dois blocos de JSX.
- Cuidado com número à esquerda do ´&&´. Com ´curtidas´ igual a 0, ´{curtidas && <span>…</span>}´ vale ´0´, e o React desenha o ´0´ na tela. Deixe o lado esquerdo ´true´ ou ´false´: ´curtidas > 0 && …´.

Quando o componente inteiro muda conforme os dados, um ´if´ antes do ´return´ resolve, com um retorno antecipado:

´´´jsx
function ListaDeComentarios({ comentarios }) {
  if (comentarios.length === 0) {
    return <p>Ninguém comentou ainda.</p>;
  }

  return <ul>…</ul>;
}
´´´

Para não desenhar nada, o componente devolve ´null´.
`,
      exercises: [
        { id: 'react-01-l3-x1', type: 'exemplo', nivel: 1, stack: 'react',
          refs: [R.eventos(), R.condicional()],
          prompt: c`Eventos e condições numa lista de comentários. Clique nos botões Curtir e digite no campo: cada chamada aparece no console, embaixo da prévia. Repare no comentário do Bruno, com 0 curtidas: nenhum número solto aparece. E na lista de arquivados, vazia: o retorno antecipado troca a lista pelo aviso.`,
          tela: [
            { nome: 'App.jsx', codigo: c`import ListaDeComentarios from './ListaDeComentarios';

const comentarios = [
  { id: 1, autor: 'Ana', texto: 'Comprei o pão e o leite.', curtidas: 3 },
  { id: 2, autor: 'Bruno', texto: 'Levo o lixo amanhã cedo.', curtidas: 0, editado: true },
];

export default function App() {
  // A ação fica no App: os filhos só avisam que o clique aconteceu
  function curtir(autor) {
    console.log('Curtiu o comentário de ' + autor);
  }

  return (
    <main>
      <h1>Comprar pão</h1>
      <label htmlFor="apelido">Seu apelido </label>
      {/* onChange roda a cada tecla; o texto está em e.target.value */}
      <input id="apelido" onChange={(e) => console.log('Apelido:', e.target.value)} />
      <ListaDeComentarios titulo="Comentários" comentarios={comentarios} aoCurtir={curtir} />
      <ListaDeComentarios titulo="Arquivados" comentarios={[]} aoCurtir={curtir} />
    </main>
  );
}
` },
            { nome: 'ListaDeComentarios.jsx', codigo: c`import Comentario from './Comentario';

export default function ListaDeComentarios({ titulo, comentarios, aoCurtir }) {
  // Retorno antecipado: sem comentários, o componente devolve só o aviso
  if (comentarios.length === 0) {
    return <p className="vazia">{titulo}: nenhum por aqui.</p>;
  }

  return (
    <section>
      <h2>{titulo}</h2>
      <ul className="comentarios">
        {comentarios.map((c) => (
          <Comentario key={c.id} {...c} aoCurtir={aoCurtir} />
        ))}
      </ul>
    </section>
  );
}
` },
            { nome: 'Comentario.jsx', codigo: c`export default function Comentario({ autor, texto, curtidas, editado, aoCurtir }) {
  return (
    <li className={editado ? 'comentario editado' : 'comentario'}>
      <strong>{autor}</strong>
      {/* ternário: um texto ou o outro */}
      <span className="quando">{editado ? ' (editado)' : ' agora há pouco'}</span>
      <p>{texto}</p>
      {/* && com true ou false à esquerda, nunca com o número sozinho */}
      {curtidas > 0 && <span className="curtidas">{curtidas} curtidas </span>}
      {/* uma função para o onClick: o React a chama no clique */}
      <button type="button" onClick={() => aoCurtir(autor)}>Curtir</button>
    </li>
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
h2 { margin: 16px 0 8px; font-size: 1.1rem; }
input { padding: 4px 8px; font: inherit; }
.comentarios {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.comentario {
  padding: 10px 12px;
  border: 1px solid #d0d7de;
  border-radius: 8px;
}
.editado { border-style: dashed; }
.comentario p { margin: 4px 0 8px; }
.quando, .curtidas, .vazia { color: #59636e; font-size: 0.9rem; }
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
          explain: c`O ´App´ define o que o clique faz (´curtir´) e passa a função para baixo, até o botão de cada ´Comentario´, que a chama numa arrow com o autor. O campo escreve no console a cada tecla, com o texto de ´e.target.value´. No comentário do Bruno, ´curtidas > 0´ é ´false´, e nada aparece; com ´{curtidas && …}´, apareceria um ´0´. O ternário escolhe o texto e a classe do comentário editado. A lista de arquivados recebe um array vazio, e o ´if´ antes do ´return´ devolve só o aviso.` },

        { id: 'react-01-l3-q1', type: 'quiz', nivel: 1, lang: 'jsx',
          refs: [R.eventos('Adding event handlers'), R.comuns('Event handler')],
          q: 'Qual destes botões avisa só quando alguém clica nele?',
          code: c`<button onClick={avisar('Salvo')}>A</button>
<button onClick={() => avisar('Salvo')}>B</button>
<button onClick="avisar('Salvo')">C</button>
<button onclick={() => avisar('Salvo')}>D</button>`,
          options: [
            'O A: com os parênteses, o React entende que é para chamar a função no clique',
            'O C: como no HTML, o texto do atributo vira o código que roda no clique',
            'O B e o D: o nome do evento vale com maiúscula ou minúscula',
            'Só o B: o `onClick` recebe uma função, que o React guarda e chama no clique',
          ],
          answer: 3,
          explain: c`O ´onClick´ espera uma função. O A chama ´avisar´ enquanto o React desenha o botão, sem clique, e o ´onClick´ recebe o que ela devolveu. O C passa um texto, e o clique lança ´Expected ´onClick´ listener to be a function, instead got a value of ´string´ type.´ O D usa o nome do HTML: o React avisa ´Invalid event handler property ´onclick´. Did you mean ´onClick´?´ e não liga nada. A arrow do B é a função; o ´avisar´ só roda dentro dela, no clique.` },

        { id: 'react-01-l3-q2', type: 'quiz', nivel: 2, lang: 'jsx',
          refs: [R.condicional('Logical AND operator (&&)'), R.condicional('Conditional (ternary) operator (? :)')],
          q: 'Com `<Titulo nome="Casa" pendentes={0} />`, que texto aparece no `<h2>`?',
          code: c`function Titulo({ nome, pendentes }) {
  return (
    <h2>
      {nome} {pendentes && <span>({pendentes})</span>}
      {pendentes > 0 ? ' ⚠' : ' ✓'}
    </h2>
  );
}`,
          options: [
            'Casa 0 ✓',
            'Casa ✓',
            'Casa (0) ✓',
            'Casa 0 ⚠',
          ],
          answer: 0,
          explain: c`´0 && …´ vale o próprio ´0´, porque o ´&&´ devolve o lado esquerdo quando ele é falso, e o React desenha números: aparece ´0´, sem os parênteses do ´<span>´, que nem chega a ser avaliado. O ternário usa a comparação ´pendentes > 0´, que é ´false´, e escolhe ´ ✓´. Para não mostrar nada com 0, deixe o lado esquerdo ´true´ ou ´false´: ´pendentes > 0 && …´.` },

        { id: 'react-01-l3-g1', type: 'lacuna', nivel: 2, lang: 'jsx',
          refs: [R.eventos(), R.condicional()],
          prompt: 'Complete a caixa de entrada: a classe muda com a mensagem lida, o botão só aparece nas novas e avisa a caixa, e uma caixa vazia mostra só o aviso.',
          contexto: c`A mensagem lida ganha a classe ´lida´, e a nova, ´nova´. O botão só aparece nas novas e, no clique, escreve "Lida: <texto>" no console, pela função ´marcar´ da caixa, que chega na prop ´aoMarcar´. Sem mensagens, a caixa devolve só o parágrafo. O código preenchido monta sem erro.`,
          dicas: [
            'Duas lacunas escolhem o que aparece (um operador entre duas opções, outro que mostra ou não), uma é o nome do evento, uma encerra a função mais cedo e a última é a função que desce para a mensagem.',
            'Entre duas classes, o operador é o ternário; para mostrar o botão ou nada, o operador lógico que só olha o lado direito quando o esquerdo é verdadeiro. O evento do clique vai em camelCase.',
            'Antes do return principal, a caixa vazia sai logo com o parágrafo. Para a mensagem, a prop recebe a função da própria caixa, a que escreve no console, do mesmo jeito que o `onClick` recebe uma função: sem chamá-la.',
          ],
          code: c`function Mensagem({ texto, lida, aoMarcar }) {
  return (
    <li className={lida {{0}} 'lida' : 'nova'}>
      {texto}
      {!lida {{1}} (
        <button type="button" {{2}}={() => aoMarcar(texto)}>Marcar como lida</button>
      )}
    </li>
  );
}

export default function CaixaDeEntrada({ mensagens }) {
  if (mensagens.length === 0) {
    {{3}} <p>Nenhuma mensagem.</p>;
  }

  function marcar(texto) {
    console.log('Lida: ' + texto);
  }

  return (
    <ul>
      {mensagens.map((m) => (
        <Mensagem key={m.id} texto={m.texto} lida={m.lida} aoMarcar={{{4}}} />
      ))}
    </ul>
  );
}`,
          answers: [['?'], ['&&'], ['onClick'], ['return'], ['marcar']],
          explain: c`O ternário escolhe entre as duas classes. ´!lida && (…)´ mostra o botão só nas novas: ´!lida´ já é ´true´ ou ´false´, então nenhum valor solto aparece. O ´onClick´ recebe uma arrow, que chama ´aoMarcar´ no clique. O ´return´ dentro do ´if´ encerra a caixa vazia mais cedo. E ´aoMarcar={marcar}´ passa a função; com ´marcar()´, ela rodaria ao desenhar, e a mensagem receberia ´undefined´.` },

        { id: 'react-01-l3-q3', type: 'quiz', nivel: 2,
          refs: [R.strictMode('Fixing bugs found by double rendering in development'), R.puros()],
          q: 'Um `console.log` no corpo do componente `ItemDeTarefa` aparece duas vezes para cada tarefa no console da prévia, e o de dentro do `onClick` aparece uma vez por clique. Por quê?',
          options: [
            'O React desenha cada componente duas vezes para comparar os resultados, e só escreve no DOM o que mudou',
            'No desenvolvimento, o `StrictMode` do `main.jsx` chama cada componente duas vezes; os handlers, não',
            'A lista tem uma `key` repetida, e o React desenha de novo cada item que repete a `key` de um irmão',
            'O console da prévia mostra cada linha duas vezes; no navegador de verdade, ela aparece uma vez só',
          ],
          answer: 1,
          explain: c`O ´<StrictMode>´ do ´main.jsx´ do Vite, só no desenvolvimento, chama duas vezes a função de cada componente: um componente puro devolve o mesmo JSX nas duas, e um que muda algo de fora enquanto desenha se denuncia. Os handlers de evento não precisam ser puros, e o React nunca os chama duas vezes. No build de produção, o corpo roda uma vez. Por isso nenhum teste da trilha conta quantas vezes um componente desenhou.` },

        { id: 'react-01-l3-t1', type: 'tela', nivel: 2, stack: 'react',
          refs: [R.eventos('Passing event handlers as props'), R.eventos('Adding event handlers'), R.input()],
          prompt: c`A barra de filtros tem três botões e um campo de busca, e nada acontece. O ´App´ já tem as funções que tratam cada ação, ´escolherFiltro´ e ´buscar´: por enquanto, elas só avisam, com a ´avisar´ do ´avisos.js´. No módulo Estado, listas e formulários, as mesmas funções vão mudar a lista. Ligue a barra a elas:

- o ´App´ passa ´escolherFiltro´ à ´BarraDeFiltros´ na prop ´aoEscolher´, e ´buscar´ na prop ´aoBuscar´;
- cada botão, no clique, chama ´aoEscolher´ com o nome do filtro em minúsculas: ´'todas'´, ´'abertas'´ ou ´'feitas'´;
- o campo, a cada tecla, chama ´aoBuscar´ com o texto que está nele;
- nada é avisado antes de um clique ou de uma tecla.

A ´BarraDeFiltros´ não importa o ´avisos.js´: ela só chama as funções que recebe. O ´avisos.js´ faz o papel de uma biblioteca de avisos (os "toasts" dos apps): ´avisar(texto)´ mostra a mensagem num balão no canto da tela. Ele vem pronto porque mexe no DOM direto, fora do React.`,
          contexto: c`| Ação | Aviso no balão |
|---|---|
| clique em Abertas | Filtro: abertas |
| clique em Feitas | Filtro: feitas |
| clique em Todas | Filtro: todas |
| digitar "pão" no campo | Busca: pão |

Os testes leem o texto do balão (o ´.aviso´): vazio antes de qualquer ação, e o da tabela depois de cada uma, feita com o ´userEvent´. Eles também leem o console: um ´onclick´ com o nome do HTML faz o React avisar, e a página certa não deixa aviso. E, no código, conferem que a ´BarraDeFiltros´ não importa o ´avisos.js´.`,
          dicas: [
            'No App, cada função vai para a barra como qualquer outra prop: entre chaves e sem parênteses (com eles, você passaria o que ela devolve). Na BarraDeFiltros, receba as duas na desestruturação.',
            'O `onClick` recebe uma função, que o React chama no clique. Como cada botão precisa mandar o nome do seu filtro, a função dele é uma arrow sem parâmetros que chama a `aoEscolher` com esse nome.',
            'O `onChange` do campo também recebe uma função, e o React a chama com o evento: o texto do campo está no `value` do elemento que disparou o evento, o `e.target`. É esse texto que vai para a `aoBuscar`.',
          ],
          arquivos: projeto(
            { nome: 'BarraDeFiltros.jsx',
              starter: c`// Os botões de filtro e o campo de busca. Por enquanto, nada acontece.
export default function BarraDeFiltros() {
  return (
    <div className="barra">
      <button type="button">Todas</button>
      <button type="button">Abertas</button>
      <button type="button">Feitas</button>
      <input type="search" aria-label="Buscar tarefas" placeholder="Buscar" />
    </div>
  );
}
`,
              solucao: c`export default function BarraDeFiltros({ aoEscolher, aoBuscar }) {
  return (
    <div className="barra">
      <button type="button" onClick={() => aoEscolher('todas')}>Todas</button>
      <button type="button" onClick={() => aoEscolher('abertas')}>Abertas</button>
      <button type="button" onClick={() => aoEscolher('feitas')}>Feitas</button>
      <input
        type="search"
        aria-label="Buscar tarefas"
        placeholder="Buscar"
        onChange={(e) => aoBuscar(e.target.value)}
      />
    </div>
  );
}
` },
            { nome: 'App.jsx', starter: BARRA_APP_INICIO,
              solucao: c`import { avisar } from './avisos';
import BarraDeFiltros from './BarraDeFiltros';

export default function App() {
  function escolherFiltro(filtro) {
    avisar('Filtro: ' + filtro);
  }

  function buscar(texto) {
    avisar('Busca: ' + texto);
  }

  return (
    <main>
      <h1>Tarefas</h1>
      <BarraDeFiltros aoEscolher={escolherFiltro} aoBuscar={buscar} />
    </main>
  );
}
` },
            pronto('avisos.js', AVISOS_JS),
          ),
          tests: c`${AVISOS}
${IMPORTADOS}
const aviso = () => ($('.aviso')?.textContent ?? '').trim();
const botao = (nome) => screen.queryByRole('button', { name: nome });
const campo = () => screen.queryByRole('searchbox', { name: 'Buscar tarefas' });

test('nada é avisado antes de um clique', () => {
  ok(botao('Todas') && botao('Abertas') && botao('Feitas') && campo(), 'a barra precisa continuar com os botões Todas, Abertas e Feitas e o campo Buscar tarefas');
  ok(aviso() === '', 'antes de qualquer clique já apareceu o aviso "' + aviso() + '": o onClick (ou o onChange) recebeu a função já chamada, com os parênteses, e ela rodou quando o React desenhou a barra. Passe uma função, que chama a do App só no clique');
});

test('cada botão avisa o App com o filtro dele', async () => {
  for (const [nome, filtro] of [['Abertas', 'abertas'], ['Feitas', 'feitas'], ['Todas', 'todas']]) {
    const antes = aviso();
    await userEvent.click(botao(nome));
    const depois = aviso();
    ok(depois !== antes, 'o clique em ' + nome + ' não mudou o aviso: o botão precisa de onClick, com C maiúsculo, com uma função que chama a aoEscolher que a BarraDeFiltros recebe do App (o App passa escolherFiltro na prop aoEscolher)');
    ok(!depois.includes('[object'), 'a aoEscolher recebeu o evento do clique, e não o filtro: o onClick passa o evento para a função que recebeu. Dê a ele uma arrow que chama a aoEscolher com "' + filtro + '"');
    ok(depois === 'Filtro: ' + filtro, 'depois do clique em ' + nome + ', o aviso é "' + depois + '": a aoEscolher recebe o nome do filtro em minúsculas, "' + filtro + '"');
  }
});

test('a busca avisa o texto a cada tecla', async () => {
  const c = campo();
  ok(c, 'não achei o campo Buscar tarefas');
  const antes = aviso();
  await userEvent.type(c, 'pão');
  const depois = aviso();
  ok(depois !== antes, 'digitar no campo não mudou o aviso: o campo precisa de onChange, com uma função que chama a aoBuscar recebida do App (o App passa buscar na prop aoBuscar)');
  ok(!depois.includes('[object'), 'a aoBuscar recebeu o evento inteiro: o texto do campo está em e.target.value, e é ele que vai para a aoBuscar');
  ok(depois === 'Busca: pão', 'depois de digitar "pão", o aviso é "' + depois + '": a cada tecla, a aoBuscar recebe o texto inteiro do campo (e.target.value)');
});

test('a barra só chama as funções que recebe do App', () => {
  ok(!importados('BarraDeFiltros.jsx').includes('avisos'), 'a BarraDeFiltros importa o avisos.js: quem avisa é o App. A barra só chama as funções que recebe nas props aoEscolher e aoBuscar, e o App passa escolherFiltro e buscar');
});

test('sem aviso do React no console: onClick e onChange', () => {
  const aviso = avisoDoHtml();
  ok(!aviso, aviso);
});`,
          explain: c`O ´App´ passa as duas funções como props, sem chamá-las, e a ´BarraDeFiltros´ as recebe na desestruturação: ela não sabe o que cada ação faz, e por isso não importa o ´avisos.js´. Cada botão tem a sua arrow, que só chama ´aoEscolher´ no clique e manda o nome do filtro; o campo passa ´e.target.value´ a cada tecla. Uma lista de filtros com ´map´ (´[['Todas', 'todas'], …].map(([rotulo, valor]) => <button key={valor} onClick={() => aoEscolher(valor)}>{rotulo}</button>)´) também passa, assim como ´onInput´ no lugar de ´onChange´. Com ´onClick={aoEscolher('abertas')}´, o aviso aparece antes de qualquer clique; com ´onChange={aoBuscar}´, a função recebe o evento, e o aviso sai "Busca: [object Object]".` },

        { id: 'react-01-l3-t2', type: 'tela', nivel: 3, stack: 'react',
          refs: [R.condicional(), R.eventos('Passing event handlers as props'), R.listas(), R.props()],
          prompt: c`A tela de tarefas mostra uma lista só, com todas as tarefas, sem diferença entre as feitas e as abertas. As tarefas vêm do ´dados.js´, pronto. Faça a tela separar, marcar e agir:

- no ´App.jsx´, três listas no lugar da de agora: "Para fazer" (as tarefas que não estão feitas), "Feitas" e "Atrasadas" (as que têm ´atrasada: true´; com estes dados, nenhuma). Cada uma recebe o critério numa prop ´filtro´: uma função que recebe uma tarefa e devolve ´true´ para as que entram;
- a ´ListaDeTarefas´ mostra só as tarefas que passam no ´filtro´. Quando nenhuma passa, ela devolve o mesmo ´<section className="cartao">´ só com o título e o parágrafo "Nenhuma tarefa aqui.", sem a ´<ul>´;
- o ´<li>´ de uma tarefa feita leva a classe ´feita´ além de ´tarefa´ (o ´index.css´ risca);
- com comentários, o item mostra "N comentários" num ´<span className="comentarios">´. Sem nenhum, não mostra nada, nem um 0;
- as tarefas abertas têm um botão Concluir, que chama a ´concluir´ do ´App´ com a tarefa. Ela chega ao item numa prop ´aoConcluir´, passando pela lista. As feitas não têm o botão.

Só o ´App´ importa o ´dados.js´ e o ´avisos.js´: a lista e o item recebem tudo por props.`,
          contexto: c`| Tarefa | Feita | Comentários | Aparece em |
|---|---|---|---|
| Pagar a conta de luz | não | 2 | Para fazer, com "2 comentários" e Concluir |
| Comprar pão | sim | 0 | Feitas, riscada, sem número |
| Marcar o dentista | não | 0 | Para fazer, sem número, com Concluir |
| Responder o e-mail da Ana | sim | 3 | Feitas, riscada, com "3 comentários" |
| Estudar eventos | não | 4 | Para fazer, com "4 comentários" e Concluir |

Os testes acham cada lista pelo ´<h2>´ dentro do ´<section>´ e cada tarefa pelo começo do texto do ´<li>´. As feitas precisam estar riscadas (o ´text-decoration-line´ calculado), e nenhuma aberta. Antes de qualquer clique, o balão de aviso fica vazio; o clique no Concluir de Marcar o dentista mostra "Concluída: Marcar o dentista". Eles também leem o console: um ´class´ no lugar de ´className´ ou uma lista sem ´key´ fazem o React avisar, e a página certa não deixa aviso. E, no código, conferem que a lista e o item não importam o ´dados.js´ nem o ´avisos.js´.`,
          dicas: [
            'Comece pelo App: três `<ListaDeTarefas>`, cada uma com o seu `titulo` e o seu `filtro`, uma arrow que recebe a tarefa e devolve a condição. Depois, na lista, o `map` passa a andar só pelas tarefas que passam no filtro.',
            'Na lista, guarde as tarefas que passam numa `const`, antes do `return`; se ela estiver vazia, devolva logo o outro JSX, com o título e o aviso. No item, a classe sai de um ternário com `tarefa.feita`, e cada parte que só às vezes aparece (o número, o botão) é um `&&` com uma condição que dá `true` ou `false`.',
            'A `concluir` do App desce em duas etapas: o App a passa a cada lista na prop `aoConcluir`, e a lista a repassa a cada item. No botão, o `onClick` recebe uma arrow sem parâmetros que chama a `aoConcluir` com a tarefa do item.',
          ],
          arquivos: projeto(
            { nome: 'App.jsx',
              starter: c`import { avisar } from './avisos';
import Cabecalho from './Cabecalho';
import ListaDeTarefas from './ListaDeTarefas';
import { tarefas } from './dados';

export default function App() {
  function concluir(tarefa) {
    avisar('Concluída: ' + tarefa.titulo);
  }

  return (
    <>
      <Cabecalho titulo="Tarefas" />
      <main>
        <ListaDeTarefas titulo="Todas" tarefas={tarefas} />
      </main>
    </>
  );
}
`,
              solucao: c`import { avisar } from './avisos';
import Cabecalho from './Cabecalho';
import ListaDeTarefas from './ListaDeTarefas';
import { tarefas } from './dados';

export default function App() {
  function concluir(tarefa) {
    avisar('Concluída: ' + tarefa.titulo);
  }

  return (
    <>
      <Cabecalho titulo="Tarefas" />
      <main>
        <ListaDeTarefas
          titulo="Para fazer"
          tarefas={tarefas}
          filtro={(t) => !t.feita}
          aoConcluir={concluir}
        />
        <ListaDeTarefas
          titulo="Feitas"
          tarefas={tarefas}
          filtro={(t) => t.feita}
          aoConcluir={concluir}
        />
        <ListaDeTarefas
          titulo="Atrasadas"
          tarefas={tarefas}
          filtro={(t) => t.atrasada}
          aoConcluir={concluir}
        />
      </main>
    </>
  );
}
` },
            { nome: 'ListaDeTarefas.jsx',
              starter: c`import ItemDeTarefa from './ItemDeTarefa';

export default function ListaDeTarefas({ titulo, tarefas }) {
  return (
    <section className="cartao">
      <h2>{titulo}</h2>
      <ul className="tarefas">
        {tarefas.map((tarefa) => (
          <ItemDeTarefa key={tarefa.id} tarefa={tarefa} />
        ))}
      </ul>
    </section>
  );
}
`,
              solucao: c`import ItemDeTarefa from './ItemDeTarefa';

export default function ListaDeTarefas({ titulo, tarefas, filtro, aoConcluir }) {
  const visiveis = tarefas.filter(filtro);

  if (visiveis.length === 0) {
    return (
      <section className="cartao">
        <h2>{titulo}</h2>
        <p className="vazia">Nenhuma tarefa aqui.</p>
      </section>
    );
  }

  return (
    <section className="cartao">
      <h2>{titulo}</h2>
      <ul className="tarefas">
        {visiveis.map((tarefa) => (
          <ItemDeTarefa key={tarefa.id} tarefa={tarefa} aoConcluir={aoConcluir} />
        ))}
      </ul>
    </section>
  );
}
` },
            { nome: 'ItemDeTarefa.jsx',
              starter: c`export default function ItemDeTarefa({ tarefa }) {
  return (
    <li className="tarefa">
      <span>{tarefa.titulo}</span>
    </li>
  );
}
`,
              solucao: c`export default function ItemDeTarefa({ tarefa, aoConcluir }) {
  return (
    <li className={tarefa.feita ? 'tarefa feita' : 'tarefa'}>
      <span>{tarefa.titulo}</span>
      {tarefa.comentarios > 0 && <span className="comentarios">{tarefa.comentarios} comentários</span>}
      {!tarefa.feita && (
        <button type="button" onClick={() => aoConcluir(tarefa)}>Concluir</button>
      )}
    </li>
  );
}
` },
            pronto('Cabecalho.jsx', TELA_CABECALHO),
            pronto('dados.js', TELA_DADOS),
            pronto('avisos.js', AVISOS_JS),
          ),
          tests: c`${AVISOS}
${IMPORTADOS}
const aviso = () => ($('.aviso')?.textContent ?? '').trim();
const ABERTAS = ['Pagar a conta de luz', 'Marcar o dentista', 'Estudar eventos'];
const FEITAS = ['Comprar pão', 'Responder o e-mail da Ana'];
const COMENTARIOS = { 'Pagar a conta de luz': 2, 'Comprar pão': 0, 'Marcar o dentista': 0, 'Responder o e-mail da Ana': 3, 'Estudar eventos': 4 };
const TITULOS = Object.keys(COMENTARIOS);
const tituloDe = (titulo) => screen.queryByRole('heading', { level: 2, name: titulo });
const secao = (titulo) => tituloDe(titulo)?.closest('section') ?? null;
const itemDe = (titulo) => $$('#root li').find((li) => texto(li).startsWith(titulo)) ?? null;
const titulosEm = (sec) => [...sec.querySelectorAll('li')].map((li) => TITULOS.find((t) => texto(li).startsWith(t)) ?? texto(li));

test('as abertas em "Para fazer" e as feitas em "Feitas"', () => {
  ok($('#root').childElementCount, 'a página ficou vazia: confira em "Erros" o que o React avisou');
  for (const [titulo, esperadas] of [['Para fazer', ABERTAS], ['Feitas', FEITAS]]) {
    const sec = secao(titulo);
    ok(sec || !tituloDe(titulo), 'a lista ' + titulo + ' perdeu o <section className="cartao">: a ListaDeTarefas devolve o <h2> e a <ul> dentro dele');
    ok(sec, 'não achei a lista ' + titulo + ': no App, uma <ListaDeTarefas titulo="' + titulo + '" … />');
    const vistas = titulosEm(sec);
    ok(vistas.length < TITULOS.length, 'a lista ' + titulo + ' mostra todas as tarefas: a ListaDeTarefas recebe o filtro e desenha só as tarefas para as quais ele devolve true');
    ok(vistas.join() === esperadas.join(), 'a lista ' + titulo + ' mostra ' + (vistas.join(', ') || 'nada') + ', e o esperado é ' + esperadas.join(', '));
  }
});

test('uma lista sem tarefas mostra só o aviso', () => {
  const sec = secao('Atrasadas');
  ok(sec || !tituloDe('Atrasadas'), 'a lista Atrasadas, vazia, perdeu o <section className="cartao">: sem tarefas, a ListaDeTarefas devolve o mesmo <section>, só com o <h2> e o parágrafo "Nenhuma tarefa aqui."');
  ok(sec, 'não achei a lista Atrasadas: no App, uma <ListaDeTarefas titulo="Atrasadas" … /> com o filtro das que têm atrasada: true');
  ok(!sec.querySelector('li'), 'a lista Atrasadas mostra tarefas, e nenhuma tem atrasada: true: o filtro dela devolve tarefa.atrasada');
  ok(texto(sec).includes('Nenhuma tarefa aqui.'), 'a lista Atrasadas, vazia, precisa mostrar "Nenhuma tarefa aqui.": antes do return, confira se alguma tarefa passou no filtro');
  ok(!sec.querySelector('ul'), 'a lista Atrasadas mostra o aviso e também uma <ul> vazia: sem tarefas, a ListaDeTarefas devolve só o título e o aviso (um return antecipado, ou um ternário que escolhe entre o aviso e a <ul>)');
  for (const t of ['Para fazer', 'Feitas']) {
    const s = secao(t);
    ok(s && !texto(s).includes('Nenhuma tarefa aqui.'), 'a lista ' + t + ' tem tarefas e mostra "Nenhuma tarefa aqui.": o aviso só aparece quando nenhuma tarefa passa no filtro');
  }
});

test('as feitas aparecem riscadas, e as abertas não', () => {
  for (const t of [...ABERTAS, ...FEITAS]) {
    const li = itemDe(t);
    ok(li, 'não achei a tarefa ' + t);
    const riscada = css(li, 'text-decoration-line').includes('line-through');
    if (FEITAS.includes(t)) ok(riscada, 'a tarefa feita ' + t + ' não está riscada: o <li> dela leva a classe feita além de tarefa, escolhida com tarefa.feita');
    else ok(!riscada, 'a tarefa aberta ' + t + ' está riscada: só as feitas levam a classe feita');
    ok(li.classList.contains('tarefa'), 'o <li> de ' + t + ' perdeu a classe tarefa (ele tem "' + li.className + '"): a feita leva as duas, "tarefa feita", e a aberta, só "tarefa"');
  }
});

test('os comentários aparecem só quando há algum, sem um 0 solto', () => {
  for (const [t, n] of Object.entries(COMENTARIOS)) {
    const li = itemDe(t);
    ok(li, 'não achei a tarefa ' + t);
    const resto = texto(li).slice(t.length);
    if (n > 0) {
      ok(resto.includes(n + ' comentários'), 'a tarefa ' + t + ' tem ' + n + ' comentários, e o item não mostra "' + n + ' comentários"');
    } else {
      ok(!/\d/.test(resto), 'a tarefa ' + t + ' mostra um 0 solto: com comentarios igual a 0, o && devolve o próprio 0, e o React desenha o número. Deixe o lado esquerdo true ou false: tarefa.comentarios > 0 && …');
      ok(!resto.includes('comentários'), 'a tarefa ' + t + ' não tem comentários e mostra "comentários": essa parte só aparece com mais de 0');
    }
  }
});

test('Concluir só nas abertas, e o clique avisa o App', async () => {
  ok(aviso() === '', 'antes de qualquer clique já apareceu o aviso "' + aviso() + '": o onClick do Concluir recebeu a função já chamada, aoConcluir(tarefa), que rodou quando o React desenhou a lista. Passe uma arrow que a chama no clique');
  for (const t of FEITAS) {
    const li = itemDe(t);
    ok(li && !within(li).queryByRole('button', { name: 'Concluir' }), 'a tarefa feita ' + t + ' tem o botão Concluir: ele só aparece nas abertas');
  }
  for (const t of ABERTAS) {
    const li = itemDe(t);
    ok(li && within(li).queryByRole('button', { name: 'Concluir' }), 'a tarefa aberta ' + t + ' precisa do botão Concluir');
  }
  await userEvent.click(within(itemDe('Marcar o dentista')).getByRole('button', { name: 'Concluir' }));
  const a = aviso();
  ok(a !== '', 'o clique em Concluir não avisou nada: o App passa concluir a cada lista (na prop aoConcluir), a lista repassa a cada ItemDeTarefa, e o onClick do botão chama aoConcluir com a tarefa');
  ok(a !== 'Concluída: undefined', 'o aviso saiu "Concluída: undefined": a concluir do App recebeu outra coisa no lugar da tarefa (o evento do clique, ou só o título). Dê ao onClick uma arrow que chama aoConcluir(tarefa), com a tarefa inteira');
  ok(a === 'Concluída: Marcar o dentista', 'depois do clique no Concluir de Marcar o dentista, o aviso é "' + a + '"');
});

test('só o App importa os dados e os avisos: a lista e o item recebem por props', () => {
  for (const arquivo of ['ListaDeTarefas.jsx', 'ItemDeTarefa.jsx']) {
    const de = importados(arquivo);
    ok(!de.includes('avisos'), 'o ' + arquivo + ' importa o avisos.js: quem avisa é a concluir do App. Ela desce na prop aoConcluir, do App à lista e da lista ao item, e o botão só a chama');
    ok(!de.includes('dados'), 'o ' + arquivo + ' importa o dados.js: só o App importa as tarefas, e elas descem por props (a lista recebe tarefas, e o item, a tarefa dele)');
  }
});

test('sem aviso do React no console: className e uma key em cada item', () => {
  const html = avisoDoHtml();
  ok(!html, html);
  const key = avisoDeKey('A key vai no <ItemDeTarefa> de dentro do map, com o id da tarefa: key={tarefa.id}');
  ok(!key, key);
});`,
          explain: c`Cada ´ListaDeTarefas´ recebe o mesmo array e um critério diferente, e desenha ´tarefas.filter(filtro)´; com o resultado vazio, o ´if´ antes do ´return´ devolve o mesmo ´<section>´, só com o título e o aviso. No item, o ternário escolhe a classe, ´tarefa.comentarios > 0 && …´ nunca deixa um ´0´ solto, e ´!tarefa.feita && …´ mostra o botão só nas abertas. A ´concluir´ desce do ´App´ à lista e da lista ao item, e o botão a chama numa arrow, com a tarefa. Um ternário no JSX da lista (´{visiveis.length === 0 ? <p>…</p> : <ul>…</ul>}´) também passa, assim como a classe numa template string. Com ´{tarefa.comentarios && …}´, Comprar pão e Marcar o dentista mostram um ´0´; com ´onClick={aoConcluir(tarefa)}´, o balão mostra um aviso antes de qualquer clique.` },
      ],
    },

    // ─────────────────────────────── Lição 4 (opcional) ───────────────────────────────
    {
      id: 'react-01-l4', opcional: true, title: 'Criar o projeto com Vite', minutes: 15,
      refs: [R.doZero(), R.instalacao(), R.createRoot(), R.ferramentas()],
      theory: c`
As telas deste módulo imitam um projeto criado com o Vite, a ferramenta que a documentação do React indica para começar um app sem framework. O Create React App, que muitos tutoriais antigos usam, foi descontinuado pelo time do React. Para o projeto do módulo, você cria o seu.

### Criar e rodar

´´´sh
npm create vite@latest tarefas-react -- --template react
cd tarefas-react
npm install
npm run dev
´´´

- ´npm create vite@latest´ baixa e roda o criador de projetos do Vite. O ´--´ do meio entrega o ´--template react´ a ele, e não ao npm (no npm 7 em diante, ele é necessário). Sem o template, o criador pergunta o framework e a variante.
- ´react´ é o template em JavaScript; ´react-ts´ é o mesmo em TypeScript. O TypeScript com React é o assunto do módulo Tipando props e eventos.
- O Vite 8 pede o Node 20.19 ou o 22.12 em diante.
- ´npm run dev´ sobe o servidor de desenvolvimento em ´http://localhost:5173´. Ao salvar um arquivo, a página se atualiza sozinha.
- Com a extensão React Developer Tools (para Chrome, Firefox e Edge), o DevTools do navegador ganha a aba Components, que mostra a árvore de componentes da página e as props de cada um.

### O que vem na pasta

´´´text
tarefas-react/
  index.html        a página: a <div id="root"> e o <script> que carrega o src/main.jsx
  package.json      os scripts dev, build e preview, e as dependências
  vite.config.js    o Vite com o plugin do React
  public/           arquivos servidos como estão, como o ícone da aba
  src/
    main.jsx        cria a raiz do React e desenha o <App />
    App.jsx         o componente principal: o exemplo do template, para trocar
    App.css         os estilos do exemplo
    index.css       os estilos globais
    assets/         imagens importadas pelo código
´´´

Além desses, vêm alguns arquivos de configuração, como o ´.gitignore´ e o do linter, que confere o código.

- O ´index.html´ fica na raiz do projeto, e não em ´public/´: ele é a porta de entrada do Vite.
- O ´main.jsx´ é o mesmo das telas daqui, com o ´StrictMode´.
- O ´App.jsx´ do template tem um contador com ´useState´, assunto do módulo Estado, listas e formulários. Para o projeto, troque o conteúdo dele pelo seu, e apague o ´App.css´ e as imagens de ´src/assets´ que deixar de usar.
- Os componentes vão em ´src/components/´, um por arquivo. A partir do ´App.jsx´: ´import Cabecalho from './components/Cabecalho'´.

### Do desenvolvimento ao build

- ´npm run build´ gera a versão de produção em ´dist/´: o JSX vira JavaScript comum, tudo junto e comprimido, e o React vai no modo de produção, sem os avisos do console e sem a renderização dupla do ´StrictMode´.
- ´npm run preview´ serve a pasta ´dist/´, para você conferir antes de publicar.
`,
      exercises: [
        { id: 'react-01-l4-x1', type: 'exemplo', nivel: 1, stack: 'react',
          refs: [R.doZero(), R.createRoot()],
          prompt: c`Os arquivos do template ´react´ do Vite, enxugados: o ´App.jsx´ sem o contador e sem as imagens. O ´main.jsx´ e o ´index.html´ são os mesmos das telas do módulo. Repare que o ´App.jsx´ importa o seu próprio CSS, o ´App.css´, e o ´main.jsx´ importa o ´index.css´.`,
          tela: [
            { nome: 'App.jsx', codigo: c`import './App.css'

function App() {
  return (
    <>
      <h1>Tarefas</h1>
      <p className="dica">
        Edite <code>src/App.jsx</code> e salve: o Vite atualiza a página sozinho.
      </p>
    </>
  )
}

export default App
` },
            { nome: 'App.css', codigo: c`.dica {
  padding: 8px 12px;
  border-radius: 6px;
  background: #ddf4ff;
}
` },
            { nome: 'index.css', codigo: c`body {
  margin: 0;
  padding: 16px 20px;
  font-family: system-ui, sans-serif;
  color: #1f2328;
}
` },
            { nome: 'main.jsx', codigo: MAIN },
            { nome: 'index.html', codigo: c`<!-- No projeto do Vite, o index.html é a página inteira: o <head> com o
     <title> e, no <body>, esta div e o
     <script type="module" src="/src/main.jsx">.
     Aqui, a trilha monta o resto. -->
<div id="root"></div>
` },
          ],
          explain: c`O ´index.html´ só tem o lugar onde o React desenha. O ´main.jsx´ acha essa ´div´, cria a raiz com ´createRoot´ e desenha o ´App´ dentro do ´StrictMode´. O template escreve o ´App´ como ´function App()´ e exporta no fim, com ´export default App´: dá no mesmo que ´export default function App()´. E o template não usa ponto e vírgula; os exercícios da trilha usam, e o JavaScript aceita os dois jeitos.` },

        { id: 'react-01-l4-q1', type: 'quiz', nivel: 1,
          refs: [R.doZero('Vite'), R.instalacao()],
          q: 'Qual comando cria um projeto React com o Vite numa pasta nova, `tarefas-react`?',
          options: [
            '`npm install vite react tarefas-react`',
            '`npm create vite@latest tarefas-react -- --template react`',
            '`npx vite tarefas-react --react`',
            '`npm init react-app tarefas-react`',
          ],
          answer: 1,
          explain: c`´npm create vite@latest´ roda o criador de projetos do Vite, e o ´--´ entrega o ´--template react´ a ele (no npm 7 em diante). O ´npm install´ só instala pacotes na pasta em que você está, sem criar projeto. O ´npx vite´ sobe o servidor do Vite numa pasta que já tem um projeto. E o ´npm init react-app´ usa o Create React App, que foi descontinuado.` },

        { id: 'react-01-l4-q2', type: 'quiz', nivel: 1,
          refs: [R.createRoot(), R.strictMode()],
          q: 'No projeto que o Vite cria, o que faz o `src/main.jsx`?',
          options: [
            'Guarda as configurações do Vite, como a porta do servidor e os plugins',
            'É o componente principal da tela: é nele que você escreve as listas e os botões',
            'Pega a `<div id="root">` do `index.html`, cria a raiz do React e desenha o `<App />` dentro do `StrictMode`',
            'Só existe no desenvolvimento: o `npm run build` o troca pelo `index.html`',
          ],
          answer: 2,
          explain: c`O ´main.jsx´ é o ponto de partida do código: ´createRoot(document.getElementById('root'))´ liga o React à ´div´ do ´index.html´, e o ´render´ desenha o ´<App />´. As configurações do Vite ficam no ´vite.config.js´, e a tela é escrita a partir do ´App.jsx´. No build, o ´main.jsx´ continua sendo a entrada: ele vira o JavaScript que o ´index.html´ de ´dist/´ carrega.` },

        { id: 'react-01-l4-q3', type: 'quiz', nivel: 2,
          refs: [R.importar()],
          q: 'O projeto tem `src/App.jsx` e `src/components/Cabecalho.jsx`, que exporta `export default function Cabecalho()`. Qual linha, no `App.jsx`, importa o cabeçalho?',
          options: [
            '`import Cabecalho from \'./components/Cabecalho\'`',
            '`import Cabecalho from \'components/Cabecalho\'`',
            '`import { Cabecalho } from \'./components/Cabecalho\'`',
            '`import Cabecalho from \'./Cabecalho\'`',
          ],
          answer: 0,
          explain: c`O caminho começa na pasta do arquivo que importa: do ´src/App.jsx´, ´./components/Cabecalho´. Sem o ´./´, o Vite procura um pacote chamado ´components´ instalado, e a página não carrega. As chaves pedem um export com nome, e o arquivo só tem o ´default´. E ´./Cabecalho´ procura o arquivo direto em ´src/´, onde ele não está.` },
      ],
    },
  ],
  project: {
    id: 'react-01-p',
    title: 'Tela do app de tarefas em React',
    brief: c`Monte, num projeto seu criado com o Vite, a tela do app de tarefas como componentes (´Cabecalho´, ´ListaDeTarefas´, ´ItemDeTarefa´) recebendo tudo por props, com botões que disparam ações passadas pelo pai. Ainda não há estado: a lista é fixa, num arquivo de dados, e as ações só avisam, no console ou com um ´alert´ (no seu navegador, ele funciona). No módulo Estado, listas e formulários, essas mesmas funções passam a mudar a tela.

Crie o projeto como na lição opcional Criar o projeto com Vite, rode ´npm run dev´ e deixe o console do navegador aberto: nenhum aviso do React pode sobrar lá. Quando terminar, cole os arquivos de ´src/´ na entrega desta página, um depois do outro, cada um com o nome dele num comentário.`,
    starter: c`tarefas-react/             npm create vite@latest tarefas-react -- --template react
  index.html               a <div id="root"> e o <title> do app
  src/
    main.jsx               como o Vite criou (StrictMode e o import do index.css)
    index.css              os estilos do app (pode aproveitar os dos módulos de CSS)
    App.jsx                importa os dados, guarda as funções das ações e monta a tela
    dados.js               novo: export const tarefas = [ … ], a lista fixa
    components/
      Cabecalho.jsx        o título, a data de hoje e o resumo
      Cartao.jsx           a moldura de cada lista, com titulo e children
      BarraDeFiltros.jsx   botões e busca que chamam funções do App
      ListaDeTarefas.jsx   titulo, tarefas, filtro e aoConcluir; vazia, avisa
      ItemDeTarefa.jsx     uma tarefa, com o botão Concluir

// src/dados.js: o começo
export const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', lista: 'Casa', feita: false, comentarios: 2 },
  { id: 2, titulo: 'Comprar pão', feita: true, comentarios: 0 },
  // …
];`,
    requirements: [
      'O projeto criado com `npm create vite@latest` e o template `react`, rodando com `npm run dev`; o `main.jsx` como o Vite criou, com o `StrictMode`, e o exemplo do template (o contador do `App.jsx`, o `App.css` e as imagens de `src/assets`) fora',
      'Um componente por arquivo em `src/components/`, cada um com `export default` e importado sem a extensão; no JSX, `className` e `htmlFor`, e nenhum aviso do React no console do navegador (nem de `key`)',
      '`src/dados.js` exporta uma lista fixa com pelo menos 6 tarefas (`id`, `titulo`, `feita`, `comentarios` e, em algumas, `lista`), com pelo menos uma sem `lista` e uma com 0 comentários; o `App` importa a lista e passa tudo para baixo por props, e nenhum componente muda o que recebeu',
      'O `Cabecalho` recebe o `titulo` e as tarefas, e mostra a data de hoje e quantas tarefas estão abertas e quantas estão feitas, calculadas antes do `return` e mostradas entre chaves',
      'A `ListaDeTarefas` recebe `titulo`, `tarefas`, `filtro` (uma função) e `aoConcluir`, mostra só as tarefas que passam no filtro, cada `ItemDeTarefa` com `key={tarefa.id}`, dentro de um `Cartao` que mostra o que recebe em `children`; sem nenhuma tarefa, um retorno antecipado mostra "Nenhuma tarefa aqui.". O `App` mostra pelo menos três listas com filtros diferentes, e uma delas fica vazia com os seus dados',
      'O `ItemDeTarefa` mostra a `lista` (com um valor padrão quando ela falta), fica riscado quando a tarefa está feita (`className` escolhido com ternário), mostra os comentários com `&&` sem nunca deixar um `0` solto, e tem um botão Concluir só nas abertas, que chama `aoConcluir(tarefa)`: a função do `App` avisa qual tarefa foi concluída',
      'A `BarraDeFiltros` tem os botões Todas, Abertas e Feitas e um campo de busca com rótulo, cujos `onClick` e `onChange` chamam funções recebidas do `App` (com o nome do filtro e com o `e.target.value`); nenhuma ação roda antes de um clique ou de uma tecla',
    ],
    stretch: [
      'Dois componentes pequenos num arquivo só (`Etiqueta` e `Contador` em `src/components/miudos.jsx`), com export nomeado e importados com chaves, ao lado dos de export padrão',
      'Rode `npm run build` e `npm run preview`: veja os arquivos de `dist/` e confira que, sem o modo de desenvolvimento, um `console.log` no corpo de um componente aparece uma vez só',
      'Instale a extensão React Developer Tools e, na aba Components, confira as props e a `key` de cada `ItemDeTarefa`',
      'O item inteiro clicável (um `onClick` no `<li>`, que avisa "Abrir: …") com o botão Concluir dentro: chame `e.stopPropagation()` no clique do botão, para ele não abrir a tarefa também',
    ],
  },
});
