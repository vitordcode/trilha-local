(() => {
const c = (s, ...v) => String.raw(s, ...v).replace(/´/g, '`').replace(/§\{/g, '${');

registerModule({
  id: 'm04', num: 4,
  title: 'Buffers e Streams',
  summary: 'Bytes, encodings e o processamento de dados em pedaços, com memória constante, do jeito que o Node foi feito para trabalhar.',
  goals: [
    'Saber a diferença entre tamanho em caracteres e tamanho em bytes, e converter entre utf8, hex e base64',
    'Encadear streams com ´pipeline()´ e tratar erros sem vazar descritores de arquivo',
    'Explicar backpressure e por que ´write()´ às vezes devolve ´false´',
    'Processar arquivos de gigabytes com async iterators e generators',
  ],
  lessons: [
    {
      id: 'm04-l1', title: 'Buffer e encodings', minutes: 20,
      theory: c`
Um ´Buffer´ é uma sequência de **bytes** (é uma subclasse de ´Uint8Array´). Tudo que vem de arquivo, rede ou criptografia chega como bytes. Texto é só uma interpretação desses bytes.

´´´js
const b = Buffer.from('Olá', 'utf8');
b.length;                     // 4: o "á" ocupa 2 bytes em UTF-8
b.toString('hex');            // '4f6cc3a1'
b.toString('base64');         // 'T2zDoQ=='
Buffer.from('T2zDoQ==', 'base64').toString(); // 'Olá'
Buffer.concat([b1, b2]);      // junta vários buffers
Buffer.byteLength('ação');    // 6
´´´

> Nunca junte pedaços de um stream com ´texto += chunk´ quando o chunk é Buffer. Um caractere de 2 bytes pode chegar cortado entre dois chunks e virar "�". Acumule os Buffers e chame ´Buffer.concat(chunks).toString()´ no fim, ou use ´stream.setEncoding('utf8')´, que cuida disso.
`,
      exercises: [
        { id: 'm04-l1-e1', type: 'saida', prompt: 'O que aparece?',
          code: c`const s = 'pão';
console.log(s.length);
console.log(Buffer.byteLength(s));
console.log(Buffer.from('A').toString('hex'));
console.log(Buffer.from('hi').toString('base64'));`,
          answer: '3\n4\n41\naGk=',
          explain: c`´length´ de string conta unidades UTF-16, não bytes. "ã" é 1 unidade, mas 2 bytes em UTF-8. Limites de tamanho de upload ou de payload sempre se medem em bytes.` },
        { id: 'm04-l1-e2', type: 'quiz', q: 'Por que validar o tamanho de um corpo de requisição com `body.length` (string) é um bug de segurança?',
          options: ['Não é, ´length´ conta bytes', 'Porque um texto com caracteres multibyte ocupa mais bytes do que ´length´ indica, e o limite pode ser burlado', 'Porque ´length´ é lento', 'Porque strings não têm ´length´'], answer: 1,
          explain: c`Um emoji tem ´length´ 2 e 4 bytes. Conte bytes no Buffer **antes** de converter para string, e corte a leitura assim que passar do limite.` },
        { id: 'm04-l1-e3', type: 'lacuna', prompt: 'Junte os pedaços recebidos de um stream e converta para texto só no final.',
          code: c`const chunks = [];
for await (const chunk of req) chunks.{{0}}(chunk);
const body = Buffer.{{1}}(chunks).{{2}}('utf8');`,
          answers: [['push'], ['concat'], ['toString']],
          explain: c`Esse trecho de três linhas é o coração do "body parser" que você vai escrever no módulo 5.` },
        { id: 'm04-l1-e4', type: 'lacuna', prompt: 'Crie um token aleatório seguro para links de redefinição de senha, seguro para URL.',
          code: c`import { {{0}} } from 'node:crypto';

const token = randomBytes({{1}}).toString('{{2}}');`,
          answers: [['randomBytes'], ['32'], ['base64url', 'hex']],
          explain: c`32 bytes = 256 bits de entropia. ´base64url´ troca ´+´ e ´/´ por ´-´ e ´_´ e remove o ´=´, então dá para colocar numa URL sem escapar. Nunca use ´Math.random()´ para tokens.` },
        { id: 'm04-l1-e5', type: 'desafio',
          prompt: c`Implemente ´utf8ByteLength(str)´ **sem** ´Buffer´ nem ´TextEncoder´, calculando os bytes a partir de cada code point:

| code point | bytes |
|---|---|
| até ´0x7F´ | 1 |
| até ´0x7FF´ | 2 |
| até ´0xFFFF´ | 3 |
| acima | 4 |

Atenção: emojis são **pares substitutos** em UTF-16 (dois "caracteres" no ´length´). Percorra com ´for...of´ ou ´codePointAt´ para pegar o code point inteiro.`,
          starter: c`function utf8ByteLength(str) {
  // seu código aqui
}`,
          tests: c`test('ASCII', () => eq(utf8ByteLength('node'), 4));
test('acento', () => eq(utf8ByteLength('ação'), 6));
test('euro (3 bytes)', () => eq(utf8ByteLength('€'), 3));
test('emoji (4 bytes, length 2)', () => eq(utf8ByteLength('🚀'), 4));
test('misto bate com TextEncoder', () => { const s = 'Olá, 世界 🚀!'; eq(utf8ByteLength(s), new TextEncoder().encode(s).length); });
test('vazia', () => eq(utf8ByteLength(''), 0));`,
          solution: c`function utf8ByteLength(str) {
  let bytes = 0;
  for (const ch of str) { // for...of itera por code point, não por unidade UTF-16
    const cp = ch.codePointAt(0);
    bytes += cp <= 0x7f ? 1 : cp <= 0x7ff ? 2 : cp <= 0xffff ? 3 : 4;
  }
  return bytes;
}`,
          explain: c`´for...of´ em string respeita pares substitutos, enquanto ´for (let i = 0; i < s.length; i++)´ não. A mesma diferença aparece ao cortar strings: ´'🚀'.slice(0, 1)´ devolve meio emoji.` },
      ],
    },
    {
      id: 'm04-l2', title: 'Streams e pipeline', minutes: 35,
      theory: c`
Um stream entrega os dados **em pedaços** (por padrão, 64 KiB para arquivos). Ler um arquivo de 5 GB com ´readFile´ tenta colocar 5 GB na memória. Com stream, a memória fica constante.

Quatro tipos: **Readable** (fonte), **Writable** (destino), **Duplex** (os dois, como um socket TCP) e **Transform** (Duplex que transforma, como ´zlib.createGzip()´).

´´´js
import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream/promises';

await pipeline(
  createReadStream('access.log'),
  createGzip(),
  createWriteStream('access.log.gz'),
);
´´´

Use ´pipeline´ e não ´.pipe()´. Com ´.pipe()´, um erro no meio da cadeia não fecha os outros streams: o arquivo de destino fica aberto e o erro pode não ser tratado.

**Backpressure**: se o destino é mais lento que a fonte, ´writable.write(chunk)´ devolve ´false´, avisando que o buffer interno passou do ´highWaterMark´. Quem escreve deve parar e esperar o evento ´'drain'´. ´pipeline´ e ´pipe´ fazem isso por você.
`,
      exercises: [
        { id: 'm04-l2-e1', type: 'lacuna', prompt: 'Comprima um arquivo grande com memória constante e trate erros.',
          code: c`import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';
import { {{0}} } from 'node:stream/promises';

try {
  await pipeline(
    {{1}}('backup.sql'),
    {{2}}(),
    createWriteStream('backup.sql.gz'),
  );
} catch (err) {
  console.error('Falhou no meio:', err.message);
}`,
          answers: [['pipeline'], ['createReadStream'], ['createGzip']],
          explain: c`Se qualquer etapa falhar (disco cheio, arquivo inexistente), ´pipeline´ destrói todos os streams e rejeita a Promise. Não sobra descritor de arquivo aberto.` },
        { id: 'm04-l2-e2', type: 'quiz', q: '`res.write(chunk)` devolveu `false` num servidor HTTP. O que isso significa?',
          options: ['A escrita falhou e o chunk foi perdido', 'O chunk foi aceito, mas o buffer interno está cheio: pare de escrever até o evento ´drain´', 'O cliente desconectou', 'O chunk é grande demais'], answer: 1,
          explain: c`O dado **não** foi perdido, ele está no buffer. Mas se você continuar escrevendo ignorando o ´false´, a memória cresce sem limite. É o clássico vazamento de memória de "exportar CSV gigante".` },
        { id: 'm04-l2-e3', type: 'lacuna', prompt: 'Escrevendo à mão, respeite o backpressure.',
          code: c`import { once } from 'node:events';

async function escreverLinhas(stream, linhas) {
  for (const linha of linhas) {
    if (!stream.write(linha + '\n')) {
      await {{0}}(stream, '{{1}}');
    }
  }
  stream.{{2}}();
}`,
          answers: [['once'], ['drain'], ['end']],
          explain: c`´end()´ sinaliza que não vem mais nada. O evento ´'finish'´ dispara quando tudo foi entregue ao sistema operacional.` },
        { id: 'm04-l2-e4', type: 'quiz', q: 'Num servidor, qual destas formas de servir um vídeo de 2 GB escala melhor?',
          options: ['´res.end(await readFile(arquivo))´', '´pipeline(createReadStream(arquivo), res)´', '´res.end(readFileSync(arquivo))´', '´res.json({ video: await readFile(arquivo, "base64") })´'], answer: 1,
          explain: c`Com stream, cada conexão usa algumas dezenas de KB de memória. Com ´readFile´, cada espectador carrega 2 GB na RAM. Dez espectadores e o processo morre.` },
        { id: 'm04-l2-e5', type: 'desafio',
          prompt: c`Chunks de arquivo cortam linhas em lugares arbitrários. Implemente o async generator ´lines(source)´, que recebe um async iterable de **strings** (os chunks) e produz uma linha completa por vez.

- Separe por ´\n´ e remova um ´\r´ final (arquivos do Windows).
- Uma linha pode vir quebrada em vários chunks.
- A última linha, mesmo sem ´\n´ no final, deve ser produzida se não for vazia.

É o que ´readline´ faz por dentro.`,
          starter: c`async function* lines(source) {
  // seu código aqui
}`,
          tests: c`async function* from(arr) { for (const x of arr) { await sleep(0); yield x; } }
async function collect(it) { const out = []; for await (const x of it) out.push(x); return out; }
test('linhas inteiras', async () => eq(await collect(lines(from(['a\nb\n']))), ['a', 'b']));
test('linha quebrada entre chunks', async () => eq(await collect(lines(from(['ol', 'á mu', 'ndo\nfim']))), ['olá mundo', 'fim']));
test('CRLF', async () => eq(await collect(lines(from(['x\r\ny\r', '\n']))), ['x', 'y']));
test('sem quebra final', async () => eq(await collect(lines(from(['um\ndois']))), ['um', 'dois']));
test('vários \n num chunk', async () => eq(await collect(lines(from(['1\n2\n3\n']))), ['1', '2', '3']));
test('não produz linha vazia no fim', async () => eq(await collect(lines(from(['a\n', '']))), ['a']));`,
          solution: c`async function* lines(source) {
  let rest = '';
  for await (const chunk of source) {
    rest += chunk;
    let nl;
    while ((nl = rest.indexOf('\n')) !== -1) {
      const line = rest.slice(0, nl);
      rest = rest.slice(nl + 1);
      yield line.endsWith('\r') ? line.slice(0, -1) : line;
    }
  }
  if (rest) yield rest.endsWith('\r') ? rest.slice(0, -1) : rest;
}`,
          explain: c`O ´rest´ guarda o pedaço incompleto entre um chunk e outro. Num stream de arquivo real, chame ´stream.setEncoding('utf8')´ antes, para que caracteres multibyte não sejam cortados ao meio. É o problema da lição anterior.` },
      ],
    },
    {
      id: 'm04-l3', title: 'Transform, async iterators e generators', minutes: 35,
      theory: c`
Todo Readable é um **async iterable**. Isso permite processar streams com ´for await´, sem eventos:

´´´js
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

const rl = createInterface({ input: createReadStream('vendas.csv'), crlfDelay: Infinity });
let total = 0;
for await (const linha of rl) total += Number(linha.split(',')[2]);
´´´

´pipeline´ também aceita **generators** como etapas. Cada etapa recebe o iterable anterior:

´´´js
await pipeline(
  createReadStream('entrada.ndjson', 'utf8'),
  async function* (source) {
    for await (const chunk of source) yield chunk.toUpperCase();
  },
  createWriteStream('saida.ndjson'),
);
´´´

Para uma classe reutilizável, estenda ´Transform´ e implemente ´transform(chunk, encoding, callback)´. Chame o ´callback´ quando terminar aquele chunk, opcionalmente com o dado transformado.
`,
      exercises: [
        { id: 'm04-l3-e1', type: 'lacuna', prompt: 'Um Transform que converte cada chunk para maiúsculas.',
          code: c`import { {{0}} } from 'node:stream';

class Maiusculas extends Transform {
  {{1}}(chunk, encoding, callback) {
    {{2}}(null, chunk.toString().toUpperCase());
  }
}`,
          answers: [['Transform'], ['_transform', 'transform'], ['callback']],
          explain: c`O método da subclasse se chama ´_transform´; o ´transform´ sem underline é a opção usada no construtor (´new Transform({ transform(chunk, enc, cb) {...} })´). As duas formas são aceitas aqui. O primeiro argumento do callback é um erro: passe um ´Error´ para abortar o pipeline.` },
        { id: 'm04-l3-e2', type: 'saida', prompt: 'Generators são preguiçosos. O que aparece?',
          code: c`function* numeros() {
  console.log('início');
  yield 1;
  console.log('meio');
  yield 2;
  console.log('fim');
}
const it = numeros();
console.log('criado');
console.log(it.next().value);
console.log(it.next().value);
console.log(it.next().done);`,
          answer: 'criado\ninício\n1\nmeio\n2\nfim\ntrue',
          explain: c`Chamar ´numeros()´ não executa nada: só cria o iterador. Cada ´next()´ roda até o próximo ´yield´. É isso que permite processar uma fonte infinita sem carregar tudo.` },
        { id: 'm04-l3-e3', type: 'quiz', q: 'Num `for await` sobre um stream, o corpo do loop demora 100 ms por chunk. O que acontece com a leitura do arquivo?',
          options: ['Continua no ritmo máximo e enche a memória', 'Pausa sozinha: o próximo chunk só é pedido quando o loop termina a iteração atual', 'Lança um erro de backpressure', 'Pula os chunks que chegarem durante o processamento'], answer: 1,
          explain: c`O async iterator puxa um chunk por vez (*pull*). O backpressure vem de graça. É um dos motivos para preferir ´for await´ a ´stream.on('data')´, que empurra dados sem esperar (*push*).` },
        { id: 'm04-l3-e4', type: 'desafio',
          prompt: c`Implemente dois utilitários de async iterator, muito usados em ETL e importação de dados:

- ´map(source, fn)´: async generator que produz ´await fn(item)´ para cada item, em ordem.
- ´batch(source, size)´: async generator que agrupa itens em arrays de ´size´. O último lote pode ser menor e não deve sair vazio.

Os testes combinam os dois, como numa importação: ler linhas, transformar e inserir em lotes de 500.`,
          starter: c`async function* map(source, fn) {
  // seu código aqui
}

async function* batch(source, size) {
  // seu código aqui
}`,
          tests: c`async function* range(n) { for (let i = 1; i <= n; i++) yield i; }
async function collect(it) { const out = []; for await (const x of it) out.push(x); return out; }
test('map em ordem', async () => eq(await collect(map(range(3), async (n) => { await sleep(4 - n); return n * 10; })), [10, 20, 30]));
test('batch exato', async () => eq(await collect(batch(range(4), 2)), [[1, 2], [3, 4]]));
test('batch com sobra', async () => eq(await collect(batch(range(5), 2)), [[1, 2], [3, 4], [5]]));
test('batch de fonte vazia', async () => eq(await collect(batch(range(0), 3)), []));
test('combinados', async () => eq(await collect(batch(map(range(5), (n) => n * n), 3)), [[1, 4, 9], [16, 25]]));
test('é preguiçoso', async () => {
  let pulled = 0;
  async function* src() { while (true) { pulled++; yield pulled; } }
  for await (const lote of batch(src(), 2)) { eq(lote, [1, 2]); break; }
  eq(pulled, 2);
});`,
          solution: c`async function* map(source, fn) {
  for await (const item of source) yield await fn(item);
}

async function* batch(source, size) {
  let current = [];
  for await (const item of source) {
    current.push(item);
    if (current.length === size) {
      yield current;
      current = [];
    }
  }
  if (current.length) yield current;
}`,
          explain: c`O ´break´ no último teste chama ´return()´ no generator, o que encerra a fonte. Num stream de arquivo real, isso fecha o descritor. Desde o Node 17, os Readables têm ´.map()´, ´.filter()´ e ´.take()´ nativos, com opção de concorrência.` },
        { id: 'm04-l3-e5', type: 'lacuna', prompt: 'Importe um NDJSON gigante para o banco em lotes, usando o que você acabou de escrever.',
          code: c`const linhas = createInterface({ input: createReadStream('clientes.ndjson'), crlfDelay: Infinity });
const registros = map(linhas, (l) => JSON.{{0}}(l));

for {{1}} (const lote of batch(registros, 500)) {
  await db.cliente.createMany({ data: {{2}} });
}`,
          answers: [['parse'], ['await'], ['lote']],
          explain: c`Memória constante para qualquer tamanho de arquivo, e o banco recebe lotes do tamanho que ele aguenta. Esse padrão aparece de novo no módulo de ORMs.` },
      ],
    },
  ],
  project: {
    id: 'm04-p', title: 'Relatório de vendas a partir de um CSV de 1 GB',
    brief: c`
Dois scripts:

1. ´gerar.js´: cria ´vendas.csv´ com N linhas (padrão 10 milhões, cerca de 1 GB) no formato ´data,loja,produto,quantidade,preco´. Escreva com stream, **respeitando backpressure**.
2. ´relatorio.js´: lê o CSV em stream e gera ´relatorio.json´ com faturamento por loja, por mês e os 10 produtos mais vendidos. Ao final, imprime tempo total e pico de memória.

´´´sh
node gerar.js --linhas=10000000
node relatorio.js vendas.csv
# 10.000.000 linhas em 18,4 s · pico de memória 62 MB
´´´

O objetivo é provar que a memória **não cresce** com o tamanho do arquivo.
`,
    starter: c`vendas/
  gerar.js
  relatorio.js
  src/
    csv.js            # parseLinha(linha) -> objeto, com validação
    agregador.js      # class Agregador { add(venda); resultado() }
    memoria.js        # mede o pico com process.memoryUsage().rss`,
    requirements: [
      '´gerar.js´ usa ´createWriteStream´ e espera ´drain´ quando ´write()´ devolve ´false´',
      '´relatorio.js´ lê com stream (´readline´ ou seu ´lines()´), nunca com ´readFile´',
      'Linha malformada não derruba o processo: é contada e as 5 primeiras são mostradas no fim',
      'Valores monetários somados em centavos (inteiros), para não acumular erro de ponto flutuante',
      'Pico de memória (RSS) medido e impresso; precisa ficar abaixo de 150 MB com 10 milhões de linhas',
      'Resultado gravado de forma atômica (arquivo temporário + ´rename´)',
    ],
    stretch: [
      'Aceite ´vendas.csv.gz´ colocando ´createGunzip()´ no pipeline quando a extensão for ´.gz´',
      'Mostre uma barra de progresso usando ´fs.stat´ para o tamanho e contando os bytes lidos',
      'Compare o tempo com uma versão ingênua usando ´readFile´ + ´split("\n")´ e anote o pico de memória das duas',
    ],
  },
});
})();
