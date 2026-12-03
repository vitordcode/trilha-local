// Conferido em 2026-12-03: MDN (Promise e Usando promises, async function, await, setTimeout e clearTimeout,
// fetch() e as exceções dele, Usando o fetch (status da resposta, corpo, cancelar um pedido), Response.ok e
// Response.json(), status HTTP, POST e Content-Type, JSON.stringify, try...catch e finally, Promise.all,
// Promise.allSettled, Array.forEach com funções async, AbortController, AbortSignal e AbortSignal.timeout()).
// Conferido no Node 24.22:
// - console.log de uma Promise pendente mostra "Promise { <pending> }"; ler .length dela dá undefined, e .map lança
//   "TypeError: tarefas.map is not a function";
// - new Request com um objeto em body manda "[object Object]"; um body em texto sem Content-Type vai como
//   "text/plain;charset=UTF-8"; um GET com body lança "TypeError: Request with GET/HEAD method cannot have body.";
// - .json() de um corpo HTML lança "SyntaxError: Unexpected token '<', …"; o fetch real sem rede rejeita com
//   "TypeError: fetch failed", e com caminho relativo ('/tarefas') rejeita com "Failed to parse URL";
// - Response com status 201 tem ok true; abort() sem motivo rejeita com DOMException "AbortError"; AbortSignal.timeout
//   rejeita com "TimeoutError"; o timer do AbortSignal.timeout não aparece em process.getActiveResourcesInfo();
// - Promise.all rejeita na primeira falha e as outras Promises continuam rodando; forEach com função async devolve
//   antes de elas terminarem; um setTimeout ligado segura o processo até disparar;
// - console.log de { status: 'fulfilled', value: [ { id: 1 }, { id: 2 } ] } cabe numa linha.
import { c, defineModule } from '../../helpers.ts';
import { js, mdn } from '../../refs.ts';

const R = {
  // Lição 1
  promessasLearn: mdn('Learn_web_development/Extensions/Async_JS/Promises', 'Como usar promises'),
  assincronoLearn: mdn('Learn_web_development/Extensions/Async_JS/Introducing', 'Introdução ao JavaScript assíncrono'),
  promise: js('Global_Objects/Promise', 'Promise'),
  usandoPromises: mdn('Web/JavaScript/Guide/Using_promises', 'Usando promises'),
  async: js('Statements/async_function', 'async function'),
  await: js('Operators/await', 'await'),
  setTimeout: mdn('Web/API/Window/setTimeout', 'setTimeout() (inglês)', 'en-US'),
  spread: js('Operators/Spread_syntax', 'Sintaxe de espalhamento (spread)'),
  // Lição 2
  fetch: mdn('Web/API/Window/fetch', 'fetch()'),
  usandoFetch: mdn('Web/API/Fetch_API/Using_Fetch', 'Usando o fetch (inglês)', 'en-US'),
  ok: mdn('Web/API/Response/ok', 'Response.ok (inglês)', 'en-US'),
  json: mdn('Web/API/Response/json', 'Response.json() (inglês)', 'en-US'),
  statusHttp: mdn('Web/HTTP/Reference/Status', 'Códigos de status HTTP'),
  tryCatch: js('Statements/try...catch', 'try...catch'),
  stringify: js('Global_Objects/JSON/stringify', 'JSON.stringify()'),
  post: mdn('Web/HTTP/Reference/Methods/POST', 'POST'),
  contentType: mdn('Web/HTTP/Reference/Headers/Content-Type', 'Content-Type'),
  // Lição 3
  all: js('Global_Objects/Promise/all', 'Promise.all()'),
  allSettled: js('Global_Objects/Promise/allSettled', 'Promise.allSettled()'),
  allSettledEn: js('Global_Objects/Promise/allSettled', 'Promise.allSettled() com exemplo (inglês)', 'en-US'),
  forEachAsync: js('Global_Objects/Array/forEach', 'forEach() e as funções async (inglês)', 'en-US'),
  abortController: mdn('Web/API/AbortController', 'AbortController (inglês)', 'en-US'),
  abort: mdn('Web/API/AbortController/abort', 'AbortController.abort() (inglês)', 'en-US'),
  abortSignal: mdn('Web/API/AbortSignal', 'AbortSignal'),
  abortTimeout: mdn('Web/API/AbortSignal/timeout_static', 'AbortSignal.timeout() (inglês)', 'en-US'),
  clearTimeout: mdn('Web/API/Window/clearTimeout', 'clearTimeout()'),
};

export default defineModule({
  id: 'js-02', num: 2, tecnologia: 'js',
  title: 'Promises, async/await e fetch',
  summary: 'Buscar dados de uma API e lidar com o tempo sem se perder em callbacks.',
  goals: [
    c`Esperar um resultado com ´async´/´await´ sem travar o resto do programa, e reconhecer o ´await´ esquecido`,
    c`Buscar e enviar dados com ´fetch´, conferindo ´response.ok´ e separando erro de rede de erro HTTP`,
    c`Fazer várias buscas ao mesmo tempo com ´Promise.all´ e ´Promise.allSettled´`,
    c`Cancelar uma busca velha ou lenta com ´AbortController´`,
  ],
  lessons: [
    // ─────────────────────────────── Lição 1 ───────────────────────────────
    {
      id: 'js-02-l1', title: 'Esperar sem travar: Promise e async/await', minutes: 30,
      refs: [R.promessasLearn(), R.assincronoLearn(), R.async(), R.await()],
      theory: c`
Até aqui, cada linha terminava antes da próxima começar. Buscar a lista de tarefas num servidor é diferente: a resposta leva um tempo para chegar, e o programa não pode ficar parado esperando, porque a página precisa continuar respondendo aos cliques. O JavaScript resolve isso com **Promises**.

### Promise: um valor que chega depois

Uma Promise é a promessa de um valor que ainda não existe. Ela começa **pendente** e termina de um de dois jeitos: **cumprida**, com o valor, ou **rejeitada**, com um erro. Depois disso, não muda mais.

Você raramente cria uma Promise: o ´fetch´ e boa parte das funções do Node já devolvem uma. Mas, para simular uma espera sem servidor nenhum, vale conhecer esta linha:

´´´js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
´´´

O ´new Promise´ recebe uma função, e essa função recebe o ´resolve´, que cumpre a Promise quando é chamado. O ´setTimeout´ chama o ´resolve´ depois de ´ms´ milissegundos. Resultado: ´sleep(300)´ é uma Promise que se cumpre depois de 300 ms. Este módulo usa essa ´sleep´ para fingir a demora de um servidor.

### ´async´ e ´await´

´´´js
async function carregarTarefas() {
  console.log('carregando…');
  await sleep(300);   // esta função pausa aqui; o resto do programa segue
  return [{ id: 1, titulo: 'Pagar a conta de luz' }];
}

const tarefas = await carregarTarefas();
console.log(tarefas.length);   // 1
´´´

- ´await promessa´ pausa a função até a Promise terminar e entrega o valor dela. Só essa função espera: o resto do programa continua rodando.
- Uma função ´async´ sempre devolve uma Promise. O valor do ´return´ vira o valor dessa Promise, e quem chama usa ´await´ para pegá-lo.
- O ´await´ só vale dentro de uma função ´async´ ou no nível de cima de um módulo. Os exercícios desta trilha rodam como módulos, então o ´await´ solto no fim do código funciona.
- Com ´await´, o código se lê de cima para baixo: cada linha espera a anterior terminar, como no código síncrono.
- Se a Promise for rejeitada, o ´await´ lança o erro naquela linha, como um ´throw´. A lição 2 trata esses erros com ´try/catch´.

Em código mais antigo, você vai encontrar ´carregarTarefas().then((tarefas) => …)´: o ´then´ recebe uma função que roda quando o valor chegar. É a mesma Promise; o ´await´ só deixa a leitura mais direta.

### O ´await´ esquecido

Sem o ´await´, você recebe a Promise, e não o valor:

´´´js
const tarefas = carregarTarefas();   // faltou o await
console.log(tarefas);                // Promise { <pending> }
console.log(tarefas.length);         // undefined: uma Promise não tem length
tarefas.map((t) => t.titulo);        // TypeError: tarefas.map is not a function
´´´

A linha que esqueceu o ´await´ não dá erro nenhum. O problema aparece depois, onde o valor é usado. Ao ver ´Promise { <pending> }´ no console, ou um ´is not a function´ num método de array, procure o ´await´ que faltou.

### Quem não espera segue em frente

Uma função ´async´ chamada sem ´await´ roda até o primeiro ´await´ dela e devolve a vez para quem chamou. O resto dela termina depois:

´´´js
async function salvar() {
  console.log('2. salvando');
  await sleep(100);
  console.log('4. salvou');
}

console.log('1. antes');
salvar();                 // sem await: quem chamou não espera
console.log('3. depois');
´´´

Às vezes é isso que você quer, como disparar um salvamento sem travar a tela. Quando a próxima linha precisa do resultado, use ´await´.
`,
      exercises: [
        { id: 'js-02-l1-x1', type: 'exemplo', nivel: 1,
          refs: [R.async('Descrição'), R.await('Descrição'), R.promessasLearn('async e await')],
          prompt: c`Uma busca que finge a demora de um servidor com ´sleep´, chamada com e sem ´await´. Compare o código com a saída e clique em **Executar no Node** para conferir.`,
          code: c`const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function buscarTarefas() {
  await sleep(300); // finge a demora de um servidor
  return [
    { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente' },
    { id: 2, titulo: 'Comprar pão', status: 'feita' },
  ];
}

console.log('carregando…');
const tarefas = await buscarTarefas();
console.log(tarefas.length, 'tarefas');
console.log(tarefas.map((t) => t.titulo));

const promessa = buscarTarefas();
console.log(promessa);
const lista = await promessa;
console.log(lista.length, 'tarefas');`,
          output: `carregando…
2 tarefas
[ 'Pagar a conta de luz', 'Comprar pão' ]
Promise { <pending> }
2 tarefas`,
          explain: c`O primeiro ´await´ pausa o programa até a lista chegar, uns 300 ms depois, e ´tarefas´ já é o array. Sem ´await´, ´promessa´ é a própria Promise, ainda pendente: o ´console.log´ mostra ´Promise { <pending> }´. O ´await´ da linha seguinte espera essa mesma Promise e entrega a lista. Dá para guardar a Promise numa variável e esperar por ela depois.` },

        { id: 'js-02-l1-q1', type: 'quiz', nivel: 1,
          refs: [R.promise('Descrição'), R.async('Descrição'), R.promessasLearn('Terminologia da promise')],
          q: 'O código abaixo esqueceu um `await`. O que o `console.log` mostra?',
          code: c`async function buscarTarefas() {
  await sleep(200);
  return [{ id: 1, titulo: 'Pagar a conta de luz' }];
}

const tarefas = buscarTarefas();
console.log(tarefas.length);`,
          options: [
            '`1`, depois de 200 ms',
            '`0`, porque a lista ainda está vazia',
            '`undefined`, na hora',
            'Nada: a linha lança `TypeError`',
          ],
          answer: 2,
          explain: c`Sem ´await´, ´tarefas´ é uma Promise, e não o array. Uma Promise não tem ´length´: ler essa propriedade dá ´undefined´ na hora, sem esperar nada. A lista nunca esteve vazia: ela só existe quando a Promise se cumprir. E ler uma propriedade que não existe não lança erro; o ´TypeError´ viria se você chamasse um método, como ´tarefas.map(…)´.` },

        { id: 'js-02-l1-s1', type: 'saida', nivel: 2,
          refs: [R.await('Descrição'), R.async('Descrição')],
          prompt: 'Uma chamada com `await` e outra sem. O que aparece na saída, linha por linha?',
          dicas: ['Com `await`, a linha seguinte espera a função terminar. Sem `await`, a função roda até o primeiro `await` dela e devolve a vez para quem chamou.'],
          code: c`const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function salvar(titulo) {
  console.log('salvando', titulo);
  await sleep(100);
  console.log('salvou', titulo);
}

console.log('início');
await salvar('Comprar pão');
console.log('meio');
salvar('Pagar a conta de luz');
console.log('fim');`,
          answer: `início
salvando Comprar pão
salvou Comprar pão
meio
salvando Pagar a conta de luz
fim
salvou Pagar a conta de luz`,
          hint: c`A segunda chamada não tem ´await´: o que vem depois dela não espera os 100 ms.`,
          explain: c`O primeiro ´salvar´ tem ´await´: o programa só chega ao ´meio´ depois de ´salvou Comprar pão´. O segundo não tem: a função escreve ´salvando…´, para no ´await sleep(100)´ e devolve a vez. O ´fim´ aparece na hora, e ´salvou Pagar a conta de luz´ só 100 ms depois, quando a pausa termina. O Node espera esse último timer antes de encerrar o programa.` },

        { id: 'js-02-l1-g1', type: 'lacuna', nivel: 2,
          refs: [R.usandoPromises('Criando uma Promise em torno de uma callback API antiga'), R.setTimeout('Working with asynchronous functions'), R.async()],
          prompt: 'Complete a pausa com Promise e a função que espera por ela.',
          contexto: c`´sleep(200)´ devolve uma Promise que se cumpre depois de 200 ms. ´carregarResumo´ espera essa pausa e devolve o resumo; ´resumo´ recebe o objeto, e não uma Promise, por isso a última linha mostra ´2´.`,
          dicas: [
            'Duas lacunas estão na linha da `sleep`; as outras duas são as palavras que esta lição apresentou.',
            'Na primeira linha, o que se cria com `new` é o tipo de valor desta lição. O `setTimeout` precisa chamar, depois de `ms`, a função que cumpre essa Promise.',
            'A função usa `await` lá dentro, então precisa da palavra que vem antes de `function`. Na chamada, sem a última lacuna, `resumo` seria uma Promise, e `resumo.pendentes` daria `undefined`.',
          ],
          code: c`const sleep = (ms) => new {{0}}((resolve) => setTimeout({{1}}, ms));

{{2}} function carregarResumo() {
  await sleep(200); // finge a demora de um servidor
  return { total: 3, pendentes: 2 };
}

const resumo = {{3}} carregarResumo();
console.log(resumo.pendentes);
// → 2`,
          answers: [['Promise'], ['resolve'], ['async'], ['await']],
          explain: c`´setTimeout(resolve, ms)´ passa o ´resolve´ sem chamar: quem chama é o timer, depois de ´ms´. Com ´setTimeout(resolve(), ms)´, a Promise se cumpriria na hora. Sem ´async´, o ´await´ de dentro da função é erro de sintaxe; sem o ´await´ da chamada, ´resumo.pendentes´ daria ´undefined´.` },

        { id: 'js-02-l1-d1', type: 'desafio', nivel: 3,
          refs: [R.await('Descrição'), R.usandoPromises('Criando uma Promise em torno de uma callback API antiga'), R.spread('Espalhamento em objetos literais')],
          prompt: c`Ao marcar uma tarefa como feita, o app avisa o servidor, e a resposta demora. Escreva ´esperarEConcluir(tarefa, ms)´, uma função ´async´ que espera ´ms´ milissegundos, fingindo essa demora, e devolve uma **cópia** da tarefa com ´status: 'feita'´.

- A tarefa recebida não muda.
- A espera não trava o programa: a função devolve a Promise na hora, e só ela espera.

O código inicial já traz a ´sleep(ms)´ da teoria, a Promise que se cumpre depois de ´ms´ milissegundos: a sua função espera com ela.`,
          contexto: c`Com ´const lampada = { id: 2, titulo: 'Trocar a lâmpada', status: 'pendente' }´:

| Chamada | O que se espera |
|---|---|
| ´esperarEConcluir(lampada, 200)´ | uma Promise, na hora |
| ´await esperarEConcluir(lampada, 200)´ | ´{ id: 2, titulo: 'Trocar a lâmpada', status: 'feita' }´, uns 200 ms depois |
| ´lampada.status´, depois da chamada | continua ´'pendente'´ |

Os testes medem o tempo com folga: a cópia não pode chegar antes de ´ms´, e a chamada não pode segurar o programa durante a espera.`,
          dicas: [
            'São duas partes, nesta ordem: esperar e depois montar a cópia. A `sleep` do código inicial devolve uma Promise que se cumpre depois de `ms`.',
            'Só chamar a `sleep` não basta: a função segue na hora e devolve a cópia sem esperar. Falta a palavra da teoria que faz a sua função parar numa Promise. Um `return` dentro do callback de um `setTimeout` também não serve: ele volta para o timer, e não para a sua função.',
            'Para a cópia, use o jeito de copiar um objeto trocando uma chave, do módulo Funções, arrays e objetos no dia a dia. Mudar `tarefa.status` direto mudaria a tarefa de quem chamou.',
          ],
          starter: c`// Cada tarefa é um objeto como este:
// { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente' }

// a sleep da teoria: uma Promise que se cumpre depois de ms milissegundos
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function esperarEConcluir(tarefa, ms) {
  // espere ms milissegundos e devolva uma cópia
  // da tarefa com status 'feita'
}`,
          solution: c`const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function esperarEConcluir(tarefa, ms) {
  await sleep(ms);
  return { ...tarefa, status: 'feita' };
}`,
          tests: c`const $lampada = () => ({ id: 2, titulo: 'Trocar a lâmpada', status: 'pendente', categoria: 'casa' });

// Junta à mensagem do Node, de um erro que escapou de esperarEConcluir, uma explicação em português.
const $explicarErro = (e) => {
  let porque = '';
  if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe; confira se ele está escrito igual ao da declaração';
  else if (e instanceof TypeError) porque = ': o código usou um valor que não é o que parece, como undefined ou uma Promise sem await';
  return new Error('esperarEConcluir lançou um erro (' + (e?.message ?? e) + ')' + porque);
};

// Chama esperarEConcluir e, se ela lançar um erro, mostra a mensagem do Node com a explicação.
const $esperarSemErro = async (tarefa, ms) => {
  try {
    return await esperarEConcluir(tarefa, ms);
  } catch (e) {
    throw $explicarErro(e);
  }
};

test('devolve uma cópia da tarefa com status feita', async () => {
  const tarefa = $lampada();
  const r = await $esperarSemErro(tarefa, 50);
  ok(r !== undefined, 'esperarEConcluir devolveu undefined. Um return dentro do callback do setTimeout volta para o timer, e não para a sua função: espere com await sleep(ms) e devolva a cópia depois');
  ok(r !== tarefa, 'esperarEConcluir devolveu a própria tarefa recebida: devolva uma cópia (um objeto novo)');
  eq(r, { id: 2, titulo: 'Trocar a lâmpada', status: 'feita', categoria: 'casa' }, 'a cópia tem todas as chaves da tarefa e o status "feita"');
});

test('espera ms antes de devolver', async () => {
  const inicio = performance.now();
  const r = await $esperarSemErro($lampada(), 200);
  const passou = performance.now() - inicio;
  ok(r !== undefined, 'esperarEConcluir devolveu undefined (faltou o return depois da espera?)');
  ok(passou >= 180, 'a cópia chegou em ' + Math.round(passou) + ' ms, antes dos 200 ms pedidos. O await só espera uma Promise: faltou o await antes da sleep(ms)? Se ele está lá, confira a sleep: ela devolve uma Promise, e o setTimeout recebe o resolve sem chamar e o ms, como em setTimeout(resolve, ms). Um await num setTimeout também não espera, porque o setTimeout não devolve uma Promise');
  ok(passou < 1500, 'a cópia levou ' + Math.round(passou) + ' ms para chegar, e o pedido era de 200 ms: a sleep recebe milissegundos, sem conta nenhuma');
});

test('devolve a Promise na hora, sem travar o programa', async () => {
  const inicio = performance.now();
  let p;
  try {
    p = esperarEConcluir($lampada(), 300);
  } catch (e) {
    throw new Error('esperarEConcluir lançou um erro na hora da chamada (' + (e?.message ?? e) + ')');
  }
  const travou = performance.now() - inicio;
  ok(p && typeof p.then === 'function', 'esperarEConcluir precisa devolver uma Promise: declare a função com async');
  ok(travou < 150, 'a chamada segurou o programa por ' + Math.round(travou) + ' ms: um laço que fica olhando o relógio trava tudo. Espere com await sleep(ms), que pausa só a sua função');
  try {
    await p;
  } catch (e) {
    throw $explicarErro(e);
  }
});

test('a tarefa recebida não muda', async () => {
  const tarefa = $lampada();
  const antes = structuredClone(tarefa);
  await $esperarSemErro(tarefa, 50);
  eq(tarefa, antes, 'a tarefa recebida mudou: ela precisa continuar "pendente". Monte a cópia com spread em vez de trocar tarefa.status');
});`,
          explain: c`O ´await sleep(ms)´ pausa só esta função, e o ´return´ depois dele vira o valor da Promise. ´return new Promise((resolve) => setTimeout(() => resolve({ ...tarefa, status: 'feita' }), ms))´ também passa: é a mesma espera, escrita à mão. O que não funciona é esperar com um laço que olha o relógio: ele acerta o tempo, mas trava o programa inteiro durante a espera, cliques e outras buscas incluídos.` },
      ],
    },

    // ─────────────────────────────── Lição 2 ───────────────────────────────
    {
      id: 'js-02-l2', title: 'Buscar dados com fetch', minutes: 40,
      refs: [R.fetch(), R.usandoFetch(), R.ok(), R.tryCatch()],
      theory: c`
O ´fetch´ é a função do navegador, e do Node, que pede dados a um servidor. Ele devolve uma Promise, então tudo da lição 1 vale aqui.

### Buscar e ler o corpo

´´´js
const resposta = await fetch('/tarefas');
const tarefas = await resposta.json();
´´´

São dois ´await´. O primeiro espera a **resposta**: o status e os cabeçalhos já chegaram, mas o corpo pode ainda estar a caminho. O segundo, em ´resposta.json()´, lê o corpo inteiro e converte o JSON em objetos e arrays. Esquecer o segundo ´await´ deixa ´tarefas´ como uma Promise, como na lição 1.

´'/tarefas'´ é um caminho no mesmo site da página: no navegador, ele vira ´https://<o site>/tarefas´. No Node, o ´fetch´ de verdade precisa da URL inteira, com ´http://´.

Nos exercícios, a trilha **simula a API**, e nada sai para a internet. Nos exemplos, o código começa importando ´simularFetch´ de ´./fetch-falso.js´ e cria um ´fetch´ que responde pelas rotas de uma lista; nos desafios, os testes fazem isso por você. O resto do código é o mesmo que você escreveria numa página.

### ´ok´ e ´status´

Toda resposta tem um ´status´, o código HTTP, e um ´ok´, que é ´true´ quando o status está entre 200 e 299:

| Status | O que significa | ´ok´ |
|---|---|---|
| ´200´ | deu certo | ´true´ |
| ´201´ | criado, a resposta comum a um POST | ´true´ |
| ´400´ | o pedido veio errado, como uma tarefa sem título | ´false´ |
| ´404´ | não encontrado | ´false´ |
| ´500´ | o servidor quebrou | ´false´ |

### Erro HTTP não rejeita

Aqui está a pegadinha: um 404 ou um 500 é uma resposta como outra qualquer. O ´fetch´ **cumpre** a Promise, com ´ok: false´. Ele só **rejeita** quando nem chega resposta:

| O que aconteceu | A Promise do ´fetch´ | O que você recebe |
|---|---|---|
| o servidor respondeu 200 | cumpre | ´ok: true´ e o corpo com os dados |
| o servidor respondeu 404 ou 500 | cumpre | ´ok: false´ e um corpo de erro |
| sem rede, servidor fora do ar, URL inválida | rejeita | um ´TypeError´: no Node, ´fetch failed´ quando a rede ou o servidor falha, e ´Failed to parse URL from …´ com uma URL inválida |

Quem decide que ´ok: false´ é erro é você, antes de ler o corpo:

´´´js
async function buscarTarefas() {
  const resposta = await fetch('/tarefas');
  if (!resposta.ok) {
    throw new Error(´falha ao buscar tarefas: §{resposta.status}´);
  }
  return resposta.json();
}
´´´

Sem esse ´if´, o código segue com o corpo do erro como se fosse a lista. Se ele for um objeto como ´{ erro: 'banco fora do ar' }´, ´tarefas.map´ quebra mais adiante, longe da causa. Se for uma página HTML, o próprio ´.json()´ lança ´SyntaxError: Unexpected token '<'´.

O ´return resposta.json()´ não precisa de ´await´: uma função ´async´ que devolve uma Promise entrega o valor dela, e quem chama ´await buscarTarefas()´ recebe a lista.

### ´try/catch´ em volta do ´await´

Quando a Promise rejeita, o ´await´ lança o erro naquela linha. Um ´try/catch´ pega os dois casos, a rejeição do ´fetch´ e o ´Error´ que você lançou para o ´!ok´:

´´´js
async function carregarTela() {
  try {
    const tarefas = await buscarTarefas();
    mostrarLista(tarefas);
  } catch (erro) {
    mostrarAviso('Não deu para carregar as tarefas: ' + erro.message);
  }
}
´´´

Repare na divisão do trabalho: ´buscarTarefas´ lança, e quem chama decide o que mostrar. Se ´buscarTarefas´ pegasse o erro e devolvesse ´[]´, a tela mostraria "nenhuma tarefa" quando, na verdade, a busca falhou.

### Enviar dados: POST

´´´js
const resposta = await fetch('/tarefas', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ titulo: 'Comprar pão' }),
});
const criada = await resposta.json();   // a API devolve a tarefa com id
´´´

- ´method´: sem ele, o ´fetch´ faz um GET, e um GET com ´body´ é recusado na hora com ´TypeError´.
- ´body´ é texto. Um objeto passado direto vira ´'[object Object]'´: passe por ´JSON.stringify´.
- ´Content-Type: application/json´ avisa o servidor que o corpo é JSON. Sem ele, um corpo de texto vai como ´text/plain´, e muitos servidores não o leem como JSON.
- A resposta de um POST também precisa da conferência de ´ok´: um 400 diz que o pedido veio errado.
`,
      exercises: [
        { id: 'js-02-l2-x1', type: 'exemplo', nivel: 1,
          refs: [R.fetch('Valor de retorno'), R.usandoFetch('Checking response status'), R.json()],
          prompt: c`Uma busca que dá certo e uma que volta com 404. Repare que nenhuma das duas lança erro. Clique em **Executar no Node** para conferir.`,
          code: c`// a trilha simula a API: este fetch responde sem sair para a internet
import { simularFetch } from './fetch-falso.js';
const fetch = simularFetch({
  '/tarefas': {
    json: [
      { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente' },
      { id: 2, titulo: 'Comprar pão', status: 'feita' },
    ],
  },
  '/tarefas/99': { status: 404, json: { erro: 'tarefa não encontrada' } },
});

const resposta = await fetch('/tarefas');
console.log(resposta.ok, resposta.status);
const tarefas = await resposta.json();
console.log(tarefas.map((t) => t.titulo));

const outra = await fetch('/tarefas/99');
console.log(outra.ok, outra.status);
console.log(await outra.json());`,
          output: `true 200
[ 'Pagar a conta de luz', 'Comprar pão' ]
false 404
{ erro: 'tarefa não encontrada' }`,
          explain: c`O primeiro ´await´ entrega a resposta, com ´ok´ e ´status´; o segundo, em ´resposta.json()´, lê o corpo e converte o JSON num array de verdade. O 404 não lançou erro: o servidor respondeu, então o ´fetch´ cumpriu a Promise com ´ok: false´. O corpo dessa resposta é o objeto de erro da API, e não uma tarefa: é por isso que se confere ´ok´ antes de usar o corpo.` },

        { id: 'js-02-l2-q1', type: 'quiz', nivel: 1,
          refs: [R.fetch('Valor de retorno'), R.ok(), R.usandoFetch('Checking response status')],
          q: 'A API respondeu `404` para `fetch(\'/tarefas/99\')`. O que acontece com a Promise que o `fetch` devolveu?',
          options: [
            'É cumprida com uma resposta em que `ok` é `false` e `status` é `404`',
            'É rejeitada com um `TypeError`, e o código pula para o `catch`',
            'É cumprida com `undefined`, porque não veio nenhuma tarefa',
            'É rejeitada com um `Error` cuja mensagem traz o status `404`',
          ],
          answer: 0,
          explain: c`O servidor respondeu, então o ´fetch´ cumpre a Promise: a resposta chega com ´ok: false´, ´status: 404´ e um corpo de erro. O ´fetch´ só rejeita, com ´TypeError´, quando nem chega resposta, como sem rede. Um ´Error´ com o status só existe se o seu código lançar, depois de conferir ´resposta.ok´. E a resposta nunca é ´undefined´: o corpo de erro se lê com ´.json()´ como qualquer outro.` },

        { id: 'js-02-l2-s1', type: 'saida', nivel: 2,
          refs: [R.fetch('Exceções'), R.tryCatch('Descrição'), R.statusHttp()],
          prompt: 'A mesma função de busca em quatro caminhos. A trilha simula a API: um caminho que ela não conhece responde 404, como uma API de verdade. O que aparece na saída, linha por linha?',
          dicas: ['O `fetch` só rejeita quando não chega resposta. Quando chega uma resposta de erro, quem lança é o `if (!resposta.ok)`, e `erro.name` diz qual dos dois foi.'],
          code: c`// a trilha simula a API: este fetch responde sem sair para a internet
import { simularFetch } from './fetch-falso.js';
const fetch = simularFetch({
  '/tarefas': { json: [{ id: 1, titulo: 'Comprar pão' }] },
  '/usuarios': { status: 500, json: { erro: 'banco fora do ar' } },
  '/tags': { falhaDeRede: true },
});

async function buscar(caminho) {
  try {
    const resposta = await fetch(caminho);
    if (!resposta.ok) throw new Error('status ' + resposta.status);
    const dados = await resposta.json();
    return 'chegaram ' + dados.length;
  } catch (erro) {
    return erro.name + ': ' + erro.message;
  }
}

console.log(await buscar('/tarefas'));
console.log(await buscar('/usuarios'));
console.log(await buscar('/tags'));
console.log(await buscar('/projetos'));`,
          answer: `chegaram 1
Error: status 500
TypeError: fetch failed
Error: status 404`,
          hint: c`´erro.name´ é o tipo do erro: ´Error´ para o que o seu código lançou, ´TypeError´ para a rejeição do ´fetch´.`,
          explain: c`Só ´/tags´ rejeita: sem rede, não chega resposta, e o ´await fetch´ lança o ´TypeError´ do próprio ´fetch´. ´/usuarios´ e ´/projetos´ responderam, com 500 e 404: o ´fetch´ cumpriu a Promise, e quem lançou foi o ´if (!resposta.ok)´. Sem esse ´if´, ´dados.length´ de ´{ erro: 'banco fora do ar' }´ daria ´undefined´, e a função diria "chegaram undefined". O mesmo ´catch´ pega as duas origens.` },

        { id: 'js-02-l2-g1', type: 'lacuna', nivel: 2,
          refs: [R.usandoFetch('Setting a body'), R.stringify(), R.contentType(), R.post()],
          prompt: 'Complete a função que cria uma tarefa na API com um POST.',
          contexto: c`´criarTarefa({ titulo: 'Comprar pão' })´ manda um POST para ´/tarefas´ com o corpo em JSON e devolve a tarefa que a API criou, já com ´id´ e ´status´. Se a API responder com erro, como um 400 para uma tarefa sem título, a função lança ´Error´ com o status.`,
          dicas: [
            'As lacunas seguem a ordem da teoria: a opção que escolhe o verbo HTTP, o tipo do corpo, o jeito de transformar o objeto em texto e as duas partes da resposta.',
            'O tipo do JSON tem duas partes separadas por uma barra. O objeto vira texto com o método de `JSON` que faz o contrário do `JSON.parse`.',
            'Na conferência, é a propriedade que fica `true` entre 200 e 299. No `return`, é o método que lê o corpo e converte o JSON, o mesmo do GET.',
          ],
          code: c`async function criarTarefa(dados) {
  const resposta = await fetch('/tarefas', {
    {{0}}: 'POST',
    headers: { 'Content-Type': '{{1}}' },
    body: JSON.{{2}}(dados),
  });
  if (!resposta.{{3}}) {
    throw new Error('falha ao criar a tarefa: ' + resposta.status);
  }
  return resposta.{{4}}();
}

const nova = await criarTarefa({ titulo: 'Comprar pão' });
console.log(nova);
// → { id: 7, titulo: 'Comprar pão', status: 'pendente' }`,
          answers: [['method'], ['application/json', 'application/json; charset=utf-8', 'application/json; charset=UTF-8'], ['stringify'], ['ok'], ['json']],
          explain: c`Sem ´method: 'POST'´, o ´fetch´ faria um GET, e um GET com ´body´ é recusado na hora. Sem ´JSON.stringify´, o corpo iria como ´'[object Object]'´. A conferência de ´ok´ vale para o POST também: o 201 de "criado" passa, e o 400 de "faltou o título" vira erro antes de alguém usar o corpo como se fosse uma tarefa.` },

        { id: 'js-02-l2-d1', type: 'desafio', nivel: 2,
          refs: [R.usandoFetch('Checking response status'), R.ok(), R.json('Exceptions')],
          prompt: c`Escreva ´buscarTarefas()´, uma função ´async´ que busca ´GET /tarefas´ e devolve a lista, ou seja, o JSON da resposta.

- Se a resposta não for ´ok´, a função lança um ´Error´ com o status na mensagem, como ´falha ao buscar tarefas: 500´.
- Se a rede falhar, a função também lança: o erro do ´fetch´ pode subir como veio.

Nos testes, a trilha troca o ´fetch´ por uma API simulada a cada teste. Use o caminho ´'/tarefas'´, como numa página.`,
          contexto: c`| A API responde | ´await buscarTarefas()´ |
|---|---|
| 200 com ´[{ id: 1, titulo: 'Pagar a conta de luz' }, …]´ | devolve esse array |
| 500 com ´{ erro: 'banco fora do ar' }´ | lança ´Error: falha ao buscar tarefas: 500´ |
| 404, ou 500 com uma página HTML no corpo | lança um ´Error´ com o status |
| nada: a rede caiu | lança (o ´TypeError: fetch failed´ do ´fetch´) |

Os testes também conferem que a função fez um só ´GET /tarefas´.`,
          dicas: [
            'São dois `await`, como na teoria: um para a resposta e outro para o corpo. A conferência fica entre os dois.',
            'O `fetch` não rejeita com 500: a resposta chega com `ok` falso. Confira `resposta.ok` antes de ler o corpo, porque um corpo de erro pode nem ser JSON.',
            'Se `ok` for falso, lance um `new Error` com `resposta.status` na mensagem. Para o erro de rede, não precisa de nada: sem `try/catch`, a rejeição do `fetch` já sobe para quem chamou.',
          ],
          starter: c`// GET /tarefas responde com a lista de tarefas:
// [{ id: 1, titulo: 'Pagar a conta de luz', status: 'pendente' }, ...]

async function buscarTarefas() {
  // busque /tarefas e devolva a lista;
  // lance um Error com o status se a resposta não for ok
}`,
          solution: c`async function buscarTarefas() {
  const resposta = await fetch('/tarefas');
  if (!resposta.ok) {
    throw new Error(´falha ao buscar tarefas: §{resposta.status}´);
  }
  return resposta.json();
}`,
          tests: c`const $tarefasDaApi = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente' },
  { id: 2, titulo: 'Comprar pão', status: 'feita' },
];
const $mostrar = (v) => (v instanceof Promise ? 'uma Promise' : JSON.stringify(v) ?? String(v));

// Instala a API de teste no fetch global e devolve o fetch simulado (com as chamadas anotadas em f.chamadas).
// Um fetch ou uma simularFetch declarados no seu código escondem os dos testes, e o teste avisa antes de rodar.
const $instalar = (rotas) => {
  ok(simularFetch === globalThis.simularFetch, 'o seu código declara uma simularFetch, que esconde a que os testes usam: apague essa declaração. Nos desafios, os testes simulam a API por você');
  const f = simularFetch(rotas);
  globalThis.fetch = f;
  ok(fetch === f, 'o seu código declara o próprio fetch (como o const fetch = simularFetch(...) dos exemplos), e ele esconde o fetch que os testes instalam: apague essa linha. Nos desafios, os testes simulam a API por você');
  return f;
};

// Uma Promise que rejeita sem ninguém esperar por ela (um fetch sem await, por exemplo) derrubaria o processo
// antes de mostrar os resultados: aqui ela só aparece no console, e os testes explicam o engano.
process.on('unhandledRejection', (e) => console.error('Promise rejeitada sem await: ' + (e?.message ?? e)));

// Roda buscarTarefas e devolve { valor } ou { erro }: alguns testes esperam que ela lance.
const $rodarBusca = async () => {
  try {
    return { valor: await buscarTarefas() };
  } catch (erro) {
    return { erro };
  }
};

// Explica em português um erro que o teste não esperava.
const $explicarErro = (erro) => {
  const msg = String(erro?.message ?? erro);
  let porque = '';
  if (erro instanceof ReferenceError) porque = ': o código usa um nome que não existe (confira se escreveu fetch e os nomes das variáveis do mesmo jeito em todo lugar)';
  else if (erro instanceof TypeError && /is not a function/.test(msg)) porque = ': o código chamou um método de um valor que não tem esse método. Sem await antes do fetch, a resposta é uma Promise, e uma Promise não tem json()';
  else if (erro instanceof TypeError) porque = ': o código leu algo de um valor que não é o esperado';
  else if (/undefined/.test(msg)) porque = ': o status saiu undefined, sinal de que faltou o await antes do fetch (sem ele, a resposta é uma Promise, que não tem ok nem status)';
  return new Error('buscarTarefas lançou um erro (' + msg + ')' + porque);
};

// Confere o erro de uma resposta sem ok: um Error com o status na mensagem.
const $conferirErroComStatus = (r, status) => {
  ok(r.erro !== undefined, 'com a API respondendo ' + status + ', buscarTarefas devolveu ' + $mostrar(r.valor) + ' em vez de lançar. O fetch não rejeita com ' + status + ': confira resposta.ok e lance um Error quando ele for falso');
  ok(!(r.erro instanceof SyntaxError), 'o código leu o corpo com .json() antes de conferir resposta.ok (' + r.erro.message + '). Com erro, o corpo pode nem ser JSON, como esta página HTML: confira ok primeiro');
  if (r.erro instanceof TypeError || r.erro instanceof ReferenceError) throw $explicarErro(r.erro);
  ok(r.erro instanceof Error, 'lance um Error (new Error(...)), e não ' + $mostrar(r.erro));
  const msg = String(r.erro.message);
  ok(!/undefined/.test(msg), 'a mensagem do erro saiu "' + msg + '": o status ficou undefined. Faltou o await antes do fetch? Sem ele, a resposta é uma Promise, que não tem ok nem status');
  ok(msg.includes(String(status)), 'a mensagem do erro precisa ter o status (' + status + '), e chegou "' + msg + '"');
};

test('devolve a lista da API', async () => {
  const f = $instalar({ 'GET /tarefas': { json: $tarefasDaApi } });
  const r = await $rodarBusca();
  if (r.erro) throw $explicarErro(r.erro);
  ok(!(r.valor instanceof Response), 'buscarTarefas devolveu a resposta inteira: leia o corpo com await resposta.json() e devolva a lista');
  ok(r.valor !== undefined, 'buscarTarefas devolveu undefined (faltou o return?)');
  eq(r.valor, $tarefasDaApi, 'buscarTarefas precisa devolver a lista que a API respondeu');
  eq(f.chamadas.length, 1, 'buscarTarefas precisa fazer um fetch só');
  eq(f.chamadas[0].method, 'GET', 'a busca da lista é um GET');
  eq(new URL(f.chamadas[0].url).pathname, '/tarefas', 'o caminho da busca é /tarefas');
});

test('com status 500, lança um Error com o status', async () => {
  $instalar({ 'GET /tarefas': { status: 500, json: { erro: 'banco fora do ar' } } });
  $conferirErroComStatus(await $rodarBusca(), 500);
});

test('com uma página HTML de erro no corpo, lança o Error com o status', async () => {
  $instalar({ 'GET /tarefas': { status: 500, texto: '<h1>Erro interno</h1>', headers: { 'content-type': 'text/html' } } });
  $conferirErroComStatus(await $rodarBusca(), 500);
});

test('com status 404, também lança', async () => {
  $instalar({ 'GET /tarefas': { status: 404, json: { erro: 'não encontrado' } } });
  const r = await $rodarBusca();
  ok(r.erro !== undefined, 'com a API respondendo 404, buscarTarefas devolveu ' + $mostrar(r.valor) + ' em vez de lançar: confira resposta.ok, que vale para todo status de erro, e não um status só');
  $conferirErroComStatus(r, 404);
});

test('sem rede, também lança', async () => {
  $instalar({ 'GET /tarefas': { falhaDeRede: true } });
  const r = await $rodarBusca();
  ok(r.erro !== undefined, 'sem rede, buscarTarefas devolveu ' + $mostrar(r.valor) + ' em vez de lançar. Devolver um valor no lugar do erro faz a tela mostrar "nenhuma tarefa" quando, na verdade, a busca falhou: deixe o erro subir');
});`,
          explain: c`O ´if (!resposta.ok)´ entre os dois passos é o que separa a lista do corpo de erro. Ele vem antes do ´.json()´ porque um corpo de erro pode nem ser JSON, como a página HTML de um dos testes. Comparar ´resposta.status !== 200´ também passa aqui, mas recusaria um 201 ou um 204, que também são sucesso: ´ok´ cobre a faixa inteira. Sem ´try/catch´, o erro de rede sobe sozinho, e quem chama decide o que mostrar.` },

        { id: 'js-02-l2-d2', type: 'desafio', nivel: 3,
          refs: [R.usandoFetch('Setting a body'), R.stringify(), R.contentType(), R.statusHttp()],
          prompt: c`Escreva ´criarTarefa(dados)´, uma função ´async´ que cria uma tarefa na API:

- envia ´POST /tarefas´ com os dados no corpo, em JSON, e o cabeçalho ´Content-Type: application/json´;
- devolve a tarefa que a API criou, ou seja, o JSON da resposta, que vem com ´id´ e ´status´;
- se a resposta não for ´ok´, lança um ´Error´ com o status na mensagem. A API responde 400 quando falta o título.

Os dados recebidos não mudam.`,
          contexto: c`| Chamada | A API responde | ´criarTarefa´ |
|---|---|---|
| ´criarTarefa({ titulo: 'Lavar a louça', categoria: 'casa' })´ | 201 com ´{ id: 7, status: 'pendente', titulo: 'Lavar a louça', categoria: 'casa' }´ | devolve essa tarefa |
| ´criarTarefa({ categoria: 'casa' })´ | 400 com ´{ erro: 'o título é obrigatório' }´ | lança um ´Error´ com ´400´ na mensagem |

Os testes conferem o pedido que chegou à API: o método, o ´Content-Type´ e o corpo, que precisa ser o JSON dos dados recebidos.`,
          dicas: [
            'É o `fetch` da teoria com um segundo argumento: um objeto de opções com o método, os cabeçalhos e o corpo.',
            'O corpo precisa ser texto: um objeto passado direto chega como `"[object Object]"`. E sem `method`, o `fetch` faz um GET, que recusa qualquer corpo.',
            'Depois do `await fetch(...)`, confira `resposta.ok` como em `buscarTarefas` e lance com o status. Só então devolva o JSON da resposta: é a tarefa que a API criou, com o `id`, e não os dados que você mandou.',
          ],
          starter: c`// POST /tarefas cria a tarefa e responde 201 com ela:
// { id: 7, status: 'pendente', titulo: 'Lavar a louça', ... }
// Sem título, a API responde 400.

async function criarTarefa(dados) {
  // envie os dados em JSON e devolva a tarefa criada;
  // lance um Error com o status se a resposta não for ok
}`,
          solution: c`async function criarTarefa(dados) {
  const resposta = await fetch('/tarefas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  });
  if (!resposta.ok) {
    throw new Error(´falha ao criar a tarefa: §{resposta.status}´);
  }
  return resposta.json();
}`,
          tests: c`const $novaTarefa = () => ({ titulo: 'Lavar a louça', categoria: 'casa' });
const $mostrar = (v) => (v instanceof Promise ? 'uma Promise' : JSON.stringify(v) ?? String(v));

// A API de teste: cria a tarefa com id 7 quando o corpo é um JSON com título; senão, responde 400.
// Instala a API de teste no fetch global e devolve o fetch simulado (com as chamadas anotadas em f.chamadas).
// Um fetch ou uma simularFetch declarados no seu código escondem os dos testes, e o teste avisa antes de rodar.
const $instalar = (rotas) => {
  ok(simularFetch === globalThis.simularFetch, 'o seu código declara uma simularFetch, que esconde a que os testes usam: apague essa declaração. Nos desafios, os testes simulam a API por você');
  const f = simularFetch(rotas);
  globalThis.fetch = f;
  ok(fetch === f, 'o seu código declara o próprio fetch (como o const fetch = simularFetch(...) dos exemplos), e ele esconde o fetch que os testes instalam: apague essa linha. Nos desafios, os testes simulam a API por você');
  return f;
};

const $apiDeCriar = () => $instalar({
  'POST /tarefas': (pedido) => {
    let dados;
    try {
      dados = JSON.parse(pedido.body);
    } catch {
      return { status: 400, json: { erro: 'o corpo não é JSON' } };
    }
    if (!dados?.titulo) return { status: 400, json: { erro: 'o título é obrigatório' } };
    return { status: 201, json: { id: 7, status: 'pendente', ...dados } };
  },
});

// Uma Promise que rejeita sem ninguém esperar por ela (um fetch sem await, por exemplo) derrubaria o processo
// antes de mostrar os resultados: aqui ela só aparece no console, e os testes explicam o engano.
process.on('unhandledRejection', (e) => console.error('Promise rejeitada sem await: ' + (e?.message ?? e)));

// Roda criarTarefa e devolve { valor } ou { erro }: um dos testes espera que ela lance.
const $rodarCriar = async (dados) => {
  try {
    return { valor: await criarTarefa(dados) };
  } catch (erro) {
    return { erro };
  }
};

// Explica em português um erro que o teste não esperava.
const $explicarErro = (erro) => {
  const msg = String(erro?.message ?? erro);
  let porque = '';
  if (erro instanceof TypeError && /GET\/HEAD/.test(msg)) porque = ': o fetch recusou um corpo num GET. Sem method: \'POST\' nas opções, o fetch faz um GET';
  else if (erro instanceof ReferenceError) porque = ': o código usa um nome que não existe (confira os nomes das variáveis)';
  else if (erro instanceof TypeError && /is not a function/.test(msg)) porque = ': o código chamou um método de um valor que não tem esse método. Sem await antes do fetch, a resposta é uma Promise, e uma Promise não tem json()';
  else if (erro instanceof TypeError) porque = ': o código leu algo de um valor que não é o esperado';
  else if (/400/.test(msg)) porque = ': a API respondeu 400, que é o que ela faz quando o corpo não é um JSON com título. Confira o JSON.stringify e o Content-Type';
  else if (/undefined/.test(msg)) porque = ': o status saiu undefined, sinal de que faltou o await antes do fetch';
  return new Error('criarTarefa lançou um erro (' + msg + ')' + porque);
};

test('envia um POST para /tarefas com os dados em JSON', async () => {
  const f = $apiDeCriar();
  const dados = $novaTarefa();
  const r = await $rodarCriar(dados);
  if (f.chamadas.length === 0) throw r.erro ? $explicarErro(r.erro) : new Error('criarTarefa não chamou o fetch');
  const pedido = f.chamadas[0];
  eq(pedido.method, 'POST', 'o método precisa ser POST: sem method nas opções, o fetch faz um GET');
  eq(new URL(pedido.url).pathname, '/tarefas', 'o POST vai para /tarefas');
  const tipo = pedido.headers['content-type'];
  ok(String(tipo ?? '').startsWith('application/json'), 'o cabeçalho Content-Type precisa ser application/json, e chegou ' + (tipo ? '"' + tipo + '"' : 'sem ele') + ': sem esse cabeçalho, o fetch manda o texto como text/plain');
  ok(pedido.body !== null, 'o POST chegou sem corpo: mande os dados em body, passados por JSON.stringify');
  ok(pedido.body !== '[object Object]', 'o corpo chegou como "[object Object]": um objeto passado direto em body vira esse texto. Passe os dados por JSON.stringify');
  let corpo;
  try {
    corpo = JSON.parse(pedido.body);
  } catch {
    throw new Error('o corpo enviado não é JSON: ' + pedido.body);
  }
  eq(corpo, dados, 'o corpo precisa ser o JSON dos dados recebidos, sem tirar nem pôr');
});

test('devolve a tarefa criada pela API', async () => {
  $apiDeCriar();
  const r = await $rodarCriar($novaTarefa());
  if (r.erro) throw $explicarErro(r.erro);
  ok(!(r.valor instanceof Response), 'criarTarefa devolveu a resposta inteira: leia o corpo com await resposta.json() e devolva a tarefa');
  ok(r.valor !== undefined, 'criarTarefa devolveu undefined (faltou o return?)');
  ok(r.valor?.id === 7, 'devolva a tarefa que a API respondeu, com o id que ela criou (7), e não os dados que você mandou');
  eq(r.valor, { id: 7, status: 'pendente', titulo: 'Lavar a louça', categoria: 'casa' }, 'a tarefa criada é o JSON da resposta');
});

test('com status 400, lança um Error com o status', async () => {
  $apiDeCriar();
  const r = await $rodarCriar({ categoria: 'casa' });
  ok(r.erro !== undefined, 'a API respondeu 400 (tarefa sem título), e criarTarefa devolveu ' + $mostrar(r.valor) + ' em vez de lançar: confira resposta.ok também no POST');
  if (r.erro instanceof TypeError || r.erro instanceof ReferenceError) throw $explicarErro(r.erro);
  ok(r.erro instanceof Error, 'lance um Error (new Error(...)), e não ' + $mostrar(r.erro));
  const msg = String(r.erro.message);
  ok(!/undefined/.test(msg), 'a mensagem do erro saiu "' + msg + '": o status ficou undefined. Faltou o await antes do fetch? Sem ele, a resposta é uma Promise, que não tem ok nem status');
  ok(msg.includes('400'), 'a mensagem do erro precisa ter o status (400), e chegou "' + msg + '"');
});

test('não muda os dados recebidos', async () => {
  $apiDeCriar();
  const dados = $novaTarefa();
  const antes = structuredClone(dados);
  await $rodarCriar(dados);
  eq(dados, antes, 'os dados recebidos mudaram depois da chamada: mande os dados como vieram, sem acrescentar chaves neles');
});`,
          explain: c`As opções do ´fetch´ dizem tudo o que o servidor precisa saber: o método, o tipo do corpo e o corpo em texto. Depois, é o mesmo caminho do GET: conferir ´ok´ e ler o JSON. A tarefa que volta é a da API, com o ´id´ que ela gerou: é ela que vai para a lista da tela. ´headers: new Headers({ 'Content-Type': 'application/json' })´ também passa; o nome do cabeçalho não diferencia maiúsculas de minúsculas.` },
      ],
    },

    // ─────────────────────────────── Lição 3 ───────────────────────────────
    {
      id: 'js-02-l3', title: 'Várias buscas e cancelamento', minutes: 45,
      refs: [R.all(), R.allSettled(), R.abortController(), R.usandoFetch('Canceling a request')],
      theory: c`
Uma tela quase nunca faz uma busca só: a lista de tarefas, o dono de cada uma, os avisos. E o usuário não espera: ele digita na busca, muda de ideia, troca de página.

Os exemplos usam uma ´buscarJson(caminho)´: a ´buscarTarefas´ da lição 2 com o caminho como parâmetro. Ela faz o ´fetch´, confere ´ok´, lançando quando a resposta vem com erro, e devolve o ´.json()´.

### Em sequência ou em paralelo

Dois ´await´ seguidos fazem uma busca de cada vez: a segunda só começa quando a primeira termina.

´´´js
// em sequência: 300 ms + 300 ms, uns 600 ms
const tarefas = await buscarJson('/tarefas');
const avisos = await buscarJson('/avisos');
´´´

Quando uma busca não depende da outra, comece as duas e espere as duas juntas com ´Promise.all´:

´´´js
// em paralelo: uns 300 ms, o tempo da mais lenta
const [tarefas, avisos] = await Promise.all([
  buscarJson('/tarefas'),
  buscarJson('/avisos'),
]);
´´´

- ´Promise.all´ recebe um array de Promises e devolve uma Promise do array de valores, **na ordem da lista**, e não na ordem em que chegaram.
- Cada busca começa na hora em que ´buscarJson´ é chamada, e não no ´await´: é por isso que elas correm juntas.
- Se uma rejeitar, ´Promise.all´ rejeita na hora com aquele erro. As outras buscas não são canceladas, mas os resultados delas se perdem.

Com uma lista, o par é ´map´ + ´Promise.all´: o ´map´ começa uma busca por item, e o ´Promise.all´ espera todas.

´´´js
const usuarios = await Promise.all(ids.map((id) => buscarJson(´/usuarios/§{id}´)));
´´´

Duas armadilhas: um ´await´ dentro de um ´for...of´ volta a fazer uma busca de cada vez, e um ´forEach´ com função ´async´ não espera nada, porque o ´forEach´ ignora a Promise que a função devolve. O código depois dele roda antes de as buscas terminarem.

### Quando uma falha não pode derrubar as outras

Numa página inicial com tarefas, avisos e clima, o clima fora do ar não deveria esconder as tarefas. ´Promise.allSettled´ espera todas terminarem, dando certo ou não, e **nunca rejeita**. Cada item do resultado diz como aquela Promise terminou:

´´´js
const resultados = await Promise.allSettled([
  buscarJson('/tarefas'),
  buscarJson('/clima'),
]);
// [
//   { status: 'fulfilled', value: [ … as tarefas … ] },
//   { status: 'rejected', reason: Error: /clima: 503 },
// ]
const [tarefas, clima] = resultados.map((r) => (r.status === 'fulfilled' ? r.value : null));
´´´

| Use | Quando |
|---|---|
| ´Promise.all´ | o resultado só serve completo: as tarefas e o dono de cada uma |
| ´Promise.allSettled´ | cada parte vale sozinha: os quadros de um painel |

### Cancelar uma busca velha: ´AbortController´

Na busca de tarefas, cada letra digitada dispara um ´fetch´. Se a busca por "pa" demorar mais que a busca por "pão", a resposta velha chega por último e passa por cima da nova. A saída é cancelar a anterior:

´´´js
let controle = null;

async function buscar(texto) {
  controle?.abort();                  // larga a busca anterior, se houver
  controle = new AbortController();
  try {
    const resposta = await fetch('/tarefas?q=' + texto, { signal: controle.signal });
    mostrarLista(await resposta.json());
  } catch (erro) {
    if (erro.name === 'AbortError') return;   // cancelada de propósito
    throw erro;
  }
}
´´´

- O ´signal´ liga o ´fetch´ ao controle. ´controle.abort()´ faz esse ´fetch´ rejeitar na hora com um ´AbortError´; ´abort(motivo)´ rejeita com o motivo que você passar.
- Uma busca cancelada de propósito não é um erro para mostrar ao usuário: o ´catch´ só a ignora e relança o resto.

### Desistir depois de um prazo

O mesmo controle serve para um prazo: um ´setTimeout´ chama ´abort()´ quando o tempo acaba. Se a resposta chegar antes, desligue o timer com ´clearTimeout´:

´´´js
async function buscarComPrazo(url) {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), 5000);
  try {
    return await fetch(url, { signal: controle.signal });
  } finally {
    clearTimeout(timer);
  }
}
´´´

O ´finally´ roda depois do ´try´, tenha dado certo ou não. Repare no ´return await´: dentro de um ´try´, o ´await´ é obrigatório. Sem ele, a Promise do ´fetch´ sai do ´try´ antes de terminar, o ´finally´ desliga o timer na hora e um ´catch´ nem vê a rejeição. Fora de um ´try´, como na ´buscarTarefas´ da lição 2, o ´return´ sem ´await´ continua valendo. Um timer que ninguém desliga chama ´abort()´ à toa mais tarde e, no Node, segura o programa aberto até disparar. Para o caso simples, ´AbortSignal.timeout(5000)´ cria um signal que se aborta sozinho, com um erro ´TimeoutError´.
`,
      exercises: [
        { id: 'js-02-l3-x1', type: 'exemplo', nivel: 1,
          refs: [R.all('Descrição'), R.promessasLearn('Combinando múltiplas promises')],
          prompt: c`Duas buscas com demoras diferentes (a trilha simula a demora de cada rota), primeiro uma de cada vez e depois com ´Promise.all´. Repare na ordem em que elas chegam.`,
          code: c`// a trilha simula a API: este fetch responde sem sair para a internet
import { simularFetch } from './fetch-falso.js';
const fetch = simularFetch({
  '/tarefas': { json: [{ id: 1 }, { id: 2 }, { id: 3 }], atraso: 300 },
  '/avisos': { json: [{ id: 1, texto: 'Manutenção às 22h' }], atraso: 100 },
});

async function buscarJson(caminho) {
  const resposta = await fetch(caminho);
  if (!resposta.ok) throw new Error(´§{caminho}: §{resposta.status}´);
  const dados = await resposta.json();
  console.log('chegou', caminho);
  return dados;
}

console.log('em sequência:');
const tarefas = await buscarJson('/tarefas');
const avisos = await buscarJson('/avisos');
console.log(tarefas.length, 'tarefas e', avisos.length, 'aviso');

console.log('em paralelo:');
const [maisTarefas, maisAvisos] = await Promise.all([
  buscarJson('/tarefas'),
  buscarJson('/avisos'),
]);
console.log(maisTarefas.length, 'tarefas e', maisAvisos.length, 'aviso');`,
          output: `em sequência:
chegou /tarefas
chegou /avisos
3 tarefas e 1 aviso
em paralelo:
chegou /avisos
chegou /tarefas
3 tarefas e 1 aviso`,
          explain: c`Em sequência, ´/avisos´ só começa depois que ´/tarefas´ chega: uns 400 ms no total (300 + 100). Em paralelo, as duas buscas começam juntas, e ´/avisos´, mais rápida, chega primeiro; o total fica em uns 300 ms, o tempo da mais lenta. Mesmo assim, ´Promise.all´ devolve os valores na ordem da lista, e não na de chegada: ´maisTarefas´ são as tarefas.` },

        { id: 'js-02-l3-q1', type: 'quiz', nivel: 1,
          refs: [R.allSettled('Valor retornado'), R.all('Rejeição')],
          q: 'A página inicial mostra três quadros independentes: tarefas, avisos e clima. Se a API do clima cair, os outros dois precisam aparecer mesmo assim. Qual destes jeitos de buscar os três serve?',
          options: [
            '`Promise.all`, que espera todas as buscas terminarem antes de mostrar a página',
            'Três `await` seguidos, um para cada quadro, dentro de um só `try`',
            '`Promise.all` dentro de um `try`, mostrando no `catch` os quadros que chegaram',
            '`Promise.allSettled`, com cada quadro olhando o `status` do próprio resultado',
          ],
          answer: 3,
          explain: c`´Promise.allSettled´ espera as três e nunca rejeita: o clima vem como ´{ status: 'rejected', reason }´, e as tarefas e os avisos chegam normalmente. ´Promise.all´ não espera todas: ele rejeita na primeira falha, e as outras respostas se perdem. Por isso, no ´catch´ só existe o erro, e não os quadros que chegaram. Três ´await´ seguidos fazem uma busca de cada vez, e o primeiro erro pula direto para o ´catch´, sem nem começar as buscas que vinham depois.` },

        { id: 'js-02-l3-s1', type: 'saida', nivel: 2,
          refs: [R.allSettledEn('Using Promise.allSettled()'), R.all('Rejeição')],
          prompt: c`As mesmas três buscas com ´Promise.all´ e com ´Promise.allSettled´. O que aparece na saída, linha por linha?`,
          dicas: ['O `fetch` cumpre a Promise com o 503, mas a `buscarJson` lança quando `ok` é `false`. E releia na teoria o formato de cada item do `allSettled`.'],
          code: c`// a trilha simula a API: este fetch responde sem sair para a internet
import { simularFetch } from './fetch-falso.js';
const fetch = simularFetch({
  '/tarefas': { json: [{ id: 1 }, { id: 2 }] },
  '/avisos': { status: 503, json: { erro: 'em manutenção' } },
  '/tags': { json: ['casa', 'trabalho', 'estudos'] },
});

async function buscarJson(caminho) {
  const resposta = await fetch(caminho);
  if (!resposta.ok) throw new Error(´§{caminho}: §{resposta.status}´);
  return resposta.json();
}

const caminhos = ['/tarefas', '/avisos', '/tags'];

try {
  const tudo = await Promise.all(caminhos.map(buscarJson));
  console.log('chegou tudo:', tudo.length);
} catch (erro) {
  console.log('Promise.all rejeitou:', erro.message);
}

const resultados = await Promise.allSettled(caminhos.map(buscarJson));
console.log(resultados.map((r) => r.status));
console.log(resultados[0]);
const quantos = resultados
  .filter((r) => r.status === 'fulfilled')
  .map((r) => r.value.length);
console.log(quantos);`,
          answer: `Promise.all rejeitou: /avisos: 503
[ 'fulfilled', 'rejected', 'fulfilled' ]
{ status: 'fulfilled', value: [ { id: 1 }, { id: 2 } ] }
[ 2, 3 ]`,
          hint: c`´Promise.all´ rejeita com o primeiro erro; ´Promise.allSettled´ nunca rejeita e devolve um objeto por busca, na ordem da lista.`,
          explain: c`O 503 de ´/avisos´ fez a ´buscarJson´ lançar, e o ´Promise.all´ rejeitou com esse erro: o ´console.log´ de ´chegou tudo´ nem rodou. O ´Promise.allSettled´ esperou as três e devolveu um objeto por busca: ´fulfilled´ com ´value´ ou ´rejected´ com ´reason´. Filtrando os ´fulfilled´, sobram as tarefas (2) e as tags (3).` },

        { id: 'js-02-l3-d1', type: 'desafio', nivel: 2,
          refs: [R.allSettled('Valor retornado'), R.allSettledEn('Using Promise.allSettled()'), R.ok()],
          prompt: c`A página inicial do app tem três quadros independentes: as tarefas (´GET /tarefas´), os avisos (´GET /avisos´) e o clima (´GET /clima´). Escreva ´carregarPainel()´, uma função ´async´ que busca os três **em paralelo** e devolve ´{ tarefas, avisos, clima }´, cada um com o JSON da sua resposta.

Um quadro que falhar, por erro de rede ou por uma resposta sem ´ok´, vem como ´null´, e os outros chegam normalmente: a função nunca lança.`,
          contexto: c`| As respostas | ´await carregarPainel()´ |
|---|---|
| as três com 200 | ´{ tarefas: [...], avisos: [...], clima: { cidade: 'Recife', temperatura: 29 } }´ |
| ´/clima´ com 503 | ´{ tarefas: [...], avisos: [...], clima: null }´ |
| ´/avisos´ sem rede | ´{ tarefas: [...], avisos: null, clima: {...} }´ |
| as três falhando | ´{ tarefas: null, avisos: null, clima: null }´ |

Os testes conferem as três chamadas (um ´GET´ em cada caminho) e que as três começam juntas.`,
          dicas: [
            'Comece pela `buscarJson` da teoria, que busca um caminho, confere `ok` e lê o JSON: com ela, um 503 também vira uma rejeição.',
            'As três buscas são independentes, e uma falha não pode derrubar as outras: das duas funções da lição que esperam várias Promises, só uma nunca rejeita.',
            'Cada item do resultado tem `status`; quando ele é `\'fulfilled\'`, o dado está em `value`. Transforme cada item no dado ou em `null` e monte o objeto com as três chaves, na ordem em que você passou as buscas.',
          ],
          starter: c`// Cada quadro vem de um caminho da API:
// GET /tarefas, GET /avisos e GET /clima

async function carregarPainel() {
  // busque os três em paralelo e devolva
  // { tarefas, avisos, clima }, com null no que falhar
}`,
          solution: c`async function buscarJson(caminho) {
  const resposta = await fetch(caminho);
  if (!resposta.ok) throw new Error(´§{caminho}: §{resposta.status}´);
  return resposta.json();
}

async function carregarPainel() {
  const resultados = await Promise.allSettled([
    buscarJson('/tarefas'),
    buscarJson('/avisos'),
    buscarJson('/clima'),
  ]);
  const [tarefas, avisos, clima] = resultados.map((r) => (r.status === 'fulfilled' ? r.value : null));
  return { tarefas, avisos, clima };
}`,
          tests: c`const $tarefasDaApi = [{ id: 1, titulo: 'Pagar a conta de luz' }, { id: 2, titulo: 'Comprar pão' }];
const $avisosDaApi = [{ id: 1, texto: 'Manutenção às 22h' }];
const $climaDaApi = { cidade: 'Recife', temperatura: 29 };
const $mostrar = (v) => (v instanceof Promise ? 'uma Promise' : JSON.stringify(v) ?? String(v));

// As três rotas do painel; trocas substitui uma delas por uma resposta de erro.
// Instala a API de teste no fetch global e devolve o fetch simulado (com as chamadas anotadas em f.chamadas).
// Um fetch ou uma simularFetch declarados no seu código escondem os dos testes, e o teste avisa antes de rodar.
const $instalar = (rotas) => {
  ok(simularFetch === globalThis.simularFetch, 'o seu código declara uma simularFetch, que esconde a que os testes usam: apague essa declaração. Nos desafios, os testes simulam a API por você');
  const f = simularFetch(rotas);
  globalThis.fetch = f;
  ok(fetch === f, 'o seu código declara o próprio fetch (como o const fetch = simularFetch(...) dos exemplos), e ele esconde o fetch que os testes instalam: apague essa linha. Nos desafios, os testes simulam a API por você');
  return f;
};

const $apiDoPainel = (trocas = {}) => $instalar({
  'GET /tarefas': { json: $tarefasDaApi },
  'GET /avisos': { json: $avisosDaApi },
  'GET /clima': { json: $climaDaApi },
  ...trocas,
});

// Uma Promise que rejeita sem ninguém esperar por ela (uma busca começada e esperada tarde demais, por exemplo)
// derrubaria o processo antes de mostrar os resultados: aqui ela só aparece no console, e os testes explicam o engano.
process.on('unhandledRejection', (e) => console.error('Promise rejeitada sem await: ' + (e?.message ?? e)));

// Chama carregarPainel e explica em português o erro que escapar dela.
const $painelSemErro = async (algumQuadroFalha) => {
  try {
    return await carregarPainel();
  } catch (e) {
    const msg = String(e?.message ?? e);
    let porque = '';
    if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe (confira os nomes das funções e variáveis)';
    else if (e instanceof TypeError && /is not a function/.test(msg)) porque = ': o código chamou um método de um valor que não tem esse método. Sem await, você tem a Promise, e não o valor: ela não tem map, ok nem json';
    else if (algumQuadroFalha) porque = ': o quadro que falhou derrubou o painel inteiro. Com Promise.all, a primeira falha rejeita tudo; com Promise.allSettled, cada quadro fica com o próprio resultado';
    throw new Error('carregarPainel lançou um erro (' + msg + ')' + porque);
  }
};

// Confere o formato do painel, com uma mensagem para cada engano comum.
const $conferirFormato = (r) => {
  ok(r && typeof r === 'object' && !Array.isArray(r), 'carregarPainel devolveu ' + $mostrar(r) + ': devolva um objeto { tarefas, avisos, clima }');
  for (const chave of ['tarefas', 'avisos', 'clima']) {
    const v = r[chave];
    ok(!(v instanceof Promise), chave + ' é uma Promise: faltou await (no .json() ou no Promise.allSettled)');
    ok(!(v instanceof Response), chave + ' é a resposta do fetch: leia o corpo com .json()');
    ok(!(v && typeof v === 'object' && 'status' in v && ('value' in v || 'reason' in v)), chave + ' é o objeto do allSettled (' + $mostrar(v) + '): use o value quando o status for fulfilled, e null quando for rejected');
  }
};

test('com as três respostas, devolve os três quadros', async () => {
  const f = $apiDoPainel();
  const r = await $painelSemErro(false);
  $conferirFormato(r);
  eq(r, { tarefas: $tarefasDaApi, avisos: $avisosDaApi, clima: $climaDaApi }, 'cada quadro traz o JSON da sua resposta');
  eq(f.chamadas.length, 3, 'carregarPainel precisa fazer três buscas, uma por quadro');
  ok(f.chamadas.every((p) => p.method === 'GET'), 'as três buscas são GET');
  eq(f.chamadas.map((p) => new URL(p.url).pathname).sort(), ['/avisos', '/clima', '/tarefas'], 'os caminhos são /tarefas, /avisos e /clima');
});

test('o clima com 503 vem null, e os outros chegam', async () => {
  $apiDoPainel({ 'GET /clima': { status: 503, json: { erro: 'serviço de clima fora do ar' } } });
  const r = await $painelSemErro(true);
  $conferirFormato(r);
  ok(!(r.clima && typeof r.clima === 'object' && 'erro' in r.clima), 'o clima respondeu 503 e o painel guardou o corpo do erro (' + $mostrar(r.clima) + '): confira resposta.ok e trate a resposta sem ok como falha');
  eq(r, { tarefas: $tarefasDaApi, avisos: $avisosDaApi, clima: null }, 'o clima falhou e vem null; as tarefas e os avisos chegam normalmente');
});

test('os avisos sem rede vêm null, e os outros chegam', async () => {
  $apiDoPainel({ 'GET /avisos': { falhaDeRede: true } });
  const r = await $painelSemErro(true);
  $conferirFormato(r);
  eq(r, { tarefas: $tarefasDaApi, avisos: null, clima: $climaDaApi }, 'os avisos falharam e vêm null; as tarefas e o clima chegam normalmente');
});

test('com as três falhando, os três vêm null, sem lançar', async () => {
  $apiDoPainel({
    'GET /tarefas': { status: 500, json: { erro: 'banco fora do ar' } },
    'GET /avisos': { falhaDeRede: true },
    'GET /clima': { status: 404, json: { erro: 'não encontrado' } },
  });
  const r = await $painelSemErro(true);
  $conferirFormato(r);
  eq(r, { tarefas: null, avisos: null, clima: null }, 'nenhum quadro chegou: os três vêm null');
});

test('as três buscas começam juntas', async () => {
  const ATRASO = 250;
  const comecadasAoTerminar = [];
  let f;
  // cada rota demora ATRASO e, ao terminar, anota quantas buscas já tinham começado
  // (a pausa é escrita aqui, e não com a sleep, que o seu código pode ter declarado do jeito dele)
  const devagar = (json) => async () => {
    await new Promise((resolve) => setTimeout(resolve, ATRASO));
    comecadasAoTerminar.push(f.chamadas.length);
    return { json };
  };
  f = $instalar({ 'GET /tarefas': devagar($tarefasDaApi), 'GET /avisos': devagar($avisosDaApi), 'GET /clima': devagar($climaDaApi) });
  const inicio = performance.now();
  const r = await $painelSemErro(false);
  const total = performance.now() - inicio;
  $conferirFormato(r);
  ok(f.chamadas.length > 0, 'carregarPainel não buscou nada');
  ok(comecadasAoTerminar[0] === 3, 'as buscas foram uma de cada vez: quando a primeira terminou, só ' + comecadasAoTerminar[0] + ' tinha começado. Comece as três antes de esperar: um await por busca, em sequência, espera cada uma terminar');
  ok(total < 2 * ATRASO, 'o painel levou ' + Math.round(total) + ' ms; com as três em paralelo, leva perto de ' + ATRASO + ' ms');
});`,
          explain: c`O ´Promise.allSettled´ espera os três quadros sem deixar um derrubar os outros, e a ´buscarJson´ garante que uma resposta sem ´ok´ também conte como falha. Sem ela, o 503 chegaria como ´fulfilled´, com o corpo do erro no lugar do clima. Um ´Promise.all´ em que cada busca tem o próprio ´catch´, devolvendo ´null´, também passa: nenhuma Promise rejeita, então o ´all´ nunca cai.` },

        { id: 'js-02-l3-d2', type: 'desafio', nivel: 3,
          refs: [R.all('Descrição'), R.forEachAsync('Description'), R.spread('Espalhamento em objetos literais')],
          prompt: c`Cada tarefa tem o ´donoId´ de quem cuida dela, e a API devolve o usuário em ´GET /usuarios/:id´: ´/usuarios/1´ responde ´{ id: 1, nome: 'Ana' }´. Escreva ´tarefasComDono(tarefas)´, uma função ´async´ que busca o dono de cada tarefa **em paralelo** e devolve uma lista nova, na mesma ordem, em que cada tarefa ganha a chave ´dono´ com o usuário.

- A lista e as tarefas recebidas não mudam.
- A lista só serve completa: se a busca de um dono falhar, por erro de rede ou por uma resposta sem ´ok´, a função lança.`,
          contexto: c`Com as tarefas ´[{ id: 1, titulo: 'Pagar a conta de luz', donoId: 1 }, { id: 2, titulo: 'Comprar pão', donoId: 2 }]´:

´´´js
[
  { id: 1, titulo: 'Pagar a conta de luz', donoId: 1, dono: { id: 1, nome: 'Ana' } },
  { id: 2, titulo: 'Comprar pão', donoId: 2, dono: { id: 2, nome: 'Bruno' } },
]
´´´

- Com ´/usuarios/2´ respondendo 500, ´await tarefasComDono(tarefas)´ lança.
- ´tarefasComDono([])´ devolve ´[]´.
- Nos testes, cada usuário demora uns 250 ms: com 3 tarefas, o total precisa ficar perto de 250 ms, e não de 750. Duas tarefas com o mesmo dono podem buscar esse usuário uma vez só ou uma vez cada, tanto faz.`,
          dicas: [
            'Uma busca por tarefa, todas começando juntas: é o par `map` + `Promise.all` da teoria. Um `await` dentro de um `for...of` faz uma de cada vez, e um `forEach` com `async` não espera nada.',
            'Escreva antes uma função que busca um usuário pelo id, confere `ok` e devolve o JSON. Ela lança quando a resposta vem com erro, e o `Promise.all` rejeita junto, que é o que o enunciado pede.',
            'Com os usuários na mesma ordem das tarefas, monte a lista nova com `map`: cada tarefa vira uma cópia com spread, mais a chave `dono` com o usuário da mesma posição. Escrever `t.dono = …` mudaria a tarefa de quem chamou.',
          ],
          starter: c`// Cada tarefa é um objeto como este:
// { id: 1, titulo: 'Pagar a conta de luz', donoId: 1 }
// GET /usuarios/1 responde { id: 1, nome: 'Ana' }

async function tarefasComDono(tarefas) {
  // busque o dono de cada tarefa em paralelo e devolva
  // uma lista nova, com a chave dono em cada tarefa
}`,
          solution: c`async function buscarUsuario(id) {
  const resposta = await fetch(´/usuarios/§{id}´);
  if (!resposta.ok) throw new Error(´falha ao buscar o usuário §{id}: §{resposta.status}´);
  return resposta.json();
}

async function tarefasComDono(tarefas) {
  const donos = await Promise.all(tarefas.map((t) => buscarUsuario(t.donoId)));
  return tarefas.map((t, i) => ({ ...t, dono: donos[i] }));
}`,
          tests: c`const $usuariosDaApi = { 1: { id: 1, nome: 'Ana' }, 2: { id: 2, nome: 'Bruno' }, 3: { id: 3, nome: 'Carla' } };
const $tarefasDeTeste = () => [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente', donoId: 1 },
  { id: 2, titulo: 'Comprar pão', status: 'feita', donoId: 2 },
  { id: 3, titulo: 'Revisar o PR do login', status: 'pendente', donoId: 3 },
];
const $comDonos = (lista) => lista.map((t) => ({ ...t, dono: $usuariosDaApi[t.donoId] }));
const $mostrar = (v) => (v instanceof Promise ? 'uma Promise' : JSON.stringify(v) ?? String(v));

// Uma rota por usuário; trocas substitui uma delas por uma resposta de erro.
// Instala a API de teste no fetch global e devolve o fetch simulado (com as chamadas anotadas em f.chamadas).
// Um fetch ou uma simularFetch declarados no seu código escondem os dos testes, e o teste avisa antes de rodar.
const $instalar = (rotas) => {
  ok(simularFetch === globalThis.simularFetch, 'o seu código declara uma simularFetch, que esconde a que os testes usam: apague essa declaração. Nos desafios, os testes simulam a API por você');
  const f = simularFetch(rotas);
  globalThis.fetch = f;
  ok(fetch === f, 'o seu código declara o próprio fetch (como o const fetch = simularFetch(...) dos exemplos), e ele esconde o fetch que os testes instalam: apague essa linha. Nos desafios, os testes simulam a API por você');
  return f;
};

const $apiDeUsuarios = (trocas = {}) => $instalar({
  'GET /usuarios/1': { json: $usuariosDaApi[1] },
  'GET /usuarios/2': { json: $usuariosDaApi[2] },
  'GET /usuarios/3': { json: $usuariosDaApi[3] },
  ...trocas,
});

// Uma Promise que rejeita sem ninguém esperar por ela (as de um forEach com async, por exemplo) derrubaria o
// processo antes de mostrar os resultados: aqui ela só aparece no console, e os testes explicam o engano.
process.on('unhandledRejection', (e) => console.error('Promise rejeitada sem await: ' + (e?.message ?? e)));

// Roda tarefasComDono e devolve { valor } ou { erro }: um dos testes espera que ela lance.
const $rodarComDono = async (lista) => {
  try {
    return { valor: await tarefasComDono(lista) };
  } catch (erro) {
    return { erro };
  }
};

// Explica em português um erro que o teste não esperava.
const $explicarErro = (erro) => {
  const msg = String(erro?.message ?? erro);
  let porque = '';
  if (erro instanceof ReferenceError) porque = ': o código usa um nome que não existe (confira os nomes das funções e variáveis)';
  else if (erro instanceof TypeError && /is not a function/.test(msg)) porque = ': o código chamou um método de um valor que não tem esse método. Sem await, você tem a Promise, e não o valor: ela não tem map, ok nem json';
  else if (erro instanceof TypeError) porque = ': o código leu algo de um valor que não é o esperado, como undefined ou uma Promise sem await';
  return new Error('tarefasComDono lançou um erro (' + msg + ')' + porque);
};

// Confere a lista devolvida, com uma mensagem para cada engano comum.
const $conferirDonos = (r, lista) => {
  ok(Array.isArray(r), 'tarefasComDono precisa devolver um array, e devolveu ' + $mostrar(r) + ' (faltou o return, ou o await no Promise.all?)');
  ok(!r.some((t) => t instanceof Promise), 'a lista devolvida tem Promises no lugar das tarefas: um map com função async devolve uma Promise por item. Espere todas com await Promise.all(...)');
  ok(r.length === lista.length, 'a lista devolvida tem ' + r.length + ' tarefas, e não ' + lista.length + ': ela foi devolvida antes de as buscas terminarem? O forEach não espera funções async; use map + await Promise.all');
  for (const t of r) {
    ok(t && t.dono !== undefined, 'a tarefa ' + t?.id + ' voltou sem dono: a lista foi montada antes de as buscas terminarem. O forEach não espera funções async, e sem await o Promise.all é só uma Promise: use map + await Promise.all');
    ok(!(t.dono instanceof Promise), 'o dono da tarefa ' + t.id + ' é uma Promise: faltou await no .json() ou na busca do usuário');
    ok(!(t.dono instanceof Response), 'o dono da tarefa ' + t.id + ' é a resposta do fetch: leia o corpo com .json()');
  }
};

test('cada tarefa ganha o dono, na ordem da lista', async () => {
  const f = $apiDeUsuarios();
  const lista = $tarefasDeTeste();
  const r = await $rodarComDono(lista);
  if (r.erro) throw $explicarErro(r.erro);
  $conferirDonos(r.valor, lista);
  eq(r.valor, $comDonos(lista), 'cada tarefa, na ordem da lista, com todas as chaves dela e o dono buscado em /usuarios/:id');
  ok(f.chamadas.every((p) => p.method === 'GET'), 'as buscas de usuário são GET');
  eq([...new Set(f.chamadas.map((p) => new URL(p.url).pathname))].sort(), ['/usuarios/1', '/usuarios/2', '/usuarios/3'], 'busque o dono de cada tarefa em /usuarios/:id, com o donoId da tarefa');
});

test('devolve uma lista nova e não muda a recebida', async () => {
  $apiDeUsuarios();
  const lista = $tarefasDeTeste();
  const antes = structuredClone(lista);
  const r = await $rodarComDono(lista);
  if (r.erro) throw $explicarErro(r.erro);
  ok(r.valor !== lista, 'tarefasComDono devolveu a mesma lista que recebeu: monte uma lista nova');
  eq(lista, antes, 'a lista recebida mudou: as tarefas dela ganharam a chave dono. Monte cópias com spread em vez de escrever t.dono');
});

test('busca os donos em paralelo', async () => {
  const ATRASO = 250;
  const comecadasAoTerminar = [];
  let f;
  // cada usuário demora ATRASO e, ao terminar, anota quantas buscas já tinham começado
  // (a pausa é escrita aqui, e não com a sleep, que o seu código pode ter declarado do jeito dele)
  const devagar = (id) => async () => {
    await new Promise((resolve) => setTimeout(resolve, ATRASO));
    comecadasAoTerminar.push(f.chamadas.length);
    return { json: $usuariosDaApi[id] };
  };
  f = $instalar({ 'GET /usuarios/1': devagar(1), 'GET /usuarios/2': devagar(2), 'GET /usuarios/3': devagar(3) });
  const inicio = performance.now();
  const lista = $tarefasDeTeste();
  const r = await $rodarComDono(lista);
  const total = performance.now() - inicio;
  if (r.erro) throw $explicarErro(r.erro);
  $conferirDonos(r.valor, lista);
  ok(f.chamadas.length > 0, 'tarefasComDono não buscou nenhum usuário');
  ok(comecadasAoTerminar[0] === 3, 'as buscas foram uma de cada vez: quando a primeira terminou, só ' + comecadasAoTerminar[0] + ' tinha começado. Um await dentro do for...of espera cada busca terminar; comece todas com map e espere com Promise.all');
  ok(total < 2 * ATRASO, 'a lista levou ' + Math.round(total) + ' ms; com as buscas em paralelo, leva perto de ' + ATRASO + ' ms, e não a soma');
});

test('donos repetidos e lista vazia', async () => {
  const f = $apiDeUsuarios();
  const lista = [...$tarefasDeTeste(), { id: 4, titulo: 'Marcar o dentista', status: 'pendente', donoId: 1 }];
  const r = await $rodarComDono(lista);
  if (r.erro) throw $explicarErro(r.erro);
  $conferirDonos(r.valor, lista);
  eq(r.valor, $comDonos(lista), 'a tarefa 4 também é da Ana: ela aparece com o mesmo dono da tarefa 1');
  ok(f.chamadas.length <= lista.length, 'tarefasComDono fez ' + f.chamadas.length + ' buscas para ' + lista.length + ' tarefas: no máximo uma por tarefa');
  const vazia = await $rodarComDono([]);
  if (vazia.erro) throw $explicarErro(vazia.erro);
  eq(vazia.valor, [], 'sem tarefas, a resposta é []');
});

test('se a busca de um dono falhar, lança', async () => {
  for (const [rota, resposta, como] of [
    ['GET /usuarios/2', { status: 500, json: { erro: 'banco fora do ar' } }, 'respondendo 500'],
    ['GET /usuarios/3', { falhaDeRede: true }, 'sem rede'],
  ]) {
    $apiDeUsuarios({ [rota]: resposta });
    const r = await $rodarComDono($tarefasDeTeste());
    if (r.erro) continue;
    const quando = 'com ' + rota.slice(4) + ' ' + como + ', tarefasComDono ';
    ok(Array.isArray(r.valor), quando + 'devolveu ' + $mostrar(r.valor) + ' em vez de lançar: quando um dono não vem, a função precisa rejeitar');
    const comErro = r.valor.find((t) => t?.dono && typeof t.dono === 'object' && 'erro' in t.dono);
    ok(!comErro, quando + 'deixou a tarefa ' + comErro?.id + ' com o corpo do erro como dono: confira resposta.ok de cada busca e lance quando ele for falso');
    // A explicação segue o que o código fez: allSettled (lido no texto da função), um catch que trocou a falha
    // por null, ou a lista devolvida antes de as buscas terminarem.
    const usouAllSettled = /allSettled/.test(String(tarefasComDono));
    const comNull = r.valor.find((t) => t?.dono === null);
    const incompleta = r.valor.length !== 3 || r.valor.some((t) => t?.dono === undefined);
    let porque = 'Deixe a falha de uma busca rejeitar tudo: com await Promise.all, a primeira falha rejeita a lista inteira';
    if (usouAllSettled) porque = 'Com Promise.allSettled, a falha vira um resultado e passa despercebida; com Promise.all, ela rejeita tudo';
    else if (comNull) porque = 'A tarefa ' + comNull.id + ' veio com dono: null, então um catch (try/catch ou .catch) pegou a falha e a trocou por null. Aqui a lista só serve completa: deixe o erro subir, e o Promise.all rejeita sozinho';
    else if (incompleta) porque = 'Ela foi devolvida antes de as buscas terminarem: espere todas com await Promise.all, que rejeita quando uma falha';
    throw new Error(quando + 'devolveu a lista em vez de lançar, e a lista só serve completa. ' + porque);
  }
});`,
          explain: c`O ´map´ começa todas as buscas antes do primeiro ´await´, e o ´Promise.all´ espera todas, devolvendo os usuários na ordem das tarefas. Como o ´Promise.all´ rejeita na primeira falha, a função lança sozinha quando um dono não vem. ´await Promise.all(tarefas.map(async (t) => ({ ...t, dono: await buscarUsuario(t.donoId) })))´ também passa, numa linha só. Buscar cada ´donoId´ uma vez só economiza pedidos quando vários donos se repetem.` },

        { id: 'js-02-l3-d3', type: 'desafio', nivel: 3,
          refs: [R.abortController('Examples'), R.abort(), R.clearTimeout(), R.tryCatch('A cláusula finally'), R.abortSignal(), R.abortTimeout()],
          prompt: c`Uma API lenta não pode deixar a tela carregando para sempre. Escreva ´buscarComTimeout(url, ms)´, uma função ´async´ que funciona como um ´fetch´ com prazo:

- se a resposta chegar em até ´ms´, a função devolve essa resposta, o mesmo ´Response´ que o ´fetch´ devolveria;
- se passar de ´ms´, ela cancela a busca com um ´AbortController´ e lança um ´Error´ com a mensagem ´demorou mais de <ms> ms´ (com ´ms´ igual a 100: ´'demorou mais de 100 ms'´);
- outros erros, como a rede fora do ar, sobem como vieram;
- quando a busca termina antes do prazo, dando certo ou não, o timer é desligado: nada fica agendado depois que a função termina.`,
          contexto: c`| A API | ´await buscarComTimeout('/tarefas', 100)´ |
|---|---|
| responde em 20 ms | devolve a resposta; ´await resposta.json()´ dá a lista |
| levaria 2 s | rejeita uns 100 ms depois com ´Error: demorou mais de 100 ms´, e a busca foi cancelada |
| está sem rede | rejeita com o ´TypeError: fetch failed´ do próprio ´fetch´ |

Os testes conferem que o ´fetch´ recebeu um ´signal´, que ele foi abortado só quando o prazo acabou e que nenhum timer ficou ligado no fim, nem depois de um erro.`,
          dicas: [
            'Três peças da teoria: um `AbortController`, o `signal` dele nas opções do `fetch` e um `setTimeout` que chama `abort()` quando o prazo acaba.',
            'Guarde o que o `setTimeout` devolve: é o que o `clearTimeout` precisa para desligar o timer. O `finally` roda tanto quando o `fetch` dá certo quanto quando ele falha.',
            'No `catch`, separe os casos: se o `signal` do seu controle foi abortado (`controle.signal.aborted`), o erro veio do prazo, e você lança o seu `Error` com a mensagem pedida; se não, relance o erro que chegou.',
          ],
          starter: c`// buscarComTimeout('/tarefas', 100) funciona como
// fetch('/tarefas'), mas desiste depois de 100 ms.

async function buscarComTimeout(url, ms) {
  // cancele a busca com um AbortController quando passar
  // de ms e lance um Error 'demorou mais de <ms> ms'
}`,
          solution: c`async function buscarComTimeout(url, ms) {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), ms);
  try {
    return await fetch(url, { signal: controle.signal });
  } catch (erro) {
    if (controle.signal.aborted) throw new Error(´demorou mais de §{ms} ms´);
    throw erro;
  } finally {
    clearTimeout(timer);
  }
}`,
          tests: c`const $tarefasDaApi = [{ id: 1, titulo: 'Pagar a conta de luz' }];
const $mostrar = (v) => (v instanceof Promise ? 'uma Promise' : v instanceof Response ? 'a resposta' : JSON.stringify(v) ?? String(v));

// Quantos timers estão ligados agora. O timer do próprio teste também conta: compare antes e depois da chamada.
const $timersLigados = () => process.getActiveResourcesInfo().filter((r) => r === 'Timeout').length;

// Troca o fetch por um simulado que também anota o signal recebido em cada chamada.
// Um fetch ou uma simularFetch declarados no seu código escondem os dos testes, e o teste avisa antes de rodar.
const $instalarFetch = (rotas) => {
  ok(simularFetch === globalThis.simularFetch, 'o seu código declara uma simularFetch, que esconde a que os testes usam: apague essa declaração. Nos desafios, os testes simulam a API por você');
  const f = simularFetch(rotas);
  const sinais = [];
  globalThis.fetch = (url, opcoes) => {
    sinais.push(opcoes?.signal);
    return f(url, opcoes);
  };
  ok(fetch === globalThis.fetch, 'o seu código declara o próprio fetch (como o const fetch = simularFetch(...) dos exemplos), e ele esconde o fetch que os testes instalam: apague essa linha. Nos desafios, os testes simulam a API por você');
  return sinais;
};

// Uma Promise que rejeita sem ninguém esperar por ela (um fetch sem await, por exemplo) derrubaria o processo
// antes de mostrar os resultados: aqui ela só aparece no console, e os testes explicam o engano.
process.on('unhandledRejection', (e) => console.error('Promise rejeitada sem await: ' + (e?.message ?? e)));

// Roda buscarComTimeout e devolve { valor } ou { erro }: alguns testes esperam que ela lance.
const $rodarComPrazo = async (url, ms) => {
  try {
    return { valor: await buscarComTimeout(url, ms) };
  } catch (erro) {
    return { erro };
  }
};

// Explica em português um erro que o teste não esperava.
const $explicarErro = (erro) => {
  const msg = String(erro?.message ?? erro);
  let porque = '';
  if (/^demorou mais de/.test(msg)) porque = ': a resposta chegou bem antes do prazo, e mesmo assim a função desistiu. O abort() só pode rodar quando o tempo acabar, dentro do setTimeout';
  else if (erro?.name === 'AbortError') porque = ': a busca foi abortada antes do prazo. O abort() só pode rodar quando o tempo acabar, dentro do setTimeout';
  else if (erro instanceof ReferenceError) porque = ': o código usa um nome que não existe (confira os nomes das variáveis)';
  else if (erro instanceof TypeError) porque = ': o código usou um valor que não é o esperado';
  return new Error('buscarComTimeout lançou um erro (' + msg + ')' + porque);
};

test('resposta rápida: devolve a resposta do fetch e desliga o timer', async () => {
  const sinais = $instalarFetch({ 'GET /tarefas': { json: $tarefasDaApi, atraso: 20 } });
  const antes = $timersLigados();
  const r = await $rodarComPrazo('/tarefas', 1000);
  if (r.erro) throw $explicarErro(r.erro);
  ok(r.valor instanceof Response, 'buscarComTimeout precisa devolver a resposta do fetch (um Response), como o próprio fetch, e devolveu ' + $mostrar(r.valor) + (r.valor === undefined ? ' (faltou o return?)' : ': o .json() fica para quem chama'));
  eq(await r.valor.json(), $tarefasDaApi, 'a resposta devolvida é a da API');
  ok(sinais.length > 0, 'buscarComTimeout não chamou o fetch');
  ok(sinais[0] instanceof AbortSignal, 'o fetch não recebeu um signal: passe { signal: controle.signal } nas opções do fetch, senão o abort() não tem o que cancelar');
  ok($timersLigados() <= antes, 'um timer ficou ligado depois que a resposta chegou: guarde o que o setTimeout devolve e desligue com clearTimeout quando o fetch terminar');
});

test('resposta lenta: cancela a busca e lança "demorou mais de 120 ms"', async () => {
  const sinais = $instalarFetch({ 'GET /lento': { json: $tarefasDaApi, atraso: 2000 } });
  const antes = $timersLigados();
  const inicio = performance.now();
  const r = await $rodarComPrazo('/lento', 120);
  const passou = performance.now() - inicio;
  ok(sinais[0] instanceof AbortSignal, 'o fetch não recebeu um signal: passe { signal: controle.signal } nas opções do fetch, senão o abort() não tem o que cancelar');
  ok(r.erro !== undefined || sinais[0].aborted, 'a API levou 2 s, e o signal do fetch nunca foi abortado: nenhum timer chamou abort() quando o prazo de 120 ms acabou. Se o setTimeout com abort() está lá, ele foi desligado antes da hora: com o fetch num try com finally (ou catch), escreva return await fetch(...). Sem o await, o return sai do try na hora, e o finally desliga o timer antes de a resposta chegar');
  ok(r.erro !== undefined, 'a API levou 2 s, e buscarComTimeout devolveu ' + $mostrar(r.valor) + ' em vez de lançar: quando o prazo de 120 ms acaba, chame abort()');
  ok(passou < 1000, 'a função levou ' + Math.round(passou) + ' ms para desistir, e o prazo era de 120 ms');
  ok(sinais[0].aborted, 'a função lançou, mas o signal do fetch não foi abortado, e a busca continua rodando: chame controle.abort() quando o prazo acabar');
  const e = r.erro;
  ok(e?.name !== 'AbortError', 'a busca foi cancelada, mas o erro que saiu foi o AbortError do fetch (' + e?.message + '): no catch, troque-o por um Error com a mensagem "demorou mais de 120 ms". Se o catch já faz isso, confira o return: com o fetch num try, escreva return await fetch(...). Sem o await, a Promise sai do try antes de rejeitar, e o catch nem vê o AbortError');
  ok(e?.name !== 'TimeoutError', 'o erro que saiu foi o TimeoutError do AbortSignal.timeout (' + e?.message + '): no catch, troque-o por um Error com a mensagem "demorou mais de 120 ms"');
  ok(e instanceof Error, 'lance um Error (new Error(...)), e não ' + $mostrar(e));
  eq(e.message, 'demorou mais de 120 ms', 'a mensagem precisa ser exatamente esta, com o ms recebido');
  ok($timersLigados() <= antes, 'sobrou um timer ligado depois do erro: desligue o timer em todos os caminhos (o finally roda nos dois)');
});

test('sem rede: o erro do fetch sobe como veio, e o timer é desligado', async () => {
  $instalarFetch({ 'GET /tarefas': { falhaDeRede: true } });
  const antes = $timersLigados();
  const r = await $rodarComPrazo('/tarefas', 1000);
  ok(r.erro !== undefined, 'sem rede, buscarComTimeout devolveu ' + $mostrar(r.valor) + ' em vez de lançar: deixe o erro do fetch subir');
  const msg = String(r.erro?.message ?? r.erro);
  ok(!/^demorou mais de/.test(msg), 'um erro de rede virou "' + msg + '": só o prazo vencido vira essa mensagem. Confira se foi o seu controle que abortou (controle.signal.aborted) antes de trocar o erro, e relance os outros');
  ok(r.erro instanceof TypeError && msg === 'fetch failed', 'o erro de rede precisa subir como veio do fetch (TypeError: fetch failed), e chegou ' + (r.erro?.name ?? '') + ': ' + msg);
  ok($timersLigados() <= antes, 'o timer ficou ligado depois do erro de rede: desligue-o também quando o fetch falha (o finally roda nos dois casos)');
});`,
          explain: c`O ´setTimeout´ só chama ´abort()´ se o prazo acabar, e o ´finally´ desliga o timer em qualquer saída. No ´catch´, ´controle.signal.aborted´ diz se o erro veio do seu prazo ou de outro lugar. Outra saída que passa: chamar ´abort´ com o seu ´Error´ como motivo, porque o ´fetch´ rejeita com o motivo do ´abort´, e aí o ´catch´ nem é preciso. ´AbortSignal.timeout(ms)´ também passa, trocando o ´TimeoutError´ pelo seu ´Error´: o timer dele não segura o programa aberto.` },
      ],
    },
  ],
  project: {
    id: 'js-02-p',
    title: 'Buscador de tarefas na API',
    brief: c`Escreva um módulo que busca tarefas de uma API de teste, trata falhas, busca o usuário de cada tarefa em paralelo e permite cancelar uma busca que ficou velha.

Faça no **Playground** da trilha, no menu lateral: ele roda o código no Node, como os exemplos, e o ´fetch-falso.js´ está lá também. A estrutura sugerida já começa com a API simulada: uma lista de tarefas, usuários com demora, um POST que recusa tarefa sem título, um relatório lento e uma busca por texto em que as buscas curtas demoram mais. Quando terminar, cole o código na entrega desta página.`,
    starter: c`// a trilha simula a API: este fetch responde sem sair para a internet
import { simularFetch } from './fetch-falso.js';

const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente', donoId: 1 },
  { id: 2, titulo: 'Comprar pão', status: 'feita', donoId: 2 },
  { id: 3, titulo: 'Revisar o PR do login', status: 'pendente', donoId: 1 },
  { id: 4, titulo: 'Marcar o dentista', status: 'pendente', donoId: 3 },
];
const usuarios = { 1: { id: 1, nome: 'Ana' }, 2: { id: 2, nome: 'Bruno' }, 3: { id: 3, nome: 'Carla' } };

const fetch = simularFetch({
  // GET /tarefas devolve a lista; GET /tarefas?q=pa filtra pelo título, e a busca curta demora mais
  'GET /tarefas': (pedido) => {
    const q = new URL(pedido.url).searchParams.get('q');
    if (q === null) return { json: tarefas, atraso: 150 };
    const achadas = tarefas.filter((t) => t.titulo.toLowerCase().includes(q.toLowerCase()));
    return { json: achadas, atraso: 600 / q.length };
  },
  'POST /tarefas': (pedido) => {
    let dados = {};
    try {
      dados = JSON.parse(pedido.body);
    } catch {
      return { status: 400, json: { erro: 'o corpo não é JSON' } };
    }
    if (!dados?.titulo) return { status: 400, json: { erro: 'o título é obrigatório' } };
    return { status: 201, json: { id: tarefas.length + 1, status: 'pendente', ...dados } };
  },
  'GET /usuarios/1': { json: usuarios[1], atraso: 200 },
  'GET /usuarios/2': { json: usuarios[2], atraso: 200 },
  'GET /usuarios/3': { json: usuarios[3], atraso: 200 },
  'GET /usuarios/9': { status: 500, json: { erro: 'banco fora do ar' } },
  'GET /relatorio': { json: { total: 4 }, atraso: 3000 },
});

async function buscarTarefas() {}
async function criarTarefa(dados) {}
async function tarefasComDono(lista) {}
async function buscarComTimeout(url, ms) {}
function criarBusca(aoMostrar) {
  // a função devolvida cancela a busca anterior antes de começar a nova
  return async function buscar(texto) {};
}

// 1. a lista com os donos, medindo o tempo
const inicio = performance.now();
console.log(await tarefasComDono(await buscarTarefas()));
console.log(Math.round(performance.now() - inicio), 'ms');

// 2. criar: uma que dá certo e uma sem título (400)
console.log(await criarTarefa({ titulo: 'Lavar a louça' }));
try {
  await criarTarefa({});
} catch (erro) {
  console.log('não criou:', erro.message);
}

// 3. prazo: o relatório demora 3 s
try {
  await buscarComTimeout('/relatorio', 500);
} catch (erro) {
  console.log(erro.message);   // demorou mais de 500 ms
}

// 4. busca digitada: só a última resposta aparece
const buscar = criarBusca((achadas) => console.log('busca:', achadas.map((t) => t.titulo)));
buscar('p');
buscar('pa');
buscar('pão');`,
    requirements: [
      'Todo acesso à API passa pelo `fetch` simulado do começo do arquivo, e o código roda inteiro no Playground, sem internet',
      '`buscarTarefas()` devolve a lista e lança um `Error` com o status quando a resposta não é `ok`; o erro de rede sobe para quem chamou',
      '`criarTarefa(dados)` faz o POST com `method`, `Content-Type: application/json` e `JSON.stringify`, devolve a tarefa que a API criou e lança com o status no 400 da tarefa sem título',
      '`tarefasComDono(lista)` busca os donos em paralelo com `map` + `Promise.all` e devolve uma lista nova com a chave `dono`, sem mudar a recebida; o tempo medido fica perto de 350 ms (150 da lista e 200 dos quatro donos juntos), e não dos 950 ms que os donos buscados um depois do outro somariam',
      '`buscarComTimeout(url, ms)` cancela com `AbortController`, lança `demorou mais de 500 ms` no relatório lento e desliga o timer com `clearTimeout` quando a resposta chega antes',
      '`criarBusca(aoMostrar)` devolve uma função `buscar(texto)` que cancela a busca anterior antes de começar a nova: com `p`, `pa` e `pão` digitados em seguida, só o resultado de `pão` aparece, e a busca cancelada não vira erro',
    ],
    stretch: [
      'Escreva `carregarPainel()` com `Promise.allSettled`, juntando a lista, os donos e o relatório com prazo: o que falhar vira `null`, e o resto aparece',
      'Acrescente uma tarefa com `donoId: 9`, cujo usuário responde 500, e mostre essa tarefa com `dono: null` sem derrubar as outras',
      'Busque cada dono uma vez só quando duas tarefas têm o mesmo `donoId`, e confira o número de chamadas em `fetch.chamadas`',
      'Troque o `setTimeout` do `buscarComTimeout` por `AbortSignal.timeout(ms)` e compare o erro que chega (`TimeoutError`)',
      'Faça `buscarTarefas` tentar de novo uma vez, depois de uma pausa com um `sleep` como o da primeira lição, quando a resposta vier com status 500',
    ],
  },
});
