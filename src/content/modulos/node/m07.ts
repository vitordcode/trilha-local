import { c, defineLegacyModule } from '../../helpers.ts';

export default defineLegacyModule({
  id: 'm07', num: 7,
  tecnologia: 'node',
  title: 'Express 5',
  summary: 'O framework mais usado do ecossistema, na versão 5: rotas, middlewares, erros assíncronos, validação com Zod e organização em camadas.',
  goals: [
    'Montar uma API com ´express.Router´, ´express.json()´ e middleware de erro centralizado',
    'Saber o que mudou do Express 4 para o 5 (erros async, curingas nomeados, ´req.body´)',
    'Validar entrada com Zod num middleware reutilizável e responder 422 com detalhes',
    'Entender o Express por dentro, implementando uma versão mínima dele',
  ],
  lessons: [
    {
      id: 'm07-l1', title: 'Rotas, middlewares e o ciclo da requisição', minutes: 25,
      theory: c`
´´´js
import express from 'express';

const app = express();
app.use(express.json({ limit: '100kb' }));

app.get('/tarefas/:id', async (req, res) => {
  const tarefa = await service.buscar(req.params.id);
  if (!tarefa) return res.status(404).json({ erro: 'Não encontrada' });
  res.json(tarefa);
});

app.listen(3000);
´´´

Tudo no Express é middleware: uma função ´(req, res, next)´. Eles rodam **na ordem em que foram registrados**. Cada um precisa responder (´res.json´, ´res.send´, ´res.end´) **ou** chamar ´next()´. Se não fizer nenhum dos dois, a requisição fica pendurada.

Mudanças importantes do Express 5:

- Função ´async´ que rejeita é encaminhada sozinha ao middleware de erro. No 4 você precisava de ´express-async-errors´ ou de ´try/catch´ + ´next(err)´ em todo handler.
- ´req.body´ é ´undefined´ quando nenhum parser rodou (no 4 era ´{}´).
- Curinga precisa de nome: ´/arquivos/*caminho´. Parâmetro opcional: ´/livros{/:id}´.
- ´res.status(404).send()´ no lugar de ´res.send(404)´, e ´app.delete´ no lugar de ´app.del´.
`,
      exercises: [
        { id: 'm07-l1-e1', type: 'lacuna', prompt: 'Uma rota de criação que devolve 201.',
          code: c`app.{{0}}(express.json());

app.post('/tarefas', async (req, res) => {
  const tarefa = await service.criar(req.{{1}});
  res.{{2}}(201).location('/tarefas/' + tarefa.id).json(tarefa);
});`,
          answers: [['use'], ['body'], ['status']],
          explain: c`´res.status()´ devolve o próprio ´res´, então dá para encadear. ´location()´ define o header que aponta para o recurso criado.` },
        { id: 'm07-l1-e2', type: 'saida', prompt: 'Os middlewares abaixo atendem `GET /admin/painel`. O que aparece no log?',
          run: c`import express from 'express';
const app = express();
app.use((req, res, next) => { console.log('1 global'); next(); });
app.use('/api', (req, res, next) => { console.log('2 api'); next(); });
app.use('/admin', (req, res, next) => { console.log('3 admin'); next(); });
app.get('/admin/painel', (req, res) => { console.log('4 rota'); res.send('ok'); });
app.use((req, res) => { console.log('5 404'); res.status(404).end(); });
const server = app.listen(0, async () => {
  await fetch('http://127.0.0.1:' + server.address().port + '/admin/painel');
  server.close();
});`,
          code: c`app.use((req, res, next) => { console.log('1 global'); next(); });
app.use('/api', (req, res, next) => { console.log('2 api'); next(); });
app.use('/admin', (req, res, next) => { console.log('3 admin'); next(); });
app.get('/admin/painel', (req, res) => { console.log('4 rota'); res.send('ok'); });
app.use((req, res) => { console.log('5 404'); res.status(404).end(); });`,
          answer: '1 global\n3 admin\n4 rota',
          explain: c`´app.use('/api', ...)´ só roda para caminhos que começam com ´/api´. A rota respondeu e não chamou ´next()´, então o middleware de 404 no fim nunca roda.` },
        { id: 'm07-l1-e3', type: 'quiz', q: 'No Express 5, este handler lança dentro de uma função async. O que acontece?',
          code: c`app.get('/x', async (req, res) => {
  const dados = await api.buscar(); // rejeita
  res.json(dados);
});`,
          options: ['O processo cai com ´unhandledRejection´', 'A requisição fica pendurada para sempre', 'O erro vai para o middleware de erro (ou para o handler padrão, que responde 500)', 'O Express tenta de novo'], answer: 2,
          explain: c`É a mudança mais útil do Express 5. No Express 4, o mesmo código deixava a requisição sem resposta e gerava um ´unhandledRejection´.` },
        { id: 'm07-l1-e4', type: 'lacuna', prompt: 'Rotas com curinga e parâmetro opcional no Express 5.',
          code: c`// GET /arquivos/fotos/2026/praia.jpg -> req.params.caminho === ['fotos', '2026', 'praia.jpg']
app.get('/arquivos/{{0}}caminho', (req, res) => {
  res.sendFile(path.join(PASTA, ...req.params.caminho));
});

// bate com /livros e com /livros/42
app.get('/livros{{{1}}:id}', (req, res) => {
  res.json(req.params.id ? buscar(req.params.id) : listar());
});`,
          answers: [['*'], ['/']],
          explain: c`No Express 5 o curinga nomeado devolve um **array** de segmentos. A sintaxe antiga (´/arquivos/*´ e ´/:id?´) lança erro ao registrar a rota. Num caso real, valide o caminho para impedir ´..´ (path traversal).` },
        { id: 'm07-l1-e5', type: 'quiz', q: 'Você registrou `app.use(express.json())` **depois** das rotas. O que acontece num `POST /tarefas` com JSON?',
          options: ['Funciona normalmente', '´req.body´ chega ´undefined´ na rota, porque o parser só roda depois dela', 'O Express reordena os middlewares sozinho', 'Responde 415'], answer: 1,
          explain: c`Ordem de registro é ordem de execução. Parsers, CORS, logger e autenticação vêm antes das rotas; o 404 e o middleware de erro vêm por último.` },
      ],
    },
    {
      id: 'm07-l2', title: 'Erros, validação e camadas', minutes: 35,
      theory: c`
O middleware de erro tem **quatro** parâmetros. É assim que o Express o reconhece:

´´´js
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);         // já começou a responder: delega ao padrão
  const status = err.status ?? err.statusCode ?? 500;
  if (status >= 500) req.log?.error(err) ?? console.error(err);
  res.status(status).json({
    erro: status >= 500 ? 'Erro interno' : err.message,
    details: err.details,
  });
});
´´´

Validação com Zod num middleware reutilizável:

´´´js
import { z } from 'zod';

const criarTarefa = z.object({
  titulo: z.string().trim().min(1).max(120),
  status: z.enum(['pendente', 'feita']).default('pendente'),
});

const validate = (schema) => (req, res, next) => {
  const r = schema.safeParse(req.body);
  if (!r.success) return res.status(422).json({ erro: 'Dados inválidos', details: r.error.issues });
  req.body = r.data; // já com trim, defaults e tipos certos
  next();
};

router.post('/', validate(criarTarefa), controller.criar);
´´´

Organização em camadas: **routes** (só ligam URL a controller), **controllers** (traduzem HTTP para chamadas de serviço), **services** (regras de negócio, sem ´req´ nem ´res´) e **repositories** (acesso a dados).
`,
      exercises: [
        { id: 'm07-l2-e1', type: 'lacuna', prompt: 'Complete o middleware de erro.',
          code: c`app.use(({{0}}, req, res, next) => {
  if (res.{{1}}) return next(err);
  const status = err.status ?? 500;
  res.status(status).json({ erro: status >= 500 ? 'Erro interno' : err.message });
});`,
          answers: [['err', 'error'], ['headersSent']],
          explain: c`Se a resposta já começou a ser enviada (num stream, por exemplo), não dá mais para mudar o status. Delegar ao handler padrão faz o Express fechar a conexão.` },
        { id: 'm07-l2-e2', type: 'quiz', q: 'Por que este middleware de erro nunca é chamado?',
          code: c`app.use((err, req, res) => {
  res.status(500).json({ erro: err.message });
});`,
          options: ['Porque está antes das rotas', 'Porque tem só 3 parâmetros: o Express o trata como middleware comum e ´err´ recebe o ´req´', 'Porque falta ´async´', 'Porque ´res.json´ não aceita objeto'], answer: 1,
          explain: c`O Express olha ´fn.length´ (número de parâmetros declarados). Precisa ser 4, mesmo que você não use o ´next´. Um linter que reclama de "parâmetro não usado" pode quebrar isso; use ´_next´.` },
        { id: 'm07-l2-e3', type: 'lacuna', prompt: 'Organize as rotas de tarefas num Router e monte no app.',
          code: c`// tarefas.routes.js
import { {{0}} } from 'express';
export const tarefasRouter = Router();

tarefasRouter.get('/', controller.listar);
tarefasRouter.post('/', validate(criarTarefa), controller.criar);
tarefasRouter.patch('/:id', validate(atualizarTarefa), controller.atualizar);

// app.js
app.use('{{1}}', tarefasRouter);`,
          answers: [['Router'], ['/tarefas']],
          explain: c`Dentro do router os caminhos são relativos ao ponto de montagem. Isso deixa cada recurso num arquivo e permite versionar com ´app.use('/v2/tarefas', ...)´.` },
        { id: 'm07-l2-e4', type: 'desafio',
          prompt: c`Implemente ´validate(schemas)´, um middleware que valida ´body´, ´query´ e ´params´ de uma vez.

´schemas´ pode ter as chaves ´body´, ´query´ e ´params´. Cada schema tem ´safeParse(valor)´ que devolve ´{ success: true, data }´ ou ´{ success: false, error: { issues } }´ (a mesma interface do Zod).

- Valide todas as partes presentes e **junte** os issues de todas, acrescentando a cada issue o campo ´in´ (´'body'´, ´'query'´ ou ´'params'´).
- Com erros: ´res.status(422).json({ erro: 'Dados inválidos', details })´ e **não** chame ´next´.
- Sem erros: substitua ´req.body´ e ´req.params´ pelos dados validados, guarde a query validada em ´req.validQuery´ (no Express 5 ´req.query´ é um getter) e chame ´next()´.

Os testes usam um schema falso com a mesma interface, para não precisar do Zod no navegador.`,
          starter: c`function validate(schemas) {
  return (req, res, next) => {
    // seu código aqui
  };
}`,
          tests: c`const schema = (check) => ({ safeParse: (v) => { const issues = check(v); return issues.length ? { success: false, error: { issues } } : { success: true, data: { ...v, ok: true } }; } });
const exigeTitulo = schema((v) => (v && v.titulo ? [] : [{ path: ['titulo'], message: 'obrigatório' }]));
const exigeId = schema((v) => (/^\d+$/.test(v.id) ? [] : [{ path: ['id'], message: 'não numérico' }]));
const fakeRes = () => { const r = { statusCode: 200 }; r.status = (s) => { r.statusCode = s; return r; }; r.json = (b) => { r.body = b; return r; }; return r; };
test('passa e substitui body', () => {
  const req = { body: { titulo: 'a' }, params: {}, query: {} }; let called = false;
  validate({ body: exigeTitulo })(req, fakeRes(), () => { called = true; });
  ok(called); eq(req.body, { titulo: 'a', ok: true });
});
test('422 sem chamar next', () => {
  const res = fakeRes(); let called = false;
  validate({ body: exigeTitulo })({ body: {}, params: {}, query: {} }, res, () => { called = true; });
  eq(called, false); eq(res.statusCode, 422); eq(res.body.erro, 'Dados inválidos');
});
test('junta erros de body e params com "in"', () => {
  const res = fakeRes();
  validate({ body: exigeTitulo, params: exigeId })({ body: {}, params: { id: 'x' }, query: {} }, res, () => {});
  eq(res.body.details.map((d) => d.in).sort(), ['body', 'params']);
});
test('query validada vai para validQuery', () => {
  const req = { body: undefined, params: {}, query: { pagina: '2' } };
  validate({ query: schema(() => []) })(req, fakeRes(), () => {});
  eq(req.validQuery, { pagina: '2', ok: true });
});`,
          solution: c`function validate(schemas) {
  return (req, res, next) => {
    const details = [];
    const results = {};
    for (const part of ['body', 'query', 'params']) {
      const schema = schemas[part];
      if (!schema) continue;
      const r = schema.safeParse(req[part]);
      if (r.success) results[part] = r.data;
      else for (const issue of r.error.issues) details.push({ ...issue, in: part });
    }
    if (details.length) return res.status(422).json({ erro: 'Dados inválidos', details });
    if (results.body) req.body = results.body;
    if (results.params) req.params = results.params;
    if (results.query) req.validQuery = results.query;
    next();
  };
}`,
          explain: c`Note o ´return´ antes de ´res.status(422)...´: sem ele o código seguiria e chamaria ´next()´ depois de responder, gerando o famoso ´ERR_HTTP_HEADERS_SENT´.` },
      ],
    },
    {
      id: 'm07-l3', opcional: true, title: 'Express por dentro', minutes: 40,
      theory: c`
O núcleo do Express é uma pilha de *layers*. Cada layer tem um caminho, um método (ou nenhum, para ´use´) e uma função. Para cada requisição, o Express percorre a pilha: se a layer bate, chama a função passando um ´next´ que continua a busca a partir da layer seguinte.

Detalhes de comportamento que você vai reproduzir:

- ´next()´ continua a busca. ´next(err)´ pula todas as layers **comuns** e procura a próxima de **erro** (4 parâmetros).
- ´app.use(caminho, fn)´ bate por **prefixo** (´/api´ bate com ´/api/x´, mas não com ´/apix´).
- ´app.get(caminho, fn)´ bate o caminho **inteiro** e o método.
- Uma função que retorna Promise rejeitada equivale a ´next(err)´ (Express 5).
`,
      exercises: [
        { id: 'm07-l3-e1', type: 'quiz', q: '`app.use("/api", fn)` roda para qual destes caminhos?',
          options: ['Só ´/api´', '´/api´, ´/api/users´ e ´/apiv2´', '´/api´ e ´/api/users´, mas não ´/apiv2´', 'Para todos os caminhos'], answer: 2,
          explain: c`O prefixo precisa terminar numa fronteira de segmento. Dentro de ´fn´, ´req.url´ vem **sem** o prefixo (´/users´) e o original fica em ´req.originalUrl´.` },
        { id: 'm07-l3-e2', type: 'saida', prompt: 'Um erro no meio da cadeia. O que aparece no log para `GET /x`?',
          run: c`import express from 'express';
const app = express();
app.use((req, res, next) => { console.log('A'); next(new Error('falhou')); });
app.use((req, res, next) => { console.log('B'); next(); });
app.use((err, req, res, next) => { console.log('C', err.message); next(err); });
app.get('/x', (req, res) => { console.log('D'); res.end(); });
app.use((err, req, res, next) => { console.log('E'); res.status(500).end(); });
const server = app.listen(0, async () => {
  await fetch('http://127.0.0.1:' + server.address().port + '/x');
  server.close();
});`,
          code: c`app.use((req, res, next) => { console.log('A'); next(new Error('falhou')); });
app.use((req, res, next) => { console.log('B'); next(); });
app.use((err, req, res, next) => { console.log('C', err.message); next(err); });
app.get('/x', (req, res) => { console.log('D'); res.end(); });
app.use((err, req, res, next) => { console.log('E'); res.status(500).end(); });`,
          answer: 'A\nC falhou\nE',
          explain: c`Com um erro pendente, o Express pula as layers comuns (B e D) e só executa as de 4 parâmetros. C repassa o erro com ´next(err)´, e E responde.` },
        { id: 'm07-l3-e3', type: 'desafio',
          prompt: c`Implemente ´createApp()´, um Express de brinquedo, com ´use´, ´get´, ´post´ e ´handle(req, res)´.

- ´use([prefixo], fn)´: prefixo opcional (padrão ´'/'´), bate por prefixo de segmento.
- ´get(caminho, fn)´ e ´post(caminho, fn)´: caminho exato e método.
- Funções com 4 parâmetros são handlers de erro; só rodam quando há erro pendente. As outras só rodam quando **não** há.
- ´next(err)´ ativa o modo erro; um handler de erro que chama ´next()´ sem argumento "resolve" o erro e volta ao modo normal.
- Se a função lançar ou retornar Promise rejeitada, trate como ´next(err)´.
- ´handle´ devolve uma Promise que resolve quando a cadeia termina. Se sobrar erro no fim, ´res.statusCode = 500´; se ninguém respondeu, ´res.statusCode = 404´.

´req´ é ´{ method, url }´ e ´res´ tem ´statusCode´, ´body´ e ´sent´. Os testes usam o helper ´send(res, status, body)´, já incluído.`,
          starter: c`function send(res, status, body) { res.statusCode = status; res.body = body; res.sent = true; }

function createApp() {
  const stack = [];
  return {
    use(prefix, fn) {},
    get(path, fn) {},
    post(path, fn) {},
    async handle(req, res) {},
  };
}`,
          tests: c`const run = async (app, method, url) => { const res = { statusCode: 200, sent: false }; await app.handle({ method, url }, res); return res; };
test('rota GET', async () => { const app = createApp(); app.get('/a', (q, r) => send(r, 200, 'A')); eq((await run(app, 'GET', '/a')).body, 'A'); });
test('método diferente é 404', async () => { const app = createApp(); app.get('/a', (q, r) => send(r, 200, 'A')); eq((await run(app, 'POST', '/a')).statusCode, 404); });
test('use por prefixo', async () => {
  const app = createApp(); const seen = [];
  app.use('/api', (q, r, n) => { seen.push(q.url); n(); });
  app.get('/api/x', (q, r) => send(r, 200, 'ok'));
  await run(app, 'GET', '/api/x'); await run(app, 'GET', '/apix');
  eq(seen, ['/api/x']);
});
test('next(err) pula para handler de erro', async () => {
  const app = createApp(); const log = [];
  app.use((q, r, n) => { log.push('a'); n(new Error('x')); });
  app.use((q, r, n) => { log.push('b'); n(); });
  app.use((e, q, r, n) => { log.push('erro:' + e.message); send(r, 400, e.message); });
  const res = await run(app, 'GET', '/');
  eq(log, ['a', 'erro:x']); eq(res.statusCode, 400);
});
test('async rejeitado vira erro', async () => {
  const app = createApp();
  app.get('/f', async () => { await sleep(1); throw new Error('async'); });
  app.use((e, q, r, n) => send(r, 500, e.message));
  eq((await run(app, 'GET', '/f')).body, 'async');
});
test('erro sem handler vira 500', async () => { const app = createApp(); app.get('/f', () => { throw new Error('x'); }); eq((await run(app, 'GET', '/f')).statusCode, 500); });
test('handler de erro pode resolver', async () => {
  const app = createApp();
  app.use((q, r, n) => n(new Error('x')));
  app.use((e, q, r, n) => n());
  app.get('/', (q, r) => send(r, 200, 'recuperado'));
  eq((await run(app, 'GET', '/')).body, 'recuperado');
});`,
          solution: c`function send(res, status, body) { res.statusCode = status; res.body = body; res.sent = true; }

function createApp() {
  const stack = [];
  const matchPrefix = (prefix, url) => prefix === '/' || url === prefix || url.startsWith(prefix + '/');
  const add = (method) => (path, fn) => stack.push({ method, path, fn, exact: true });

  return {
    use(prefix, fn) {
      if (typeof prefix === 'function') { fn = prefix; prefix = '/'; }
      stack.push({ method: null, path: prefix, fn, exact: false });
    },
    get: add('GET'),
    post: add('POST'),
    handle(req, res) {
      return new Promise((resolve) => {
        let i = 0;
        const next = (err) => {
          while (i < stack.length) {
            const layer = stack[i++];
            const pathOk = layer.exact ? layer.path === req.url : matchPrefix(layer.path, req.url);
            if (!pathOk || (layer.method && layer.method !== req.method)) continue;
            const isErrorHandler = layer.fn.length === 4;
            if (Boolean(err) !== isErrorHandler) continue;
            let called = false;
            const once = (e) => { if (called) return; called = true; next(e); };
            try {
              const out = isErrorHandler ? layer.fn(err, req, res, once) : layer.fn(req, res, once);
              if (out && typeof out.then === 'function') out.then(() => { if (res.sent && !called) resolve(); }, once);
              if (res.sent && !called) return resolve();
            } catch (e) {
              once(e);
            }
            return;
          }
          if (err) res.statusCode = 500;
          else if (!res.sent) res.statusCode = 404;
          resolve();
        };
        next();
      });
    },
  };
}`,
          explain: c`Tirando roteamento por regex, ´req´ e ´res´ estendidos e ´params´, o Express real é isso: um índice que avança numa pilha, com ´fn.length === 4´ separando os dois modos. Esse "olhar a aridade da função" é um dos motivos pelos quais o Fastify preferiu hooks com nomes explícitos.` },
      ],
    },
  ],
  project: {
    id: 'm07-p', title: 'A API de tarefas em Express 5',
    brief: c`
Reescreva a API dos módulos 5 e 6 em Express 5. Mesmas rotas, mesmos status e **a mesma suíte de testes** passando. Os testes são o contrato: se eles passam, a migração está correta.

Ao final, compare as duas versões e anote: quantas linhas cada uma tem, o que o Express resolveu por você e o que ficou mais difícil de ver.
`,
    starter: c`api-tarefas-express/
  src/
    app.js                  # createApp(): middlewares globais, routers, 404, erro
    config.js               # validado com Zod
    http/
      validate.js           # seu middleware validate({ body, query, params })
      error-handler.js
      request-logger.js
    tarefas/
      tarefas.routes.js
      tarefas.controller.js
      tarefas.service.js    # o mesmo service do módulo 5, sem mudanças
      tarefas.schemas.js    # schemas Zod
  test/                     # a suíte do módulo 6, adaptada só no helper de start`,
    requirements: [
      'Express 5 com ´express.Router()´ por recurso e ´express.json({ limit: "100kb" })´',
      'Sem ´try/catch´ nos controllers: erros async chegam sozinhos ao middleware de erro',
      'Validação com Zod via middleware ´validate´, respondendo 422 com ´details´ (caminho e mensagem de cada campo)',
      'Middleware de erro centralizado com 4 parâmetros, mensagem genérica para 5xx e ´headersSent´ tratado',
      'Middleware 404 para rotas inexistentes, com JSON no mesmo formato dos outros erros',
      'O ´service´ do módulo 5 reaproveitado sem nenhuma alteração',
      'A suíte de testes do módulo 6 passando, mudando apenas o helper que sobe o servidor',
      'Logger de requisições com método, caminho, status e tempo',
    ],
    stretch: [
      'Adicione ´helmet´ e ´cors´ configurados, e explique cada cabeçalho que o helmet colocou',
      'Gere documentação OpenAPI a partir dos schemas Zod (´zod-to-openapi´ ou similar) e sirva em ´/docs´',
      'Rode o mesmo teste de carga do módulo 6 e compare as requisições por segundo com a versão sem framework',
    ],
  },
});
