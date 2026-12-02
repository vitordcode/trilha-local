// Módulos "em breve" de HTML e CSS. Para liberar um deles, peça ao Claude para escrever um
// módulo TS nesta pasta com defineModule, no mesmo formato dos módulos já convertidos (m00 a m07).
import { c, definePlanned } from '../../helpers.ts';
import type { PlannedModule } from '../../schema.ts';
const planned: Omit<PlannedModule, 'tecnologia' | 'planned'>[] = [
  {
    id: 'css-01', num: 1, title: 'HTML semântico e formulários',
    summary: 'Marcar a página com os elementos certos e montar um formulário que funciona e é acessível.',
    topics: [
      '´header´, ´main´, ´nav´, ´section´ e ´footer´ na estrutura de uma página',
      '´label´ ligado ao ´input´ e os tipos de campo (´email´, ´date´, ´checkbox´)',
      'Validação nativa: ´required´, ´minlength´, ´pattern´ e mensagens do navegador',
      '´button´ versus ´a´: quando usar cada um',
      'Listas, ´fieldset´ e ´legend´ para agrupar campos',
      'Texto alternativo em imagens e ordem de foco com o teclado',
    ],
    project: { title: 'Página do app de tarefas', brief: c`Monte em HTML puro a página do app de tarefas: cabeçalho, lista, e um formulário de nova tarefa com título, prazo e prioridade, validado só com atributos nativos e navegável pelo teclado.` },
  },
  {
    id: 'css-02', num: 2, title: 'Flexbox e grid na prática',
    summary: 'Alinhar, distribuir e organizar elementos com os dois sistemas de layout do CSS.',
    topics: [
      '´display: flex´, ´gap´, ´justify-content´ e ´align-items´ numa barra de topo',
      '´flex-wrap´ e ´flex: 1´ para distribuir espaço entre itens',
      '´display: grid´ com ´grid-template-columns´ para um painel de cards',
      '´repeat(auto-fit, minmax())´ para colunas que se ajustam sozinhas',
      'Quando usar flex e quando usar grid',
      'Variáveis CSS (´--cor´) e o modelo de caixa com ´box-sizing´',
    ],
    project: { title: 'Layout do app de tarefas', brief: c`Estilize a página do app: barra de topo em flex, lista de tarefas com cards em grid que reorganizam as colunas conforme o espaço, e o formulário alinhado ao lado da lista.` },
  },
  {
    id: 'css-03', num: 3, title: 'Layout responsivo',
    summary: 'Fazer a mesma página funcionar bem do celular ao monitor largo.',
    topics: [
      'A meta tag ´viewport´ e a abordagem mobile first',
      '´@media (min-width)´ para mudar o layout em telas maiores',
      'Unidades relativas: ´rem´, ´%´, ´vw´ e ´clamp()´ para tipografia fluida',
      'Imagens flexíveis com ´max-width´ e ´srcset´',
      'Menu que vira botão no celular, só com HTML e CSS',
      'Testar tamanhos no DevTools e preferências como ´prefers-color-scheme´',
    ],
    project: { title: 'App de tarefas responsivo', brief: c`Deixe a página do app de tarefas usável no celular, no tablet e no desktop: uma coluna no celular, duas no desktop, menu recolhido e tema escuro seguindo a preferência do sistema.` },
  },
];
export const PLANEJADOS_CSS: PlannedModule[] = planned.map((m) =>
  definePlanned({ ...m, summary: c`${m.summary}`, topics: m.topics.map((t) => c`${t}`), tecnologia: 'css', planned: true }));
