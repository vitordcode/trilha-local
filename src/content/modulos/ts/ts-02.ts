// Conferido em 2026-12-03: handbook do TypeScript (Everyday Types, More on Functions, Generics, Keyof Type Operator,
// Indexed Access Types, Typeof Type Operator, Utility Types, Object Types, Type Inference) e as notas da versão 5.5
// (predicados deduzidos no filter).
// Conferido no tsc 7.0.2 do projeto, com as opções do runner (strict, es2024, nodenext, verbatimModuleSyntax,
// erasableSyntaxOnly):
// - as mensagens citadas na teoria e nas explicações saem iguais (TS2345 do resumir('…', '8'), TS1016, TS2322 do
//   callback que devolve texto, TS1064, TS2571, TS2345 do par(1, 'dois'), TS2322 do semRepetir(['a']), TS2339 do 'id'
//   em T e do 'texto' em { id: number }, TS2345 do keyof, TS7053, TS2345 do Map.set, TS2741 do Required e do Record,
//   TS2353 do id em Partial<Omit<…>>, TS2344 do Pick, TS2345 do never, TS2749, TS2339 da Promise, TS2769);
// - inferência: primeiro(['aberta', 'feita']) dá string | undefined, primeiro([1, 'a']) dá string | number |
//   undefined, primeiro([]) dá undefined; com o mesmo T em dois parâmetros, o tsc fica com o tipo de um argumento que
//   cubra o outro, em qualquer posição (par(2, nota), com nota: number | undefined, dá number | undefined; um
//   Comentario e uma Base dão Base), e só quando nenhum cobre o outro fica com o primeiro e acusa o segundo
//   (par(1, 'dois')); new Map() sem tipos é Map<any, any>; Array.isArray de um unknown estreita para any[], que cabe
//   num Comentario[];
//   resposta.json() é Promise<unknown> com os tipos do Node (undici-types 7.24.6) e Promise<any> com a lib dom
//   (lib.dom.d.ts do 7.0.2); map(lerTarefa).filter((t) => t !== null) sai Tarefa[] (TS 5.5);
// - tipos utilitários: Partial mantém o readonly e aceita { id: 2 } e {}; Omit<…, 'senah'> compila e não tira nada;
//   Omit<Tarefa, 'id'>, um Pick com os outros três campos e o tipo escrito à mão são o mesmo tipo para o Equal (por
//   isso os desafios leem o código); um objeto montado antes, com id a mais, passa por Partial<Omit<…, 'id'>>;
//   Map.groupBy, laço com Map e reduce dão Map<T[K], T[]>; Object.groupBy recusa T[K] (não é PropertyKey);
//   o [] sem anotação (ou com satisfies) passa no Equal com Tarefa[], e quem acusa é o push (never), por isso o
//   desafio do quadro também lê o código; a implementação de uma sobrecarga que devolve a lista para um id compila.
// Conferido no Node 24.22: as assinaturas de sobrecarga somem com o type stripping e o código roda; Map aceita
// undefined e boolean como chave; as saídas dos exemplos e das saídas.
// O projeto foi conferido numa pasta de rascunho com o tsconfig do projeto anterior: os requisitos e os extras
// compilam sem erro no tsc e rodam no Node.
import { c, defineModule, FONTE_DO_ALUNO } from '../../helpers.ts';
import { tsdoc } from '../../refs.ts';

const R = {
  tipos: tsdoc('2/everyday-types.html', 'Everyday Types'),
  funcoes: tsdoc('2/functions.html', 'More on Functions'),
  generics: tsdoc('2/generics.html', 'Generics'),
  keyof: tsdoc('2/keyof-types.html', 'Keyof Type Operator'),
  indexado: tsdoc('2/indexed-access-types.html', 'Indexed Access Types'),
  typeofTipo: tsdoc('2/typeof-types.html', 'Typeof Type Operator'),
  utilitarios: tsdoc('utility-types.html', 'Utility Types'),
  objetos: tsdoc('2/objects.html', 'Object Types'),
  inferencia: tsdoc('type-inference.html', 'Type Inference'),
  ts55: tsdoc('release-notes/typescript-5-5.html', 'TypeScript 5.5 (predicados deduzidos)'),
};

// ─────────────────────────── Arquivos dos exercícios ───────────────────────────

// Os tipos do app, numa aba só deles (lição 3).
const TIPOS_TS = c`// tarefas.ts: os tipos do app
export type Status = 'aberta' | 'fazendo' | 'feita';

export interface Tarefa {
  readonly id: number;
  titulo: string;
  status: Status;
  prazo?: string;
}
`;

// Lição 3, o quadro: só a Tarefa, com os status escritos dentro dela, sem um tipo com nome (como numa biblioteca).
const TAREFA_TS = c`// tarefas.ts: o tipo da tarefa, como veio da biblioteca do app
export interface Tarefa {
  readonly id: number;
  titulo: string;
  status: 'aberta' | 'fazendo' | 'feita';
  prazo?: string;
}
`;

// Lição 1: os tipos e a lerTarefa do módulo Tipos, interfaces e narrowing.
const TAREFAS_TS = c`// tarefas.ts: os tipos do app e a lerTarefa do módulo Tipos, interfaces e narrowing
export type Status = 'aberta' | 'fazendo' | 'feita';

export interface Tarefa {
  readonly id: number;
  titulo: string;
  status: Status;
  prazo?: string;
}

function ehStatus(valor: unknown): valor is Status {
  return valor === 'aberta' || valor === 'fazendo' || valor === 'feita';
}

// Confere um dado de fora (um item da resposta): uma Tarefa nova, só com os campos dela, ou null.
export function lerTarefa(json: unknown): Tarefa | null {
  if (typeof json !== 'object' || json === null) return null;
  if (!('id' in json) || typeof json.id !== 'number') return null;
  if (!('titulo' in json) || typeof json.titulo !== 'string') return null;
  if (!('status' in json) || !ehStatus(json.status)) return null;
  const tarefa: Tarefa = { id: json.id, titulo: json.titulo, status: json.status };
  if ('prazo' in json) {
    if (typeof json.prazo !== 'string') return null;
    tarefa.prazo = json.prazo;
  }
  return tarefa;
}
`;

export default defineModule({
  id: 'ts-02', num: 2, tecnologia: 'ts',
  title: 'Funções, generics e tipos utilitários',
  summary: 'Tipar funções reutilizáveis e transformar tipos que você já tem em vez de reescrevê-los.',
  goals: [
    c`Tipar parâmetros opcionais e com valor padrão, callbacks e funções ´async´, e dar nome a um tipo de função com ´type´`,
    c`Escrever funções genéricas que devolvem o tipo do que entrou, com restrição (´T extends { id: number }´) e chaves tipadas (´keyof´ e ´T[K]´)`,
    c`Derivar tipos dos que já existem com ´Partial´, ´Required´, ´Pick´, ´Omit´ e ´Record´, sem copiar campos à mão, sabendo que nenhum deles muda o objeto quando o código roda`,
    c`Tirar o tipo do que uma função devolve com ´ReturnType´ e ´Awaited´, e escolher entre sobrecarga e union`,
  ],
  lessons: [
    // ─────────────────────────────── Lição 1 ───────────────────────────────
    {
      id: 'ts-02-l1', title: 'Tipar funções', minutes: 35,
      refs: [R.funcoes('Function Type Expressions'), R.funcoes('Optional Parameters'), R.tipos('Functions Which Return Promises'), R.inferencia('Contextual Typing')],
      theory: c`
No módulo Tipos, interfaces e narrowing, você anotou o tipo de cada parâmetro e do retorno. Esta lição completa o que falta para tipar as funções de um app de verdade: parâmetros que podem faltar, funções que recebem outras funções (os callbacks) e funções ´async´.

Os exemplos usam os comentários das tarefas:

´´´ts
interface Comentario {
  readonly id: number;
  autor: string;
  texto: string;
}
´´´

### Parâmetro opcional e valor padrão

´´´ts
function resumir(texto: string, limite = 40): string {
  return texto.length <= limite ? texto : texto.slice(0, limite - 1) + '…';
}

resumir('Comprei o pão');        // o limite fica 40
resumir('Comprei o pão', 8);     // 'Comprei…'
resumir('Comprei o pão', '8');
// Argument of type 'string' is not assignable to parameter of type 'number'.
´´´

Com um valor padrão, o parâmetro dispensa a anotação: o tipo sai do valor (aqui, ´number´), e quem chama pode deixá-lo de fora. Passar ´undefined´ também usa o padrão.

Sem valor padrão, o ´?´ depois do nome deixa o parâmetro faltar. Dentro da função, ele é ´string | undefined´, e o ´tsc´ obriga a conferir antes de usar, como num campo opcional:

´´´ts
function assinatura(autor: string, cargo?: string): string {
  if (cargo === undefined) return autor;
  return ´§{autor} (§{cargo})´;
}
´´´

Os parâmetros que podem faltar vêm depois dos obrigatórios: ´function assinatura(cargo?: string, autor: string)´ é erro, com ´A required parameter cannot follow an optional parameter.´

### Callbacks: o tipo de uma função

Uma função que recebe outra descreve o que espera receber com um **tipo de função**: os parâmetros entre parênteses, uma seta e o tipo do retorno.

´´´ts
function contarSe(lista: Comentario[], teste: (c: Comentario) => boolean): number {
  let total = 0;
  for (const c of lista) if (teste(c)) total++;
  return total;
}

contarSe(comentarios, (c) => c.autor === 'Ana');   // o c já é um Comentario
´´´

- Num tipo, a seta aponta o tipo do retorno, e não um corpo: ´(c: Comentario) => boolean´ é "uma função que recebe um ´Comentario´ e devolve ´boolean´". O ´c´ é só um rótulo; quem passa a função escolhe o nome que quiser.
- A arrow passada não precisa de anotação: o ´tsc´ tira o tipo do ´c´ do parâmetro ´teste´. Isso se chama contextual typing (tipagem pelo contexto), e é por isso que, num ´comentarios.filter((c) => …)´, o ´c´ já é um ´Comentario´.
- O ´tsc´ confere o callback contra o tipo. ´contarSe(comentarios, (c) => c.texto)´ devolve um texto onde se espera ´boolean´: ´Type 'string' is not assignable to type 'boolean'.´
- Um callback pode ignorar parâmetros: ´contarSe(comentarios, () => true)´ compila. Como no JavaScript, a função recebe o argumento e não usa.

Um callback que não precisa devolver nada, como o do ´forEach´, tem retorno ´void´: ´(c: Comentario) => void´.

### Um nome para o tipo de função

Um tipo de função que aparece em vários lugares ganha um nome com ´type´:

´´´ts
type TesteDeComentario = (c: Comentario) => boolean;

const longo: TesteDeComentario = (c) => c.texto.length > 80;

function contarSe(lista: Comentario[], teste: TesteDeComentario): number { … }

contarSe(comentarios, longo);
´´´

Anotada com o tipo, a ´const longo´ também dispensa a anotação do ´c´.

### Funções ´async´: ´Promise<T>´

Uma função ´async´ sempre devolve uma Promise. O retorno anotado é ´Promise<T>´, com o tipo do que o ´return´ devolve no lugar do ´T´:

´´´ts
async function contarComentarios(tarefaId: number): Promise<number> {
  const resposta = await fetch(´/tarefas/§{tarefaId}/comentarios´);
  const dados: unknown = await resposta.json();
  return Array.isArray(dados) ? dados.length : 0;
}

const total = await contarComentarios(7);   // number: o await tira o valor da Promise
´´´

Anotar só o ´number´ é erro: ´The return type of an async function or method must be the global Promise<T> type. Did you mean to write 'Promise<number>'?´ Dentro da função, o ´return´ devolve o ´number´, e o ´async´ o embrulha numa Promise.

Para quem chama, o que conta é o tipo. Uma função sem ´async´ que devolve ´fetch(…).then(…)´, anotada com ´Promise<number>´, se usa do mesmo jeito, com ´await´.

### Uma lista que chega de fora

No ´@types/node´, os tipos do Node que a trilha usa, o ´resposta.json()´ devolve ´Promise<unknown>´: o ´tsc´ não sabe o que a API mandou. Num projeto com os tipos do navegador (a lib ´dom´ no ´tsconfig´, como nos projetos React), ele devolve ´Promise<any>´, e com ´any´ o ´tsc´ deixa usar o dado sem conferir nada: mais um motivo para anotar ´const dados: unknown´ logo na leitura, nos dois casos. O ´Array.isArray´ confere que é uma lista, mas estreita o ´unknown´ para ´any[]´, e os itens voltam a ser ´any´:

´´´ts
const dados: unknown = await resposta.json();
if (Array.isArray(dados)) {
  const lista: Comentario[] = dados;   // compila: um any[] cabe em qualquer lista
}
´´´

Compila e não confere nada: é o mesmo buraco do ´JSON.parse´. Um ´dados as Comentario[]´ também compila sem conferir, porque o ´as´ só manda o ´tsc´ acreditar. Depois do ´Array.isArray´, confira cada item, como a ´lerTarefa´ do módulo Tipos, interfaces e narrowing faz com um objeto, e deixe de fora o que não passar.
`,
      exercises: [
        { id: 'ts-02-l1-x1', type: 'exemplo', nivel: 1, lang: 'ts',
          refs: [R.funcoes('Optional Parameters'), R.funcoes('Function Type Expressions'), R.tipos('Functions Which Return Promises')],
          prompt: c`Os comentários de uma tarefa: um parâmetro com valor padrão, um callback com tipo nomeado e uma função ´async´ com parâmetro opcional. Clique em **Executar no Node** para conferir.`,
          code: c`interface Comentario {
  readonly id: number;
  autor: string;
  texto: string;
}

type TesteDeComentario = (c: Comentario) => boolean;

const comentarios: Comentario[] = [
  { id: 1, autor: 'Ana', texto: 'Comprei o pão e o leite' },
  { id: 2, autor: 'Bruno', texto: 'Ok' },
  { id: 3, autor: 'Ana', texto: 'Levo o lixo amanhã cedo' },
];

// limite tem valor padrão: quem chama pode deixá-lo de fora
function resumir(texto: string, limite = 14): string {
  return texto.length <= limite ? texto : texto.slice(0, limite - 1) + '…';
}

// teste é um callback com tipo: a arrow passada não precisa anotar o c
function contarSe(lista: Comentario[], teste: TesteDeComentario): number {
  let total = 0;
  for (const c of lista) if (teste(c)) total++;
  return total;
}

const daAna: TesteDeComentario = (c) => c.autor === 'Ana';

// async: o retorno é Promise<string[]>, e o return devolve o string[]
async function carregarResumos(lista: Comentario[], limite?: number): Promise<string[]> {
  await new Promise((resolver) => setTimeout(resolver, 10));   // finge a espera da API
  return lista.map((c) => resumir(c.texto, limite));
}

console.log(resumir('Comprei o pão e o leite'), '|', resumir('Ok'));
console.log(contarSe(comentarios, daAna), contarSe(comentarios, (c) => c.texto.length > 5));
console.log(await carregarResumos(comentarios));
console.log(await carregarResumos(comentarios, 5));`,
          output: `Comprei o pão… | Ok
2 2
[ 'Comprei o pão…', 'Ok', 'Levo o lixo a…' ]
[ 'Comp…', 'Ok', 'Levo…' ]`,
          explain: c`O ´limite´ de ´resumir´ é ´number´ por causa do valor padrão, e fica 14 quando falta. Em ´carregarResumos´, o ´limite?´ é ´number | undefined´, e ele vai assim mesmo para ´resumir´: passar ´undefined´ usa o padrão, por isso a primeira lista corta em 14. Nas duas chamadas de ´contarSe´, o ´c´ não tem anotação: o tipo vem do ´TesteDeComentario´. E o ´await´ tira o ´string[]´ da ´Promise<string[]>´.` },

        { id: 'ts-02-l1-q1', type: 'quiz', nivel: 1, lang: 'ts',
          refs: [R.tipos('Functions Which Return Promises'), R.tipos('Return Type Annotations')],
          q: 'Sem anotação, que tipo o TypeScript deduz para o retorno de `contarComentarios`?',
          code: c`async function contarComentarios(tarefaId: number) {
  const resposta = await fetch(´/tarefas/§{tarefaId}/comentarios´);
  const dados: unknown = await resposta.json();
  return Array.isArray(dados) ? dados.length : 0;
}`,
          options: [
            '`number`: o `return` devolve o tamanho da lista ou zero, os dois números',
            '`Promise<number>`: uma função `async` devolve uma Promise do que o `return` devolve',
            '`Promise<unknown>`: o `dados` é `unknown`, e o tipo dele vai para o retorno',
            '`Promise<any>`: depois do `Array.isArray`, os dados são `any[]`, e o `any` vai para o retorno',
          ],
          answer: 1,
          explain: c`Toda função ´async´ devolve uma Promise, e o tipo de dentro é o do ´return´: os dois lados do ´?:´ são números (´dados.length´ é ´number´, mesmo com ´dados´ sendo ´any[]´), então o retorno é ´Promise<number>´. O ´unknown´ de ´dados´ não chega ao retorno, porque a função devolve o tamanho, e não os dados. Para anotar, escreva ´: Promise<number>´; um ´: number´ é erro: ´The return type of an async function or method must be the global Promise<T> type. Did you mean to write 'Promise<number>'?´` },

        { id: 'ts-02-l1-g1', type: 'lacuna', nivel: 2, lang: 'ts',
          refs: [R.funcoes('Function Type Expressions'), R.funcoes('Optional Parameters'), R.tipos('Functions Which Return Promises')],
          prompt: 'Complete o tipo do callback, os parâmetros que podem faltar e a função que carrega os usuários.',
          contexto: c`´TesteDeUsuario´ é o tipo de uma função que recebe um ´Usuario´ e devolve ´boolean´. Em ´saudar´, a ´saudacao´ tem o valor padrão ´'Olá'´ e o ´apelido´ pode faltar. ´contar´ recebe um ´TesteDeUsuario´, e ´carregarUsuarios´ é ´async´, com o retorno anotado. A saída é a dos comentários no fim do código, e o código preenchido compila no ´tsc´.`,
          dicas: [
            'As lacunas seguem a teoria: a seta do tipo de função, o valor padrão, a marca de parâmetro opcional, o tipo do callback, a palavra que torna a função assíncrona e o retorno dela.',
            'Num tipo de função, a seta separa os parâmetros do retorno. O valor padrão vem depois do nome, com `=`; o opcional é um `?` colado no nome, antes dos dois-pontos.',
            'O parâmetro `teste` pode usar o nome que o código já deu ao tipo. Uma função `async` que devolve uma lista de usuários tem o retorno `Promise<` + o tipo da lista + `>`.',
          ],
          code: c`interface Usuario {
  readonly id: number;
  nome: string;
  ativo: boolean;
}

type TesteDeUsuario = (u: Usuario) {{0}} boolean;

function saudar(nome: string, saudacao {{1}}, apelido{{2}} string): string {
  return ´§{saudacao}, §{apelido ?? nome}!´;
}

function contar(lista: Usuario[], teste: {{3}}): number {
  return lista.filter(teste).length;
}

{{4}} function carregarUsuarios(): {{5}} {
  return [
    { id: 1, nome: 'Ana', ativo: true },
    { id: 2, nome: 'Bruno', ativo: false },
  ];
}

const usuarios = await carregarUsuarios();
console.log(saudar('Ana'), saudar('Bruno', 'Oi', 'Bru'));   // → Olá, Ana! Oi, Bru!
console.log(contar(usuarios, (u) => u.ativo));              // → 1`,
          answers: [['=>'], ["= 'Olá'"], ['?:'], ['TesteDeUsuario', '(u: Usuario) => boolean', '(usuario: Usuario) => boolean'], ['async'], ['Promise<Usuario[]>', 'Promise<Array<Usuario>>']],
          explain: c`A seta, num tipo, aponta o retorno: ´(u: Usuario) => boolean´. O ´= 'Olá'´ dá o padrão e o tipo ´string´ à ´saudacao´; o ´?´ deixa o ´apelido´ faltar, e dentro da função ele é ´string | undefined´, por isso o ´??´. O ´teste´ usa o nome do tipo, e a arrow ´(u) => u.ativo´ ganha o tipo do ´u´ por ele. Com ´async´, o retorno é ´Promise<Usuario[]>´, e o ´return´ devolve a lista: o ´async´ embrulha.` },

        { id: 'ts-02-l1-s1', type: 'saida', nivel: 2, lang: 'ts',
          refs: [R.tipos('any'), R.funcoes('unknown')],
          prompt: 'Uma função que lê os comentários de um texto JSON. O código compila sem erro. O que aparece na saída, linha por linha?',
          dicas: ['Depois do `Array.isArray`, o `dados` é `any[]`, que cabe num `Comentario[]` sem conferir nenhum item. Quando roda, vale o que está no texto.'],
          code: c`interface Comentario {
  readonly id: number;
  autor: string;
  texto: string;
}

function lerComentarios(texto: string): Comentario[] {
  const dados: unknown = JSON.parse(texto);
  if (!Array.isArray(dados)) return [];
  return dados;   // compila: depois do Array.isArray, dados é any[]
}

const tipoDoAutor = (c: Comentario): string => typeof c.autor;

const lista = lerComentarios('[{"id": 1, "autor": "Ana", "texto": "Feito"}, {"id": 2, "autor": 42}, "oi"]');
console.log(lista.length);
console.log(lista.map(tipoDoAutor));
console.log(lista.filter((c) => c.texto !== undefined).length);
console.log(lerComentarios('{"id": 1, "autor": "Ana", "texto": "Feito"}'));`,
          answer: `3
[ 'string', 'number', 'undefined' ]
1
[]`,
          hint: c`O texto tem três itens, e só o primeiro é um comentário de verdade. A última linha não recebe uma lista.`,
          explain: c`Para o ´tsc´, ´lista´ é um ´Comentario[]´, e ´c.autor´ é sempre ´string´; quando roda, a lista tem o que veio no texto: um comentário, um objeto com ´autor´ número e sem ´texto´, e o texto ´"oi"´, em que ´autor´ e ´texto´ são ´undefined´. Por isso o ´typeof´ dá três respostas diferentes, e só um item tem ´texto´. O último JSON é um objeto, e não uma lista: o ´Array.isArray´ manda para o ´return []´. O ´Array.isArray´ confere a lista, e não os itens: confira cada um antes de devolver.` },

        { id: 'ts-02-l1-d1', type: 'desafio', nivel: 3, lang: 'ts',
          refs: [R.funcoes('Function Type Expressions'), R.tipos('Functions Which Return Promises'), R.inferencia('Contextual Typing'), R.ts55('Inferred Type Predicates')],
          prompt: c`A tela de tarefas busca a lista na API e filtra na tela. Tipe e escreva:

- ´Criterio´: o tipo de uma função que recebe uma ´Tarefa´ e devolve ´true´ ou ´false´ (´boolean´);
- ´filtrar(lista, criterio)´: recebe uma lista de tarefas e um ´Criterio´, e devolve uma lista **nova** com as tarefas para as quais o ´criterio´ devolve ´true´, na mesma ordem. A lista recebida não muda;
- ´buscarTodas()´: busca ´GET /tarefas´ e devolve uma ´Promise<Tarefa[]>´.

Ninguém garante o formato do que a API manda: com os tipos do Node, ´resposta.json()´ chega como ´unknown´. Cada item passa pela ´lerTarefa´ da aba ´tarefas.ts´, e os que ela recusa (´null´) ficam de fora; a lista devolvida tem as tarefas que a ´lerTarefa´ montou. Se a API responder com um status de erro, rejeite com ´Error('o servidor respondeu <status>')´; se o corpo não for uma lista, com ´Error('a resposta não é uma lista')´.

Importe da aba ´tarefas.ts´: a ´Tarefa´ com ´import type´, e a ´lerTarefa´ com ´import´.`,
          contexto: c`| Chamada | O que se espera |
|---|---|
| ´filtrar(tarefas, (t) => t.status === 'aberta')´ | as tarefas abertas, as próprias da lista, numa lista nova |
| ´buscarTodas()´, com a API mandando três tarefas | as três, montadas pela ´lerTarefa´ |
| ´buscarTodas()´, com itens que não são tarefa | só as tarefas válidas, na ordem |
| ´buscarTodas()´, com a API respondendo 500 | rejeita: ´Error('o servidor respondeu 500')´ |
| ´buscarTodas()´, com o corpo ´{ tarefas: [...] }´ | rejeita: ´Error('a resposta não é uma lista')´ |

Os testes de tipo conferem o ´Criterio´, a assinatura de ´filtrar´ (inclusive que o ´t´ de um callback passado a ela já é uma ´Tarefa´, sem anotar) e que ´buscarTodas´ devolve ´Promise<Tarefa[]>´. Os testes de execução trocam o ´fetch´ por uma API simulada e conferem a lista, os erros e o pedido: um ´GET´ só, para ´/tarefas´.`,
          dicas: [
            'Comece pelos tipos. `Criterio` é um tipo de função: o parâmetro entre parênteses, a seta e o retorno. Em `filtrar`, a lista é `Tarefa[]`, o critério é um `Criterio`, e o retorno, `Tarefa[]`; em `buscarTodas`, o retorno é `Promise<Tarefa[]>`.',
            'O `filter` dos arrays recebe um callback e devolve uma lista nova: o `criterio` serve direto para ele. Em `buscarTodas`, confira o `resposta.ok` antes de ler o corpo, porque o `fetch` não rejeita num status de erro; e não esqueça o `await` do `resposta.json()`.',
            'Depois do `Array.isArray`, os itens são `any`: passe cada um pela `lerTarefa` e guarde numa lista anotada (`const tarefas: Tarefa[] = []`) só o que não voltar `null`. Um `map` com a `lerTarefa` seguido de um `filter` que tira os `null` também serve.',
          ],
          files: { 'tarefas.ts': TAREFAS_TS },
          starter: c`import type { Tarefa } from './tarefas.ts';
import { lerTarefa } from './tarefas.ts';

// Declare aqui o tipo Criterio.

function filtrar(lista, criterio) {
  // as tarefas para as quais o criterio devolve true, numa lista nova
}

async function buscarTodas() {
  // GET /tarefas: só os itens que a lerTarefa aceita
}`,
          solution: c`import type { Tarefa } from './tarefas.ts';
import { lerTarefa } from './tarefas.ts';

type Criterio = (t: Tarefa) => boolean;

function filtrar(lista: Tarefa[], criterio: Criterio): Tarefa[] {
  return lista.filter(criterio);
}

async function buscarTodas(): Promise<Tarefa[]> {
  const resposta = await fetch('/tarefas');
  if (!resposta.ok) throw new Error(´o servidor respondeu §{resposta.status}´);
  const dados: unknown = await resposta.json();
  if (!Array.isArray(dados)) throw new Error('a resposta não é uma lista');
  const tarefas: Tarefa[] = [];
  for (const item of dados) {
    const tarefa = lerTarefa(item);
    if (tarefa !== null) tarefas.push(tarefa);
  }
  return tarefas;
}`,
          tests: c`import type { Tarefa as $Tarefa } from './tarefas.ts';

// Criterio é o tipo de uma função que recebe uma Tarefa e devolve boolean: (t: Tarefa) => boolean
type _tipoDoCriterio = Expect<Equal<Criterio, (t: $Tarefa) => boolean>>;

// o segundo parâmetro de filtrar é um Criterio
type _criterioDeFiltrar = Expect<Equal<Parameters<typeof filtrar>[1], Criterio>>;

// filtrar devolve uma lista de tarefas (Tarefa[])
type _retornoDeFiltrar = Expect<Equal<ReturnType<typeof filtrar>, $Tarefa[]>>;

// buscarTodas não recebe nada
type _parametrosDeBuscarTodas = Expect<Equal<Parameters<typeof buscarTodas>, []>>;

// buscarTodas devolve Promise<Tarefa[]> (com os itens sem conferir, sai Promise<any[]>)
type _retornoDeBuscarTodas = Expect<Equal<ReturnType<typeof buscarTodas>, Promise<$Tarefa[]>>>;

// Esta função só passa pelo tsc: ela nunca roda.

const $soOTscConfere = (lista: $Tarefa[]) => {
  // o t de um callback passado a filtrar já é uma Tarefa, sem anotar: o tipo vem do Criterio
  filtrar(lista, (t) => { type _tDoCallback = Expect<Equal<typeof t, $Tarefa>>; return t.status === 'feita'; });
  // filtrar recebe uma lista de tarefas: uma lista de números precisa dar erro
  // @ts-expect-error
  filtrar([1, 2], () => true);
  // o criterio devolve boolean: um callback que devolve o título, um texto, precisa dar erro
  // @ts-expect-error
  filtrar(lista, (t) => t.titulo);
};

const $mostrar = (v: unknown): string => (v instanceof Promise ? 'uma Promise' : v === undefined ? 'undefined' : JSON.stringify(v) ?? String(v));
const $mensagem = (e: unknown): string => String((e as { message?: unknown } | null)?.message ?? e);
type $Rotas = Parameters<typeof simularFetch>[0];

// Uma Promise rejeitada sem ninguém esperar por ela derrubaria o processo antes de mostrar os resultados:
// aqui ela só aparece no console, e os testes explicam o engano.
process.on('unhandledRejection', (e) => console.warn('Promise rejeitada sem await: ' + $mensagem(e)));

const $TAREFAS: $Tarefa[] = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'aberta', prazo: '2026-12-10' },
  { id: 2, titulo: 'Revisar o PR do login', status: 'feita' },
  { id: 3, titulo: 'Comprar pão', status: 'fazendo' },
  { id: 4, titulo: 'Ligar para o banco', status: 'aberta' },
];

// Chama filtrar com uma cópia nova das tarefas, explica um erro que escapar dela e confere que a lista recebida
// não mudou. Devolve a lista recebida e o resultado.
const $filtrar = (criterio: (t: $Tarefa) => boolean, qual: string): { lista: $Tarefa[]; r: unknown[] } => {
  ok(typeof filtrar === 'function', 'declare a função filtrar(lista, criterio)');
  const lista = structuredClone($TAREFAS);
  const chamada = 'filtrar(tarefas, ' + qual + ')';
  let r: unknown;
  try {
    r = filtrar(lista, criterio);
  } catch (e) {
    let porque = '';
    if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe';
    else if (e instanceof TypeError) porque = ': o código usou um valor que não é o esperado. O criterio é uma função: chame-o com a tarefa, ou passe-o direto para o filter';
    throw new Error(chamada + ' lançou um erro (' + $mensagem(e) + ')' + porque);
  }
  eq(lista, $TAREFAS, chamada + ' mudou a lista recebida: devolva uma lista nova, sem tirar nem pôr itens na que chegou');
  if (!Array.isArray(r)) throw new Error(chamada + ' precisa devolver uma lista, e devolveu ' + $mostrar(r) + (r === undefined ? ' (faltou o return?)' : ''));
  return { lista, r };
};

test('filtrar fica com as tarefas que passam no criterio, na ordem', () => {
  const { lista, r } = $filtrar((t) => t.status === 'aberta', "(t) => t.status === 'aberta'");
  eq(r, [lista[0], lista[3]], "filtrar(tarefas, (t) => t.status === 'aberta')");
  ok(r[0] === lista[0] && r[1] === lista[3], 'filtrar devolveu cópias das tarefas: a lista nova tem as próprias tarefas da lista recebida');
  const comPrazo = $filtrar((t) => t.prazo !== undefined, '(t) => t.prazo !== undefined');
  eq(comPrazo.r, [comPrazo.lista[0]], 'filtrar(tarefas, (t) => t.prazo !== undefined)');
  eq($filtrar(() => false, '() => false').r, [], 'filtrar(tarefas, () => false): nenhuma tarefa passa');
});

test('filtrar devolve uma lista nova', () => {
  const { lista, r } = $filtrar(() => true, '() => true');
  ok(r !== lista, 'filtrar devolveu a própria lista recebida: devolva uma lista nova (o filter já monta uma)');
  eq(r, lista, 'filtrar(tarefas, () => true): todas as tarefas passam');
});

// Põe a API de teste no lugar do fetch e devolve o fetch simulado (os pedidos ficam em f.chamadas).
const $instalar = (rotas: $Rotas) => {
  ok(simularFetch === (globalThis as { simularFetch?: unknown }).simularFetch, 'o seu código declara uma simularFetch, que esconde a que os testes usam: apague essa declaração. Nos desafios, os testes simulam a API por você');
  const f = simularFetch(rotas);
  globalThis.fetch = f;
  return f;
};

// Roda buscarTodas() e devolve { valor } ou { erro }.
const $buscar = async (): Promise<{ valor?: unknown; erro?: unknown }> => {
  ok(typeof buscarTodas === 'function', 'declare a função buscarTodas()');
  try {
    return { valor: await buscarTodas() };
  } catch (erro) {
    return { erro };
  }
};

// Confere o pedido feito à API: um GET só, para /tarefas.
const $conferirPedido = (f: { chamadas: { url: string; method: string }[] }) => {
  eq(f.chamadas.length, 1, 'buscarTodas() precisa fazer um pedido só à API, e fez ' + f.chamadas.length);
  eq(f.chamadas[0].method, 'GET', 'o pedido de buscarTodas() é um GET');
  eq(new URL(f.chamadas[0].url).pathname, '/tarefas', 'o caminho do pedido de buscarTodas()');
};

// A tarefa sem os campos undefined: { …, prazo: undefined } conta como sem prazo.
const $semUndefined = (v: unknown): unknown =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined)) : v;

// Um item que chegou da API sem passar pela lerTarefa: nem null nem uma tarefa.
const $naoETarefa = (x: unknown): boolean => {
  if (x === null) return false;
  if (typeof x !== 'object') return true;
  const t = x as { id?: unknown; titulo?: unknown; status?: unknown };
  return typeof t.id !== 'number' || typeof t.titulo !== 'string' || !['aberta', 'fazendo', 'feita'].includes(String(t.status));
};

// Confere a lista com que buscarTodas resolveu, com uma explicação para cada jeito comum de errar.
// quando: o que a API fez neste teste.
const $conferirLista = (r: { valor?: unknown; erro?: unknown }, quando: string, esperadas: object[]) => {
  if ('erro' in r) {
    const e = r.erro;
    const msg = $mensagem(e);
    if (e instanceof ReferenceError) throw new Error(quando + 'buscarTodas lançou um ReferenceError (' + msg + "): o código usa um nome que não existe. A lerTarefa vem da aba tarefas.ts: import { lerTarefa } from './tarefas.ts'");
    if (msg === 'a resposta não é uma lista') throw new Error(quando + "buscarTodas rejeitou com 'a resposta não é uma lista', e a API mandou uma lista: faltou o await no resposta.json()? Sem ele, o Array.isArray recebe a Promise");
    throw new Error(quando + 'buscarTodas rejeitou com ' + String((e as { name?: unknown } | null)?.name ?? 'um erro') + ' (' + msg + '): com a API respondendo 200 e uma lista, ela resolve com as tarefas');
  }
  const v = r.valor;
  if (!Array.isArray(v)) throw new Error(quando + 'buscarTodas precisa resolver com uma lista de tarefas, e resolveu com ' + $mostrar(v) + (v === undefined ? ' (faltou o return?)' : ''));
  if (v.some($naoETarefa)) throw new Error(quando + 'a lista trouxe itens que não são tarefa (' + $mostrar(v) + '): o tsc não confere o que chega da API, nem depois do Array.isArray (os itens viram any), nem com um as Tarefa[]. Passe cada item pela lerTarefa e deixe de fora os que ela recusa');
  if (v.some((x) => x === null)) throw new Error(quando + 'a lista trouxe null (' + $mostrar(v) + '): a lerTarefa devolve null para o item que não é tarefa, e esse item fica de fora da lista');
  if (v.some((x) => x !== null && typeof x === 'object' && 'dono' in x)) throw new Error(quando + 'uma tarefa trouxe o campo dono, que a API mandou e não é da Tarefa: devolva as tarefas que a lerTarefa montou, e não os itens da resposta');
  if (v.length > esperadas.length) throw new Error(quando + 'a lista trouxe ' + v.length + ' itens, e só ' + esperadas.length + ' são tarefas (' + $mostrar(v) + '): o tsc não confere o que chega da API, nem depois do Array.isArray (os itens viram any), nem com um as Tarefa[]. Passe cada item pela lerTarefa e deixe de fora os que ela recusa');
  eq(v.map($semUndefined), esperadas, quando + 'as tarefas com que buscarTodas() resolveu');
};

// Confere a rejeição de buscarTodas num caso de falha. quando: o que a API fez; esperada: a mensagem do Error.
const $conferirRejeicao = (r: { valor?: unknown; erro?: unknown }, quando: string, esperada: string) => {
  if (!('erro' in r)) {
    if (esperada.startsWith('o servidor')) throw new Error(quando + 'buscarTodas resolveu com ' + $mostrar(r.valor) + ": o fetch não rejeita num status de erro, ele resolve com resposta.ok false. Confira o resposta.ok e lance um Error com a mensagem '" + esperada + "'");
    throw new Error(quando + 'buscarTodas resolveu com ' + $mostrar(r.valor) + ": o corpo não é uma lista, e ela precisa rejeitar com Error('" + esperada + "')");
  }
  const msg = $mensagem(r.erro);
  if (esperada.startsWith('o servidor') && msg === 'a resposta não é uma lista') throw new Error(quando + "buscarTodas rejeitou com 'a resposta não é uma lista': o corpo da resposta de erro foi conferido como se fosse a lista. Confira o resposta.ok antes de ler o corpo");
  if (r.erro instanceof TypeError) {
    if (esperada.startsWith('o servidor')) throw new Error(quando + 'buscarTodas lançou um TypeError (' + msg + '): o corpo da resposta de erro foi usado como se fosse a lista. Confira o resposta.ok antes de ler o corpo');
    throw new Error(quando + "buscarTodas lançou um TypeError (" + msg + "): o código usou o corpo como lista sem conferir. Confira com Array.isArray e, quando não for lista, rejeite com Error('a resposta não é uma lista')");
  }
  ok(r.erro instanceof Error, quando + 'buscarTodas rejeitou com ' + $mostrar(r.erro) + ', e não com um Error: use throw new Error(…)');
  eq(msg, esperada, quando + 'a mensagem do erro de buscarTodas()');
};

const $A = { id: 1, titulo: 'Pagar a conta de luz', status: 'aberta', prazo: '2026-12-10' };
const $B = { id: 2, titulo: 'Revisar o PR do login', status: 'feita' };
const $C = { id: 3, titulo: 'Comprar pão', status: 'fazendo' };

test('200 com tarefas: buscarTodas resolve com as tarefas montadas pela lerTarefa', async () => {
  const f = $instalar({ 'GET /tarefas': { json: [$A, { ...$B, dono: 'Ana' }, $C] } });
  $conferirLista(await $buscar(), 'com a API respondendo 200 e três tarefas, ', [$A, $B, $C]);
  $conferirPedido(f);
});

test('os itens que não são tarefa ficam de fora', async () => {
  const lista = [$A, { ...$B, id: '2' }, { id: 5, status: 'aberta' }, null, 'Comprar pão', { ...$C, status: 'arquivada' }, $C];
  const f = $instalar({ 'GET /tarefas': { json: lista } });
  $conferirLista(await $buscar(), 'com a API respondendo 200 e uma lista com itens que não são tarefa, ', [$A, $C]);
  $conferirPedido(f);
  $instalar({ 'GET /tarefas': { json: [] } });
  $conferirLista(await $buscar(), 'com a API respondendo 200 e uma lista vazia, ', []);
});

test('um status de erro rejeita com o servidor respondeu', async () => {
  for (const status of [500, 404]) {
    const f = $instalar({ 'GET /tarefas': { status, json: { erro: 'fora do ar' } } });
    $conferirRejeicao(await $buscar(), 'com a API respondendo ' + status + ', ', 'o servidor respondeu ' + status);
    $conferirPedido(f);
  }
});

test('um corpo que não é lista rejeita com a resposta não é uma lista', async () => {
  const f = $instalar({ 'GET /tarefas': { json: { tarefas: [$A] } } });
  $conferirRejeicao(await $buscar(), 'com a API respondendo 200 e o objeto { tarefas: [...] }, ', 'a resposta não é uma lista');
  $conferirPedido(f);
  $instalar({ 'GET /tarefas': { json: null } });
  $conferirRejeicao(await $buscar(), 'com a API respondendo 200 e o JSON null, ', 'a resposta não é uma lista');
});`,
          explain: c`O ´Criterio´ dá nome ao tipo de função, e é ele que deixa o ´t´ de ´(t) => t.status === 'aberta'´ sem anotação. Em ´buscarTodas´, o ´Array.isArray´ só confere que veio uma lista; quem confere cada item é a ´lerTarefa´, e a lista anotada como ´Tarefa[]´ só aceita o que ela devolveu. ´return dados.map(lerTarefa).filter((t) => t !== null)´ também passa: desde o TypeScript 5.5, o ´tsc´ deduz que esse ´filter´ tira os ´null´, e a lista sai ´Tarefa[]´. Uma versão sem ´async´, que devolve ´fetch('/tarefas').then(…)´ com o retorno ´Promise<Tarefa[]>´, também passa: o tipo é o mesmo. O que não passa é devolver os ´dados´ direto, ou com ´as Tarefa[]´: compila, e os itens errados chegam na tela.` },
      ],
    },

    // ─────────────────────────────── Lição 2 ───────────────────────────────
    {
      id: 'ts-02-l2', title: 'Generics no dia a dia', minutes: 40,
      refs: [R.generics('Hello World of Generics'), R.funcoes('Inference'), R.generics('Generic Constraints'), R.keyof()],
      theory: c`
Uma função que pega o primeiro item de uma lista serve para qualquer lista. Mas que tipo dar a ela?

´´´ts
function primeiro(lista: unknown[]): unknown {
  return lista[0];
}

primeiro(comentarios).autor;
// Object is of type 'unknown'.
´´´

Com ´unknown´, o tipo do item se perde na saída, e quem chama teria que conferir de novo o que já sabia. Com ´any´, o ´tsc´ para de conferir. O que falta é dizer "o retorno tem o tipo dos itens da lista que entrou", seja ela qual for.

### Uma função genérica

´´´ts
function primeiro<T>(lista: T[]): T | undefined {
  return lista[0];
}
´´´

O ´<T>´ declara um **parâmetro de tipo**: um nome para "o tipo que vier". A assinatura usa o ´T´ duas vezes, e é isso que liga a entrada à saída: entra uma lista de ´T´, sai um ´T´ (ou ´undefined´, numa lista vazia). ´T´ é só o costume; ´<Item>´ funciona igual.

Você já usou tipos genéricos: ´Array<string>´, ´Promise<number>´, ´Map<number, string>´ e o ´Resultado<T>´ do módulo Tipos, interfaces e narrowing são tipos com um espaço para outro tipo.

### O ´T´ sai da chamada

Quase sempre, ninguém escreve o ´T´: o TypeScript o deduz dos argumentos.

´´´ts
primeiro([3, 1, 2]);           // number | undefined
primeiro(comentarios);         // Comentario | undefined
primeiro(['aberta', 'feita']);  // string | undefined
primeiro([1, 'a']);            // string | number | undefined
´´´

- Num array escrito na chamada, os textos viram ´string´, como em ´const lista = ['aberta', 'feita']´: o ´T´ é ´string´, e não ´'aberta' | 'feita'´.
- Para escolher o ´T´, passe-o entre ´<>´: ´primeiro<'aberta' | 'feita'>(['aberta', 'feita'])´. Vale também para a lista vazia: em ´primeiro([])´, não há de onde deduzir, e o resultado é só ´undefined´; ´primeiro<Comentario>([])´ diz qual é o tipo.
- Com o mesmo ´T´ em dois parâmetros, como em ´function par<T>(a: T, b: T)´, o TypeScript procura, entre os tipos dos argumentos, um que cubra os outros: com ´nota: number | undefined´, ´par(2, nota)´ deduz ´T = number | undefined´. Quando nenhum cobre o outro, ele não junta os dois numa union: fica com o primeiro e acusa o segundo. ´par(1, 'dois')´ é erro: ´Argument of type 'string' is not assignable to parameter of type 'number'.´

### Restrição: ´T extends { id: number }´

Dentro de ´primeiro´, o ´T´ pode ser qualquer tipo, e por isso o ´tsc´ não deixa usar nenhum campo dele. Para uma função que precisa do ´id´ dos itens, diga isso com ´extends´:

´´´ts
function semRepetir<T extends { id: number }>(lista: T[]): T[] {
  const vistos = new Set<number>();
  return lista.filter((item) => {
    if (vistos.has(item.id)) return false;   // aqui, item.id é number
    vistos.add(item.id);
    return true;
  });
}

const unicos = semRepetir(comentarios);   // Comentario[]
´´´

- ´T extends { id: number }´ quer dizer "qualquer tipo que tenha um ´id´ número". Um ´Comentario´ tem; um texto não: ´semRepetir(['a'])´ dá ´Type 'string' is not assignable to type '{ id: number; }'.´
- Sem a restrição, ´item.id´ é erro: ´Property 'id' does not exist on type 'T'.´
- O ´T´ continua sendo o tipo que entrou. Sem generics, com ´lista: { id: number }[]´, a função aceitaria os comentários, mas devolveria ´{ id: number }[]´, e os outros campos sumiriam do tipo: ´unicos[0].texto´ daria ´Property 'texto' does not exist on type '{ id: number; }'.´

### ´keyof´ e ´T[K]´: chaves com tipo

´keyof´ dá a union dos nomes dos campos de um tipo, e ´Tipo['campo']´, do módulo Tipos, interfaces e narrowing, dá o tipo de um campo:

´´´ts
type ChaveDoComentario = keyof Comentario;   // 'id' | 'autor' | 'texto'
type Autor = Comentario['autor'];            // string
´´´

Juntos, num generic, eles tipam uma função que recebe o nome de um campo:

´´´ts
function coluna<T, K extends keyof T>(lista: T[], chave: K): T[K][] {
  return lista.map((item) => item[chave]);
}

coluna(comentarios, 'autor');   // string[]
coluna(comentarios, 'id');      // number[]
coluna(comentarios, 'nome');
// Argument of type '"nome"' is not assignable to parameter of type 'keyof Comentario'.
´´´

- ´K extends keyof T´: a chave é um dos nomes de campo do ´T´. O editor completa os nomes, e um nome errado para no ´tsc´.
- ´T[K]´ é o tipo do campo escolhido: com ´'autor'´, ´string´; com ´'id'´, ´number´. O retorno acompanha a chave passada.
- Com ´chave: string´ no lugar do ´K´, o ´tsc´ recusa o ´item[chave]´, porque um texto qualquer pode não ser campo nenhum: ´Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'unknown'.´

### Os generics da biblioteca

Os tipos do JavaScript também têm parâmetros de tipo. Um ´Map´ criado vazio não tem de onde deduzir o que vai guardar e vira ´Map<any, any>´, com a conferência desligada. Passe os tipos na criação:

´´´ts
const porAutor = new Map<string, Comentario[]>();
porAutor.set('Ana', comentarios);
porAutor.set('Bruno', 'oi');
// Argument of type 'string' is not assignable to parameter of type 'Comentario[]'.
´´´

O mesmo vale para ´new Set<number>()´, como no ´semRepetir´, e para ´useState<Tarefa[]>([])´, que você vai ver no React.
`,
      exercises: [
        { id: 'ts-02-l2-x1', type: 'exemplo', nivel: 1, lang: 'ts',
          refs: [R.generics('Hello World of Generics'), R.generics('Generic Constraints'), R.generics('Using Type Parameters in Generic Constraints')],
          prompt: c`As três funções genéricas da teoria com a lista de comentários, que veio da API com um repetido. Repare que cada resultado tem o tipo certo sem nenhum ´as´. Clique em **Executar no Node** para conferir.`,
          code: c`interface Comentario {
  readonly id: number;
  autor: string;
  texto: string;
}

const comentarios: Comentario[] = [
  { id: 1, autor: 'Ana', texto: 'Comprei o pão' },
  { id: 2, autor: 'Bruno', texto: 'Ok' },
  { id: 1, autor: 'Ana', texto: 'Comprei o pão' },
  { id: 3, autor: 'Ana', texto: 'Levo o lixo' },
];

function primeiro<T>(lista: T[]): T | undefined {
  return lista[0];
}

function semRepetir<T extends { id: number }>(lista: T[]): T[] {
  const vistos = new Set<number>();
  return lista.filter((item) => {
    if (vistos.has(item.id)) return false;
    vistos.add(item.id);
    return true;
  });
}

function coluna<T, K extends keyof T>(lista: T[], chave: K): T[K][] {
  return lista.map((item) => item[chave]);
}

const unicos = semRepetir(comentarios);   // Comentario[]: o T é o tipo que entrou
console.log(primeiro(unicos)?.texto, '|', (primeiro([10, 20]) ?? 0) + 1, '|', primeiro<string>([]));
console.log(unicos.length, coluna(unicos, 'autor'));
console.log(coluna(unicos, 'id').map((id) => id * 10));`,
          output: `Comprei o pão | 11 | undefined
3 [ 'Ana', 'Bruno', 'Ana' ]
[ 10, 20, 30 ]`,
          explain: c`´primeiro(unicos)´ é ´Comentario | undefined´, e o ´?.´ trata a lista vazia; com ´[10, 20]´, o ´T´ é ´number´, e o ´?? 0´ deixa a soma passar no ´tsc´. ´semRepetir´ lê o ´id´ porque o ´T´ tem a restrição, e devolve ´Comentario[]´, com o ´texto´ e o ´autor´ no tipo. ´coluna(unicos, 'id')´ é ´number[]´, por isso o ´id * 10´ compila; com ´'autor'´, seria ´string[]´.` },

        { id: 'ts-02-l2-q1', type: 'quiz', nivel: 1, lang: 'ts',
          refs: [R.keyof('The keyof type operator'), R.objetos('Optional Properties')],
          q: 'Qual é o tipo `Chave`?',
          code: c`interface Contato {
  nome: string;
  email: string;
  telefone?: string;
}

type Chave = keyof Contato;`,
          options: [
            '`string`: num objeto, toda chave é texto, até a do `telefone`',
            '`string | undefined`: o `telefone` é opcional e pode faltar num contato',
            "`'nome' | 'email' | 'telefone'`: a union dos nomes dos campos",
            "`'nome' | 'email'`: o `telefone` é opcional e fica de fora",
          ],
          answer: 2,
          explain: c`´keyof´ olha os nomes dos campos, e não os valores: o resultado é a union ´'nome' | 'email' | 'telefone'´. O ´?´ diz que o campo pode faltar num objeto, mas o nome continua no tipo, e ´telefone´ entra. ´string´ aceitaria qualquer texto, e é justamente o que o ´keyof´ evita: com ´K extends keyof Contato´, ´'nmoe'´ é erro do ´tsc´. E ´string | undefined´ é o tipo de ´Contato['telefone']´, um valor.` },

        { id: 'ts-02-l2-g1', type: 'lacuna', nivel: 2, lang: 'ts',
          refs: [R.generics('Hello World of Generics'), R.generics('Generic Constraints'), R.keyof(), R.indexado()],
          prompt: 'Complete as três funções genéricas da loja: uma para qualquer lista, uma para itens com preço e uma que recebe o nome de um campo.',
          contexto: c`´ultimo´ serve para qualquer lista e devolve o tipo dos itens dela. ´maisCaro´ lê o ´preco´ dos itens e devolve o mesmo tipo que entrou: por isso ´maisCaro(produtos)?.categoria´ compila. ´valoresDe´ recebe o nome de um campo e devolve a lista dos valores dele, com o tipo do campo. A saída é a dos comentários, e o código preenchido compila no ´tsc´.`,
          dicas: [
            'As lacunas seguem a teoria: o parâmetro de tipo, a lista dele, a palavra da restrição, o tipo das chaves e o tipo de um campo.',
            'Depois do nome da função, entre `<>`, vai o nome do tipo; a lista é esse nome com colchetes. A restrição usa a mesma palavra das interfaces que estendem outra.',
            'A chave é um dos nomes de campo do `T`: o operador que dá a union dos nomes, aplicado ao `T`. O tipo de um campo é o `T` indexado pela chave, com colchetes.',
          ],
          code: c`interface Produto {
  readonly id: number;
  nome: string;
  preco: number;
  categoria: string;
}

const produtos: Produto[] = [
  { id: 1, nome: 'Caderno', preco: 18, categoria: 'papelaria' },
  { id: 2, nome: 'Mochila', preco: 120, categoria: 'escola' },
  { id: 3, nome: 'Caneta', preco: 4, categoria: 'papelaria' },
];

function ultimo<{{0}}>(lista: {{1}}): T | undefined {
  return lista[lista.length - 1];
}

function maisCaro<T {{2}} { preco: number }>(lista: T[]): T | undefined {
  let escolhido: T | undefined;
  for (const item of lista) {
    if (escolhido === undefined || item.preco > escolhido.preco) escolhido = item;
  }
  return escolhido;
}

function valoresDe<T, K extends {{3}}>(lista: T[], chave: K): {{4}}[] {
  return lista.map((item) => item[chave]);
}

console.log(ultimo(produtos)?.nome);           // → Caneta
console.log(maisCaro(produtos)?.categoria);    // → escola
console.log(valoresDe(produtos, 'preco'));      // → [ 18, 120, 4 ]`,
          answers: [['T'], ['T[]', 'Array<T>'], ['extends'], ['keyof T'], ['T[K]']],
          explain: c`O ´<T>´ declara o tipo que vier, e ´lista: T[]´ o liga ao retorno. Em ´maisCaro´, o ´extends { preco: number }´ deixa ler ´item.preco´, e o retorno continua ´T´, com a ´categoria´ e o resto. Em ´valoresDe´, ´K extends keyof T´ só aceita nomes de campo, e ´T[K][]´ é a lista dos valores daquele campo: com ´'preco'´, ´number[]´.` },

        { id: 'ts-02-l2-q2', type: 'quiz', nivel: 2, lang: 'ts',
          refs: [R.funcoes('Inference'), R.funcoes('Specifying Type Arguments'), R.inferencia('Best common type')],
          q: 'O que o `tsc` deduz para `x`, e o que ele diz da chamada de `par`?',
          code: c`function primeiro<T>(lista: T[]): T | undefined {
  return lista[0];
}

function par<T>(a: T, b: T): [T, T] {
  return [a, b];
}

const x = primeiro(['aberta', 'feita']);
const y = par(1, 'dois');`,
          options: [
            "`x` é `string | undefined`, e `par(1, 'dois')` é erro: o `T` é `number`, e `'dois'` não cabe",
            "`x` é `'aberta' | 'feita' | undefined`, e `y` é `[number | string, number | string]`: a union",
            '`x` é `string[] | undefined`, e `y` é `[number, string]`: cada argumento tem o seu tipo',
            '`x` é `unknown`, e `par` aceita qualquer coisa: sem `<…>` na chamada, o `T` fica sem tipo',
          ],
          answer: 0,
          explain: c`Num array escrito na chamada, os textos viram ´string´, como numa ´const lista = ['aberta', 'feita']´: o ´T´ é ´string´. Em ´par´, os dois argumentos disputam o mesmo ´T´, e o TypeScript fica com o tipo de um deles que cubra o outro, como em ´par(2, nota)´, com ´nota: number | undefined´. ´number´ e ´string´ não se cobrem, e ele não inventa uma union: fica com o primeiro, ´number´, e o ´'dois'´ dá ´Argument of type 'string' is not assignable to parameter of type 'number'.´ Quando a union é o que você quer, passe o ´T´: ´par<number | string>(1, 'dois')´.` },

        { id: 'ts-02-l2-d1', type: 'desafio', nivel: 2, lang: 'ts',
          refs: [R.generics('Generic Constraints'), R.funcoes('Constraints'), R.funcoes('Generic Functions')],
          prompt: c`O app tem listas de tarefas, de usuários e de comentários, todas com ´id´ número, e a tela de detalhes acha um item pelo ´id´ em qualquer uma delas. Escreva uma função só, genérica, que serve para todas:

´buscarPorId(lista, id)´ devolve o item da lista com esse ´id´ (o próprio item, e não uma cópia), ou ´undefined´ quando nenhum tem.

- ela aceita qualquer lista de objetos que tenham um ´id´ número, e recusa uma lista de outra coisa (de textos, ou de objetos com ´id´ texto);
- o tipo do retorno é o tipo dos itens que entraram: com uma lista de ´Tarefa´, ´Tarefa | undefined´, e os outros campos da tarefa continuam no tipo (e não ´{ id: number } | undefined´);
- o ´id´ procurado é um número.`,
          contexto: c`| Chamada | O que se espera |
|---|---|
| ´buscarPorId(tarefas, 2)´ | a tarefa 2, o mesmo objeto da lista; o tipo é ´Tarefa \| undefined´ |
| ´buscarPorId(usuarios, 3)´ | o usuário 3; o tipo é ´Usuario \| undefined´ |
| ´buscarPorId(tarefas, 99)´, ´buscarPorId([], 1)´ | ´undefined´ |
| ´buscarPorId(['a', 'b'], 1)´ | erro de tipo: um texto não tem ´id´ |
| ´buscarPorId(tarefas, '2')´ | erro de tipo: o ´id´ é um número |

Os testes de tipo chamam a função com listas de tipos diferentes e conferem o retorno de cada chamada com ´Expect<Equal<…>>´. Os de execução conferem o item achado, o ´undefined´ e que a lista recebida não muda.`,
          dicas: [
            'A função é genérica: um `<T>` depois do nome, a lista é `T[]`, e o retorno, `T | undefined`. Assim, o tipo que entra é o tipo que sai.',
            'Para ler o `id` de um `T`, o `tsc` precisa saber que todo `T` tem um: restrinja o `T` com `extends` e o formato `{ id: number }`, como o `semRepetir` da teoria. Trocar o `T[]` por `{ id: number }[]` compila, mas perde os outros campos no retorno.',
            'O corpo é uma linha: o `find` da lista, comparando o `id` de cada item com o `id` recebido. Ele já devolve o próprio item, ou `undefined` quando nenhum passa.',
          ],
          starter: c`// Uma função só, para qualquer lista de objetos com id número.
function buscarPorId(lista, id) {
  // o item com esse id, ou undefined
}`,
          solution: c`function buscarPorId<T extends { id: number }>(lista: T[], id: number): T | undefined {
  return lista.find((item) => item.id === id);
}`,
          tests: c`type $Status = 'aberta' | 'fazendo' | 'feita';
interface $Tarefa { readonly id: number; titulo: string; status: $Status; prazo?: string }
interface $Usuario { readonly id: number; nome: string; email: string }

const $buscarTarefa = (lista: $Tarefa[], id: number) => buscarPorId(lista, id);
// com uma lista de Tarefa, buscarPorId devolve Tarefa | undefined: o T é o tipo que entrou (e não { id: number })
type _devolveTarefa = Expect<Equal<ReturnType<typeof $buscarTarefa>, $Tarefa | undefined>>;

const $buscarUsuario = (lista: $Usuario[], id: number) => buscarPorId(lista, id);
// com uma lista de Usuario, buscarPorId devolve Usuario | undefined: a mesma função serve para qualquer lista com id
type _devolveUsuario = Expect<Equal<ReturnType<typeof $buscarUsuario>, $Usuario | undefined>>;

// o id procurado é um número
type _idNumero = Expect<Equal<Parameters<typeof buscarPorId>[1], number>>;

// Esta função só passa pelo tsc: ela nunca roda.

const $soOTscConfere = (tarefas: $Tarefa[]) => {
  // o resultado é a própria tarefa, com os campos dela: o titulo existe no tipo do que buscarPorId devolve
  const $titulo: string | undefined = buscarPorId(tarefas, 1)?.titulo;
  // buscarPorId só aceita itens com id número: uma lista de textos precisa dar erro (restrinja o T com extends)
  // @ts-expect-error
  buscarPorId(['a', 'b'], 1);
  // buscarPorId só aceita itens com id número: itens com id texto precisam dar erro
  // @ts-expect-error
  buscarPorId([{ id: '1', nome: 'Ana' }], 1);
  // o id procurado é um número: '2' precisa dar erro
  // @ts-expect-error
  buscarPorId(tarefas, '2');
  return $titulo;
};

const $mostrar = (v: unknown): string => (v === undefined ? 'undefined' : JSON.stringify(v) ?? String(v));
const $mensagem = (e: unknown): string => String((e as { message?: unknown } | null)?.message ?? e);

const $TAREFAS: $Tarefa[] = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'aberta', prazo: '2026-12-10' },
  { id: 2, titulo: 'Revisar o PR do login', status: 'feita' },
  { id: 3, titulo: 'Comprar pão', status: 'fazendo' },
];
const $USUARIOS: $Usuario[] = [
  { id: 1, nome: 'Ana', email: 'ana@exemplo.com' },
  { id: 2, nome: 'Bruno', email: 'bruno@exemplo.com' },
  { id: 3, nome: 'Carla', email: 'carla@exemplo.com' },
];

// Chama buscarPorId com uma cópia da lista, explica um erro que escapar dela e confere que a lista não mudou.
const $buscar = <T extends { id: number }>(original: T[], id: number, qual: string): { lista: T[]; r: unknown } => {
  ok(typeof buscarPorId === 'function', 'declare a função buscarPorId(lista, id)');
  const lista = structuredClone(original);
  const chamada = 'buscarPorId(' + qual + ', ' + id + ')';
  let r: unknown;
  try {
    r = buscarPorId(lista, id);
  } catch (e) {
    let porque = '';
    if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe';
    else if (e instanceof TypeError) porque = ': o código usou um valor que não é o esperado, como undefined';
    throw new Error(chamada + ' lançou um erro (' + $mensagem(e) + ')' + porque);
  }
  eq(lista, original, chamada + ' mudou a lista recebida: só procure, sem tirar nem mudar itens');
  return { lista, r };
};

// Confere que a chamada achou o item da posição i da lista.
const $achou = (lista: object[], r: unknown, i: number, chamada: string) => {
  if (r === lista[i]) return;
  if (r === undefined) throw new Error(chamada + ' devolveu undefined, e o item ' + $mostrar(lista[i]) + ' está na lista' + ' (faltou o return?)');
  if (typeof r === 'number') throw new Error(chamada + ' devolveu o número ' + r + ': devolva o item, e não a posição dele (o find devolve o item; o findIndex, a posição)');
  if (Array.isArray(r)) throw new Error(chamada + ' devolveu uma lista (' + $mostrar(r) + '): devolva o item, e não uma lista com ele (o filter devolve uma lista; o find, o item)');
  eq(r, lista[i], chamada);
  throw new Error(chamada + ' devolveu uma cópia do item: devolva o próprio objeto da lista, como o find faz');
};

test('acha a tarefa pelo id e devolve o próprio objeto da lista', () => {
  for (const [id, i] of [[2, 1], [1, 0], [3, 2]]) {
    const { lista, r } = $buscar($TAREFAS, id, 'tarefas');
    $achou(lista, r, i, 'buscarPorId(tarefas, ' + id + ')');
  }
});

test('a mesma função acha usuários', () => {
  const { lista, r } = $buscar($USUARIOS, 3, 'usuarios');
  $achou(lista, r, 2, 'buscarPorId(usuarios, 3)');
});

test('sem item com o id, devolve undefined', () => {
  for (const [lista, qual] of [[$TAREFAS, 'tarefas'], [[], '[]']] as const) {
    const id = lista.length ? 99 : 1;
    const { r } = $buscar([...lista], id, qual);
    const chamada = 'buscarPorId(' + qual + ', ' + id + ')';
    if (r === null) throw new Error(chamada + ' devolveu null: quando nenhum item tem o id, devolva undefined (o find já devolve)');
    ok(r === undefined, chamada + ' precisa devolver undefined, porque nenhum item tem o id ' + id + ', e devolveu ' + $mostrar(r));
  }
});`,
          explain: c`A restrição ´T extends { id: number }´ faz duas coisas: deixa ler ´item.id´ dentro da função e recusa, na chamada, uma lista sem ´id´ número. O ´T´ no retorno é o que guarda o tipo inteiro: com ´lista: { id: number }[]´ no lugar de ´T[]´, a função acharia o item, mas o ´tsc´ só conheceria o ´id´ dele. Uma arrow, ´const buscarPorId = <T extends { id: number }>(lista: T[], id: number): T | undefined => …´, e ´Array<T>´ no lugar de ´T[]´ dão no mesmo; sem anotar o retorno, o ´find´ já devolve ´T | undefined´. Um ´for...of´ com ´return item´ também passa.` },

        { id: 'ts-02-l2-d2', type: 'desafio', nivel: 3, lang: 'ts',
          refs: [R.generics('Using Type Parameters in Generic Constraints'), R.keyof(), R.indexado(), R.generics('Generic Types')],
          prompt: c`A tela de tarefas agrupa a lista de jeitos diferentes: por status, por prazo, e o painel de usuários agrupa por ativo. Escreva ´agruparPor(lista, chave)´, uma função genérica que agrupa qualquer lista pelo valor de um campo:

- ´chave´ é o nome de um campo dos itens; um nome que não existe é erro de tipo;
- devolve um ´Map´ do valor desse campo para a lista dos itens com esse valor. O tipo é ´Map<T[K], T[]>´: com a ´chave´ ´'status'´ numa lista de ´Tarefa´, ´Map<Status, Tarefa[]>´;
- as chaves do ´Map´ aparecem na ordem em que cada valor aparece pela primeira vez na lista, e os itens de cada grupo, na ordem da lista. Os itens são os próprios da lista, e a lista recebida não muda.

Por que um ´Map´, e não um objeto: o valor de um campo pode ser um número, um ´boolean´ ou ´undefined´ (num campo opcional), e num objeto toda chave vira texto, como no módulo Classes, Map e Set. Por isso o ´Object.groupBy´, que devolve um objeto, não serve aqui.`,
          contexto: c`Com estas tarefas, nesta ordem:

| id | status | prazo |
|---|---|---|
| 1 | ´'aberta'´ | ´'2026-12-10'´ |
| 2 | ´'feita'´ | (sem prazo) |
| 3 | ´'aberta'´ | (sem prazo) |
| 4 | ´'fazendo'´ | ´'2026-12-10'´ |

| Chamada | O que se espera (as tarefas, pelos ids) |
|---|---|
| ´agruparPor(tarefas, 'status')´ | ´'aberta' → [1, 3]´, ´'feita' → [2]´, ´'fazendo' → [4]´ |
| ´agruparPor(tarefas, 'prazo')´ | ´'2026-12-10' → [1, 4]´, ´undefined → [2, 3]´ |
| ´agruparPor(usuarios, 'ativo')´ | ´true → [...]´, ´false → [...]´, com as chaves ´boolean´ |
| ´agruparPor([], 'status')´ | um ´Map´ vazio |
| ´agruparPor(tarefas, 'dono')´ | erro de tipo: a ´Tarefa´ não tem ´dono´ |

Os testes de tipo conferem o retorno de cada chamada: ´Map<Status, Tarefa[]>´, ´Map<string | undefined, Tarefa[]>´ (o ´prazo´ é opcional) e ´Map<boolean, Usuario[]>´.`,
          dicas: [
            'São dois parâmetros de tipo: `T`, o tipo dos itens, e `K`, a chave, restrita aos nomes de campo do item com `K extends keyof T`. A lista é `T[]`, e a chave, `K`.',
            'O retorno é `Map<T[K], T[]>`. `T[K]` é o tipo do campo escolhido, e é ele que faz `agruparPor(tarefas, \'prazo\')` sair com chaves `string | undefined`. Um `new Map()` sem os tipos vira `Map<any, any>`: passe os dois tipos na criação.',
            'Crie o `Map` vazio com os tipos e percorra a lista: leia o valor com `item[chave]`, pegue o grupo com `get` e, quando ele ainda não existir, crie com `set` e uma lista com o item. O `Map.groupBy` (ES2024) monta o mesmo `Map` numa linha, com um callback que devolve a chave de cada item.',
          ],
          starter: c`function agruparPor(lista, chave) {
  // um Map do valor do campo para os itens com esse valor
}`,
          solution: c`function agruparPor<T, K extends keyof T>(lista: T[], chave: K): Map<T[K], T[]> {
  const grupos = new Map<T[K], T[]>();
  for (const item of lista) {
    const valor = item[chave];
    const grupo = grupos.get(valor);
    if (grupo === undefined) grupos.set(valor, [item]);
    else grupo.push(item);
  }
  return grupos;
}`,
          tests: c`import * as $fs from 'node:fs';

type $Status = 'aberta' | 'fazendo' | 'feita';
interface $Tarefa { readonly id: number; titulo: string; status: $Status; prazo?: string }
interface $Usuario { readonly id: number; nome: string; ativo: boolean }

const $porStatus = (lista: $Tarefa[]) => agruparPor(lista, 'status');
// agruparPor(tarefas, 'status') devolve Map<Status, Tarefa[]>: a chave tem o tipo do campo (T[K]), e os grupos, o tipo que entrou
type _porStatus = Expect<Equal<ReturnType<typeof $porStatus>, Map<$Status, $Tarefa[]>>>;

const $porPrazo = (lista: $Tarefa[]) => agruparPor(lista, 'prazo');
// agruparPor(tarefas, 'prazo') devolve Map<string | undefined, Tarefa[]>: o prazo é opcional, e a chave pode ser undefined
type _porPrazo = Expect<Equal<ReturnType<typeof $porPrazo>, Map<string | undefined, $Tarefa[]>>>;

const $porAtivo = (lista: $Usuario[]) => agruparPor(lista, 'ativo');
// agruparPor(usuarios, 'ativo') devolve Map<boolean, Usuario[]>: a mesma função serve para qualquer lista
type _porAtivo = Expect<Equal<ReturnType<typeof $porAtivo>, Map<boolean, $Usuario[]>>>;

// Esta função só passa pelo tsc: ela nunca roda.

const $soOTscConfere = (tarefas: $Tarefa[]) => {
  // a chave é o nome de um campo do item (K extends keyof T): 'dono' precisa dar erro
  // @ts-expect-error
  agruparPor(tarefas, 'dono');
};

const $mostrar = (v: unknown): string => {
  if (v instanceof Map) return 'um Map com ' + [...v].map(([k, g]) => $mostrar(k) + ' → ' + $mostrar(g)).join(', ');
  return v === undefined ? 'undefined' : JSON.stringify(v) ?? String(v);
};
const $mensagem = (e: unknown): string => String((e as { message?: unknown } | null)?.message ?? e);

${FONTE_DO_ALUNO}

// O Object.groupBy devolve um objeto, e o tsc já recusa a chave T[K]: a mensagem diz por quê, no lugar da genérica.
const $usaObjectGroupBy = (): boolean => /\bObject\s*\.\s*groupBy\b/.test($fonte());
const $OBJECT_GROUPBY = 'o Object.groupBy só aceita chaves texto, número ou símbolo e devolve um objeto, em que toda chave vira texto; aqui a chave tem o tipo do campo (pode ser boolean ou undefined): use o Map.groupBy, ou monte um new Map<T[K], T[]>()';

const $TAREFAS: $Tarefa[] = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'aberta', prazo: '2026-12-10' },
  { id: 2, titulo: 'Revisar o PR do login', status: 'feita' },
  { id: 3, titulo: 'Comprar pão', status: 'aberta' },
  { id: 4, titulo: 'Ligar para o banco', status: 'fazendo', prazo: '2026-12-10' },
];
const $USUARIOS: $Usuario[] = [
  { id: 1, nome: 'Ana', ativo: true },
  { id: 2, nome: 'Bruno', ativo: false },
  { id: 3, nome: 'Carla', ativo: true },
];

// O Map da chamada anterior: um Map criado fora da função volta igual, com os grupos de antes.
let $anterior: unknown;

// Chama agruparPor com uma cópia da lista, explica um erro que escapar dela, confere que a lista não mudou e que
// veio um Map novo. Devolve a lista passada e o Map.
const $agrupar = <T extends object>(original: T[], chave: keyof T & string, qual: string): { lista: T[]; m: Map<unknown, unknown> } => {
  ok(typeof agruparPor === 'function', 'declare a função agruparPor(lista, chave)');
  const lista = structuredClone(original);
  const chamada = 'agruparPor(' + qual + ", '" + chave + "')";
  let r: unknown;
  try {
    r = agruparPor(lista, chave);
  } catch (e) {
    let porque = '';
    if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe';
    else if (e instanceof TypeError && /reading 'push'|push is not a function/.test($mensagem(e))) porque = ': o grupo ainda não existia. Quando o get devolver undefined, crie o grupo com set e uma lista com o item';
    else if (e instanceof TypeError) porque = ': o código usou um valor que não é o esperado, como undefined';
    throw new Error(chamada + ' lançou um erro (' + $mensagem(e) + ')' + porque);
  }
  eq(lista, original, chamada + ' mudou a lista recebida: agrupe sem tirar nem mudar itens');
  if (!(r instanceof Map)) {
    if ($usaObjectGroupBy()) throw new Error(chamada + ' precisa devolver um Map, e devolveu ' + $mostrar(r) + ': ' + $OBJECT_GROUPBY);
    const objeto = r !== null && typeof r === 'object' && !Array.isArray(r);
    throw new Error(chamada + ' precisa devolver um Map, e devolveu ' + $mostrar(r) + (r === undefined ? ' (faltou o return?)' : objeto ? ': num objeto comum, toda chave vira texto. Use um new Map<T[K], T[]>() ou o Map.groupBy' : ''));
  }
  if (r === $anterior) throw new Error(chamada + ' devolveu o mesmo Map da chamada anterior, com os grupos dela: crie o Map dentro da função, a cada chamada');
  $anterior = r;
  return { lista, m: r };
};

// Os grupos pelos ids: [[chave, [ids]], …], na ordem das chaves.
const $porIds = (m: Map<unknown, unknown>) =>
  [...m].map(([k, g]) => [k, Array.isArray(g) ? g.map((x) => (x as { id?: unknown } | null)?.id) : g]);

// Confere as chaves (na ordem) e os grupos (pelos ids), e que os itens são os da lista.
const $conferir = (lista: { id: number }[], m: Map<unknown, unknown>, chamada: string, esperado: [unknown, number[]][]) => {
  const chaves = [...m.keys()];
  const texto = esperado.find(([k]) => typeof k !== 'string' && chaves.includes(String(k)));
  if (texto) throw new Error(chamada + ': a chave ' + String(texto[0]) + ' virou o texto ' + $mostrar(String(texto[0])) + ($usaObjectGroupBy() ? ': ' + $OBJECT_GROUPBY : '. Use o próprio valor do campo como chave do Map, sem String nem template literal'));
  eq(chaves, esperado.map(([k]) => k), chamada + ': as chaves do Map, na ordem em que cada valor aparece pela primeira vez');
  eq($porIds(m), esperado, chamada + ': os grupos, pelos ids das tarefas');
  for (const g of m.values()) {
    if (!Array.isArray(g)) throw new Error(chamada + ': cada grupo é uma lista dos itens, e veio ' + $mostrar(g));
    for (const item of g) {
      if (!lista.includes(item)) throw new Error(chamada + ': os grupos trazem cópias dos itens: guarde os próprios itens da lista');
    }
  }
};

test('agrupa as tarefas pelo status, na ordem em que aparecem', () => {
  const { lista, m } = $agrupar($TAREFAS, 'status', 'tarefas');
  $conferir(lista, m, "agruparPor(tarefas, 'status')", [['aberta', [1, 3]], ['feita', [2]], ['fazendo', [4]]]);
});

test('o prazo é opcional: as tarefas sem prazo ficam na chave undefined', () => {
  const { lista, m } = $agrupar($TAREFAS, 'prazo', 'tarefas');
  $conferir(lista, m, "agruparPor(tarefas, 'prazo')", [['2026-12-10', [1, 4]], [undefined, [2, 3]]]);
});

test('serve para qualquer lista: os usuários por ativo, com chaves boolean', () => {
  const { lista, m } = $agrupar($USUARIOS, 'ativo', 'usuarios');
  $conferir(lista, m, "agruparPor(usuarios, 'ativo')", [[true, [1, 3]], [false, [2]]]);
});

test('uma lista vazia dá um Map vazio, e cada chamada monta um Map novo', () => {
  const { m } = $agrupar<$Tarefa>([], 'status', '[]');
  eq(m.size, 0, "agruparPor([], 'status') precisa devolver um Map vazio, e ele tem " + $mostrar(m) + ': crie o Map dentro da função, a cada chamada');
  const a = $agrupar($TAREFAS, 'status', 'tarefas').m;
  const b = $agrupar($TAREFAS, 'status', 'tarefas').m;
  ok(a !== b, 'duas chamadas devolveram o mesmo Map: crie o Map dentro da função, a cada chamada');
});`,
          explain: c`´K extends keyof T´ amarra a chave aos campos do item, e ´T[K]´ leva o tipo do campo para as chaves do ´Map´: é por isso que agrupar pelo ´prazo´ dá chaves ´string | undefined´, e pelo ´ativo´, ´boolean´. Um ´for...of´ com o ´Map´ tipado, um ´reduce´ que começa com ´new Map<T[K], T[]>()´ e o ´Map.groupBy(lista, (item) => item[chave])´ passam igual; uma arrow com ´Array<T>´ também. Com ´chave: string´, o ´item[chave]´ não compila, e com ´chave: keyof T´ sem o ´K´, o tipo da chave do ´Map´ vira a union dos tipos de todos os campos, e não o do campo escolhido. O ´Object.groupBy´ tropeça no tipo (´T[K]´ não é necessariamente uma chave de objeto) e, quando roda, transforma ´true´ em ´'true'´.` },
      ],
    },

    // ─────────────────────────────── Lição 3 ───────────────────────────────
    {
      id: 'ts-02-l3', title: 'Tipos utilitários', minutes: 45,
      refs: [R.utilitarios('Partial<Type>'), R.utilitarios('Omit<Type, Keys>'), R.utilitarios('ReturnType<Type>'), R.funcoes('Function Overloads')],
      theory: c`
A ´Tarefa´ descreve uma tarefa guardada. Mas o app também lida com quase-tarefas: o formulário de criação ainda não tem ´id´, e o de edição manda só os campos que mudaram. Escrever um tipo novo para cada caso, copiando os campos, funciona até alguém acrescentar um campo à ´Tarefa´ e esquecer das cópias. Os **tipos utilitários** do TypeScript montam esses tipos a partir dos que já existem.

Os exemplos usam um cadastro de usuários:

´´´ts
interface Usuario {
  readonly id: number;
  nome: string;
  email: string;
  senha: string;
}
´´´

### ´Partial´ e ´Required´

´Partial<Usuario>´ é a ´Usuario´ com todos os campos opcionais, e ´Required´ faz o contrário: tira o ´?´ de todos.

´´´ts
function editar(u: Usuario, mudancas: Partial<Usuario>): Usuario {
  return { ...u, ...mudancas };
}

editar(ana, { nome: 'Ana Souza' });   // só o que mudou
´´´

O ´Partial´ deixa opcional **tudo**: ´editar(ana, {})´ e ´editar(ana, { id: 2 })´ compilam. O ´readonly´ continua no campo, mas ele só barra ´mudancas.id = 2´; um objeto com ´id´ cabe no tipo. Quando um campo não pode mudar, tire-o do tipo antes, com o ´Omit´, logo abaixo.

O ´Required´ serve para o caminho de volta, como as preferências com valor padrão:

´´´ts
interface Preferencias {
  tema?: 'claro' | 'escuro';
  idioma?: string;
}

const PADRAO: Required<Preferencias> = { tema: 'claro', idioma: 'pt-BR' };
´´´

Um campo que falte no ´PADRAO´ é erro: ´Property 'idioma' is missing in type '{ tema: "claro"; }' but required in type 'Required<Preferencias>'.´

### ´Pick´ e ´Omit´

´Pick´ fica só com os campos listados; ´Omit´ fica com todos, menos os listados. Os nomes vão numa union de textos:

´´´ts
type Cartao = Pick<Usuario, 'nome' | 'email'>;   // { nome: string; email: string }
type CadastroDeUsuario = Omit<Usuario, 'id'>;     // { nome: string; email: string; senha: string }
type EdicaoDeUsuario = Partial<Omit<Usuario, 'id'>>;
´´´

O ´EdicaoDeUsuario´ junta os dois: todo campo opcional, e sem o ´id´. Agora um ´id´ escrito nas mudanças para no ´tsc´: ´Object literal may only specify known properties, and 'id' does not exist in type 'Partial<Omit<Usuario, "id">>'.´

Os tipos derivados acompanham a ´Usuario´: um campo novo nela aparece no ´CadastroDeUsuario´ sem mexer em mais nada. Copiado à mão, ele ficaria para trás.

Duas armadilhas:

- **O ´Omit´ não confere o nome.** No ´Pick´, um nome errado é erro: ´Type '"nmoe"' does not satisfy the constraint 'keyof Usuario'.´ O ´Omit´ aceita qualquer texto: ´Omit<Usuario, 'senah'>´ compila e não tira nada, e a ´senha´ continua no tipo.
- **Nenhum tipo tira campo de um objeto.** Quando o código roda, os tipos já sumiram, e um ´Usuario´ cabe num ´Omit<Usuario, 'senha'>´ com a senha e tudo: ´const publico: Omit<Usuario, 'senha'> = ana´ compila, e a senha vai junto num ´JSON.stringify´. Para tirar o campo de verdade, monte outro objeto: ´const { senha, ...publico } = ana´.

Pelo mesmo motivo, o ´tsc´ só reclama de um campo a mais num objeto escrito ali mesmo, na chamada. Um objeto montado antes, com um ´id´ além dos outros campos, passa pelo ´EdicaoDeUsuario´: os campos que ele tem servem, e o que sobra o tipo não olha.

### ´Record´

´Record<Chaves, Valor>´ é um objeto com uma chave para cada item da union, todas com o mesmo tipo de valor:

´´´ts
type Papel = 'admin' | 'membro' | 'convidado';

const ROTULOS: Record<Papel, string> = { admin: 'Administração', membro: 'Membro', convidado: 'Convidado' };
´´´

Faltar uma chave é erro, e é para isso que o ´Record´ serve: ´Property 'convidado' is missing in type '{ admin: string; membro: string; }' but required in type 'Record<Papel, string>'.´ Para grupos que começam vazios, como os usuários de cada papel, vale o que você viu no módulo Tipos, interfaces e narrowing: o ´[]´ pede anotação, ´const porPapel: Record<Papel, Usuario[]> = { admin: [], membro: [], convidado: [] }´. Com ´satisfies´, os ´[]´ ficam ´never[]´, e o ´push´ recusa o usuário: ´Argument of type 'Usuario' is not assignable to parameter of type 'never'.´

Quando a union das chaves não tem nome, porque foi escrita direto num campo, como em ´interface Conta { papel: 'admin' | 'membro' | 'convidado' }´, tire-a do campo com o ´Tipo['campo']´ da lição 2: ´Record<Conta['papel'], string>´. As chaves acompanham o campo, sem copiar os três textos.

### ´ReturnType´ e ´Awaited´: o tipo que uma função devolve

Às vezes, o tipo de que você precisa é o que uma função já devolve, e ninguém deu nome a ele, como numa biblioteca:

´´´ts
async function carregarPerfil(id: number) {
  const papeis: Papel[] = ['membro'];
  return { id, nome: 'Ana', papeis };
}

type Perfil = Awaited<ReturnType<typeof carregarPerfil>>;
// { id: number; nome: string; papeis: Papel[] }
´´´

Lido de dentro para fora:

- ´typeof carregarPerfil´ é o tipo da função. ´carregarPerfil´ sozinho é um valor, e ´ReturnType<carregarPerfil>´ dá ´'carregarPerfil' refers to a value, but is being used as a type here. Did you mean 'typeof carregarPerfil'?´
- ´ReturnType<…>´ é o tipo do retorno, e o de uma função ´async´ é uma Promise: ´ReturnType<typeof carregarPerfil>['nome']´ dá ´Property 'nome' does not exist on type 'Promise<{ id: number; nome: string; papeis: Papel[]; }>'.´
- ´Awaited<…>´ tira o valor de dentro da Promise, como o ´await´ faz quando o código roda.

São os tipos dos testes dos desafios: ´Expect<Equal<ReturnType<typeof criarTarefa>, Tarefa>>´ se lê "o tipo que ´criarTarefa´ devolve é ´Tarefa´", e ´Parameters<typeof f>´ dá os tipos dos parâmetros, numa lista.

### Sobrecarga ou union

Uma função que aceita mais de um tipo pode receber uma union:

´´´ts
function tamanho(x: string | unknown[]): number {
  return x.length;
}
´´´

Quando o tipo do retorno depende do argumento, a union obriga quem chama a conferir o que já sabia. Para esses casos existe a **sobrecarga**: assinaturas sem corpo, uma por caso, em cima da implementação.

´´´ts
function buscarUsuario(id: number): Usuario | undefined;
function buscarUsuario(ids: number[]): Usuario[];
function buscarUsuario(x: number | number[]): Usuario | Usuario[] | undefined {
  if (Array.isArray(x)) return usuarios.filter((u) => x.includes(u.id));
  return usuarios.find((u) => u.id === x);
}

buscarUsuario(1);        // Usuario | undefined
buscarUsuario([1, 2]);   // Usuario[]
´´´

- As assinaturas de cima são só tipos: o Node as apaga e roda a implementação, como faz com qualquer anotação.
- Quem chama só enxerga as assinaturas de cima, e não a da implementação. Com um ´number | number[]´ na mão, nenhuma delas serve: ´No overload matches this call.´, seguido do erro da última assinatura.
- O ´tsc´ confere que cada assinatura combina com a implementação, mas não que cada ´return´ combina com o caso certo: na implementação acima, devolver a lista inteira quando chega um ´id´ compilaria, e ´buscarUsuario(1)´ seria uma lista com o tipo ´Usuario | undefined´.

O handbook do TypeScript resume: prefira a union sempre que der. A sobrecarga fica para quando o tipo do retorno muda com o argumento.
`,
      exercises: [
        { id: 'ts-02-l3-x1', type: 'exemplo', nivel: 1, lang: 'ts',
          refs: [R.utilitarios('Omit<Type, Keys>'), R.utilitarios('Pick<Type, Keys>'), R.utilitarios('Required<Type>'), R.utilitarios('Awaited<Type>')],
          prompt: c`O perfil de um usuário com tipos derivados: o cadastro sem ´id´, o cartão com dois campos, os rótulos de cada papel, as preferências com padrão e o tipo do perfil tirado da função que o carrega. No fim, uma linha que o ´tsc´ recusa, marcada com ´// @ts-expect-error´ e a mensagem dele. Clique em **Executar no Node** para conferir.`,
          code: c`type Papel = 'admin' | 'membro' | 'convidado';

interface Usuario {
  readonly id: number;
  nome: string;
  email: string;
  papel: Papel;
}

interface Preferencias {
  tema?: 'claro' | 'escuro';
  idioma?: string;
}

type CadastroDeUsuario = Omit<Usuario, 'id'>;   // o formulário de cadastro: tudo menos o id
type Cartao = Pick<Usuario, 'nome' | 'papel'>;   // o que o cartão na tela mostra

const ROTULOS: Record<Papel, string> = { admin: 'Administração', membro: 'Membro', convidado: 'Convidado' };
const PADRAO: Required<Preferencias> = { tema: 'claro', idioma: 'pt-BR' };

// o Pick só muda o tipo: o cartão é um objeto novo, com os dois campos
function cartao(u: Usuario): Cartao {
  return { nome: u.nome, papel: u.papel };
}

// o que veio salvo completa o padrão, e o retorno tem todos os campos
function preferenciasDe(salvas: Preferencias): Required<Preferencias> {
  return { ...PADRAO, ...salvas };
}

async function carregarPerfil(id: number) {
  const cadastro: CadastroDeUsuario = { nome: 'Ana', email: 'ana@exemplo.com', papel: 'admin' };
  return { usuario: { id, ...cadastro }, preferencias: preferenciasDe({ tema: 'escuro' }) };
}

// o tipo do que carregarPerfil devolve, depois do await
type Perfil = Awaited<ReturnType<typeof carregarPerfil>>;

function mostrar(p: Perfil): string {
  const c = cartao(p.usuario);
  return ´§{c.nome} (§{ROTULOS[c.papel]}), tema §{p.preferencias.tema}´;
}

const perfil = await carregarPerfil(7);
console.log(mostrar(perfil));
console.log(cartao(perfil.usuario));
console.log(preferenciasDe({}));

// @ts-expect-error: 'carregarPerfil' refers to a value, but is being used as a type here. Did you mean 'typeof carregarPerfil'?
type SemTypeof = ReturnType<carregarPerfil>;`,
          output: `Ana (Administração), tema escuro
{ nome: 'Ana', papel: 'admin' }
{ tema: 'claro', idioma: 'pt-BR' }`,
          explain: c`O ´CadastroDeUsuario´ é a ´Usuario´ sem o ´id´, e o ´{ id, ...cadastro }´ completa o usuário. O ´Perfil´ sai da própria função, sem copiar campo nenhum: ´ReturnType´ dá a Promise, e ´Awaited´ tira o objeto de dentro. ´ROTULOS[c.papel]´ compila porque o ´Record´ tem uma chave para cada papel. Em ´preferenciasDe({})´, o objeto vazio vale como ´Preferencias´, cujos campos são opcionais, e o padrão completa o resto. A última linha mostra o erro de esquecer o ´typeof´: ´carregarPerfil´ é um valor, e o ´ReturnType´ pede um tipo.` },

        { id: 'ts-02-l3-q1', type: 'quiz', nivel: 1, lang: 'ts',
          refs: [R.utilitarios('Partial<Type>'), R.objetos('readonly Properties')],
          q: 'Com `mudancas: Partial<Usuario>`, quais destas chamadas o `tsc` aceita: `editar(u, {})`, `editar(u, { nome: \'Bia\' })` e `editar(u, { id: 2 })`?',
          code: c`interface Usuario {
  readonly id: number;
  nome: string;
  email: string;
}

function editar(u: Usuario, mudancas: Partial<Usuario>): Usuario {
  return { ...u, ...mudancas };
}`,
          options: [
            'Só a do `nome`: o `Partial` pede pelo menos um campo, e o `id` é `readonly`',
            'As duas primeiras: o `readonly` tira o `id` do `Partial`, e o `{}` não muda nada',
            'Nenhuma: sem o `email`, obrigatório na `Usuario`, o objeto não serve como mudança',
            'As três: o `Partial` deixa todo campo opcional, até o `id`, e o `{}` também passa',
          ],
          answer: 3,
          explain: c`´Partial<Usuario>´ é ´{ readonly id?: number; nome?: string; email?: string }´: todo campo opcional, inclusive o ´id´. O ´readonly´ continua, mas só barra a atribuição ´mudancas.id = 2´; um objeto com ´id´ cabe no tipo, e o ´{ ...u, ...mudancas }´ troca o ´id´ quando o código roda. Por isso a edição usa ´Partial<Omit<Usuario, 'id'>>´: sem o ´id´ no tipo, ´{ id: 2 }´ vira erro. O ´{}´ passa nos dois casos, porque nenhum campo é obrigatório.` },

        { id: 'ts-02-l3-s1', type: 'saida', nivel: 2, lang: 'ts',
          refs: [R.utilitarios('Omit<Type, Keys>'), R.objetos('Excess Property Checks')],
          prompt: 'Duas funções que devolvem um `UsuarioPublico`, o usuário sem a senha. As duas compilam sem erro. O que aparece na saída, linha por linha?',
          dicas: ['Os tipos somem quando o código roda: o `Omit` muda o que o `tsc` deixa usar, e não o objeto. Só a segunda função monta um objeto novo.'],
          code: c`interface Usuario {
  readonly id: number;
  nome: string;
  senha: string;
}

type UsuarioPublico = Omit<Usuario, 'senha'>;

function publico(u: Usuario): UsuarioPublico {
  return u;
}

function publicoDeVerdade(u: Usuario): UsuarioPublico {
  const { senha, ...resto } = u;
  return resto;
}

const ana: Usuario = { id: 1, nome: 'Ana', senha: 'pao-de-queijo' };
console.log(Object.keys(publico(ana)));
console.log(Object.keys(publicoDeVerdade(ana)));
console.log(JSON.stringify(publico(ana)).includes('queijo'));
console.log(publico(ana) === ana, publicoDeVerdade(ana) === ana);`,
          answer: `[ 'id', 'nome', 'senha' ]
[ 'id', 'nome' ]
true
true false`,
          hint: c`´publico´ devolve o próprio objeto que recebeu.`,
          explain: c`´publico´ compila porque um ´Usuario´ tem todos os campos do ´UsuarioPublico´, e o que sobra o tipo não olha. Quando roda, ela devolve o próprio ´ana´, com a senha: ´Object.keys´ mostra a ´senha´, e o ´JSON.stringify´ manda a senha junto, para a API ou para a tela. Para o ´tsc´, ´publico(ana).senha´ seria erro; para o Node, ela está lá. ´publicoDeVerdade´ separa a ´senha´ com a desestruturação, e o ´resto´ é um objeto novo, sem ela.` },

        { id: 'ts-02-l3-g1', type: 'lacuna', nivel: 2, lang: 'ts',
          refs: [R.utilitarios('ReturnType<Type>'), R.utilitarios('Awaited<Type>'), R.typeofTipo(), R.funcoes('Function Overloads')],
          prompt: 'Complete o tipo tirado da função que carrega a estante e a segunda assinatura da sobrecarga.',
          contexto: c`´Estante´ é o tipo do objeto que ´carregarEstante´ devolve, depois do ´await´, sem copiar os campos. ´buscar´ tem duas assinaturas: com um id, devolve o livro ou ´undefined´; com uma lista de ids, devolve uma lista de livros, e por isso ´buscar([1, 3]).length´ compila sem conferir nada. A saída é a dos comentários, e o código preenchido compila no ´tsc´.`,
          dicas: [
            'Leia o tipo da `Estante` de dentro para fora: o tipo da função, o tipo do que ela devolve e o valor de dentro da Promise.',
            'A função é um valor: para usá-la num tipo, ela leva o operador que dá o tipo de um valor na frente. O utilitário de fora tira o valor da Promise, como o `await`.',
            'Com uma lista de ids, `buscar` devolve uma lista de livros: o tipo do livro com colchetes, como no `filter` da implementação.',
          ],
          code: c`interface Livro {
  readonly id: number;
  titulo: string;
  autor: string;
}

const livros: Livro[] = [
  { id: 1, titulo: 'Dom Casmurro', autor: 'Machado de Assis' },
  { id: 2, titulo: 'Quarto de Despejo', autor: 'Carolina Maria de Jesus' },
  { id: 3, titulo: 'Vidas Secas', autor: 'Graciliano Ramos' },
];

async function carregarEstante() {
  return { dona: 'Ana', livros, atualizadaEm: '2026-12-03' };
}

// o tipo do que carregarEstante devolve, depois do await
type Estante = {{0}}<{{1}}<{{2}} carregarEstante>>;

function resumo(e: Estante): string {
  return ´§{e.dona}: §{e.livros.length} livros´;
}

function buscar(id: number): Livro | undefined;
function buscar(ids: number[]): {{3}};
function buscar(x: number | number[]): Livro | Livro[] | undefined {
  if (Array.isArray(x)) return livros.filter((l) => x.includes(l.id));
  return livros.find((l) => l.id === x);
}

console.log(resumo(await carregarEstante()));            // → Ana: 3 livros
console.log(buscar(2)?.titulo, buscar([1, 3]).length);   // → Quarto de Despejo 2`,
          answers: [['Awaited'], ['ReturnType'], ['typeof'], ['Livro[]', 'Array<Livro>']],
          explain: c`´typeof carregarEstante´ é o tipo da função; ´ReturnType´ dá a ´Promise<{ dona: string; livros: Livro[]; atualizadaEm: string }>´, e ´Awaited´ tira o objeto de dentro. Sem o ´typeof´, o ´tsc´ responde ´'carregarEstante' refers to a value, but is being used as a type here.´ Na sobrecarga, cada assinatura diz o retorno de um caso: ´buscar(2)´ é ´Livro | undefined´, por isso o ´?.´, e ´buscar([1, 3])´ é ´Livro[]´, com ´length´ direto. O Node apaga as duas assinaturas e roda a implementação.` },

        { id: 'ts-02-l3-q2', type: 'quiz', nivel: 2, lang: 'ts',
          refs: [R.utilitarios('Omit<Type, Keys>'), R.utilitarios('Pick<Type, Keys>'), R.utilitarios('ReturnType<Type>'), R.typeofTipo()],
          q: 'Cada uma das três linhas de baixo tem um engano. Qual delas passa no `tsc` sem erro?',
          code: c`interface Usuario {
  readonly id: number;
  nome: string;
  senha: string;
}

function criarUsuario(nome: string): Usuario {
  return { id: Date.now(), nome, senha: '' };
}

type SemSenha = Omit<Usuario, 'senah'>;
type SoNome = Pick<Usuario, 'nmoe'>;
type Criado = ReturnType<criarUsuario>;`,
          options: [
            'A do `ReturnType`: sem `typeof`, ele usa o nome da função como o tipo dela',
            'A do `Omit`: ele aceita qualquer texto, e o `SemSenha` fica com a `senha` dentro',
            'A do `Pick`: um nome que não é campo não pega nada, e o `SoNome` fica vazio, `{}`',
            'Nenhuma: as três param no `tsc`, cada uma com a sua mensagem de erro',
          ],
          answer: 1,
          explain: c`Só o ´Omit´ passa: ele aceita qualquer texto como nome, e tirar um campo que não existe não tira nada. O ´SemSenha´ é a ´Usuario´ inteira, com a ´senha´, e o engano só aparece mais longe, quando alguém conta que a senha não está lá. O ´Pick´ exige nomes de campo: ´Type '"nmoe"' does not satisfy the constraint 'keyof Usuario'.´ E ´criarUsuario´ é um valor, enquanto o ´ReturnType´ pede um tipo: ´'criarUsuario' refers to a value, but is being used as a type here. Did you mean 'typeof criarUsuario'?´ Com ´ReturnType<typeof criarUsuario>´, o tipo é ´Usuario´.` },

        { id: 'ts-02-l3-d1', type: 'desafio', nivel: 2, lang: 'ts',
          refs: [R.utilitarios('Record<Keys, Type>'), R.indexado(), R.objetos('Excess Property Checks'), R.tipos('Type Aliases')],
          prompt: c`O quadro do app mostra uma coluna por status, mesmo quando ela está vazia. Escreva ´porStatus(lista)´: ela recebe as tarefas e devolve um objeto com uma chave para cada status (´aberta´, ´fazendo´ e ´feita´), cada uma com a lista das tarefas daquele status, na ordem em que vieram. Um status sem tarefas fica com ´[]´.

Desta vez, a aba ´tarefas.ts´ só exporta a ´Tarefa´, como um tipo que vem de uma biblioteca: os status estão escritos dentro dela, sem um tipo com nome. O retorno é um ´Record´ com os status como chaves e ´Tarefa[]´ como valor, e as chaves saem do campo ´status´ da própria ´Tarefa´ (importe com ´import type´): nada de copiar os três status, nem de escrever as três colunas num tipo. As tarefas são as próprias da lista, e a lista recebida não muda.`,
          contexto: c`| Chamada | O que se espera |
|---|---|
| ´porStatus([t1, t2, t3])´, com ´t1´ e ´t3´ abertas e ´t2´ feita | ´{ aberta: [t1, t3], fazendo: [], feita: [t2] }´ |
| ´porStatus([])´ | ´{ aberta: [], fazendo: [], feita: [] }´ |

Os testes de tipo conferem que o retorno é ´Record<Tarefa['status'], Tarefa[]>´, coluna por coluna. Um tipo escrito à mão, com os três status ou com as três colunas, dá o mesmo tipo, e por isso um teste lê o seu código.`,
          dicas: [
            'O tipo de um campo sai do próprio tipo, com `Tipo[\'campo\']`, como o `T[K]` da lição 2. As chaves do quadro são o tipo do campo `status` da `Tarefa`.',
            'Comece com um objeto com as três chaves e uma lista vazia em cada uma, e percorra as tarefas pondo cada uma na lista do status dela: `grupos[t.status]`. Um `type` dá nome ao tipo do quadro, para usá-lo no retorno e no objeto.',
            'O objeto que começa com `[]` precisa de anotação: `const grupos: Record<Tarefa[\'status\'], Tarefa[]> = { … }`. Sem ela, ou com `satisfies`, cada `[]` fica `never[]`, e o `push` recusa a tarefa. Crie o objeto dentro da função, a cada chamada.',
          ],
          files: { 'tarefas.ts': TAREFA_TS },
          starter: c`import type { Tarefa } from './tarefas.ts';

function porStatus(lista) {
  // uma chave por status, cada uma com a lista das tarefas dele
}`,
          solution: c`import type { Tarefa } from './tarefas.ts';

// as chaves saem do campo status: um status novo na Tarefa vira uma coluna nova aqui
type Quadro = Record<Tarefa['status'], Tarefa[]>;

function porStatus(lista: Tarefa[]): Quadro {
  const grupos: Quadro = { aberta: [], fazendo: [], feita: [] };
  for (const t of lista) grupos[t.status].push(t);
  return grupos;
}`,
          tests: c`import * as $fs from 'node:fs';
import type { Tarefa as $Tarefa } from './tarefas.ts';

type $Status = $Tarefa['status'];

// porStatus devolve Record<Tarefa['status'], Tarefa[]>: uma chave para cada status, cada uma com uma lista de tarefas
type _retorno = Expect<Equal<ReturnType<typeof porStatus>, Record<$Status, $Tarefa[]>>>;

// o quadro tem uma chave para cada status, e nenhuma a mais
type _chaves = Expect<Equal<keyof ReturnType<typeof porStatus>, $Status>>;

// a coluna aberta é uma lista de tarefas (Tarefa[])
type _colunaAberta = Expect<Equal<ReturnType<typeof porStatus>['aberta'], $Tarefa[]>>;

// a coluna fazendo é uma lista de tarefas (Tarefa[])
type _colunaFazendo = Expect<Equal<ReturnType<typeof porStatus>['fazendo'], $Tarefa[]>>;

// a coluna feita é uma lista de tarefas (Tarefa[])
type _colunaFeita = Expect<Equal<ReturnType<typeof porStatus>['feita'], $Tarefa[]>>;

// Esta função só passa pelo tsc: ela nunca roda.

const $soOTscConfere = () => {
  // porStatus recebe uma lista de tarefas: uma lista de textos precisa dar erro
  // @ts-expect-error
  porStatus(['aberta']);
};

const $mostrar = (v: unknown): string => (v === undefined ? 'undefined' : JSON.stringify(v) ?? String(v));
const $mensagem = (e: unknown): string => String((e as { message?: unknown } | null)?.message ?? e);

const $TAREFAS: $Tarefa[] = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'aberta', prazo: '2026-12-10' },
  { id: 2, titulo: 'Revisar o PR do login', status: 'feita' },
  { id: 3, titulo: 'Comprar pão', status: 'aberta' },
];
const $STATUS: $Status[] = ['aberta', 'fazendo', 'feita'];

// O quadro da chamada anterior e as colunas dele: um quadro criado fora da função volta igual, com as tarefas de antes.
let $anterior: { quadro?: unknown; colunas: unknown[] } = { colunas: [] };

// Chama porStatus com uma cópia da lista, explica um erro que escapar dela e confere que a lista não mudou e que
// veio um objeto novo com as três colunas. Devolve a lista passada e o quadro.
const $agrupar = (original: $Tarefa[], qual: string): { lista: $Tarefa[]; q: Record<string, unknown> } => {
  ok(typeof porStatus === 'function', 'declare a função porStatus(lista)');
  const lista = structuredClone(original);
  const chamada = 'porStatus(' + qual + ')';
  let r: unknown;
  try {
    r = porStatus(lista);
  } catch (e) {
    let porque = '';
    if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe';
    else if (e instanceof TypeError && /reading 'push'|push is not a function/.test($mensagem(e))) porque = ': a coluna do status ainda não existia. Comece o objeto com as três chaves, cada uma com []';
    else if (e instanceof TypeError) porque = ': o código usou um valor que não é o esperado, como undefined';
    throw new Error(chamada + ' lançou um erro (' + $mensagem(e) + ')' + porque);
  }
  eq(lista, original, chamada + ' mudou a lista recebida: agrupe sem tirar nem mudar tarefas');
  if (r instanceof Map) throw new Error(chamada + ' devolveu um Map: aqui o quadro é um objeto, com uma chave por status (Record<Status, Tarefa[]>)');
  if (r === null || typeof r !== 'object' || Array.isArray(r)) throw new Error(chamada + ' precisa devolver um objeto com uma chave por status, e devolveu ' + $mostrar(r) + (r === undefined ? ' (faltou o return?)' : ''));
  const q = r as Record<string, unknown>;
  for (const s of $STATUS) {
    if (!Array.isArray(q[s])) throw new Error(chamada + ': a coluna ' + s + ' precisa ser uma lista, e é ' + $mostrar(q[s]) + (q[s] === undefined ? '. Um status sem tarefas fica com []: comece o objeto com as três chaves' : ''));
  }
  eq(Object.keys(q).sort(), [...$STATUS].sort(), chamada + ': as chaves do quadro são os três status, e nenhuma outra');
  const colunas = $STATUS.map((s) => q[s]);
  if (q === $anterior.quadro || colunas.some((col) => $anterior.colunas.includes(col))) throw new Error(chamada + ' devolveu o quadro da chamada anterior, ou as listas dele, com as tarefas de antes: crie o objeto com as colunas dentro da função, a cada chamada');
  $anterior = { quadro: q, colunas };
  return { lista, q };
};

const $ids = (v: unknown) => (Array.isArray(v) ? v.map((x) => (x as { id?: unknown } | null)?.id) : v);

test('cada status ganha a lista das tarefas dele, na ordem', () => {
  const { lista, q } = $agrupar($TAREFAS, 'tarefas');
  eq({ aberta: $ids(q.aberta), fazendo: $ids(q.fazendo), feita: $ids(q.feita) }, { aberta: [1, 3], fazendo: [], feita: [2] }, 'porStatus(tarefas), pelos ids das tarefas');
  const todas = [q.aberta, q.fazendo, q.feita].flat();
  ok(todas.every((t) => lista.includes(t as $Tarefa)), 'as colunas trazem cópias das tarefas: guarde as próprias tarefas da lista');
});

test('uma lista vazia dá as três colunas vazias', () => {
  const { q } = $agrupar([], '[]');
  eq(q, { aberta: [], fazendo: [], feita: [] }, 'porStatus([])');
});

test('cada chamada monta um quadro novo', () => {
  const a = $agrupar($TAREFAS, 'tarefas').q;
  const b = $agrupar([$TAREFAS[1]], '[tarefa 2]').q;
  ok(a !== b && a.aberta !== b.aberta, 'duas chamadas dividem o mesmo quadro: crie o objeto com as colunas dentro da função, a cada chamada');
  eq({ aberta: $ids(b.aberta), fazendo: $ids(b.fazendo), feita: $ids(b.feita) }, { aberta: [], fazendo: [], feita: [2] }, 'porStatus([tarefa 2]), depois de porStatus(tarefas): a segunda chamada não pode trazer tarefas da primeira');
});

${FONTE_DO_ALUNO}

test('o tipo do quadro sai da Tarefa', () => {
  const fonte = $fonte();
  ok(!/import\s+(type\s+)?\{[^}]*\bStatus\b[^}]*\}\s*from\s*['"]\.\/tarefas/.test(fonte), "a aba tarefas.ts, desta vez, não exporta um Status: tire o tipo do campo, com Tarefa['status']");
  // uma coluna tipada à mão num tipo (type, interface ou anotação), e não uma variável como const aberta: Tarefa[] = []
  ok(!/(?:^|[{;,])\s*(?:readonly\s+)?\b(?:aberta|fazendo|feita)\s*\??\s*:\s*(?:readonly\s+)?(?:Tarefa\s*\[\s*\]|Array\s*<\s*Tarefa\s*>)\s*(?:[;,}]|$)/m.test(fonte), "o código escreve as colunas à mão num tipo (como aberta: Tarefa[]): use Record<Tarefa['status'], Tarefa[]>, que tira as chaves do campo status. Um status novo na Tarefa entra sozinho no quadro");
  ok(!/['"](?:aberta|fazendo|feita)['"]\s*\|(?!\|)|(?<!\|)\|\s*['"](?:aberta|fazendo|feita)['"]/.test(fonte), "o código copia os status numa union (como 'aberta' | 'fazendo' | 'feita'): tire o tipo do campo, com Tarefa['status']. A cópia fica para trás quando a Tarefa ganha um status");
  ok(/\bRecord\s*<|\[\s*\w+\s+in\s+/.test(fonte), "tipe o quadro com Record<Tarefa['status'], Tarefa[]>: é o Record que garante uma coluna para cada status, e um status novo na Tarefa entra sozinho no quadro");
});

test('os grupos começam com listas anotadas', () => {
  const fonte = $fonte();
  ok(!/\bsatisfies\b/.test(fonte) || /\bas\s+(Tarefa\s*\[\s*\]|Array\s*<\s*Tarefa\s*>)/.test(fonte), "o satisfies mantém o tipo do valor: os [] continuam never[], e o push recusa a tarefa (é o erro com never no Tipos (tsc)). Anote o objeto: const grupos: Record<Tarefa['status'], Tarefa[]> = { aberta: [], fazendo: [], feita: [] }");
  ok(!/\b(?:const|let|var)\s+\w+\s*=\s*\{\s*(?:aberta|fazendo|feita)\s*:\s*\[\s*\]\s*[,}]/.test(fonte), "um array vazio sem anotação vira never[], e o push recusa a tarefa (é o erro com never no Tipos (tsc)). Anote o objeto: const grupos: Record<Tarefa['status'], Tarefa[]> = { aberta: [], fazendo: [], feita: [] }");
});`,
          explain: c`´Tarefa['status']´ é o tipo do campo, a union ´'aberta' | 'fazendo' | 'feita'´, tirada da própria ´Tarefa´: um status novo nela vira uma coluna a mais no ´Quadro´, e o ´tsc´ aponta o objeto que ficou sem ela. A anotação com o ´Record´ faz duas coisas no objeto que começa vazio: obriga as três chaves e dá aos ´[]´ o tipo ´Tarefa[]´, em que o ´push´ aceita a tarefa. ´grupos[t.status]´ compila porque o ´status´ é uma das chaves. Escrever ´Record<Tarefa['status'], Tarefa[]>´ no retorno e na anotação, sem o ´Quadro´, dá no mesmo, e um ´type Status = Tarefa['status']´ também; o que não serve é copiar os três status, que ficam para trás quando a ´Tarefa´ muda. O ´Map´ do ´agruparPor´, da lição 2, só tem as chaves que aparecem; o ´Record´ garante as três colunas, mesmo vazias.` },

        { id: 'ts-02-l3-d2', type: 'desafio', nivel: 3, lang: 'ts',
          refs: [R.utilitarios('Omit<Type, Keys>'), R.utilitarios('Partial<Type>'), R.objetos('Excess Property Checks'), R.objetos('readonly Properties')],
          prompt: c`Os formulários do app mandam quase-tarefas: o de criação manda tudo menos o ´id´, que quem dá é o servidor, e o de edição manda só os campos que mudaram. A partir da ´Tarefa´ da aba ´tarefas.ts´, sem copiar os campos, escreva:

- ´NovaTarefa´: a ´Tarefa´ sem o ´id´, com ´Omit´;
- ´AtualizacaoDeTarefa´: os campos da ´NovaTarefa´, todos opcionais;
- ´atualizar(t, mudancas)´: recebe uma ´Tarefa´ e uma ´AtualizacaoDeTarefa´ e devolve uma tarefa **nova**, com as mudanças aplicadas e o resto igual. A tarefa recebida não muda.

O ´id´ nunca muda. O tipo já recusa um ´{ id: 2 }´ escrito na chamada, mas as mudanças podem chegar num objeto montado antes, com um ´id´ além dos outros campos, e o ´tsc´ deixa passar, como na teoria. A tarefa devolvida fica com o ´id´ da tarefa recebida.`,
          contexto: c`| Chamada | O que se espera |
|---|---|
| ´atualizar(t, { status: 'feita' })´ | uma tarefa nova, igual à ´t´ com o ´status´ trocado |
| ´atualizar(t, { titulo: 'Ler', prazo: '2026-12-20' })´ | os dois campos trocados, o resto igual |
| ´atualizar(t, {})´ | uma tarefa nova, com os mesmos campos da ´t´ |
| ´atualizar(t, deFora)´, com ´deFora = { id: 99, titulo: 'Ler' }´ montado antes | o título trocado, e o ´id´ continua o da ´t´ |
| ´atualizar(t, { id: 2 })´ | erro de tipo: não há ´id´ na ´AtualizacaoDeTarefa´ |
| ´const nova: NovaTarefa = { titulo: 'Ler', status: 'aberta' }´ | compila; com um ´id´, erro de tipo |

Os testes de tipo conferem cada campo da ´NovaTarefa´ e da ´AtualizacaoDeTarefa´ e a assinatura de ´atualizar´. Uma ´NovaTarefa´ escrita à mão, campo por campo, dá o mesmo tipo que o ´Omit´, e por isso um teste procura o ´Omit<Tarefa, 'id'>´ (e o ´Partial´) no seu código. Os de execução conferem a tarefa devolvida, o ´id´ e que a ´t´ continua igual.`,
          dicas: [
            '`NovaTarefa` é a `Tarefa` menos um campo: `Omit`, com o nome do campo entre aspas. `AtualizacaoDeTarefa` deixa todos os campos da `NovaTarefa` opcionais: `Partial`.',
            '`atualizar` recebe `(t: Tarefa, mudancas: AtualizacaoDeTarefa)` e devolve `Tarefa`. A tarefa nova sai de um objeto literal com spread: primeiro os campos da tarefa, depois os das mudanças, que passam por cima.',
            'O `id` entra por último no objeto, com o valor da tarefa recebida (`id: t.id`): assim, um `id` que chegue nas mudanças fica por baixo dele. Nada de mexer na `t` nem de devolvê-la: o spread já monta um objeto novo.',
          ],
          files: { 'tarefas.ts': TIPOS_TS },
          starter: c`import type { Tarefa } from './tarefas.ts';

// Declare aqui a NovaTarefa e a AtualizacaoDeTarefa, a partir da Tarefa.

function atualizar(t, mudancas) {
  // uma tarefa nova, com as mudanças e o mesmo id
}`,
          solution: c`import type { Tarefa } from './tarefas.ts';

type NovaTarefa = Omit<Tarefa, 'id'>;
type AtualizacaoDeTarefa = Partial<NovaTarefa>;

function atualizar(t: Tarefa, mudancas: AtualizacaoDeTarefa): Tarefa {
  return { ...t, ...mudancas, id: t.id };
}`,
          tests: c`import * as $fs from 'node:fs';
import type { Status as $Status, Tarefa as $Tarefa } from './tarefas.ts';

// NovaTarefa tem o titulo, um texto
type _novaTitulo = Expect<Equal<NovaTarefa['titulo'], string>>;

// NovaTarefa tem o status, um Status
type _novaStatus = Expect<Equal<NovaTarefa['status'], $Status>>;

// NovaTarefa tem o prazo, um texto opcional (prazo?: string)
type _novaPrazo = Expect<Equal<NovaTarefa['prazo'], string | undefined>>;

// NovaTarefa não tem id: é a Tarefa sem ele, Omit<Tarefa, 'id'>
type _novaSemId = Expect<Equal<'id' extends keyof NovaTarefa ? true : false, false>>;

// NovaTarefa tem os campos da Tarefa, menos o id: { titulo: string; status: Status; prazo?: string }
type _formatoDaNova = Expect<Equal<NovaTarefa, { titulo: string; status: $Status; prazo?: string }>>;

// AtualizacaoDeTarefa tem o titulo opcional
type _atualizacaoTitulo = Expect<Equal<AtualizacaoDeTarefa['titulo'], string | undefined>>;

// AtualizacaoDeTarefa tem o status opcional
type _atualizacaoStatus = Expect<Equal<AtualizacaoDeTarefa['status'], $Status | undefined>>;

// AtualizacaoDeTarefa tem o prazo opcional
type _atualizacaoPrazo = Expect<Equal<AtualizacaoDeTarefa['prazo'], string | undefined>>;

// AtualizacaoDeTarefa não tem id (com Partial<Tarefa>, o id entraria, e opcional)
type _atualizacaoSemId = Expect<Equal<'id' extends keyof AtualizacaoDeTarefa ? true : false, false>>;

// AtualizacaoDeTarefa é a NovaTarefa com todos os campos opcionais: { titulo?: string; status?: Status; prazo?: string }
type _formatoDaAtualizacao = Expect<Equal<AtualizacaoDeTarefa, { titulo?: string; status?: $Status; prazo?: string }>>;

// atualizar recebe a tarefa e uma AtualizacaoDeTarefa
type _parametros = Expect<Equal<Parameters<typeof atualizar>, [t: $Tarefa, mudancas: AtualizacaoDeTarefa]>>;

// atualizar devolve uma Tarefa
type _retorno = Expect<Equal<ReturnType<typeof atualizar>, $Tarefa>>;

// Esta função só passa pelo tsc: ela nunca roda.

const $soOTscConfere = (t: $Tarefa) => {
  // uma NovaTarefa sem id compila
  const $nova: NovaTarefa = { titulo: 'Ler', status: 'aberta' };
  // uma NovaTarefa não tem id: escrever um precisa dar erro
  // @ts-expect-error
  const $comId: NovaTarefa = { id: 1, titulo: 'Ler', status: 'aberta' };
  // uma NovaTarefa precisa do título: sem ele, erro
  // @ts-expect-error
  const $semTitulo: NovaTarefa = { status: 'aberta' };
  // atualizar recusa um id escrito nas mudanças: o id da tarefa não muda
  // @ts-expect-error
  atualizar(t, { id: 2 });
  // atualizar recusa um status que não existe
  // @ts-expect-error
  atualizar(t, { status: 'arquivada' });
  return [$nova, $comId, $semTitulo];
};

const $mostrar = (v: unknown): string => (v === undefined ? 'undefined' : JSON.stringify(v) ?? String(v));
const $mensagem = (e: unknown): string => String((e as { message?: unknown } | null)?.message ?? e);

const $T: $Tarefa = { id: 7, titulo: 'Revisar o PR do login', status: 'fazendo', prazo: '2026-12-10' };
type $Mudancas = Partial<Omit<$Tarefa, 'id'>>;

// Chama atualizar com uma cópia da tarefa, explica um erro que escapar dela, confere que a tarefa recebida não
// mudou e que veio uma tarefa nova. Devolve a tarefa devolvida.
const $atualizar = (mudancas: $Mudancas, qual: string): Record<string, unknown> => {
  ok(typeof atualizar === 'function', 'declare a função atualizar(t, mudancas)');
  const t = structuredClone($T);
  const chamada = 'atualizar(t, ' + qual + ')';
  let r: unknown;
  try {
    r = atualizar(t, mudancas);
  } catch (e) {
    let porque = '';
    if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe';
    else if (e instanceof TypeError && /read.only|Cannot assign/.test($mensagem(e))) porque = ': o código tentou mudar um campo da tarefa recebida. Monte uma tarefa nova com o spread, sem mexer na t';
    else if (e instanceof TypeError) porque = ': o código usou um valor que não é o esperado, como undefined';
    throw new Error(chamada + ' lançou um erro (' + $mensagem(e) + ')' + porque);
  }
  eq(t, $T, chamada + ' mudou a tarefa recebida: monte uma tarefa nova com o spread ({ ...t, … }), sem mexer na t');
  ok(r !== t, chamada + ' devolveu a própria tarefa recebida: devolva uma tarefa nova');
  if (r === null || typeof r !== 'object' || Array.isArray(r)) throw new Error(chamada + ' precisa devolver a tarefa nova, um objeto, e devolveu ' + $mostrar(r) + (r === undefined ? ' (faltou o return?)' : ''));
  const v = r as Record<string, unknown>;
  for (const campo of ['id', 'titulo', 'status']) {
    if (!(campo in v)) throw new Error(chamada + ' devolveu ' + $mostrar(v) + ', sem o campo ' + campo + ': a tarefa nova começa com todos os campos da t ({ ...t }), e as mudanças vêm depois');
  }
  return v;
};

// A tarefa sem os campos undefined: { …, prazo: undefined } conta como sem prazo.
const $semUndefined = (v: Record<string, unknown>) => Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined));

// Confere a tarefa devolvida contra a esperada, explicando a ordem errada do spread.
const $conferir = (r: Record<string, unknown>, chamada: string, mudancas: Record<string, unknown>, esperada: object) => {
  const ignorada = Object.keys(mudancas).find((k) => k !== 'id' && r[k] === ($T as unknown as Record<string, unknown>)[k] && mudancas[k] !== r[k]);
  if (ignorada) throw new Error(chamada + ': o campo ' + ignorada + ' continuou ' + $mostrar(r[ignorada]) + ', e as mudanças pedem ' + $mostrar(mudancas[ignorada]) + '. No spread, quem vem depois passa por cima: ponha o ...mudancas depois do ...t');
  eq($semUndefined(r), esperada, chamada);
};

test('aplica as mudanças numa tarefa nova, e o resto continua igual', () => {
  $conferir($atualizar({ status: 'feita' }, "{ status: 'feita' }"), "atualizar(t, { status: 'feita' })", { status: 'feita' }, { ...$T, status: 'feita' });
  const mudancas = { titulo: 'Ler o capítulo 3', prazo: '2026-12-20' };
  $conferir($atualizar(mudancas, "{ titulo: 'Ler o capítulo 3', prazo: '2026-12-20' }"), "atualizar(t, { titulo: 'Ler o capítulo 3', prazo: '2026-12-20' })", mudancas, { ...$T, ...mudancas });
});

test('sem mudanças, uma tarefa nova com os mesmos campos', () => {
  $conferir($atualizar({}, '{}'), 'atualizar(t, {})', {}, $T);
});

test('o id não muda, nem quando chega nas mudanças', () => {
  // um objeto montado antes, como o que viria de um formulário: o tsc não reclama do id a mais
  const deFora = { id: 99, titulo: 'Ler o capítulo 3' };
  const r = $atualizar(deFora, '{ id: 99, titulo: …, montado antes }');
  if (r.id === 99) throw new Error("atualizar(t, deFora), com deFora = { id: 99, titulo: 'Ler o capítulo 3' } montado antes, devolveu o id 99: o tsc só barra o id escrito na chamada, e o ...mudancas passou por cima do id. Ponha id: t.id depois do ...mudancas");
  eq(r.id, $T.id, 'atualizar(t, deFora): o id continua o da t');
  $conferir(r, 'atualizar(t, deFora)', deFora, { ...$T, titulo: 'Ler o capítulo 3' });
});

${FONTE_DO_ALUNO}

test('a NovaTarefa sai da Tarefa com Omit, e a AtualizacaoDeTarefa com Partial', () => {
  const fonte = $fonte();
  const omitido = /\bOmit\s*<\s*Tarefa\s*,\s*['"]([^'"]*)['"]\s*>/.exec(fonte)?.[1];
  if (omitido !== undefined && omitido !== 'id') throw new Error("o Omit<Tarefa, '" + omitido + "'> não tira o id: o Omit aceita qualquer nome, sem conferir, e um nome que não é campo da Tarefa não tira nada. Escreva Omit<Tarefa, 'id'>");
  ok(/\b(type\s+NovaTarefa\s*=|interface\s+NovaTarefa\s+extends)\s*Omit\s*<\s*Tarefa\s*,\s*['"]id['"]\s*>/.test(fonte), "declare a NovaTarefa com type NovaTarefa = Omit<Tarefa, 'id'>: escrita à mão, ou com Pick dos outros campos, ela dá o mesmo tipo hoje, e fica para trás quando a Tarefa ganhar um campo");
  ok(/\b(type\s+AtualizacaoDeTarefa\s*=|interface\s+AtualizacaoDeTarefa\s+extends)\s*Partial\s*</.test(fonte), 'declare a AtualizacaoDeTarefa com Partial, a partir da NovaTarefa (type AtualizacaoDeTarefa = Partial<NovaTarefa>): escrita à mão, ela fica para trás quando a Tarefa mudar');
});`,
          explain: c`O ´Omit´ tira o ´id´ do tipo, e o ´Partial´ deixa o resto opcional: um campo novo na ´Tarefa´ aparece nos dois sem mexer em nada. ´Partial<Omit<Tarefa, 'id'>>´ direto no parâmetro dá o mesmo tipo da ´AtualizacaoDeTarefa´. No objeto, a ordem decide: ´...t´ primeiro, ´...mudancas´ por cima e ´id: t.id´ por último, porque o tipo some quando o código roda, e um ´id´ que venha num objeto montado antes passaria. Um ´structuredClone(t)´ seguido de ´Object.assign´ com as mudanças e o ´id´ também passa; ´Object.assign(t, mudancas)´ não, porque muda a tarefa recebida.` },
      ],
    },
  ],
  project: {
    id: 'ts-02-p',
    title: 'Utilitários tipados de tarefas',
    brief: c`Escreva funções genéricas (´agruparPor´, ´atualizar´, ´buscarPorId´) e tipos derivados (´NovaTarefa´, ´AtualizacaoDeTarefa´) a partir de ´Tarefa´, sem copiar campos à mão.

Continue o projeto do módulo Tipos, interfaces e narrowing, na mesma pasta ´tarefas-tipadas´: os tipos, a ´lerTarefa´, a ´carregarTarefas´ (que devolve um ´Resultado´) e o resumo de lá continuam valendo, e este projeto acrescenta o que está na estrutura de baixo. Como lá, o Node roda o ´.ts´ direto (´node src/main.ts´), e quem confere os tipos é o ´npx tsc´. Os testes de tipo dos desafios também servem no seu projeto: o ´src/tipos.teste.ts´ declara o ´Equal´ e o ´Expect´ e confere as suas funções, sem rodar nada. Rode ´npx tsc´ até não sobrar erro, e então ´node src/main.ts´. Quando terminar, cole os arquivos novos e os que mudaram na entrega desta página, um depois do outro, cada um com o nome dele num comentário.`,
    starter: c`tarefas-tipadas/          a pasta do projeto anterior
  src/
    tipos.ts            + NovaTarefa, AtualizacaoDeTarefa e Quadro
    tarefas.ts          lerTarefa e carregarTarefas, como estão + criarTarefa e atualizar
    resumo.ts           porStatus passa a devolver um Quadro
    utilitarios.ts      novo: filtrar, buscarPorId e agruparPor, para qualquer lista
    tipos.teste.ts      novo: os testes de tipo (o tsc confere; não roda)
    main.ts             mostra o que as funções novas devolvem

// ── src/tipos.teste.ts: o começo ──
import type { Tarefa } from './tipos.ts';
import { agruparPor, buscarPorId } from './utilitarios.ts';

type Equal<X, Y> = (<T>() => T extends X ? 1 : 2) extends (<T>() => T extends Y ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

declare const tarefas: Tarefa[];

const porPrazo = agruparPor(tarefas, 'prazo');
type _porPrazo = Expect<Equal<typeof porPrazo, Map<string | undefined, Tarefa[]>>>;

// @ts-expect-error: a Tarefa não tem dono
agruparPor(tarefas, 'dono');`,
    requirements: [
      '`src/tipos.ts` passa a exportar os tipos derivados, sem copiar campo nenhum: `NovaTarefa` (`Omit<Tarefa, \'id\'>`), `AtualizacaoDeTarefa` (`Partial<NovaTarefa>`) e `Quadro` (`Record<Status, Tarefa[]>`); o `porStatus` do `src/resumo.ts` devolve um `Quadro`, com o objeto das colunas anotado (`const grupos: Quadro = { aberta: [], fazendo: [], feita: [] }`)',
      '`src/utilitarios.ts` exporta `type Criterio<T> = (item: T) => boolean`, `filtrar<T>(lista: T[], criterio: Criterio<T>): T[]`, `buscarPorId<T extends { id: number }>(lista: T[], id: number): T | undefined` e `agruparPor<T, K extends keyof T>(lista: T[], chave: K): Map<T[K], T[]>`, que servem para qualquer lista e devolvem o tipo dos itens que entraram',
      '`src/tarefas.ts` passa a exportar `criarTarefa(id: number, dados: NovaTarefa): Tarefa` e `atualizar(t: Tarefa, mudancas: AtualizacaoDeTarefa): Tarefa`, as duas devolvendo uma tarefa nova; a `atualizar` mantém o `id` da tarefa recebida, mesmo que um `id` chegue nas mudanças num objeto montado antes',
      '`src/tipos.teste.ts` confere com `Expect<Equal<…>>`: `agruparPor(tarefas, \'prazo\')` é `Map<string | undefined, Tarefa[]>`, `buscarPorId(tarefas, 1)` é `Tarefa | undefined`, `filtrar(tarefas, (t) => t.status === \'feita\')` é `Tarefa[]` e `NovaTarefa` não tem `id`; e, com `// @ts-expect-error`, que `agruparPor(tarefas, \'dono\')` e `atualizar(t, { id: 2 })` não compilam',
      '`src/main.ts` tira o tipo do que a `carregarTarefas` devolve com `Awaited<ReturnType<typeof carregarTarefas>>`, sem escrever o `Resultado` de novo, e o usa no parâmetro de uma função `mostrar`, que decide pelo `ok`; no caso de sucesso, ela mostra quantas tarefas há em cada coluna do `porStatus`, as datas de prazo com quantas tarefas cada uma (do `agruparPor`) e uma tarefa atualizada com `atualizar` ao lado da original, que continua igual',
      '`npx tsc` termina sem nenhum erro, e o código não tem `any` (nem escrito nem implícito) nem `as`, fora o `as const`; `node src/main.ts` roda',
    ],
    stretch: [
      'Acrescente `responsavel?: string` à `Tarefa` e confira que `NovaTarefa`, `AtualizacaoDeTarefa` e `Quadro` acompanham sem mudar nada, e que `agruparPor(tarefas, \'responsavel\')` já funciona, com chaves `string | undefined`',
      'Uma sobrecarga `buscar(id: number): Tarefa | undefined` e `buscar(ids: number[]): Tarefa[]`, com um teste de tipo para cada assinatura',
      'Um `ordenarPor<T, K extends keyof T>(lista: T[], chave: K): T[]` que devolve uma lista nova ordenada pelo campo, sem mudar a recebida (o `sort` muda o array em que é chamado; o `toSorted` devolve um novo)',
      'Uma `salvarTarefas(caminho: string, tarefas: Tarefa[]): Promise<void>` com o `writeFile` do `node:fs/promises`, e um `main.ts` que carrega, atualiza uma tarefa com `atualizar` e salva a lista de volta',
    ],
  },
});
