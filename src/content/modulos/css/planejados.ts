// Módulos "em breve" de HTML e CSS. Para liberar um deles, peça ao Claude para escrever um
// módulo TS nesta pasta com defineModule, no mesmo formato dos módulos já convertidos (m00 a m07).
import { planejados } from '../../helpers.ts';
import type { PlannedModule } from '../../schema.ts';
const planned: Omit<PlannedModule, 'tecnologia' | 'planned'>[] = [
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
    project: { title: 'App de tarefas responsivo', brief: 'Deixe a página do app de tarefas usável no celular, no tablet e no desktop: uma coluna no celular, duas no desktop, menu recolhido e tema escuro seguindo a preferência do sistema.' },
  },
];
export const PLANEJADOS_CSS: PlannedModule[] = planejados('css', planned);
