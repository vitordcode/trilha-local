// Módulos já mapeados, ainda sem lições. Para liberar um deles, peça ao Claude
// para escrever um módulo TS em src/content/modulos/<tecnologia>/ com defineModule,
// no mesmo formato dos módulos já convertidos (m00 a m07).
import { c, definePlanned } from '../../helpers.ts';
import type { PlannedModule } from '../../schema.ts';
const planned: Omit<PlannedModule, 'tecnologia' | 'planned'>[] = [
  {
    id: 'm08', num: 8, title: 'Fastify',
    summary: 'Schemas JSON, plugins com encapsulamento, hooks, decorators e serialização rápida.',
    topics: [
      'Rotas com schema de ´body´, ´querystring´, ´params´ e ´response´ (validação e serialização)',
      'Plugins, ´fastify-plugin´ e o encapsulamento de contexto',
      'Hooks do ciclo de vida: ´onRequest´, ´preHandler´, ´onSend´, ´onError´',
      '´decorate´, ´decorateRequest´ e injeção de dependências pelo app',
      'Logger Pino integrado e ´request.log´',
      'Type providers com TypeBox ou Zod para tipagem de ponta a ponta',
      '´fastify.inject()´ para testes sem abrir porta',
    ],
    project: { title: 'Encurtador de links', brief: c`API de encurtamento com contagem de cliques, expiração e estatísticas por dia. Schemas em todas as rotas, um plugin por domínio e testes com ´inject()´. No fim, compare as requisições por segundo com a versão Express do módulo 7.` },
  },
  {
    id: 'm09', num: 9, title: 'SQL e PostgreSQL com pg',
    summary: 'SQL de verdade antes do ORM: pool de conexões, queries parametrizadas, transações e migrações.',
    topics: [
      'Postgres no Docker e ´psql´ para explorar',
      'SELECT, JOINs, agregações e índices, com ´EXPLAIN ANALYZE´',
      '´pg.Pool´, queries parametrizadas e por que concatenar SQL é injeção',
      'Transações com ´BEGIN´/´COMMIT´/´ROLLBACK´ e o cliente dedicado do pool',
      'Migrações versionadas escritas à mão',
      'Paginação por offset versus por cursor',
    ],
    project: { title: 'Tarefas no Postgres', brief: c`Troque o store em JSON da API de tarefas por Postgres com ´pg´ puro, migrações e um repositório. A suíte de testes continua passando, agora contra um banco de teste.` },
  },
  {
    id: 'm10', num: 10, title: 'ORMs: Prisma e Drizzle',
    summary: 'Schema, migrações, relações, transações e o problema N+1, comparando dois ORMs.',
    topics: [
      'Prisma: ´schema.prisma´, ´migrate dev´, client gerado e relações',
      'Drizzle: schema em TypeScript, query builder próximo do SQL',
      'Problema N+1 e como ´include´ e joins resolvem',
      'Transações interativas e níveis de isolamento',
      'Seeds, factories e banco de teste',
      'Quando largar o ORM e escrever SQL',
    ],
    project: { title: 'Mesma API, dois ORMs', brief: c`Implemente o repositório da API de tarefas (agora com usuários e etiquetas) em Prisma e em Drizzle, atrás da mesma interface. Meça as queries geradas e o tempo de cada um.` },
  },
  {
    id: 'm11', num: 11, title: 'Autenticação e segurança',
    summary: 'Senhas, sessões, JWT, refresh tokens, CORS e as falhas do OWASP Top 10 que mais aparecem em APIs Node.',
    topics: [
      'Hash de senha com ´argon2´ ou ´scrypt´ nativo, e por que não usar SHA-256',
      'Sessão com cookie ´httpOnly´ versus JWT: trade-offs reais',
      'Access token curto + refresh token com rotação e revogação',
      'CORS, CSRF, ´helmet´ e cabeçalhos de segurança',
      'Rate limit, path traversal, injeção e validação de entrada',
      'Autorização por papéis e por dono do recurso',
    ],
    project: { title: 'Autenticação completa', brief: c`Cadastro, login, logout, refresh com rotação, recuperação de senha por token de uso único e autorização por dono do recurso na API de tarefas. Com testes para cada ataque que você bloqueou.` },
  },
  {
    id: 'm12', num: 12, title: 'Concorrência e performance',
    summary: 'worker_threads, child_process, cluster, profiling e vazamentos de memória.',
    topics: [
      '´worker_threads´ para CPU pesada e ´MessageChannel´',
      '´child_process´: ´spawn´, ´execFile´ e streams de processos externos',
      '´cluster´ e por que hoje se prefere vários containers',
      '´AsyncLocalStorage´ para contexto por requisição (request id em todo log)',
      'Profiling com ´--cpu-prof´ e Chrome DevTools, e ´clinic.js´',
      'Caçando vazamento de memória com heap snapshots',
    ],
    project: { title: 'Gerador de miniaturas', brief: c`Serviço que recebe imagens e gera miniaturas num pool de workers, com fila, limite de concorrência e métricas de tempo. Inclui um vazamento de memória proposital para você encontrar com heap snapshot.` },
  },
  {
    id: 'm13', num: 13, title: 'Arquitetura de aplicações Node',
    summary: 'Camadas, injeção de dependência, configuração, logs estruturados, filas e cache.',
    topics: [
      'Arquitetura em camadas e por domínio (feature folders)',
      'Composition root e injeção de dependência sem framework',
      'Logs estruturados com Pino e correlação por request id',
      'Filas e jobs com BullMQ e Redis',
      'Cache com Redis: cache-aside, invalidação e stampede',
      'Erros de domínio versus erros de infraestrutura',
    ],
    project: { title: 'Envio de e-mails em background', brief: c`Mova o envio de e-mails da API para uma fila BullMQ com retry, dead-letter e painel de jobs. Adicione cache Redis nas listagens com invalidação correta.` },
  },
  {
    id: 'm14', num: 14, title: 'Produção',
    summary: 'Docker, graceful shutdown, healthchecks, observabilidade, CI e deploy.',
    topics: [
      'Dockerfile multi-stage para Node, usuário não-root e ´.dockerignore´',
      'Graceful shutdown completo com ´SIGTERM´ e fechamento de pool e filas',
      'Healthcheck e readiness',
      'OpenTelemetry: traces e métricas',
      'Pipeline de CI com testes, lint e build de imagem',
      'Deploy e variáveis de ambiente em produção',
    ],
    project: { title: 'API em produção', brief: c`Coloque a API completa (Fastify ou Express, Postgres, Redis, filas) em produção num VPS ou PaaS, com Docker Compose, CI, healthcheck, logs centralizados e um runbook de incidentes.` },
  },
  {
    id: 'm15', num: 15, title: 'Scripts Node em TypeScript',
    summary: 'Rodar e organizar scripts Node tipados, do ´node arquivo.ts´ ao ´tsc --noEmit´.',
    topics: [
      'Rodar ´.ts´ direto no Node e quando ainda vale usar ´tsx´',
      '´tsconfig.json´ para scripts: ´module´, ´strict´ e ´noEmit´',
      'Tipar ´process.argv´, variáveis de ambiente e a leitura de JSON do disco',
      'Tipos do Node com ´@types/node´ e importações com ´import type´',
      'Conferir tipos com ´tsc --noEmit´ antes de rodar o script',
    ],
    project: { title: 'CLI de tarefas tipada', brief: c`Reescreva em TypeScript o script que lê e grava o JSON de tarefas: argumentos tipados, tipo ´Tarefa´ compartilhado e ´tsc --noEmit´ rodando limpo antes de cada execução.` },
  },
];
export const PLANEJADOS_NODE: PlannedModule[] = planned.map((m) =>
  definePlanned({ ...m, tecnologia: 'node', planned: true, ...(m.id === 'm08' || m.id === 'm12' ? { opcional: true } : {}) }));
