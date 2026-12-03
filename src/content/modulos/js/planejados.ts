// Módulos "em breve" de JavaScript. Para liberar um deles, peça ao Claude para escrever um
// módulo TS nesta pasta com defineModule, no mesmo formato dos módulos já convertidos (m00 a m07).
import { planejados } from '../../helpers.ts';
import type { PlannedModule } from '../../schema.ts';
const planned: Omit<PlannedModule, 'tecnologia' | 'planned'>[] = [
  {
    id: 'js-03', num: 3, title: 'Erros e módulos ESM',
    summary: 'Separar o código em arquivos e falhar de forma que dê para entender.',
    topics: [
      '´import´ e ´export´ (nomeado e default) para dividir um projeto em módulos',
      '´try/catch/finally´ e relançar erros com contexto (´cause´)',
      'Classes de erro próprias, como ´ValidationError´ para dados inválidos',
      'Erros em código assíncrono: ´await´ dentro de ´try´ e Promises rejeitadas',
      '´import()´ dinâmico para carregar código só quando preciso',
      'Organizar uma pasta ´src/´ com um arquivo de entrada',
    ],
    project: { title: 'Biblioteca de tarefas em módulos', brief: 'Quebre o código do resumo de tarefas em módulos (´tarefas.js´, ´filtros.js´, ´api.js´), com erros próprios para dados inválidos e uma entrada que trata tudo num só lugar.' },
  },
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
