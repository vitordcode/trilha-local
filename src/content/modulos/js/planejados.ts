// Módulos "em breve" de JavaScript. Para liberar um deles, peça ao Claude para escrever um
// módulo TS nesta pasta com defineModule, no mesmo formato dos módulos já convertidos (m00 a m07).
import { c, definePlanned } from '../../helpers.ts';
import type { PlannedModule } from '../../schema.ts';
const planned: Omit<PlannedModule, 'tecnologia' | 'planned'>[] = [
  {
    id: 'js-01', num: 1, title: 'Funções, arrays e objetos no dia a dia',
    summary: 'As ferramentas de JS que aparecem em todo código de interface: map, filter, reduce, destructuring e spread.',
    topics: [
      '´map´, ´filter´ e ´find´ para transformar e buscar numa lista de tarefas',
      '´reduce´ para somar, agrupar e contar (tarefas por status)',
      'Destructuring de objetos e arrays em parâmetros e retornos',
      'Spread e rest para copiar e atualizar objetos sem mutar o original',
      'Optional chaining ´?.´ e nullish coalescing ´??´ em dados incompletos',
      'Arrow functions, funções como valor e callbacks',
    ],
    project: { title: 'Resumo das tarefas', brief: c`Dada uma lista de tarefas em JSON, escreva funções puras que filtram por status, agrupam por categoria, contam as atrasadas e devolvem uma lista nova com uma tarefa concluída, sem mutar a original.` },
  },
  {
    id: 'js-02', num: 2, title: 'Promises, async/await e fetch',
    summary: 'Buscar dados de uma API e lidar com o tempo sem se perder em callbacks.',
    topics: [
      '´fetch´ de uma lista de tarefas e leitura do corpo com ´response.json()´',
      '´async´/´await´ para ler o código de cima para baixo',
      'Checar ´response.ok´ e tratar erro de rede e erro HTTP',
      '´Promise.all´ para buscar várias coisas ao mesmo tempo',
      '´setTimeout´ e uma pausa com Promise (´sleep´) para simular espera',
      'Cancelar uma busca com ´AbortController´',
    ],
    project: { title: 'Buscador de tarefas na API', brief: c`Escreva um módulo que busca tarefas de uma API de teste, trata falhas, busca o usuário de cada tarefa em paralelo e permite cancelar uma busca que ficou velha.` },
  },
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
    project: { title: 'Biblioteca de tarefas em módulos', brief: c`Quebre o código do resumo de tarefas em módulos (´tarefas.js´, ´filtros.js´, ´api.js´), com erros próprios para dados inválidos e uma entrada que trata tudo num só lugar.` },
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
    project: { title: 'Repositório de tarefas em memória', brief: c`Crie uma classe ´RepositorioDeTarefas´ com ´Map´ por id, um ´Set´ de tags e métodos para adicionar, buscar, concluir e listar por tag, com testes simples no terminal.` },
  },
];
export const PLANEJADOS_JS: PlannedModule[] = planned.map((m) =>
  definePlanned({ ...m, summary: c`${m.summary}`, topics: m.topics.map((t) => c`${t}`), tecnologia: 'js', planned: true }));
