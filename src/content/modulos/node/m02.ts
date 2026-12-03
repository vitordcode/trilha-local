import { c, defineLegacyModule } from '../../helpers.ts';

export default defineLegacyModule({
  id: 'm02', num: 2,
  tecnologia: 'node',
  title: 'Assincronia e event loop',
  summary: 'Callbacks, Promises, async/await e a ordem exata em que o Node executa cada coisa.',
  goals: [
    'Converter APIs de callback em Promises e saber o que ´util.promisify´ faz por dentro',
    'Combinar Promises com ´all´, ´allSettled´, ´race´ e ´any´ escolhendo a certa para cada caso',
    'Prever a ordem de execução entre código síncrono, ´process.nextTick´, microtasks, timers e ´setImmediate´',
    'Limitar concorrência, aplicar timeout e retry com backoff sem bibliotecas',
  ],
  lessons: [
    {
      id: 'm02-l1', title: 'Callbacks no padrão error-first', minutes: 20,
      theory: c`
Antes das Promises, toda API assíncrona do Node recebia um **callback error-first**: o primeiro argumento é o erro (ou ´null´), os seguintes são o resultado.

´´´js
const fs = require('node:fs');
fs.readFile('dados.txt', 'utf8', (err, conteudo) => {
  if (err) return console.error('falhou:', err.code);
  console.log(conteudo.length);
});
console.log('isso aparece primeiro');
´´´

O callback roda **depois** que a pilha atual esvazia, mesmo que o arquivo seja minúsculo. Hoje você vai preferir ´node:fs/promises´, mas o padrão continua em toda parte: em bibliotecas antigas, em ´stream´ e no ´http´.

> Regra de ouro: um callback é chamado **exatamente uma vez**. Chamar zero vezes trava quem espera; chamar duas vezes gera bugs muito difíceis de rastrear.
`,
      exercises: [
        { id: 'm02-l1-x1', type: 'exemplo', nivel: 1,
          prompt: 'Assíncrono, na prática: o programa não fica parado esperando. Ele agenda o callback e continua.',
          code: c`console.log('1. pedi o arquivo');
setTimeout(() => console.log('3. o arquivo chegou (callback)'), 0);
console.log('2. continuei trabalhando');`,
          output: '1. pedi o arquivo\n2. continuei trabalhando\n3. o arquivo chegou (callback)',
          explain: c`Mesmo com 0 ms, o callback do ´setTimeout´ só roda **depois** que todo o código síncrono terminou. É a mesma coisa que acontece quando você lê um arquivo com ´fs.readFile´.` },
        { id: 'm02-l1-e1', type: 'lacuna', prompt: 'Complete o callback no padrão error-first.',
          code: c`const fs = require('node:fs');

fs.readFile('config.json', 'utf8', ({{0}}, data) => {
  if (err) {
    console.error('Não consegui ler:', err.{{1}});
    return;
  }
  const config = JSON.{{2}}(data);
  console.log(config.porta);
});`,
          answers: [['err', 'error'], ['code', 'message'], ['parse']],
          explain: c`Erros do sistema trazem ´code´ (´ENOENT´, ´EACCES´, ´EISDIR´). Decida pelo ´code´, nunca pelo texto da mensagem, que pode mudar entre versões.` },
        { id: 'm02-l1-e2', type: 'saida', prompt: 'O que aparece, nessa ordem?',
          code: c`console.log('1');
setTimeout(() => console.log('2'), 0);
[3, 4].forEach((n) => console.log(n));
console.log('5');`,
          answer: '1\n3\n4\n5\n2',
          explain: c`´forEach´ é **síncrono**: chama a função na hora. ´setTimeout(fn, 0)´ só agenda; o callback espera a pilha esvaziar e o event loop chegar à fase de timers.` },
        { id: 'm02-l1-e3', type: 'quiz', q: 'Esta função às vezes chama o callback de forma síncrona e às vezes assíncrona. Qual é o problema?',
          code: c`function getUser(id, cb) {
  if (cache.has(id)) return cb(null, cache.get(id));
  db.find(id, cb);
}`,
          options: ['Nenhum, é uma otimização legítima', 'Quem chama não consegue prever a ordem do código ao redor (o famoso "zalgo")', 'Vai estourar a pilha sempre', 'O cache nunca é usado'], answer: 1,
          explain: c`Uma API deve ser **sempre** síncrona ou **sempre** assíncrona. A correção é ´return process.nextTick(cb, null, cache.get(id))´: o resultado do cache continua rápido, mas chega no mesmo "momento" que o do banco.` },
        { id: 'm02-l1-e4', type: 'desafio',
          prompt: c`Implemente seu próprio ´promisify(fn)´. Ele recebe uma função no padrão error-first e devolve uma função que retorna Promise.

- Repasse todos os argumentos e acrescente o callback no final.
- Erro no callback rejeita a Promise.
- Se a função original lançar de forma síncrona, a Promise também deve rejeitar.
- Preserve o ´this´ (o teste chama como método de um objeto).`,
          starter: c`function promisify(fn) {
  return function (...args) {
    // seu código aqui
  };
}`,
          tests: c`const somaLenta = (a, b, cb) => setTimeout(() => cb(null, a + b), 5);
const falha = (cb) => setTimeout(() => cb(new Error('boom')), 5);
const lancaNaHora = () => { throw new Error('sync'); };
test('resolve com o resultado', async () => eq(await promisify(somaLenta)(2, 3), 5));
test('rejeita com o erro', async () => { try { await promisify(falha)(); ok(false); } catch (e) { eq(e.message, 'boom'); } });
test('erro síncrono vira rejeição', async () => { try { await promisify(lancaNaHora)(); ok(false); } catch (e) { eq(e.message, 'sync'); } });
test('preserva this', async () => {
  const obj = { base: 10, add(n, cb) { setTimeout(() => cb(null, this.base + n), 1); } };
  obj.addAsync = promisify(obj.add);
  eq(await obj.addAsync(5), 15);
});`,
          solution: c`function promisify(fn) {
  return function (...args) {
    return new Promise((resolve, reject) => {
      try {
        fn.call(this, ...args, (err, value) => (err ? reject(err) : resolve(value)));
      } catch (err) {
        reject(err);
      }
    });
  };
}`,
          explain: c`Use ´function´ (e não arrow) no retorno, para receber o ´this´ de quem chamou, e repasse com ´fn.call(this, ...)´. O ´util.promisify´ real também respeita ´fn[util.promisify.custom]´, que algumas APIs usam para devolver mais de um valor.` },
      ],
    },
    {
      id: 'm02-l2', title: 'Promises e async/await na prática', minutes: 30,
      theory: c`
Uma Promise está **pendente**, **cumprida** (resolvida) ou **rejeitada**, e muda de estado uma vez só. ´async/await´ é só uma forma mais legível de encadear ´.then()´.

| Combinador | Resolve quando | Rejeita quando |
|---|---|---|
| ´Promise.all´ | todas resolvem | a primeira rejeita |
| ´Promise.allSettled´ | todas terminam (nunca rejeita) | nunca |
| ´Promise.race´ | a primeira termina, seja qual for | a primeira terminar rejeitando |
| ´Promise.any´ | a primeira resolve | todas rejeitam (´AggregateError´) |

O erro mais comum é serializar sem querer:

´´´js
// lento: uma depois da outra
const a = await buscarA();
const b = await buscarB();

// rápido: as duas em paralelo
const [a, b] = await Promise.all([buscarA(), buscarB()]);
´´´

> Uma Promise rejeitada sem ´catch´ derruba o processo desde o Node 15 (´unhandledRejection´). Sempre trate ou propague.
`,
      exercises: [
        { id: 'm02-l2-x1', type: 'exemplo', nivel: 1,
          prompt: 'await em sequência versus Promise.all em paralelo.',
          code: c`function esperar(ms, valor) {
  return new Promise((resolve) => setTimeout(() => resolve(valor), ms));
}

console.log('início');
const a = await esperar(50, 'A');
console.log('recebi', a);
const [b, c] = await Promise.all([esperar(50, 'B'), esperar(50, 'C')]);
console.log('recebi', b, c);`,
          output: 'início\nrecebi A\nrecebi B C',
          explain: c`´await´ pausa a função até a Promise resolver. ´Promise.all´ espera as duas **ao mesmo tempo**: B e C juntas levam cerca de 50 ms, e não 100.` },
        { id: 'm02-l2-e1', type: 'quiz', q: 'Você dispara 20 notificações e quer saber quais falharam, sem que uma falha cancele o relatório das outras. Qual combinador?',
          options: ['´Promise.all´', '´Promise.allSettled´', '´Promise.race´', '´Promise.any´'], answer: 1,
          explain: c`´allSettled´ devolve ´{ status: 'fulfilled', value }´ ou ´{ status: 'rejected', reason }´ para cada uma. Depois é só filtrar.` },
        { id: 'm02-l2-e2', type: 'lacuna', prompt: 'Busque usuário e pedidos em paralelo e trate o erro.',
          code: c`async function carregarPainel(id) {
  try {
    const [user, pedidos] = {{0}} Promise.{{1}}([
      api.user(id),
      api.pedidos(id),
    ]);
    return { user, pedidos };
  } {{2}} (err) {
    logger.error({ err, id }, 'falha ao carregar painel');
    throw err;
  }
}`,
          answers: [['await'], ['all'], ['catch']],
          explain: c`Logue com contexto e **relance**. Engolir o erro (logar e retornar ´undefined´) só empurra o problema para outro lugar, onde ele aparece como "cannot read properties of undefined".` },
        { id: 'm02-l2-e3', type: 'saida', prompt: 'Qual a ordem?',
          code: c`console.log('A');
Promise.resolve().then(() => console.log('B'));
(async () => {
  console.log('C');
  await null;
  console.log('D');
})();
console.log('E');`,
          answer: 'A\nC\nE\nB\nD',
          explain: c`Tudo antes do primeiro ´await´ de uma função ´async´ roda **sincronamente** (por isso C sai antes de E). O ´await´ agenda a continuação como microtask, que entra na fila **depois** da do ´then´ de B.` },
        { id: 'm02-l2-e4', type: 'saida', prompt: 'E agora, com rejeições?',
          code: c`const ok = (v, ms) => new Promise((r) => setTimeout(() => r(v), ms));
const fail = (m, ms) => new Promise((_, r) => setTimeout(() => r(new Error(m)), ms));

const r1 = await Promise.race([ok('rápida', 10), fail('lenta', 50)]);
console.log(r1);
const r2 = await Promise.any([fail('x', 5), ok('y', 20)]);
console.log(r2);
try {
  await Promise.all([ok(1, 5), fail('quebrou', 10), ok(3, 30)]);
} catch (e) {
  console.log(e.message);
}`,
          answer: 'rápida\ny\nquebrou',
          explain: c`´race´ fica com a primeira a terminar. ´any´ ignora rejeições até achar uma que resolve. ´all´ rejeita assim que uma falha, mas **não cancela** as outras: a Promise ´ok(3, 30)´ continua rodando. Cancelamento de verdade exige ´AbortController´.` },
        { id: 'm02-l2-e5', type: 'desafio',
          prompt: c`Implemente ´withTimeout(promise, ms)´. Ela resolve ou rejeita como a Promise original, mas, se passar de ´ms´ milissegundos, rejeita com um ´Error´ cujo ´name´ é ´'TimeoutError'´.

Cuidado com o detalhe que separa código de produção de código de tutorial: **limpe o timer** quando a Promise original terminar antes. Timers esquecidos impedem o processo de encerrar.`,
          starter: c`function withTimeout(promise, ms) {
  // seu código aqui
}`,
          tests: c`const after = (v, ms) => new Promise((r) => setTimeout(() => r(v), ms));
test('resolve se for rápida', async () => eq(await withTimeout(after('ok', 5), 50), 'ok'));
test('rejeita com TimeoutError se demorar', async () => {
  try { await withTimeout(after('lento', 80), 10); ok(false, 'deveria rejeitar'); }
  catch (e) { eq(e.name, 'TimeoutError'); }
});
test('propaga a rejeição original', async () => {
  try { await withTimeout(Promise.reject(new Error('orig')), 50); ok(false); } catch (e) { eq(e.message, 'orig'); }
});
test('limpa o timer', async () => {
  const realClear = clearTimeout; let cleared = 0;
  clearTimeout = (id) => { cleared++; realClear(id); };
  try { await withTimeout(after(1, 1), 1000); } finally { clearTimeout = realClear; }
  ok(cleared >= 1, 'clearTimeout não foi chamado');
});`,
          solution: c`function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error('Tempo esgotado após ' + ms + ' ms');
      err.name = 'TimeoutError';
      reject(err);
    }, ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}`,
          explain: c`´Promise.race´ + ´finally´ é o padrão. No Node real, quando a operação aceita cancelamento, prefira ´AbortSignal.timeout(ms)´: ´fetch(url, { signal: AbortSignal.timeout(5000) })´ cancela a requisição de fato, em vez de só parar de esperar por ela.` },
        { id: 'm02-l2-e6', type: 'desafio',
          prompt: c`Implemente ´retry(fn, { retries, delay, factor })´.

- Chama ´fn()´ (que retorna uma Promise). Se resolver, devolve o valor.
- Se rejeitar, espera ´delay´ ms e tenta de novo, até ´retries´ **novas** tentativas.
- A cada nova tentativa o atraso é multiplicado por ´factor´ (padrão ´2´): backoff exponencial.
- Esgotadas as tentativas, rejeite com o **último** erro.
- Se o erro tiver ´retryable === false´, desista na hora.`,
          starter: c`async function retry(fn, { retries = 3, delay = 100, factor = 2 } = {}) {
  // seu código aqui
}`,
          tests: c`const flaky = (failTimes) => { let n = 0; return async () => { n++; if (n <= failTimes) throw new Error('falha ' + n); return 'ok na ' + n; }; };
test('sucesso direto', async () => eq(await retry(flaky(0), { delay: 1 }), 'ok na 1'));
test('recupera depois de falhas', async () => eq(await retry(flaky(2), { retries: 3, delay: 1 }), 'ok na 3'));
test('desiste com o último erro', async () => {
  try { await retry(flaky(10), { retries: 2, delay: 1 }); ok(false); } catch (e) { eq(e.message, 'falha 3'); }
});
test('backoff exponencial', async () => {
  const t0 = Date.now();
  try { await retry(flaky(10), { retries: 3, delay: 20, factor: 2 }); } catch {}
  const took = Date.now() - t0;
  ok(took >= 130, 'esperado pelo menos 20+40+80 ms, levou ' + took);
});
test('respeita retryable=false', async () => {
  let calls = 0;
  const fn = async () => { calls++; const e = new Error('400'); e.retryable = false; throw e; };
  try { await retry(fn, { retries: 5, delay: 1 }); } catch {}
  eq(calls, 1);
});`,
          solution: c`async function retry(fn, { retries = 3, delay = 100, factor = 2 } = {}) {
  let wait = delay;
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt >= retries || err.retryable === false) throw err;
      await new Promise((r) => setTimeout(r, wait));
      wait *= factor;
    }
  }
}`,
          explain: c`Note o ´return await fn()´: sem o ´await´, a rejeição escaparia do ´try/catch´. Em produção, some um *jitter* aleatório ao atraso (´wait * (0.5 + Math.random())´) para que mil clientes não tentem de novo no mesmo milissegundo.` },
      ],
    },
    {
      id: 'm02-l3', opcional: true, title: 'O event loop por dentro', minutes: 35,
      theory: c`
Depois que o script principal termina, o Node entra no **event loop**. Cada volta passa por fases. As que importam no dia a dia:

1. **timers**: callbacks de ´setTimeout´ e ´setInterval´ vencidos
2. **poll**: I/O (arquivos, rede). O loop espera aqui quando não há nada a fazer
3. **check**: callbacks de ´setImmediate´
4. **close**: eventos ´close´ de sockets

Entre **cada** callback, o Node esvazia duas filas, nesta ordem:

- a fila do ´process.nextTick´
- a fila de **microtasks** (´.then´, ´await´, ´queueMicrotask´)

´´´js
// CommonJS
setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));
Promise.resolve().then(() => console.log('promise'));
process.nextTick(() => console.log('nextTick'));
console.log('sync');
// sync, nextTick, promise, e depois timeout/immediate
´´´

> Dentro de um callback de I/O, ´setImmediate´ **sempre** roda antes de ´setTimeout(fn, 0)´, porque a fase *check* vem logo depois da *poll*. No script principal, essa ordem depende de quanto tempo o processo levou para iniciar.
`,
      exercises: [
        { id: 'm02-l3-x1', type: 'exemplo', nivel: 1, lang: 'cjs',
          prompt: 'As quatro filas, da mais urgente para a menos urgente (arquivo CommonJS).',
          code: c`console.log('1 síncrono');
setTimeout(() => console.log('4 timeout'), 0);
Promise.resolve().then(() => console.log('3 promise'));
process.nextTick(() => console.log('2 nextTick'));`,
          output: '1 síncrono\n2 nextTick\n3 promise\n4 timeout',
          explain: c`Primeiro todo o código síncrono; depois a fila do ´nextTick´; depois as microtasks (Promises); por último os timers. Os números nas mensagens mostram a ordem real.` },
        { id: 'm02-l3-e1', type: 'saida', lang: 'cjs', prompt: 'Arquivo `.cjs`. Qual a ordem?',
          code: c`process.nextTick(() => console.log('tick 1'));
Promise.resolve().then(() => {
  console.log('promise 1');
  process.nextTick(() => console.log('tick 2'));
});
queueMicrotask(() => console.log('micro'));
console.log('sync');`,
          answer: 'sync\ntick 1\npromise 1\nmicro\ntick 2',
          explain: c`Primeiro o síncrono. Depois a fila de ´nextTick´ inteira (tick 1). Depois as microtasks em ordem (promise 1, micro). O ´tick 2´ foi agendado durante as microtasks, então só roda quando a fila de microtasks termina.` },
        { id: 'm02-l3-e2', type: 'saida', lang: 'cjs', prompt: 'Agora dentro de um callback de I/O.',
          code: c`const fs = require('node:fs');

fs.readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
  process.nextTick(() => console.log('nextTick'));
});`,
          answer: 'nextTick\nimmediate\ntimeout',
          explain: c`O callback do ´readFile´ roda na fase **poll**. Ao terminar, o ´nextTick´ roda imediatamente. A próxima fase é a **check** (´setImmediate´). O timer só roda na próxima volta do loop, na fase **timers**.` },
        { id: 'm02-l3-e3', type: 'quiz', q: 'Um handler HTTP faz `for` síncrono com 2 bilhões de iterações. O que acontece com as outras requisições?',
          options: ['São atendidas em paralelo pelo thread pool', 'Ficam esperando: o event loop está bloqueado até o for terminar', 'O Node cria uma thread nova automaticamente', 'São recusadas com erro 503'], answer: 1,
          explain: c`Seu JavaScript roda numa thread só. O thread pool da libuv serve apenas para algumas operações nativas (fs, crypto, zlib, dns). CPU pesada no seu código bloqueia tudo. A saída é ´worker_threads´, que vemos no módulo 12.` },
        { id: 'm02-l3-e4', type: 'quiz', q: 'Por que um `process.nextTick` recursivo é perigoso, e um `setImmediate` recursivo não?',
          code: c`function loop() { process.nextTick(loop); }
loop();`,
          options: ['Os dois são igualmente perigosos', 'A fila de ´nextTick´ é esvaziada inteira antes de o loop seguir; a recursão impede o I/O de rodar para sempre', '´nextTick´ estoura a pilha de chamadas', '´setImmediate´ é síncrono'], answer: 1,
          explain: c`Isso se chama *I/O starvation*. ´setImmediate´ agenda para a fase *check* da **próxima** volta, então o loop continua girando e atende I/O entre as chamadas.` },
        { id: 'm02-l3-e5', type: 'lacuna', prompt: 'Quebre um trabalho grande em pedaços para não bloquear o servidor.',
          code: c`async function processarEmLotes(itens, fn, tamanho = 1000) {
  for (let i = 0; i < itens.length; i += tamanho) {
    for (const item of itens.{{0}}(i, i + tamanho)) fn(item);
    // devolve o controle ao event loop entre os lotes
    await new Promise((resolve) => {{1}}(resolve));
  }
}`,
          answers: [['slice'], ['setImmediate']],
          explain: c`Entre um lote e outro, o loop atende as requisições pendentes. Com ´process.nextTick´ ou ´Promise.resolve()´ no lugar de ´setImmediate´ isso não acontece: as duas filas são esvaziadas antes do I/O.` },
        { id: 'm02-l3-e6', type: 'desafio',
          prompt: c`Implemente ´pLimit(concurrency)´, o limitador de concorrência que pacotes como ´p-limit´ oferecem.

´´´js
const limit = pLimit(2);
const resultados = await Promise.all(urls.map((u) => limit(() => baixar(u))));
´´´

- ´limit(fn)´ devolve uma Promise com o resultado de ´fn()´.
- No máximo ´concurrency´ funções rodando ao mesmo tempo. As outras esperam numa fila, na ordem de chegada.
- Uma rejeição não pode travar a fila.
- Exponha ´limit.activeCount´ e ´limit.pendingCount´ como getters.`,
          starter: c`function pLimit(concurrency) {
  const queue = [];
  let active = 0;

  function limit(fn) {
    // seu código aqui
  }

  return limit;
}`,
          tests: c`const delay = (v, ms) => new Promise((r) => setTimeout(() => r(v), ms));
test('preserva resultados e ordem', async () => {
  const limit = pLimit(2);
  eq(await Promise.all([3, 1, 2].map((n) => limit(() => delay(n, n * 5)))), [3, 1, 2]);
});
test('nunca passa do limite', async () => {
  const limit = pLimit(3); let running = 0, peak = 0;
  const job = async () => { running++; peak = Math.max(peak, running); await delay(0, 10); running--; };
  await Promise.all(Array.from({ length: 10 }, () => limit(job)));
  eq(peak, 3);
});
test('rejeição não trava a fila', async () => {
  const limit = pLimit(1);
  const a = limit(() => Promise.reject(new Error('x'))).catch((e) => e.message);
  const b = limit(() => delay('depois', 1));
  eq(await Promise.all([a, b]), ['x', 'depois']);
});
test('activeCount e pendingCount', async () => {
  const limit = pLimit(1);
  const p = [limit(() => delay(1, 20)), limit(() => delay(2, 20))];
  await delay(0, 1);
  eq([limit.activeCount, limit.pendingCount], [1, 1]);
  await Promise.all(p);
  eq([limit.activeCount, limit.pendingCount], [0, 0]);
});`,
          solution: c`function pLimit(concurrency) {
  const queue = [];
  let active = 0;

  const next = () => {
    if (active >= concurrency || queue.length === 0) return;
    active++;
    const { fn, resolve, reject } = queue.shift();
    Promise.resolve()
      .then(fn)
      .then(resolve, reject)
      .finally(() => { active--; next(); });
  };

  function limit(fn) {
    return new Promise((resolve, reject) => {
      queue.push({ fn, resolve, reject });
      next();
    });
  }

  Object.defineProperties(limit, {
    activeCount: { get: () => active },
    pendingCount: { get: () => queue.length },
  });
  return limit;
}`,
          explain: c`O ´Promise.resolve().then(fn)´ transforma um ´throw´ síncrono de ´fn´ em rejeição, e o ´finally´ garante que ´active´ desça mesmo com erro. Você vai usar exatamente isso no projeto deste módulo.` },
      ],
    },
  ],
  project: {
    id: 'm02-p', title: 'Verificador de links concorrente',
    brief: c`
Construa ´checar.js´: recebe um arquivo de texto com uma URL por linha e verifica todas, de forma concorrente e resiliente.

´´´sh
node checar.js urls.txt --concorrencia=5 --timeout=3000 --tentativas=2
´´´

Saída esperada (uma linha por URL, na ordem do arquivo, e um resumo no fim):

´´´text
200  312ms  https://nodejs.org
404   98ms  https://exemplo.com/nao-existe
ERR  3000ms https://lento.exemplo  (TimeoutError, 2 tentativas)

3 URLs · 1 ok · 1 erro HTTP · 1 falha de rede · 4.1 s no total
´´´

Use o ´fetch´ nativo do Node (18+). Nada de bibliotecas.
`,
    starter: c`checar/
  checar.js           # leitura de argv, arquivo e impressão
  src/
    limit.js          # seu pLimit
    retry.js          # seu retry com backoff
    check.js          # checkUrl(url, { timeout }) -> { url, status, ms, error }`,
    requirements: [
      'Concorrência limitada pela opção ´--concorrencia´ (padrão 5), com seu próprio limitador',
      'Timeout real por requisição com ´AbortSignal.timeout()´, cancelando o ´fetch´',
      'Retry com backoff exponencial só para falhas de rede, timeout e status 5xx. Um 404 não é retentado',
      'Resultados impressos na ordem do arquivo, mesmo terminando fora de ordem',
      'Linhas vazias e linhas começando com ´#´ são ignoradas',
      'Resumo final com contagens e tempo total medido com ´performance.now()´',
      'Código de saída ´1´ se alguma URL falhou',
    ],
    stretch: [
      'Use método ´HEAD´ e caia para ´GET´ quando o servidor responder 405',
      'Mostre progresso na mesma linha do terminal com ´process.stdout.write("\r...")´',
      'Trate Ctrl+C: cancele as requisições pendentes com um ´AbortController´ global e imprima o resumo parcial',
    ],
  },
});
