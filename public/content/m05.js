(() => {
const c = (s, ...v) => String.raw(s, ...v).replace(/´/g, '`').replace(/§\{/g, '${');

registerModule({
  id: 'm05', num: 5,
  title: 'HTTP puro com node:http',
  summary: 'Servidor, rotas, corpo da requisição, status codes e middlewares escritos à mão, para entender o que Express e Fastify fazem por você.',
  goals: [
    'Subir um servidor com ´node:http´ e responder JSON com os cabeçalhos e status certos',
    'Ler o corpo da requisição como stream, com limite de tamanho e erros 400 e 413',
    'Implementar roteamento com parâmetros (´/users/:id´) e query string com ´URL´',
    'Escrever um sistema de middlewares em cadeia, como o do Express e o do Koa',
  ],
  lessons: [
    {
      id: 'm05-l1', title: 'Servidor, requisição e resposta', minutes: 25,
      theory: c`
´´´js
import { createServer } from 'node:http';

const server = createServer((req, res) => {
  const url = new URL(req.url, ´http://§{req.headers.host}´);
  if (req.method === 'GET' && url.pathname === '/saude') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, uptime: process.uptime() }));
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ erro: 'Rota não encontrada' }));
});

server.listen(3000, () => console.log('http://localhost:3000'));
´´´

- ´req´ é um **Readable** (o corpo chega em stream) e tem ´method´, ´url´ e ´headers´ (sempre com nomes em minúsculas).
- ´res´ é um **Writable**. ´writeHead´ envia status e cabeçalhos; ´end´ termina a resposta. Esquecer o ´end´ deixa o cliente esperando até o timeout.
- ´req.url´ é só caminho + query (´/busca?q=node´). Use ´new URL(req.url, base)´ para ter ´pathname´ e ´searchParams´.
`,
      exercises: [
        { id: 'm05-l1-e1', type: 'lacuna', prompt: 'Uma função utilitária para responder JSON.',
          code: c`function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.{{0}}(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.{{1}}(body),
  });
  res.{{2}}(body);
}`,
          answers: [['writeHead'], ['byteLength'], ['end']],
          explain: c`´content-length´ é em **bytes**. Com ´body.length´, qualquer acento faria o cliente cortar a resposta. Foi o assunto do módulo 4.` },
        { id: 'm05-l1-e2', type: 'lacuna', prompt: 'Leia a query string de `/produtos?pagina=2&ordem=preco`.',
          code: c`const url = new {{0}}(req.url, 'http://localhost');
const pagina = Number(url.{{1}}.get('pagina') ?? 1);
const ordem = url.searchParams.get('ordem') ?? 'nome';
// url.{{2}} === '/produtos'`,
          answers: [['URL'], ['searchParams'], ['pathname']],
          explain: c`´searchParams.get´ devolve ´null´ quando o parâmetro não existe (por isso o ´??´) e sempre string quando existe. ´searchParams.getAll('tag')´ lida com ´?tag=a&tag=b´.` },
        { id: 'm05-l1-e3', type: 'quiz', q: 'Qual status responder em cada caso? Criar recurso com sucesso / deletar sem corpo de resposta / JSON malformado / e-mail já cadastrado.',
          options: ['200 / 200 / 500 / 400', '201 / 204 / 400 / 409', '201 / 200 / 422 / 400', '200 / 204 / 400 / 403'], answer: 1,
          explain: c`**201 Created** (com o recurso ou o header ´location´), **204 No Content** (sem corpo), **400 Bad Request** (não deu para entender a requisição), **409 Conflict** (conflita com o estado atual). Dados bem formados mas inválidos pela regra de negócio costumam ser **422**.` },
        { id: 'm05-l1-e4', type: 'quiz', q: 'O handler lança uma exceção não tratada dentro de `createServer((req, res) => ...)`. O que acontece no Node puro?',
          options: ['O Node responde 500 automaticamente', 'A exceção derruba o processo inteiro, e todas as conexões caem', 'Só aquela requisição falha', 'O erro é ignorado'], answer: 1,
          explain: c`O ´node:http´ não tem tratamento de erro por requisição. Você precisa envolver o handler num ´try/catch´ (e ´await´, se for async) e responder 500. Express e Fastify fazem isso por você, e é por isso que você vai escrever um no projeto.` },
        { id: 'm05-l1-e5', type: 'desafio',
          prompt: c`Implemente ´matchRoute(pattern, path)´ para rotas com parâmetros:

- Devolve um objeto com os parâmetros, ou ´null´ se não bater.
- ´:nome´ captura um segmento inteiro.
- Parâmetros são decodificados com ´decodeURIComponent´.
- Barra final é ignorada (´/users/1/´ bate com ´/users/:id´).
- O último segmento pode ser ´*´, que captura o resto do caminho em ´params['*']´.`,
          starter: c`function matchRoute(pattern, path) {
  // seu código aqui
}`,
          tests: c`test('rota fixa', () => eq(matchRoute('/saude', '/saude'), {}));
test('não bate', () => eq(matchRoute('/saude', '/status'), null));
test('um parâmetro', () => eq(matchRoute('/users/:id', '/users/42'), { id: '42' }));
test('dois parâmetros', () => eq(matchRoute('/users/:id/posts/:postId', '/users/7/posts/99'), { id: '7', postId: '99' }));
test('tamanho diferente não bate', () => eq(matchRoute('/users/:id', '/users/1/extra'), null));
test('decodifica', () => eq(matchRoute('/busca/:termo', '/busca/p%C3%A3o%20doce'), { termo: 'pão doce' }));
test('barra final', () => eq(matchRoute('/users/:id', '/users/1/'), { id: '1' }));
test('curinga', () => eq(matchRoute('/arquivos/*', '/arquivos/a/b/c.txt'), { '*': 'a/b/c.txt' }));`,
          solution: c`function matchRoute(pattern, path) {
  const split = (p) => p.replace(/\/+$/, '').split('/').filter(Boolean);
  const pp = split(pattern);
  const sp = split(path);
  const params = {};
  for (let i = 0; i < pp.length; i++) {
    const seg = pp[i];
    if (seg === '*' && i === pp.length - 1) {
      params['*'] = sp.slice(i).map(decodeURIComponent).join('/');
      return params;
    }
    if (sp[i] === undefined) return null;
    if (seg.startsWith(':')) params[seg.slice(1)] = decodeURIComponent(sp[i]);
    else if (seg !== sp[i]) return null;
  }
  return pp.length === sp.length ? params : null;
}`,
          explain: c`Express usa a biblioteca ´path-to-regexp´; o Fastify usa ´find-my-way´, uma árvore radix muito mais rápida para centenas de rotas. A ideia de comparar segmento por segmento é a mesma.` },
      ],
    },
    {
      id: 'm05-l2', title: 'Corpo da requisição, limites e erros', minutes: 30,
      theory: c`
O corpo chega em stream. Para JSON, você acumula, verifica o tamanho e faz o parse:

´´´js
async function readJson(req, limit = 1_000_000) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw httpError(413, 'Corpo grande demais');
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null');
  } catch {
    throw httpError(400, 'JSON inválido');
  }
}
´´´

Um padrão que você vai usar até o fim da trilha: **erros com status**. Em vez de responder no meio da lógica, lance um erro que carrega o status HTTP e deixe um único lugar (o handler externo, ou o *error handler* do framework) transformar isso em resposta.

> Sem limite de tamanho, qualquer um derruba seu servidor mandando um corpo de 4 GB. Express (´express.json({ limit })´) e Fastify (´bodyLimit´) têm limite padrão de 100 KB e 1 MB.
`,
      exercises: [
        { id: 'm05-l2-e1', type: 'lacuna', prompt: 'Uma classe de erro HTTP.',
          code: c`class HttpError {{0}} Error {
  constructor(status, message, details) {
    {{1}}(message);
    this.name = 'HttpError';
    this.{{2}} = status;
    this.details = details;
  }
}

throw new HttpError(404, 'Tarefa não encontrada');`,
          answers: [['extends'], ['super'], ['status', 'statusCode']],
          explain: c`Estender ´Error´ garante ´stack´ e ´instanceof Error´. O Fastify procura ´statusCode´ no erro; o Express (com ´http-errors´) aceita ´status´ e ´statusCode´.` },
        { id: 'm05-l2-e2', type: 'quiz', q: 'O cliente manda `content-type: text/plain` para uma rota que só aceita JSON. Qual o status mais preciso?',
          options: ['400 Bad Request', '406 Not Acceptable', '415 Unsupported Media Type', '422 Unprocessable Content'], answer: 2,
          explain: c`**415** é sobre o formato do que o cliente **enviou**. **406** é sobre o formato que o cliente pediu para **receber** (header ´accept´), e quase ninguém implementa.` },
        { id: 'm05-l2-e3', type: 'lacuna', prompt: 'O handler externo que transforma qualquer erro em resposta.',
          code: c`const server = createServer(async (req, res) => {
  try {
    await router(req, res);
  } catch (err) {
    const status = err {{0}} HttpError ? err.status : {{1}};
    if (status >= 500) console.error(err);
    sendJson(res, status, {
      erro: status >= 500 ? 'Erro interno' : err.{{2}},
    });
  }
});`,
          answers: [['instanceof'], ['500'], ['message']],
          explain: c`Para erros 5xx, nunca devolva ´err.message´ ao cliente: pode vazar caminho de arquivo, SQL ou dados de configuração. Logue completo no servidor e responda genérico.` },
        { id: 'm05-l2-e4', type: 'desafio',
          prompt: c`Implemente ´readJsonBody(source, { limit })´. ´source´ é um async iterable de ´Uint8Array´ (é o que ´req´ produz).

- Some os bytes e, ao passar de ´limit´, lance um erro com ´status = 413´ **sem** continuar lendo.
- Corpo vazio devolve ´undefined´.
- JSON inválido lança erro com ´status = 400´.
- Decodifique como UTF-8 **só no final**, para não quebrar caracteres multibyte divididos entre chunks.

No navegador não há ´Buffer´: use ´TextDecoder´ e junte os ´Uint8Array´ à mão.`,
          starter: c`async function readJsonBody(source, { limit = 1024 * 1024 } = {}) {
  // seu código aqui
}`,
          tests: c`const enc = new TextEncoder();
async function* chunks(...parts) { for (const p of parts) { await sleep(0); yield typeof p === 'string' ? enc.encode(p) : p; } }
const status = async (p) => { try { await p; return 'ok'; } catch (e) { return e.status; } };
test('JSON simples', async () => eq(await readJsonBody(chunks('{"a":', '1}')), { a: 1 }));
test('vazio é undefined', async () => eq(await readJsonBody(chunks()), undefined));
test('inválido é 400', async () => eq(await status(readJsonBody(chunks('{oops'))), 400));
test('grande demais é 413', async () => eq(await status(readJsonBody(chunks('{"x":"', 'a'.repeat(50), '"}'), { limit: 20 })), 413));
test('para de ler ao estourar', async () => {
  let pulled = 0;
  async function* infinito() { while (true) { pulled++; yield enc.encode('aaaaaaaaaa'); } }
  await status(readJsonBody(infinito(), { limit: 25 }));
  ok(pulled <= 3, 'leu ' + pulled + ' chunks');
});
test('caractere multibyte dividido entre chunks', async () => {
  const b = enc.encode('{"n":"ação"}');
  eq(await readJsonBody(chunks(b.slice(0, 8), b.slice(8))), { n: 'ação' });
});`,
          solution: c`async function readJsonBody(source, { limit = 1024 * 1024 } = {}) {
  const parts = [];
  let size = 0;
  for await (const chunk of source) {
    size += chunk.byteLength;
    if (size > limit) {
      const err = new Error('Corpo excede ' + limit + ' bytes');
      err.status = 413;
      throw err; // sair do for await encerra o iterador da fonte
    }
    parts.push(chunk);
  }
  if (size === 0) return undefined;
  const all = new Uint8Array(size);
  let offset = 0;
  for (const p of parts) { all.set(p, offset); offset += p.byteLength; }
  try {
    return JSON.parse(new TextDecoder('utf-8').decode(all));
  } catch {
    const err = new Error('JSON inválido');
    err.status = 400;
    throw err;
  }
}`,
          explain: c`Lançar de dentro do ´for await´ chama ´return()´ no iterador. Em um ´req´ de verdade isso destrói o stream e para de receber dados da rede. É a mesma lógica do ´express.json()´.` },
      ],
    },
    {
      id: 'm05-l3', title: 'Middlewares e roteador caseiro', minutes: 35,
      theory: c`
Um middleware é uma função que recebe o contexto e uma função ´next´. Ela pode fazer algo **antes**, chamar ´next()´ para passar adiante e fazer algo **depois** que o resto terminou. É o modelo "cebola" do Koa, que o Fastify também usa nos hooks.

´´´js
const logger = async (ctx, next) => {
  const t0 = performance.now();
  await next();                       // tudo que vem depois roda aqui
  console.log(ctx.method, ctx.path, ctx.status, (performance.now() - t0).toFixed(1) + 'ms');
};

const auth = async (ctx, next) => {
  if (!ctx.headers.authorization) throw new HttpError(401, 'Sem token');
  await next();
};
´´´

O Express usa o mesmo conceito, mas com ´(req, res, next)´ e sem esperar o ´next()´ terminar, o que torna difícil medir tempo ou tratar erros "depois".
`,
      exercises: [
        { id: 'm05-l3-e1', type: 'saida', prompt: 'O modelo cebola em ação. Qual a ordem?',
          code: c`const a = async (ctx, next) => { console.log('a antes'); await next(); console.log('a depois'); };
const b = async (ctx, next) => { console.log('b antes'); await next(); console.log('b depois'); };
const handler = async (ctx) => { console.log('handler'); };

const chain = [a, b, handler];
const run = (i) => chain[i]({}, () => run(i + 1));
await run(0);`,
          answer: 'a antes\nb antes\nhandler\nb depois\na depois',
          explain: c`Cada middleware embrulha o próximo. O primeiro a entrar é o último a sair, como chamadas de função aninhadas.` },
        { id: 'm05-l3-e2', type: 'quiz', q: 'Em que posição da cadeia deve ficar um middleware que mede o tempo e trata erros de todas as rotas?',
          options: ['No fim, depois das rotas', 'No começo, antes de tudo, para embrulhar todo o resto', 'Tanto faz', 'Dentro de cada rota'], answer: 1,
          explain: c`Só o que está por fora enxerga o que acontece por dentro. Um ´try { await next() } catch {}´ no primeiro middleware captura erros de qualquer rota.` },
        { id: 'm05-l3-e3', type: 'desafio',
          prompt: c`Implemente ´compose(middlewares)´, que devolve uma função ´(ctx) => Promise´ executando a cadeia no modelo cebola.

- Cada middleware recebe ´(ctx, next)´. ´next()´ devolve uma Promise que resolve quando o resto da cadeia terminar.
- Um middleware pode não chamar ´next()´: a cadeia para ali (útil para cache ou autenticação).
- Erros, síncronos ou assíncronos, rejeitam a Promise e podem ser capturados por um middleware anterior com ´try/catch´.
- Chamar ´next()´ duas vezes no mesmo middleware rejeita com ´Error('next() chamado mais de uma vez')´.`,
          starter: c`function compose(middlewares) {
  return function (ctx) {
    // seu código aqui
  };
}`,
          tests: c`test('ordem cebola', async () => {
  const out = [];
  await compose([
    async (c, n) => { out.push(1); await n(); out.push(4); },
    async (c, n) => { out.push(2); await n(); out.push(3); },
  ])({});
  eq(out, [1, 2, 3, 4]);
});
test('ctx compartilhado', async () => {
  const ctx = {};
  await compose([async (c, n) => { c.user = 'vitor'; await n(); }, async (c) => { c.body = 'oi ' + c.user; }])(ctx);
  eq(ctx.body, 'oi vitor');
});
test('para quando não chama next', async () => {
  let reached = false;
  await compose([async () => {}, async () => { reached = true; }])({});
  eq(reached, false);
});
test('erro é capturado por middleware anterior', async () => {
  const ctx = {};
  await compose([
    async (c, n) => { try { await n(); } catch (e) { c.status = e.status; } },
    () => { const e = new Error('x'); e.status = 401; throw e; },
  ])(ctx);
  eq(ctx.status, 401);
});
test('next duas vezes rejeita', async () => {
  await throws(() => compose([async (c, n) => { await n(); await n(); }])({}));
});
test('cadeia vazia resolve', async () => { await compose([])({}); ok(true); });`,
          solution: c`function compose(middlewares) {
  return function (ctx) {
    let lastIndex = -1;
    function dispatch(i) {
      if (i <= lastIndex) return Promise.reject(new Error('next() chamado mais de uma vez'));
      lastIndex = i;
      const fn = middlewares[i];
      if (!fn) return Promise.resolve();
      try {
        return Promise.resolve(fn(ctx, () => dispatch(i + 1)));
      } catch (err) {
        return Promise.reject(err);
      }
    }
    return dispatch(0);
  };
}`,
          explain: c`Esse é, quase linha por linha, o ´koa-compose´, com cerca de 30 linhas na versão real. O ´lastIndex´ detecta o ´next()´ duplo: se um middleware chama ´next()´ de novo, ´i´ não é maior que o último índice despachado.` },
        { id: 'm05-l3-e4', type: 'desafio',
          prompt: c`Agora um roteador. Implemente ´createRouter()´ que devolve ´{ get, post, put, delete, handle }´.

- ´router.get(pattern, handler)´ registra uma rota. Os padrões usam ´:param´, como no seu ´matchRoute´ (uma versão simples já vem pronta no código inicial).
- ´await router.handle(ctx)´ procura a primeira rota com o mesmo ´ctx.method´ e padrão que bate com ´ctx.path´, coloca os parâmetros em ´ctx.params´ e chama ´handler(ctx)´.
- Caminho existe com outro método: ´ctx.status = 405´ e header ´allow´ com os métodos aceitos, separados por vírgula e espaço (ex: ´'GET, POST'´).
- Nada bate: ´ctx.status = 404´.

O ´ctx´ dos testes é ´{ method, path, headers: {}, status: 200 }´.`,
          starter: c`function matchRoute(pattern, path) {
  const a = pattern.split('/').filter(Boolean), b = path.split('/').filter(Boolean);
  if (a.length !== b.length) return null;
  const params = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return params;
}

function createRouter() {
  const routes = [];
  // seu código aqui
}`,
          tests: c`const ctx = (method, path) => ({ method, path, headers: {}, status: 200 });
test('GET com parâmetro', async () => {
  const r = createRouter(); r.get('/tarefas/:id', (c) => { c.body = { id: c.params.id }; });
  const c = ctx('GET', '/tarefas/5'); await r.handle(c); eq(c.body, { id: '5' });
});
test('método certo é escolhido', async () => {
  const r = createRouter(); r.get('/t', (c) => { c.body = 'get'; }); r.post('/t', (c) => { c.status = 201; c.body = 'post'; });
  const c = ctx('POST', '/t'); await r.handle(c); eq([c.status, c.body], [201, 'post']);
});
test('404', async () => { const r = createRouter(); r.get('/a', () => {}); const c = ctx('GET', '/b'); await r.handle(c); eq(c.status, 404); });
test('405 com allow', async () => {
  const r = createRouter(); r.get('/t/:id', () => {}); r.delete('/t/:id', () => {});
  const c = ctx('PUT', '/t/1'); await r.handle(c);
  eq(c.status, 405); eq(c.headers.allow, 'GET, DELETE');
});
test('handler async é aguardado', async () => {
  const r = createRouter(); r.get('/lento', async (c) => { await sleep(5); c.body = 'pronto'; });
  const c = ctx('GET', '/lento'); await r.handle(c); eq(c.body, 'pronto');
});
test('primeira rota que bate vence', async () => {
  const r = createRouter(); r.get('/users/me', (c) => { c.body = 'me'; }); r.get('/users/:id', (c) => { c.body = c.params.id; });
  const c = ctx('GET', '/users/me'); await r.handle(c); eq(c.body, 'me');
});`,
          solution: c`function matchRoute(pattern, path) {
  const a = pattern.split('/').filter(Boolean), b = path.split('/').filter(Boolean);
  if (a.length !== b.length) return null;
  const params = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return params;
}

function createRouter() {
  const routes = [];
  const add = (method) => (pattern, handler) => { routes.push({ method, pattern, handler }); };

  async function handle(ctx) {
    const allowed = [];
    for (const route of routes) {
      const params = matchRoute(route.pattern, ctx.path);
      if (!params) continue;
      if (route.method !== ctx.method) { if (!allowed.includes(route.method)) allowed.push(route.method); continue; }
      ctx.params = params;
      return await route.handler(ctx);
    }
    if (allowed.length) { ctx.status = 405; ctx.headers.allow = allowed.join(', '); return; }
    ctx.status = 404;
  }

  return { get: add('GET'), post: add('POST'), put: add('PUT'), delete: add('DELETE'), handle };
}`,
          explain: c`Note o ´/users/me´ antes de ´/users/:id´: a ordem de registro importa quando a busca é linear (como no Express). O Fastify prioriza segmentos estáticos sobre parâmetros automaticamente, então lá a ordem não importa.` },
      ],
    },
  ],
  project: {
    id: 'm05-p', title: 'API REST de tarefas sem framework',
    brief: c`
Construa uma API de tarefas usando só ´node:http´ e o que você escreveu neste módulo e nos anteriores.

| Método | Rota | Resposta |
|---|---|---|
| GET | ´/tarefas?status=pendente&pagina=1´ | 200, lista paginada |
| GET | ´/tarefas/:id´ | 200 ou 404 |
| POST | ´/tarefas´ | 201 com a tarefa criada e header ´location´ |
| PATCH | ´/tarefas/:id´ | 200 com a tarefa atualizada |
| DELETE | ´/tarefas/:id´ | 204 |
| GET | ´/saude´ | 200 ´{ ok, uptime }´ |

Uma tarefa tem ´id´ (´crypto.randomUUID()´), ´titulo´ (obrigatório, 1 a 120 caracteres), ´status´ (´pendente´ ou ´feita´), ´criadaEm´ e ´atualizadaEm´. Persista com o ´createJsonStore´ do módulo 3.
`,
    starter: c`api-tarefas/
  server.js             # createServer, listen, shutdown
  src/
    http/
      compose.js        # seu compose
      router.js         # seu createRouter
      body.js           # readJsonBody
      errors.js         # HttpError
      middlewares.js    # logger, errorHandler, cors
    tarefas/
      routes.js
      service.js        # regras de negócio, sem saber nada de HTTP
      validate.js
    store.js            # createJsonStore`,
    requirements: [
      'Apenas módulos do core do Node. Nenhum pacote do npm',
      'Cadeia de middlewares com seu ´compose´: logger com tempo de resposta, tratamento central de erros e as rotas',
      'Corpo lido com limite de 100 KB: 413 se passar, 400 se o JSON for inválido, 415 se o ´content-type´ não for JSON',
      'Validação retorna 422 com a lista de campos inválidos em ´details´',
      'Status certos em todos os casos (201 + ´location´, 204, 404, 405 com ´allow´)',
      'Camada ´service´ sem nenhuma referência a ´req´, ´res´ ou ´ctx´',
      'Erros 5xx logados completos no servidor e respondidos com mensagem genérica',
      'Graceful shutdown: em ´SIGINT´ e ´SIGTERM´, para de aceitar conexões, espera as requisições em andamento e encerra',
      'Configuração por variáveis de ambiente (´PORT´, ´DATA_FILE´) validadas com seu ´loadConfig´',
    ],
    stretch: [
      'Adicione ´ETag´ no GET por id e responda 304 quando o cliente mandar ´if-none-match´ igual',
      'Implemente CORS de verdade, incluindo a resposta ao preflight ´OPTIONS´',
      'Adicione um rate limit simples em memória por IP (429 + header ´retry-after´)',
    ],
  },
});
})();
