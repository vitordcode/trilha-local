// Módulos "em breve" de Tailwind. Para liberar um deles, peça ao Claude para escrever um
// módulo TS nesta pasta com defineModule, no mesmo formato dos módulos já convertidos (m00 a m07).
import { planejados } from '../../helpers.ts';
import type { PlannedModule } from '../../schema.ts';
const planned: Omit<PlannedModule, 'tecnologia' | 'planned'>[] = [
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
    project: { title: 'Kit de componentes do app', brief: 'Crie um pequeno kit (´Botao´, ´Card´, ´Campo´, ´Etiqueta´) com variantes e tema escuro, e troque todas as classes repetidas do app de tarefas por esses componentes.' },
  },
];
export const PLANEJADOS_TAILWIND: PlannedModule[] = planejados('tailwind', planned);
