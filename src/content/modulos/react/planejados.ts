// Módulos "em breve" de React. Para liberar um deles, peça ao Claude para escrever um
// módulo TS nesta pasta com defineModule, no mesmo formato dos módulos já convertidos (m00 a m07).
import { c, definePlanned } from '../../helpers.ts';
import type { PlannedModule } from '../../schema.ts';
const planned: Omit<PlannedModule, 'tecnologia' | 'planned'>[] = [
  {
    id: 'react-01', num: 1, title: 'Componentes, props e eventos',
    summary: 'Quebrar a tela em componentes e passar dados e ações de um para o outro.',
    topics: [
      'Componente como função que devolve JSX, com um arquivo por componente',
      'Props para dados e ´children´ para conteúdo aninhado',
      'Eventos: ´onClick´, ´onChange´ e funções passadas como prop',
      'Renderização condicional com ´&&´, ternário e retorno antecipado',
      'Compor componentes: ´Lista´, ´Item´ e ´Cabecalho´ numa tela',
      'Criar o projeto com Vite e a estrutura de pastas',
    ],
    project: { title: 'Tela do app de tarefas em React', brief: c`Monte a tela do app de tarefas como componentes (´Cabecalho´, ´ListaDeTarefas´, ´ItemDeTarefa´) recebendo tudo por props, com um botão que dispara uma ação passada pelo pai.` },
  },
  {
    id: 'react-02', num: 2, title: 'Estado, listas e formulários',
    summary: 'Fazer a tela reagir: estado local, listas com key e formulários controlados.',
    topics: [
      '´useState´ para o contador e para a lista de tarefas',
      'Atualizar estado sem mutar: adicionar, remover e alternar item',
      'Renderizar listas com ´map´ e escolher uma ´key´ estável',
      'Formulário controlado com ´value´, ´onChange´ e ´onSubmit´',
      'Estado derivado: filtrar a lista sem guardar uma cópia',
      'Subir o estado para o componente pai quando dois irmãos precisam dele',
    ],
    project: { title: 'Lista de tarefas interativa', brief: c`Faça o app de tarefas funcionar: adicionar por um formulário validado, marcar como feita, remover e filtrar por status, com o estado vivendo no componente certo.` },
  },
  {
    id: 'react-03', num: 3, title: 'useEffect e busca de dados',
    summary: 'Sincronizar o componente com o mundo de fora, principalmente buscar dados de uma API.',
    topics: [
      '´useEffect´ com array de dependências para buscar tarefas ao montar a tela',
      'Estados de carregando, erro e sucesso na interface',
      'Cancelar a busca antiga na função de limpeza do efeito',
      'Refazer a busca quando um filtro ou termo muda',
      'Quando não usar efeito: derivar valores direto na renderização',
      'Salvar no ´localStorage´ quando a lista muda',
    ],
    project: { title: 'App de tarefas com API', brief: c`Troque a lista fixa por dados vindos de uma API: mostre carregando e erro, refaça a busca ao trocar o filtro e ignore respostas antigas que chegam fora de ordem.` },
  },
  {
    id: 'react-04', num: 4, title: 'useRef, useReducer e Context',
    summary: 'Os hooks para foco e referências, estado com várias ações e dados compartilhados entre telas.',
    topics: [
      '´useRef´ para focar o campo de nova tarefa depois de adicionar',
      '´useReducer´ com ações (´adicionar´, ´alternar´, ´remover´) em vez de vários ´useState´',
      'Context para tema e usuário logado sem passar props por todo lado',
      'Provider próprio com um hook (´useTarefas()´) para consumir',
      'Quando Context é suficiente e quando ele causa renderizações demais',
      'Combinar ´useReducer´ e Context num estado global pequeno',
    ],
    project: { title: 'Estado global do app', brief: c`Mova as tarefas para um ´useReducer´ exposto por Context, adicione um tema claro/escuro compartilhado e o foco automático no campo de nova tarefa.` },
  },
  {
    id: 'react-05', num: 5, title: 'Custom hooks',
    summary: 'Extrair lógica repetida em hooks próprios, como useFetch, useDebounce e useLocalStorage.',
    topics: [
      '´useLocalStorage´ para guardar o tema e as tarefas entre visitas',
      '´useDebounce´ para esperar o usuário parar de digitar antes de buscar',
      '´useFetch´ com carregando, erro, dados e refazer a busca',
      '´useMediaQuery´ ou ´useOnline´ para reagir ao ambiente',
      'Regras dos hooks e quando extrair um hook novo',
      'Testar a lógica de um hook separada da tela',
    ],
    project: { title: 'Busca de tarefas com hooks próprios', brief: c`Crie uma caixa de busca de tarefas que usa ´useDebounce´ e ´useFetch´, guarde o último filtro com ´useLocalStorage´ e deixe a tela só com a parte visual.` },
  },
  {
    id: 'react-06', num: 6, title: 'Rotas com React Router',
    summary: 'Dividir o app em páginas com URL própria, parâmetros, layouts e rotas protegidas.',
    topics: [
      '´createBrowserRouter´, ´Link´ e ´NavLink´ para navegar sem recarregar',
      'Rota com parâmetro (´/tarefas/:id´) e ´useParams´ na página de detalhe',
      'Layout compartilhado com ´Outlet´ para cabeçalho e menu',
      'Rotas aninhadas e página de erro para endereço inexistente',
      'Rota protegida que redireciona quem não está logado',
      '´useSearchParams´ para guardar filtros na URL',
    ],
    project: { title: 'App de tarefas com páginas', brief: c`Divida o app em lista, detalhe da tarefa (com ´:id´), login e uma área protegida, com layout comum, filtros guardados na URL e uma página de 404.` },
  },
  {
    id: 'react-07', num: 7, title: 'Performance e acessibilidade',
    summary: 'Deixar o app rápido onde dói e usável por teclado e leitor de tela.',
    topics: [
      'Medir antes de otimizar com o Profiler do React DevTools',
      '´memo´, ´useMemo´ e ´useCallback´ só onde resolvem um problema real',
      '´lazy´ e ´Suspense´ para carregar páginas sob demanda',
      'Listas grandes: paginar ou virtualizar',
      'HTML semântico, ´aria-*´ só quando necessário e foco gerenciado em modais',
      'Checar contraste e navegação por teclado com Lighthouse e axe',
    ],
    project: { title: 'Revisão de performance e acessibilidade', brief: c`Passe o app de tarefas por uma auditoria: corrija o que o Lighthouse e o axe apontam, carregue as páginas com ´lazy´ e torne o modal de edição navegável pelo teclado.` },
  },
];
export const PLANEJADOS_REACT: PlannedModule[] = planned.map((m) =>
  definePlanned({ ...m, summary: c`${m.summary}`, topics: m.topics.map((t) => c`${t}`), tecnologia: 'react', planned: true }));
