// Conferido em 2026-12-03: handbook do TypeScript (The Basics, Everyday Types, Object Types, Narrowing, Type Inference,
// Indexed Access Types, Enums, Modules) e as notas das versões 3.4 (as const), 4.9 (satisfies; in com campo que o tipo
// não lista) e 5.8 (erasableSyntaxOnly), também pelo Context7 (microsoft/typescript-website).
// Conferido no tsc 7.0.2 do projeto, com as opções do runner (strict, nodenext, verbatimModuleSyntax, erasableSyntaxOnly):
// - as mensagens citadas na teoria e nas explicações saem iguais (TS2551 do toUppercase, TS7006, TS2540, TS2741,
//   TS2353, TS2322 do 'concluida', TS2367, TS18048, TS18046, TS18047, TS2322 do never, TS2339 do Resultado, TS2345 do
//   includes, TS2551 do satisfies, TS2741 do satisfies, TS1294, TS1484, TS2578);
// - inferência: let → string, const → o literal, [1, 2, 3] → number[], o retorno de um objeto montado sem anotação
//   sai { id: number; titulo: string; feita: boolean; tags: never[] }, e { ok: false } sem anotação vira ok: boolean;
//   JSON.parse devolve any; interface e type com os mesmos campos são o mesmo tipo para o Equal; o readonly conta,
//   prazo?: string e prazo?: string | undefined são iguais; (typeof LISTA)[number] de uma lista as const é a union;
// - narrowing: os ifs em sequência (in + typeof) estreitam cada campo, e não o objeto (devolver o json não compila).
// Conferido no Node 24.22: o Node roda um .ts com erro de tipo (até quebrar quando roda); enum para com
// ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX; import { Tarefa } de um tipo para com "does not provide an export named 'Tarefa'";
// as const e readonly não travam nada quando o código roda.
import { c, defineModule } from '../../helpers.ts';
import { tsdoc } from '../../refs.ts';

const R = {
  basico: tsdoc('2/basic-types.html', 'The Basics'),
  tipos: tsdoc('2/everyday-types.html', 'Everyday Types'),
  objetos: tsdoc('2/objects.html', 'Object Types'),
  inferencia: tsdoc('type-inference.html', 'Type Inference'),
  narrowing: tsdoc('2/narrowing.html', 'Narrowing'),
  funcoes: tsdoc('2/functions.html', 'More on Functions'),
  generics: tsdoc('2/generics.html', 'Generics'),
  indexado: tsdoc('2/indexed-access-types.html', 'Indexed Access Types'),
  typeofTipo: tsdoc('2/typeof-types.html', 'Typeof Type Operator'),
  enums: tsdoc('enums.html', 'Enums'),
  modulos: tsdoc('2/modules.html', 'Modules'),
  ts34: tsdoc('release-notes/typescript-3-4.html', 'TypeScript 3.4 (as const)'),
  ts49: tsdoc('release-notes/typescript-4-9.html', 'TypeScript 4.9 (satisfies)'),
  ts58: tsdoc('release-notes/typescript-5-8.html', 'TypeScript 5.8 (erasableSyntaxOnly)'),
};

// ─────────────────────────── Arquivos dos exercícios ───────────────────────────

// O Status e a Tarefa da lição 2 em diante.
const STATUS_E_TAREFA = c`type Status = 'aberta' | 'fazendo' | 'feita';

interface Tarefa {
  readonly id: number;
  titulo: string;
  status: Status;
  prazo?: string;
}`;

// A lerTarefa da lição 2 (a solução do segundo desafio dela), com a função que confere o status.
const EH_STATUS = c`function ehStatus(valor: unknown): valor is Status {
  return valor === 'aberta' || valor === 'fazendo' || valor === 'feita';
}`;
const LER_TAREFA = c`function lerTarefa(json: unknown): Tarefa | null {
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
}`;

// Lição 3, segundo desafio (buscarTarefa): os tipos e a lerTarefa num arquivo só deles.
const TAREFAS_TS = c`// tarefas.ts: os tipos do app e a lerTarefa da lição 2
export type Status = 'aberta' | 'fazendo' | 'feita';

export interface Tarefa {
  readonly id: number;
  titulo: string;
  status: Status;
  prazo?: string;
}

${EH_STATUS}

// Confere um dado de fora (o JSON de uma resposta): uma Tarefa nova, só com os campos dela, ou null.
export ${LER_TAREFA}
`;

export default defineModule({
  id: 'ts-01', num: 1, tecnologia: 'ts',
  title: 'Tipos, interfaces e narrowing',
  summary: 'Descrever o formato dos seus dados e deixar o editor apontar o erro antes de rodar.',
  goals: [
    c`Descrever os dados do app com ´interface´ e ´type´, com campos opcionais e ´readonly´, sabendo o que o ´tsc´ confere e o que não confere quando o código roda`,
    c`Tratar cada caso de uma union com narrowing (´typeof´, ´in´, ´===´ e a conferência de ´null´), até o ´never´ de um ´switch´ completo`,
    c`Receber dado de fora como ´unknown´ e conferir campo a campo antes de usar`,
    c`Modelar sucesso e falha com ´Resultado<T>´, e listas e configurações com ´as const´ e ´satisfies´, no lugar do ´enum´`,
  ],
  lessons: [
    // ─────────────────────────────── Lição 1 ───────────────────────────────
    {
      id: 'ts-01-l1', title: 'Descrever dados com tipos', minutes: 30,
      refs: [R.basico(), R.tipos(), R.objetos('Property Modifiers'), R.inferencia()],
      theory: c`
Um erro de digitação como ´tarefa.titulo.toUppercase()´ só aparece no JavaScript quando a linha roda, às vezes na frente de quem usa o app. O TypeScript é o JavaScript com tipos: você descreve o formato dos dados, e o ´tsc´, o compilador do TypeScript, aponta o erro no editor, antes de rodar.

´´´ts
const tarefa = { id: 1, titulo: 'Comprar pão', feita: false };
tarefa.titulo.toUppercase();
´´´

O ´tsc´ responde:

´´´
Property 'toUppercase' does not exist on type 'string'. Did you mean 'toUpperCase'?
´´´

As mensagens do ´tsc´ vêm em inglês, e é assim que você vai vê-las no editor e no terminal. Nos desafios da trilha, a mensagem original aparece com uma explicação em português ao lado.

### O que o ´tsc´ confere, e o que não confere

Os tipos existem para o ´tsc´ e para o editor. Quando o código roda, eles somem: o Node 24 roda um arquivo ´.ts´ apagando os tipos (*type stripping*) e **não confere nada**. Um arquivo com erro de tipo roda do mesmo jeito, e pode quebrar, ou não, quando a linha do erro rodar. Quem avisa é o ´tsc´, que o editor roda o tempo todo e que você roda no terminal antes de rodar o programa.

Duas consequências:

- O ´tsc´ só conhece o que está escrito no código. Um JSON que chega de uma API pode ter qualquer formato, e dizer que ele é uma tarefa não muda o que chegou. Conferir dado de fora é assunto da próxima lição.
- Tudo o que é do TypeScript precisa sumir sem deixar buraco: ´const titulo: string = 'x'´ vira ´const titulo = 'x'´. Por isso, alguns recursos antigos do TypeScript, que geram código, não rodam no Node. A lição 3 mostra o principal deles, o ´enum´.

### Tipos básicos

´´´ts
let titulo: string = 'Comprar pão';
let minutos: number = 15;
let feita: boolean = false;
let tags: string[] = ['casa', 'mercado'];   // um array de textos (Array<string> é o mesmo)
´´´

Num parâmetro, o tipo vem depois do nome; o do retorno, depois dos parênteses:

´´´ts
function duracao(minutos: number, pausa: boolean): string {
  return pausa ? ´§{minutos + 5} min´ : ´§{minutos} min´;
}
´´´

Sem o tipo, o parâmetro vira ´any´, o tipo que aceita qualquer coisa e desliga a conferência. Com o ´strict´ ligado, como nesta trilha e na maioria dos projetos, isso é erro: ´Parameter 'minutos' implicitly has an 'any' type.´

### O formato de um objeto: ´interface´ ou ´type´

´´´ts
interface Tarefa {
  readonly id: number;
  titulo: string;
  feita: boolean;
  tags: string[];
  prazo?: string;
}
´´´

O mesmo formato também se escreve com ´type´, com um ´=´ antes das chaves: ´type Tarefa = { readonly id: number; titulo: string; … };´. Para descrever um objeto, as duas formas servem, e o ´tsc´ confere igual. As diferenças:

| | ´interface´ | ´type´ |
|---|---|---|
| Descreve um objeto | sim | sim |
| Dá nome a uma union, como a do status na próxima lição | não | sim |
| Estende outro tipo | ´interface Urgente extends Tarefa { … }´ | ´type Urgente = Tarefa & { … }´ |
| Declarada de novo com o mesmo nome | junta os campos das duas | erro: o nome já existe |

O handbook do TypeScript sugere ´interface´ para objetos, até você precisar de algo que só o ´type´ faz. Muitos projetos usam só ´type´: o que vale é seguir o padrão do projeto.

Uma ´Tarefa´ é só um tipo: ela não existe quando o código roda, e não dá para escrever ´Tarefa.titulo´ nem ´new Tarefa()´.

### Opcional e ´readonly´

- ´prazo?: string´: o campo pode faltar. Lido, o tipo dele é ´string | undefined´ (um texto ou ´undefined´), e o ´tsc´ obriga a conferir antes de usar, como mostra a próxima lição.
- ´readonly id: number´: o ´tsc´ recusa ´tarefa.id = 2´ com ´Cannot assign to 'id' because it is a read-only property.´ É uma trava só do ´tsc´: quando o código roda, o objeto é um objeto comum.

Um objeto anotado com ´Tarefa´ é conferido campo a campo:

´´´ts
const t: Tarefa = { id: 1, titulo: 'Comprar pão', tags: [] };
// Property 'feita' is missing in type '{ id: number; titulo: string; tags: never[]; }' but required in type 'Tarefa'.

const u: Tarefa = { id: 2, titulo: 'Ler', feita: false, tags: [], prioridade: 'alta' };
// Object literal may only specify known properties, and 'prioridade' does not exist in type 'Tarefa'.
´´´

### Inferência: quando anotar

O TypeScript deduz o tipo pelo valor, e na maior parte do código você não escreve tipo nenhum:

´´´ts
let titulo = 'Comprar pão';   // string
const fixo = 'Comprar pão';   // 'Comprar pão': uma const não muda, então o tipo é o próprio texto
const numeros = [1, 2, 3];    // number[]
´´´

Anote em três lugares:

1. **Parâmetros.** O TypeScript não adivinha o que alguém vai passar para a função.
2. **O retorno, quando ele precisa ser um tipo seu.** Sem anotação, uma função que devolve ´{ id, titulo, feita: false, tags: [] }´ tem o retorno deduzido do objeto: ´{ id: number; titulo: string; feita: boolean; tags: never[] }´. Sem o ´readonly´, sem o ´prazo´, e o ´[]´ vira ´never[]´, um array em que nada cabe. Com ´: Tarefa´ no retorno, o ´tsc´ confere o objeto contra o tipo, e um campo que falta vira erro ali mesmo, e não longe dali.
3. **Listas e objetos que começam vazios**, como ´const tarefas: Tarefa[] = []´: o valor inicial não diz o que vai entrar.

No resto, deixe deduzir: ´const total: number = tarefas.length´ só repete o que o TypeScript já sabe.

### Como os desafios conferem os tipos

Nos desafios de TypeScript, os testes conferem os tipos antes de rodar o código, com duas ferramentas:

´´´ts
// criarTarefa devolve uma Tarefa
type _retorno = Expect<Equal<ReturnType<typeof criarTarefa>, Tarefa>>;

// criarTarefa recusa um número no título
// @ts-expect-error
criarTarefa(42);
´´´

- ´Expect<Equal<A, B>>´ só compila quando ´A´ e ´B´ são exatamente o mesmo tipo. ´ReturnType<typeof criarTarefa>´ quer dizer "o tipo que ´criarTarefa´ devolve".
- ´// @ts-expect-error´ diz que a linha de baixo **precisa** dar erro de tipo. Se ela compilar, o ´tsc´ reclama da própria marcação, com ´Unused '@ts-expect-error' directive.´, e isso quer dizer que o seu tipo aceitou o que devia recusar.

No resultado, ´Tipos (tsc)´ vem primeiro, com uma linha por erro: onde ele está (´seu-codigo.ts:3:5´ ou ´testes.ts:2:15´), o comentário do teste, a explicação e a mensagem original. Em **Ver os testes**, as linhas têm número.
`,
      exercises: [
        { id: 'ts-01-l1-x1', type: 'exemplo', nivel: 1, lang: 'ts',
          refs: [R.objetos('readonly Properties'), R.basico('Erased Types'), R.tipos('Interfaces')],
          prompt: c`Uma ´Tarefa´ descrita com ´interface´ e uma função que a cria. No fim, duas linhas que o ´tsc´ recusa, marcadas com ´// @ts-expect-error´ e a mensagem dele num comentário: a marcação deixa o arquivo compilar mesmo assim. Repare no que o Node faz com elas. Clique em **Executar no Node** para conferir.`,
          code: c`interface Tarefa {
  readonly id: number;
  titulo: string;
  feita: boolean;
  tags: string[];
  prazo?: string;
}

function criarTarefa(id: number, titulo: string): Tarefa {
  return { id, titulo, feita: false, tags: [] };
}

const tarefa = criarTarefa(1, 'Comprar pão');
tarefa.tags.push('mercado');
console.log(tarefa.titulo.toUpperCase(), tarefa.tags);
console.log(tarefa.prazo);

// O tsc recusa as duas linhas abaixo; a marcação diz que o erro é de propósito.
// @ts-expect-error: Type 'number' is not assignable to type 'string'.
tarefa.titulo = 42;
// @ts-expect-error: Cannot assign to 'id' because it is a read-only property.
tarefa.id = 2;

// Quando o código roda, os tipos já sumiram: o Node fez as duas mudanças.
console.log(tarefa.titulo, tarefa.id);`,
          output: `COMPRAR PÃO [ 'mercado' ]
undefined
42 2`,
          explain: c`O ´: Tarefa´ no retorno faz o ´tsc´ conferir o objeto que ´criarTarefa´ monta: o ´prazo´ pode faltar, porque é opcional, e por isso ele sai ´undefined´. O ´tags.push´ passa, porque ´readonly´ trava só o campo marcado. As duas últimas mudanças são erros de tipo, e mesmo assim o Node as fez: ele apaga os tipos e roda o que sobrou. Quem barra o erro é o ´tsc´, antes de rodar.` },

        { id: 'ts-01-l1-q1', type: 'quiz', nivel: 1, lang: 'ts',
          refs: [R.tipos('Differences Between Type Aliases and Interfaces'), R.tipos('Type Aliases')],
          q: 'As duas declarações abaixo descrevem a mesma tarefa. O que é verdade sobre elas?',
          code: c`interface Tarefa {
  readonly id: number;
  titulo: string;
  prazo?: string;
}

type TarefaT = {
  readonly id: number;
  titulo: string;
  prazo?: string;
};`,
          options: [
            'A `interface` também é conferida quando o código roda; o `type` só existe para o editor',
            'Só a `interface` aceita `readonly` e campo opcional; no `type`, o `?` é erro de sintaxe',
            'O `tsc` confere as duas do mesmo jeito; para dar nome a uma union de textos, só o `type` serve',
            'O `type` cria um valor que existe no código, e dá para ler `TarefaT.titulo` como num objeto',
          ],
          answer: 2,
          explain: c`Para descrever um objeto, ´interface´ e ´type´ dão no mesmo: os dois aceitam ´readonly´ e ´?´, e um objeto com os mesmos campos serve para os dois. Nenhum existe quando o código roda: o Node apaga os dois, e não há ´TarefaT.titulo´ para ler. A diferença que aparece no dia a dia é a union, como ´'aberta' | 'feita'´, que só o ´type´ consegue nomear.` },

        { id: 'ts-01-l1-s1', type: 'saida', nivel: 2, lang: 'ts',
          refs: [R.tipos('any'), R.basico('Erased Types')],
          prompt: 'Um texto que chegou de uma API, convertido e anotado como `Tarefa`. O código compila sem erro. O que aparece na saída, linha por linha?',
          dicas: ['O `JSON.parse` devolve `any`, que cabe em qualquer tipo: o `tsc` aceita a anotação sem conferir nada. Quando roda, vale o que está no texto.'],
          code: c`interface Tarefa {
  id: number;
  titulo: string;
  feita: boolean;
}

// o texto que chegou da API
const texto = '{"id": "7", "titulo": "Comprar pão"}';
const tarefa: Tarefa = JSON.parse(texto);

console.log(tarefa.titulo);
console.log(tarefa.id + 1);
console.log(tarefa.feita ? 'feita' : 'aberta');
console.log(typeof tarefa.id);`,
          answer: `Comprar pão
71
aberta
string`,
          hint: c`No texto, o ´id´ está entre aspas, e o ´feita´ nem aparece.`,
          explain: c`O ´any´ do ´JSON.parse´ desliga a conferência: para o ´tsc´, ´tarefa.id´ é ´number´, mas o que chegou foi o texto ´"7"´, e ´"7" + 1´ junta os dois em ´71´. O ´feita´ não veio, então é ´undefined´, que no ´if´ conta como falso. O tipo é uma promessa que o ´tsc´ não tem como conferir num dado de fora. A próxima lição mostra o que fazer: receber como ´unknown´ e conferir campo a campo.` },

        { id: 'ts-01-l1-g1', type: 'lacuna', nivel: 2, lang: 'ts',
          refs: [R.objetos('readonly Properties'), R.objetos('Optional Properties'), R.tipos('Arrays'), R.tipos('Return Type Annotations')],
          prompt: 'Cada tarefa do app recebe comentários. Complete o tipo `Comentario` e a anotação do retorno de `comentar`.',
          contexto: c`O ´id´ não pode mudar depois de criado, ´autor´ é um texto, ´mencoes´ é a lista dos nomes citados no comentário e ´editadoEm´ é um texto que só existe depois de uma edição. ´comentar´ anota o retorno, para o ´tsc´ conferir o objeto montado contra o ´Comentario´. A saída é a do comentário no fim do código.`,
          dicas: [
            'As lacunas seguem a ordem da teoria: a trava do `id`, o tipo de um texto, o de uma lista de textos, a marca de campo opcional e a anotação do retorno.',
            'Um campo que só pode ser lido leva uma palavra antes do nome. Uma lista de textos é o tipo do texto seguido de colchetes.',
            'O opcional é um ponto de interrogação colado no nome, antes dos dois-pontos. O retorno vem depois dos parênteses dos parâmetros: dois-pontos e o nome do tipo.',
          ],
          code: c`interface Comentario {
  {{0}} id: number;
  autor: {{1}};
  texto: string;
  mencoes: {{2}};
  editadoEm{{3}} string;
}

function comentar(id: number, autor: string, texto: string){{4}} {
  return { id, autor, texto, mencoes: [] };
}

const comentario = comentar(1, 'Ana', 'Comprei o pão');
console.log(comentario.autor + ':', comentario.texto, comentario.editadoEm);   // → Ana: Comprei o pão undefined`,
          answers: [['readonly'], ['string'], ['string[]', 'Array<string>'], ['?:'], [': Comentario']],
          explain: c`O ´readonly´ faz o ´tsc´ recusar ´comentario.id = 2´, e o ´?´ deixa o ´editadoEm´ faltar: lido, ele é ´string | undefined´, e por isso sai ´undefined´. Com ´: Comentario´ no retorno, o objeto montado em ´comentar´ é conferido contra o tipo. Sem a anotação, o retorno seria deduzido do objeto, com ´mencoes: never[]´ e sem o ´readonly´.` },

        { id: 'ts-01-l1-q2', type: 'quiz', nivel: 2, lang: 'ts',
          refs: [R.inferencia(), R.tipos('Return Type Annotations')],
          q: 'Sem anotação no retorno, que tipo o TypeScript deduz para o que `criarTarefa` devolve?',
          code: c`interface Tarefa {
  readonly id: number;
  titulo: string;
  feita: boolean;
  tags: string[];
}

function criarTarefa(id: number, titulo: string) {
  return { id, titulo, feita: false, tags: [] };
}`,
          options: [
            '`Tarefa`: o objeto tem os mesmos campos, então o TypeScript usa o tipo que já existe',
            '`{ id: number; titulo: string; feita: boolean; tags: never[] }`: o tipo sai do próprio objeto',
            '`any`: sem anotação no retorno, o `tsc` não confere o que a função devolve',
            '`{ id: number; titulo: string; feita: false; tags: string[] }`: cada valor vira o tipo mais exato',
          ],
          answer: 1,
          explain: c`O TypeScript não procura um tipo seu que combine: ele deduz o tipo do objeto que a função monta. Num objeto, o ´false´ vira ´boolean´, porque o campo pode mudar depois, e o ´[]´ vazio vira ´never[]´, porque nada diz o que entraria nele. O ´readonly´ da ´Tarefa´ também fica de fora. Por isso vale anotar ´: Tarefa´ no retorno: o ´tsc´ confere o objeto contra o tipo, e o ´[]´ vira ´string[]´.` },

        { id: 'ts-01-l1-d1', type: 'desafio', nivel: 3, lang: 'ts',
          refs: [R.tipos('Interfaces'), R.objetos('readonly Properties'), R.objetos('Optional Properties'), R.tipos('Return Type Annotations')],
          prompt: c`O app guarda tarefas assim: ´{ id: 1, titulo: 'Comprar pão', feita: false, tags: [] }´, às vezes com um ´prazo´ (´'2026-12-10'´). Tipe o código:

- complete o tipo ´Tarefa´ (a ´interface´ do código inicial; com ´type´ também serve): ´id´ é um número que não muda depois de criado (´readonly´), ´titulo´ é um texto, ´feita´ é verdadeiro ou falso, ´tags´ é uma lista de textos e ´prazo´ é um texto opcional;
- escreva ´criarTarefa(titulo)´: ela recebe o título, um texto, e devolve uma ´Tarefa´ nova, com ´feita: false´, sem tags e sem prazo, e com o próximo ´id´ (o primeiro é 1, depois 2, e assim por diante).`,
          contexto: c`| Chamada | O que se espera |
|---|---|
| ´criarTarefa('Comprar pão')´ | ´{ id: 1, titulo: 'Comprar pão', feita: false, tags: [] }´ |
| ´criarTarefa('Ler')´, logo depois | a mesma forma, com o ´id´ seguinte |
| ´criarTarefa(42)´ | erro de tipo: o título é um texto |
| ´tarefa.id = 5´ | erro de tipo: o ´id´ é ´readonly´ |

Os testes conferem os tipos com ´Expect<Equal<…>>´ e ´@ts-expect-error´, como no fim da teoria, e depois rodam o código. No resultado, ´Tipos (tsc)´ vem primeiro, com uma linha por erro.`,
          dicas: [
            'Comece pelo tipo: um campo por linha, com o nome, dois-pontos e o tipo. O `readonly` vai antes do nome do `id`, e o `?` depois do nome do `prazo`.',
            'O parâmetro `titulo` precisa de um tipo, e o retorno de `criarTarefa` também: sem a anotação, o retorno é deduzido do objeto e sai sem o `readonly` e sem o `prazo`, e o teste de tipo do retorno falha.',
            'O contador fica fora da função, como o `proximoId` do código inicial: a função monta o objeto com `id: proximoId++`, o título recebido, `feita: false` e `tags: []`, e o devolve. Com `: Tarefa` no retorno, o `tsc` confere esse objeto.',
          ],
          starter: c`interface Tarefa {
  // um campo por linha: o nome, dois-pontos e o tipo
}

let proximoId = 1;

function criarTarefa(titulo) {
  // devolva a tarefa nova, com o próximo id
}`,
          solution: c`interface Tarefa {
  readonly id: number;
  titulo: string;
  feita: boolean;
  tags: string[];
  prazo?: string;
}

let proximoId = 1;

function criarTarefa(titulo: string): Tarefa {
  return { id: proximoId++, titulo, feita: false, tags: [] };
}`,
          tests: c`// Tarefa tem o id, um número (number)
type _campoId = Expect<Equal<Tarefa['id'], number>>;

// Tarefa tem o titulo, um texto (string)
type _campoTitulo = Expect<Equal<Tarefa['titulo'], string>>;

// Tarefa tem o feita, verdadeiro ou falso (boolean)
type _campoFeita = Expect<Equal<Tarefa['feita'], boolean>>;

// Tarefa tem as tags, uma lista de textos (string[])
type _campoTags = Expect<Equal<Tarefa['tags'], string[]>>;

// Tarefa tem o prazo, um texto opcional (prazo?: string)
type _campoPrazo = Expect<Equal<Tarefa['prazo'], string | undefined>>;

// Tarefa tem só esses cinco campos, com o id readonly e o prazo opcional (?)
type _formatoDaTarefa = Expect<Equal<Tarefa, { readonly id: number; titulo: string; feita: boolean; tags: string[]; prazo?: string }>>;

// criarTarefa recebe só o título, um texto
type _parametros = Expect<Equal<Parameters<typeof criarTarefa>, [titulo: string]>>;

// criarTarefa devolve uma Tarefa: anote o retorno com : Tarefa (deduzido, ele sai sem o readonly e sem o prazo)
type _retorno = Expect<Equal<ReturnType<typeof criarTarefa>, Tarefa>>;

// As linhas desta função só passam pelo tsc: ela nunca roda.

const $soOTscConfere = (tarefa: Tarefa) => {
  // criarTarefa recusa um número no título
  // @ts-expect-error
  criarTarefa(42);
  // o id de uma Tarefa é readonly: trocar o id precisa dar erro
  // @ts-expect-error
  tarefa.id = 5;
  // uma Tarefa não aceita um campo que o tipo não tem, como prioridade
  // @ts-expect-error
  const extra: Tarefa = { id: 1, titulo: 'Ler', feita: false, tags: [], prioridade: 'alta' };
  return extra;
};

const $mostrar = (v: unknown): string => JSON.stringify(v) ?? String(v);
const $mensagem = (e: unknown): string => String((e as { message?: unknown } | null)?.message ?? e);

// Chama criarTarefa(titulo) e explica em português um erro que escapar dela.
const $criar = (titulo: string): Record<string, unknown> => {
  ok(typeof criarTarefa === 'function', 'declare a função criarTarefa(titulo)');
  let t: unknown;
  try {
    t = criarTarefa(titulo);
  } catch (e) {
    let porque = '';
    if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe. Confira se o contador de ids está declarado fora da função e escrito igual';
    else if (e instanceof TypeError) porque = ': o código usou um valor que não é o esperado, como undefined';
    throw new Error('criarTarefa(' + $mostrar(titulo) + ') lançou um erro (' + $mensagem(e) + ')' + porque);
  }
  ok(t !== null && typeof t === 'object' && !Array.isArray(t), 'criarTarefa(' + $mostrar(titulo) + ') precisa devolver a tarefa, um objeto, e devolveu ' + $mostrar(t) + (t === undefined ? ' (faltou o return?)' : ''));
  return t as Record<string, unknown>;
};

test('criarTarefa monta a tarefa nova: feita false, sem tags e sem prazo', () => {
  const t = $criar('Comprar pão');
  ok(typeof t.id === 'number', 'o id da tarefa precisa ser um número, e veio ' + $mostrar(t.id));
  eq(t.id, 1, 'a primeira tarefa tem o id 1: comece o contador em 1 (ou em 0, com o ++ antes do nome) e tire do código qualquer chamada de criarTarefa fora da função, que gastaria um id antes dos testes');
  ok(t.prazo === undefined, 'a tarefa nova vem sem prazo, e veio com o prazo ' + $mostrar(t.prazo));
  const { id, prazo, ...resto } = t;
  eq(resto, { titulo: 'Comprar pão', feita: false, tags: [] }, 'a tarefa nova tem o título recebido, feita false e tags []');
});

test('cada tarefa ganha o id seguinte e a própria lista de tags', () => {
  const a = $criar('Ler o capítulo');
  const b = $criar('Correr');
  eq(b.id, Number(a.id) + 1, 'a segunda tarefa precisa do id seguinte ao da primeira: guarde o próximo id numa variável fora da função e some 1 a cada tarefa');
  ok(a.tags !== b.tags, 'as duas tarefas dividem a mesma lista de tags: crie um [] novo a cada tarefa, senão a tag de uma aparece na outra');
});`,
          explain: c`O tipo descreve o que toda tarefa tem, e as anotações de ´criarTarefa´ fazem o ´tsc´ conferir as duas pontas: quem chama passa um texto, e o objeto montado é uma ´Tarefa´. Escrever o tipo com ´type Tarefa = { … }´ dá no mesmo, e ´Array<string>´ é o mesmo que ´string[]´. Sem a anotação do retorno, o código roda igual, mas o tipo deduzido perde o ´readonly´ e o ´prazo´, e o ´tsc´ deixaria passar uma troca de ´id´ que a ´Tarefa´ proíbe.` },
      ],
    },

    // ─────────────────────────────── Lição 2 ───────────────────────────────
    {
      id: 'ts-01-l2', title: 'Unions e narrowing', minutes: 40,
      refs: [R.tipos('Union Types'), R.tipos('Literal Types'), R.narrowing(), R.funcoes('unknown')],
      theory: c`
A ´Tarefa´ da lição 1 tinha ´feita: boolean´. O app ganhou um terceiro estado, "fazendo", e um ´boolean´ só guarda dois. Um ´status: string´ guardaria os três, mas aceitaria qualquer texto, inclusive ´'fieta'´.

### Union de literais

´´´ts
type Status = 'aberta' | 'fazendo' | 'feita';

interface Tarefa {
  readonly id: number;
  titulo: string;
  status: Status;
  prazo?: string;
}
´´´

O ´|´ se lê "ou": um ´Status´ é um desses três textos, e nenhum outro. O editor completa os três, e um erro de digitação para no ´tsc´:

´´´ts
tarefa.status = 'concluida';
// Type '"concluida"' is not assignable to type 'Status'.

if (tarefa.status === 'concluida') { … }
// This comparison appears to be unintentional because the types 'Status' and '"concluida"' have no overlap.
´´´

A union também junta tipos diferentes: ´string | number´, ´Tarefa | null´. O ´prazo?: string´ é, na leitura, um ´string | undefined´.

### Narrowing: o ´if´ estreita o tipo

Numa union, o ´tsc´ só deixa usar o que vale para todos os tipos dela. Para usar o resto, confira qual é com um ´if´: dentro dele, o TypeScript sabe o tipo exato. Isso se chama *narrowing* (estreitar).

´´´ts
function minutos(valor: string | number): number {
  if (typeof valor === 'number') return valor;   // aqui, number
  return Number.parseInt(valor, 10);             // aqui, só sobrou string
}
´´´

| Conferência | O que ela separa | Exemplo |
|---|---|---|
| ´typeof´ | texto, número, boolean, objeto | ´typeof valor === 'string'´ |
| ´===´ e ´!==´ | um valor exato, ´null´ ou ´undefined´ | ´t.prazo !== undefined´, ´s === 'feita'´ |
| ´in´ | um objeto que tem aquele campo | ´'erro' in resposta´ |
| o próprio valor no ´if´ | tira ´null´ e ´undefined´ (e também ´''´ e ´0´) | ´if (t.prazo)´ |

O ´in´ separa objetos de formatos diferentes:

´´´ts
function mostrar(r: Tarefa | { erro: string }): string {
  if ('erro' in r) return 'falhou: ' + r.erro;   // aqui, { erro: string }
  return r.titulo;                               // aqui, Tarefa
}
´´´

Um ´return´ dentro do ´if´ estreita o resto da função: depois de ´if (t.prazo === undefined) return 'sem prazo';´, o ´t.prazo´ das linhas de baixo é ´string´.

### "possibly undefined"

Um campo opcional, ou o resultado de um ´find´, pode não ter valor, e o ´tsc´ não deixa esquecer:

´´´ts
const achada = tarefas.find((t) => t.id === id);   // Tarefa | undefined
console.log(achada.titulo);
// 'achada' is possibly 'undefined'.
´´´

Não é implicância: se nenhuma tarefa tiver o id, ´achada.titulo´ lança ´TypeError´ quando roda. Resolva com o que você já conhece do JavaScript:

- ´if (achada === undefined) return null;´ antes de usar;
- ´achada?.titulo´, que dá ´undefined´ em vez de lançar;
- ´achada?.titulo ?? 'sem título'´, com um valor padrão.

Existe também o ´achada!.titulo´: o ´!´ diz "confie, não é undefined". Ele só cala o ´tsc´: se o valor faltar, o ´TypeError´ volta quando o código roda.

### ´unknown´ para o que vem de fora

O ´JSON.parse´ devolve ´any´, e ´any´ desliga o ´tsc´: aceita qualquer uso e cabe em qualquer tipo. Foi assim que, na saída da lição 1, um ´id´ texto passou por ´number´. Para dado de fora (um JSON, uma resposta de API, o ´localStorage´), use ´unknown´: ele recebe qualquer valor, mas não deixa usar nenhum sem conferir.

´´´ts
const dados: unknown = JSON.parse(texto);
dados.titulo;
// 'dados' is of type 'unknown'.

if (typeof dados === 'object' && dados !== null && 'titulo' in dados && typeof dados.titulo === 'string') {
  console.log(dados.titulo.toUpperCase());   // aqui, dados.titulo é string
}
´´´

A ordem importa: ´typeof null´ também é ´'object'´, então o ´dados !== null´ vem antes do ´in´. Sem ele, o ´tsc´ avisa com ´'dados' is possibly 'null'.´, e, quando roda, ´'titulo' in null´ lança ´TypeError´.

Cada conferência estreita um campo, e não o objeto inteiro: depois de conferir ´id´, ´titulo´ e ´status´, o ´dados´ ainda não é uma ´Tarefa´ para o ´tsc´. Para ter uma, monte um objeto novo com os campos conferidos: ´{ id: dados.id, titulo: dados.titulo, status: dados.status }´.

### Uma função que estreita: ´valor is Status´

Uma conferência que se repete pode virar função. O retorno ´valor is Status´ diz ao ´tsc´ que, quando a função devolve ´true´, o valor é um ´Status´:

´´´ts
function ehStatus(valor: unknown): valor is Status {
  return valor === 'aberta' || valor === 'fazendo' || valor === 'feita';
}

if (ehStatus(dados.status)) { … }   // aqui, Status
´´´

O ´tsc´ confia na função sem conferir o corpo dela: um ´return true´ ali seria uma mentira que ninguém pega.

### Todo caso tratado: ´never´ no ´default´

Imagine que cada tarefa também tem uma prioridade, ´type Prioridade = 'baixa' | 'media' | 'alta'´, e que a lista ordena as tarefas pelo peso dela. Num ´switch´ sobre a ´Prioridade´, cada ´case´ tira um valor da union. Depois dos três, não sobra nenhum: no ´default´, o tipo é ´never´, o tipo sem valor nenhum. Guardar o valor numa variável ´never´ transforma isso numa conferência:

´´´ts
function peso(p: Prioridade): number {
  switch (p) {
    case 'baixa':
      return 1;
    case 'media':
      return 2;
    case 'alta':
      return 3;
    default: {
      const nunca: never = p;
      throw new Error('prioridade desconhecida: ' + nunca);
    }
  }
}
´´´

Se alguém acrescentar ´'urgente'´ à ´Prioridade´ e esquecer este ´switch´, o ´default´ passa a receber ´'urgente'´, e o ´tsc´ aponta a linha com ´Type '"urgente"' is not assignable to type 'never'.´ Sem a variável ´never´, um ´default´ que só lança roda igual, mas o ´tsc´ não avisa de nada: o erro só aparece quando uma tarefa urgente chegar. O ´throw´ cobre o que o ´tsc´ não vê: um valor inválido que chegou por um dado mal conferido.
`,
      exercises: [
        { id: 'ts-01-l2-x1', type: 'exemplo', nivel: 1, lang: 'ts',
          refs: [R.narrowing('Equality narrowing'), R.narrowing('The in operator narrowing'), R.funcoes('unknown')],
          prompt: c`Três funções que estreitam o tipo antes de usar: o prazo opcional, o ´find´ que pode não achar e um JSON que entra como ´unknown´. Clique em **Executar no Node** para conferir.`,
          code: c`${STATUS_E_TAREFA}

const tarefas: Tarefa[] = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'aberta', prazo: '2026-12-10' },
  { id: 2, titulo: 'Comprar pão', status: 'feita' },
];

// prazo é string | undefined: o if separa os dois casos
function prazoCurto(t: Tarefa): string {
  if (t.prazo === undefined) return 'sem prazo';
  return t.prazo.slice(8, 10) + '/' + t.prazo.slice(5, 7);   // aqui, string
}

// find devolve Tarefa | undefined
function tituloDe(id: number): string {
  const achada = tarefas.find((t) => t.id === id);
  return achada?.titulo ?? '(não existe)';
}

// o JSON entra como unknown e só é usado depois de conferido
function lerTitulo(texto: string): string | null {
  const dados: unknown = JSON.parse(texto);
  if (typeof dados === 'object' && dados !== null && 'titulo' in dados && typeof dados.titulo === 'string') {
    return dados.titulo;
  }
  return null;
}

console.log(tarefas.map(prazoCurto));
console.log(tituloDe(2), '|', tituloDe(9));
console.log(lerTitulo('{"titulo": "Ler"}'), lerTitulo('{"titulo": 7}'), lerTitulo('null'));`,
          output: `[ '10/12', 'sem prazo' ]
Comprar pão | (não existe)
Ler null null`,
          explain: c`Em ´prazoCurto´, o ´return´ do ´if´ deixa só o caso ´string´ para a linha de baixo, e o ´slice´ passa no ´tsc´. Em ´tituloDe´, o ´?.´ e o ´??´ tratam o ´undefined´ do ´find´ sem lançar. Em ´lerTitulo´, cada parte do ´if´ estreita mais um pouco: objeto, não ´null´, tem ´titulo´, e o ´titulo´ é texto. Um ´titulo´ número e o JSON ´null´ não passam, e a função devolve ´null´.` },

        { id: 'ts-01-l2-q1', type: 'quiz', nivel: 1, lang: 'ts',
          refs: [R.narrowing('Truthiness narrowing'), R.tipos('null and undefined')],
          q: "O `tsc` recusa a última linha de `tituloDe` com `'achada' is possibly 'undefined'.` Por quê?",
          code: c`const tarefas: Tarefa[] = [{ id: 1, titulo: 'Comprar pão', status: 'aberta' }];

function tituloDe(id: number): string {
  const achada = tarefas.find((t) => t.id === id);
  return achada.titulo;
}`,
          options: [
            'O `find` devolve `Tarefa | undefined`: se nenhuma tarefa tiver o id, `achada` é `undefined`',
            'Falta anotar a variável: com `const achada: Tarefa = …`, o `tsc` passa a saber que é uma tarefa',
            'O `tsc` não sabe o que a lista `tarefas` guarda e trata `achada` como `any`, que ele não deixa usar',
            'O `titulo` é um campo opcional da `Tarefa`, e por isso pode faltar em qualquer tarefa da lista',
          ],
          answer: 0,
          explain: c`O ´find´ devolve ´undefined´ quando nenhum item passa, e o tipo diz isso: ´Tarefa | undefined´. Ler ´.titulo´ de ´undefined´ lançaria ´TypeError´ quando o código rodasse. Anotar ´achada: Tarefa´ não resolve, só muda o erro (´Type 'Tarefa | undefined' is not assignable to type 'Tarefa'.´). A lista está anotada como ´Tarefa[]´, e o ´titulo´ não é opcional. A correção é tratar o caso que falta: ´if (achada === undefined) return '(não existe)';´ ou ´achada?.titulo ?? '(não existe)'´.` },

        { id: 'ts-01-l2-g1', type: 'lacuna', nivel: 2, lang: 'ts',
          refs: [R.tipos('Union Types'), R.narrowing('typeof type guards'), R.narrowing('The in operator narrowing'), R.funcoes('unknown')],
          prompt: 'Complete a union do status e as conferências que estreitam cada tipo.',
          contexto: c`´Status´ é um dos três textos. Cada função confere antes de usar: ´prazoCurto´ trata o prazo que falta, ´minutos´ aceita número ou texto, ´mostrar´ separa o erro da tarefa, e o JSON entra com o tipo que obriga a conferir. O código preenchido compila no ´tsc´.`,
          dicas: [
            'As lacunas seguem a teoria: o símbolo da union, a comparação com `undefined`, o operador que diz o tipo de um valor, o que confere se um objeto tem um campo e o tipo seguro para dado de fora.',
            'Depois do primeiro `if` de `prazoCurto`, o `t.prazo` precisa ser `string`: o `if` devolve quando ele é exatamente `undefined`.',
            'O tipo do dado de fora não é o `any`: é o que obriga a conferir antes de usar, e por isso o `if` de baixo existe.',
          ],
          code: c`type Status = 'aberta' {{0}} 'fazendo' | 'feita';

interface Tarefa {
  titulo: string;
  status: Status;
  prazo?: string;
}

function prazoCurto(t: Tarefa): string {
  if (t.prazo {{1}} undefined) return 'sem prazo';
  return t.prazo.slice(5);   // aqui, t.prazo é string
}

function minutos(valor: string | number): number {
  if ({{2}} valor === 'number') return valor;
  return Number.parseInt(valor, 10);
}

function mostrar(r: Tarefa | { erro: string }): string {
  if ('erro' {{3}} r) return 'falhou: ' + r.erro;
  return r.titulo;
}

const dados: {{4}} = JSON.parse('{"titulo": 7}');
if (typeof dados === 'object' && dados !== null && 'titulo' in dados) {
  console.log(typeof dados.titulo);   // → number
}`,
          answers: [['|'], ['===', '=='], ['typeof'], ['in'], ['unknown']],
          explain: c`O ´|´ monta a union de textos. O ´=== undefined´ com ´return´ deixa só ´string´ para a linha de baixo; ´typeof´ separa número de texto, e ´in´ separa o objeto de erro da tarefa. Com ´unknown´, o ´tsc´ só deixa ler ´dados.titulo´ depois das conferências do ´if´; com ´any´, deixaria sem conferir nada.` },

        { id: 'ts-01-l2-d1', type: 'desafio', nivel: 2, lang: 'ts',
          refs: [R.narrowing('Exhaustiveness checking'), R.narrowing('The never type'), R.tipos('Literal Types')],
          prompt: c`A lista do app mostra um rótulo para cada status. Escreva ´rotuloDoStatus(s)´:

| ´s´ | O rótulo |
|---|---|
| ´'aberta'´ | ´'A fazer'´ |
| ´'fazendo'´ | ´'Em andamento'´ |
| ´'feita'´ | ´'Concluída'´ |

Use um ´switch´ com um ´case´ por status e um ´default´ que guarda o status numa variável ´never´, como na teoria: assim, um status novo no ´Status´ que fique sem rótulo vira erro do ´tsc´. Esse ´default´ também lança um ´Error´ com a mensagem ´status desconhecido: <s>´, para um status inválido que chegue por um dado mal conferido.`,
          contexto: c`| Chamada | O que se espera |
|---|---|
| ´rotuloDoStatus('fazendo')´ | ´'Em andamento'´ |
| ´rotuloDoStatus('Feita')´ | erro de tipo: ´'Feita'´, com maiúscula, não é um ´Status´ |
| um ´'arquivada'´ que veio de um JSON | lança ´Error('status desconhecido: arquivada')´ |

O ´Status´ já está no código. Os testes conferem que ele continua com os três textos, que ´rotuloDoStatus´ recebe um ´Status´ e devolve ´string´, e o rótulo de cada um. Como a variável ´never´ não muda o que a função faz quando roda, um teste a procura no seu código.`,
          dicas: [
            'Comece pelos tipos: o parâmetro é um `Status`, e o retorno, `string`. Com o retorno anotado, o `tsc` avisa quando algum caminho da função termina sem `return`.',
            'Um `case` por status, cada um com o seu `return`. Depois do terceiro, não sobra valor possível para `s`: no `default`, o tipo dele é `never`.',
            'No `default`, entre chaves, guarde `s` numa `const` com o tipo `never` (o `tsc` só aceita quando não sobra status sem `case`) e lance um `Error` com `status desconhecido: ` e o status.',
          ],
          starter: c`type Status = 'aberta' | 'fazendo' | 'feita';

function rotuloDoStatus(s) {
  switch (s) {
    case 'aberta':
      return 'A fazer';
  }
}`,
          solution: c`type Status = 'aberta' | 'fazendo' | 'feita';

function rotuloDoStatus(s: Status): string {
  switch (s) {
    case 'aberta':
      return 'A fazer';
    case 'fazendo':
      return 'Em andamento';
    case 'feita':
      return 'Concluída';
    default: {
      const nunca: never = s;
      throw new Error('status desconhecido: ' + nunca);
    }
  }
}`,
          tests: c`import * as $fs from 'node:fs';

// Status continua com os três textos: 'aberta', 'fazendo' e 'feita'
type _textosDoStatus = Expect<Equal<Status, 'aberta' | 'fazendo' | 'feita'>>;

// rotuloDoStatus recebe um Status: anote o parâmetro, (s: Status)
type _parametro = Expect<Equal<Parameters<typeof rotuloDoStatus>, [s: Status]>>;

// rotuloDoStatus devolve um texto: anote o retorno, : string
type _retorno = Expect<Equal<ReturnType<typeof rotuloDoStatus>, string>>;

// Esta função só passa pelo tsc: ela nunca roda.

const $soOTscConfere = () => {
  // rotuloDoStatus recusa um texto que não é um Status, como 'Feita'
  // @ts-expect-error
  rotuloDoStatus('Feita');
};

const $mostrar = (v: unknown): string => JSON.stringify(v) ?? String(v);
const $mensagem = (e: unknown): string => String((e as { message?: unknown } | null)?.message ?? e);

// Chama rotuloDoStatus com um texto qualquer: o status inválido chega como chegaria de um JSON mal conferido.
const $chamar = (s: string): { valor?: unknown; erro?: unknown } => {
  ok(typeof rotuloDoStatus === 'function', 'declare a função rotuloDoStatus(s)');
  const deFora: unknown = s;
  try {
    return { valor: rotuloDoStatus(deFora as Status) };
  } catch (erro) {
    return { erro };
  }
};

test('cada status tem o seu rótulo', () => {
  const esperados: [string, string][] = [['aberta', 'A fazer'], ['fazendo', 'Em andamento'], ['feita', 'Concluída']];
  for (const [s, rotulo] of esperados) {
    const r = $chamar(s);
    const chamada = "rotuloDoStatus('" + s + "')";
    if ('erro' in r) {
      const msg = $mensagem(r.erro);
      if (msg.startsWith('status desconhecido')) throw new Error(chamada + ' lançou o erro do default (' + msg + "): falta um case para '" + s + "'. Com o never no default, o tsc também aponta o status sem case");
      if (r.erro instanceof ReferenceError) throw new Error(chamada + ' lançou um ReferenceError (' + msg + '): o código usa um nome que não existe');
      throw new Error(chamada + ' lançou um erro (' + msg + '): só um status fora da lista lança');
    }
    ok(r.valor !== undefined, chamada + " devolveu undefined: falta um case com return para '" + s + "' (com o retorno anotado como string, o tsc aponta o caminho sem return)");
    eq(r.valor, rotulo, chamada);
  }
});

test('um status fora da lista lança um Error com o status', () => {
  const r = $chamar('arquivada');
  const quando = "com 'arquivada', um status que só chega por um dado mal conferido, ";
  ok('erro' in r, quando + 'rotuloDoStatus devolveu ' + $mostrar(r.valor) + ' em vez de lançar: no default, depois do never, lance um Error com a mensagem status desconhecido: e o status');
  ok(r.erro instanceof Error, quando + 'rotuloDoStatus lançou ' + $mostrar(r.erro) + ', e não um Error: use throw new Error(…)');
  eq($mensagem(r.erro), 'status desconhecido: arquivada', quando + 'a mensagem do erro');
});

// O seu código, sem os comentários: a variável never não muda o que a função faz quando roda, só aparece no código.
const $fonte = (): string =>
  $fs.readFileSync(new URL('./seu-codigo.ts', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

test('o default guarda o status numa variável never', () => {
  ok(/:\s*never\b/.test($fonte()), 'falta a variável never no default: guarde o status nela, como em const nunca: never = s, antes do throw. Sem ela, o código roda igual, mas um status novo no Status que fique sem case não vira erro do tsc');
});`,
          explain: c`Cada ´case´ tira um valor da union, e no ´default´ o ´s´ é ´never´: a atribuição ´const nunca: never = s´ só compila porque os três foram tratados. Acrescente ´'arquivada'´ ao ´Status´ e o ´tsc´ aponta essa linha, lembrando do rótulo que falta. Uma sequência de ´if´ com ´return´ e a mesma ´const nunca: never = s´ no fim também passa, e uma função ´assertNever(x: never)´ chamada no ´default´ dá no mesmo. Um ´default´ que só lança roda igual, mas não avisa de nada quando o ´Status´ cresce: por isso o último teste procura o ´never´ no código. E um ´default´ que devolve um texto qualquer esconde o status inválido.` },

        { id: 'ts-01-l2-d2', type: 'desafio', nivel: 3, lang: 'ts',
          refs: [R.funcoes('unknown'), R.narrowing('The in operator narrowing'), R.narrowing('Using type predicates'), R.ts49('Unlisted Property Narrowing with the in Operator')],
          prompt: c`A API do app manda tarefas em JSON, e nem sempre como o combinado: um campo que falta, um ´id´ que veio como texto, um status que não existe. Escreva ´lerTarefa(json)´, que recebe o JSON já convertido, como ´unknown´ (ninguém conferiu ainda), e devolve:

- uma ´Tarefa´ **nova**, só com os campos da ´Tarefa´, quando o dado é um objeto com ´id´ número, ´titulo´ texto, ´status´ um dos três do ´Status´ e, se vier, ´prazo´ texto;
- ´null´ em qualquer outro caso: ´null´, um array, um texto, um campo que falta ou que tem o tipo errado.

Campos a mais no JSON não atrapalham: a tarefa devolvida fica sem eles. Os tipos ´Status´ e ´Tarefa´ já estão no código. Um ´return json as Tarefa´ compila, mas não confere nada, e os testes mandam dados errados.`,
          contexto: c`| ´json´ (depois do ´JSON.parse´) | O que ´lerTarefa´ devolve |
|---|---|
| ´{ id: 1, titulo: 'Comprar pão', status: 'aberta' }´ | essa tarefa, num objeto novo |
| o mesmo, com ´prazo: '2026-12-10'´ | a tarefa com o prazo |
| o mesmo, com ´dono: 'Ana'´ | a tarefa, sem o ´dono´ |
| ´{ id: '1', titulo: 'Comprar pão', status: 'aberta' }´ | ´null´: o ´id´ veio como texto |
| ´{ id: 1, status: 'aberta' }´ | ´null´: falta o ´titulo´ |
| ´{ id: 1, titulo: 'Comprar pão', status: 'arquivada' }´ | ´null´: não é um ´Status´ |
| o mesmo da primeira linha, com ´prazo: 20261210´ ou ´prazo: null´ | ´null´: quando vem, o prazo é texto |
| ´null´, ´[]´, ´'Comprar pão'´ | ´null´ |

Os testes passam cada caso por ´JSON.parse´, como chegaria da API, e conferem os tipos: ´lerTarefa´ recebe ´unknown´ e devolve ´Tarefa | null´. Conferem também que o JSON recebido continua igual depois da chamada, e que a tarefa devolvida é outro objeto, e não o próprio JSON.`,
          dicas: [
            'O parâmetro é `unknown`, e o retorno, `Tarefa | null`. Comece descartando o que não é objeto: `typeof` e a conferência de `null`, nessa ordem.',
            'Para cada campo, `in` e depois `typeof` (ou `===`, no status), devolvendo `null` no primeiro que falhar. Uma função `ehStatus(valor: unknown): valor is Status` deixa a conferência do status legível.',
            'Devolver o próprio `json` não compila: o narrowing estreitou cada campo, e não o objeto. Monte a tarefa nova com os campos conferidos (`json.id`, `json.titulo`…) e acrescente o `prazo` só quando ele vier e for texto.',
          ],
          starter: c`${STATUS_E_TAREFA}

function lerTarefa(json) {
  // confira o que chegou e devolva uma Tarefa nova, ou null
}`,
          solution: c`${STATUS_E_TAREFA}

${EH_STATUS}

${LER_TAREFA}`,
          tests: c`// Status continua com os três textos: 'aberta', 'fazendo' e 'feita'
type _textosDoStatus = Expect<Equal<Status, 'aberta' | 'fazendo' | 'feita'>>;

// Tarefa continua como veio: o id é um número
type _campoId = Expect<Equal<Tarefa['id'], number>>;

// Tarefa continua como veio: o titulo é um texto
type _campoTitulo = Expect<Equal<Tarefa['titulo'], string>>;

// Tarefa continua como veio: o status é um Status, e não uma string qualquer
type _campoStatus = Expect<Equal<Tarefa['status'], Status>>;

// Tarefa continua como veio: o prazo é um texto opcional (prazo?: string)
type _campoPrazo = Expect<Equal<Tarefa['prazo'], string | undefined>>;

// Tarefa continua como veio: só esses quatro campos, com o id readonly e o prazo opcional
type _formatoDaTarefa = Expect<Equal<Tarefa, { readonly id: number; titulo: string; status: Status; prazo?: string }>>;

// lerTarefa recebe unknown, porque ninguém conferiu o JSON ainda (com any, o tsc deixaria de conferir)
type _parametro = Expect<Equal<Parameters<typeof lerTarefa>, [json: unknown]>>;

// lerTarefa devolve Tarefa | null
type _retorno = Expect<Equal<ReturnType<typeof lerTarefa>, Tarefa | null>>;

const $mostrar = (v: unknown): string => JSON.stringify(v) ?? String(v);
const $mensagem = (e: unknown): string => String((e as { message?: unknown } | null)?.message ?? e);
const $valida = '{"id": 1, "titulo": "Comprar pão", "status": "aberta"}';

// O último JSON passado à lerTarefa: a tarefa devolvida precisa ser outro objeto.
let $ultimoJson: unknown;

// Passa o texto por JSON.parse, como chegaria da API, e chama lerTarefa, explicando um erro que escapar dela.
// Confere também que a lerTarefa não mexeu no JSON recebido.
const $ler = (texto: string): unknown => {
  ok(typeof lerTarefa === 'function', 'declare a função lerTarefa(json)');
  const json: unknown = JSON.parse(texto);
  const copia: unknown = structuredClone(json);
  $ultimoJson = json;
  let r: unknown;
  try {
    r = lerTarefa(json);
  } catch (e) {
    const msg = $mensagem(e);
    let porque = '';
    if (e instanceof TypeError && /Cannot use 'in' operator/.test(msg)) porque = ": o in só funciona com objeto. Antes dele, confira typeof json === 'object' e json !== null (typeof null também é 'object')";
    else if (e instanceof TypeError) porque = ': o código leu um campo de um valor que não é objeto. Confira o tipo antes de ler';
    else if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe';
    throw new Error('lerTarefa(' + texto + ') lançou um erro (' + msg + ')' + porque + '. Para dado inválido, devolva null');
  }
  eq(json, copia, 'lerTarefa mudou o JSON recebido (' + texto + '): confira os campos sem mexer nele, e monte a tarefa num objeto novo');
  return r;
};

// A tarefa devolvida não pode ser o próprio JSON (nem com os campos a mais apagados).
const $objetoNovo = (r: unknown, texto: string) => {
  ok(r !== $ultimoJson, 'lerTarefa(' + texto + ') devolveu o próprio json: devolva uma tarefa nova, e não o próprio json, montada só com os campos conferidos');
};

// A tarefa sem os campos undefined: { …, prazo: undefined } conta como sem prazo.
const $semUndefined = (v: unknown): unknown =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined)) : v;

// Uma entrada válida: lerTarefa devolve a tarefa esperada.
const $aceita = (texto: string, esperada: object) => {
  const r = $ler(texto);
  ok(r !== null, 'lerTarefa(' + texto + ') devolveu null, e é uma tarefa válida');
  ok(typeof r === 'object' && !Array.isArray(r), 'lerTarefa(' + texto + ') precisa devolver a tarefa, um objeto, e devolveu ' + $mostrar(r) + (r === undefined ? ' (faltou o return?)' : ''));
  $objetoNovo(r, texto);
  eq($semUndefined(r), esperada, 'lerTarefa(' + texto + ')');
};

// Uma entrada inválida: lerTarefa devolve null. porque: o que está errado nela.
const $recusa = (texto: string, porque: string) => {
  const r = $ler(texto);
  ok(r === null, 'lerTarefa(' + texto + ') precisa devolver null (' + porque + '), e devolveu ' + $mostrar(r) + (r === undefined ? ': undefined não é null. Faltou um return null?' : ''));
};

test('um objeto válido vira uma Tarefa', () => {
  $aceita($valida, { id: 1, titulo: 'Comprar pão', status: 'aberta' });
  $aceita('{"id": 2, "titulo": "Ler", "status": "fazendo"}', { id: 2, titulo: 'Ler', status: 'fazendo' });
  $aceita('{"id": 3, "titulo": "Correr", "status": "feita", "prazo": "2026-12-10"}', { id: 3, titulo: 'Correr', status: 'feita', prazo: '2026-12-10' });
});

test('campos a mais ficam fora da tarefa devolvida', () => {
  const texto = '{"id": 1, "titulo": "Comprar pão", "status": "aberta", "dono": "Ana", "cor": "azul"}';
  const r = $ler(texto);
  ok(r !== null, 'lerTarefa(' + texto + ') devolveu null: campos a mais no JSON não atrapalham, e a tarefa continua válida');
  $objetoNovo(r, texto);
  ok(!(r !== null && typeof r === 'object' && 'dono' in r), 'lerTarefa devolveu o campo dono, que não é da Tarefa: monte uma tarefa nova só com os campos conferidos (id, titulo, status e, se vier, prazo)');
  eq($semUndefined(r), { id: 1, titulo: 'Comprar pão', status: 'aberta' }, 'lerTarefa(' + texto + ')');
});

test('um campo com o tipo errado devolve null', () => {
  $recusa('{"id": "1", "titulo": "Comprar pão", "status": "aberta"}', 'o id veio como texto, e a Tarefa pede número');
  $recusa('{"id": 1, "titulo": 42, "status": "aberta"}', 'o titulo veio como número');
  $recusa('{"id": 1, "titulo": "Comprar pão", "status": 2}', 'o status veio como número');
  $recusa('{"id": 1, "titulo": "Comprar pão", "status": "aberta", "prazo": 20261210}', 'o prazo veio, e não é texto');
  $recusa('{"id": 1, "titulo": "Comprar pão", "status": "aberta", "prazo": null}', 'o prazo veio como null, e quando vem precisa ser texto');
});

test('um campo que falta devolve null', () => {
  $recusa('{"titulo": "Comprar pão", "status": "aberta"}', 'falta o id');
  $recusa('{"id": 1, "status": "aberta"}', 'falta o titulo');
  $recusa('{"id": 1, "titulo": "Comprar pão"}', 'falta o status');
});

test('um status fora da lista devolve null', () => {
  $recusa('{"id": 1, "titulo": "Comprar pão", "status": "arquivada"}', 'arquivada não é um Status');
  $recusa('{"id": 1, "titulo": "Comprar pão", "status": "Aberta"}', 'Aberta, com maiúscula, não é um Status');
  $recusa('{"id": 1, "titulo": "Comprar pão", "status": ""}', 'o texto vazio não é um Status');
});

test('o que não é um objeto de tarefa devolve null', () => {
  $recusa('null', "null não é uma tarefa, mesmo com typeof null sendo 'object'");
  $recusa('[]', 'um array não é uma tarefa');
  $recusa('[' + $valida + ']', 'é uma lista com uma tarefa, e não a tarefa');
  $recusa('"Comprar pão"', 'um texto não é uma tarefa');
  $recusa('42', 'um número não é uma tarefa');
});`,
          explain: c`Cada ´if´ estreita mais um campo e devolve ´null´ no primeiro problema; no fim, os três campos têm o tipo certo, e o objeto novo monta uma ´Tarefa´ sem nenhum ´as´. Um ´if´ só, com todas as conferências ligadas por ´&&´, também passa, e o status pode ser conferido com três ´===´ no lugar do ´ehStatus´. O ´Array.isArray´ é opcional: um array não tem ´id´, e cai na conferência dele. O que não passa é o ´as Tarefa´: ele faz o ´tsc´ acreditar sem conferir, e o dado errado segue adiante como se fosse uma tarefa.` },
      ],
    },

    // ─────────────────────────────── Lição 3 ───────────────────────────────
    {
      id: 'ts-01-l3', title: 'Unions discriminadas, as const e satisfies', minutes: 40,
      refs: [R.narrowing('Discriminated unions'), R.ts34('const assertions'), R.ts49('The satisfies Operator'), R.enums('Objects vs Enums')],
      theory: c`
A ´lerTarefa´ da lição 2 devolve ´Tarefa | null´. O ´null´ diz que falhou, mas não diz por quê: o servidor fora do ar, a tarefa que não existe e o JSON torto viram a mesma coisa. Esta lição mostra um tipo que carrega o motivo, e duas ferramentas para listas e configurações: ´as const´ e ´satisfies´.

### Union discriminada: ´Resultado<T>´

´´´ts
type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: string };
´´´

- Os dois lados têm o campo ´ok´, com um valor exato diferente em cada um (´true´ e ´false´). Esse campo é o *discriminante*: conferindo ´ok´, o ´tsc´ sabe qual dos lados você tem.
- O ´<T>´ é um espaço para o tipo do valor: ´Resultado<Tarefa>´ tem ´valor: Tarefa´, e ´Resultado<number>´, ´valor: number´. Os generics são assunto do módulo Funções, generics e tipos utilitários; aqui, basta usar.

´´´ts
function mostrar(r: Resultado<Tarefa>): string {
  if (r.ok) return r.valor.titulo;   // aqui, { ok: true; valor: Tarefa }
  return 'falhou: ' + r.erro;        // aqui, { ok: false; erro: string }
}
´´´

Sem conferir o ´ok´, o ´valor´ nem existe para o ´tsc´:

´´´
Property 'valor' does not exist on type 'Resultado<Tarefa>'.
  Property 'valor' does not exist on type '{ ok: false; erro: string; }'.
´´´

É a diferença para o ´throw´ do módulo Erros e módulos ESM: quem recebe um ´Resultado´ não tem como esquecer o caso de erro, porque o tipo obriga a conferir. O ´throw´ continua bom para o inesperado; o ´Resultado´ serve para as falhas que fazem parte do caminho, como uma busca que não acha nada.

Anote o retorno da função que monta o ´Resultado´. Sem a anotação, o ´{ ok: false, erro: '…' }´ é deduzido como ´{ ok: boolean; erro: string }´, o ´ok´ deixa de ser ´false´ exato, e o narrowing para de funcionar.

### ´as const´: a lista que não muda

´´´ts
const LISTA = ['aberta', 'fazendo', 'feita'];            // string[]
const STATUS = ['aberta', 'fazendo', 'feita'] as const;  // readonly ['aberta', 'fazendo', 'feita']
´´´

Sem ´as const´, o TypeScript deduz ´string[]´: uma lista de textos quaisquer, que pode crescer. Com ´as const´, cada item fica com o próprio texto como tipo, e a lista vira ´readonly´ (´push´ e troca de item são erro do ´tsc´). Dela sai a union, sem repetir os textos:

´´´ts
type Status = (typeof STATUS)[number];   // 'aberta' | 'fazendo' | 'feita'
´´´

´typeof STATUS´ é o tipo da constante, e ´[number]´ é "o tipo de um item qualquer" dela. O resultado é uma lista que existe quando o código roda (para montar um menu, ou conferir um texto que veio de fora) e um tipo que acompanha a lista: um status novo entra num lugar só.

Uma pegadinha: com um ´texto: string´, ´STATUS.includes(texto)´ é erro (´Argument of type 'string' is not assignable to parameter of type '"aberta" | "fazendo" | "feita"'.´), porque a lista só aceita os próprios itens. Para conferir um texto qualquer, use ´STATUS.some((s) => s === texto)´.

Num objeto de configuração, o ´as const´ faz o mesmo com cada campo:

´´´ts
const CONFIG = { api: '/api', tentativas: 3 } as const;
// { readonly api: '/api'; readonly tentativas: 3 }
´´´

Como o ´readonly´, ele só vale para o ´tsc´: quando o código roda, o array e o objeto continuam mudáveis. Para travar de verdade, existe o ´Object.freeze´.

### ´satisfies´: conferir sem alargar

Anotar o tipo de uma constante confere o valor, mas troca o tipo dela pelo da anotação, e o que o TypeScript sabia sobre o valor se perde. ´Record<string, string>´ é "um objeto com chaves texto e valores texto":

´´´ts
const ROTAS: Record<string, string> = { tarefas: '/tarefas', usuarios: '/usuarios' };
ROTAS.tarefsa;   // sem erro: para o tsc, qualquer chave dá um texto. Quando roda, undefined
´´´

Com ´satisfies´, o ´tsc´ confere do mesmo jeito, e o tipo continua o do valor:

´´´ts
const ROTAS = { tarefas: '/tarefas', usuarios: '/usuarios' } satisfies Record<string, string>;
ROTAS.tarefsa;
// Property 'tarefsa' does not exist on type '{ tarefas: string; usuarios: string; }'. Did you mean 'tarefas'?
´´´

Com uma union nas chaves, o ´satisfies´ garante que nenhum status fique sem rótulo, e que nenhuma chave errada entre. Com o ´Status´ tirado da lista ´STATUS´, como acima, o ´tsc´ mostra a union por extenso:

´´´ts
const ROTULOS = {
  aberta: 'A fazer',
  fazendo: 'Em andamento',
} satisfies Record<Status, string>;
// Property 'feita' is missing in type '{ aberta: string; fazendo: string; }' but required in type 'Record<"aberta" | "fazendo" | "feita", string>'.
´´´

O ´satisfies´ não serve para um objeto que começa com listas vazias: ele mantém o tipo do valor, e o ´[]´ continua ´never[]´, em que o ´push´ não aceita nada. Como na lição 1, o que começa vazio pede anotação: ´const grupos: Record<Status, Tarefa[]> = { aberta: [], fazendo: [], feita: [] }´.

### ´enum´ não roda no Node

Em código TypeScript mais antigo, você vai encontrar ´enum´:

´´´ts
enum Status {
  Aberta = 'aberta',
  Fazendo = 'fazendo',
  Feita = 'feita',
}
´´´

Diferente de um tipo, o ´enum´ vira um objeto quando o código roda, e não dá para simplesmente apagá-lo. O Node, que só apaga tipos, para antes da primeira linha: ´SyntaxError [ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]: TypeScript enum is not supported in strip-only mode´. Num projeto com a opção ´erasableSyntaxOnly´, como os desta trilha, o ´tsc´ já avisa no editor: ´This syntax is not allowed when 'erasableSyntaxOnly' is enabled.´

A troca depende de como o código usa o ´enum´:

- **Só os valores** (montar um menu, conferir um texto que veio de fora): a lista ´as const´ da seção anterior, com ´type Status = (typeof STATUS)[number]´. ´Status.Aberta´ vira o texto ´'aberta'´, que o editor completa e o ´tsc´ confere do mesmo jeito.
- **Com os nomes**, quando o código usa ´Status.Aberta´ em muitos lugares: um objeto ´as const´ com os mesmos nomes, e o tipo tirado dos valores dele.

´´´ts
const Status = {
  Aberta: 'aberta',
  Fazendo: 'fazendo',
  Feita: 'feita',
} as const;
type Status = (typeof Status)[keyof typeof Status];   // 'aberta' | 'fazendo' | 'feita'

const s: Status = Status.Aberta;   // o código que usava o enum continua igual
´´´

´keyof typeof Status´ são as chaves (´'Aberta' | 'Fazendo' | 'Feita'´), e ´(typeof Status)[…]´ com elas dá os valores. A constante e o tipo podem ter o mesmo nome: um existe quando o código roda, o outro só para o ´tsc´. Nas duas formas, o texto ´'aberta'´ escrito direto também é um ´Status´.

### Tipos de outro arquivo: ´import type´

Um tipo exportado de outro arquivo entra com ´import type´:

´´´ts
import type { Tarefa } from './tarefas.ts';
import { lerTarefa } from './tarefas.ts';
´´´

O Node apaga o ´import type´ inteiro, porque tipo não existe quando o código roda. Num ´import´ comum, ele procuraria um valor ´Tarefa´ em ´tarefas.ts´ e pararia com ´does not provide an export named 'Tarefa'´. O ´tsc´ avisa antes, com ´'Tarefa' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled.´ O caminho leva a extensão ´.ts´, como o ´.js´ no módulo Erros e módulos ESM. Dá para juntar as duas linhas: ´import { lerTarefa, type Tarefa } from './tarefas.ts'´.
`,
      exercises: [
        { id: 'ts-01-l3-x1', type: 'exemplo', nivel: 1, lang: 'ts',
          refs: [R.narrowing('Discriminated unions'), R.indexado(), R.ts49('The satisfies Operator')],
          prompt: c`A prioridade das tarefas, a da lição 2, agora numa lista ´as const´, com o tipo tirado dela, os pesos conferidos com ´satisfies´ e uma função que devolve ´Resultado´ em vez de lançar. Clique em **Executar no Node** para conferir.`,
          code: c`const PRIORIDADES = ['baixa', 'media', 'alta'] as const;
type Prioridade = (typeof PRIORIDADES)[number];

const PESOS = {
  baixa: 1,
  media: 2,
  alta: 3,
} satisfies Record<Prioridade, number>;

type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: string };

// Confere um texto que veio de fora, como o filtro da URL
function lerPrioridade(texto: string): Resultado<Prioridade> {
  const achada = PRIORIDADES.find((p) => p === texto);
  if (achada === undefined) return { ok: false, erro: ´prioridade desconhecida: §{texto}´ };
  return { ok: true, valor: achada };
}

for (const texto of ['media', 'Alta', 'alta']) {
  const r = lerPrioridade(texto);
  if (r.ok) console.log(r.valor, '→ peso', PESOS[r.valor]);
  else console.log('erro:', r.erro);
}
console.log(PRIORIDADES.length, PRIORIDADES.join(' | '));`,
          output: `media → peso 2
erro: prioridade desconhecida: Alta
alta → peso 3
3 baixa | media | alta`,
          explain: c`O ´find´ numa lista ´as const´ devolve ´Prioridade | undefined´: depois do ´if´, a ´achada´ é uma ´Prioridade´, e cabe no ´valor´. No laço, o ´if (r.ok)´ separa os dois lados do ´Resultado´: só no primeiro existe ´r.valor´, e por isso ´PESOS[r.valor]´ passa no ´tsc´. O ´satisfies´ confere que toda prioridade tem peso, e o tipo do ´PESOS´ continua o do objeto, com as três chaves. A lista continua um array comum quando o código roda, com ´length´ e ´join´.` },

        { id: 'ts-01-l3-q1', type: 'quiz', nivel: 1, lang: 'ts',
          refs: [R.ts34('const assertions'), R.indexado(), R.typeofTipo()],
          q: 'Quais são os tipos `A` e `B`?',
          code: c`const LISTA = ['aberta', 'feita'];
const FIXA = ['aberta', 'feita'] as const;

type A = (typeof LISTA)[number];
type B = (typeof FIXA)[number];`,
          options: [
            "`'aberta' | 'feita'` nos dois: o TypeScript guarda os textos de uma lista declarada com `const`",
            "`string[]` e `readonly ['aberta', 'feita']`",
            '`string` nos dois: o `as const` só impede mudar a lista quando o código roda',
            "`string` e `'aberta' | 'feita'`",
          ],
          answer: 3,
          explain: c`O ´const´ da declaração impede trocar a variável, e não os itens: sem ´as const´, a lista é ´string[]´, e um item dela é ´string´. Com ´as const´, cada item fica com o próprio texto como tipo, e o ´[number]´ junta os itens numa union. A segunda opção descreve as listas inteiras, e não um item delas. E o ´as const´ não trava nada quando o código roda: ele só muda o que o ´tsc´ sabe.` },

        { id: 'ts-01-l3-q2', type: 'quiz', nivel: 2, lang: 'ts',
          refs: [R.ts49('The satisfies Operator')],
          q: 'Qual dos dois `console.log` o `tsc` recusa?',
          code: c`const ANOTADO: Record<string, string> = { tarefas: '/tarefas' };
const CONFERIDO = { tarefas: '/tarefas' } satisfies Record<string, string>;

console.log(ANOTADO.tarefsa);
console.log(CONFERIDO.tarefsa);`,
          options: [
            'Só o de `ANOTADO`: a anotação lista as chaves que o objeto tem, e `tarefsa` não está lá',
            'Os dois: as duas formas conferem o objeto contra `Record<string, string>`',
            'Só o de `CONFERIDO`: o `satisfies` confere o objeto e mantém o tipo dele, que só tem `tarefas`',
            'Nenhum: `tarefsa` é um texto, e as duas aceitam qualquer chave texto',
          ],
          answer: 2,
          explain: c`A anotação troca o tipo de ´ANOTADO´ por ´Record<string, string>´, em que qualquer chave dá um texto: ´ANOTADO.tarefsa´ compila, e quando roda é ´undefined´. O ´satisfies´ confere o objeto do mesmo jeito, mas o tipo de ´CONFERIDO´ continua ´{ tarefas: string }´, e o erro de digitação aparece: ´Property 'tarefsa' does not exist on type '{ tarefas: string; }'. Did you mean 'tarefas'?´.` },

        { id: 'ts-01-l3-s1', type: 'saida', nivel: 2, lang: 'ts',
          refs: [R.narrowing('Discriminated unions'), R.generics('Generic Types')],
          prompt: 'Uma função que devolve `Resultado` em vez de lançar, e um laço que soma os minutos válidos. O que aparece na saída, linha por linha?',
          dicas: ['`Number(\' 10 \')` ignora os espaços e dá 10. `Number(\'\')` dá 0, e por isso a função confere o texto vazio antes.'],
          code: c`type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: string };

function lerMinutos(texto: string): Resultado<number> {
  const n = Number(texto);
  if (texto.trim() === '' || Number.isNaN(n)) return { ok: false, erro: ´"§{texto}" não é um número´ };
  if (n < 0) return { ok: false, erro: 'minutos negativos' };
  return { ok: true, valor: n };
}

let total = 0;
for (const texto of ['25', 'meia hora', ' 10 ', '-5', '']) {
  const r = lerMinutos(texto);
  if (!r.ok) {
    console.log('pulei:', r.erro);
    continue;
  }
  total += r.valor;
}
console.log('total:', total);`,
          answer: `pulei: "meia hora" não é um número
pulei: minutos negativos
pulei: "" não é um número
total: 35`,
          hint: c`Só os resultados com ´ok: true´ chegam à soma.`,
          explain: c`´'25'´ e ´' 10 '´ viram números e entram na soma: 35. ´'meia hora'´ dá ´NaN´, ´'-5'´ cai na conferência dos negativos, e o texto vazio para no ´trim´. Depois do ´if (!r.ok)´ com ´continue´, só sobra o lado ´{ ok: true; valor: number }´: é por isso que ´total += r.valor´ passa no ´tsc´ sem outra conferência.` },

        { id: 'ts-01-l3-d1', type: 'desafio', nivel: 2, lang: 'ts',
          refs: [R.enums('Objects vs Enums'), R.ts58('The --erasableSyntaxOnly Option'), R.indexado(), R.ts49('The satisfies Operator')],
          prompt: c`Este código veio de um projeto antigo e usa ´enum´. Rode como está: o Node para antes da primeira linha, e o ´tsc´ aponta o ´enum´. Troque o ´enum´ pela lista ´as const´ e o tipo derivado dela, sem mudar o que o código faz. Um objeto ´as const´, a outra forma da teoria, também troca um ´enum´, mas aqui o ´ehStatus´ percorre os status: use a lista.

- ´STATUS´: a lista ´['aberta', 'fazendo', 'feita']´, nessa ordem, com ´as const´;
- ´Status´: o tipo derivado da lista, ´type Status = (typeof STATUS)[number]´, sem repetir os textos;
- ´ROTULOS´: o rótulo de cada status, com as chaves nos textos e conferido com ´satisfies Record<Status, string>´;
- ´avancar(s)´ e ´ehStatus(texto)´: o mesmo comportamento de antes, com os textos no lugar de ´Status.Aberta´ e companhia.`,
          contexto: c`| Chamada | O que se espera |
|---|---|
| ´avancar('aberta')´, ´avancar('fazendo')´, ´avancar('feita')´ | ´'fazendo'´, ´'feita'´, ´'feita'´ |
| ´ROTULOS.fazendo´ | ´'Em andamento'´ |
| ´ehStatus('feita')´ | ´true´; dentro de um ´if (ehStatus(texto))´, o ´texto´ é um ´Status´ |
| ´ehStatus('Feita')´, ´ehStatus('arquivada')´ | ´false´ |

Os testes de tipo conferem que ´Status´ é ´'aberta' | 'fazendo' | 'feita'´, que ´STATUS´ é a lista ´as const´, a assinatura de ´avancar´ e que o ´ehStatus´ estreita o texto. Um ´Status´ escrito à mão e um ´ROTULOS´ sem conferência dariam os mesmos tipos, então dois testes procuram no seu código o ´(typeof STATUS)[number]´ e o ´satisfies´.`,
          dicas: [
            'Comece pela lista: `const STATUS = [...] as const`, com os três textos do enum. O tipo sai dela numa linha só, com `typeof` e `[number]`.',
            'No `ROTULOS`, as chaves viram os próprios textos (`aberta: \'A fazer\'`), e a anotação dá lugar ao `satisfies`, depois do objeto. Em `avancar`, cada `Status.Aberta` vira `\'aberta\'`: sem o enum, `Status` é só um tipo, e não existe quando o código roda.',
            'No `ehStatus`, o `STATUS.includes(texto)` não compila: a lista só aceita os próprios itens, e `texto` é uma `string` qualquer. Compare item a item com `some`, como na teoria, e mantenha o retorno `texto is Status`.',
          ],
          starter: c`enum Status {
  Aberta = 'aberta',
  Fazendo = 'fazendo',
  Feita = 'feita',
}

const ROTULOS: Record<Status, string> = {
  [Status.Aberta]: 'A fazer',
  [Status.Fazendo]: 'Em andamento',
  [Status.Feita]: 'Concluída',
};

// O próximo passo de uma tarefa: aberta → fazendo → feita (feita continua feita).
function avancar(s: Status): Status {
  if (s === Status.Aberta) return Status.Fazendo;
  return Status.Feita;
}

// Confere um texto que veio de fora, como o filtro da URL.
function ehStatus(texto: string): texto is Status {
  return Object.values(Status).includes(texto as Status);
}`,
          solution: c`const STATUS = ['aberta', 'fazendo', 'feita'] as const;
type Status = (typeof STATUS)[number];

const ROTULOS = {
  aberta: 'A fazer',
  fazendo: 'Em andamento',
  feita: 'Concluída',
} satisfies Record<Status, string>;

// O próximo passo de uma tarefa: aberta → fazendo → feita (feita continua feita).
function avancar(s: Status): Status {
  if (s === 'aberta') return 'fazendo';
  return 'feita';
}

// Confere um texto que veio de fora, como o filtro da URL.
function ehStatus(texto: string): texto is Status {
  return STATUS.some((s) => s === texto);
}`,
          tests: c`import * as $fs from 'node:fs';

// Status é a union dos três textos, tirada da lista: (typeof STATUS)[number]
type _textosDoStatus = Expect<Equal<Status, 'aberta' | 'fazendo' | 'feita'>>;

// STATUS é a lista as const, com os três textos nessa ordem (um objeto as const também troca um enum, mas aqui o ehStatus percorre a lista)
type _listaAsConst = Expect<Equal<typeof STATUS, readonly ['aberta', 'fazendo', 'feita']>>;

// ROTULOS tem uma chave para cada status, e nenhuma a mais
type _chavesDosRotulos = Expect<Equal<keyof typeof ROTULOS, Status>>;

// avancar recebe um Status e devolve um Status
type _assinaturaDeAvancar = Expect<Equal<typeof avancar, (s: Status) => Status>>;

// ehStatus recebe um texto
const $recebeTexto = (t: string): boolean => ehStatus(t);

// ehStatus estreita o texto: o retorno é texto is Status, e não só boolean
const $estreita = (t: string) => { if (ehStatus(t)) { type _estreitou = Expect<Equal<typeof t, Status>>; } };

// Esta função só passa pelo tsc: ela nunca roda.

const $soOTscConfere = () => {
  // avancar recusa um texto que não é um Status
  // @ts-expect-error
  avancar('arquivada');
};

const $mostrar = (v: unknown): string => JSON.stringify(v) ?? String(v);
const $mensagem = (e: unknown): string => String((e as { message?: unknown } | null)?.message ?? e);

// Roda uma chamada do seu código e explica em português um erro que escapar dela.
const $rodar = <T>(chamada: string, fn: () => T): T => {
  try {
    return fn();
  } catch (e) {
    const msg = $mensagem(e);
    let porque = '';
    if (e instanceof ReferenceError && /\bStatus\b/.test(msg)) porque = ": sem o enum, Status é só um tipo, que some quando o código roda. Troque Status.Aberta e companhia pelos textos, como 'aberta'";
    else if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe';
    else if (e instanceof TypeError) porque = ': o código usou um valor que não é o esperado';
    throw new Error(chamada + ' lançou um erro (' + msg + ')' + porque);
  }
};

test('STATUS lista os três status, na ordem', () => {
  // STATUS é a lista dos status, que troca o enum: declare const STATUS = ['aberta', 'fazendo', 'feita'] as const
  ok(typeof STATUS !== 'undefined', 'declare a lista STATUS');
  // STATUS é a lista dos status: um objeto as const também troca um enum, mas aqui o ehStatus percorre a lista
  ok(Array.isArray(STATUS), 'STATUS precisa ser um array, a lista dos status, e é ' + $mostrar(STATUS) + ': um objeto as const também troca um enum, mas aqui o ehStatus percorre a lista');
  // STATUS é a lista dos status: um objeto as const também troca um enum, mas aqui o ehStatus percorre a lista
  eq([...STATUS], ['aberta', 'fazendo', 'feita'], 'STATUS');
});

test('ROTULOS tem o rótulo de cada status', () => {
  ok(typeof ROTULOS !== 'undefined', 'declare o objeto ROTULOS');
  eq(ROTULOS, { aberta: 'A fazer', fazendo: 'Em andamento', feita: 'Concluída' }, 'ROTULOS, com as chaves nos textos dos status');
});

test('avancar leva cada status ao próximo', () => {
  ok(typeof avancar === 'function', 'declare a função avancar(s)');
  // os casos de avancar, escritos com os textos: com o enum, um texto como 'aberta' não é um Status
  const casos: [Status, Status][] = [['aberta', 'fazendo'], ['fazendo', 'feita'], ['feita', 'feita']];
  for (const [de, para] of casos) eq($rodar("avancar('" + de + "')", () => avancar(de)), para, "avancar('" + de + "')");
});

test('ehStatus aceita só os três textos', () => {
  ok(typeof ehStatus === 'function', 'declare a função ehStatus(texto)');
  for (const texto of ['aberta', 'fazendo', 'feita']) eq($rodar("ehStatus('" + texto + "')", () => ehStatus(texto)), true, "ehStatus('" + texto + "')");
  for (const texto of ['Feita', 'arquivada', '', 'aberta ']) eq($rodar("ehStatus('" + texto + "')", () => ehStatus(texto)), false, "ehStatus('" + texto + "')");
});

// O seu código, sem os comentários: um Status escrito à mão e um ROTULOS sem conferência dão os mesmos tipos
// que a solução, então a diferença só aparece no código.
const $fonte = (): string =>
  $fs.readFileSync(new URL('./seu-codigo.ts', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

test('o tipo Status sai da lista STATUS', () => {
  ok(/type\s+Status\s*=\s*\(?\s*typeof\s+STATUS\s*\)?\s*\[\s*number\s*\]/.test($fonte()), 'tire o Status da lista, com type Status = (typeof STATUS)[number], em vez de repetir os três textos: assim, um status novo entra num lugar só, na lista');
});

test('o ROTULOS é conferido contra o Status', () => {
  const fonte = $fonte();
  ok(/satisfies\s+Record\s*<\s*Status\s*,/.test(fonte) || /ROTULOS\s*:\s*Record\s*<\s*Status\s*,/.test(fonte), 'confira o ROTULOS contra o Status, com } satisfies Record<Status, string> depois do objeto (ou a anotação : Record<Status, string>): sem isso, um status novo pode ficar sem rótulo, e o tsc não avisa');
});`,
          explain: c`A lista ´as const´ faz as duas coisas que o ´enum´ fazia: existe quando o código roda (o ´ehStatus´ percorre ela) e dá o tipo (´(typeof STATUS)[number]´), com os mesmos três textos. O ´satisfies´ confere que cada status tem rótulo, sem trocar o tipo do objeto; uma anotação ´: Record<Status, string>´ também passa aqui. ´typeof STATUS[number]´, sem os parênteses, é o mesmo tipo, e o ´ehStatus´ pode receber ´unknown´ no lugar de ´string´. E ´Status.Aberta´ vira ´'aberta'´: o editor completa o texto, e o ´tsc´ recusa um texto fora da lista, como recusava um membro errado do ´enum´. Quando o código usa os nomes em muitos lugares, o objeto ´as const´ com ´(typeof Status)[keyof typeof Status]´, da teoria, troca o ´enum´ sem mexer nesses usos.` },

        { id: 'ts-01-l3-d2', type: 'desafio', nivel: 3, lang: 'ts',
          refs: [R.narrowing('Discriminated unions'), R.generics('Generic Types'), R.modulos('TypeScript Specific ES Module Syntax'), R.funcoes('unknown')],
          prompt: c`A tela de detalhes busca uma tarefa por id na API: ´GET /tarefas/<id>´. Escreva ´buscarTarefa(id)´, uma função ´async´ que **nunca lança**: ela devolve um ´Resultado<Tarefa>´, e cada falha vira um ´{ ok: false, erro }´ com a frase da tabela.

Declare também o tipo ´Resultado<T>´ da teoria. A ´Tarefa´ e a ´lerTarefa´ da lição 2 estão na aba ´tarefas.ts´: importe de lá, o tipo com ´import type´.

| O que aconteceu | O que ´buscarTarefa(7)´ devolve |
|---|---|
| a API respondeu 200 com uma tarefa válida | ´{ ok: true, valor: <a tarefa, conferida pela lerTarefa> }´ |
| a API respondeu 404 | ´{ ok: false, erro: 'a tarefa 7 não existe' }´ |
| a API respondeu outro status de erro (500, 503…) | ´{ ok: false, erro: 'o servidor respondeu 500' }´ |
| sem rede: o ´fetch´ rejeitou | ´{ ok: false, erro: 'sem conexão com o servidor' }´ |
| 200, mas o corpo não é JSON, ou não é uma tarefa | ´{ ok: false, erro: 'a resposta não é uma tarefa' }´ |`,
          contexto: c`Os testes trocam o ´fetch´ por uma API simulada a cada teste e conferem o ´Resultado´ e o pedido: um ´GET´ só, para ´/tarefas/7´ (ou o id pedido). No ´@types/node´, ´resposta.json()´ devolve ´Promise<unknown>´: o dado chega sem conferência, e quem confere é a ´lerTarefa´.

Os testes de tipo conferem o ´Resultado<T>´, e que ´buscarTarefa´ recebe um ´number´ e devolve ´Promise<Resultado<Tarefa>>´.`,
          dicas: [
            'Comece pelos tipos: o `Resultado<T>` da teoria, o parâmetro `id: number` e o retorno `Promise<Resultado<Tarefa>>`. Sem o retorno anotado, o `ok: false` vira `boolean`, e o teste de tipo falha.',
            'O `fetch` sem rede rejeita: envolva o `await fetch(…)` num `try/catch`. O `.json()` de um corpo que não é JSON também rejeita. Depois do `fetch`, confira o 404 antes do `!resposta.ok`, que pega todos os status de erro.',
            'O JSON vai para a `lerTarefa`, que devolve a tarefa ou `null`: com `null`, devolva o erro da resposta; com a tarefa, `{ ok: true, valor: tarefa }`. O `resposta.json()` precisa de `await`, senão a `lerTarefa` recebe a Promise.',
          ],
          files: { 'tarefas.ts': TAREFAS_TS },
          starter: c`import type { Tarefa } from './tarefas.ts';
import { lerTarefa } from './tarefas.ts';

// Declare aqui o tipo Resultado<T>.

async function buscarTarefa(id) {
  // busque GET /tarefas/<id> e devolva um Resultado<Tarefa>:
  // cada falha da tabela vira { ok: false, erro }
}`,
          solution: c`import type { Tarefa } from './tarefas.ts';
import { lerTarefa } from './tarefas.ts';

type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: string };

async function buscarTarefa(id: number): Promise<Resultado<Tarefa>> {
  let resposta: Response;
  try {
    resposta = await fetch(´/tarefas/§{id}´);
  } catch {
    return { ok: false, erro: 'sem conexão com o servidor' };
  }
  if (resposta.status === 404) return { ok: false, erro: ´a tarefa §{id} não existe´ };
  if (!resposta.ok) return { ok: false, erro: ´o servidor respondeu §{resposta.status}´ };

  const dados: unknown = await resposta.json().catch(() => null);
  const tarefa = lerTarefa(dados);
  if (tarefa === null) return { ok: false, erro: 'a resposta não é uma tarefa' };
  return { ok: true, valor: tarefa };
}`,
          tests: c`import type { Tarefa as $Tarefa } from './tarefas.ts';

// Resultado<T> é a union discriminada: { ok: true; valor: T } | { ok: false; erro: string }
type _formatoDoResultado = Expect<Equal<Resultado<number>, { ok: true; valor: number } | { ok: false; erro: string }>>;

// buscarTarefa recebe o id, um número
type _parametro = Expect<Equal<Parameters<typeof buscarTarefa>, [id: number]>>;

// buscarTarefa devolve Promise<Resultado<Tarefa>>: anote o retorno (sem ele, o ok: false vira boolean)
type _retorno = Expect<Equal<ReturnType<typeof buscarTarefa>, Promise<Resultado<$Tarefa>>>>;

// Esta função só passa pelo tsc: ela nunca roda.

const $soOTscConfere = (r: Resultado<$Tarefa>) => {
  // sem conferir o ok, o valor não existe no Resultado: ler r.valor direto precisa dar erro
  // @ts-expect-error
  return r.valor;
};

const $tarefa7 = { id: 7, titulo: 'Revisar o PR do login', status: 'fazendo' };
const $mostrar = (v: unknown): string => (v instanceof Promise ? 'uma Promise' : JSON.stringify(v) ?? String(v));
const $mensagem = (e: unknown): string => String((e as { message?: unknown } | null)?.message ?? e);
type $Rotas = Parameters<typeof simularFetch>[0];
type $Esperado = { ok: true; valor: object } | { ok: false; erro: string };

// Uma Promise rejeitada sem ninguém esperar por ela derrubaria o processo antes de mostrar os resultados:
// aqui ela só aparece no console, e os testes explicam o engano.
process.on('unhandledRejection', (e) => console.warn('Promise rejeitada sem await: ' + $mensagem(e)));

// Põe a API de teste no lugar do fetch e devolve o fetch simulado (os pedidos ficam em f.chamadas).
const $instalar = (rotas: $Rotas) => {
  ok(simularFetch === (globalThis as { simularFetch?: unknown }).simularFetch, 'o seu código declara uma simularFetch, que esconde a que os testes usam: apague essa declaração. Nos desafios, os testes simulam a API por você');
  const f = simularFetch(rotas);
  globalThis.fetch = f;
  return f;
};

// Roda buscarTarefa(id) e devolve { valor } ou { erro }: ela não deveria lançar.
const $buscar = async (id: number): Promise<{ valor?: unknown; erro?: unknown }> => {
  ok(typeof buscarTarefa === 'function', 'declare a função buscarTarefa(id)');
  try {
    return { valor: await buscarTarefa(id) };
  } catch (erro) {
    return { erro };
  }
};

// Confere o Resultado, com uma explicação para cada jeito comum de errar. quando: o que a API fez neste teste.
const $conferir = (r: { valor?: unknown; erro?: unknown }, quando: string, esperado: $Esperado) => {
  if ('erro' in r) {
    const e = r.erro;
    const msg = $mensagem(e);
    if (e instanceof ReferenceError) throw new Error(quando + 'buscarTarefa lançou um ReferenceError (' + msg + "): o código usa um nome que não existe. A lerTarefa vem da aba tarefas.ts: import { lerTarefa } from './tarefas.ts'");
    if (e instanceof TypeError && msg === 'fetch failed') throw new Error(quando + "buscarTarefa rejeitou com TypeError (fetch failed): sem rede, o fetch rejeita. Envolva o await fetch(…) num try/catch e devolva { ok: false, erro: 'sem conexão com o servidor' }");
    if (e instanceof SyntaxError) throw new Error(quando + 'buscarTarefa rejeitou com SyntaxError (' + msg + "): o corpo não é JSON, e o .json() rejeita. Pegue esse erro e devolva { ok: false, erro: 'a resposta não é uma tarefa' }");
    throw new Error(quando + 'buscarTarefa lançou ' + String((e as { name?: unknown } | null)?.name ?? $mostrar(e)) + ' (' + msg + '): ela nunca lança, e cada falha vira { ok: false, erro }');
  }
  const v = r.valor as { ok?: unknown; valor?: unknown; erro?: unknown } | null | undefined;
  if (v === null || typeof v !== 'object') throw new Error(quando + 'buscarTarefa precisa devolver um Resultado, um objeto com ok, e devolveu ' + $mostrar(v) + (v === undefined ? ' (faltou o return?)' : ''));
  if (esperado.ok) {
    if (v.ok === false && v.erro === 'a resposta não é uma tarefa') throw new Error(quando + "buscarTarefa devolveu 'a resposta não é uma tarefa' para uma tarefa válida: faltou o await no resposta.json()? Sem ele, a lerTarefa recebe a Promise, e não o JSON");
    if (v.ok === true && v.valor !== null && typeof v.valor === 'object' && 'dono' in v.valor) throw new Error(quando + 'o valor trouxe o campo dono, que a API mandou e não é da Tarefa: passe o JSON pela lerTarefa, que confere e devolve só os campos da Tarefa');
  } else {
    if (v.ok === true) throw new Error(quando + 'buscarTarefa devolveu ok: true (' + $mostrar(v.valor) + "), e esse caso é uma falha: devolva { ok: false, erro: '" + esperado.erro + "' }");
    if (v.erro === 'o servidor respondeu 404' && esperado.erro !== v.erro) throw new Error(quando + "buscarTarefa devolveu 'o servidor respondeu 404': o 404 tem frase própria. Confira resposta.status === 404 antes do !resposta.ok");
    // o corpo de erro foi parar na lerTarefa: faltou conferir o status da resposta
    if (v.erro === 'a resposta não é uma tarefa' && esperado.erro.startsWith('o servidor respondeu')) throw new Error(quando + "buscarTarefa devolveu 'a resposta não é uma tarefa': o fetch não rejeita num status de erro, ele resolve com resposta.ok false, e o corpo do erro foi parar na lerTarefa. Confira resposta.ok, depois do 404, e devolva 'o servidor respondeu ' com o status");
    if (v.erro === 'a resposta não é uma tarefa' && esperado.erro.endsWith('não existe')) throw new Error(quando + "buscarTarefa devolveu 'a resposta não é uma tarefa': o fetch não rejeita num 404, ele resolve com resposta.status 404. Confira o status antes de ler o corpo");
  }
  eq(v, esperado, quando + 'o Resultado de buscarTarefa');
};

// Confere o pedido feito à API: um GET só, para /tarefas/<id>.
const $conferirPedido = (f: { chamadas: { url: string; method: string }[] }, id: number) => {
  eq(f.chamadas.length, 1, 'buscarTarefa(' + id + ') precisa fazer um pedido só à API, e fez ' + f.chamadas.length);
  eq(f.chamadas[0].method, 'GET', 'o pedido de buscarTarefa(' + id + ') é um GET');
  eq(new URL(f.chamadas[0].url).pathname, '/tarefas/' + id, 'o caminho do pedido de buscarTarefa(' + id + ')');
};

test('tarefa encontrada: { ok: true, valor } com a tarefa conferida', async () => {
  for (const id of [7, 3]) {
    const tarefa = { ...$tarefa7, id };
    const f = $instalar({ ['GET /tarefas/' + id]: { json: { ...tarefa, dono: 'Ana' } } });
    $conferir(await $buscar(id), 'com a API respondendo 200 e a tarefa ' + id + ', ', { ok: true, valor: tarefa });
    $conferirPedido(f, id);
  }
});

test('404: a tarefa não existe', async () => {
  const f = $instalar({ 'GET /tarefas/7': { status: 404, json: { erro: 'tarefa não encontrada' } } });
  $conferir(await $buscar(7), 'com a API respondendo 404, ', { ok: false, erro: 'a tarefa 7 não existe' });
  $conferirPedido(f, 7);
  $instalar({});
  $conferir(await $buscar(42), 'com a API respondendo 404 para a tarefa 42, ', { ok: false, erro: 'a tarefa 42 não existe' });
});

test('outro status de erro: o servidor respondeu', async () => {
  for (const status of [500, 503]) {
    const f = $instalar({ 'GET /tarefas/7': { status, json: { erro: 'fora do ar' } } });
    $conferir(await $buscar(7), 'com a API respondendo ' + status + ', ', { ok: false, erro: 'o servidor respondeu ' + status });
    $conferirPedido(f, 7);
  }
});

test('sem rede: sem conexão com o servidor', async () => {
  const f = $instalar({ 'GET /tarefas/7': { falhaDeRede: true } });
  $conferir(await $buscar(7), 'sem rede, ', { ok: false, erro: 'sem conexão com o servidor' });
  $conferirPedido(f, 7);
});

test('200 com um corpo que não é uma tarefa: a resposta não é uma tarefa', async () => {
  const casos: [string, $Rotas[string]][] = [
    ['um status que não existe', { json: { ...$tarefa7, status: 'arquivada' } }],
    ['o id como texto', { json: { ...$tarefa7, id: '7' } }],
    ['o JSON null', { json: null }],
    ['um texto que não é JSON', { texto: 'tarefa 7: Revisar o PR do login' }],
  ];
  for (const [oQue, resposta] of casos) {
    const f = $instalar({ 'GET /tarefas/7': resposta });
    $conferir(await $buscar(7), 'com a API respondendo 200 e ' + oQue + ', ', { ok: false, erro: 'a resposta não é uma tarefa' });
    $conferirPedido(f, 7);
  }
});`,
          explain: c`Cada falha tem o seu ponto: o ´try/catch´ em volta do ´fetch´ pega a falta de rede, o ´status´ separa o 404 dos outros erros, e a ´lerTarefa´ decide se o corpo é uma tarefa. O ´.catch(() => null)´ no ´.json()´ manda o corpo que não é JSON para o mesmo caminho do dado inválido; um ´try/catch´ em volta do ´await resposta.json()´ dá no mesmo. Quem chama ´buscarTarefa´ recebe um ´Resultado´ e é obrigado pelo ´tsc´ a conferir o ´ok´ antes de usar o ´valor´: o caso de erro não tem como ser esquecido.` },
      ],
    },
  ],
  project: {
    id: 'ts-01-p',
    title: 'Tipos do app de tarefas',
    brief: c`Escreva os tipos do app (´Tarefa´, ´Status´ e ´Resultado<T>´, como union discriminada) e converta o código do resumo de tarefas para TypeScript, sem ´any´.

Este projeto roda no seu computador, numa pasta nova, fora da trilha. O Node 24 roda o ´.ts´ direto (´node src/main.ts´), mas não confere os tipos: quem confere é o ´tsc´, que você instala no projeto com ´npm install --save-dev typescript @types/node´. O ´tsconfig.json´ da estrutura sugerida liga as mesmas opções dos exercícios desta trilha; o módulo Scripts Node em TypeScript explica cada uma. Rode ´npx tsc´ até não sobrar erro, e então ´node src/main.ts´. Quando terminar, cole os arquivos na entrega desta página, um depois do outro, cada um com o nome dele num comentário.`,
    starter: c`tarefas-tipadas/
  package.json          { "type": "module" }
  tsconfig.json         o de baixo
  dados/
    tarefas.json        uma lista de tarefas, com algumas erradas de propósito
  src/
    tipos.ts            STATUS (as const), Status, Tarefa e Resultado<T>
    tarefas.ts          lerTarefa(json: unknown) e carregarTarefas(caminho)
    resumo.ts           o resumo de baixo, convertido
    main.ts             carrega dados/tarefas.json e mostra o resumo

// ── tsconfig.json ──
{
  "compilerOptions": {
    "target": "es2024",
    "module": "nodenext",
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "erasableSyntaxOnly": true,
    "types": ["node"]
  },
  "include": ["src"]
}

// ── o resumo em JavaScript, para converter em src/resumo.ts ──
export function pendentes(tarefas) {
  return tarefas.filter((t) => t.status !== 'feita');
}

export function porStatus(tarefas) {
  const grupos = { aberta: [], fazendo: [], feita: [] };
  for (const t of tarefas) grupos[t.status].push(t);
  return grupos;
}

export function atrasadas(tarefas, hoje) {
  return tarefas.filter((t) => t.prazo && t.prazo < hoje && t.status !== 'feita');
}

export function resumo(tarefas, hoje) {
  return ´§{tarefas.length} tarefas, §{pendentes(tarefas).length} pendentes, §{atrasadas(tarefas, hoje).length} atrasadas´;
}`,
    requirements: [
      '`src/tipos.ts` exporta `STATUS` (uma lista `as const`), `Status` derivado dela, `Tarefa` (com `readonly id` e `prazo?`) e `Resultado<T>` como union discriminada pelo `ok`; os outros arquivos importam os tipos com `import type` e caminho com `.ts`',
      '`npx tsc` termina sem nenhum erro, e o código não tem `any`, nem escrito nem implícito; `node src/main.ts` roda',
      '`src/resumo.ts` tem as quatro funções com parâmetros e retornos anotados, e `porStatus` devolve `Record<Status, Tarefa[]>`, com o objeto anotado: `const grupos: Record<Status, Tarefa[]> = { aberta: [], fazendo: [], feita: [] }`. Aqui o `satisfies` não serve: ele mantém o tipo do valor, os `[]` continuam `never[]`, e o `push` recusa a tarefa',
      '`lerTarefa(json: unknown): Tarefa | null` confere cada campo com narrowing, sem `as`, e devolve uma tarefa nova, só com os campos da `Tarefa`',
      '`carregarTarefas(caminho: string): Promise<Resultado<{ tarefas: Tarefa[]; ignoradas: number }>>` lê o arquivo com `readFile`, passa o texto por `JSON.parse` como `unknown` e cada item pela `lerTarefa`, contando os que voltam `null`; arquivo que não existe, JSON torto e um JSON que não é uma lista viram `{ ok: false, erro }`, sem lançar',
      '`main.ts` decide pelo `ok` o que mostrar: o resumo das `tarefas`, com quantas foram ignoradas por inválidas (`2 tarefas ignoradas`, do campo `ignoradas`), ou a frase do erro',
      'Um `rotuloDoStatus` com `switch` e `never` no `default` mostra o status de cada tarefa: acrescente `\'arquivada\'` à lista `STATUS`, confira que o `tsc` aponta o `switch`, e desfaça',
    ],
    stretch: [
      'Uma função `ehTarefa(valor: unknown): valor is Tarefa`, usada num `filter`, com o resultado saindo `Tarefa[]` sem `as`',
      'Um filtro no terminal (`node src/main.ts --status=feita`), conferido com uma função `ehStatus` antes de filtrar; um status inválido mostra os válidos, tirados da lista `STATUS`',
      'Um `Resultado` em que o erro também tem tipo: `{ ok: false; erro: \'arquivo-nao-existe\' | \'json-invalido\' }`, e o `main.ts` escolhe a frase com um `switch` com `never` no `default`',
      'Rode `node src/main.ts` com um erro de tipo de propósito: confira que o Node roda mesmo assim, e que só o `npx tsc` acusa',
    ],
  },
});
