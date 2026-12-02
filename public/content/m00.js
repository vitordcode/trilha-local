// Módulo 0 · Primeiros passos. Pensado para quem nunca usou Node fora de frameworks.
// Convenção: c`...` é String.raw; ´ vira crase e §{ vira ${ no texto final.
(() => {
const c = (s, ...v) => String.raw(s, ...v).replace(/´/g, '`').replace(/§\{/g, '${');

registerModule({
  id: 'm00', num: 0,
  title: 'Primeiros passos',
  summary: 'Rodar seu primeiro arquivo, mostrar informações no terminal, conhecer o objeto process, receber argumentos e aprender a consultar a documentação oficial.',
  goals: [
    'Executar um arquivo com ´node arquivo.js´ e usar o modo interativo (REPL)',
    'Mostrar informações no terminal com ´console.log´ e ´console.error´',
    'Saber o que é o objeto ´process´ e consultar suas propriedades',
    'Receber argumentos da linha de comando com ´process.argv´, entendendo cada posição do array',
    'Encontrar, na documentação oficial, o tipo e o retorno de qualquer propriedade ou função',
  ],
  lessons: [
    {
      id: 'm00-l1', title: 'O que é o Node e seu primeiro programa', minutes: 15,
      theory: c`
O JavaScript nasceu para rodar **dentro do navegador**. O Node é um programa que roda JavaScript **fora do navegador**: no seu computador ou num servidor. É com ele que funcionam APIs, scripts de automação e ferramentas que você já usa, como Vite, Next.js e o próprio npm.

### Passo 1: confira se o Node está instalado

Abra o terminal e digite:

´´´sh
node --version
´´´

Deve aparecer algo como ´v22.11.0´. Se aparecer "comando não encontrado", instale a versão LTS em nodejs.org.

### Passo 2: crie e rode um arquivo

Crie um arquivo ´ola.js´ com uma linha:

´´´js
console.log('Olá, Node!');
´´´

No terminal, **na mesma pasta do arquivo**, rode:

´´´sh
node ola.js
´´´

O Node lê o arquivo de cima para baixo, executa cada linha e termina. O texto aparece no terminal.

### Passo 3: o modo interativo (REPL)

Digitando só ´node´ (sem arquivo), você entra no **REPL**: um lugar para testar uma linha de cada vez. Digite ´2 + 3´ e aperte Enter: ele responde ´5´. Para sair, digite ´.exit´ ou aperte Ctrl+C duas vezes.

> O ciclo de trabalho é sempre: **escrever** o código, **salvar** o arquivo, **rodar** no terminal com ´node´ e **ler** o resultado.
`,
      exercises: [
        { id: 'm00-l1-x1', type: 'exemplo', nivel: 1,
          prompt: 'Leia o código e a saída. Cada `console.log` vira uma linha no terminal, na ordem em que aparece.',
          code: c`// arquivo: ola.js
console.log('Olá, Node!');
console.log('Soma:', 2 + 3);
console.log('Fim do programa');`,
          output: 'Olá, Node!\nSoma: 5\nFim do programa',
          explain: c`Repare na segunda linha: ´console.log´ aceita **vários valores separados por vírgula** e imprime todos com um espaço entre eles. O ´2 + 3´ é calculado antes de imprimir.` },
        { id: 'm00-l1-e1', type: 'quiz', nivel: 1, q: 'O que o Node permite fazer?',
          options: ['Rodar JavaScript fora do navegador, no computador ou num servidor', 'Criar páginas HTML sem JavaScript', 'Substituir o navegador para navegar na internet', 'Escrever código em Python'], answer: 0,
          explain: c`Node é um **ambiente de execução** (runtime) de JavaScript. Ele usa o mesmo motor do Chrome, o V8, mas fora do navegador.` },
        { id: 'm00-l1-e2', type: 'quiz', nivel: 1, q: 'Você salvou o arquivo `calculo.js` na pasta em que o terminal está aberto. Qual comando executa esse arquivo?',
          options: ['´node calculo.js´', '´run calculo.js´', '´npm calculo.js´', '´open calculo.js´'], answer: 0,
          explain: c`O formato é sempre ´node´ + nome do arquivo. O ´npm´ é o gerenciador de pacotes; ele roda *scripts* do ´package.json´, como ´npm run dev´.` },
        { id: 'm00-l1-e3', type: 'saida', nivel: 1, prompt: 'O que aparece no terminal, linha por linha?',
          code: c`console.log('A');
console.log(10 * 2);
console.log('fim');`,
          answer: 'A\n20\nfim',
          explain: c`Três ´console.log´, três linhas. A conta ´10 * 2´ é feita antes de imprimir.` },
        { id: 'm00-l1-e4', type: 'lacuna', nivel: 1, prompt: 'Complete o código e o comando para mostrar a mensagem no terminal.',
          code: c`// arquivo: boas-vindas.js
console.{{0}}('Bem-vindo à trilha!');

// no terminal, para executar:
// {{1}} boas-vindas.js`,
          answers: [['log'], ['node']],
          explain: c`´console.log´ imprime; ´node arquivo.js´ executa.` },
        { id: 'm00-l1-e5', type: 'quiz', nivel: 1, q: 'O que acontece se você digitar apenas `node` no terminal, sem nome de arquivo?',
          options: ['Dá erro: falta o arquivo', 'Abre o REPL, um modo interativo para testar código linha por linha', 'Instala o Node de novo', 'Fecha o terminal'], answer: 1,
          explain: c`REPL significa *Read, Eval, Print, Loop*: ler, avaliar, imprimir e repetir. Ótimo para testar um trecho rápido.` },
      ],
    },
    {
      id: 'm00-l2', title: 'console: mostrando informações no terminal', minutes: 15,
      theory: c`
O ´console´ é a forma mais simples de ver o que seu programa está fazendo.

| Comando | Para quê |
|---|---|
| ´console.log(a, b, c)´ | imprime os valores separados por espaço |
| ´console.error(msg)´ | imprime uma mensagem de **erro** (vai para outro canal, o *stderr*) |
| ´console.table(lista)´ | mostra um array ou objeto em formato de tabela |

### Juntando texto e valores

Há duas formas. A segunda, com **template literal** (crase), é a mais usada:

´´´js
const nome = 'Vitor';
const idade = 30;
console.log('Nome: ' + nome + ', idade: ' + idade);  // concatenação com +
console.log(´Nome: §{nome}, idade: §{idade}´);        // template literal
´´´

Dentro da crase, tudo que está em ´§{ }´ é **calculado** e colocado no texto: ´´§{2 + 2}´´ vira ´4´.

> Cuidado com o ´+´ entre texto e número: ´'a' + 3´ vira ´'a3'´ (junta como texto), enquanto ´2 + 3´ vira ´5´ (soma).
`,
      exercises: [
        { id: 'm00-l2-x1', type: 'exemplo', nivel: 1,
          prompt: 'Compare as três formas de mostrar valores.',
          code: c`const nome = 'Vitor';
const linguagem = 'Node';
console.log('Olá', nome);
console.log(´§{nome} está estudando §{linguagem}´);
console.log('2 + 2 =', 2 + 2);`,
          output: 'Olá Vitor\nVitor está estudando Node\n2 + 2 = 4',
          explain: c`Na primeira linha, a vírgula vira um espaço. Na segunda, o template literal coloca os valores dentro do texto. Na terceira, ´2 + 2´ é calculado antes de imprimir.` },
        { id: 'm00-l2-e1', type: 'saida', nivel: 1, prompt: 'O que aparece no terminal?',
          code: c`const a = 5;
const b = 3;
console.log('a + b =', a + b);
console.log(´a - b = §{a - b}´);
console.log('a' + b);`,
          answer: 'a + b = 8\na - b = 2\na3',
          explain: c`Na última linha, ´'a'´ é um **texto** (entre aspas), não a variável ´a´. Texto + número junta os dois: ´'a3'´.` },
        { id: 'm00-l2-e2', type: 'lacuna', nivel: 1, prompt: 'Complete para que o programa mostre `Olá, Ana!` e depois uma mensagem de erro.',
          code: c`const nome = 'Ana';
console.log(´Olá, §{{{0}}}!´);
console.{{1}}('Algo deu errado');`,
          answers: [['nome'], ['error']],
          explain: c`Dentro de ´§{ }´ vai o nome da variável. ´console.error´ é o jeito certo de mostrar erros.` },
        { id: 'm00-l2-e3', type: 'quiz', nivel: 1, q: 'Quando usar `console.error` em vez de `console.log`?',
          options: ['Para mensagens de erro: elas vão para um canal separado (stderr) e não se misturam com os dados do programa', 'Sempre, porque é mais rápido', 'Só dentro do navegador', 'Para imprimir números'], answer: 0,
          explain: c`No módulo 1 você vai ver que dá para salvar só a saída normal num arquivo, deixando os erros de fora, justamente porque eles vão por canais diferentes.` },
        { id: 'm00-l2-e4', type: 'desafio', nivel: 1,
          prompt: c`Escreva a função ´formatarPreco(valor)´, que recebe um número e **devolve** (com ´return´) um texto no formato de preço brasileiro, com duas casas decimais e vírgula.`,
          starter: c`function formatarPreco(valor) {
  // devolva um texto como 'R$ 10,50'
}`,
          tests: c`test('número inteiro', () => eq(formatarPreco(10), 'R$ 10,00'));
test('uma casa decimal', () => eq(formatarPreco(3.5), 'R$ 3,50'));
test('arredonda para 2 casas', () => eq(formatarPreco(19.999), 'R$ 20,00'));
test('zero', () => eq(formatarPreco(0), 'R$ 0,00'));`,
          solution: c`function formatarPreco(valor) {
  const comPonto = valor.toFixed(2);       // 10 -> '10.00'
  const comVirgula = comPonto.replace('.', ','); // '10.00' -> '10,00'
  return ´R$ §{comVirgula}´;
}`,
          explain: c`´toFixed(2)´ devolve um **texto** com duas casas, usando ponto. ´replace('.', ',')´ troca o primeiro ponto por vírgula. Em código de produção você usaria ´valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })´, mas aqui o objetivo é praticar texto e números.` },
      ],
    },
    {
      id: 'm00-l3', title: 'O objeto process: informações sobre o programa rodando', minutes: 15,
      theory: c`
No navegador existem objetos prontos como ´window´ e ´document´. No Node, um dos objetos prontos mais importantes é o **´process´**: ele representa **o programa que está rodando agora**. Você não precisa importar nada para usá-lo.

| Propriedade | O que devolve | Exemplo |
|---|---|---|
| ´process.version´ | versão do Node (texto) | ´'v22.11.0'´ |
| ´process.platform´ | sistema operacional (texto) | ´'win32'´, ´'linux'´, ´'darwin'´ (macOS) |
| ´process.cwd()´ | pasta de onde você rodou o comando (é uma **função**, por isso os parênteses) | ´'C:\Users\vitor\estudos'´ |
| ´process.argv´ | os argumentos da linha de comando (próxima lição) | um array |
| ´process.env´ | as variáveis de ambiente (módulo 1) | um objeto |

´´´js
console.log(process.version);   // v22.11.0
console.log(process.platform);  // win32
console.log(process.cwd());     // C:\Users\vitor\estudos
´´´

> Algumas coisas do ´process´ são **propriedades** (você só lê: ´process.version´) e outras são **funções** (você chama: ´process.cwd()´). A documentação oficial mostra qual é qual, como você vai ver na última lição deste módulo.
`,
      exercises: [
        { id: 'm00-l3-x1', type: 'exemplo', nivel: 1, outputVaries: true,
          prompt: 'Rode este código na sua máquina (no Playground, se estiver na versão local). Os valores mudam de computador para computador.',
          code: c`console.log('Versão do Node:', process.version);
console.log('Sistema:', process.platform);
console.log('Pasta atual:', process.cwd());`,
          output: 'Versão do Node: v22.11.0\nSistema: win32\nPasta atual: C:\\Users\\vitor\\estudos',
          explain: c`É assim que um programa descobre "onde" e "em que" ele está rodando. Ferramentas como o Vite usam ´process.cwd()´ para achar o arquivo de configuração do projeto.` },
        { id: 'm00-l3-e1', type: 'quiz', nivel: 1, q: 'Qual expressão devolve a versão do Node que está rodando o programa?',
          options: ['´process.version´', '´node.version´', '´window.version´', '´console.version´'], answer: 0,
          explain: c`´process.version´ é uma propriedade de texto, como ´'v22.11.0'´.` },
        { id: 'm00-l3-e2', type: 'quiz', nivel: 1, q: 'Você abriu o terminal em `C:\\projetos\\loja` e rodou `node scripts/importar.js`. O que `process.cwd()` devolve?',
          options: ['´C:\projetos\loja´', '´C:\projetos\loja\scripts´', '´C:\´', 'O caminho de instalação do Node'], answer: 0,
          explain: c`*cwd* significa *current working directory*: a pasta **de onde o comando foi rodado**, não a pasta do arquivo.` },
        { id: 'm00-l3-e3', type: 'saida', nivel: 1, prompt: 'O que aparece? Pense no **tipo** de cada valor.',
          code: c`console.log(typeof process);
console.log(typeof process.version);
console.log(typeof process.cwd);
console.log(process.version.startsWith('v'));`,
          answer: 'object\nstring\nfunction\ntrue',
          explain: c`´typeof´ diz o tipo de um valor. ´process´ é um objeto; ´version´ é um texto (string); ´cwd´ **sem parênteses** é a própria função, por isso ´'function'´. E toda versão do Node começa com a letra ´v´.` },
        { id: 'm00-l3-e4', type: 'lacuna', nivel: 1, prompt: 'Mostre uma mensagem só para quem usa Windows.',
          code: c`if (process.{{0}} === '{{1}}') {
  console.log('Você está no Windows');
}`,
          answers: [['platform'], ['win32']],
          explain: c`No Windows, ´process.platform´ vale ´'win32'´, mesmo em máquinas de 64 bits. Esse é o tipo de detalhe que só a documentação conta.` },
      ],
    },
    {
      id: 'm00-l4', title: 'process.argv passo a passo', minutes: 25,
      theory: c`
### O que é um argumento de linha de comando

Uma função recebe **parâmetros**: ´somar(2, 3)´. Um programa de terminal também recebe valores: são as palavras que você digita **depois do nome do arquivo**.

´´´sh
node saudar.js Ana
´´´

Aqui, ´Ana´ é um **argumento**. O Node coloca tudo isso num **array** chamado ´process.argv´.

### O que tem dentro do array

Rodando ´node mostrar.js Ana 30´, o array fica assim:

| Índice | Valor | O que é |
|---|---|---|
| ´0´ | ´'/usr/local/bin/node'´ | o caminho do programa Node |
| ´1´ | ´'/home/vitor/mostrar.js'´ | o caminho do seu arquivo |
| ´2´ | ´'Ana'´ | o **primeiro** argumento seu |
| ´3´ | ´'30'´ | o **segundo** argumento seu |

As duas primeiras posições são sempre do Node. **Os seus argumentos começam no índice 2.**

### Pegando só os seus argumentos

´´´js
const meus = process.argv.slice(2);   // ['Ana', '30']
const nome = meus[0];                  // 'Ana'
const [primeiro, segundo] = meus;      // mesma coisa, com desestruturação
´´´

´slice(2)´ devolve um **novo array** a partir do índice 2, deixando de fora as duas posições do Node.

### Atenção: tudo é texto

Repare que o ´30´ aparece como ´'30'´, entre aspas. **Todo argumento chega como string**, mesmo que pareça número. Para fazer contas, converta com ´Number()´:

´´´js
console.log('30' + 1);          // '301'  (juntou textos)
console.log(Number('30') + 1);  // 31     (somou números)
´´´

Se o argumento não foi digitado, a posição não existe e vale ´undefined´. Dá para usar um valor padrão com ´??´:

´´´js
const nome = process.argv[2] ?? 'visitante';
´´´
`,
      exercises: [
        { id: 'm00-l4-x1', type: 'exemplo', nivel: 1, outputVaries: true, argv: ['Ana', '30'],
          prompt: 'O comando foi `node mostrar.js Ana 30`. Veja o array completo e o array só com os seus argumentos.',
          code: c`console.log(process.argv);
console.log(process.argv.slice(2));
console.log(typeof process.argv[3]);`,
          output: "[\n  '/caminho/do/node',\n  '/caminho/do/mostrar.js',\n  'Ana',\n  '30'\n]\n[ 'Ana', '30' ]\nstring",
          explain: c`Os caminhos das duas primeiras posições mudam de computador para computador. O resto é sempre igual: seus argumentos a partir do índice 2, **todos como string**.` },
        { id: 'm00-l4-e1', type: 'quiz', nivel: 1, q: 'O comando foi `node app.js teste`. Em qual índice de `process.argv` está o texto `teste`?',
          options: ['0', '1', '2', '3'], answer: 2,
          explain: c`Índice 0: o Node. Índice 1: o arquivo ´app.js´. Índice 2: o primeiro argumento seu, ´teste´.` },
        { id: 'm00-l4-e2', type: 'quiz', nivel: 1, q: 'O comando foi `node app.js a b`. O que `process.argv.slice(2)` devolve?',
          options: ["´['a', 'b']´", "´['app.js', 'a', 'b']´", "´'a b'´", "´['b']´"], answer: 0,
          explain: c`´slice(2)´ começa no índice 2 e vai até o fim, devolvendo um novo array.` },
        { id: 'm00-l4-e3', type: 'saida', nivel: 1, argv: ['Maria', '25'], prompt: 'O comando foi `node idade.js Maria 25`. O que aparece?',
          code: c`const args = process.argv.slice(2);
console.log(args.length);
console.log(args[0]);
console.log(args[1] + 1);
console.log(Number(args[1]) + 1);`,
          answer: '2\nMaria\n251\n26',
          explain: c`´args´ tem 2 itens. ´args[1]´ é o texto ´'25'´: somar ´1´ a um texto junta os dois (´'251'´). Depois de converter com ´Number´, a soma dá ´26´.` },
        { id: 'm00-l4-e4', type: 'lacuna', nivel: 1, argv: ['Carla'], prompt: 'Rodando `node ola.js Carla`, o programa deve mostrar `Olá, Carla`.',
          code: c`const nome = process.{{0}}[{{1}}];
console.log('Olá, ' + nome);`,
          answers: [['argv'], ['2']],
          explain: c`O primeiro argumento está no índice 2.` },
        { id: 'm00-l4-e5', type: 'lacuna', nivel: 2, argv: ['4', '6'], prompt: 'Rodando `node soma.js 4 6`, o programa deve mostrar `10`.',
          code: c`const [a, b] = process.argv.{{0}}(2);
console.log({{1}}(a) + Number(b));`,
          answers: [['slice'], ['Number', 'parseFloat', 'parseInt']],
          explain: c`´slice(2)´ pega ´['4', '6']´; a desestruturação coloca ´'4'´ em ´a´ e ´'6'´ em ´b´. Sem converter os dois, o resultado seria ´'46'´.` },
        { id: 'm00-l4-e6', type: 'saida', nivel: 2, argv: [], prompt: 'Agora o comando foi só `node ola.js`, **sem argumentos**. O que aparece?',
          code: c`const nome = process.argv[2] ?? 'visitante';
console.log(´Olá, §{nome}!´);
console.log(process.argv.length);`,
          answer: 'Olá, visitante!\n2',
          explain: c`Sem argumentos, ´process.argv´ só tem as duas posições do Node, então ´process.argv[2]´ é ´undefined´ e o ´??´ usa ´'visitante'´.` },
        { id: 'm00-l4-e7', type: 'desafio', nivel: 1,
          prompt: c`Escreva ´somarArgumentos(args)´. Ela recebe o array **já sem as duas posições do Node** (o resultado de ´process.argv.slice(2)´), com números escritos como texto, e devolve a soma como **número**.`,
          starter: c`function somarArgumentos(args) {
  // args é algo como ['1', '2', '3']
}`,
          tests: c`test('soma três números', () => eq(somarArgumentos(['1', '2', '3']), 6));
test('devolve número, não texto', () => eq(typeof somarArgumentos(['5']), 'number'));
test('aceita decimais', () => eq(somarArgumentos(['2.5', '0.5']), 3));
test('sem argumentos dá zero', () => eq(somarArgumentos([]), 0));`,
          solution: c`function somarArgumentos(args) {
  let total = 0;
  for (const texto of args) {
    total += Number(texto);
  }
  return total;
}`,
          explain: c`Também dá para escrever numa linha: ´return args.reduce((soma, t) => soma + Number(t), 0)´. O ´0´ no final é o valor inicial, e é ele que faz o array vazio devolver ´0´.` },
        { id: 'm00-l4-e8', type: 'desafio', nivel: 2,
          prompt: c`Escreva ´saudacao(argv)´. Agora ela recebe o array **completo**, igual a ´process.argv´ (com as duas posições do Node no começo), e devolve o texto da saudação.`,
          starter: c`function saudacao(argv) {
  // argv é algo como ['/usr/bin/node', '/home/vitor/ola.js', 'Ana']
}`,
          tests: c`const base = ['/usr/bin/node', '/home/vitor/ola.js'];
test('um nome', () => eq(saudacao([...base, 'Ana']), 'Olá, Ana!'));
test('sem nome', () => eq(saudacao(base), 'Olá, visitante!'));
test('dois nomes', () => eq(saudacao([...base, 'Ana', 'Bia']), 'Olá, Ana e Bia!'));
test('três nomes', () => eq(saudacao([...base, 'Ana', 'Bia', 'Caio']), 'Olá, Ana e Bia e Caio!'));`,
          solution: c`function saudacao(argv) {
  const nomes = argv.slice(2);
  if (nomes.length === 0) return 'Olá, visitante!';
  return ´Olá, §{nomes.join(' e ')}!´;
}`,
          explain: c`O primeiro passo é sempre o mesmo: ´slice(2)´ para tirar as posições do Node. Depois, ´join(' e ')´ junta os itens de um array num texto, colocando ´' e '´ entre eles.` },
      ],
    },
    {
      id: 'm00-l5', title: 'Como ler a documentação oficial', minutes: 20,
      theory: c`
Ninguém decora tudo. O que diferencia quem domina uma ferramenta é saber **onde procurar** e **como ler** a documentação. A partir daqui, todo exercício traz uma área **"Onde consultar"** com o link e o termo para buscar. Use antes de responder.

### Onde fica cada coisa

| Dúvida sobre... | Onde procurar |
|---|---|
| Algo específico do Node (´process´, ´fs´, ´http´) | [Documentação da API do Node](https://nodejs.org/api/) |
| Algo da linguagem JavaScript (´slice´, ´typeof´, Promises) | [MDN Web Docs em português](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference) |
| Explicações mais longas, com exemplos | [Guias "Learn" do Node](https://nodejs.org/en/learn) |

Regra prática: se funciona também no navegador (arrays, textos, Promises), está no **MDN**. Se só existe no Node (´process´, arquivos, servidor), está na **doc do Node**.

### Como ler uma entrada da doc do Node

Abra a [página do process](https://nodejs.org/api/process.html), aperte **Ctrl+F** e procure ´process.argv´. Você vai ver:

´´´text
process.argv
  Added in: v0.1.27
  Type: <string[]>
  The process.argv property returns an array containing the command-line
  arguments passed when the Node.js process was launched...
´´´

- **Added in**: em qual versão do Node isso surgiu. Útil para saber se funciona na sua versão.
- **Type**: o tipo do valor. ´<string[]>´ quer dizer **array de strings**. É aqui que estava a resposta para "por que o argumento ´'30'´ vem como texto".
- Em **funções**, em vez de *Type* aparecem os **parâmetros** e a linha **Returns**, que diz o que a função devolve. Exemplo: em ´process.cwd()´ aparece *Returns: <string>*.
- **Stability**: algumas partes têm um selo. **2 - Stable** pode usar tranquilo; **1 - Experimental** pode mudar entre versões.

### Como ler uma página do MDN

No MDN, cada página tem as seções **Sintaxe**, **Parâmetros**, o **retorno** e **Exemplos**. Nas traduções em português o nome da seção de retorno varia: "Valor de retorno" em algumas páginas, "Retorno" em outras. Para ´slice´, por exemplo, a seção *Valor de retorno* diz que ele devolve **um novo array**, sem alterar o original.

> Hábito para criar a partir de agora: antes de pedir dica, abra o link de "Onde consultar", procure o termo com Ctrl+F e leia o *Type* (na doc do Node) ou o retorno (no MDN).
`,
      exercises: [
        { id: 'm00-l5-e1', type: 'quiz', nivel: 1, q: 'Na documentação do Node, a entrada de `process.argv` mostra `Type: <string[]>`. O que isso significa?',
          options: ['É um array de strings: todos os argumentos chegam como texto', 'É uma única string com todos os argumentos', 'É um número', 'É um objeto com chaves e valores'], answer: 0,
          explain: c`´string[]´ é a notação de "array de strings". Por isso ´'30'´ chega como texto e precisa de ´Number()´ para virar número.` },
        { id: 'm00-l5-e2', type: 'quiz', nivel: 1, q: 'Você quer saber o que o método `join` de um array devolve. Onde procurar primeiro?',
          options: ['No MDN, porque ´join´ é da linguagem JavaScript e funciona também no navegador', 'Na documentação do Node, na página do process', 'No site do npm', 'Na documentação do Express'], answer: 0,
          explain: c`Arrays, textos, números e Promises são da linguagem: MDN. O que só existe no Node fica na doc do Node.` },
        { id: 'm00-l5-e3', type: 'quiz', nivel: 1, q: 'Ao ler a entrada de uma **função** na doc do Node, qual linha diz o que ela devolve?',
          options: ['Returns', 'Added in', 'Stability', 'Type'], answer: 0,
          explain: c`*Returns* mostra o tipo do retorno, como em ´process.cwd()´: *Returns: <string>*. *Type* aparece nas **propriedades**.` },
        { id: 'm00-l5-e4', type: 'quiz', nivel: 2, q: 'Uma função do Node aparece com o selo `Stability: 1 - Experimental`. O que isso indica?',
          options: ['Pode mudar ou ser removida em versões futuras: cuidado ao usar em produção', 'É a forma mais recomendada de fazer aquilo', 'Só funciona no Windows', 'Foi descontinuada e já não funciona'], answer: 0,
          explain: c`*Stable* (2) é seguro. *Experimental* (1) funciona, mas pode mudar. *Deprecated* (0) é o que vai sair.` },
        { id: 'm00-l5-e5', type: 'quiz', nivel: 2, q: 'Segundo o MDN, o que `slice` faz com o array original?',
          options: ['Nada: devolve um novo array e mantém o original igual', 'Remove os itens do array original', 'Ordena o array original', 'Transforma o array em texto'], answer: 0,
          explain: c`Quem altera o original é o ´splice´ (com **p**). Abra as duas páginas no MDN e compare as seções de retorno: é um ótimo treino de leitura.` },
      ],
    },
  ],
  project: {
    id: 'm00-p', title: 'Calculadora de terminal',
    brief: c`
Crie ´calc.js´, uma calculadora que recebe a conta pelos argumentos:

´´´sh
node calc.js 8 + 2      # 10
node calc.js 7 - 10     # -3
node calc.js 6 x 4      # 24
node calc.js 9 / 2      # 4.5
node calc.js 5 / 0      # Erro: divisão por zero
node calc.js 5 %        # Uso: node calc.js <número> <operador> <número>
´´´

Use ´x´ para multiplicar, e não ´*´: no terminal, o asterisco tem significado especial e seria trocado pela lista de arquivos da pasta.
`,
    starter: c`calc.js
  1. pegar os 3 argumentos com process.argv.slice(2)
  2. converter os números com Number()
  3. escolher a operação conforme o operador (if/else ou switch)
  4. mostrar o resultado com console.log ou o erro com console.error`,
    requirements: [
      'Lê os três argumentos com ´process.argv.slice(2)´',
      'Converte os números com ´Number()´ antes de calcular',
      'Suporta os operadores ´+´, ´-´, ´x´ e ´/´',
      'Se faltar argumento, mostra a mensagem de uso com ´console.error´',
      'Se um dos números não for válido (por exemplo ´node calc.js abc + 2´), mostra um erro explicando qual valor está errado',
      'Divisão por zero mostra uma mensagem de erro em vez de ´Infinity´',
      'A conta fica numa função separada, ´calcular(a, operador, b)´, que devolve o resultado',
    ],
    stretch: [
      'Aceite mais de dois números: ´node calc.js soma 1 2 3 4´',
      'Mostre o resultado com no máximo 2 casas decimais, sem zeros sobrando',
      'Em caso de erro, termine com ´process.exitCode = 1´ (você vai entender o porquê no módulo 1)',
    ],
  },
});
})();
