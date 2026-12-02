(() => {
const c = (s, ...v) => String.raw(s, ...v).replace(/´/g, '`').replace(/§\{/g, '${');

registerModule({
  id: 'm06', num: 6,
  title: 'Testes com node:test',
  summary: 'O test runner nativo do Node: asserções, mocks, timers falsos, testes de API HTTP e cobertura, sem Jest nem Vitest.',
  goals: [
    'Escrever e rodar testes com ´node:test´ e ´node:assert/strict´',
    'Isolar dependências com injeção e com ´mock.fn´, ´mock.method´ e ´mock.timers´',
    'Testar uma API HTTP de ponta a ponta subindo o servidor numa porta efêmera',
    'Medir cobertura e saber o que vale a pena testar',
  ],
  lessons: [
    {
      id: 'm06-l1', title: 'node:test e assert', minutes: 25,
      theory: c`
´´´js
// soma.test.js
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { soma } from './soma.js';

describe('soma', () => {
  test('soma inteiros', () => {
    assert.equal(soma(2, 3), 5);
  });
  test('rejeita texto', () => {
    assert.throws(() => soma('2', 3), { name: 'TypeError' });
  });
});
´´´

´´´sh
node --test                    # acha *.test.js, *-test.js, test/**/*.js ...
node --test --watch            # roda de novo a cada alteração
node --test --test-name-pattern="rejeita"
´´´

Sempre importe ´node:assert/strict´. O ´assert´ "legado" usa comparação frouxa (´==´): ´assert.equal(1, '1')´ passa.

| asserção | uso |
|---|---|
| ´equal´ | primitivos, com ´Object.is´ no modo strict |
| ´deepEqual´ | objetos e arrays, campo a campo |
| ´throws´ / ´rejects´ | função síncrona / Promise que deve falhar |
| ´match´ | string contra regex |
`,
      exercises: [
        { id: 'm06-l1-e1', type: 'lacuna', prompt: 'Complete o arquivo de teste.',
          code: c`import { {{0}}, describe } from 'node:test';
import assert from 'node:assert/{{1}}';
import { slugify } from './slugify.js';

describe('slugify', () => {
  test('remove acentos e espaços', () => {
    assert.{{2}}(slugify('Olá Mundo'), 'ola-mundo');
  });
});`,
          answers: [['test', 'it'], ['strict'], ['equal', 'strictEqual']],
          explain: c`´it´ é um apelido de ´test´, para quem vem do Jest ou do Mocha. Com ´assert/strict´, ´equal´ já é estrito.` },
        { id: 'm06-l1-e2', type: 'saida', prompt: 'O que aparece?',
          code: c`import assert from 'node:assert/strict';

try { assert.deepEqual({ a: 1, b: [1, 2] }, { b: [1, 2], a: 1 }); console.log('passou 1'); }
catch { console.log('falhou 1'); }

try { assert.equal(1, '1'); console.log('passou 2'); }
catch (e) { console.log('falhou 2', e.code); }

try { assert.deepEqual([1, 2], [2, 1]); console.log('passou 3'); }
catch { console.log('falhou 3'); }`,
          answer: 'passou 1\nfalhou 2 ERR_ASSERTION\nfalhou 3',
          explain: c`A ordem das chaves de um objeto não importa no ´deepEqual´; a ordem de itens de array importa. No modo strict, número e string nunca são iguais.` },
        { id: 'm06-l1-e3', type: 'lacuna', prompt: 'Teste uma função async que deve rejeitar.',
          code: c`test('recusa e-mail duplicado', async () => {
  await assert.{{0}}(
    () => service.cadastrar({ email: 'a@a.com' }),
    { name: 'ConflictError', {{1}}: /já cadastrado/ },
  );
});`,
          answers: [['rejects'], ['message']],
          explain: c`Esqueça o ´await´ antes de ´assert.rejects´ e o teste passa **sempre**, porque termina antes da Promise rejeitar. É o bug de teste mais comum em código assíncrono.` },
        { id: 'm06-l1-e4', type: 'quiz', q: 'Quais hooks rodam uma vez por teste dentro de um `describe`?',
          options: ['´before´ e ´after´', '´beforeEach´ e ´afterEach´', '´setup´ e ´teardown´', 'Nenhum, é preciso repetir o código'], answer: 1,
          explain: c`´before/after´ rodam uma vez para o bloco inteiro (abrir conexão com banco de teste, por exemplo). ´beforeEach/afterEach´ rodam em volta de cada teste (limpar tabelas, resetar mocks).` },
        { id: 'm06-l1-e5', type: 'desafio',
          prompt: c`Para entender o ´deepEqual´, implemente ´deepStrictEqual(a, b)´ que devolve ´true´ ou ´false´:

- Primitivos comparados com ´Object.is´ (então ´NaN´ é igual a ´NaN´, e ´0´ é diferente de ´-0´).
- Arrays: mesmo tamanho e itens iguais na mesma ordem.
- Objetos simples: mesmas chaves (em qualquer ordem) e valores iguais.
- ´Date´: compare ´getTime()´.
- Protótipos diferentes não são iguais (um array não é igual a ´{ 0: 'a' }´).
- Estruturas com referência circular não podem entrar em loop infinito.`,
          starter: c`function deepStrictEqual(a, b) {
  // seu código aqui
}`,
          tests: c`test('primitivos', () => { ok(deepStrictEqual(1, 1)); ok(!deepStrictEqual(1, '1')); ok(deepStrictEqual(NaN, NaN)); ok(!deepStrictEqual(0, -0)); });
test('objetos em qualquer ordem', () => ok(deepStrictEqual({ a: 1, b: { c: [1] } }, { b: { c: [1] }, a: 1 })));
test('chave a mais', () => ok(!deepStrictEqual({ a: 1 }, { a: 1, b: undefined })));
test('arrays respeitam ordem', () => { ok(deepStrictEqual([1, [2]], [1, [2]])); ok(!deepStrictEqual([1, 2], [2, 1])); });
test('datas', () => { ok(deepStrictEqual(new Date(5), new Date(5))); ok(!deepStrictEqual(new Date(5), new Date(6))); });
test('protótipos diferentes', () => ok(!deepStrictEqual(['a'], { 0: 'a' })));
test('null', () => { ok(deepStrictEqual(null, null)); ok(!deepStrictEqual(null, {})); });
test('circular não trava', () => {
  const x = { n: 1 }; x.self = x; const y = { n: 1 }; y.self = y;
  ok(deepStrictEqual(x, y));
});`,
          solution: c`function deepStrictEqual(a, b, seen = new Map()) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (a instanceof Date) return a.getTime() === b.getTime();
  if (seen.get(a) === b) return true; // já estamos comparando este par mais acima
  seen.set(a, b);
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepStrictEqual(a[k], b[k], seen));
}`,
          explain: c`Arrays caem no mesmo ramo dos objetos porque ´Object.keys([1, 2])´ é ´['0', '1']´, e a checagem de protótipo já separa array de objeto. O ´Map´ de pares vistos é o que o Node usa para evitar recursão infinita em estruturas circulares.` },
      ],
    },
    {
      id: 'm06-l2', title: 'Mocks, timers falsos e injeção de dependência', minutes: 35,
      theory: c`
Código fácil de testar recebe suas dependências em vez de importá-las direto. Compare:

´´´js
// difícil: importa o banco e usa Date direto
import { db } from './db.js';
export async function criarPedido(dados) {
  return db.pedido.create({ ...dados, criadoEm: new Date() });
}

// fácil: dependências por parâmetro
export function createPedidoService({ repo, clock = () => new Date() }) {
  return {
    criar: (dados) => repo.create({ ...dados, criadoEm: clock() }),
  };
}
´´´

Quando injetar não dá, ´node:test´ tem mocks prontos:

´´´js
import { test, mock } from 'node:test';

const enviar = mock.fn(async () => ({ id: 'msg_1' }));
await enviar('oi');
enviar.mock.callCount();          // 1
enviar.mock.calls[0].arguments;   // ['oi']

mock.method(console, 'error', () => {});    // silencia e espiona console.error

test('expira em 1 hora', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  t.mock.timers.tick(60 * 60 * 1000);        // avança o tempo sem esperar
});
´´´

> Mocks criados com ´t.mock´ (o contexto do teste) são restaurados sozinhos no fim do teste. Os do ´mock´ global precisam de ´mock.restoreAll()´.
`,
      exercises: [
        { id: 'm06-l2-e1', type: 'lacuna', prompt: 'Verifique que o e-mail de boas-vindas foi enviado uma vez, para o endereço certo.',
          code: c`test('envia boas-vindas', async () => {
  const mailer = { send: mock.{{0}}(async () => {}) };
  const service = createUserService({ repo: fakeRepo(), mailer });

  await service.cadastrar({ email: 'vitor@exemplo.com' });

  assert.equal(mailer.send.mock.{{1}}(), 1);
  assert.equal(mailer.send.mock.calls[0].{{2}}[0].to, 'vitor@exemplo.com');
});`,
          answers: [['fn'], ['callCount'], ['arguments']],
          explain: c`Cada item de ´mock.calls´ tem ´arguments´, ´result´, ´error´ e ´this´. Dá para verificar tanto o que entrou quanto o que saiu.` },
        { id: 'm06-l2-e2', type: 'lacuna', prompt: 'Teste um debounce sem esperar o tempo real.',
          code: c`test('debounce chama uma vez só', (t) => {
  t.mock.{{0}}.enable({ apis: ['setTimeout'] });
  const fn = t.mock.fn();
  const salvar = debounce(fn, 500);

  salvar(); salvar(); salvar();
  t.mock.timers.{{1}}(499);
  assert.equal(fn.mock.callCount(), {{2}});
  t.mock.timers.tick(1);
  assert.equal(fn.mock.callCount(), 1);
});`,
          answers: [['timers'], ['tick'], ['0']],
          explain: c`O teste roda em microssegundos e é determinístico. ´MockTimers´ ficou estável no Node 23 e também simula ´Date´ quando você passa ´'Date'´ em ´apis´.` },
        { id: 'm06-l2-e3', type: 'quiz', q: 'Qual destes é o melhor alvo para um mock num teste de unidade de `PedidoService`?',
          options: ['A função de cálculo de frete, que é pura e rápida', 'O gateway de pagamento externo, que é lento, cobra dinheiro e falha de forma imprevisível', 'O próprio ´PedidoService´', 'O ´JSON.stringify´'], answer: 1,
          explain: c`Mocke **fronteiras**: rede, serviços pagos, relógio, aleatoriedade. Mockar código puro seu só deixa o teste frágil, acoplado à implementação em vez do comportamento.` },
        { id: 'm06-l2-e4', type: 'desafio',
          prompt: c`Implemente ´fn(impl)´, uma versão mínima do ´mock.fn´:

- Devolve uma função que chama ´impl´ (se houver) e repassa o retorno.
- Registra cada chamada em ´spy.calls´ como ´{ args, result, error }´.
- Se ´impl´ lançar, registra ´error´ e relança.
- ´spy.callCount()´ devolve o número de chamadas.
- ´spy.mockImplementationOnce(f)´ usa ´f´ só na próxima chamada; depois volta para ´impl´.
- ´spy.reset()´ zera as chamadas.`,
          starter: c`function fn(impl = () => undefined) {
  const spy = function (...args) {
    // seu código aqui
  };
  spy.calls = [];
  return spy;
}`,
          tests: c`test('registra argumentos e retorno', () => {
  const s = fn((a, b) => a + b); s(1, 2);
  eq(s.calls, [{ args: [1, 2], result: 3, error: undefined }]);
});
test('callCount', () => { const s = fn(); s(); s(); eq(s.callCount(), 2); });
test('registra erro e relança', () => {
  const s = fn(() => { throw new Error('x'); });
  try { s(); ok(false); } catch (e) { eq(e.message, 'x'); }
  eq(s.calls[0].error.message, 'x');
});
test('mockImplementationOnce', () => {
  const s = fn(() => 'padrão'); s.mockImplementationOnce(() => 'uma vez');
  eq([s(), s()], ['uma vez', 'padrão']);
});
test('reset', () => { const s = fn(); s(); s.reset(); eq(s.callCount(), 0); });`,
          solution: c`function fn(impl = () => undefined) {
  const once = [];
  const spy = function (...args) {
    const current = once.length ? once.shift() : impl;
    const call = { args, result: undefined, error: undefined };
    spy.calls.push(call);
    try {
      call.result = current.apply(this, args);
      return call.result;
    } catch (err) {
      call.error = err;
      throw err;
    }
  };
  spy.calls = [];
  spy.callCount = () => spy.calls.length;
  spy.mockImplementationOnce = (f) => { once.push(f); return spy; };
  spy.reset = () => { spy.calls.length = 0; };
  return spy;
}`,
          explain: c`Um mock é só uma função que guarda o que aconteceu com ela. O objeto ´call´ entra na lista **antes** de executar, então uma chamada que lança também fica registrada.` },
        { id: 'm06-l2-e5', type: 'desafio',
          prompt: c`Refatore para testabilidade. Implemente ´createSessionService({ store, clock, randomId, ttlMs })´:

- ´create(userId)´: gera ´id = randomId()´, grava ´{ id, userId, expiresAt: clock() + ttlMs }´ com ´store.set(id, sessao)´ e devolve a sessão.
- ´get(id)´: busca com ´store.get(id)´. Se não existir **ou** estiver expirada (´expiresAt <= clock()´), devolve ´null´; se expirada, também chama ´store.delete(id)´.
- ´touch(id)´: se a sessão é válida, renova ´expiresAt´ e devolve ´true´; senão ´false´.

´store´ é qualquer coisa com ´get´, ´set´ e ´delete´ (um ´Map´ serve nos testes, um Redis em produção). ´clock´ devolve milissegundos.`,
          starter: c`function createSessionService({ store, clock = () => Date.now(), randomId, ttlMs = 3600000 }) {
  return {
    create(userId) {},
    get(id) {},
    touch(id) {},
  };
}`,
          tests: c`function setup() {
  let now = 1000, n = 0;
  const store = new Map();
  const svc = createSessionService({ store, clock: () => now, randomId: () => 'sess_' + (++n), ttlMs: 100 });
  return { svc, store, advance: (ms) => { now += ms; } };
}
test('create', () => { const { svc } = setup(); eq(svc.create('u1'), { id: 'sess_1', userId: 'u1', expiresAt: 1100 }); });
test('get válida', () => { const { svc } = setup(); svc.create('u1'); eq(svc.get('sess_1').userId, 'u1'); });
test('get inexistente', () => { const { svc } = setup(); eq(svc.get('nada'), null); });
test('expira e remove', () => {
  const { svc, store, advance } = setup(); svc.create('u1'); advance(100);
  eq(svc.get('sess_1'), null); eq(store.has('sess_1'), false);
});
test('touch renova', () => {
  const { svc, advance } = setup(); svc.create('u1'); advance(90);
  eq(svc.touch('sess_1'), true); advance(90);
  ok(svc.get('sess_1'), 'deveria continuar válida');
});
test('touch em expirada', () => { const { svc, advance } = setup(); svc.create('u1'); advance(200); eq(svc.touch('sess_1'), false); });`,
          solution: c`function createSessionService({ store, clock = () => Date.now(), randomId, ttlMs = 3600000 }) {
  function get(id) {
    const s = store.get(id);
    if (!s) return null;
    if (s.expiresAt <= clock()) {
      store.delete(id);
      return null;
    }
    return s;
  }
  return {
    create(userId) {
      const session = { id: randomId(), userId, expiresAt: clock() + ttlMs };
      store.set(session.id, session);
      return session;
    },
    get,
    touch(id) {
      const s = get(id);
      if (!s) return false;
      store.set(id, { ...s, expiresAt: clock() + ttlMs });
      return true;
    },
  };
}`,
          explain: c`Com ´clock´ e ´randomId´ injetados, o teste controla o tempo e os ids, sem ´mock.timers´ nem ´sleep´. Em produção: ´createSessionService({ store: redisStore, randomId: () => randomBytes(32).toString('base64url') })´.` },
      ],
    },
    {
      id: 'm06-l3', title: 'Testando a API de ponta a ponta', minutes: 30,
      theory: c`
Teste de integração HTTP sem ´supertest´: suba o servidor na porta ´0´ e use o ´fetch´ nativo.

´´´js
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../src/app.js';

let server, base;
before(async () => {
  server = createApp({ dataFile: ':memory:' }).listen(0);
  await once(server, 'listening');
  base = ´http://127.0.0.1:§{server.address().port}´;
});
after(() => server.close());

test('POST /tarefas cria e devolve 201', async () => {
  const res = await fetch(base + '/tarefas', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ titulo: 'Estudar streams' }),
  });
  assert.equal(res.status, 201);
  assert.match(res.headers.get('location'), /^\/tarefas\//);
});
´´´

Cobertura (ainda experimental no Node 24):

´´´sh
node --test --experimental-test-coverage --test-coverage-lines=80
´´´

> Para o servidor ser testável, separe **criar** o app de **escutar** na porta. ´server.js´ só faz ´createApp(config).listen(port)´; os testes importam ´createApp´.
`,
      exercises: [
        { id: 'm06-l3-e1', type: 'lacuna', prompt: 'Suba o servidor numa porta livre antes dos testes.',
          code: c`let server, base;

{{0}}(async () => {
  server = createApp().listen({{1}});
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().{{2}};
});

after(() => server.close());`,
          answers: [['before'], ['0'], ['port']],
          explain: c`Porta ´0´ deixa o sistema operacional escolher uma livre. Assim o ´node --test´ pode rodar vários arquivos em paralelo (o padrão) sem disputar a porta 3000.` },
        { id: 'm06-l3-e2', type: 'quiz', q: 'Seus testes passam sozinhos mas falham quando rodam todos juntos. Qual a causa mais provável?',
          options: ['Bug no ´node:test´', 'Estado compartilhado entre testes: banco, arquivo ou variável de módulo que um teste altera e o outro lê', 'Pouca memória', 'Falta de ´await´ no ´describe´'], answer: 1,
          explain: c`Cada teste deve preparar o próprio estado (´beforeEach´) e não depender da ordem. Do Node 24.16 e 26.1 em diante, ´node --test --test-randomize´ embaralha a ordem e expõe esse tipo de acoplamento (o recurso ainda está marcado como *early development*). Em versões anteriores, rode cada arquivo sozinho e depois todos juntos para comparar.` },
        { id: 'm06-l3-e3', type: 'quiz', q: 'A cobertura de linhas chegou a 100%. O que isso garante?',
          options: ['Que o código não tem bugs', 'Que toda linha foi executada por algum teste, e nada sobre o que foi verificado', 'Que todos os casos de borda foram testados', 'Que a API está documentada'], answer: 1,
          explain: c`Um teste sem nenhum ´assert´ também gera cobertura. Use a cobertura para achar o que **não** foi testado, não como prova de qualidade. Cobertura de *branches* é mais útil que a de linhas.` },
        { id: 'm06-l3-e4', type: 'lacuna', prompt: 'Rode vários casos de validação com uma tabela, sem repetir código.',
          code: c`const invalidos = [
  [{}, 'titulo'],
  [{ titulo: '' }, 'titulo'],
  [{ titulo: 'x'.repeat(121) }, 'titulo'],
  [{ titulo: 'ok', status: 'talvez' }, 'status'],
];

for (const [body, campo] {{0}} invalidos) {
  test(´422 quando §{campo} é inválido: §{JSON.stringify(body).slice(0, 30)}´, async () => {
    const res = await post('/tarefas', body);
    assert.equal(res.status, {{1}});
    const json = await res.{{2}}();
    assert.ok(json.details.some((d) => d.campo === campo));
  });
}`,
          answers: [['of'], ['422'], ['json']],
          explain: c`Testes gerados a partir de uma tabela deixam os casos de borda visíveis de relance, e acrescentar um caso novo custa uma linha.` },
      ],
    },
  ],
  project: {
    id: 'm06-p', title: 'Suíte de testes para a API de tarefas',
    brief: c`
Volte à API do módulo 5 e escreva uma suíte de testes completa com ´node:test´. Provavelmente você vai precisar refatorar a API para que ela seja testável: é parte do exercício.

´´´sh
npm test
# ▶ tarefas: serviço (12 testes)
# ▶ tarefas: HTTP (18 testes)
# ℹ cobertura de linhas: 91%
´´´
`,
    starter: c`api-tarefas/
  package.json          # "test": "node --test --experimental-test-coverage"
  src/app.js            # createApp(config) -> http.Server, sem listen
  server.js             # createApp(config).listen(config.port)
  test/
    helpers.js          # startServer(), request helpers, fábrica de tarefas
    service.test.js     # unidade, com store em memória
    http.test.js        # ponta a ponta com fetch`,
    requirements: [
      'Separação entre ´createApp´ e ´listen´; servidor de teste sobe na porta 0',
      'Testes de unidade do ´service´ com um store falso em memória (sem disco)',
      'Testes HTTP cobrindo todas as rotas e todos os status: 200, 201, 204, 400, 404, 405, 413, 415 e 422',
      'Casos de validação gerados a partir de uma tabela',
      'Pelo menos um teste usando ´mock.timers´ ou relógio injetado (por exemplo, ´atualizadaEm´)',
      'Nenhum teste depende da ordem: passa rodando cada arquivo sozinho e todos juntos (no Node 24.16+ ou 26.1+, também com ´--test-randomize´)',
      'Cobertura de linhas de pelo menos 80%, garantida com ´--test-coverage-lines=80´',
    ],
    stretch: [
      'Teste o graceful shutdown: inicie uma requisição lenta, envie ´SIGTERM´ e verifique que ela termina',
      'Adicione um workflow do GitHub Actions rodando ´npm test´ em Node 22 e 24',
      'Escreva um teste de carga simples com ´autocannon´ e anote as requisições por segundo para comparar com Express e Fastify nos próximos módulos',
    ],
  },
});
})();
