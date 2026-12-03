// Módulos "em breve" de JavaScript. Para liberar um deles, peça ao Claude para escrever um
// módulo TS nesta pasta com defineModule, no mesmo formato dos módulos já convertidos (m00 a m07).
import { planejados } from '../../helpers.ts';
import type { PlannedModule } from '../../schema.ts';
const planned: Omit<PlannedModule, 'tecnologia' | 'planned'>[] = [
  {
    id: 'js-04', num: 4, title: 'Classes, Map e Set',
    summary: 'Modelar dados com classes e usar as coleções certas para cada problema.',
    topics: [
      '´class´ com campos, métodos e ´get´/´set´ para uma ´Tarefa´',
      'Campos privados ´#´ e métodos estáticos como fábrica',
      'Herança com ´extends´ e quando composição é melhor',
      '´Map´ para indexar tarefas por id sem varrer a lista inteira',
      '´Set´ para tags únicas e remover duplicatas',
      'Iterar com ´for...of´, ´entries()´ e ´Array.from´',
    ],
    project: { title: 'Repositório de tarefas em memória', brief: 'Crie uma classe ´RepositorioDeTarefas´ com ´Map´ por id, um ´Set´ de tags e métodos para adicionar, buscar, concluir e listar por tag, com testes simples no terminal.' },
  },
];
export const PLANEJADOS_JS: PlannedModule[] = planejados('js', planned);
