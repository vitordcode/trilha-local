import { defineEtapa } from './helpers.ts';
import type { Etapa } from './schema.ts';

// O índice do conteúdo: cada módulo aparece em exatamente uma etapa, na ordem recomendada.
export const JORNADA: Etapa[] = [
  defineEtapa({
    num: 1, titulo: 'Base prática',
    foco: 'montar telas com HTML e CSS, escrever o JS do dia a dia e rodar scripts',
    objetivos: [
      'Montar uma página com HTML semântico e um formulário validado pelo navegador',
      'Organizar a tela com flexbox e grid',
      'Transformar listas de dados com map, filter e reduce sem mutar o original',
      'Rodar e depurar um script JavaScript no terminal com o Node',
    ],
    modulos: ['css-01', 'css-02', 'js-01', 'm00'],
    projeto: { title: 'Página do app de tarefas', brief: 'Monte a página do app de tarefas: HTML semântico, formulário de nova tarefa, layout em flex e grid, e um script que resume as tarefas (por status e por categoria) rodando no Node. É o ponto de partida do app que cresce nas próximas etapas.' },
  }),
  defineEtapa({
    num: 2, titulo: 'Assincronia e módulos',
    foco: 'buscar dados e lidar com o tempo',
    objetivos: [
      'Buscar dados de uma API com fetch e async/await, tratando erro e carregamento',
      'Dividir o código em módulos ESM com erros bem definidos',
      'Ler e gravar arquivos e lidar com eventos no Node',
      'Adaptar o layout para celular, tablet e desktop',
    ],
    modulos: ['js-02', 'm01', 'm02', 'js-03', 'm03', 'css-03'],
    projeto: { title: 'App de tarefas com dados reais', brief: 'Faça a página do app buscar as tarefas de uma API, guardar um arquivo local com o Node e funcionar bem no celular. O código passa a viver em módulos, com tratamento de erro em cada busca.' },
  }),
  defineEtapa({
    num: 3, titulo: 'TypeScript no dia a dia',
    foco: 'tipar o que você já escreve',
    objetivos: [
      'Descrever tarefas, status e resultados com interfaces, unions e narrowing',
      'Escrever funções genéricas e derivar tipos com os tipos utilitários',
      'Modelar dados com classes, Map e Set',
      'Rodar scripts Node em TypeScript e conferir os tipos com tsc',
    ],
    modulos: ['ts-01', 'js-04', 'ts-02', 'm15'],
    projeto: { title: 'App de tarefas tipado', brief: 'Converta o código do app de tarefas para TypeScript: tipos de Tarefa e Resultado, funções genéricas de agrupar e atualizar, um repositório com Map e o script de linha de comando tipado, sem any.' },
  }),
  defineEtapa({
    num: 4, titulo: 'React: componentes e estado',
    foco: 'montar interfaces',
    objetivos: [
      'Quebrar uma tela em componentes que recebem props e disparam eventos',
      'Controlar listas e formulários com estado, sem mutar',
      'Estilizar a interface com utilitários do Tailwind, inclusive responsivo e hover',
      'Tipar props, estado e eventos dos componentes',
    ],
    modulos: ['react-01', 'tailwind-01', 'react-02', 'ts-03'],
    projeto: { title: 'Interface do app de tarefas em React', brief: 'Reconstrua o app de tarefas como uma interface React com Tailwind: componentes tipados, formulário controlado para adicionar, marcar como feita, remover e filtrar tarefas.' },
  }),
  defineEtapa({
    num: 5, titulo: 'React: hooks e rotas',
    foco: 'os padrões do dia a dia',
    objetivos: [
      'Buscar dados com useEffect e extrair a lógica em custom hooks (useFetch, useDebounce, useLocalStorage)',
      'Compartilhar estado com Context e useReducer',
      'Dividir o app em páginas com React Router, parâmetros e rotas protegidas',
      'Testar componentes e hooks com Vitest e Testing Library',
    ],
    modulos: ['react-03', 'react-04', 'react-05', 'ts-04', 'react-06', 'tailwind-02', 'testes-01'],
    projeto: { title: 'App de tarefas com páginas e busca', brief: 'Faça o app consumir uma API, ganhar busca com debounce, tema escuro, páginas (lista, detalhe, login) e uma área protegida. Os hooks e os componentes principais ficam cobertos por testes.' },
  }),
  defineEtapa({
    num: 6, titulo: 'Back-end com Node',
    foco: 'criar a API que o front consome',
    objetivos: [
      'Processar arquivos grandes com streams e servir requisições com HTTP puro',
      'Escrever e testar uma API REST com Express',
      'Validar toda entrada com Zod e tipar a API em TypeScript',
      'Comparar o Express com o Fastify (opcional)',
    ],
    modulos: ['m04', 'm05', 'm06', 'm07', 'ts-05', 'm08'],
    projeto: { title: 'API do app de tarefas', brief: 'Crie a API que o app React consome: rotas de tarefas com validação em Zod, erros padronizados e testes automatizados. O front deixa de usar dados de teste e passa a falar com a sua API.' },
  }),
  defineEtapa({
    num: 7, titulo: 'Full-stack com Next.js',
    foco: 'juntar tudo num app só',
    objetivos: [
      'Montar rotas e layouts com o App Router e escolher entre Server e Client Components',
      'Gravar dados com Server Actions e atualizar a tela com cache e revalidação',
      'Guardar os dados num banco com SQL ou um ORM',
      'Proteger o app com autenticação e middleware, e testar fluxos com Playwright',
    ],
    modulos: ['next-01', 'next-02', 'next-03', 'm09', 'm10', 'next-04', 'm11', 'testes-02'],
    projeto: { title: 'App de tarefas full-stack', brief: 'Junte front e back num único app Next.js: páginas no servidor, Server Actions, tarefas no banco de dados, login com sessão e testes de ponta a ponta nos fluxos principais.' },
  }),
  defineEtapa({
    num: 8, titulo: 'Produção',
    foco: 'deixar pronto para o mundo',
    objetivos: [
      'Medir e melhorar performance e acessibilidade do app',
      'Configurar SEO, imagens e publicar o app',
      'Montar um pipeline que checa tipos e roda os testes a cada mudança',
      'Containerizar, observar e organizar o back-end para produção',
    ],
    modulos: ['react-07', 'next-05', 'testes-03', 'm13', 'm14', 'm12'],
    projeto: { title: 'App de tarefas em produção', brief: 'Publique o app de tarefas completo: auditoria de performance e acessibilidade, SEO, pipeline de CI com testes, container, logs e healthcheck. O mesmo produto das etapas anteriores, pronto para usuários de verdade.' },
  }),
];
