// Módulos "em breve" de Tailwind. Para liberar um deles, peça ao Claude para escrever um
// módulo TS nesta pasta com defineModule, no mesmo formato dos módulos já convertidos (m00 a m07).
import { c, definePlanned } from '../../helpers.ts';
import type { PlannedModule } from '../../schema.ts';
const planned: Omit<PlannedModule, 'tecnologia' | 'planned'>[] = [
  {
    id: 'tailwind-01', num: 1, title: 'Utilitários, layout e responsivo',
    summary: 'Estilizar direto no JSX com classes utilitárias, inclusive em telas diferentes e em hover e foco.',
    topics: [
      'Espaçamento, tipografia e cores com ´p-4´, ´text-lg´ e ´bg-slate-100´',
      'Layout com ´flex´, ´grid´, ´gap-*´ e ´max-w-*´',
      'Prefixos responsivos (´md:´, ´lg:´) a partir do mobile first',
      'Estados com ´hover:´, ´focus:´, ´disabled:´ e ´group-hover:´',
      'Instalar o Tailwind no projeto Vite e ler a documentação de utilitários',
      'Valores arbitrários (´w-[420px]´) e quando preferir CSS comum',
    ],
    project: { title: 'App de tarefas com Tailwind', brief: c`Estilize o app de tarefas em React só com utilitários: barra de topo, cards de tarefa, formulário e botões com estados de hover e foco, adaptando para o celular e o desktop.` },
  },
  {
    id: 'tailwind-02', num: 2, title: 'Componentes reaproveitáveis e tema escuro',
    summary: 'Evitar classes repetidas com componentes e variantes, e suportar o tema escuro.',
    topics: [
      'Extrair um componente (´Botao´, ´Card´) em vez de copiar classes',
      'Variantes por prop (´primario´, ´perigo´) e combinar classes com ´clsx´ ou ´cva´',
      'Tema escuro com o prefixo ´dark:´ e um botão que alterna o tema',
      'Personalizar cores e espaçamentos no tema do Tailwind',
      '´@apply´ e quando evitá-lo',
      'Organizar classes longas e ordená-las com o plugin do Prettier',
    ],
    project: { title: 'Kit de componentes do app', brief: c`Crie um pequeno kit (´Botao´, ´Card´, ´Campo´, ´Etiqueta´) com variantes e tema escuro, e troque todas as classes repetidas do app de tarefas por esses componentes.` },
  },
];
export const PLANEJADOS_TAILWIND: PlannedModule[] = planned.map((m) =>
  definePlanned({ ...m, summary: c`${m.summary}`, topics: m.topics.map((t) => c`${t}`), tecnologia: 'tailwind', planned: true }));
