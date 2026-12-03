// Conferido em 2026-12-03: MDN (funções e arrow functions, função callback, funções de primeira classe, Array: map,
// filter, find, reduce e os métodos de cópia e de mutação, o erro do reduce sem valor inicial, Object.groupBy,
// for...of, objetos e propriedades, desestruturação, spread, parâmetros rest e padrão, encadeamento opcional ?.,
// coalescência nula ??, OU lógico ||, falsy, cópia rasa, igualdade estrita e structuredClone).
// Conferido no Node 24.22:
// - filter e map devolvem um array novo, mas os objetos dentro são os mesmos (=== dá true): mudar um muda o original;
// - map((t) => { t.titulo; }) e map((t) => { titulo: t.titulo }) dão [undefined, …]: as chaves viram o corpo;
// - filter((t) => ehFeita) fica com tudo (a função é um valor verdadeiro); filter(ehFeita()) lança TypeError;
// - reduce sem valor inicial começa pelo primeiro item: com tarefas dá "[object Object]3015"; num array vazio, TypeError
//   "Reduce of empty array with no initial value"; sem return na função, o resultado é undefined;
// - um valor inicial guardado fora da função é o mesmo objeto em toda chamada: a 2ª contagem continua da 1ª;
// - 0 ?? 30 é 0 e 0 || 30 é 30; '' e false também ficam com ??; misturar ?? com || ou && sem parênteses é SyntaxError;
// - a?.b.c com a null dá undefined sem erro; a?.b.c com b ausente lança (o ?. só protege onde está);
// - o padrão da desestruturação vale para undefined, não para null; sem "= {}", chamar sem argumento lança TypeError;
// - { ...t } copia raso (os arrays de dentro continuam os mesmos); [...objeto] lança TypeError (não é iterável);
// - Object.groupBy devolve um objeto sem protótipo; datas '2026-11-30' < '2026-12-02' comparam certo como texto.
import { c, defineModule } from '../../helpers.ts';
import { js, mdn } from '../../refs.ts';

const R = {
  // Lição 1
  funcoesLearn: mdn('Learn_web_development/Core/Scripting/Functions', 'Funções: blocos de código reutilizáveis'),
  arrow: js('Functions/Arrow_functions', 'Arrow functions'),
  callback: mdn('Glossary/Callback_function', 'Função callback'),
  primeiraClasse: mdn('Glossary/First-class_Function', 'Funções de primeira classe'),
  map: js('Global_Objects/Array/map', 'Array.prototype.map()'),
  mapUndefined: js('Global_Objects/Array/map', 'map() e os itens undefined (inglês)', 'en-US'),
  filter: js('Global_Objects/Array/filter', 'Array.prototype.filter()'),
  find: js('Global_Objects/Array/find', 'Array.prototype.find()'),
  copiaMutacao: js('Global_Objects/Array', 'Array: métodos que copiam e métodos que mudam (inglês)', 'en-US'),
  // Lição 2
  reduce: js('Global_Objects/Array/reduce', 'Array.prototype.reduce()'),
  reduceEn: js('Global_Objects/Array/reduce', 'reduce() com e sem valor inicial (inglês)', 'en-US'),
  reduceVazio: js('Errors/Reduce_of_empty_array_with_no_initial_value', 'Erro: reduce de array vazio sem valor inicial (inglês)', 'en-US'),
  objetos: mdn('Web/JavaScript/Guide/Working_with_objects', 'Trabalhando com objetos'),
  push: js('Global_Objects/Array/push', 'Array.prototype.push()'),
  forOf: js('Statements/for...of', 'for...of'),
  groupBy: js('Global_Objects/Object/groupBy', 'Object.groupBy() (inglês)', 'en-US'),
  structuredClone: mdn('Web/API/Window/structuredClone', 'structuredClone() (inglês)', 'en-US'),
  // Lição 3
  desestruturacao: js('Operators/Destructuring', 'Atribuição via desestruturação'),
  padrao: js('Functions/Default_parameters', 'Parâmetros predefinidos'),
  spread: js('Operators/Spread_syntax', 'Sintaxe de espalhamento (spread)'),
  rest: js('Functions/rest_parameters', 'Parâmetros rest'),
  copiaRasa: mdn('Glossary/Shallow_copy', 'Cópia rasa (inglês)', 'en-US'),
  igualdade: js('Operators/Strict_equality', 'Igualdade estrita === (inglês)', 'en-US'),
  ternario: js('Operators/Conditional_operator', 'Operador condicional (ternário)'),
  opcional: js('Operators/Optional_chaining', 'Encadeamento opcional ?.'),
  nullish: js('Operators/Nullish_coalescing', 'Operador de coalescência nula ??'),
  ou: js('Operators/Logical_OR', 'OU lógico || (inglês)', 'en-US'),
  falsy: mdn('Glossary/Falsy', 'Falsy'),
};

export default defineModule({
  id: 'js-01', num: 1, tecnologia: 'js',
  title: 'Funções, arrays e objetos no dia a dia',
  summary: 'As ferramentas de JS que aparecem em todo código de interface: map, filter, reduce, desestruturação e spread.',
  goals: [
    'Passar funções como valor e escrever funções puras, que devolvem um resultado sem mexer na entrada',
    c`Transformar e buscar numa lista com ´map´, ´filter´ e ´find´`,
    c`Somar, contar e agrupar com ´reduce´, sempre com valor inicial`,
    c`Desestruturar, atualizar com spread sem mutar e lidar com dados incompletos usando ´?.´ e ´??´`,
  ],
  lessons: [
    // ─────────────────────────────── Lição 1 ───────────────────────────────
    {
      id: 'js-01-l1', title: 'Funções como valor: map, filter e find', minutes: 35,
      refs: [R.funcoesLearn(), R.arrow(), R.map(), R.filter(), R.find()],
      theory: c`
No JSX você escreve ´tarefas.map((t) => <li key={t.id}>{t.titulo}</li>)´ quase sem pensar. Este módulo olha para essas ferramentas no JavaScript puro, sem React: funções, arrays e objetos, sempre com a lista do app de tarefas.

### Onde o código roda

Os exercícios deste módulo rodam no **Node**, o programa que executa JavaScript fora do navegador, e você não precisa abrir o terminal. Nos exemplos, o botão **Executar no Node** roda o código e mostra o que o ´console.log´ escreveu. Nos desafios, **Rodar testes no Node** roda o seu código junto com os testes. O terminal é assunto do próximo módulo, Primeiros passos (Node.js 00).

O ´console.log´ mostra arrays e objetos do jeito do Node, com os textos entre aspas simples: ´[ 'Comprar pão', 'Pagar a conta de luz' ]´ e ´{ id: 1, status: 'feita' }´.

### Funções são valores

Uma função pode ser declarada com ´function´ ou guardada numa variável. A arrow function é a forma curta, a mesma dos componentes:

´´´js
function dobro(n) {
  return n * 2;
}

const triplo = (n) => n * 3;        // sem chaves: devolve a expressão
const ehPendente = (t) => {
  return t.status === 'pendente';   // com chaves: precisa de return
};
´´´

Como a função é um valor, dá para passá-la para outra função. A função que vai como argumento se chama **callback**: quem a recebe decide quando chamar.

´´´js
// passa a função: o filter chama ehPendente uma vez para cada tarefa
tarefas.filter(ehPendente);

// chama agora, sem tarefa: t fica undefined, e t.status lança TypeError
tarefas.filter(ehPendente());
´´´

### Funções puras

Uma função é **pura** quando o resultado depende só dos argumentos e ela não mexe em nada fora dela: não muda o array nem os objetos que recebeu, nem variáveis de fora. Com os mesmos dados, devolve sempre o mesmo resultado. Função pura é fácil de testar (é o que os desafios fazem) e é o que o React espera dos componentes.

### ´map´, ´filter´ e ´find´

| Método | O que faz | Devolve | Quando nada combina |
|---|---|---|---|
| ´map(fn)´ | transforma cada item no que ´fn´ devolver | um array novo, do mesmo tamanho | não se aplica: cada item vira alguma coisa |
| ´filter(fn)´ | fica com os itens em que ´fn´ devolve um valor verdadeiro | um array novo, do tamanho que der | ´[]´ |
| ´find(fn)´ | procura o primeiro item em que ´fn´ devolve um valor verdadeiro | o próprio item | ´undefined´ |

´´´js
const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente' },
  { id: 2, titulo: 'Revisar o PR do login', status: 'feita' },
  { id: 3, titulo: 'Ler o capítulo de arrays', status: 'pendente' },
];

const titulos = tarefas
  .filter((t) => t.status === 'pendente')
  .map((t) => t.titulo);
// [ 'Pagar a conta de luz', 'Ler o capítulo de arrays' ]

const pr = tarefas.find((t) => t.id === 2);
// { id: 2, titulo: 'Revisar o PR do login', status: 'feita' }
´´´

Nenhum dos três muda ´tarefas´. Mas o array novo guarda **os mesmos objetos**, e não cópias: ´tarefas.filter(ehPendente)[0] === tarefas[0]´ dá ´true´, e mudar uma tarefa pelo resultado muda a tarefa da lista original. A lição 3 mostra como atualizar sem esse efeito.

Duas armadilhas comuns:
- Com chaves, a arrow function precisa de ´return´: ´tarefas.map((t) => { t.titulo; })´ devolve ´[ undefined, undefined, undefined ]´.
- Para devolver um objeto direto, ponha parênteses em volta dele: ´(t) => ({ titulo: t.titulo })´. Sem os parênteses, as chaves viram o corpo da função, e ela devolve ´undefined´.
`,
      exercises: [
        { id: 'js-01-l1-x1', type: 'exemplo', nivel: 1,
          refs: [R.callback(), R.filter(), R.find('Valor retornado')],
          prompt: c`Uma função de filtro guardada numa variável, passada como callback e combinada com ´map´ e ´find´. Compare o código com a saída e clique em **Executar no Node** para conferir.`,
          code: c`const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente', minutos: 10 },
  { id: 2, titulo: 'Revisar o PR do login', status: 'feita', minutos: 30 },
  { id: 3, titulo: 'Ler o capítulo de arrays', status: 'pendente', minutos: 45 },
  { id: 4, titulo: 'Comprar pão', status: 'feita', minutos: 15 },
];

const ehPendente = (t) => t.status === 'pendente';
const comMinutos = (t) => ´§{t.titulo}: §{t.minutos} min´;

const pendentes = tarefas.filter(ehPendente);
console.log(pendentes.length);
console.log(pendentes.map(comMinutos));
console.log(tarefas.find((t) => t.minutos > 20).titulo);
console.log(tarefas.length);`,
          output: `2
[ 'Pagar a conta de luz: 10 min', 'Ler o capítulo de arrays: 45 min' ]
Revisar o PR do login
4`,
          explain: c`´filter(ehPendente)´ passa a função sem chamar: o ´filter´ chama ´ehPendente´ uma vez para cada tarefa. ´map(comMinutos)´ faz o mesmo com a função de formatar. O ´find´ para na primeira tarefa com mais de 20 minutos (a do PR) e devolve o próprio objeto, por isso dá para ler ´.titulo´ direto. A última linha mostra que ´tarefas´ continua com 4 itens: nada aqui mudou a lista.` },

        { id: 'js-01-l1-q1', type: 'quiz', nivel: 1,
          refs: [R.callback(), R.primeiraClasse('Passar uma função como um Argumento'), R.filter()],
          q: 'Você quer só as tarefas feitas e já tem `const ehFeita = (t) => t.status === \'feita\';`. Qual linha faz isso?',
          options: [
            '`tarefas.filter(ehFeita)`',
            '`tarefas.filter(ehFeita())`',
            '`tarefas.map(ehFeita)`',
            '`tarefas.filter((t) => ehFeita)`',
          ],
          answer: 0,
          explain: c`O ´filter´ recebe a função e chama ela com cada tarefa. ´ehFeita()´ chama na hora, sem tarefa: ´t´ fica ´undefined´, e ´t.status´ lança ´TypeError´. ´map(ehFeita)´ devolve um array de ´true´ e ´false´, um para cada tarefa. E ´(t) => ehFeita´ devolve a própria função, que é um valor verdadeiro: o ´filter´ fica com todas as tarefas.` },

        { id: 'js-01-l1-s1', type: 'saida', nivel: 1,
          refs: [R.map(), R.filter('Valor de retorno')],
          prompt: 'O que aparece na saída, linha por linha?',
          code: c`const tarefas = [
  { titulo: 'Pagar a conta de luz', minutos: 10 },
  { titulo: 'Revisar o PR do login', minutos: 30 },
  { titulo: 'Comprar pão', minutos: 15 },
];

const rapidas = tarefas.filter((t) => t.minutos <= 15);
const titulos = rapidas.map((t) => t.titulo);

console.log(rapidas.length);
console.log(titulos);
console.log(tarefas.map((t) => t.minutos * 2));
console.log(tarefas.length);`,
          answer: `2
[ 'Pagar a conta de luz', 'Comprar pão' ]
[ 20, 60, 30 ]
3`,
          hint: c`O ´filter´ pode devolver menos itens; o ´map´ devolve sempre um para cada.`,
          explain: c`O ´filter´ ficou com as duas tarefas de até 15 minutos, e o ´map´ transformou cada uma no título. O ´map´ da terceira linha devolve um número para cada tarefa, na mesma ordem. E ´tarefas´ continua com 3 itens: os dois métodos devolvem arrays novos.` },

        { id: 'js-01-l1-s2', type: 'saida', nivel: 2,
          refs: [R.mapUndefined('Mapped array contains undefined'), R.find('Valor retornado'), R.copiaMutacao('Copying methods and mutating methods')],
          prompt: 'Três armadilhas comuns. O que aparece na saída, linha por linha?',
          dicas: ['Com chaves, a arrow function só devolve o que vier num `return`. E releia na teoria o que `find` e `filter` devolvem quando nada combina.'],
          code: c`const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente' },
  { id: 2, titulo: 'Comprar pão', status: 'feita' },
];

console.log(tarefas.map((t) => { t.titulo; }));
console.log(tarefas.find((t) => t.id === 3));
console.log(tarefas.filter((t) => t.id === 3));

const feitas = tarefas.filter((t) => t.status === 'feita');
feitas[0].titulo = 'Comprar pão e leite';
console.log(tarefas[1].titulo);`,
          answer: `[ undefined, undefined ]
undefined
[]
Comprar pão e leite`,
          hint: c`A última linha lê a tarefa da lista original, depois de uma mudança feita pelo resultado do ´filter´.`,
          explain: c`A função do ´map´ tem chaves e nenhum ´return´, então devolve ´undefined´ para cada tarefa. Sem tarefa de id 3, o ´find´ devolve ´undefined´ e o ´filter´, ´[]´. Na última linha, ´feitas[0]´ é o mesmo objeto que ´tarefas[1]´: o ´filter´ criou um array novo, mas não copiou as tarefas, e mudar o título por um muda pelo outro.` },

        { id: 'js-01-l1-q2', type: 'quiz', nivel: 2,
          refs: [R.funcoesLearn(), R.copiaMutacao('Copying methods and mutating methods')],
          q: 'Qual destas funções é pura?',
          options: [
            '`(t) => { t.titulo = t.titulo.trim(); return t; }`',
            '`(t) => t.prazo < new Date().toISOString()`',
            '`(t) => { vistas.push(t.id); return t.titulo; }`',
            '`(t) => t.titulo.trim() + \' (\' + t.status + \')\'`',
          ],
          answer: 3,
          explain: c`A quarta só lê a tarefa e monta um texto novo; ´trim()´ devolve outro texto, sem mudar o original. A primeira troca o título da tarefa recebida, ou seja, muda a entrada. A segunda depende do relógio: com a mesma tarefa, a resposta muda de um dia para o outro. A terceira acrescenta itens num array de fora da função.` },

        { id: 'js-01-l1-g1', type: 'lacuna', nivel: 2,
          refs: [R.arrow(), R.filter(), R.map(), R.find()],
          prompt: 'Complete o código para listar os títulos das tarefas pendentes e achar a tarefa de id 3.',
          contexto: c`´titulos´ é um array de textos, só com os títulos das pendentes e na ordem da lista. ´leitura´ é a própria tarefa de id 3, um objeto, e não um array.`,
          dicas: [
            'A primeira lacuna é o sinal que separa os parâmetros do corpo de uma arrow function.',
            'Primeiro escolha as tarefas, depois transforme cada uma no título: a tabela da teoria diz qual método faz cada coisa.',
            'Na última, repare que `leitura.status` funciona: o resultado é uma tarefa só, não um array. Dos três métodos da tabela, só um devolve o próprio item.',
          ],
          code: c`const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente' },
  { id: 2, titulo: 'Revisar o PR do login', status: 'feita' },
  { id: 3, titulo: 'Ler o capítulo de arrays', status: 'pendente' },
];

const ehPendente = (t) {{0}} t.status === 'pendente';
const titulos = tarefas.{{1}}(ehPendente).{{2}}((t) => t.titulo);
const leitura = tarefas.{{3}}((t) => t.id === 3);

console.log(titulos);
// → [ 'Pagar a conta de luz', 'Ler o capítulo de arrays' ]
console.log(leitura.status);
// → pendente`,
          answers: [['=>'], ['filter'], ['map'], ['find']],
          explain: c`A ordem importa: filtrar primeiro e transformar depois. Com o ´map´ antes, sobrariam só textos, e o ´ehPendente´ não teria mais o ´status´ para ler. Com ´filter´ no lugar do ´find´, ´leitura´ seria um array, e ´leitura.status´ daria ´undefined´.` },

        { id: 'js-01-l1-d1', type: 'desafio', nivel: 3,
          refs: [R.filter('Valor de retorno'), R.map(), R.find('Valor retornado')],
          prompt: c`Escreva duas funções puras para o app de tarefas. Cada tarefa é um objeto como ´{ id: 1, titulo: 'Pagar a conta de luz', status: 'pendente', categoria: 'casa' }´, e o ´status´ é ´'pendente'´ ou ´'feita'´.

- ´titulosPendentes(tarefas)´ devolve um array com os títulos das tarefas pendentes, na ordem da lista.
- ´buscarPorId(tarefas, id)´ devolve a tarefa com esse ´id´, ou ´undefined´ se ela não existir.

Nenhuma das duas pode mudar a lista recebida.`,
          contexto: c`Com a lista de teste (luz e capítulo pendentes, PR e pão feitos):

| Chamada | Deve devolver |
|---|---|
| ´titulosPendentes(tarefas)´ | ´['Pagar a conta de luz', 'Ler o capítulo de arrays']´ |
| ´titulosPendentes([])´ | ´[]´ |
| ´buscarPorId(tarefas, 2)´ | a tarefa ´{ id: 2, titulo: 'Revisar o PR do login', … }´ |
| ´buscarPorId(tarefas, 99)´ | ´undefined´ |

Os testes também conferem que a lista continua igual depois das chamadas.`,
          dicas: [
            'A tabela de `map`, `filter` e `find` na teoria diz o que cada um devolve. Uma das funções precisa de dois deles; a outra, de um só.',
            'Em `titulosPendentes`, primeiro escolha as tarefas e depois transforme cada uma: a ordem importa, porque depois de virar texto a tarefa não tem mais `status`.',
            'Em `buscarPorId`, o método que procura já devolve `undefined` quando não acha nada, e você não precisa de `if`. Confira o `return` nas duas funções: sem ele, a função devolve `undefined`.',
          ],
          starter: c`// Cada tarefa é um objeto como este:
// { id: 1, titulo: 'Pagar a conta de luz',
//   status: 'pendente', categoria: 'casa' }

function titulosPendentes(tarefas) {
  // devolva um array só com os títulos das tarefas pendentes
}

function buscarPorId(tarefas, id) {
  // devolva a tarefa com esse id, ou undefined
}`,
          solution: c`function titulosPendentes(tarefas) {
  return tarefas
    .filter((t) => t.status === 'pendente')
    .map((t) => t.titulo);
}

function buscarPorId(tarefas, id) {
  return tarefas.find((t) => t.id === id);
}`,
          tests: c`const tarefasDeTeste = () => [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente', categoria: 'casa' },
  { id: 2, titulo: 'Revisar o PR do login', status: 'feita', categoria: 'trabalho' },
  { id: 3, titulo: 'Ler o capítulo de arrays', status: 'pendente', categoria: 'estudos' },
  { id: 4, titulo: 'Comprar pão', status: 'feita', categoria: 'casa' },
];

// Chama a função do aluno e, se ela lançar um erro, mostra a mensagem do Node com uma explicação em português.
const chamarSemErro = (nome, fn) => {
  try {
    return fn();
  } catch (e) {
    const porque = e instanceof TypeError && /of undefined/.test(e.message)
      ? ': o código leu uma propriedade de undefined. Se você passou uma função com () para o filter, o map ou o find, ela rodou na hora, sem receber a tarefa'
      : '';
    throw new Error(nome + ' lançou um erro (' + e.message + ')' + porque);
  }
};
const titulosSemErro = (lista) => chamarSemErro('titulosPendentes', () => titulosPendentes(lista));
const buscarSemErro = (lista, id) => chamarSemErro('buscarPorId', () => buscarPorId(lista, id));

test('titulosPendentes devolve os títulos das pendentes, na ordem', () => {
  const r = titulosSemErro(tarefasDeTeste());
  ok(Array.isArray(r), 'titulosPendentes precisa devolver um array (faltou o return?)');
  ok(!r.some((x) => x === undefined), 'a lista devolvida tem itens undefined: uma arrow function com chaves só devolve o que vier num return');
  ok(r.every((x) => typeof x === 'string'), 'devolva só os títulos (textos), não as tarefas inteiras');
  eq(r, ['Pagar a conta de luz', 'Ler o capítulo de arrays'], 'só os títulos das tarefas com status "pendente", na ordem da lista');
});

test('titulosPendentes sem nenhuma pendente devolve []', () => {
  eq(titulosSemErro([]), [], 'com a lista vazia');
  const soFeitas = [{ id: 5, titulo: 'Lavar a louça', status: 'feita', categoria: 'casa' }];
  eq(titulosSemErro(soFeitas), [], 'com uma lista só de tarefas feitas');
});

test('buscarPorId devolve a tarefa com o id', () => {
  const lista = tarefasDeTeste();
  const r = buscarSemErro(lista, 3);
  ok(r !== undefined, 'buscarPorId(lista, 3) devolveu undefined, mas a tarefa 3 existe');
  ok(!Array.isArray(r), 'devolva a tarefa (um objeto), não um array com ela dentro');
  eq(r, lista[2], 'buscarPorId(lista, 3) precisa devolver a tarefa de id 3');
});

test('buscarPorId devolve undefined quando o id não existe', () => {
  eq(buscarSemErro(tarefasDeTeste(), 99), undefined, 'não há tarefa de id 99, então a resposta é undefined');
});

test('nenhuma das duas muda a lista recebida', () => {
  const lista = tarefasDeTeste();
  const antes = structuredClone(lista);
  titulosSemErro(lista);
  buscarSemErro(lista, 3);
  eq(lista, antes, 'a lista recebida mudou depois das chamadas: as duas funções precisam ser puras');
});`,
          explain: c`´filter´ e depois ´map´ é o par mais comum do código de interface: é o que você faz antes de renderizar uma lista filtrada no React. Um ´for...of´ com ´push´ num array novo também passa nos testes: o que importa é não mexer na lista recebida. O ´find´ para na primeira tarefa que combina; ´filter(...)[0]´ chega ao mesmo resultado, mas percorre a lista inteira.` },
      ],
    },

    // ─────────────────────────────── Lição 2 ───────────────────────────────
    {
      id: 'js-01-l2', title: 'reduce para somar, contar e agrupar', minutes: 40,
      refs: [R.reduce(), R.reduceEn('When to not use reduce()'), R.groupBy()],
      theory: c`
´map´ e ´filter´ devolvem arrays. Quando a resposta é **um valor só**, como o total de minutos, quantas tarefas estão em cada status ou as tarefas separadas por categoria, a ferramenta é o ´reduce´.

### Como o ´reduce´ anda

´´´js
const tarefas = [
  { titulo: 'Pagar a conta de luz', categoria: 'casa', minutos: 10 },
  { titulo: 'Revisar o PR do login', categoria: 'trabalho', minutos: 30 },
  { titulo: 'Comprar pão', categoria: 'casa', minutos: 15 },
];

const total = tarefas.reduce((soma, t) => soma + t.minutos, 0);
// 55
´´´

O ´reduce´ recebe uma função e o **valor inicial** (o ´0´ do fim). A função recebe o **acumulador**, que é o resultado até ali, e o item da vez, e devolve o acumulador novo. O que ela devolve na última volta é o resultado do ´reduce´.

| Volta | ´soma´ (o acumulador) | ´t.minutos´ | A função devolve |
|---|---|---|---|
| 1 | ´0´, o valor inicial | ´10´ | ´10´ |
| 2 | ´10´ | ´30´ | ´40´ |
| 3 | ´40´ | ´15´ | ´55´ |

### Sempre passe o valor inicial

Sem o valor inicial, o ´reduce´ usa o **primeiro item** como acumulador e começa pelo segundo. Com um array de números até dá certo, mas com objetos não: na primeira volta, ´soma´ é a tarefa inteira, e somar um objeto com um número junta textos. O resultado vira ´'[object Object]3015'´. Num array vazio sem valor inicial, o ´reduce´ lança ´TypeError: Reduce of empty array with no initial value´; com o valor inicial, ele devolve o próprio valor inicial.

### O acumulador pode ser um objeto

Para contar as tarefas de cada categoria, o acumulador começa como um objeto vazio e ganha uma chave na primeira vez que a categoria aparece:

´´´js
const porCategoria = tarefas.reduce((cont, t) => {
  if (cont[t.categoria] === undefined) cont[t.categoria] = 0;
  cont[t.categoria] += 1;
  return cont;
}, {});
// { casa: 2, trabalho: 1 }
´´´

- ´cont[t.categoria]´ usa colchetes porque o nome da chave está numa variável; ´cont.categoria´ leria uma chave chamada "categoria".
- O ´return cont´ é obrigatório: o que a função devolve vira o acumulador da próxima volta.
- Mexer no acumulador não quebra a regra da função pura, porque esse objeto nasceu do valor inicial, nesta chamada. O que não pode é mexer na entrada: ´t.contada = true´ mudaria as tarefas de quem chamou.
- O valor inicial fica escrito ali, no ´reduce´. Se ele vier de uma constante de fora da função, todas as chamadas usam o mesmo objeto, e a segunda contagem continua de onde a primeira parou.

**Agrupar** é o mesmo padrão, com um array em cada chave: na primeira vez que a chave aparece, ela ganha um array vazio, e cada item entra nele com ´push´.

### ´reduce´ ou ´for...of´?

Tudo isso também se escreve com um ´for...of´ e uma variável criada antes do laço, dentro da função. Use o que ficar mais claro: o ´reduce´ vai bem em contas curtas, e o laço costuma ler melhor quando o corpo cresce. Para agrupar, o JavaScript já tem pronto o ´Object.groupBy(tarefas, (t) => t.categoria)´, que devolve um objeto com um array de tarefas por categoria.
`,
      exercises: [
        { id: 'js-01-l2-x1', type: 'exemplo', nivel: 1,
          refs: [R.reduce('Como funciona o reduce()'), R.reduceEn('How reduce() works with an initial value')],
          prompt: c`Um ´console.log´ dentro da função mostra cada volta do ´reduce´. Depois, o ´reduce´ entra no fim de uma cadeia, depois de um ´filter´.`,
          code: c`const tarefas = [
  { titulo: 'Pagar a conta de luz', status: 'pendente', minutos: 10 },
  { titulo: 'Revisar o PR do login', status: 'feita', minutos: 30 },
  { titulo: 'Ler o capítulo de arrays', status: 'pendente', minutos: 45 },
];

const total = tarefas.reduce((soma, t) => {
  console.log(´soma = §{soma}, mais §{t.minutos}´);
  return soma + t.minutos;
}, 0);
console.log('total:', total);

const falta = tarefas
  .filter((t) => t.status === 'pendente')
  .reduce((soma, t) => soma + t.minutos, 0);
console.log('falta fazer:', falta, 'min');`,
          output: `soma = 0, mais 10
soma = 10, mais 30
soma = 40, mais 45
total: 85
falta fazer: 55 min`,
          explain: c`O acumulador começa no valor inicial (´0´) e, a cada volta, recebe o que a função devolveu na volta anterior. Na segunda conta, o ´filter´ escolhe as pendentes e o ´reduce´ soma só elas: dá para encadear o ´reduce´ depois de ´filter´ e ´map´. Como aqui ele devolve um número, ele fecha a cadeia.` },

        { id: 'js-01-l2-q1', type: 'quiz', nivel: 2,
          refs: [R.reduce('Valor retornado'), R.arrow('Corpo de função')],
          q: 'A função deste `reduce` esqueceu o `return`. O que `total` vale?',
          code: c`const tarefas = [
  { titulo: 'Pagar a conta de luz', minutos: 10 },
  { titulo: 'Revisar o PR do login', minutos: 30 },
  { titulo: 'Comprar pão', minutos: 15 },
];

const total = tarefas.reduce((soma, t) => {
  soma + t.minutos;
}, 0);`,
          options: ['`55`', '`undefined`', '`NaN`', 'O código lança `TypeError`'],
          answer: 1,
          explain: c`Com chaves e sem ´return´, a função devolve ´undefined´ em toda volta. Na segunda volta, ´soma´ já é ´undefined´, e ´undefined + 30´ dá ´NaN´ sem erro nenhum, só que ninguém devolve esse ´NaN´. O resultado do ´reduce´ é o que a última volta devolveu: ´undefined´.` },

        { id: 'js-01-l2-s1', type: 'saida', nivel: 2,
          refs: [R.reduceEn('How reduce() works without an initial value'), R.reduceVazio()],
          prompt: 'Com e sem valor inicial. O que aparece na saída, linha por linha?',
          dicas: ['Sem valor inicial, o acumulador da primeira volta é o primeiro item do array, e a primeira volta já usa o segundo item.'],
          code: c`const tarefas = [
  { titulo: 'Pagar a conta de luz', minutos: 10 },
  { titulo: 'Revisar o PR do login', minutos: 30 },
  { titulo: 'Comprar pão', minutos: 15 },
];
const minutos = tarefas.map((t) => t.minutos);

console.log(minutos.reduce((soma, m) => soma + m));
console.log(tarefas.reduce((soma, t) => soma + t.minutos, 0));
console.log(tarefas.reduce((soma, t) => soma + t.minutos));
console.log([].reduce((soma, m) => soma + m, 0));`,
          answer: `55
55
[object Object]3015
0`,
          hint: c`Na terceira linha, o primeiro acumulador é um objeto. Objeto mais número vira texto.`,
          explain: c`Com números, começar pelo primeiro item dá o mesmo total. Com tarefas, a primeira volta faz ´tarefa + 30´: o objeto vira o texto ´'[object Object]'´, e daí em diante tudo é junção de textos. Na última linha, o array está vazio e a função nem roda: o ´reduce´ devolve o valor inicial. Sem esse ´0´, ele lançaria ´TypeError´.` },

        { id: 'js-01-l2-g1', type: 'lacuna', nivel: 2,
          refs: [R.reduce('Agrupando objetos por uma propriedade'), R.push(), R.objetos('Objetos e propriedades')],
          prompt: 'Complete o `reduce` que separa os títulos das tarefas por status.',
          contexto: c`´titulosPorStatus´ vira um objeto com uma chave por status e, em cada chave, o array com os títulos daquele status, na ordem da lista: ´{ pendente: ['Pagar a conta de luz', 'Ler o capítulo de arrays'], feita: ['Revisar o PR do login'] }´. As tarefas não mudam.`,
          dicas: [
            'São cinco lacunas: o método, o valor vazio de cada grupo, o jeito de pôr um item no fim de um array, a palavra que entrega o acumulador para a próxima volta e o valor inicial.',
            'Cada grupo guarda vários títulos, então começa como um array vazio. O acumulador inteiro é um objeto com uma chave por status: ele também começa vazio, mas é um objeto.',
            'Sem a quarta lacuna, a função devolve `undefined`, e a segunda volta quebra ao ler `grupos[t.status]`. O método de array que acrescenta um item no fim tem quatro letras.',
          ],
          code: c`const tarefas = [
  { titulo: 'Pagar a conta de luz', status: 'pendente' },
  { titulo: 'Revisar o PR do login', status: 'feita' },
  { titulo: 'Ler o capítulo de arrays', status: 'pendente' },
];

const titulosPorStatus = tarefas.{{0}}((grupos, t) => {
  if (!grupos[t.status]) grupos[t.status] = {{1}};
  grupos[t.status].{{2}}(t.titulo);
  {{3}} grupos;
}, {{4}});

console.log(titulosPorStatus.pendente);
// → [ 'Pagar a conta de luz', 'Ler o capítulo de arrays' ]
console.log(titulosPorStatus.feita);
// → [ 'Revisar o PR do login' ]`,
          answers: [['reduce'], ['[]'], ['push'], ['return'], ['{}']],
          explain: c`O ´if´ cria o array na primeira vez que um status aparece; nas outras, o ´push´ só acrescenta. O ´push´ muda o array do grupo, mas esse array foi criado aqui dentro: as tarefas e a lista continuam iguais. Para agrupar as tarefas inteiras, e não os títulos, ´Object.groupBy(tarefas, (t) => t.status)´ faz o mesmo numa linha.` },

        { id: 'js-01-l2-d1', type: 'desafio', nivel: 2,
          refs: [R.reduce('Contando valores iguais em um objeto'), R.objetos('Objetos e propriedades'), R.forOf()],
          prompt: c`Escreva ´contarPorStatus(tarefas)´, que devolve um objeto com quantas tarefas estão pendentes e quantas estão feitas, como ´{ pendente: 2, feita: 1 }´. As duas chaves aparecem sempre, mesmo quando a contagem é zero. A lista recebida não pode mudar.`,
          contexto: c`| Chamada | Deve devolver |
|---|---|
| ´contarPorStatus(tarefas)´, com 2 pendentes e 2 feitas | ´{ pendente: 2, feita: 2 }´ |
| ´contarPorStatus([])´ | ´{ pendente: 0, feita: 0 }´ |
| ´contarPorStatus(feitas)´, com 3 tarefas, todas feitas | ´{ pendente: 0, feita: 3 }´ |

Chamar a função duas vezes com a mesma lista dá o mesmo resultado nas duas.`,
          dicas: [
            'O resultado é um objeto só, feito a partir da lista inteira: trabalho para o `reduce` (ou para um `for...of` com uma variável criada antes do laço).',
            'As duas chaves precisam aparecer mesmo com zero. Em vez de criar a chave na primeira vez que o status aparece, como na teoria, comece com as duas já no valor inicial.',
            'Com as duas chaves em zero no valor inicial, escrito dentro da função para cada chamada ganhar o seu, cada tarefa só soma 1 na chave do próprio status. O nome da chave está numa variável, então use colchetes. E devolva o acumulador no fim de cada volta.',
          ],
          starter: c`// Cada tarefa é um objeto como este:
// { id: 1, titulo: 'Pagar a conta de luz',
//   status: 'pendente', categoria: 'casa' }

function contarPorStatus(tarefas) {
  // devolva { pendente: n, feita: n }
}`,
          solution: c`function contarPorStatus(tarefas) {
  return tarefas.reduce((cont, t) => {
    cont[t.status] += 1;
    return cont;
  }, { pendente: 0, feita: 0 });
}`,
          tests: c`const tarefasDeTeste = () => [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente', categoria: 'casa' },
  { id: 2, titulo: 'Revisar o PR do login', status: 'feita', categoria: 'trabalho' },
  { id: 3, titulo: 'Ler o capítulo de arrays', status: 'pendente', categoria: 'estudos' },
  { id: 4, titulo: 'Comprar pão', status: 'feita', categoria: 'casa' },
];

// Chama contarPorStatus e, se ela lançar um erro, mostra a mensagem do Node com uma explicação em português.
const contarSemErro = (lista) => {
  try {
    return contarPorStatus(lista);
  } catch (e) {
    const porque = /initial value/.test(e.message) ? ': numa lista vazia, o reduce sem valor inicial não tem com o que começar' : '';
    throw new Error('contarPorStatus lançou um erro (' + e.message + ')' + porque);
  }
};

test('conta as pendentes e as feitas', () => {
  const r = contarSemErro(tarefasDeTeste());
  ok(r !== undefined, 'contarPorStatus devolveu undefined (faltou o return?)');
  ok(r && typeof r === 'object' && !Array.isArray(r), 'devolva um objeto como { pendente: 2, feita: 1 }');
  eq(r, { pendente: 2, feita: 2 }, 'a lista tem 2 pendentes e 2 feitas');
});

test('lista vazia: as duas chaves com zero', () => {
  eq(contarSemErro([]), { pendente: 0, feita: 0 }, 'sem tarefas, as duas contagens são 0, e as duas chaves aparecem');
});

test('o status sem nenhuma tarefa aparece com zero', () => {
  const feitas = [
    { id: 7, titulo: 'Lavar a louça', status: 'feita', categoria: 'casa' },
    { id: 8, titulo: 'Enviar o relatório', status: 'feita', categoria: 'trabalho' },
    { id: 9, titulo: 'Assistir à aula 3', status: 'feita', categoria: 'estudos' },
  ];
  eq(contarSemErro(feitas), { pendente: 0, feita: 3 }, 'sem nenhuma tarefa pendente, a chave pendente aparece com 0');
});

test('duas chamadas seguidas dão o mesmo resultado', () => {
  const primeira = contarSemErro(tarefasDeTeste());
  const segunda = contarSemErro(tarefasDeTeste());
  ok(primeira !== undefined, 'contarPorStatus devolveu undefined (faltou o return?)');
  eq(segunda, { pendente: 2, feita: 2 }, 'a segunda contagem continuou de onde a primeira parou: o objeto do começo precisa nascer a cada chamada');
  ok(primeira !== segunda, 'as duas chamadas devolveram o mesmo objeto: cada chamada precisa devolver um objeto novo');
});

test('não muda a lista recebida', () => {
  const lista = tarefasDeTeste();
  const antes = structuredClone(lista);
  contarSemErro(lista);
  eq(lista, antes, 'a lista recebida mudou depois da chamada: conte sem mexer nas tarefas');
});`,
          explain: c`Começar com ´{ pendente: 0, feita: 0 }´ garante as duas chaves, e ´cont[t.status] += 1´ soma na chave certa. Dois ´filter(...).length´ também passam e se leem bem; eles percorrem a lista duas vezes, o que só pesa em listas enormes. O teste das duas chamadas pega um erro real: com o objeto inicial numa constante fora da função, o ´reduce´ continua somando no mesmo objeto, e a segunda chamada devolve ´{ pendente: 4, feita: 4 }´.` },

        { id: 'js-01-l2-d2', type: 'desafio', nivel: 3,
          refs: [R.reduce('Agrupando objetos por uma propriedade'), R.groupBy(), R.structuredClone()],
          prompt: c`Escreva ´agruparPorCategoria(tarefas)´, que devolve um objeto com uma chave por categoria e, em cada chave, o array com as tarefas daquela categoria, inteiras e na ordem da lista. Só aparecem as categorias que existem na lista: uma lista vazia dá ´{}´.

A função não pode mudar a lista nem as tarefas. Os testes guardam uma cópia profunda da lista com ´structuredClone´ antes de chamar a função e, depois, comparam a lista com essa cópia.`,
          contexto: c`Com a lista de teste (luz e pão em casa, o PR em trabalho, o capítulo em estudos):

´´´js
{
  casa: [tarefa1, tarefa4],
  trabalho: [tarefa2],
  estudos: [tarefa3],
}
´´´

´tarefa1´ é a tarefa de id 1, e assim por diante: cada tarefa vai inteira para o seu grupo. A ordem das chaves não importa; a ordem das tarefas dentro de cada grupo, sim.`,
          dicas: [
            'É o padrão da lacuna desta lição, com duas trocas: a chave vem de outra propriedade da tarefa, e o grupo guarda a tarefa inteira, não o título.',
            'O acumulador começa como um objeto vazio, escrito dentro da função. Na primeira vez que uma categoria aparece, a chave dela ainda não existe: crie um array vazio antes de acrescentar.',
            'Acrescentar no array do grupo não muda a entrada, porque foi você que criou esse array. O que muda a entrada é mexer na tarefa (`t.algo = …`, `delete`) ou no array recebido (`sort`, `splice`, `push` nele).',
          ],
          starter: c`// Cada tarefa é um objeto como este:
// { id: 1, titulo: 'Pagar a conta de luz',
//   status: 'pendente', categoria: 'casa' }

function agruparPorCategoria(tarefas) {
  // devolva { casa: [...], trabalho: [...], ... }
}`,
          solution: c`function agruparPorCategoria(tarefas) {
  return tarefas.reduce((grupos, t) => {
    if (!grupos[t.categoria]) grupos[t.categoria] = [];
    grupos[t.categoria].push(t);
    return grupos;
  }, {});
}`,
          tests: c`const tarefasDeTeste = () => [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente', categoria: 'casa' },
  { id: 2, titulo: 'Revisar o PR do login', status: 'feita', categoria: 'trabalho' },
  { id: 3, titulo: 'Ler o capítulo de arrays', status: 'pendente', categoria: 'estudos' },
  { id: 4, titulo: 'Comprar pão', status: 'feita', categoria: 'casa' },
];

// Chama agruparPorCategoria e, se ela lançar um erro, mostra a mensagem do Node com uma explicação em português.
const agruparSemErro = (lista) => {
  try {
    return agruparPorCategoria(lista);
  } catch (e) {
    const porque = /undefined/.test(e.message) ? ': o código leu algo de um valor undefined (com reduce, confira o return no fim de cada volta)' : '';
    throw new Error('agruparPorCategoria lançou um erro (' + e.message + ')' + porque);
  }
};

test('separa as tarefas por categoria', () => {
  const lista = tarefasDeTeste();
  const r = agruparSemErro(lista);
  ok(r !== undefined, 'agruparPorCategoria devolveu undefined (faltou o return?)');
  ok(r && typeof r === 'object' && !Array.isArray(r), 'devolva um objeto com uma chave por categoria, e não um array');
  eq(Object.keys(r).sort(), ['casa', 'estudos', 'trabalho'], 'as chaves são as categorias que aparecem na lista');
  eq(r.casa, [lista[0], lista[3]], 'o grupo casa tem a tarefa 1 e a tarefa 4, nessa ordem e inteiras');
  eq(r.trabalho, [lista[1]], 'o grupo trabalho tem só a tarefa 2, inteira');
  eq(r.estudos, [lista[2]], 'o grupo estudos tem só a tarefa 3, inteira');
});

test('lista vazia dá um objeto vazio', () => {
  eq(agruparSemErro([]), {}, 'sem tarefas, não há nenhuma categoria');
});

test('não muda a lista nem as tarefas', () => {
  const lista = tarefasDeTeste();
  const antes = structuredClone(lista);
  agruparSemErro(lista);
  eq(lista, antes, 'a lista ou alguma tarefa mudou depois da chamada: agrupe sem mexer na entrada');
});

test('cada chamada devolve um objeto novo', () => {
  const primeira = agruparSemErro(tarefasDeTeste());
  const segunda = agruparSemErro(tarefasDeTeste());
  ok(primeira !== undefined, 'agruparPorCategoria devolveu undefined (faltou o return?)');
  ok(primeira !== segunda, 'as duas chamadas devolveram o mesmo objeto, e a segunda somou as tarefas às da primeira: o objeto dos grupos precisa nascer a cada chamada');
});`,
          explain: c`O ´if´ cria o grupo na primeira aparição da categoria, e o ´push´ acrescenta nas outras. As tarefas dentro dos grupos são os mesmos objetos da lista, como no ´filter´: o objeto de grupos é novo, as tarefas não. Um ´for...of´ com um objeto criado antes do laço também passa, e ´Object.groupBy(tarefas, (t) => t.categoria)´ faz tudo numa linha. O Node mostra o resultado dele como ´[Object: null prototype]´, porque esse objeto não herda nada de ´Object´, mas as chaves e os arrays são os mesmos.` },
      ],
    },

    // ─────────────────────────────── Lição 3 ───────────────────────────────
    {
      id: 'js-01-l3', title: 'Desestruturação, spread, ?. e ??', minutes: 45,
      refs: [R.desestruturacao(), R.spread(), R.rest(), R.opcional(), R.nullish()],
      theory: c`
No React você desestrutura o tempo todo: ´function Tarefa({ titulo, feita })´ e ´const [texto, setTexto] = useState('')´. Esta lição junta isso com o spread, para atualizar sem mutar, e com dois operadores para dados que podem faltar.

### Desestruturação

Tira valores de um objeto ou de um array e põe em variáveis:

´´´js
const tarefa = { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente' };

const { titulo, status } = tarefa;        // pelo nome da chave
const { titulo: nome } = tarefa;          // outro nome: nome = 'Pagar a conta de luz'
const { prioridade = 'média' } = tarefa;  // valor padrão: não há prioridade
const [primeira, segunda] = ['luz', 'pão', 'PR'];  // pela posição: 'luz' e 'pão'
´´´

O valor padrão só entra quando o valor é ´undefined´: a chave não existe, ou existe valendo ´undefined´. Se ela valer ´null´, a variável fica ´null´.

Nos parâmetros, a desestruturação mostra logo o que a função usa:

´´´js
function linha({ titulo, status = 'pendente' }) {
  return ´§{titulo} (§{status})´;
}

function listar(tarefas, { limite = 3, ordem = 'prazo' } = {}) {
  // limite e ordem têm valor mesmo quando ninguém passa o segundo argumento
}
´´´

O ´= {}´ do fim faz diferença: sem ele, ´listar(tarefas)´ tenta ler ´limite´ de ´undefined´ e lança ´TypeError´.

### Spread e rest: os três pontos

´´´js
const feita = { ...tarefa, status: 'feita' };  // spread: copia e troca o status
const mais = [...tarefas, novaTarefa];         // spread: array novo, um item a mais

const { id, ...semId } = tarefa;               // rest: o resto, num objeto novo
const [atual, ...resto] = tarefas;             // rest: o resto, num array novo
function somar(...numeros) {}                  // rest: os argumentos, num array
´´´

No objeto literal, a chave que vem depois ganha: ´{ ...tarefa, status: 'feita' }´ troca o status, mas em ´{ status: 'feita', ...tarefa }´ o status antigo passa por cima. A cópia do spread é **rasa**: um array ou objeto dentro da tarefa (as ´tags´, por exemplo) continua sendo o mesmo nas duas. Para uma cópia profunda, existe ´structuredClone(tarefa)´.

### Atualizar sem mutar

´´´js
const atualizadas = tarefas.map((t) =>
  t.id === 2 ? { ...t, status: 'feita' } : t
);
´´´

´tarefas´ não muda. Só a tarefa 2 vira um objeto novo; as outras voltam como estavam, os mesmos objetos. É assim que se atualiza estado no React: ele compara o valor novo com o anterior por referência (com ´Object.is´, que aqui funciona como ´===´), e uma lista mudada no lugar continua sendo o mesmo array, então o React pode nem renderizar de novo.

### Dados que podem faltar: ´?.´ e ´??´

Dados de verdade chegam incompletos: tarefa sem responsável, sem prazo, sem tags.

´´´js
const tarefa = { titulo: 'Trocar a lâmpada', responsavel: null, minutos: 0 };

tarefa.responsavel.nome;    // TypeError: Cannot read properties of null
tarefa.responsavel?.nome;   // undefined
tarefa.tags?.length;        // undefined: a tarefa não tem tags
tarefa.tags?.[0];           // undefined: o ?. também serve para ler uma posição
tarefa.avisar?.();          // undefined: só chama se avisar existir
´´´

O ´?.´ para a leitura quando o valor à esquerda dele é ´null´ ou ´undefined´, e a cadeia inteira, até o fim, vira ´undefined´: ´tarefa.responsavel?.nome.toUpperCase()´ não lança erro. Mas ele só protege o ponto em que está escrito. Se ´responsavel´ existir e não tiver ´email´, ´tarefa.responsavel?.email.toLowerCase()´ lança ´TypeError´, porque o ´.toLowerCase()´ é lido de ´undefined´.

Para trocar o que faltou por um valor padrão, use ´??´:

´´´js
tarefa.minutos ?? 30;          // 0: o ?? só troca null e undefined
tarefa.minutos || 30;          // 30: o || troca qualquer valor falsy
tarefa.prazo ?? 'sem prazo';   // 'sem prazo': a tarefa não tem prazo
´´´

- ´??´ só troca ´null´ e ´undefined´.
- ´||´ troca qualquer valor **falsy**: ´0´, ´''´, ´false´ e ´NaN´, além de ´null´ e ´undefined´.

Use ´??´ quando ´0´, ´''´ ou ´false´ são respostas válidas, como uma tarefa estimada em 0 minutos ou ´feita: false´. Os dois operadores juntos resolvem boa parte dos dados incompletos: ´tarefa.tags?.length ?? 0´. Só não dá para misturar ´??´ com ´||´ ou ´&&´ na mesma expressão sem parênteses: o código nem chega a rodar (´SyntaxError´).
`,
      exercises: [
        { id: 'js-01-l3-x1', type: 'exemplo', nivel: 1,
          refs: [R.desestruturacao('Definindo um valor padrão de parâmetro de função'), R.spread('Espalhamento em objetos literais'), R.opcional()],
          prompt: c`Desestruturação no parâmetro, com valor padrão, ´?.´ com ´??´ para o responsável que falta, e spread para criar uma tarefa concluída sem mexer na original.`,
          code: c`const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente', responsavel: { nome: 'Ana' } },
  { id: 2, titulo: 'Trocar a lâmpada', status: 'pendente', minutos: 0 },
];

function linha({ titulo, status, minutos = 15, responsavel }) {
  const quem = responsavel?.nome ?? 'ninguém';
  return ´§{titulo}: §{status}, §{minutos} min, com §{quem}´;
}

const [luz, lampada] = tarefas;
console.log(linha(luz));
console.log(linha(lampada));

const feita = { ...lampada, status: 'feita' };
console.log(feita.status, lampada.status);
console.log(feita === lampada);`,
          output: `Pagar a conta de luz: pendente, 15 min, com Ana
Trocar a lâmpada: pendente, 0 min, com ninguém
feita pendente
false`,
          explain: c`A tarefa da luz não tem ´minutos´, e o padrão ´15´ entra. A lâmpada tem ´minutos: 0´, e o ´0´ fica, porque o padrão só vale para ´undefined´. A lâmpada não tem ´responsavel´: o ´?.´ devolve ´undefined´ em vez de lançar erro, e o ´??´ troca por ´'ninguém'´. O spread criou um objeto novo com o status trocado, e a lâmpada da lista continua pendente.` },

        { id: 'js-01-l3-q1', type: 'quiz', nivel: 1,
          refs: [R.spread('Espalhamento em objetos literais'), R.copiaRasa(), R.igualdade('Comparing objects')],
          q: 'Qual linha cria uma cópia da tarefa com o status "feita", sem mudar a tarefa original?',
          options: [
            '`const feita = tarefa; feita.status = \'feita\';`',
            '`const feita = { status: \'feita\', ...tarefa };`',
            '`const feita = { ...tarefa, status: \'feita\' };`',
            '`const feita = [...tarefa, { status: \'feita\' }];`',
          ],
          answer: 2,
          explain: c`No objeto literal, a chave que vem depois ganha: ´{ ...tarefa, status: 'feita' }´ copia tudo e troca o status. Com o ´status´ antes do spread, o status antigo da tarefa passa por cima. ´const feita = tarefa´ não copia nada: as duas variáveis apontam para o mesmo objeto, e mudar uma muda a outra. E ´[...tarefa]´ tenta espalhar o objeto num array: um objeto comum não é iterável, e o código lança ´TypeError´.` },

        { id: 'js-01-l3-s1', type: 'saida', nivel: 2,
          refs: [R.nullish(), R.ou('Description'), R.falsy()],
          prompt: c`´??´ contra ´||´. O que aparece na saída, linha por linha?`,
          dicas: ['O `??` só troca `null` e `undefined`. O `||` troca qualquer valor falsy, como `0`, `\'\'` e `false`.'],
          code: c`const tarefa = {
  titulo: '', minutos: 0, feita: false, prazo: null,
};

console.log(tarefa.minutos ?? 30);
console.log(tarefa.minutos || 30);
console.log(tarefa.titulo || 'Sem título');
console.log(tarefa.feita ?? true);
console.log(tarefa.prazo ?? 'sem prazo');
console.log(tarefa.tags ?? []);`,
          answer: `0
30
Sem título
false
sem prazo
[]`,
          hint: c`´tags´ não existe na tarefa: ler essa chave dá ´undefined´.`,
          explain: c`Com ´??´, o ´0´ e o ´false´ ficam, porque são valores de verdade; só o ´null´ do prazo e o ´undefined´ das tags, que não existem, são trocados. O ´||´ troca o ´0´ por ´30´, o que estraga uma tarefa estimada em 0 minutos. No título, o ´||´ pode ser o que você quer: um título vazio também vira "Sem título".` },

        { id: 'js-01-l3-s2', type: 'saida', nivel: 2,
          refs: [R.opcional('Avaliação com curto-circuito'), R.nullish('Relacionamento com o operador de encadeamento opcional')],
          prompt: c`Dados incompletos com ´?.´. O que aparece na saída, linha por linha?`,
          dicas: ['O `?.` para no primeiro `null` ou `undefined` que encontra, e a expressão inteira, até o fim, vira `undefined`.'],
          code: c`const tarefas = [
  {
    titulo: 'Pagar a conta de luz',
    responsavel: { nome: 'Ana' },
    tags: ['casa'],
  },
  { titulo: 'Trocar a lâmpada', responsavel: null },
];
const [luz, lampada] = tarefas;

console.log(luz.responsavel?.nome);
console.log(lampada.responsavel?.nome);
console.log(lampada.responsavel?.nome.toUpperCase());
console.log(lampada.tags?.length ?? 0);
console.log(luz.tags?.[0]);

const louca = tarefas.find((t) => t.titulo === 'Lavar a louça');
console.log(louca?.titulo ?? 'não achei');`,
          answer: `Ana
undefined
undefined
0
casa
não achei`,
          hint: c`Na terceira linha, o ´.toUpperCase()´ nem chega a ser lido.`,
          explain: c`O ´?.´ para no ´null´ do responsável, e a cadeia inteira vira ´undefined´: por isso a terceira linha não lança erro, mesmo com o ´.toUpperCase()´ depois. ´tags?.length´ dá ´undefined´ na lâmpada, e o ´??´ troca por ´0´. O ´?.[0]´ lê uma posição com segurança. Na última, o ´find´ não acha nada e devolve ´undefined´: sem o ´?.´, o ´.titulo´ lançaria ´TypeError´.` },

        { id: 'js-01-l3-g1', type: 'lacuna', nivel: 2,
          refs: [R.desestruturacao('Definindo um valor padrão de parâmetro de função'), R.opcional(), R.nullish(), R.spread('Espalhamento em objetos literais')],
          prompt: c`Complete com símbolos: um valor padrão na desestruturação, a leitura segura do nome, o operador que troca **só** ´null´ e ´undefined´, e a cópia da tarefa com o prazo somado.`,
          contexto: c`´cartao(lampada)´ devolve ´'Trocar a lâmpada · 0 min · sem responsável'´: o ´0´ de ´minutos´ fica (o padrão ´15´ só vale quando a tarefa não tem ´minutos´), e o responsável que falta vira "sem responsável" sem lançar erro. ´adiar(lampada, 2)´ devolve uma tarefa nova, com todas as chaves da original e ´prazoEmDias: 3´, e a ´lampada´ continua com ´prazoEmDias: 1´.`,
          dicas: [
            'As quatro lacunas são símbolos, nenhuma é palavra: um sinal, dois pares de caracteres e um trio.',
            'Na primeira, o padrão de um parâmetro desestruturado se escreve do mesmo jeito que o valor padrão de uma variável desestruturada. A segunda lê `nome` só se `responsavel` existir.',
            'Na terceira, é o operador da teoria que deixa o `0` e o `\'\'` passarem, ao contrário do `||`. Na quarta, é a sintaxe de spread, a mesma que copia os itens de um array para outro.',
          ],
          code: c`function cartao({ titulo, minutos {{0}} 15, responsavel }) {
  const quem = responsavel{{1}}nome {{2}} 'sem responsável';
  return ´§{titulo} · §{minutos} min · §{quem}´;
}

function adiar(tarefa, dias) {
  return { {{3}}tarefa, prazoEmDias: tarefa.prazoEmDias + dias };
}

const lampada = {
  titulo: 'Trocar a lâmpada', minutos: 0,
  responsavel: null, prazoEmDias: 1,
};
console.log(cartao(lampada));
// → Trocar a lâmpada · 0 min · sem responsável
console.log(adiar(lampada, 2).prazoEmDias, lampada.prazoEmDias);
// → 3 1`,
          answers: [['='], ['?.'], ['??'], ['...']],
          explain: c`O padrão ´= 15´ não trocou o ´0´, porque só ´undefined´ ativa o padrão. ´responsavel?.nome´ deu ´undefined´ sem lançar erro, e o ´??´ trocou pelo texto. Em ´adiar´, o spread copia as chaves, e a chave escrita depois dele troca o prazo; a lâmpada original não mudou.` },

        { id: 'js-01-l3-d1', type: 'desafio', nivel: 3,
          refs: [R.spread('Espalhamento em objetos literais'), R.map(), R.ternario(), R.igualdade('Comparing objects')],
          prompt: c`Escreva ´concluir(tarefas, id)´, que devolve uma lista **nova** em que a tarefa com esse ´id´ está com ´status: 'feita'´. É a atualização que você passaria para o ´setTarefas´ de um componente React: ´setTarefas(concluir(tarefas, id))´.

- A lista recebida e as tarefas dela não mudam.
- A tarefa concluída é um objeto novo, com todas as outras chaves iguais.
- As outras tarefas entram na lista nova como estavam: os mesmos objetos, e não cópias.
- Com um ´id´ que não existe, nenhuma tarefa muda.`,
          contexto: c`Com a lista de teste, de 4 tarefas, e ´const nova = concluir(tarefas, 3)´:

| Expressão | O que se espera |
|---|---|
| ´nova.length´ | ´4´ |
| ´nova[2].status´ | ´'feita'´, e as outras chaves da tarefa 3 iguais |
| ´tarefas[2].status´ | continua ´'pendente'´ |
| ´nova[2] === tarefas[2]´ | ´false´: a tarefa 3 é um objeto novo |
| ´nova[0] === tarefas[0]´ | ´true´: a tarefa 1 é o mesmo objeto (e as tarefas 2 e 4 também) |
| ´concluir(tarefas, 99)´ | uma lista com as mesmas 4 tarefas, os mesmos objetos |`,
          dicas: [
            'A lista nova tem uma tarefa para cada tarefa da original: qual método da lição 1 faz exatamente isso?',
            'Para cada tarefa, decida: se for a do `id`, devolva uma versão nova dela; se não for, devolva a própria tarefa, sem copiar.',
            'A versão nova se monta com spread, como na teoria: todas as chaves da tarefa e o `status` trocado, nessa ordem. Mudar `t.status` direto mudaria a tarefa da lista original.',
          ],
          starter: c`// Cada tarefa é um objeto como este:
// { id: 1, titulo: 'Pagar a conta de luz',
//   status: 'pendente', categoria: 'casa' }

function concluir(tarefas, id) {
  // devolva uma lista nova, com essa tarefa em 'feita'
}`,
          solution: c`function concluir(tarefas, id) {
  return tarefas.map((t) => (t.id === id ? { ...t, status: 'feita' } : t));
}`,
          tests: c`const tarefasDeTeste = () => [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente', categoria: 'casa' },
  { id: 2, titulo: 'Revisar o PR do login', status: 'feita', categoria: 'trabalho' },
  { id: 3, titulo: 'Ler o capítulo de arrays', status: 'pendente', categoria: 'estudos', tags: ['js'] },
  { id: 4, titulo: 'Comprar pão', status: 'pendente', categoria: 'casa' },
];

// Chama concluir e, se ela lançar um erro, mostra a mensagem do Node com uma explicação em português.
const concluirSemErro = (lista, id) => {
  try {
    return concluir(lista, id);
  } catch (e) {
    throw new Error('concluir(lista, ' + id + ') lançou um erro (' + e.message + ')' + (id === 99 ? ': nenhuma tarefa tem o id 99, e o código tentou mexer numa tarefa que não achou' : ''));
  }
};

test('devolve uma lista nova com a tarefa concluída', () => {
  const lista = tarefasDeTeste();
  const r = concluirSemErro(lista, 3);
  ok(Array.isArray(r), 'concluir precisa devolver um array (faltou o return?)');
  ok(r !== lista, 'concluir devolveu a mesma lista que recebeu: monte uma lista nova');
  eq(r.length, 4, 'a lista nova tem as mesmas 4 tarefas');
  eq(r[2], { id: 3, titulo: 'Ler o capítulo de arrays', status: 'feita', categoria: 'estudos', tags: ['js'] }, 'a tarefa 3 precisa estar com status "feita" e as outras chaves iguais');
});

test('a lista original e as tarefas dela não mudam', () => {
  const lista = tarefasDeTeste();
  const antes = structuredClone(lista);
  concluirSemErro(lista, 3);
  eq(lista, antes, 'a lista recebida mudou depois da chamada: a tarefa 3 dela precisa continuar "pendente". Crie a tarefa concluída como um objeto novo');
});

test('a concluída é um objeto novo; as outras, os mesmos objetos', () => {
  const lista = tarefasDeTeste();
  const r = concluirSemErro(lista, 3);
  ok(Array.isArray(r), 'concluir precisa devolver um array (faltou o return?)');
  ok(r[2] !== lista[2], 'a tarefa 3 da lista nova é o mesmo objeto da original: ela precisa ser um objeto novo');
  ok(r[0] === lista[0] && r[1] === lista[1] && r[3] === lista[3], 'as tarefas 1, 2 e 4 precisam ser os mesmos objetos da lista original, e não cópias: só a concluída muda');
});

test('com um id que não existe, nenhuma tarefa muda', () => {
  const lista = tarefasDeTeste();
  const r = concluirSemErro(lista, 99);
  ok(Array.isArray(r), 'concluir precisa devolver um array mesmo quando o id não existe');
  eq(r.length, 4, 'a lista continua com as 4 tarefas');
  const extras = Object.keys(r).filter((k) => !/^\d+$/.test(k));
  ok(extras.length === 0, 'o array devolvido ganhou a chave ' + extras.join(', ') + ', que não é uma posição de tarefa: quando o id não existe, a busca não acha posição nenhuma, e o código escreveu na lista mesmo assim');
  ok(r.every((t, i) => t === lista[i]), 'sem tarefa de id 99, todas as tarefas voltam como estavam, os mesmos objetos');
});`,
          explain: c`O ´map´ garante uma lista nova do mesmo tamanho, e o ternário escolhe entre o objeto novo e a tarefa como está. Copiar tudo, com ´structuredClone´ ou com spread em todas as tarefas, também deixa a original intacta, mas aí toda tarefa vira um objeto novo, e quem compara por referência, como o ´memo´ do React, acha que todas mudaram. ´Object.assign({}, t, { status: 'feita' })´ faz o mesmo que o spread.` },

        { id: 'js-01-l3-d2', type: 'desafio', nivel: 3,
          refs: [R.desestruturacao('Definindo um valor padrão de parâmetro de função'), R.padrao('Passando undefined vs. outros valores "falsy"'), R.opcional('Combinando com o operador de coalescência nula')],
          prompt: c`Escreva ´resumo(tarefas)´, que devolve um array de textos, um por tarefa e na ordem da lista, no formato ´Título (status, N min, responsável)´:

´´´js
resumo([
  {
    titulo: 'Pagar a conta de luz',
    status: 'feita',
    minutos: 10,
    responsavel: { nome: 'Ana' },
  },
]);
// ['Pagar a conta de luz (feita, 10 min, Ana)']
´´´

As tarefas chegam incompletas, e cada dado que falta tem um padrão:
- sem ´status´, a tarefa está ´pendente´;
- sem ´minutos´, ela conta ´15´; com ´minutos: 0´, continua ´0´;
- sem responsável (a chave não existe ou vale ´null´), aparece ´sem responsável´.

Desestruture cada tarefa no parâmetro da função que monta a linha, com os valores padrão ali mesmo. A lista e as tarefas não podem mudar.`,
          contexto: c`| Tarefa | Linha |
|---|---|
| ´{ titulo: 'Pagar a conta de luz', status: 'feita', minutos: 10, responsavel: { nome: 'Ana' } }´ | ´'Pagar a conta de luz (feita, 10 min, Ana)'´ |
| ´{ titulo: 'Trocar a lâmpada', minutos: 0, responsavel: null }´ | ´'Trocar a lâmpada (pendente, 0 min, sem responsável)'´ |
| ´{ titulo: 'Ler o capítulo de arrays', status: 'pendente' }´ | ´'Ler o capítulo de arrays (pendente, 15 min, sem responsável)'´ |

´resumo([])´ devolve ´[]´.`,
          dicas: [
            'Uma linha por tarefa, na mesma ordem: comece com o método da lição 1 que transforma cada item. A função que ele recebe pode desestruturar a tarefa direto no parâmetro.',
            'Os padrões de `status` e `minutos` vão na própria desestruturação, com `=`. Eles só valem quando a chave não existe, e é por isso que o `0` sobrevive.',
            'O responsável é diferente: ele pode vir `null`, e o padrão da desestruturação não troca `null`. Leia o nome com o operador que não quebra em `null` e troque o que faltar pelo texto com o operador que só troca `null` e `undefined`.',
          ],
          starter: c`// As tarefas chegam incompletas:
// status, minutos e responsavel podem faltar.

function resumo(tarefas) {
  // devolva um texto por tarefa, no formato
  // 'Título (status, N min, responsável)'
}`,
          solution: c`function resumo(tarefas) {
  return tarefas.map(({ titulo, status = 'pendente', minutos = 15, responsavel }) => {
    const quem = responsavel?.nome ?? 'sem responsável';
    return ´§{titulo} (§{status}, §{minutos} min, §{quem})´;
  });
}`,
          tests: c`// Chama resumo e, se ela lançar um erro, explica em português de onde ele costuma vir.
const resumoSemErro = (lista) => {
  try {
    return resumo(lista);
  } catch (e) {
    const porque = e instanceof TypeError ? ': alguma tarefa tem um dado faltando que o código tentou ler mesmo assim' : '';
    throw new Error('resumo lançou um erro (' + e.message + ')' + porque);
  }
};

test('a tarefa completa vira uma linha com todos os dados', () => {
  const r = resumoSemErro([{ id: 1, titulo: 'Pagar a conta de luz', status: 'feita', minutos: 10, responsavel: { nome: 'Ana' } }]);
  ok(Array.isArray(r), 'resumo precisa devolver um array de textos (faltou o return?)');
  eq(r, ['Pagar a conta de luz (feita, 10 min, Ana)'], 'o formato é "Título (status, N min, responsável)"');
});

test('status e minutos que faltam usam o padrão', () => {
  const r = resumoSemErro([{ id: 3, titulo: 'Ler o capítulo de arrays', status: 'pendente', responsavel: { nome: 'Bia' } }, { id: 5, titulo: 'Lavar a louça', minutos: 20, responsavel: { nome: 'Caio' } }]);
  eq(r, ['Ler o capítulo de arrays (pendente, 15 min, Bia)', 'Lavar a louça (pendente, 20 min, Caio)'], 'sem minutos, a tarefa conta 15; sem status, ela está "pendente"');
});

test('minutos: 0 continua 0', () => {
  const r = resumoSemErro([{ id: 2, titulo: 'Trocar a lâmpada', status: 'pendente', minutos: 0, responsavel: { nome: 'Ana' } }]);
  eq(r, ['Trocar a lâmpada (pendente, 0 min, Ana)'], 'a tarefa tem minutos: 0, e 0 é um valor de verdade: o padrão 15 só vale quando a chave minutos não existe');
});

test('sem responsável, ou com responsável null, aparece "sem responsável"', () => {
  const r = resumoSemErro([
    { id: 2, titulo: 'Trocar a lâmpada', status: 'pendente', minutos: 5, responsavel: null },
    { id: 4, titulo: 'Comprar pão', status: 'feita', minutos: 10 },
  ]);
  eq(r, ['Trocar a lâmpada (pendente, 5 min, sem responsável)', 'Comprar pão (feita, 10 min, sem responsável)'], 'com responsavel null ou sem a chave responsavel, a linha termina em "sem responsável"');
});

test('a lista inteira, na ordem, e a lista vazia', () => {
  const r = resumoSemErro([
    { id: 1, titulo: 'Pagar a conta de luz', status: 'feita', minutos: 10, responsavel: { nome: 'Ana' } },
    { id: 2, titulo: 'Trocar a lâmpada', minutos: 0, responsavel: null },
    { id: 3, titulo: 'Ler o capítulo de arrays', status: 'pendente' },
  ]);
  eq(r, [
    'Pagar a conta de luz (feita, 10 min, Ana)',
    'Trocar a lâmpada (pendente, 0 min, sem responsável)',
    'Ler o capítulo de arrays (pendente, 15 min, sem responsável)',
  ], 'uma linha por tarefa, na ordem da lista');
  eq(resumoSemErro([]), [], 'a lista vazia dá []');
});

test('não muda a lista nem as tarefas', () => {
  const lista = [
    { id: 2, titulo: 'Trocar a lâmpada', minutos: 0, responsavel: null },
    { id: 3, titulo: 'Ler o capítulo de arrays', status: 'pendente' },
  ];
  const antes = structuredClone(lista);
  resumoSemErro(lista);
  eq(lista, antes, 'alguma tarefa mudou depois da chamada: os padrões vão na desestruturação, não gravados nas tarefas');
});`,
          explain: c`O padrão na desestruturação cobre a chave que não existe; o ´?.´ com ´??´ cobre o ´null´, que o padrão deixa passar. Um ´responsavel = { nome: 'sem responsável' }´ no parâmetro parece resolver, mas com ´responsavel: null´ o padrão não entra, e ´null.nome´ lança ´TypeError´. E com ´minutos || 15´, a lâmpada, estimada em 0 minutos, apareceria com 15.` },
      ],
    },
  ],
  project: {
    id: 'js-01-p',
    title: 'Resumo das tarefas',
    brief: c`Dada uma lista de tarefas em JSON, escreva funções puras que filtram por status, agrupam por categoria, contam as atrasadas e devolvem uma lista nova com uma tarefa concluída, sem mutar a original. No fim, uma função junta tudo num resumo.

Faça no **Playground** da trilha, no menu lateral: ele roda o código no Node, como os botões dos exercícios, e mostra o que o ´console.log´ escreveu. Copie a lista da estrutura sugerida: ´JSON.parse´ transforma o texto JSON num array de objetos, que é como os dados chegam de uma API, assunto do módulo Promises, async/await e fetch (JavaScript 02). Quando terminar, cole o código na entrega desta página.`,
    starter: c`const json = ´[
  { "id": 1, "titulo": "Pagar a conta de luz", "status": "pendente", "categoria": "casa", "prazo": "2026-11-30", "minutos": 10 },
  { "id": 2, "titulo": "Revisar o PR do login", "status": "feita", "categoria": "trabalho", "prazo": "2026-11-28", "minutos": 30 },
  { "id": 3, "titulo": "Ler o capítulo de arrays", "status": "pendente", "categoria": "estudos", "prazo": "2026-12-10" },
  { "id": 4, "titulo": "Comprar pão", "status": "pendente", "categoria": "casa", "prazo": null, "minutos": 0 },
  { "id": 5, "titulo": "Enviar o relatório", "status": "pendente", "categoria": "trabalho", "prazo": "2026-12-01", "minutos": 45, "responsavel": { "nome": "Ana" } },
  { "id": 6, "titulo": "Marcar o dentista", "status": "feita", "categoria": "casa", "prazo": "2026-12-05", "minutos": 5 }
]´;
const tarefas = JSON.parse(json);
const copia = structuredClone(tarefas);

function filtrarPorStatus(tarefas, status) {}
function buscarPorId(tarefas, id) {}
function contarPorStatus(tarefas) {}
function agruparPorCategoria(tarefas) {}
function contarAtrasadas(tarefas, hoje) {}   // hoje no formato '2026-12-02'
function concluir(tarefas, id) {}
function montarResumo(tarefas, hoje) {}

console.log(montarResumo(tarefas, '2026-12-02'));
console.log(montarResumo(concluir(tarefas, 5), '2026-12-02'));
console.log('lista intacta:', JSON.stringify(tarefas) === JSON.stringify(copia));`,
    requirements: [
      'A lista vem de `JSON.parse`, e nenhuma função muda a lista nem as tarefas: a última linha mostra `lista intacta: true`',
      '`filtrarPorStatus(tarefas, status)` devolve as tarefas daquele status, e `buscarPorId(tarefas, id)` devolve a tarefa ou `undefined`',
      '`contarPorStatus` devolve `{ pendente, feita }` com as duas chaves sempre, e `agruparPorCategoria` devolve um array de tarefas por categoria, os dois com `reduce` ou `for...of`',
      '`contarAtrasadas(tarefas, hoje)` conta as pendentes com prazo antes de `hoje`, recebido como parâmetro para a função continuar pura; tarefa sem prazo não está atrasada. Datas no formato `2026-12-02` se comparam como texto: `\'2026-11-30\' < \'2026-12-02\'` dá `true`',
      '`concluir(tarefas, id)` devolve uma lista nova com a tarefa em `feita`, e as outras tarefas são os mesmos objetos (confira com `===`)',
      '`montarResumo(tarefas, hoje)` devolve um objeto com o total, a contagem por status, os títulos por categoria, as atrasadas e os minutos pendentes, com desestruturação e valor padrão onde um dado pode faltar: tarefa sem `minutos` conta 15, e `0` continua `0`',
    ],
    stretch: [
      'Ordene as pendentes por prazo com `toSorted`, que devolve um array novo, deixando as sem prazo no fim, e confira que a ordem da lista original não mudou',
      'Troque o seu `agruparPorCategoria` por `Object.groupBy` e compare as duas saídas',
      'Escreva `editar(tarefas, id, mudancas)`, que aplica um objeto de mudanças só na tarefa do `id` com `{ ...t, ...mudancas }`',
      'Depois do módulo Primeiros passos (Node.js 00), salve o código num arquivo `resumo.js` e rode no terminal com `node resumo.js`',
    ],
  },
});
