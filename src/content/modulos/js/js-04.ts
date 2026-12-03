// Conferido em 2026-12-03: MDN (Usando classes, Classes, campos públicos de classe, elementos privados, get, set,
// static, instanceof, new, this com métodos presos em classes, Function.prototype.bind(), Date, extends, super,
// constructor, parâmetros predefinidos, Date.now(), Math.floor(), Map, Set, Coleções chaveadas, for...of,
// Array.from(), Map.prototype.forEach(), JSON.stringify(), Object.fromEntries(), Array.prototype.find()).
// Conferido no Node 24.22:
// - sem new: "TypeError: Class constructor Projeto cannot be invoked without 'new'"; Map() e Set() sem new:
//   "TypeError: Constructor Map requires 'new'";
// - campo #: fora da classe, casa.#tarefas para antes de rodar com "SyntaxError: Private field '#tarefas' must be
//   declared in an enclosing class"; não aparece em Object.keys, JSON.stringify nem com in; casa.tarefas e
//   casa['#tarefas'] são undefined;
// - get: casa.total() lança "TypeError: casa.total is not a function"; atribuir a um get sem set lança "TypeError: Cannot
//   set property total of #<Projeto> which has only a getter"; o get fica no prototype e não sai no JSON.stringify;
// - método solto (forEach(casa.adicionar), const marcar = viagem.marcar; marcar()): "TypeError: Cannot read properties
//   of undefined (reading '#tarefas')"; chamado em outro objeto: "Cannot read private member #atual from an object
//   whose class did not declare it";
// - extends: a subclasse sem constructor usa o de cima; o método da classe de cima chama a versão da de baixo;
//   instanceof vale para as duas; Date - Date dá milissegundos; Date se compara com < e >=; null < new Date() é true;
// - Map: 1 e '1' são chaves diferentes; ordem de entrada (set numa chave que existe não muda a posição);
//   JSON.stringify de um Map ou Set dá {}; values() devolve um iterador, sem length. Objeto: obj[1] e obj['1'] são a
//   mesma chave, um objeto como chave vira '[object Object]', e as chaves de inteiro vêm primeiro, em ordem crescente.
//   Set compara objetos pela referência; o forEach do Map recebe (valor, chave).
import { c, defineModule } from '../../helpers.ts';
import { js, mdn } from '../../refs.ts';

const R = {
  // Lição 1
  usandoClasses: mdn('Web/JavaScript/Guide/Using_classes', 'Usando classes (inglês)', 'en-US'),
  classes: js('Classes', 'Classes'),
  camposPublicos: js('Classes/Public_class_fields', 'Campos públicos de classe (inglês)', 'en-US'),
  privados: js('Classes/Private_elements', 'Elementos privados (inglês)', 'en-US'),
  get: js('Functions/get', 'get'),
  set: js('Functions/set', 'set'),
  static: js('Classes/static', 'static'),
  instanceof: js('Operators/instanceof', 'instanceof'),
  new: js('Operators/new', 'Operador new'),
  this: js('Operators/this', 'this (inglês)', 'en-US'),
  bind: js('Global_Objects/Function/bind', 'Function.prototype.bind()'),
  date: js('Global_Objects/Date', 'Date'),
  // Lição 2
  extends: js('Classes/extends', 'extends'),
  super: js('Operators/super', 'super'),
  construtor: js('Classes/constructor', 'constructor'),
  padrao: js('Functions/Default_parameters', 'Parâmetros predefinidos'),
  dateNow: js('Global_Objects/Date/now', 'Date.now()'),
  floor: js('Global_Objects/Math/floor', 'Math.floor()'),
  // Lição 3
  map: js('Global_Objects/Map', 'Map'),
  conjunto: js('Global_Objects/Set', 'Set'),
  colecoes: mdn('Web/JavaScript/Guide/Keyed_collections', 'Coleções chaveadas'),
  forOf: js('Statements/for...of', 'for...of'),
  arrayFrom: js('Global_Objects/Array/from', 'Array.from()'),
  mapForEach: js('Global_Objects/Map/forEach', 'Map.prototype.forEach()'),
  stringify: js('Global_Objects/JSON/stringify', 'JSON.stringify()'),
  fromEntries: js('Global_Objects/Object/fromEntries', 'Object.fromEntries()'),
  find: js('Global_Objects/Array/find', 'Array.prototype.find()'),
};

export default defineModule({
  id: 'js-04', num: 4, tecnologia: 'js',
  title: 'Classes, Map e Set',
  summary: 'Modelar dados com classes e usar as coleções certas para cada problema.',
  goals: [
    c`Modelar os dados do app com ´class´: campos, ´constructor´, métodos, ´get´ e ´set´, campos privados ´#´ e uma fábrica ´static´`,
    c`Herdar com ´extends´ e ´super´ quando uma classe é um tipo de outra, e compor, recebendo um relógio no ´constructor´, quando ela só usa a outra`,
    c`Indexar por id com ´Map´ e guardar valores sem repetição com ´Set´, sabendo quando um objeto comum basta`,
    c`Percorrer ´Map´ e ´Set´ com ´for...of´, ´entries()´ e ´Array.from´`,
  ],
  lessons: [
    // ─────────────────────────────── Lição 1 ───────────────────────────────
    {
      id: 'js-04-l1', title: 'Classes para modelar', minutes: 35,
      refs: [R.usandoClasses(), R.classes(), R.privados(), R.static()],
      theory: c`
Até aqui, uma tarefa era um objeto comum, e o que se faz com ela ficava em funções soltas, como ´concluir(tarefa)´. Nada impedia um ´tarefa.feita = 'sim'´ perdido num canto do código. Uma **classe** junta os dados e o que se faz com eles num lugar só, e decide o que o código de fora pode mexer.

No módulo Erros e módulos ESM, você escreveu a ´ValidationError´, uma classe que estende ´Error´. Aqui as classes são suas, do zero, para os dados do app.

### ´class´, campos, ´constructor´ e métodos

´´´js
class Projeto {
  arquivado = false;          // campo: cada projeto criado ganha o seu

  constructor(nome, dono) {   // roda a cada new Projeto(…)
    this.nome = nome;         // this é o projeto que está sendo criado
    this.dono = dono;
  }

  arquivar() {                // método: todo projeto tem
    this.arquivado = true;
  }
}

const casa = new Projeto('Casa', 'ana');
casa.arquivar();
console.log(casa.nome, casa.arquivado);   // Casa true
´´´

- ´new Projeto(…)´ cria um objeto novo, preenche os campos, roda o ´constructor´ com o objeto em ´this´ e devolve o objeto.
- Um **campo** é escrito no corpo da classe, com o valor inicial. Cada objeto ganha o seu: com ´tags = []´, cada projeto teria o próprio array.
- Um **método** é escrito sem ´function´ e sem vírgula entre um e outro. Dentro dele, ´this´ é o objeto antes do ponto: em ´casa.arquivar()´, é ´casa´.
- Sem o ´new´, a classe recusa: ´Projeto('Casa')´ lança ´TypeError: Class constructor Projeto cannot be invoked without 'new'´.

### Campos privados: ´#´

´´´js
class Projeto {
  #tarefas = [];              // privado: só o código dentro da classe enxerga

  constructor(nome) {
    this.nome = nome;
  }

  adicionar(titulo) {
    this.#tarefas.push(titulo);
  }

  get total() {               // o get vem logo abaixo
    return this.#tarefas.length;
  }
}

const casa = new Projeto('Casa');
casa.adicionar('Pagar a conta de luz');
casa.total;             // 1
casa.tarefas;           // undefined: #tarefas e tarefas são nomes diferentes
Object.keys(casa);      // [ 'nome' ]
JSON.stringify(casa);   // {"nome":"Casa"}
´´´

- O ´#´ faz parte do nome, e o campo é declarado no corpo da classe. Declarado sem valor, como o ´#nome;´ logo abaixo, ele começa ´undefined´.
- Fora da classe, ´casa.#tarefas´ nem roda: o arquivo para antes da primeira linha, com ´SyntaxError: Private field '#tarefas' must be declared in an enclosing class´.
- O campo não aparece no ´Object.keys´, no ´JSON.stringify´ nem no ´in´. Já um ´_tarefas´, com sublinhado, é só um combinado entre pessoas: aparece em todo lugar, e qualquer código troca.
- Quem usa o ´Projeto´ mexe pelos métodos. Se a lista virar um ´Map´ amanhã, nada fora da classe muda.

### ´get´ e ´set´

Um ´get´ é um método que se lê como um campo, sem parênteses. Ele roda a cada leitura, então o valor nunca fica velho: o ´casa.total´ de cima conta a lista na hora. Com parênteses, ´casa.total()´ lança ´TypeError: casa.total is not a function´, porque a leitura já devolveu o número.

Um ´set´ roda quando alguém atribui, e é o lugar de conferir o valor. Os dois costumam vir juntos, com o valor guardado num campo privado:

´´´js
class Projeto {
  #nome;

  constructor(nome) {
    this.nome = nome;         // passa pelo set, então também é conferido
  }

  get nome() {
    return this.#nome;
  }

  set nome(novo) {
    if (typeof novo !== 'string' || novo.trim() === '') {
      throw new TypeError('o projeto precisa de um nome');
    }
    this.#nome = novo.trim();
  }
}

const casa = new Projeto('  Casa ');
casa.nome;          // 'Casa'
casa.nome = '';     // TypeError: o projeto precisa de um nome
´´´

Um ´get´ sem ´set´ é só de leitura: num módulo (como os arquivos com ´import´ e ´export´) ou dentro de uma classe, ´casa.total = 5´ lança ´TypeError: Cannot set property total of #<Projeto> which has only a getter´. Num script comum, fora desses lugares, a atribuição é ignorada em silêncio. E o ´get´ fica na classe, e não no objeto: o ´JSON.stringify´ não o mostra.

### ´static´: criar a partir do JSON

O que chega de uma API ou de um arquivo passa pelo ´JSON.parse´, que só cria objetos comuns: sem os métodos, e com as datas em texto. Um método ´static´ é chamado na própria classe, antes de existir um objeto, e é o lugar de converter:

´´´js
class Projeto {
  // … os campos, o constructor e os métodos de antes

  static de(json) {
    const projeto = new Projeto(json.nome);
    projeto.criadoEm = new Date(json.criadoEm);   // no JSON, a data é um texto
    for (const titulo of json.tarefas) projeto.adicionar(titulo);
    return projeto;
  }
}

const json = JSON.parse('{"nome":"Casa","criadoEm":"2026-11-30","tarefas":["Pagar a conta de luz"]}');
const casa = Projeto.de(json);
casa.total;      // 1
casa.de;         // undefined: o static fica na classe, e não em cada projeto
´´´

### ´instanceof´

´casa instanceof Projeto´ diz se ´casa´ foi criado pela classe. O ´json´ de cima tem os mesmos campos, mas não é um projeto: ´json instanceof Projeto´ dá ´false´, e ´json.adicionar´ não existe. É para isso que serve o ´de´.

### Um método solto perde o ´this´

´´´js
const casa = new Projeto('Casa');
['Pagar a conta de luz', 'Comprar pão'].forEach(casa.adicionar);
// TypeError: Cannot read properties of undefined (reading '#tarefas')
´´´

´casa.adicionar´, sem os parênteses, é só a função. O ´forEach´ a chama sem nada antes do ponto, e o ´this´ fica ´undefined´. O mesmo vale para um método guardado numa variável (´const adicionar = casa.adicionar´) ou passado a um ´setTimeout´ ou a um ´addEventListener´: a função roda sem o ´casa´, e o ´this´ vira ´undefined´ ou outro objeto. A correção é uma arrow que chama o método no objeto: ´forEach((titulo) => casa.adicionar(titulo))´.
`,
      exercises: [
        { id: 'js-04-l1-x1', type: 'exemplo', nivel: 1,
          refs: [R.usandoClasses('Accessor fields'), R.privados('Private fields'), R.static('Chamada de métodos estáticos'), R.instanceof('Descrição')],
          prompt: c`O ´Projeto´ da teoria inteiro: dois campos privados, um par ´get´/´set´ para o nome, um ´get´ calculado e a fábrica ´static´ que converte o JSON. Clique em **Executar no Node** para conferir.`,
          code: c`class Projeto {
  #nome;
  #tarefas = [];

  constructor(nome) {
    this.nome = nome;
  }

  get nome() {
    return this.#nome;
  }

  set nome(novo) {
    if (typeof novo !== 'string' || novo.trim() === '') {
      throw new TypeError('o projeto precisa de um nome');
    }
    this.#nome = novo.trim();
  }

  adicionar(titulo) {
    this.#tarefas.push(titulo);
  }

  get total() {
    return this.#tarefas.length;
  }

  static de(json) {
    const projeto = new Projeto(json.nome);
    projeto.criadoEm = new Date(json.criadoEm);
    for (const titulo of json.tarefas) projeto.adicionar(titulo);
    return projeto;
  }
}

const json = JSON.parse('{"nome":" Casa ","criadoEm":"2026-11-30","tarefas":["Pagar a conta de luz"]}');
const casa = Projeto.de(json);
casa.adicionar('Comprar pão');

console.log(casa.nome, casa.total, casa.criadoEm instanceof Date);
console.log(casa instanceof Projeto, json instanceof Projeto, casa.de);
console.log(Object.keys(casa), JSON.stringify(casa));

try {
  casa.nome = '   ';
} catch (erro) {
  console.log(erro.message, '|', casa.nome);
}`,
          output: `Casa 2 true
true false undefined
[ 'criadoEm' ] {"criadoEm":"2026-11-30T00:00:00.000Z"}
o projeto precisa de um nome | Casa`,
          explain: c`O ´nome´ passa pelo ´set´ até no ´constructor´, e por isso sai sem os espaços. ´Object.keys´ e ´JSON.stringify´ mostram só o ´criadoEm´, o único campo comum: os privados ficam de fora, e o ´get´ do nome também, porque mora na classe, e não no objeto. Quando o ´set´ recusa o nome vazio, o projeto continua com o nome de antes. Para mandar um projeto para uma API, monte o objeto que você quer mandar, como ´{ nome: casa.nome, total: casa.total }´.` },

        { id: 'js-04-l1-q1', type: 'quiz', nivel: 1,
          refs: [R.privados('Private fields'), R.usandoClasses('Private fields')],
          q: 'O `Projeto` guarda as tarefas no campo `#tarefas`. O que acontece com esse campo fora da classe?',
          code: c`class Projeto {
  #tarefas = [];

  adicionar(titulo) {
    this.#tarefas.push(titulo);
  }
}

const casa = new Projeto();
casa.adicionar('Pagar a conta de luz');`,
          options: [
            'Funciona como um `_tarefas`: é só um aviso para as pessoas, e `casa.#tarefas` lê a lista de fora',
            'Aparece no `Object.keys(casa)` e no `JSON.stringify`, mas o código de fora não consegue trocá-lo',
            'Só o código da classe o lê: `casa.#tarefas` escrito fora dela para o arquivo com um `SyntaxError`',
            'O `#` não faz parte do nome: `casa.tarefas` e `casa["#tarefas"]` leem a mesma lista de tarefas',
          ],
          answer: 2,
          explain: c`O ´#´ faz o campo ser da classe: só os métodos dela o leem. Fora dela, ´casa.#tarefas´ nem roda, porque o arquivo para antes da primeira linha com ´SyntaxError: Private field '#tarefas' must be declared in an enclosing class´. O campo também não aparece no ´Object.keys´ nem no ´JSON.stringify´, e ´casa.tarefas´ e ´casa['#tarefas']´ dão ´undefined´: são outros nomes. O ´_tarefas´ é o contrário: um combinado entre pessoas, que não esconde nada.` },

        { id: 'js-04-l1-s1', type: 'saida', nivel: 2,
          refs: [R.camposPublicos(), R.get('Descrição'), R.static('Descrição'), R.stringify('Descrição')],
          prompt: 'A checklist de uma tarefa, com um campo privado, um `get` e um `static`. O que aparece na saída, linha por linha?',
          dicas: ['Um `get` roda na hora da leitura: o `antes` guardou o valor daquele momento. E um `static` fica na classe, e não em cada objeto.'],
          code: c`class Checklist {
  #feitos = 0;

  constructor(itens) {
    this.itens = itens;
  }

  marcar() {
    this.#feitos++;
  }

  get progresso() {
    return this.#feitos + '/' + this.itens.length;
  }

  static vazia() {
    return new Checklist([]);
  }
}

const viagem = new Checklist(['passagem', 'hotel', 'seguro']);
const antes = viagem.progresso;
viagem.marcar();
console.log(antes, viagem.progresso);
console.log(typeof viagem.progresso, typeof viagem.marcar);
console.log(viagem.vazia, Checklist.vazia().progresso);

const copia = JSON.parse(JSON.stringify(viagem));
console.log(copia, copia instanceof Checklist);`,
          answer: `0/3 1/3
string function
undefined 0/0
{ itens: [ 'passagem', 'hotel', 'seguro' ] } false`,
          hint: c`O ´JSON.stringify´ leva só os campos comuns do objeto, e o ´JSON.parse´ devolve um objeto comum.`,
          explain: c`O ´antes´ guardou o texto que o ´get´ devolveu naquela leitura, ´'0/3'´; a leitura seguinte roda o ´get´ de novo e vê o ´marcar()´. Lido, o ´get´ é o valor que ele devolve, um texto, e não uma função. O ´static vazia´ existe em ´Checklist´, e não na ´viagem´. Na ida e volta pelo JSON, sobra só o campo comum ´itens´: o ´#feitos´ some, e o objeto novo é comum, sem a classe, sem o ´marcar´ e sem o ´progresso´.` },

        { id: 'js-04-l1-g1', type: 'lacuna', nivel: 2,
          refs: [R.privados('Private fields'), R.get(), R.set(), R.static(), R.new(), R.instanceof()],
          prompt: 'Cada tarefa recebe comentários. Complete a classe `Comentario` e as duas linhas do fim.',
          contexto: c`O ´texto´ fica num campo privado, lido e trocado só pelo par ´get´/´set´, que tira os espaços das pontas e recusa um texto vazio. ´Comentario.de(json)´ é chamada na própria classe e cria o comentário. A saída é a dos comentários no fim do código.`,
          dicas: [
            'As lacunas seguem a ordem da teoria: o sinal que deixa um campo privado, as duas palavras de uma propriedade calculada (uma lê, a outra recebe o valor), a que põe o método na classe, a que cria o objeto e o operador que confere a classe.',
            'O campo privado leva um caractere colado no nome, o mesmo de `this.#texto`. O método que lê não recebe parâmetro; o que recebe o valor novo, sim.',
            'O método chamado como `Comentario.de(…)`, sem um comentário antes do ponto, é da classe. Dentro dele, o objeto é criado com a mesma palavra de `new Date()`. No fim, o operador pergunta se `comentario` foi criado por `Comentario`.',
          ],
          code: c`class Comentario {
  {{0}}texto;

  constructor(autor, texto) {
    this.autor = autor;
    this.texto = texto;   // passa pelo set
  }

  {{1}} texto() {
    return this.#texto;
  }

  {{2}} texto(novo) {
    if (novo.trim() === '') throw new Error('o comentário está vazio');
    this.#texto = novo.trim();
  }

  {{3}} de(json) {
    return {{4}} Comentario(json.autor, json.texto);
  }
}

const comentario = Comentario.de({ autor: 'Ana', texto: '  Comprei o pão  ' });
console.log(comentario {{5}} Comentario, comentario.texto);   // → true Comprei o pão
console.log(Object.keys(comentario));                         // → [ 'autor' ]`,
          answers: [['#'], ['get'], ['set'], ['static'], ['new'], ['instanceof']],
          explain: c`O ´#texto´ só é lido dentro da classe, e por isso ´Object.keys´ mostra só o ´autor´. O ´set texto´ roda também no ´constructor´, no ´this.texto = texto´: o texto chega com espaços e é guardado aparado. O ´static´ deixa chamar ´Comentario.de(…)´ antes de existir um comentário, e o ´new´ é obrigatório: ´Comentario(…)´ sem ele lança ´TypeError´.` },

        { id: 'js-04-l1-q2', type: 'quiz', nivel: 2,
          refs: [R.this('Bound methods in classes'), R.bind('Criando uma função vinculada')],
          q: 'O que acontece ao rodar o código abaixo?',
          code: c`class Checklist {
  #feitos = 0;

  marcar() {
    this.#feitos++;
  }

  get progresso() {
    return this.#feitos + ' feitos';
  }
}

const viagem = new Checklist();
const marcar = viagem.marcar;
marcar();
console.log(viagem.progresso);`,
          options: [
            'Mostra `1 feitos`: a variável `marcar` guarda o método da `viagem`, com o objeto junto',
            'Lança `TypeError`: chamada sem `viagem.` antes, a função roda com o `this` igual a `undefined`',
            'Mostra `0 feitos`: a função solta soma 1 num `#feitos` novo, que some no fim da chamada',
            'Lança `SyntaxError`: um método só pode ser chamado com o ponto, e não guardado numa variável',
          ],
          answer: 1,
          explain: c`´viagem.marcar´, sem parênteses, é só a função, e ela não lembra de onde veio: o ´this´ é decidido na chamada, pelo que vem antes do ponto. Em ´marcar()´ não vem nada, e o ´this.#feitos´ lança ´TypeError: Cannot read properties of undefined (reading '#feitos')´. O mesmo acontece com ´forEach(viagem.marcar)´. Para passar o método adiante, use uma arrow, ´() => viagem.marcar()´, ou ´viagem.marcar.bind(viagem)´, que cria uma função presa ao objeto.` },

        { id: 'js-04-l1-d1', type: 'desafio', nivel: 3,
          refs: [R.privados('Private fields'), R.get('Descrição'), R.static('Chamada de métodos estáticos'), R.date('Calculando o tempo decorrido')],
          prompt: c`Escreva a classe ´Tarefa´ do app:

- ´new Tarefa(titulo, prazo)´ guarda o ´titulo´ e o ´prazo´, um ´Date´; sem o segundo argumento, ´prazo´ fica ´null´;
- ´concluir()´ marca a tarefa como concluída e guarda a data da conclusão num campo **privado**, ´#concluidaEm´;
- ´get concluida´ diz se a tarefa foi concluída: ´true´ ou ´false´;
- ´get atrasada´ diz se a tarefa está atrasada: ela tem prazo, o prazo já passou e ela não foi concluída;
- ´static de(json)´ cria uma ´Tarefa´ a partir de um objeto que veio do ´JSON.parse´, como ´{ "titulo": "Pagar a conta de luz", "prazo": "2026-12-10", "concluida": false }´. O ´prazo´ chega como texto e vira ´Date´ (´new Date(texto)´); sem ´prazo´, ou com ´null´, a tarefa fica sem prazo; com ´"concluida": true´, ela já vem concluída. Um ´titulo´ que não é texto, ou que só tem espaços, lança um erro.`,
          contexto: c`| Código | O que se espera |
|---|---|
| ´new Tarefa('Ler', new Date('2001-01-01')).atrasada´ | ´true´: o prazo já passou |
| a mesma tarefa, depois de ´concluir()´ | ´concluida´ ´true´ e ´atrasada´ ´false´ |
| ´new Tarefa('Ler', new Date('2999-01-01')).atrasada´ | ´false´ |
| ´new Tarefa('Ler').atrasada´ | ´false´: sem prazo, a tarefa nunca atrasa |
| ´Object.keys(tarefa)´ e ´JSON.stringify(tarefa)´, antes e depois de ´concluir()´ | iguais: a conclusão não aparece de fora |
| ´Tarefa.de({ titulo: 'Ler', prazo: '2026-12-10' })´ | uma ´Tarefa´ com o ´prazo´ igual a ´new Date('2026-12-10')´ |
| ´Tarefa.de({ titulo: '   ' })´ | lança um erro |

Os testes usam prazos longe de hoje (2001 e 2999) e prazos a um minuto da hora atual, antes e depois: a hora de agora vem do próprio sistema, com ´new Date()´, lida a cada vez. A próxima lição mostra como testar com um relógio que o teste controla.`,
          dicas: [
            'Comece pelo `constructor`: ele guarda o título e o prazo, com `null` como valor padrão do parâmetro. O campo privado é declarado no corpo da classe, antes do `constructor`, já com o valor inicial, `#concluidaEm = null` (declarado sem valor, ele começaria `undefined`), e só o `concluir()` o preenche.',
            '`concluida` e `atrasada` são `get`: lidos sem parênteses e calculados a cada leitura, a partir do campo privado e do prazo. Guardado num campo, o valor não acompanharia o `concluir()` nem a passagem do tempo. Um `Date` se compara com `<` direto, mas confira antes se há prazo: `null < new Date()` dá `true`.',
            'O `static de(json)` confere o título primeiro (`typeof` e `trim()`) e lança um `Error` quando ele não serve. Depois cria a tarefa com `new`, convertendo o prazo só quando ele vem, e usa o próprio `concluir()` na tarefa que já chega concluída, antes de devolvê-la.',
          ],
          starter: c`class Tarefa {
  // o campo privado da data da conclusão

  constructor(titulo, prazo) {
    // guarde o título e o prazo (sem prazo: null)
  }

  // concluir(), get concluida, get atrasada e static de(json)
}`,
          solution: c`class Tarefa {
  #concluidaEm = null;

  constructor(titulo, prazo = null) {
    this.titulo = titulo;
    this.prazo = prazo;
  }

  concluir() {
    this.#concluidaEm = new Date();
  }

  get concluida() {
    return this.#concluidaEm !== null;
  }

  get atrasada() {
    return this.prazo !== null && this.prazo < new Date() && !this.concluida;
  }

  static de(json) {
    if (typeof json.titulo !== 'string' || json.titulo.trim() === '') {
      throw new Error('a tarefa precisa de um título');
    }
    const tarefa = new Tarefa(json.titulo, json.prazo ? new Date(json.prazo) : null);
    if (json.concluida === true) tarefa.concluir();
    return tarefa;
  }
}`,
          tests: c`// Os prazos dos testes ficam longe de hoje, ou a um minuto da hora atual: a hora de agora vem do sistema (new Date()).
const $PASSADO = '2001-01-01';
const $FUTURO = '2999-01-01';
const $UM_MINUTO = 60_000;

const $mostrar = (v) => {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? 'uma data inválida (Invalid Date)' : 'new Date(\'' + v.toISOString() + '\')';
  return JSON.stringify(v) ?? String(v);
};
const $msg = (e) => String(e?.message ?? e);

// Explica em português um erro que escapou do código da Tarefa, pelo tipo e pela mensagem dele.
const $porque = (e) => {
  const m = $msg(e);
  if (e instanceof ReferenceError) return ': o código usa um nome que não existe. Confira se os nomes estão escritos igual em todo lugar (os campos levam this., e o privado, this.#)';
  if (!(e instanceof TypeError)) return '';
  if (/cannot be invoked without 'new'/.test(m)) return ': faltou o new. Uma classe só cria objetos com new, como new Tarefa(titulo, prazo)';
  if (/which has only a getter/.test(m)) return ': o código atribuiu a um get (como this.concluida = …), que só lê. Para marcar a tarefa, chame concluir(), que preenche o campo privado';
  if (/Cannot read private member/.test(m)) return ': um campo # só existe nos objetos que a própria classe criou com new. Confira se o método é chamado numa Tarefa';
  if (/reading '#/.test(m)) return ': o this ficou undefined. Um método passado adiante sem o objeto (como forEach(tarefa.concluir)) perde o this: chame-o com o objeto antes do ponto';
  if (/is not a function/.test(m)) return ': o código chamou como função algo que não é. Um get se lê sem parênteses: this.concluida, e não this.concluida()';
  return ': o código usou um valor que não é o esperado, como undefined';
};

// Roda uma chamada do seu código (descrita em oQue) e explica em português um erro que escapar dela.
const $rodar = (oQue, fn) => {
  try {
    return fn();
  } catch (e) {
    throw new Error(oQue + ' lançou um erro (' + $msg(e) + ')' + $porque(e));
  }
};

const $classe = () => ok(typeof Tarefa === 'function', 'declare a classe Tarefa: class Tarefa { … }');

// Vira true quando uma tarefa nova vem sem conclusão: daí em diante, uma tarefa nova concluída é sinal de que
// a conclusão de outra passou para ela.
let $jaVeioAberta = false;

// Cria a tarefa pelo constructor, com ou sem o prazo, e confere que ela não vem concluída.
const $nova = (titulo, prazo) => {
  $classe();
  const chamada = 'new Tarefa(' + $mostrar(titulo) + (prazo === undefined ? '' : ', ' + $mostrar(prazo)) + ')';
  const t = $rodar(chamada, () => (prazo === undefined ? new Tarefa(titulo) : new Tarefa(titulo, prazo)));
  if (typeof Object.getOwnPropertyDescriptor(Tarefa.prototype, 'concluida')?.get !== 'function') return t;
  let concluida;
  try {
    concluida = t.concluida;
  } catch {
    return t;
  }
  if (concluida !== true) {
    $jaVeioAberta = true;
    return t;
  }
  if ($jaVeioAberta) throw new Error(chamada + ' já veio concluída, e as primeiras tarefas dos testes vinham sem conclusão: o concluir() de outra tarefa passou para esta. A conclusão ficou fora da tarefa (numa variável fora da classe ou num static), e todas dividem a mesma. Guarde a data num campo privado de cada tarefa, #concluidaEm = null, declarado no corpo da classe');
  throw new Error(chamada + ' já veio concluída, antes de qualquer concluir(): o get concluida deu true numa tarefa nova. Um campo privado declarado sem valor começa undefined (e undefined !== null dá true): dê o valor inicial na declaração, #concluidaEm = null');
};

// Confere que nome é um get da classe (get nome() { … }), e não um método nem um campo guardado na tarefa.
const $conferirGet = (nome, tarefa) => {
  const d = Object.getOwnPropertyDescriptor(Tarefa.prototype, nome);
  if (d && typeof d.value === 'function') throw new Error(nome + ' é um método, e aqui ele é um get: escreva get ' + nome + '() { … }, que se lê sem parênteses (tarefa.' + nome + ', e não tarefa.' + nome + '())');
  if (!d?.get && typeof tarefa?.[nome] === 'function' && Object.hasOwn(tarefa, nome)) throw new Error(nome + ' é uma função guardada num campo (' + nome + ' = () => …), e aqui ele é um get: escreva get ' + nome + '() { … } no corpo da classe, que se lê sem parênteses');
  if (!d?.get && Object.hasOwn(tarefa, nome)) throw new Error(nome + ' é um campo guardado na tarefa, e aqui ele é um get: um valor guardado não acompanha o concluir() nem a passagem do tempo. Escreva get ' + nome + '() { … }, calculado a cada leitura');
  ok(typeof d?.get === 'function', 'declare o get ' + nome + ' na classe: get ' + nome + '() { return … }');
};

// Lê um dos get (concluida ou atrasada): confere que é um get e que devolve true ou false.
const $ler = (tarefa, nome) => {
  $conferirGet(nome, tarefa);
  const v = $rodar('ler tarefa.' + nome, () => tarefa[nome]);
  ok(typeof v === 'boolean', nome + ' precisa ser true ou false, e veio ' + $mostrar(v) + (v === undefined ? ' (faltou o return no get ' + nome + '?)' : ': devolva o resultado de uma comparação (como this.#concluidaEm !== null), e não um valor guardado'));
  return v;
};

// Tudo o que se vê de fora da tarefa: cada campo próprio (também os não enumeráveis e os Symbol), com o valor e o JSON dele.
const $json = (v) => {
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
};
const $porFora = (t) => new Map(Reflect.ownKeys(t).map((k) => {
  const v = Object.getOwnPropertyDescriptor(t, k).value;
  return [k, { v, json: $json(v) }];
}));

const $concluir = (tarefa) => {
  ok(typeof tarefa.concluir === 'function', 'declare o método concluir() na classe');
  $rodar('tarefa.concluir()', () => tarefa.concluir());
};

// Confere que de é um static da classe: Tarefa.de(json).
const $conferirDe = () => {
  $classe();
  if (typeof Tarefa.de === 'function') return;
  if (typeof Tarefa.prototype.de === 'function') throw new Error('de é um método de cada tarefa, e aqui ele é da classe: escreva static antes dele (static de(json) { … }), para chamar Tarefa.de(json) quando ainda não existe tarefa nenhuma');
  throw new Error('declare a fábrica static de(json) na classe: Tarefa.de(json) cria a tarefa a partir do JSON, e o constructor continua recebendo o titulo e o prazo');
};

const $de = (json) => $rodar('Tarefa.de(' + $mostrar(json) + ')', () => Tarefa.de(json));

// Confere que Tarefa.de devolveu uma Tarefa.
const $conferirTarefa = (t, json) => {
  ok(t instanceof Tarefa, 'Tarefa.de(' + $mostrar(json) + ') precisa devolver uma Tarefa (instanceof Tarefa), e devolveu ' + $mostrar(t) + (t === undefined ? ' (faltou o return?)' : ': crie a tarefa com new Tarefa(…) e devolva a tarefa criada'));
};

test('new Tarefa(titulo, prazo) guarda o título e o prazo', () => {
  const prazo = new Date($FUTURO);
  const t = $nova('Pagar a conta de luz', prazo);
  eq(t.titulo, 'Pagar a conta de luz', 'o constructor guarda o primeiro argumento em this.titulo');
  ok(t.prazo === prazo, 'o constructor guarda o segundo argumento, o Date do prazo, em this.prazo, e ele veio ' + $mostrar(t.prazo));
  const semPrazo = $nova('Comprar pão');
  ok(semPrazo.prazo === null, 'sem o segundo argumento, o prazo fica null, e veio ' + $mostrar(semPrazo.prazo) + ': use null como valor padrão do parâmetro (prazo = null)');
});

test('concluir() marca a tarefa, e concluida é um get', () => {
  const t = $nova('Pagar a conta de luz', new Date($FUTURO));
  $conferirGet('concluida', t);
  eq($ler(t, 'concluida'), false, 'uma tarefa nova não está concluída: concluida começa false');
  $concluir(t);
  eq($ler(t, 'concluida'), true, 'depois de concluir(), concluida é true: o get confere o campo privado que o concluir() preencheu');
});

// Pelo comportamento, qualquer que seja o nome: o concluir() não pode mudar nada que se veja de fora da tarefa.
test('a data da conclusão fica num campo privado (#)', () => {
  const t = $nova('Pagar a conta de luz', new Date($FUTURO));
  const antes = $porFora(t);
  const jsonAntes = $json(t);
  $concluir(t);
  const depois = $porFora(t);
  const mudaram = [...new Set([...antes.keys(), ...depois.keys()])].filter((k) => {
    const a = antes.get(k);
    const d = depois.get(k);
    return !a || !d || !Object.is(a.v, d.v) || a.json !== d.json;
  }).map(String);
  ok(mudaram.length === 0, 'o concluir() mudou ' + (mudaram.length === 1 ? 'o campo público ' : 'os campos públicos ') + mudaram.join(', ') + ' da tarefa: um campo público aparece no Object.keys e no JSON, e qualquer código de fora o troca. Guarde a data da conclusão num campo privado, #concluidaEm, declarado no corpo da classe (um _ no começo do nome é só um combinado, e não esconde nada)');
  const jsonDepois = $json(t);
  ok(jsonAntes === jsonDepois, 'o JSON.stringify da tarefa mudou com o concluir() (antes ' + jsonAntes + ', depois ' + jsonDepois + '): a conclusão aparece de fora. Guarde a data num campo privado, #concluidaEm, lido só dentro da classe');
});

test('atrasada é um get: tem prazo, o prazo passou e a tarefa não foi concluída', () => {
  const vencida = $nova('Pagar a conta de luz', new Date($PASSADO));
  $conferirGet('atrasada', vencida);
  eq($ler(vencida, 'atrasada'), true, 'com o prazo em 2001, a tarefa está atrasada: compare o prazo com a hora de agora');
  const noPrazo = $nova('Renovar o passaporte', new Date($FUTURO));
  eq($ler(noPrazo, 'atrasada'), false, 'com o prazo em 2999, a tarefa não está atrasada: compare o prazo com a hora de agora (new Date()), e não com uma data fixa');
  const venceuAgora = $nova('Responder o e-mail', new Date(Date.now() - $UM_MINUTO));
  eq($ler(venceuAgora, 'atrasada'), true, 'com o prazo 1 minuto atrás, a tarefa está atrasada: compare o prazo com a hora de agora, lida a cada leitura (new Date() ou Date.now()), e não com uma data fixa');
  const venceLogo = $nova('Ligar para o banco', new Date(Date.now() + $UM_MINUTO));
  eq($ler(venceLogo, 'atrasada'), false, 'com o prazo daqui a 1 minuto, a tarefa ainda não está atrasada: compare o prazo com a hora de agora, lida a cada leitura (new Date() ou Date.now()), e não com uma data fixa');
  const semPrazo = $nova('Comprar pão');
  eq($ler(semPrazo, 'atrasada'), false, 'sem prazo, a tarefa nunca está atrasada: confira se há prazo antes de comparar (null < new Date() dá true, porque o null vira 0 na comparação)');
  $concluir(vencida);
  eq($ler(vencida, 'atrasada'), false, 'depois de concluir(), a tarefa com o prazo em 2001 não está mais atrasada: o get confere a conclusão a cada leitura');
});

test('cada tarefa tem a própria conclusão', () => {
  const a = $nova('Pagar a conta de luz', new Date($PASSADO));
  const b = $nova('Comprar pão', new Date($PASSADO));
  $concluir(a);
  eq($ler(b, 'concluida'), false, 'concluir() numa tarefa marcou outra também: a data da conclusão é um campo de cada tarefa (#concluidaEm, no corpo da classe), e não uma variável fora da classe nem um static');
  eq($ler(b, 'atrasada'), true, 'concluir() numa tarefa tirou o atraso de outra: a conclusão é um campo de cada tarefa');
});

test('Tarefa.de(json) é static e cria uma Tarefa do JSON', () => {
  $conferirDe();
  const json = JSON.parse('{"titulo":"Pagar a conta de luz","prazo":"2026-12-10","concluida":false}');
  const antes = structuredClone(json);
  const t = $de(json);
  $conferirTarefa(t, json);
  eq(t.titulo, 'Pagar a conta de luz', 'a tarefa criada por Tarefa.de tem o título do JSON');
  ok(t.prazo instanceof Date, 'o prazo da tarefa criada por Tarefa.de precisa ser um Date, e veio ' + $mostrar(t.prazo) + ': no JSON, a data é um texto. Converta com new Date(json.prazo)');
  eq(t.prazo.getTime(), new Date('2026-12-10').getTime(), 'o prazo precisa ser new Date(\'2026-12-10\'), e veio ' + $mostrar(t.prazo));
  eq($ler(t, 'concluida'), false, 'com "concluida": false, a tarefa vem sem conclusão');
  eq(json, antes, 'Tarefa.de mudou o objeto recebido: monte a tarefa sem trocar os campos do json');
});

test('Tarefa.de: sem prazo, e já concluída', () => {
  $conferirDe();
  for (const json of [{ titulo: 'Comprar pão' }, { titulo: 'Comprar pão', prazo: null }]) {
    const t = $de(json);
    $conferirTarefa(t, json);
    ok(t.prazo === null, 'com ' + $mostrar(json) + ', a tarefa fica sem prazo (null), e veio ' + $mostrar(t.prazo) + (t.prazo instanceof Date ? ': new Date(undefined) e new Date(null) também criam um Date (um inválido, outro de 1970). Converta só quando o prazo vier' : ''));
    eq($ler(t, 'atrasada'), false, 'com ' + $mostrar(json) + ', a tarefa não tem prazo, então não está atrasada');
  }
  const json = { titulo: 'Pagar a conta de luz', prazo: $PASSADO, concluida: true };
  const feita = $de(json);
  $conferirTarefa(feita, json);
  eq($ler(feita, 'concluida'), true, 'com "concluida": true, a tarefa já vem concluída: chame concluir() na tarefa criada');
  eq($ler(feita, 'atrasada'), false, 'uma tarefa que já vem concluída não está atrasada, mesmo com o prazo em 2001');
});

test('Tarefa.de recusa um título vazio ou que não é texto', () => {
  $conferirDe();
  for (const json of [{ titulo: '' }, { titulo: '   ' }, { titulo: 42 }, { prazo: '2026-12-10' }]) {
    let lancou = false;
    let erro;
    try {
      Tarefa.de(json);
    } catch (e) {
      lancou = true;
      erro = e;
    }
    ok(lancou, 'Tarefa.de(' + $mostrar(json) + ') precisa lançar um erro: o título é obrigatório, um texto com algo além de espaços');
    if (erro instanceof TypeError && /cannot be invoked without 'new'/.test($msg(erro))) throw new Error('Tarefa.de(' + $mostrar(json) + ') lançou um erro (' + $msg(erro) + ')' + $porque(erro));
    if (erro instanceof TypeError && /Cannot read properties|is not a function/.test($msg(erro))) throw new Error('Tarefa.de(' + $mostrar(json) + ') quebrou com um TypeError (' + $msg(erro) + ') em vez de recusar o título: confira o tipo com typeof antes de usar o trim(), e lance o seu próprio erro, como throw new Error(\'a tarefa precisa de um título\')');
    ok(erro instanceof Error, 'Tarefa.de(' + $mostrar(json) + ') lançou ' + $mostrar(erro) + ', e não um erro: lance um Error, como throw new Error(\'a tarefa precisa de um título\')');
  }
});`,
          explain: c`O ´#concluidaEm´ só é lido dentro da classe: de fora, a conclusão aparece pelo ´get concluida´, que ninguém consegue trocar, e só o ´concluir()´ a muda. Os dois ´get´ são recalculados a cada leitura, por isso acompanham o ´concluir()´ e o relógio. O ´static de´ é a porta de entrada do JSON: confere o título, converte o prazo e devolve uma ´Tarefa´ de verdade, com os métodos. Outro nome para o campo privado, ´Date.now()´ no lugar de ´new Date()´ e ´new this(…)´ dentro do ´static´ também passam.` },
      ],
    },

    // ─────────────────────────────── Lição 2 ───────────────────────────────
    {
      id: 'js-04-l2', title: 'Herança e composição', minutes: 35,
      refs: [R.extends(), R.super(), R.usandoClasses('Extends and inheritance'), R.padrao()],
      theory: c`
Uma ´Notificacao´ do app manda um aviso para alguém. Uma notificação urgente é uma notificação com algo a mais: o horário limite e um título que chama a atenção. Em vez de copiar a classe, a urgente **estende** a outra.

### ´extends´ e ´super´

´´´js
class Notificacao {
  constructor(para, texto) {
    this.para = para;
    this.texto = texto;
  }

  titulo() {
    return this.texto;
  }

  enviar() {
    return ´para §{this.para}: §{this.titulo()}´;
  }
}

class Urgente extends Notificacao {
  constructor(para, texto, ate) {
    super(para, texto);        // roda o constructor de Notificacao
    this.ate = ate;
  }

  titulo() {                   // sobrescreve o titulo() de Notificacao
    return ´URGENTE até §{this.ate}: §{super.titulo()}´;
  }
}

const aviso = new Urgente('bia', 'servidor fora do ar', '11h');
aviso.enviar();   // 'para bia: URGENTE até 11h: servidor fora do ar'
´´´

- ´Urgente´ herda tudo de ´Notificacao´: o ´enviar()´ vem de lá, sem uma linha a mais.
- No ´constructor´, o ´super(…)´ roda o de cima e vem antes de qualquer ´this´, como na ´ValidationError´. Uma subclasse sem ´constructor´ usa o de cima, com os mesmos argumentos.
- Um método com o mesmo nome **sobrescreve** o de cima, e ´super.titulo()´ chama a versão de cima, para completar em vez de reescrever.
- ´this´ é sempre o objeto criado. Por isso o ´enviar()´, escrito em ´Notificacao´, chama o ´titulo()´ de ´Urgente´ quando o objeto é uma ´Urgente´.
- ´aviso instanceof Urgente´ e ´aviso instanceof Notificacao´ dão ´true´: uma urgente **é uma** notificação.

### Quando a herança atrapalha: o relógio

A ´Tarefa´ da lição 1 lê a hora do sistema no ´get atrasada´, e os testes dela só usavam prazos longe de hoje, ou a um minuto da hora atual. Mas como testar "o lembrete vence às 10h e, às 10h01, já venceu", ou "o cronômetro contou 25 minutos"? O relógio do computador não para, e o teste não manda nele.

Uma saída com herança é uma subclasse só para o teste, que troca o jeito de pegar a hora:

´´´js
class Lembrete {
  constructor(texto, quando) {
    this.texto = texto;
    this.quando = quando;
  }

  agora() {
    return new Date();
  }

  get vencido() {
    return this.agora() >= this.quando;
  }
}

class LembreteDeTeste extends Lembrete {
  agora() {
    return new Date('2030-05-01T10:00:00Z');
  }
}
´´´

Funciona, mas cada classe que lê a hora precisa de uma irmã de teste, e um ´LembreteRecorrente extends Lembrete´ amanhã precisaria de outra. A hora fica parada, a não ser que você escreva mais uma subclasse. E a subclasse depende de como a classe de cima foi escrita por dentro: se o ´get vencido´ trocar o ´this.agora()´ por um ´new Date()´, a troca da subclasse deixa de valer, e o teste volta a depender da data real do computador. A composição, logo abaixo, tem o mesmo risco quando a classe lê a hora por conta própria: ela só fica testável se **toda** leitura da hora passar pelo relógio recebido.

### Compor: receber o que a classe usa

Um lembrete não **é um** relógio: ele **usa** um. Em vez de herdar, o lembrete recebe o relógio, um objeto com o método ´agora()´, e o guarda:

´´´js
const relogioDoSistema = { agora: () => new Date() };

class Lembrete {
  #relogio;

  constructor(texto, quando, relogio = relogioDoSistema) {
    this.texto = texto;
    this.quando = quando;
    this.#relogio = relogio;
  }

  get vencido() {
    return this.#relogio.agora() >= this.quando;
  }
}
´´´

No app, ninguém passa relógio, e o valor padrão do parâmetro usa o do sistema. No teste, um relógio falso decide que horas são:

´´´js
class RelogioFalso {
  #atual;

  constructor(inicio) {
    this.#atual = new Date(inicio);
  }

  agora() {
    return new Date(this.#atual);    // uma cópia: quem recebe pode mexer à vontade
  }

  avancar(minutos) {
    this.#atual = new Date(this.#atual.getTime() + minutos * 60_000);
  }
}

const relogio = new RelogioFalso('2030-05-01T09:00:00Z');
const reuniao = new Lembrete('Reunião de equipe', new Date('2030-05-01T09:30:00Z'), relogio);
reuniao.vencido;        // false
relogio.avancar(30);
reuniao.vencido;        // true: o teste andou meia hora sem esperar
´´´

- Dentro da classe, toda leitura da hora passa pelo relógio guardado. Um ´new Date()´ ou ´Date.now()´ esquecido num canto lê o relógio do sistema, e o teste perde o controle.
- Chame o método no próprio relógio, ´this.#relogio.agora()´. Copiado para outro lugar (´const agora = relogio.agora´), ele perde o ´this´, como o método solto da lição 1, e o ´RelogioFalso´ quebra.
- Subtrair dois ´Date´ dá a diferença em milissegundos: ´relogio.agora() - inicio´.

### Herdar ou compor?

| Pergunta | Quando a resposta é sim |
|---|---|
| X **é um** Y, e serve em todo lugar onde um Y serve? | herança: ´Urgente extends Notificacao´, ´ValidationError extends Error´ |
| X **usa** ou **tem** um Y? | composição: o lembrete usa um relógio, e o repositório da próxima lição tem um ´Map´ |

Na dúvida, componha. A composição deixa trocar a peça, no teste ou por outra implementação, sem mexer na classe. E quando a herança é a resposta, um nível só costuma bastar.
`,
      exercises: [
        { id: 'js-04-l2-x1', type: 'exemplo', nivel: 1,
          refs: [R.extends('Usando extends'), R.super('Usando super em classes'), R.padrao('Descrição')],
          prompt: c`As duas ideias da lição juntas: o ´Lembrete´ **usa** um relógio, recebido no ´constructor´, e o ´LembreteUrgente´ **é um** lembrete, que completa o ´descrever()´ com ´super´. O relógio falso deixa o código andar meia hora sem esperar. Clique em **Executar no Node** para conferir.`,
          code: c`const relogioDoSistema = { agora: () => new Date() };

class Lembrete {
  #relogio;

  constructor(texto, quando, relogio = relogioDoSistema) {
    this.texto = texto;
    this.quando = quando;
    this.#relogio = relogio;
  }

  get vencido() {
    return this.#relogio.agora() >= this.quando;
  }

  descrever() {
    return this.texto + (this.vencido ? ' (vencido)' : ' (no prazo)');
  }
}

class LembreteUrgente extends Lembrete {
  descrever() {
    return 'URGENTE: ' + super.descrever();
  }
}

class RelogioFalso {
  #atual;

  constructor(inicio) {
    this.#atual = new Date(inicio);
  }

  agora() {
    return new Date(this.#atual);
  }

  avancar(minutos) {
    this.#atual = new Date(this.#atual.getTime() + minutos * 60_000);
  }
}

const relogio = new RelogioFalso('2030-05-01T09:00:00Z');
const reuniao = new LembreteUrgente('Reunião de equipe', new Date('2030-05-01T09:30:00Z'), relogio);

console.log(reuniao.descrever());
relogio.avancar(30);
console.log(reuniao.descrever());

const luz = new Lembrete('Pagar a conta de luz', new Date('2001-01-01'));
console.log(reuniao instanceof Lembrete, luz.vencido);`,
          output: `URGENTE: Reunião de equipe (no prazo)
URGENTE: Reunião de equipe (vencido)
true true`,
          explain: c`O ´LembreteUrgente´ não tem ´constructor´, então usa o do ´Lembrete´, com os três argumentos, e o relógio falso chega ao ´#relogio´. O ´descrever()´ dele chama o de cima com ´super.descrever()´ e só acrescenta o começo. O ´get vencido´ pergunta a hora ao relógio guardado: com o falso, a reunião vence quando o código manda o relógio andar. O lembrete da luz não recebeu relógio, então usa o do sistema, e 2001 já passou.` },

        { id: 'js-04-l2-q1', type: 'quiz', nivel: 1,
          refs: [R.usandoClasses('Extends and inheritance'), R.padrao()],
          q: 'A classe `Assinatura` expira 30 dias depois de criada, e o `get expirada` lê a hora para saber se o prazo passou. Qual desenho deixa um teste conferir "expirou no 31º dia" sem esperar 31 dias?',
          options: [
            'Uma subclasse `AssinaturaDeTeste` que repete o `get expirada` com uma data fixa no lugar de `new Date()`',
            'O teste adianta o relógio do computador em 31 dias, roda a conferência e depois volta a hora certa',
            '`class Assinatura extends Date`, para a assinatura ter o `getTime()` e guardar a data dentro dela',
            'A `Assinatura` recebe no `constructor` um relógio com `agora()`, e o teste passa um relógio falso',
          ],
          answer: 3,
          explain: c`A assinatura **usa** um relógio, e não **é um**: recebendo o relógio no ´constructor´, ela lê a hora sempre por ele, e o teste passa um que ele controla, como o ´RelogioFalso´ com ´avancar´. A subclasse que repete o ´get´ testa a cópia, e não o código de verdade. Mexer no relógio do computador afeta tudo o que roda nele. E ´extends Date´ diria que uma assinatura é uma data, e o ´get expirada´ continuaria lendo a hora do sistema.` },

        { id: 'js-04-l2-s1', type: 'saida', nivel: 2,
          refs: [R.extends('Usando extends'), R.super('Usando super em classes'), R.construtor('Construtores padrão (constructors)')],
          prompt: 'Três classes de relatório, uma estendendo a outra. O que aparece na saída, linha por linha?',
          dicas: ['O `gerar()` de `Relatorio` chama `this.linha(t)`, e o `this` é o objeto criado, de qualquer uma das três classes. Uma subclasse sem `constructor` usa o de cima.'],
          code: c`class Relatorio {
  constructor(tarefas) {
    this.tarefas = tarefas;
  }

  linha(t) {
    return '- ' + t.titulo;
  }

  gerar() {
    return this.tarefas.map((t) => this.linha(t)).join('\n');
  }
}

class RelatorioDeFeitas extends Relatorio {
  linha(t) {
    return t.feita ? super.linha(t) + ' (feita)' : super.linha(t);
  }
}

class RelatorioCurto extends RelatorioDeFeitas {
  gerar() {
    return this.tarefas.length + ' tarefas';
  }
}

const tarefas = [
  { titulo: 'Pagar a conta de luz', feita: true },
  { titulo: 'Comprar pão', feita: false },
];

console.log(new RelatorioDeFeitas(tarefas).gerar());
console.log(new RelatorioCurto(tarefas).gerar());
console.log(new RelatorioCurto([]) instanceof Relatorio);`,
          answer: `- Pagar a conta de luz (feita)
- Comprar pão
2 tarefas
true`,
          hint: c`O ´RelatorioCurto´ sobrescreve o ´gerar()´ inteiro e não chama o ´super.gerar()´.`,
          explain: c`O ´gerar()´ vem de ´Relatorio´, mas o ´this.linha(t)´ dentro dele roda a versão do objeto criado, a de ´RelatorioDeFeitas´, que completa a de cima com ´super.linha(t)´. O ´RelatorioCurto´ troca o ´gerar()´ por outro, que nem chega a chamar o ´linha´. Nenhuma das subclasses tem ´constructor´, então todas usam o de ´Relatorio´. E o ´instanceof´ sobe a cadeia toda: um relatório curto também é um ´Relatorio´.` },

        { id: 'js-04-l2-g1', type: 'lacuna', nivel: 2,
          refs: [R.padrao('Descrição'), R.privados('Private fields'), R.extends(), R.super('Usando super em classes')],
          prompt: 'Um convite para um projeto vale por 48 horas. Complete o `Convite`, que usa um relógio, e o `ConviteDeAdmin`, que estende o `Convite`.',
          contexto: c`O ´Convite´ guarda o relógio recebido num campo privado e usa o do sistema quando não vem nenhum. O ´get expirado´ lê a hora pelo relógio guardado. O ´ConviteDeAdmin´ herda tudo do ´Convite´ e completa o ´descrever()´ com a versão de cima. A saída é a dos comentários no fim do código.`,
          dicas: [
            'As lacunas seguem a ordem da teoria: a declaração do campo privado do relógio, o valor padrão do parâmetro, a leitura da hora pelo relógio guardado, a palavra que faz uma classe herdar de outra e a que chama o método da classe de cima.',
            'O campo privado é declarado com o nome dele, `#` incluído, antes do `constructor`. O valor padrão é o objeto declarado na primeira linha do código.',
            'No `get expirado`, a hora vem do relógio guardado no campo privado: `this.` e o nome do campo, antes do `.agora()`. No `ConviteDeAdmin`, o `descrever()` completa o de cima com a mesma palavra do `super(…)` do constructor.',
          ],
          code: c`const relogioDoSistema = { agora: () => new Date() };

class Convite {
  {{0}};

  constructor(email, relogio = {{1}}) {
    this.email = email;
    this.#relogio = relogio;
    this.enviadoEm = relogio.agora();
  }

  get expirado() {
    const horas = ({{2}}.agora() - this.enviadoEm) / 3_600_000;
    return horas > 48;
  }

  descrever() {
    return this.email + (this.expirado ? ' (expirado)' : ' (válido)');
  }
}

class ConviteDeAdmin {{3}} Convite {
  descrever() {
    return 'admin: ' + {{4}}.descrever();
  }
}

// um relógio que o próprio código controla, como num teste
let agora = new Date('2030-01-01T09:00:00Z');
const relogio = { agora: () => agora };

const convite = new ConviteDeAdmin('bia@exemplo.com', relogio);
console.log(convite.descrever());           // → admin: bia@exemplo.com (válido)
agora = new Date('2030-01-04T09:00:00Z');   // três dias depois
console.log(convite.descrever());           // → admin: bia@exemplo.com (expirado)`,
          answers: [['#relogio'], ['relogioDoSistema'], ['this.#relogio'], ['extends'], ['super']],
          explain: c`O ´ConviteDeAdmin´ não tem ´constructor´: ele usa o do ´Convite´, que guarda o relógio recebido. Como o ´get expirado´ lê a hora pelo ´this.#relogio´, trocar o ´agora´ do relógio de teste muda o resultado na hora, sem esperar três dias. No app, ´new Convite(email)´ usa o ´relogioDoSistema´ do valor padrão. O ´super.descrever()´ reaproveita o texto do ´Convite´, e o de admin só acrescenta o começo.` },

        { id: 'js-04-l2-d1', type: 'desafio', nivel: 3,
          refs: [R.usandoClasses('Private fields'), R.padrao('Descrição'), R.date('Calculando o tempo decorrido'), R.dateNow(), R.floor()],
          prompt: c`O app ganhou um cronômetro para medir o tempo gasto numa tarefa, com pausas. Escreva a classe ´Cronometro´, que **usa** um relógio, sem herdar de nada:

- ´new Cronometro(relogio)´ guarda o relógio, um objeto com o método ´agora()´, que devolve um ´Date´. Sem relógio, use o do sistema, o ´relogioDoSistema´ do código inicial;
- ´iniciar()´ começa a contar a partir de agora. Com o cronômetro já rodando, não muda nada;
- ´pausar()´ para de contar e soma o trecho ao total. Com o cronômetro parado, não muda nada;
- ´get rodando´ é ´true´ entre o ´iniciar()´ e o ´pausar()´;
- ´get minutos´ é o total de minutos contados, somando os trechos, inclusive o que está rodando agora, arredondado para baixo só no fim (´Math.floor´).

Toda leitura da hora passa pelo relógio recebido.`,
          contexto: c`Os testes passam um relógio falso, como o ´RelogioFalso´ da teoria, parado em 2001 e que só anda quando o teste manda:

| Passos | ´minutos´ | ´rodando´ |
|---|---|---|
| ´new Cronometro(relogio)´ | 0 | ´false´ |
| ´iniciar()´, e o relógio anda 25 minutos | 25 | ´true´ |
| ´pausar()´, e o relógio anda mais 10 | 25 | ´false´ |
| ´iniciar()´, o relógio anda 5 e ´pausar()´ | 30 | ´false´ |
| dois trechos de 1 minuto e meio | 3: o total é arredondado, e não cada trecho | ´false´ |

Os testes também conferem que dois cronômetros não dividem o tempo e que ´new Cronometro()´, sem relógio, funciona.`,
          dicas: [
            'O cronômetro guarda três coisas em campos privados: o relógio (como o `#relogio` do `Lembrete` da teoria, preenchido no `constructor`), a hora em que o trecho atual começou (`#inicio = null`: parado) e quantos milissegundos os trechos já pausados somam (`#acumulado = 0`). Dê o valor inicial na declaração: um campo privado declarado sem valor começa `undefined`, e `undefined + 5` dá `NaN`.',
            'Subtrair dois `Date` dá a diferença em milissegundos: `this.#relogio.agora() - this.#inicio`. Um minuto tem 60 000 ms. Some milissegundos e só divida e arredonde no `get minutos`: arredondar cada trecho perde os segundos.',
            '`rodando` é `this.#inicio !== null`. O `iniciar()` só guarda a hora quando está parado; o `pausar()` só soma quando está rodando, e volta o início para `null`. No `get minutos`, o trecho que está rodando entra na conta com a hora de agora, sem pausar nada.',
          ],
          starter: c`const relogioDoSistema = { agora: () => new Date() };

class Cronometro {
  constructor(relogio = relogioDoSistema) {
    // guarde o relógio e comece parado, com zero minutos
  }

  // iniciar(), pausar(), get rodando e get minutos
}`,
          solution: c`const relogioDoSistema = { agora: () => new Date() };

class Cronometro {
  #relogio;
  #inicio = null;
  #acumulado = 0;

  constructor(relogio = relogioDoSistema) {
    this.#relogio = relogio;
  }

  iniciar() {
    if (this.#inicio === null) this.#inicio = this.#relogio.agora();
  }

  pausar() {
    if (this.#inicio === null) return;
    this.#acumulado += this.#relogio.agora() - this.#inicio;
    this.#inicio = null;
  }

  get rodando() {
    return this.#inicio !== null;
  }

  get minutos() {
    let total = this.#acumulado;
    if (this.#inicio !== null) total += this.#relogio.agora() - this.#inicio;
    return Math.floor(total / 60_000);
  }
}`,
          tests: c`// O Date de verdade, e um espião dele que conta as leituras da hora do sistema (Date.now(), new Date() sem
// argumentos e Date()). O espião só fica no lugar do Date durante as chamadas ao seu código (no $rodar).
const $Date = Date;
let $leiturasDoSistema = 0;
const $DateEspiao = new Proxy($Date, {
  construct(alvo, args, novoAlvo) {
    if (args.length === 0) $leiturasDoSistema++;
    return Reflect.construct(alvo, args, novoAlvo === $DateEspiao ? alvo : novoAlvo);
  },
  apply(alvo, self, args) {
    $leiturasDoSistema++;
    return Reflect.apply(alvo, self, args);
  },
  get(alvo, nome) {
    if (nome === 'now') return () => { $leiturasDoSistema++; return $Date.now(); };
    return Reflect.get(alvo, nome, alvo);
  },
});

// O relógio dos testes: parado em 2001, longe de hoje, e só anda quando o teste manda (avancar).
// Ele conta as leituras, para saber se o cronômetro pergunta a hora a ele.
class $RelogioFalso {
  #atual;
  leituras = 0;

  constructor(inicio) {
    this.#atual = new $Date(inicio).getTime();
  }

  agora() {
    const hora = new $Date(this.#atual);
    this.leituras++;
    return hora;
  }

  avancar(minutos) {
    this.#atual += minutos * 60_000;
  }
}

const $mostrar = (v) => JSON.stringify(v) ?? String(v);
const $msg = (e) => String(e?.message ?? e);

// Explica em português um erro que escapou do código do Cronometro, pelo tipo e pela mensagem dele.
const $porque = (e) => {
  const m = $msg(e);
  if (e instanceof ReferenceError) return ': o código usa um nome que não existe. Confira se os nomes estão escritos igual em todo lugar (os campos levam this., e os privados, this.#)';
  if (!(e instanceof TypeError)) return '';
  if (/cannot be invoked without 'new'/.test(m)) return ': faltou o new. Uma classe só cria objetos com new';
  if (/#atual|reading 'leituras'/.test(m)) return ': o relógio perdeu o this. Guarde o relógio inteiro (this.#relogio = relogio) e chame o método nele, this.#relogio.agora(): copiado para uma variável ou para outro objeto (const agora = relogio.agora), o método roda sem o relógio, como o método solto da lição 1';
  if (/reading 'agora'/.test(m)) return ': o código chamou agora() em undefined. Sem relógio no new Cronometro(), use o do sistema como valor padrão do parâmetro: constructor(relogio = relogioDoSistema)';
  if (/agora is not a function/.test(m)) return ': o código chamou agora() em algo que não é o relógio. Guarde no constructor o relógio recebido e chame this.#relogio.agora()';
  if (/which has only a getter/.test(m)) return ': o código atribuiu a um get (rodando ou minutos), que só lê. Guarde o estado em campos próprios, como #inicio e #acumulado, e calcule os get a partir deles';
  if (/reading '#/.test(m)) return ': o this ficou undefined. Um método passado adiante sem o objeto perde o this: chame-o com o objeto antes do ponto';
  return ': o código usou um valor que não é o esperado, como undefined';
};

// Roda uma chamada do seu código (descrita em oQue), com o Date espiado, e explica em português um erro que escapar dela.
const $rodar = (oQue, fn) => {
  globalThis.Date = $DateEspiao;
  try {
    return fn();
  } catch (e) {
    throw new Error(oQue + ' lançou um erro (' + $msg(e) + ')' + $porque(e));
  } finally {
    globalThis.Date = $Date;
  }
};

const $classe = () => ok(typeof Cronometro === 'function', 'declare a classe Cronometro: class Cronometro { … }');

// Um cronômetro novo, com um relógio falso parado em 3 de fevereiro de 2001, às 9h.
const $novo = (relogio = new $RelogioFalso('2001-02-03T09:00:00Z')) => {
  $classe();
  $leiturasDoSistema = 0;
  const c = $rodar('new Cronometro(relogio)', () => new Cronometro(relogio));
  $conferirZerado(c);
  return { c, relogio };
};

// Vira true quando um cronômetro novo vem parado e zerado: daí em diante, um cronômetro novo rodando, ou com
// minutos, é sinal de que o estado de outro passou para ele.
let $jaVeioZerado = false;

// Um cronômetro novo começa parado e zerado. Se não: NaN é campo sem valor inicial; o resto, campo sem valor
// inicial ou estado dividido entre os cronômetros, conforme os primeiros cronômetros dos testes.
const $conferirZerado = (c) => {
  const temGet = (nome) => typeof Object.getOwnPropertyDescriptor(Cronometro.prototype, nome)?.get === 'function';
  let rodando = false;
  let minutos = 0;
  try {
    if (temGet('rodando')) rodando = $rodar('ler cronometro.rodando', () => c.rodando);
    if (temGet('minutos')) minutos = $rodar('ler cronometro.minutos', () => c.minutos);
  } catch {
    return;
  }
  if (Number.isNaN(minutos)) throw new Error('um cronômetro novo marca NaN minutos: a conta usou um valor undefined. Um campo privado declarado sem valor começa undefined, e undefined + número dá NaN: dê o valor inicial na declaração (#inicio = null, #acumulado = 0)');
  if (rodando !== true && (typeof minutos !== 'number' || minutos === 0)) {
    $jaVeioZerado = true;
    return;
  }
  const como = rodando === true ? 'rodando' : 'com ' + minutos + ' minutos';
  if ($jaVeioZerado) throw new Error('um cronômetro novo já veio ' + como + ', e os primeiros cronômetros dos testes vinham parados e zerados: o estado de um cronômetro passou para outro. O início e o total ficaram fora do cronômetro (em variáveis fora da classe ou num static), e todos dividem os mesmos. Guarde-os em campos privados de cada cronômetro, #inicio = null e #acumulado = 0, declarados no corpo da classe');
  throw new Error('um cronômetro novo já veio ' + como + ', antes de qualquer iniciar(): um campo privado declarado sem valor começa undefined (e undefined !== null dá true). Dê o valor inicial na declaração: #inicio = null e #acumulado = 0');
};

// Confere que nome é um get da classe (get nome() { … }), e não um método nem um campo guardado no cronômetro.
const $conferirGet = (nome, c) => {
  const d = Object.getOwnPropertyDescriptor(Cronometro.prototype, nome);
  if (d && typeof d.value === 'function') throw new Error(nome + ' é um método, e aqui ele é um get: escreva get ' + nome + '() { … }, que se lê sem parênteses (cronometro.' + nome + ')');
  if (!d?.get && typeof c?.[nome] === 'function' && Object.hasOwn(c, nome)) throw new Error(nome + ' é uma função guardada num campo (' + nome + ' = () => …), e aqui ele é um get: escreva get ' + nome + '() { … } no corpo da classe, que se lê sem parênteses');
  if (!d?.get && Object.hasOwn(c, nome)) throw new Error(nome + ' é um campo guardado no cronômetro, que qualquer código de fora troca e que não acompanha o relógio: escreva get ' + nome + '() { … }, calculado a cada leitura a partir dos campos privados');
  ok(typeof d?.get === 'function', 'declare o get ' + nome + ' na classe: get ' + nome + '() { return … }');
};

const $iniciar = (c) => {
  ok(typeof c.iniciar === 'function', 'declare o método iniciar() na classe');
  $rodar('cronometro.iniciar()', () => c.iniciar());
};
const $pausar = (c) => {
  ok(typeof c.pausar === 'function', 'declare o método pausar() na classe');
  $rodar('cronometro.pausar()', () => c.pausar());
};

const $rodando = (c, esperado, quando) => {
  $conferirGet('rodando', c);
  eq($rodar('ler cronometro.rodando', () => c.rodando), esperado, quando + 'rodando precisa ser ' + esperado);
};

// Com o cronômetro rodando, o get minutos que não pergunta a hora ao relógio deixa o trecho atual de fora.
const $NAO_LEU = ': com o cronômetro rodando, o get minutos não perguntou a hora ao relógio. O trecho que está rodando entra na conta com a hora de agora (this.#relogio.agora() menos o início), lida a cada leitura, e não guardada antes';

// Lê cronometro.minutos e confere o valor; quando não bate, diz o motivo pelo que o cronômetro fez:
// - não leu o relógio recebido: só usou o do sistema;
// - leu o relógio recebido e também o do sistema: misturou os dois;
// - milhões de minutos sem ler o do sistema: subtraiu um início vazio (null ou 0) da hora do relógio;
// - NaN: um campo sem valor inicial.
// A dica pode ser uma função de (minutos, se o get leu o relógio), para escolher a causa pelo valor.
const $minutos = (c, relogio, esperado, quando, dica = '') => {
  $conferirGet('minutos', c);
  const leiturasAntes = relogio.leituras;
  const m = $rodar('ler cronometro.minutos', () => c.minutos);
  const leu = relogio.leituras > leiturasAntes;
  if (m === esperado) return;
  ok(typeof m === 'number', quando + 'minutos precisa ser um número, e veio ' + $mostrar(m) + (m === undefined ? ' (faltou o return no get minutos?)' : ''));
  const deu = quando + 'minutos deu ' + m + ', e o esperado é ' + esperado;
  if (Number.isNaN(m)) throw new Error(deu + ': a conta usou um valor undefined. Um campo privado declarado sem valor começa undefined, e undefined + número dá NaN: dê o valor inicial na declaração (#inicio = null, #acumulado = 0)');
  if (relogio.leituras === 0) throw new Error(deu + ': o cronômetro nunca chamou relogio.agora(). Leia a hora do relógio recebido no constructor (this.#relogio.agora()), e não de Date.now() nem de new Date(): o relógio dos testes está parado em 2001 e só anda quando o teste manda');
  if ($leiturasDoSistema > 0) throw new Error(deu + ': o cronômetro leu a hora do sistema (Date.now() ou new Date()) junto com a do relógio recebido, parado em 2001. Toda leitura da hora passa pelo relógio recebido: this.#relogio.agora()');
  const texto = typeof dica === 'function' ? dica(m, leu) : dica;
  if (Math.abs(m) > 1e6) throw new Error(deu + (texto || ': o cronômetro somou um trecho que não tinha começado') + ' (a conta fez a hora menos um início vazio, null ou 0, e sobrou a hora inteira do relógio, em minutos desde 1970)');
  throw new Error(quando + 'minutos precisa dar ' + esperado + ', e deu ' + m + texto);
};

test('começa parado, com zero minutos', () => {
  const { c, relogio } = $novo();
  $rodando(c, false, 'num cronômetro novo, ');
  $minutos(c, relogio, 0, 'num cronômetro novo, ');
});

test('conta os minutos do relógio recebido enquanto roda', () => {
  const { c, relogio } = $novo();
  $iniciar(c);
  $rodando(c, true, 'depois de iniciar(), ');
  relogio.avancar(25);
  $minutos(c, relogio, 25, 'depois de iniciar() e de o relógio andar 25 minutos, ', (m, leu) => (leu ? ': conte do início do trecho até a hora de agora, mesmo sem pausar' : $NAO_LEU));
});

test('pausar() para de contar e guarda o que já foi contado', () => {
  const { c, relogio } = $novo();
  $iniciar(c);
  relogio.avancar(25);
  $pausar(c);
  $rodando(c, false, 'depois de pausar(), ');
  $minutos(c, relogio, 25, 'depois de pausar() com 25 minutos, ', ': no pausar(), some o trecho (a hora de agora menos a do início) ao total');
  relogio.avancar(10);
  $minutos(c, relogio, 25, 'com o cronômetro pausado e o relógio andando mais 10 minutos, ', ': parado, ele não conta. Só some o trecho que está rodando quando há um');
  $iniciar(c);
  relogio.avancar(5);
  $pausar(c);
  $minutos(c, relogio, 30, 'depois de mais um trecho de 5 minutos, ', ': cada pausar() soma o trecho ao total, sem apagar os anteriores');
});

test('iniciar() rodando e pausar() parado não mudam nada', () => {
  const { c, relogio } = $novo();
  $iniciar(c);
  relogio.avancar(3);
  $iniciar(c);
  relogio.avancar(2);
  $minutos(c, relogio, 5, 'com iniciar(), 3 minutos, iniciar() de novo e mais 2 minutos, ', (m, leu) => {
    if (!leu) return $NAO_LEU;
    if (m === 2) return ': o segundo iniciar() recomeçou o trecho. Só guarde a hora do início quando o cronômetro estiver parado';
    return '';
  });
  $pausar(c);
  $pausar(c);
  $minutos(c, relogio, 5, 'com dois pausar() seguidos depois de 5 minutos, ', ': o segundo pausar() somou de novo. Parado, o pausar() não muda nada');
  relogio.avancar(4);
  $minutos(c, relogio, 5, 'parado, com o relógio andando mais 4 minutos, ');
});

test('o total é arredondado para baixo só no fim', () => {
  const { c, relogio } = $novo();
  $iniciar(c);
  relogio.avancar(1.5);
  $pausar(c);
  $iniciar(c);
  relogio.avancar(1.5);
  $pausar(c);
  $minutos(c, relogio, 3, 'com dois trechos de 1 minuto e meio, ', ': guarde o total em milissegundos e só divida por 60 000 e arredonde no get minutos. Arredondado a cada trecho, cada um perde os 30 segundos');
  $iniciar(c);
  relogio.avancar(0.75);
  $minutos(c, relogio, 3, 'com 3 minutos guardados e mais 45 segundos rodando, ', ': arredonde para baixo, com Math.floor');
});

test('cada cronômetro tem o próprio tempo', () => {
  const relogio = new $RelogioFalso('2001-02-03T09:00:00Z');
  const a = $novo(relogio).c;
  const b = $novo(relogio).c;
  $iniciar(a);
  relogio.avancar(10);
  const quando = 'com o cronômetro a rodando 10 minutos e o b sem iniciar, ';
  $rodando(b, false, quando + 'no b, ');
  eq($rodar('ler cronometro.minutos', () => b.minutos), 0, quando + 'o b precisa marcar 0 minutos: os dois dividiram o tempo. O início e o total são campos de cada cronômetro (no corpo da classe), e não variáveis fora dela');
  $minutos(a, relogio, 10, quando + 'no a, ');
});

test('sem relógio, usa o do sistema', () => {
  $classe();
  const c = $rodar('new Cronometro()', () => new Cronometro());
  $iniciar(c);
  $rodando(c, true, 'com o relógio do sistema, depois de iniciar(), ');
  $conferirGet('minutos', c);
  eq($rodar('ler cronometro.minutos', () => c.minutos), 0, 'com o relógio do sistema, logo depois de iniciar(), o cronômetro marca 0 minutos');
  $pausar(c);
  $rodando(c, false, 'com o relógio do sistema, depois de pausar(), ');
});`,
          explain: c`O cronômetro **tem** um relógio e pergunta a hora a ele em todo lugar: no ´iniciar()´, no ´pausar()´ e no ´get minutos´. É isso que deixa o teste andar 25 minutos sem esperar, e o app usar o relógio de verdade sem mudar uma linha da classe. O total fica em milissegundos e só vira minutos no fim, por isso dois trechos de 1 minuto e meio dão 3. Guardar o início como número (´agora().getTime()´), ou guardar os trechos numa lista e somá-los no ´get´, também passa.` },
      ],
    },

    // ─────────────────────────────── Lição 3 ───────────────────────────────
    {
      id: 'js-04-l3', title: 'Map e Set', minutes: 40,
      refs: [R.map(), R.conjunto(), R.colecoes(), R.forOf()],
      theory: c`
Um repositório de tarefas com a lista num array busca por id com um ´find´:

´´´js
const tarefa = tarefas.find((t) => t.id === id);
´´´

O ´find´ olha uma tarefa de cada vez, do começo, até achar. Com 10 mil tarefas, uma busca pode olhar as 10 mil, e 10 mil buscas chegam a 100 milhões de comparações. Um ´Map´ guarda cada tarefa pela chave e acha direto, sem percorrer nada.

### ´Map´: um valor para cada chave

´´´js
const porId = new Map();
porId.set(7, { id: 7, titulo: 'Pagar a conta de luz' });
porId.set(9, { id: 9, titulo: 'Comprar pão' });

porId.get(7);       // { id: 7, titulo: 'Pagar a conta de luz' }
porId.get(8);       // undefined: não existe
porId.has(9);       // true
porId.size;         // 2
porId.delete(9);    // true: existia e saiu (false quando não existia)
´´´

Para montar o ´Map´ de uma lista que você já tem, passe pares ´[chave, valor]´:

´´´js
const porId = new Map(tarefas.map((t) => [t.id, t]));
´´´

- Um ´set´ numa chave que já existe troca o valor: cada chave aparece uma vez só.
- A chave pode ser de qualquer tipo, e não vira texto: ´1´ e ´'1'´ são chaves diferentes. Um objeto também serve de chave, comparado pela referência: o mesmo objeto, e não um igual.
- O ´Map´ guarda o próprio objeto, e não uma cópia: ´porId.get(7).titulo = 'Pagar a luz'´ muda a tarefa que também está na lista.
- Sem o ´new´, ´Map()´ lança ´TypeError: Constructor Map requires 'new'´. O mesmo vale para o ´Set´.

### ´Set´: valores sem repetição

´´´js
const tags = new Set(['casa', 'mercado', 'casa']);
tags.size;            // 2
tags.add('urgente');  // devolve o próprio Set
tags.add('casa');     // já tinha: nada muda
tags.has('mercado');  // true
tags.delete('casa');  // true
´´´

Para tirar as repetidas de uma lista: ´[...new Set(lista)]´, na ordem em que cada valor apareceu pela primeira vez.

O ´Set´ compara objetos como o ´===´: dois objetos com os mesmos campos são **dois** valores.

´´´js
const a = { id: 1 };
const vistas = new Set([a, a, { id: 1 }]);
vistas.size;            // 2: o a conta uma vez, e o { id: 1 } novo é outro objeto
vistas.has({ id: 1 });  // false: mais um objeto novo
vistas.has(a);          // true
´´´

Para não repetir tarefas, guarde os **ids** num ´Set´, ou as tarefas num ´Map´ pelo id.

### Percorrer

´Map´ e ´Set´ guardam a ordem em que os valores entraram, e o ´for...of´ percorre os dois nessa ordem:

´´´js
for (const [id, tarefa] of porId) {        // o mesmo que porId.entries()
  console.log(id, tarefa.titulo);
}
for (const tag of tags) console.log(tag);

porId.keys();                              // os ids
porId.values();                            // as tarefas
porId.forEach((tarefa, id) => { … });      // atenção: o valor vem antes da chave
´´´

´keys()´, ´values()´ e ´entries()´ devolvem iteradores, e não arrays: dá para percorrer com ´for...of´, mas ´porId.values().length´ é ´undefined´. Para ter um array, converta com ´Array.from(porId.values())´ ou ´[...porId.values()]´. O ´Array.from´ aceita uma função que transforma cada item: ´Array.from(tags, (t) => t.toUpperCase())´.

### ´Map´ ou objeto?

Um objeto comum também guarda chave e valor, mas:

| | Objeto ´{}´ | ´Map´ |
|---|---|---|
| Chaves | só texto: ´obj[1]´ e ´obj['1']´ são a mesma, e um objeto vira ´'[object Object]'´ | qualquer valor, sem conversão |
| Tamanho | ´Object.keys(obj).length´ | ´mapa.size´ |
| Ordem | as chaves que parecem número inteiro vêm primeiro, em ordem crescente; as outras, na ordem em que entraram | a ordem em que entraram |
| JSON | ´JSON.stringify(obj)´ funciona | ´JSON.stringify(mapa)´ dá ´{}´: converta antes, com ´Object.fromEntries(mapa)´ ou ´[...mapa]´ |

Use um objeto para um registro de formato fixo, como a própria tarefa (´{ id, titulo, tags }´), e para o que vai e volta em JSON. Use um ´Map´ para um índice que cresce enquanto o programa roda: tarefas por id, contagens por categoria, qualquer chave que não seja um nome fixo. O mesmo vale para o ´Set´: ´JSON.stringify(tags)´ também dá ´{}´, e ´[...tags]´ resolve.
`,
      exercises: [
        { id: 'js-04-l3-x1', type: 'exemplo', nivel: 1,
          refs: [R.map('Usando o objeto Map'), R.conjunto('Removendo elementos duplicados de um Array'), R.forOf('Iterando sobre um Map'), R.arrayFrom()],
          prompt: c`Um ´Map´ das tarefas pelo id, montado a partir da lista, e um ´Set´ com todas as tags, sem repetir. Repare na ordem dos ids no ´for...of´. Clique em **Executar no Node** para conferir.`,
          code: c`const tarefas = [
  { id: 12, titulo: 'Regar as plantas', tags: ['jardim', 'sábado'] },
  { id: 5, titulo: 'Enviar o relatório', tags: ['escritório'] },
  { id: 8, titulo: 'Comprar ração', tags: ['pet', 'feira', 'pet'] },
];

const porId = new Map(tarefas.map((t) => [t.id, t]));
console.log(porId.get(8).titulo, porId.has(4), porId.size);

const todas = new Set(tarefas.flatMap((t) => t.tags));
console.log(todas.size, todas.has('feira'), [...todas]);

for (const [id, tarefa] of porId) {
  console.log(id, tarefa.tags.length);
}

console.log(Array.from(porId.keys()), porId.get(12) === tarefas[0]);`,
          output: `Comprar ração false 3
5 true [ 'jardim', 'sábado', 'escritório', 'pet', 'feira' ]
12 2
5 1
8 3
[ 12, 5, 8 ] true`,
          explain: c`O ´new Map(…)´ recebe os pares ´[id, tarefa]´ e acha a tarefa 8 sem percorrer a lista. O ´Set´ recebe as seis tags e guarda cinco, na ordem em que cada uma apareceu primeiro. O ´for...of´ do ´Map´ entrega ´[chave, valor]´, que a desestruturação separa, na ordem em que as tarefas entraram (12, 5, 8), e não em ordem de id. E o ´Map´ guarda as próprias tarefas da lista, e não cópias: o ´===´ dá ´true´. A tarefa 8 continua com a tag ´pet´ duas vezes, porque o ´Set´ é outro objeto, e não mexe na lista.` },

        { id: 'js-04-l3-q1', type: 'quiz', nivel: 1,
          refs: [R.map('Objetos vs. Maps'), R.colecoes('Object e Map comparados')],
          q: 'O que aparece no `console.log`?',
          code: c`const nomes = {};
nomes[1] = 'Pagar a conta de luz';
nomes['1'] = 'Comprar pão';

const porId = new Map();
porId.set(1, 'Pagar a conta de luz');
porId.set('1', 'Comprar pão');

console.log(Object.keys(nomes).length, porId.size);`,
          options: [
            '`1 2`: no objeto, a chave vira texto, e `1` e `\'1\'` são a mesma; no `Map`, são duas chaves',
            '`2 2`: os dois guardam cada chave do jeito que foi escrita, uma como número e a outra como texto',
            '`2 1`: o `Map` converte toda chave para texto, e o objeto guarda o tipo de cada uma separado',
            '`1 1`: tanto o objeto quanto o `Map` tratam `1` e `\'1\'` como a mesma chave e trocam o valor',
          ],
          answer: 0,
          explain: c`A chave de um objeto comum é sempre texto: ´nomes[1]´ vira ´nomes['1']´, e a segunda atribuição troca o valor da primeira. O ´Map´ guarda a chave do jeito que ela veio: ´1´ e ´'1'´ são duas chaves, e ´porId.get(1)´ é a conta de luz. É por isso que um índice por id cabe melhor num ´Map´: um id que chega como texto, de uma URL, por exemplo, não se mistura com o número sem você perceber.` },

        { id: 'js-04-l3-s1', type: 'saida', nivel: 2,
          refs: [R.conjunto('Igualdade de valores'), R.colecoes('Igualdade de chave e valor do Map and Set'), R.stringify(), R.fromEntries()],
          prompt: 'Um `Set` de tarefas vistas, um `Map` e um objeto com as mesmas chaves. O que aparece na saída, linha por linha?',
          dicas: ['O `Set` compara objetos como o `===`. E as chaves de um objeto que parecem número inteiro não ficam na ordem em que entraram.'],
          code: c`const pao = { id: 2, titulo: 'Comprar pão' };
const vistas = new Set();
vistas.add(pao);
vistas.add(pao);
vistas.add({ id: 2, titulo: 'Comprar pão' });
console.log(vistas.size, vistas.has(pao), vistas.has({ id: 2, titulo: 'Comprar pão' }));

const porId = new Map([[30, 'Ler'], [2, 'Comprar pão'], [10, 'Correr']]);
const objeto = { 30: 'Ler', 2: 'Comprar pão', 10: 'Correr' };
console.log([...porId.keys()]);
console.log(Object.keys(objeto));
console.log(JSON.stringify(porId), JSON.stringify(Object.fromEntries(porId)));`,
          answer: `2 true false
[ 30, 2, 10 ]
[ '2', '10', '30' ]
{} {"2":"Comprar pão","10":"Correr","30":"Ler"}`,
          hint: c`O ´JSON.stringify´ não sabe ler um ´Map´; o ´Object.fromEntries´ monta um objeto comum com os pares dele.`,
          explain: c`O mesmo ´pao´ entra uma vez só, e o objeto novo, igual por fora, é outro valor: ´size´ 2, e o ´has´ de um terceiro objeto novo dá ´false´. O ´Map´ devolve as chaves na ordem em que entraram, como números. O objeto põe as chaves de inteiro em ordem crescente, e como texto. O ´JSON.stringify´ de um ´Map´ dá ´{}´, sem aviso, e o ´Object.fromEntries´ converte antes, mas o objeto criado segue a regra de ordem dos objetos.` },

        { id: 'js-04-l3-g1', type: 'lacuna', nivel: 2,
          refs: [R.map('Iterando o Map com for..of'), R.conjunto('Utilizando o objeto Set'), R.forOf('Iterando sobre um Map')],
          prompt: 'A caixa de busca do app guarda os termos pesquisados. Complete a contagem de cada termo e a lista dos termos sem repetir.',
          contexto: c`´contagem´ é um ´Map´ do termo para quantas vezes ele foi buscado, e ´unicos´ é um ´Set´ com os termos sem repetir. O ´for...of´ do fim percorre os pares ´[termo, vezes]´ da contagem. A saída é a dos comentários.`,
          dicas: [
            'As lacunas seguem a ordem da teoria: a palavra que cria o `Map`, o método que lê o valor de uma chave, a classe que guarda valores sem repetir, a propriedade com o tamanho, o método que pergunta se um valor está lá e o que devolve os pares `[chave, valor]`.',
            'Na contagem, o valor atual do termo vem do método que lê uma chave; na primeira vez, ele devolve `undefined`, e o `?? 0` começa do zero. O tamanho de um `Map` não é `length`.',
            'O `Set` se cria como o `Map`, com a lista de termos entre parênteses. No `for...of` do fim, o método devolve os mesmos pares que o próprio `Map` daria, um `[termo, vezes]` de cada vez.',
          ],
          code: c`const buscas = ['pão', 'luz', 'pão', 'relatório', 'luz', 'pão'];

const contagem = {{0}} Map();
for (const termo of buscas) {
  contagem.set(termo, (contagem.{{1}}(termo) ?? 0) + 1);
}

const unicos = new {{2}}(buscas);

console.log(contagem.get('pão'), contagem.{{3}});   // → 3 3
console.log(unicos.{{4}}('luz'), [...unicos]);      // → true [ 'pão', 'luz', 'relatório' ]

for (const [termo, vezes] of contagem.{{5}}()) {
  console.log(termo, vezes);                       // → pão 3, depois luz 2 e relatório 1
}`,
          answers: [['new'], ['get'], ['Set'], ['size'], ['has'], ['entries']],
          explain: c`O ´get´ devolve ´undefined´ na primeira busca de um termo, e o ´?? 0´ começa a contagem; o ´set´ troca o valor da chave que já existe, sem repetir o termo. O ´Set´ guarda cada termo uma vez, na ordem em que apareceu. ´entries()´ é o mesmo que percorrer o ´Map´ direto (´for (const [termo, vezes] of contagem)´), na ordem em que cada termo entrou.` },

        { id: 'js-04-l3-q2', type: 'quiz', nivel: 2,
          refs: [R.colecoes('Object e Map comparados'), R.map('Igualdade de chaves')],
          q: 'O código guarda os minutos gastos em cada tarefa, usando a própria tarefa como chave de um objeto comum. O que aparece no `console.log`?',
          code: c`const luz = { id: 1, titulo: 'Pagar a conta de luz' };
const pao = { id: 2, titulo: 'Comprar pão' };

const minutos = {};
minutos[luz] = 30;
minutos[pao] = 10;

console.log(minutos[luz]);`,
          options: [
            '`30`: cada tarefa vira uma chave diferente, porque são dois objetos diferentes',
            '`undefined`: um objeto não pode ser chave, então as duas atribuições são ignoradas',
            '`10`: as duas viram a chave `\'[object Object]\'`, e a segunda troca o valor da primeira',
            'Um `TypeError`, porque a chave de um objeto comum precisa ser um texto, e não um objeto',
          ],
          answer: 2,
          explain: c`A chave de um objeto comum vira texto, e todo objeto vira o mesmo texto, ´'[object Object]'´. As duas tarefas caem na mesma chave, a segunda atribuição troca a primeira, e ler com qualquer objeto, até um terceiro, devolve ´10´. Com ´new Map([[luz, 30], [pao, 10]])´, cada tarefa é uma chave, comparada pela referência. Ou use o id como chave: ´minutos.set(luz.id, 30)´.` },

        { id: 'js-04-l3-d1', type: 'desafio', nivel: 3,
          refs: [R.map('Objetos vs. Maps'), R.conjunto('Removendo elementos duplicados de um Array'), R.mapForEach('Descrição'), R.arrayFrom(), R.find()],
          prompt: c`Escreva a classe ´RepositorioDeTarefas´, que guarda as tarefas do app em memória:

- ´adicionar(dados)´ recebe ´{ id, titulo, tags }´, com as ´tags´ numa lista de textos que pode ter repetidas. Guarda uma tarefa nova, ´{ id, titulo, tags, concluida: false }´, com as ´tags´ num ´Set´, sem repetir, e devolve essa tarefa. Um ´id´ que já existe lança um erro, e o repositório continua como estava. O objeto recebido não muda;
- ´buscar(id)´ devolve a tarefa guardada com esse id, ou ´undefined´, sem percorrer a lista: guarde as tarefas num ´Map´ pelo id;
- ´porTag(tag)´ devolve um array novo com as tarefas que têm a tag, cada uma só uma vez, na ordem em que foram adicionadas; nenhuma, ´[]´;
- ´concluir(id)´ marca ´concluida: true´ na tarefa guardada e devolve ´true´; com um id que não existe, devolve ´false´.

´buscar´ e ´porTag´ devolvem as próprias tarefas guardadas, e não cópias.`,
          contexto: c`Com estas três tarefas adicionadas, nesta ordem:

´´´js
{ id: 1, titulo: 'Pagar a conta de luz',
  tags: ['casa', 'contas'] }
{ id: 2, titulo: 'Revisar o PR do login',
  tags: ['trabalho'] }
{ id: 3, titulo: 'Comprar pão',
  tags: ['casa', 'mercado', 'casa'] }
´´´

| Chamada | O que se espera |
|---|---|
| ´buscar(3)´ | a tarefa 3, com ´tags´ igual a ´new Set(['casa', 'mercado'])´ |
| ´buscar(4)´ | ´undefined´ |
| ´porTag('casa')´ | as tarefas 1 e 3, nessa ordem, cada uma só uma vez |
| ´porTag('lazer')´ | ´[]´ |
| ´concluir(2)´, e depois ´buscar(2).concluida´ | ´true´ e ´true´ |
| ´concluir(99)´ | ´false´ |
| ´adicionar({ id: 1, … })´ de novo | lança um erro |

Para conferir que ´buscar´ não percorre a lista, um teste guarda 60 tarefas, espia o ´get´ e o ´has´ dos ´Map´ durante ´buscar(37)´ e confere que nenhuma lista, ´Map´ ou ´Set´ com as 60 foi percorrida. Um ´console.log´ dentro do ´buscar´ não conta, mas montar um array com as 60 para mostrar, como ´[...this.#tarefas.keys()]´, conta.`,
          dicas: [
            'O repositório guarda as tarefas num `Map` do id para a tarefa, num campo criado no corpo da classe já com o valor inicial, `#tarefas = new Map()` (declarado sem valor, o campo começaria `undefined`). Com ele, o `buscar` é uma linha só, o `get` desse `Map`.',
            'No `adicionar`, confira com `has` se o id já existe, antes de guardar qualquer coisa. A tarefa nova é um objeto montado por você, e não o recebido, e o `new Set(dados.tags)` já tira as tags repetidas.',
            'Para o `porTag`, há dois caminhos: percorrer as tarefas do `Map` (`values()`, com `for...of` ou `forEach`) e ficar com as que têm `tarefa.tags.has(tag)`; ou manter um segundo `Map`, da tag para um `Set` de ids, preenchido no `adicionar`, e trocar cada id pela tarefa com o `get`, com uma arrow (`(id) => this.#tarefas.get(id)`). Para o `concluir`, pegue a tarefa no `Map` e troque o `concluida` dela.',
          ],
          starter: c`class RepositorioDeTarefas {
  // as tarefas, num Map do id para a tarefa

  adicionar(dados) {
    // { id, titulo, tags } → a tarefa guardada, com as tags num Set
  }

  buscar(id) {
  }

  porTag(tag) {
  }

  concluir(id) {
  }
}`,
          solution: c`class RepositorioDeTarefas {
  #tarefas = new Map();     // id → tarefa
  #idsPorTag = new Map();   // tag → Set de ids

  adicionar(dados) {
    if (this.#tarefas.has(dados.id)) {
      throw new Error('já existe uma tarefa com o id ' + dados.id);
    }
    const tarefa = { id: dados.id, titulo: dados.titulo, tags: new Set(dados.tags), concluida: false };
    this.#tarefas.set(tarefa.id, tarefa);
    for (const tag of tarefa.tags) {
      if (!this.#idsPorTag.has(tag)) this.#idsPorTag.set(tag, new Set());
      this.#idsPorTag.get(tag).add(tarefa.id);
    }
    return tarefa;
  }

  buscar(id) {
    return this.#tarefas.get(id);
  }

  porTag(tag) {
    const ids = this.#idsPorTag.get(tag) ?? new Set();
    return Array.from(ids, (id) => this.#tarefas.get(id));
  }

  concluir(id) {
    const tarefa = this.#tarefas.get(id);
    if (tarefa === undefined) return false;
    tarefa.concluida = true;
    return true;
  }
}`,
          tests: c`const $mostrar = (v) => {
  if (v instanceof Set) return 'new Set(' + JSON.stringify([...v]) + ')';
  if (v instanceof Map) return 'um Map';
  return JSON.stringify(v, (k, x) => (x instanceof Set ? [...x] : x)) ?? String(v);
};
const $msg = (e) => String(e?.message ?? e);

// Explica em português um erro que escapou do código do repositório, pelo tipo e pela mensagem dele.
const $porque = (e) => {
  const m = $msg(e);
  if (e instanceof ReferenceError) return ': o código usa um nome que não existe. Confira se os nomes estão escritos igual em todo lugar (os campos levam this., e os privados, this.#)';
  if (!(e instanceof TypeError)) return '';
  if (/Constructor (Map|Set) requires 'new'/.test(m)) return ': faltou o new. Map e Set são classes: crie com new Map() e new Set()';
  if (/cannot be invoked without 'new'/.test(m)) return ': faltou o new. Uma classe só cria objetos com new';
  if (/reading '#/.test(m)) return ': o this ficou undefined. Um método passado como callback (map(this.buscar), Array.from(ids, this.buscar)) roda sem o repositório: use uma arrow, (id) => this.buscar(id)';
  if (/Cannot (read|set) properties of undefined/.test(m)) return ': o código usou um valor undefined. Confira se a tarefa existe antes de usá-la (o get de um Map devolve undefined para um id que não existe) e se o this não sumiu num callback (map(this.buscar) perde o this; use uma arrow)';
  if (/\.(includes|indexOf) is not a function/.test(m)) return ': as tags da tarefa são um Set, e o Set não tem includes nem indexOf: use has, como tarefa.tags.has(tag)';
  if (/\.push is not a function/.test(m)) return ': o código chamou push em algo que não é um array. Num Set, quem acrescenta é o add; num Map, o set';
  if (/\.(has|add) is not a function/.test(m)) return ': o código chamou has ou add em algo que não é um Set. As tags da tarefa guardada ficam num new Set(dados.tags)';
  if (/\.(get|set) is not a function/.test(m)) return ': o código chamou get ou set em algo que não é um Map. Crie o índice com new Map()';
  if (/is not iterable/.test(m)) return ': o for...of (ou o ...) recebeu algo que não é uma lista, um Map ou um Set';
  return ': o código usou um valor que não é o esperado, como undefined';
};

// Roda uma chamada do seu código (descrita em oQue) e explica em português um erro que escapar dela.
const $rodar = (oQue, fn) => {
  try {
    return fn();
  } catch (e) {
    throw new Error(oQue + ' lançou um erro (' + $msg(e) + ')' + $porque(e));
  }
};

const $novo = () => {
  ok(typeof RepositorioDeTarefas === 'function', 'declare a classe RepositorioDeTarefas: class RepositorioDeTarefas { … }');
  return $rodar('new RepositorioDeTarefas()', () => new RepositorioDeTarefas());
};

const $LUZ = { id: 1, titulo: 'Pagar a conta de luz', tags: ['casa', 'contas'] };
const $PR = { id: 2, titulo: 'Revisar o PR do login', tags: ['trabalho'] };
const $PAO = { id: 3, titulo: 'Comprar pão', tags: ['casa', 'mercado', 'casa'] };

// Os ids que os testes já adicionaram em cada repositório.
const $idsAdicionados = new WeakMap();

// adicionar(dados) com uma cópia dos dados; confere que eles não mudam e que volta uma tarefa nova.
const $adicionar = (repo, dados) => {
  const recebido = structuredClone(dados);
  if (!$idsAdicionados.has(repo)) $idsAdicionados.set(repo, new Set());
  const chamada = 'adicionar(' + $mostrar(dados) + ')';
  let t;
  try {
    t = repo.adicionar(recebido);
  } catch (e) {
    // Um erro lançado pelo próprio código para um id que este repositório ainda não tem: talvez o Map seja de todos.
    if (!(e instanceof TypeError) && !(e instanceof ReferenceError) && !$idsAdicionados.get(repo).has(dados.id)) {
      throw new Error(chamada + ' lançou um erro (' + $msg(e) + '), e este repositório ainda não tinha o id ' + dados.id + '. Se o erro é o do id repetido, o Map das tarefas pode ter sido criado fora da classe, e aí todos os repositórios dividem o mesmo: crie-o num campo de cada repositório, #tarefas = new Map(), no corpo da classe');
    }
    throw new Error(chamada + ' lançou um erro (' + $msg(e) + ')' + $porque(e));
  }
  $idsAdicionados.get(repo).add(dados.id);
  eq(recebido, dados, 'adicionar mudou o objeto recebido: monte uma tarefa nova, sem trocar os campos dele (nem as tags)');
  ok(t !== null && typeof t === 'object', 'adicionar(' + $mostrar(dados) + ') precisa devolver a tarefa guardada, e devolveu ' + $mostrar(t) + (t === undefined ? ' (faltou o return?)' : ''));
  ok(t !== recebido, 'adicionar devolveu o próprio objeto recebido: guarde uma tarefa nova, { id, titulo, tags, concluida: false }, com as tags num Set');
  return t;
};

// Um repositório com as tarefas 1, 2 e 3 do enunciado.
const $comTres = () => {
  const repo = $novo();
  const ts = [$adicionar(repo, $LUZ), $adicionar(repo, $PR), $adicionar(repo, $PAO)];
  return { repo, ts };
};

const $buscar = (repo, id) => $rodar('buscar(' + $mostrar(id) + ')', () => repo.buscar(id));

// porTag(tag), conferindo que volta um array.
const $porTag = (repo, tag) => {
  const r = $rodar('porTag(' + $mostrar(tag) + ')', () => repo.porTag(tag));
  ok(Array.isArray(r), 'porTag(' + $mostrar(tag) + ') precisa devolver um array, e devolveu ' + $mostrar(r) + (r === undefined ? ' (faltou o return?)' : r instanceof Set || r instanceof Map ? ': converta com Array.from(…) ou [...]' : ''));
  return r;
};
const $ids = (lista) => lista.map((t) => t?.id);

// Espia só durante fn(): as chaves pedidas ao get e ao has de qualquer Map, e os métodos que percorrem uma lista, um
// Map ou um Set com 60 itens ou mais (as tarefas do teste). O que os métodos do console fazem por dentro não conta
// (o console.log de um Map percorre o Map para mostrá-lo); já montar uma lista com as 60, como
// [...this.#tarefas.keys()], conta, mesmo como argumento de um console.log, porque roda antes dele.
// As trocas são desfeitas no fim, mesmo se fn() lançar.
const $espiar = (fn) => {
  const chaves = [];
  const percorreu = [];
  const trocas = [];
  let ativo = false;
  let noConsole = 0;
  const trocar = (alvo, nome, registrar) => {
    const original = alvo[nome];
    if (typeof original !== 'function') return;
    trocas.push([alvo, nome, original]);
    alvo[nome] = function (...args) {
      if (ativo && noConsole === 0) registrar(this, args);
      return Reflect.apply(original, this, args);
    };
  };
  const nomesDoConsole = ['log', 'info', 'warn', 'error', 'debug', 'dir', 'table', 'trace'];
  for (let i = 0; i < nomesDoConsole.length; i++) {
    const nome = nomesDoConsole[i];
    const original = console[nome];
    if (typeof original !== 'function') continue;
    trocas.push([console, nome, original]);
    console[nome] = function (...args) {
      noConsole++;
      try {
        return Reflect.apply(original, this, args);
      } finally {
        noConsole--;
      }
    };
  }
  trocar(Map.prototype, 'get', (_, args) => chaves.push(args[0]));
  trocar(Map.prototype, 'has', (_, args) => chaves.push(args[0]));
  const grande = (x) => (Array.isArray(x) ? x.length : x instanceof Map || x instanceof Set ? x.size : 0) >= 60;
  const alvos = [Array.prototype, Map.prototype, Set.prototype];
  const tipos = ['Array', 'Map', 'Set'];
  const nomes = ['find', 'findIndex', 'findLast', 'findLastIndex', 'filter', 'some', 'every', 'forEach', 'map', 'reduce', 'indexOf', 'includes', 'values', 'keys', 'entries', Symbol.iterator];
  for (let i = 0; i < alvos.length; i++) {
    for (let j = 0; j < nomes.length; j++) {
      const rotulo = tipos[i] + (typeof nomes[j] === 'symbol' ? ' com for...of ou ...' : '.' + nomes[j]);
      trocar(alvos[i], nomes[j], (self) => { if (grande(self)) percorreu.push(rotulo); });
    }
  }
  let resultado;
  ativo = true;
  try {
    resultado = fn();
  } finally {
    ativo = false;
    for (let k = trocas.length - 1; k >= 0; k--) trocas[k][0][trocas[k][1]] = trocas[k][2];
  }
  return { resultado, chaves, percorreu };
};

test('adicionar guarda uma tarefa nova, e buscar a acha pelo id', () => {
  const repo = $novo();
  const t = $adicionar(repo, $LUZ);
  eq({ id: t.id, titulo: t.titulo, concluida: t.concluida }, { id: 1, titulo: 'Pagar a conta de luz', concluida: false }, 'a tarefa guardada tem o id e o título recebidos, e concluida: false');
  const achada = $buscar(repo, 1);
  ok(achada === t, 'buscar(1) precisa devolver a tarefa que o adicionar guardou e devolveu (a mesma, e não uma cópia), e devolveu ' + $mostrar(achada));
  eq($buscar(repo, 4), undefined, 'buscar com um id que não existe devolve undefined');
});

test('as tags da tarefa ficam num Set, sem repetir', () => {
  const repo = $novo();
  const t = $adicionar(repo, $PAO);
  if (Array.isArray(t.tags)) throw new Error('as tags da tarefa guardada vieram num array, ' + $mostrar(t.tags) + (new Set(t.tags).size < t.tags.length ? ', com casa repetida' : '') + ': guarde-as num Set, new Set(dados.tags), que não repete');
  ok(t.tags instanceof Set, 'as tags da tarefa guardada precisam ser um Set, e vieram ' + $mostrar(t.tags) + ': monte com new Set(dados.tags)');
  eq([...t.tags], ['casa', 'mercado'], 'com as tags ["casa", "mercado", "casa"], o Set fica com casa e mercado, nessa ordem');
});

test('buscar acha a tarefa pelo Map, sem percorrer a lista', () => {
  const repo = $novo();
  const guardadas = [];
  for (let id = 1; id <= 60; id++) guardadas.push($adicionar(repo, { id, titulo: 'Tarefa ' + id, tags: ['lote'] }));
  let espiado;
  try {
    espiado = $espiar(() => repo.buscar(37));
  } catch (e) {
    throw new Error('buscar(37) lançou um erro (' + $msg(e) + ')' + $porque(e));
  }
  const { resultado, chaves, percorreu } = espiado;
  ok(resultado === guardadas[36], 'buscar(37) precisa devolver a tarefa 37 guardada, e devolveu ' + $mostrar(resultado));
  ok(percorreu.length === 0, 'buscar(37) percorreu as 60 tarefas (' + [...new Set(percorreu)].join(', ') + '): com 10 mil tarefas, cada busca olharia até 10 mil. Guarde as tarefas num Map do id para a tarefa e busque com o get dele, que acha direto, sem percorrer nem montar listas com as tarefas');
  ok(chaves.some((k) => k === 37 || String(k) === '37'), 'buscar(37) não usou o get (nem o has) de um Map com o id: guarde as tarefas num Map do id para a tarefa (new Map()) e busque com this.#tarefas.get(id), sem percorrer nada');
});

test('porTag devolve as tarefas com a tag, na ordem em que entraram, cada uma só uma vez', () => {
  const { repo, ts } = $comTres();
  const casa = $porTag(repo, 'casa');
  const vezes = casa.filter((t) => t?.id === 3).length;
  ok(vezes <= 1, 'a tarefa 3 apareceu ' + vezes + ' vezes em porTag("casa"): as tags recebidas têm casa repetida. Monte o índice a partir do Set das tags, que não repete, ou guarde os ids de cada tag num Set');
  eq($ids(casa), [1, 3], 'porTag("casa") devolve as tarefas 1 e 3, na ordem em que foram adicionadas');
  ok(casa[0] === ts[0] && casa[1] === ts[2], 'porTag("casa") devolveu cópias das tarefas, e não as guardadas: guarde no índice os ids (ou as mesmas tarefas) e devolva as tarefas do Map');
  eq($ids($porTag(repo, 'trabalho')), [2], 'porTag("trabalho") devolve só a tarefa 2');
  eq($porTag(repo, 'lazer'), [], 'porTag com uma tag que nenhuma tarefa tem devolve []');
  casa.length = 0;
  eq($ids($porTag(repo, 'casa')), [1, 3], 'esvaziar o array que porTag("casa") devolveu apagou a tag casa do repositório: o porTag devolveu a lista que o repositório guarda por dentro. Devolva um array novo, com Array.from(…) ou [...]');

  const outro = $novo();
  $adicionar(outro, { id: 10, titulo: 'Correr', tags: ['saude'] });
  $adicionar(outro, { id: 4, titulo: 'Marcar o dentista', tags: ['saude'] });
  $adicionar(outro, { id: 7, titulo: 'Correr', tags: ['saude'] });
  eq($ids($porTag(outro, 'saude')), [10, 4, 7], 'com as tarefas 10, 4 e 7 adicionadas nessa ordem, todas com a tag saude, porTag devolve as três na ordem em que entraram (e não por id), inclusive as duas iguais por fora');
});

test('concluir marca a tarefa guardada, e porTag mostra a mesma tarefa', () => {
  const { repo, ts } = $comTres();
  eq($rodar('concluir(2)', () => repo.concluir(2)), true, 'concluir(2) devolve true: a tarefa 2 existe');
  const dois = $buscar(repo, 2);
  ok(dois === ts[1], 'concluir(2) trocou a tarefa guardada por outra: aqui o repositório é o dono das tarefas, e quem guardou a tarefa que o adicionar devolveu precisa ver a mudança. Troque o concluida da própria tarefa');
  eq(dois.concluida, true, 'depois de concluir(2), buscar(2).concluida é true');
  const trabalho = $porTag(repo, 'trabalho');
  ok(trabalho[0] === dois, 'porTag("trabalho") devolveu uma cópia da tarefa 2, e não a guardada: guarde no índice os ids (ou as mesmas tarefas) e devolva as tarefas do Map');
  eq($buscar(repo, 1).concluida, false, 'concluir(2) mudou a tarefa 1 também');
  let r99;
  try {
    r99 = repo.concluir(99);
  } catch (e) {
    throw new Error('concluir(99) lançou um erro (' + $msg(e) + '): com um id que não existe, o enunciado pede que o concluir devolva false, sem lançar. Confira se a tarefa existe (o get do Map devolve undefined para um id que não existe) e, se não existir, devolva false');
  }
  eq(r99, false, 'concluir com um id que não existe devolve false, sem lançar');
});

test('um id repetido lança um erro, e o repositório continua como estava', () => {
  const { repo, ts } = $comTres();
  let lancou = false;
  let erro;
  try {
    repo.adicionar({ id: 1, titulo: 'Ir ao cinema', tags: ['lazer'] });
  } catch (e) {
    lancou = true;
    erro = e;
  }
  ok(lancou, 'adicionar com o id 1 de novo precisa lançar um erro: o id 1 já existe. Confira com has antes de guardar');
  if (erro instanceof TypeError || erro instanceof ReferenceError) throw new Error('adicionar com o id 1 de novo quebrou com um ' + erro.name + ' (' + $msg(erro) + ') em vez de recusar o id' + $porque(erro) + '. Para o id repetido, lance o seu próprio erro: throw new Error(…)');
  ok($buscar(repo, 1) === ts[0], 'o adicionar que lançou trocou a tarefa 1: confira o id antes de guardar qualquer coisa');
  eq($porTag(repo, 'lazer'), [], 'o adicionar que lançou deixou a tag lazer no repositório: confira o id antes de guardar qualquer coisa');
});

test('cada repositório tem as próprias tarefas', () => {
  const a = $novo();
  const b = $novo();
  $adicionar(a, $LUZ);
  eq($buscar(b, 1), undefined, 'uma tarefa adicionada num repositório apareceu no outro: o Map é um campo de cada repositório (#tarefas = new Map(), no corpo da classe), e não uma variável fora da classe');
  eq($porTag(b, 'casa'), [], 'uma tag adicionada num repositório apareceu no outro: os índices são campos de cada repositório');
  $adicionar(b, $LUZ);
});`,
          explain: c`O ´Map´ por id faz o ´buscar´ e o ´concluir´ acharem a tarefa direto, sem olhar as outras. O ´Set´ das tags tira as repetidas na entrada, e o índice de tags, um ´Map´ de ´Set´ de ids, deixa o ´porTag´ sem percorrer o repositório inteiro, na ordem em que as tarefas entraram. Percorrer os valores do ´Map´ no ´porTag´ e ficar com as tarefas que têm ´tarefa.tags.has(tag)´ também passa, com ´for...of´ ou ´forEach´, assim como guardar as próprias tarefas no índice, em vez dos ids.` },
      ],
    },
  ],
  project: {
    id: 'js-04-p',
    title: 'Repositório de tarefas em memória',
    brief: c`Junte as três lições num programa de terminal: a ´Tarefa´ como classe, com o relógio recebido no ´constructor´, e um ´RepositorioDeTarefas´ com ´Map´ por id e ´Set´ de tags, que salva e carrega um arquivo JSON e é conferido por testes simples, rodados no terminal.

Este projeto roda no seu computador, numa pasta nova, fora da trilha, como o do módulo Erros e módulos ESM: um ´package.json´ com ´"type": "module"´ e ´node src/main.js listar´ no terminal. Os testes são um arquivo comum, ´node testes/repositorio.test.js´, com uma função ´conferir´ que mostra ´ok´ ou ´FALHOU´ a cada conferência; o executor de testes do Node fica para mais adiante. Quando terminar, cole os arquivos na entrega desta página, um depois do outro, cada um com o nome dele num comentário.`,
    starter: c`tarefas-em-memoria/
  package.json            { "type": "module" }
  src/
    relogio.js            export const relogioDoSistema = { agora: () => new Date() }
    tarefa.js             export class Tarefa
    repositorio.js        export class RepositorioDeTarefas
    main.js               lê o comando do terminal, carrega e salva dados/tarefas.json
  testes/
    relogio-falso.js      export class RelogioFalso (o da lição 2)
    repositorio.test.js   o começo está abaixo
  dados/
    tarefas.json          criado pelo próprio programa

// ── testes/repositorio.test.js ──
// Roda com: node testes/repositorio.test.js
import { RepositorioDeTarefas } from '../src/repositorio.js';
import { RelogioFalso } from './relogio-falso.js';

let falhas = 0;
function conferir(nome, condicao) {
  console.log((condicao ? 'ok      ' : 'FALHOU  ') + nome);
  if (!condicao) falhas++;
}

const relogio = new RelogioFalso('2030-01-01T09:00:00Z');
const repo = new RepositorioDeTarefas(relogio);
repo.adicionar({ id: 1, titulo: 'Pagar a conta de luz', tags: ['casa', 'casa'], prazo: '2030-01-01T10:00:00Z' });

conferir('as tags não repetem', repo.buscar(1).tags.size === 1);
conferir('às 9h, nada atrasado', repo.atrasadas().length === 0);
relogio.avancar(90);
conferir('às 10h30, a conta de luz está atrasada', repo.atrasadas().length === 1);

process.exitCode = falhas === 0 ? 0 : 1;

// ── os comandos de src/main.js ──
//   node src/main.js adicionar "Comprar pão" --tags=casa,mercado --prazo=2026-12-10
//   node src/main.js listar
//   node src/main.js listar --tag=casa
//   node src/main.js concluir 3
//   node src/main.js atrasadas`,
    requirements: [
      '`src/tarefa.js` exporta a classe `Tarefa` da lição 1, agora com `id` e `tags` (um `Set`) e com o relógio da lição 2: `#concluidaEm` privado, `concluir()`, `get concluida`, `get atrasada` e `static de(json, relogio)`. Toda leitura da hora passa pelo relógio recebido, com o `relogioDoSistema` como valor padrão',
      '`src/repositorio.js` exporta o `RepositorioDeTarefas`, que recebe o relógio no `constructor` e o passa a cada `Tarefa` que cria; guarda as tarefas num `Map` por id e as tags num índice (um `Map` da tag para um `Set` de ids), e tem `adicionar`, `buscar` (só com o `get` do `Map`), `porTag`, `concluir` e `atrasadas()`',
      '`salvar(caminho)` grava as tarefas num arquivo JSON com `writeFile`, convertendo o `Map` e os `Set` em arrays (`Array.from` ou `[...]`), porque o `JSON.stringify` de um `Map` dá `{}`; `RepositorioDeTarefas.carregar(caminho, relogio)` é um `static` que lê o arquivo e recria cada tarefa com `Tarefa.de`, com o prazo de volta como `Date` e as tags como `Set`',
      '`node src/main.js` entende `adicionar`, `listar` (com `--tag=` opcional), `concluir <id>` e `atrasadas`: carrega `dados/tarefas.json` no começo (sem o arquivo, começa vazio) e salva no fim. Um id que não existe mostra uma frase, e não uma pilha de erro',
      '`node testes/repositorio.test.js` confere, com o `RelogioFalso`: tags sem repetir, `buscar` por id, `porTag` na ordem em que as tarefas entraram, `concluir`, uma tarefa que fica atrasada depois de `relogio.avancar(…)` e uma ida e volta pelo JSON que mantém o `Date` do prazo e o `Set` das tags. Quando algo falha, ele termina com `process.exitCode = 1`',
    ],
    stretch: [
      '`remover(id)` tira a tarefa do `Map` e dos `Set` do índice, e uma tag que ficou sem tarefas sai do índice',
      'Um `get tags` com todas as tags em uso, em ordem alfabética, tirado das chaves do índice, para um comando `node src/main.js tags`',
      'Uma `TarefaRecorrente extends Tarefa`, com um intervalo em dias, cujo `concluir()` chama `super.concluir()` e devolve a próxima tarefa, com o prazo empurrado pelo intervalo',
      'Meça a diferença: com 100 mil tarefas, compare o tempo de 10 mil buscas pelo `find` de um array e pelo `get` do `Map`, com `performance.now()`',
    ],
  },
});
