// Apoio ao aluno: nível, contexto ("o que se espera"), dicas em escada e referências oficiais.
// Fica separado dos exercícios para que o enunciado continue curto e o apoio possa ser revisado sozinho.
// Todos os links foram conferidos nas fontes oficiais (repositórios nodejs/node, mdn/translated-content e expressjs.com).
(() => {
const c = (s, ...v) => String.raw(s, ...v).replace(/´/g, '`').replace(/§\{/g, '${');

// ───── Referências ─────
const node = (pagina, titulo) => (busca) => ({ t: `Node.js · ${titulo}`, u: `https://nodejs.org/api/${pagina}.html`, busca });
const mdn = (caminho, titulo, lang = 'pt-BR') => (busca) => ({ t: `MDN · ${titulo}`, u: `https://developer.mozilla.org/${lang}/docs/${caminho}`, busca });
const js = (caminho, titulo, lang) => mdn(`Web/JavaScript/Reference/${caminho}`, titulo, lang);
const learn = (caminho, titulo) => (busca) => ({ t: `Node.js Learn · ${titulo}`, u: `https://nodejs.org/en/learn/${caminho}`, busca });
const express = (caminho, titulo) => (busca) => ({ t: `Express 5 · ${titulo}`, u: `https://expressjs.com/${caminho}`, busca });

const R = {
  process: node('process', 'process'), util: node('util', 'util'), modules: node('modules', 'Módulos CommonJS'), esm: node('esm', 'Módulos ESM'),
  packages: node('packages', 'Pacotes (package.json)'), cli: node('cli', 'Opções de linha de comando'), repl: node('repl', 'REPL'), console: node('console', 'console'),
  globals: node('globals', 'Objetos globais'), fs: node('fs', 'fs (arquivos)'), path: node('path', 'path'), events: node('events', 'events'), buffer: node('buffer', 'Buffer'),
  stream: node('stream', 'stream'), zlib: node('zlib', 'zlib'), readline: node('readline', 'readline'), http: node('http', 'http'), test: node('test', 'Test runner'),
  assert: node('assert', 'assert'), child: node('child_process', 'child_process'), timers: node('timers', 'Timers'), url: node('url', 'URL'), crypto: node('crypto', 'crypto'),
  errors: node('errors', 'Erros'), net: node('net', 'net'), docs: node('documentation', 'Sobre esta documentação'),
  loop: learn('asynchronous-work/event-loop-timers-and-nexttick', 'O event loop'), tick: learn('asynchronous-work/understanding-processnexttick', 'process.nextTick()'),
  runScripts: learn('command-line/run-nodejs-scripts-from-the-command-line', 'Rodar scripts no terminal'), learnRepl: learn('command-line/how-to-use-the-nodejs-repl', 'Usar o REPL'),
  learnOutput: learn('command-line/output-to-the-command-line-using-nodejs', 'Saída no terminal'), learnEnv: learn('command-line/how-to-read-environment-variables-from-nodejs', 'Variáveis de ambiente'),
  typeof: js('Operators/typeof', 'typeof'), slice: js('Global_Objects/Array/slice', 'Array.prototype.slice()'), splice: js('Global_Objects/Array/splice', 'Array.prototype.splice()'),
  number: js('Global_Objects/Number', 'Number'), toFixed: js('Global_Objects/Number/toFixed', 'Number.prototype.toFixed()'), replace: js('Global_Objects/String/replace', 'String.prototype.replace()'),
  reduce: js('Global_Objects/Array/reduce', 'Array.prototype.reduce()'), join: js('Global_Objects/Array/join', 'Array.prototype.join()'), template: js('Template_literals', 'Template literals'),
  nullish: js('Operators/Nullish_coalescing', 'Operador ??'), promise: js('Global_Objects/Promise', 'Promise'), all: js('Global_Objects/Promise/all', 'Promise.all()'),
  allSettled: js('Global_Objects/Promise/allSettled', 'Promise.allSettled()'), race: js('Global_Objects/Promise/race', 'Promise.race()'), any: js('Global_Objects/Promise/any', 'Promise.any()', 'en-US'),
  async: js('Statements/async_function', 'async function'), await: js('Operators/await', 'await'), import: js('Statements/import', 'import'), export: js('Statements/export', 'export'),
  jsonParse: js('Global_Objects/JSON/parse', 'JSON.parse()'), startsWith: js('Global_Objects/String/startsWith', 'String.prototype.startsWith()'), forOf: js('Statements/for...of', 'for...of'),
  forAwait: js('Statements/for-await...of', 'for await...of'), generator: js('Statements/function*', 'function*', 'en-US'), map: js('Global_Objects/Map', 'Map'),
  indexOf: js('Global_Objects/String/indexOf', 'String.prototype.indexOf()'), objectIs: js('Global_Objects/Object/is', 'Object.is()'), includes: js('Global_Objects/Array/includes', 'Array.prototype.includes()'),
  tryCatch: js('Statements/try...catch', 'try...catch'), error: js('Global_Objects/Error', 'Error'), arrow: js('Functions/Arrow_functions', 'Arrow functions'), split: js('Global_Objects/String/split', 'String.prototype.split()'),
  codePointAt: js('Global_Objects/String/codePointAt', 'String.prototype.codePointAt()'), class: js('Statements/class', 'class'), forEach: js('Global_Objects/Array/forEach', 'Array.prototype.forEach()'),
  fetch: mdn('Web/API/Window/fetch', 'fetch()'), abortTimeout: mdn('Web/API/AbortSignal/timeout_static', 'AbortSignal.timeout()', 'en-US'), textDecoder: mdn('Web/API/TextDecoder', 'TextDecoder', 'en-US'),
  exRouting: express('pt-br/5x/guide/routing', 'Roteamento'), exErrors: express('pt-br/5x/guide/error-handling', 'Tratamento de erros'), exWriting: express('pt-br/5x/guide/writing-middleware', 'Escrevendo middlewares'),
  exUsing: express('pt-br/5x/guide/using-middleware', 'Usando middlewares'), exMigrate: express('pt-br/guide/migrating-5', 'Migrando para o Express 5'), exApi: express('en/5x/api', 'Referência da API (inglês)'),
  zod: (busca) => ({ t: 'Zod · documentação', u: 'https://zod.dev', busca }),
};

// ───── Referências por lição (aparecem no fim da teoria) ─────
const LICOES = {
  'm00-l1': [R.runScripts(), R.learnRepl(), R.repl('Commands and special keys')],
  'm00-l2': [R.console('console.log'), R.learnOutput(), R.template()],
  'm00-l3': [R.process('process.version'), R.process('process.cwd()'), R.typeof()],
  'm00-l4': [R.process('process.argv'), R.slice(), R.number(), R.nullish()],
  'm00-l5': [R.docs('Stability index'), R.process('process.argv'), R.slice('Valor de retorno')],
  'm01-l1': [R.process('process.argv'), R.util('util.parseArgs'), R.globals(), R.cli('--watch')],
  'm01-l2': [R.process('process.env'), R.process('process.exitCode'), R.cli('--env-file'), R.process('Signal events'), R.learnEnv()],
  'm01-l3': [R.modules('module.exports'), R.esm('import.meta.dirname'), R.packages('Determining module system'), R.modules('Caching')],
  'm02-l1': [R.util('util.promisify'), R.errors('Common system errors'), R.tick()],
  'm02-l2': [R.promise(), R.all(), R.allSettled(), R.async(), R.abortTimeout()],
  'm02-l3': [R.loop(), R.tick(), R.process('process.nextTick'), R.timers('setImmediate')],
  'm03-l1': [R.path('path.join'), R.path('path.resolve'), R.esm('import.meta.dirname'), R.url('url.fileURLToPath')],
  'm03-l2': [R.fs('fsPromises.readFile'), R.fs('fsPromises.readdir'), R.fs('fsPromises.rename'), R.errors('Common system errors')],
  'm03-l3': [R.events('Class: EventEmitter'), R.events('events.once'), R.events("Error events")],
  'm04-l1': [R.buffer('Buffers and character encodings'), R.buffer('Buffer.byteLength'), R.crypto('crypto.randomBytes')],
  'm04-l2': [R.stream('stream.pipeline'), R.stream('Buffering'), R.zlib('zlib.createGzip')],
  'm04-l3': [R.stream('Class: stream.Transform'), R.readline('Example: Read file stream line-by-Line'), R.forAwait(), R.generator()],
  'm05-l1': [R.http('http.createServer'), R.http('response.writeHead'), R.url('Class: URLSearchParams')],
  'm05-l2': [R.http('Class: http.IncomingMessage'), R.forAwait(), R.jsonParse()],
  'm05-l3': [R.http('Class: http.ServerResponse'), R.exWriting()],
  'm06-l1': [R.test('Running tests from the command line'), R.assert('Strict assertion mode'), R.assert('assert.rejects')],
  'm06-l2': [R.test('Mocking'), R.test('Timers'), R.test('mock.fn')],
  'm06-l3': [R.test('Collecting code coverage'), R.test('Randomizing tests execution order'), R.fetch()],
  'm07-l1': [R.exRouting(), R.exUsing(), R.exMigrate()],
  'm07-l2': [R.exErrors(), R.exRouting('express.Router'), R.zod('safeParse')],
  'm07-l3': [R.exWriting(), R.exUsing('erro manipulado'), R.exApi('app.use')],
};

// ───── Apoio por exercício ─────
// nivel: 1 fácil · 2 médio · 3 desafiador
const EX = {
  // Módulo 0
  'm00-l1-x1': { refs: [R.console('console.log')] },
  'm00-l1-e1': { refs: [R.runScripts()] },
  'm00-l1-e2': { refs: [R.runScripts('node app.js')] },
  'm00-l1-e3': { dicas: ['Cada `console.log` imprime uma linha, de cima para baixo.'], refs: [R.console('console.log')] },
  'm00-l1-e4': { contexto: c`Ao rodar ´node boas-vindas.js´, o terminal mostra: ´Bem-vindo à trilha!´`, dicas: ['O método do `console` que imprime uma linha normal tem três letras.'], refs: [R.console('console.log'), R.runScripts()] },
  'm00-l1-e5': { refs: [R.learnRepl()] },
  'm00-l2-x1': { refs: [R.template()] },
  'm00-l2-e1': { dicas: ['Na última linha, `\'a\'` está entre aspas: é um texto, não a variável `a`.', 'Texto + número junta os dois, como se fossem palavras.'], refs: [R.template(), R.console('console.log')] },
  'm00-l2-e2': { contexto: c`Saída esperada: a linha ´Olá, Ana!´ e depois a mensagem ´Algo deu errado´, como erro.`, dicas: ['Dentro de `${ }` vai o nome da variável que guarda o texto.', 'O método de erro do console é o mesmo nome da palavra "erro" em inglês.'], refs: [R.template(), R.console('console.error')] },
  'm00-l2-e3': { refs: [R.console('console.error')] },
  'm00-l2-e4': {
    contexto: c`| Chamada | Deve devolver |
|---|---|
| ´formatarPreco(10)´ | ´'R$ 10,00'´ |
| ´formatarPreco(3.5)´ | ´'R$ 3,50'´ |
| ´formatarPreco(0)´ | ´'R$ 0,00'´ |

A função **devolve** o texto com ´return´; não precisa usar ´console.log´.`,
    dicas: ['Números têm um método que fixa a quantidade de casas decimais e devolve um texto.', '`(10).toFixed(2)` devolve `\'10.00\'`. Agora falta trocar o ponto pela vírgula.', 'Textos têm o método `replace(\'.\', \',\')`. Depois, junte com `\'R$ \'` usando template literal.'],
    refs: [R.toFixed('Retorno'), R.replace(), R.template()] },
  'm00-l3-x1': { refs: [R.process('process.platform')] },
  'm00-l3-e1': { refs: [R.process('process.version')] },
  'm00-l3-e2': { dicas: ['*cwd* = *current working directory*: diretório de trabalho atual.'], refs: [R.process('process.cwd()')] },
  'm00-l3-e3': { dicas: ['`typeof` devolve um texto com o nome do tipo: \'object\', \'string\', \'number\', \'function\'...', 'Sem parênteses, `process.cwd` é a função em si; não está sendo chamada.'], refs: [R.typeof(), R.startsWith()] },
  'm00-l3-e4': { contexto: c`Rodando no Windows, deve aparecer ´Você está no Windows´. Em outros sistemas, nada aparece.`, dicas: ['A propriedade que diz o sistema operacional está na tabela da teoria.', 'Na doc do Node, a entrada `process.platform` lista os valores possíveis. O do Windows não é `\'windows\'`.'], refs: [R.process('process.platform')] },
  'm00-l4-x1': { refs: [R.process('process.argv')] },
  'm00-l4-e1': { dicas: ['As duas primeiras posições são sempre do Node: o executável e o seu arquivo.'], refs: [R.process('process.argv')] },
  'm00-l4-e2': { refs: [R.slice('Valor de retorno')] },
  'm00-l4-e3': { dicas: ['Veja na doc o tipo de `process.argv`: cada item é string.', 'Texto + número junta; número + número soma.'], refs: [R.process('process.argv'), R.number()] },
  'm00-l4-e4': { contexto: c`| Comando | Saída |
|---|---|
| ´node ola.js Carla´ | ´Olá, Carla´ |
| ´node ola.js Bruno´ | ´Olá, Bruno´ |`, dicas: ['O nome do array é `process.` + uma palavra de quatro letras que você viu na lição.', 'O primeiro argumento seu não está no índice 0 nem no 1.'], refs: [R.process('process.argv')] },
  'm00-l4-e5': { contexto: c`| Comando | Saída |
|---|---|
| ´node soma.js 4 6´ | ´10´ |
| ´node soma.js 1.5 2´ | ´3.5´ |`, dicas: ['O método que corta o array a partir de uma posição é o mesmo da lição.', 'Sem converter `a`, o resultado seria `\'46\'`: qual função transforma texto em número?'], refs: [R.slice(), R.number()] },
  'm00-l4-e6': { dicas: ['Sem argumentos, quantas posições tem `process.argv`?', '`??` usa o valor da direita quando o da esquerda é `undefined`.'], refs: [R.nullish(), R.process('process.argv')] },
  'm00-l4-e7': {
    contexto: c`| Recebe | Devolve |
|---|---|
| ´['1', '2', '3']´ | ´6´ (número) |
| ´['2.5', '0.5']´ | ´3´ |
| ´[]´ | ´0´ |

Você **não** precisa usar ´process.argv´ aqui: o array já chega pronto, como se fosse o resultado de ´process.argv.slice(2)´.`,
    dicas: ['Comece com `let total = 0` e percorra o array.', 'Use `for (const texto of args)` e some `Number(texto)` ao total.', 'Não esqueça do `return total` no final.'],
    refs: [R.forOf(), R.number(), R.reduce()] },
  'm00-l4-e8': {
    contexto: c`| Recebe | Devolve |
|---|---|
| ´['/usr/bin/node', '/home/ola.js', 'Ana']´ | ´'Olá, Ana!'´ |
| ´['/usr/bin/node', '/home/ola.js']´ | ´'Olá, visitante!'´ |
| ´['/usr/bin/node', '/home/ola.js', 'Ana', 'Bia']´ | ´'Olá, Ana e Bia!'´ |`,
    dicas: ['Primeiro tire as duas posições do Node com `slice(2)`.', 'Se o array de nomes estiver vazio (`length === 0`), devolva a saudação para visitante.', 'Arrays têm um método que junta os itens num texto com um separador: `nomes.join(\' e \')`.'],
    refs: [R.slice(), R.join()] },
  'm00-l5-e1': { refs: [R.process('process.argv')] },
  'm00-l5-e2': { refs: [R.join('Valor de retorno')] },
  'm00-l5-e3': { refs: [R.process('process.cwd()')] },
  'm00-l5-e4': { refs: [R.docs('Stability index')] },
  'm00-l5-e5': { dicas: ['Abra as duas páginas e leia a seção que fala do retorno em cada uma ("Valor de retorno" no slice, "Retorno" no splice).'], refs: [R.slice('Valor de retorno'), R.splice('Retorno')] },

  // Módulo 1
  'm01-l1-x1': { refs: [R.globals(), R.typeof()] },
  'm01-l1-e1': { nivel: 1, refs: [R.loop('libuv')] },
  'm01-l1-e2': { nivel: 1, refs: [R.globals('globalThis')] },
  'm01-l1-e3': { nivel: 1, contexto: c`| Comando | Saída |
|---|---|
| ´node saudar.js Vitor Porto´ | ´Olá, Vitor de Porto´ |
| ´node saudar.js Ana Recife´ | ´Olá, Ana de Recife´ |`, dicas: ['É a mesma ideia do módulo 0: o array de argumentos do processo.', 'Os seus argumentos começam em qual índice?'], refs: [R.process('process.argv'), R.slice()] },
  'm01-l1-e4': { nivel: 1, dicas: ['Na doc, `process.argv` tem `Type: <string[]>`: todos os itens são strings, inclusive `3000`.', 'O que acontece quando você soma `1` a um texto?'], refs: [R.process('process.argv'), R.typeof()] },
  'm01-l1-e5': { nivel: 2, contexto: c`Rodando ´node app.js --porta 8080 --verbose´, deve aparecer ´8080 true´. Rodando só ´node app.js´, deve aparecer ´3000 undefined´.`, dicas: ['A função de parse de argumentos fica no módulo `node:util`.', 'Na doc de `util.parseArgs`, procure a opção `type`: ela só aceita dois valores.', 'Uma opção que recebe valor (`--porta 8080`) é de um tipo; uma que é só ligada (`--verbose`) é do outro.'], refs: [R.util('util.parseArgs')] },
  'm01-l1-e6': { nivel: 3,
    contexto: c`| Recebe | Devolve |
|---|---|
| ´['--nome=Vitor']´ | ´{ flags: { nome: 'Vitor' }, positional: [] }´ |
| ´['--verbose']´ | ´{ flags: { verbose: true }, positional: [] }´ |
| ´['--no-cor']´ | ´{ flags: { cor: false }, positional: [] }´ |
| ´['a', '--x', 'b']´ | ´{ flags: { x: true }, positional: ['a', 'b'] }´ |
| ´['--a', '--', '--b']´ | ´{ flags: { a: true }, positional: ['--b'] }´ |

**Passo a passo sugerido:** percorra o array com um ´for´ com índice; para cada item, decida se é ´--´, se é um texto comum ou se começa com ´--´.`,
    dicas: ['Use `for (let i = 0; i < argv.length; i++)`: o índice vai ser útil para o caso do `--`.', 'Para saber se é flag: `arg.startsWith(\'--\')`. Tire os dois traços com `arg.slice(2)`.', 'Para `--nome=Vitor`, ache a posição do `=` com `indexOf(\'=\')` e corte o texto em duas partes com `slice`. Não use `split(\'=\')`: o valor pode ter outro `=`.'],
    refs: [R.startsWith(), R.indexOf(), R.slice()] },
  'm01-l2-x1': { refs: [R.process('process.env')] },
  'm01-l2-e1': { nivel: 1, contexto: c`Com ´PORT=8080´, o servidor escuta na porta ´8080´ (número). Sem a variável, escuta na ´3000´.`, dicas: ['Na doc, `process.env` diz que os valores são sempre strings. Precisa converter.', 'Para usar um valor padrão quando a variável não existe, use o operador que você viu no módulo 0.'], refs: [R.process('process.env'), R.nullish(), R.number()] },
  'm01-l2-e2': { nivel: 2, refs: [R.process('process.exitCode'), R.process('process.exit([code])')] },
  'm01-l2-e3': { nivel: 2, dicas: ['`process.stdout.write` não pula linha sozinho.', 'Uma variável de ambiente que não existe vale `undefined`; dentro de um template literal ela vira o texto `undefined`.'], refs: [R.process('process.stdout'), R.console('console.log')] },
  'm01-l2-e4': { nivel: 2, contexto: c`Ao apertar Ctrl+C, deve aparecer ´Recebi Ctrl+C, encerrando...´ e o processo termina com código ´0´, depois de fechar o servidor.`, dicas: ['`process` é um EventEmitter: você registra um ouvinte com `on`.', 'O nome do sinal enviado pelo Ctrl+C começa com SIG. Procure em "Signal events" na doc.'], refs: [R.process('Signal events'), R.process('process.exitCode')] },
  'm01-l2-e5': { nivel: 2, refs: [R.console('console.error'), R.process('process.stderr')] },
  'm01-l2-e6': { nivel: 3,
    contexto: c`| Recebe | Devolve ou lança |
|---|---|
| ´{ DATABASE_URL: 'postgres://localhost/app' }´ | ´{ port: 3000, nodeEnv: 'development', databaseUrl: 'postgres://localhost/app', debug: false }´ |
| ´{ ..., PORT: '8080', DEBUG: '1' }´ | ´port: 8080´, ´debug: true´ |
| ´{ PORT: '0', NODE_ENV: 'prod' }´ | lança ´Error´ com mensagem citando ´PORT´, ´NODE_ENV´ e ´DATABASE_URL´ |

A ideia é **não parar no primeiro erro**: valide tudo, junte os nomes no array ´errors´ e lance uma vez só no final.`,
    dicas: ['Para cada variável: calcule o valor (com padrão) e, se estiver inválido, faça `errors.push(\'NOME\')`.', 'Para a porta: `Number.isInteger(port) && port >= 1 && port <= 65535`.', 'Para a URL do banco, `startsWith(\'postgres://\') || startsWith(\'postgresql://\')` resolve (ou uma regex `/^postgres(ql)?:\\/\\//`).'],
    refs: [R.process('process.env'), R.includes(), R.error()] },
  'm01-l2-n1': { nivel: 3,
    contexto: c`´await runNode(['-e', 'console.log("oi")'])´ deve resolver para ´{ code: 0, stdout: 'oi\n', stderr: '' }´. Se o filho não terminar no tempo, a Promise rejeita com ´err.name === 'TimeoutError'´.`,
    dicas: ['`spawn(process.execPath, args)` inicia um novo Node. `process.execPath` é o caminho do Node atual.', 'Ouça `child.stdout.on(\'data\', ...)` e `child.stderr.on(\'data\', ...)`, juntando os pedaços em strings.', 'Resolva no evento `close` (não no `exit`), e use `setTimeout` + `child.kill()` para o timeout. Feche o stdin com `child.stdin.end(input)`.'],
    refs: [R.child('child_process.spawn'), R.child("Event: 'close'"), R.process('process.execPath')] },
  'm01-l3-x1': { refs: [R.esm('import'), R.export()] },
  'm01-l3-e1': { nivel: 1, contexto: c`´app.js´ consegue usar ´soma(2, 3)´, que vem do arquivo ´soma.js´.`, dicas: ['Em CommonJS, quem exporta é o objeto `module.exports`.', 'Para importar em CommonJS, use a função que você chama com o caminho do arquivo.'], refs: [R.modules('module.exports'), R.modules('require(id)')] },
  'm01-l3-e2': { nivel: 2, contexto: c`O arquivo ´config.js´ lê ´config.json´ da **mesma pasta** em que está, e outros arquivos podem fazer ´import { config } from './config.js'´.`, dicas: ['A versão com Promises do módulo de arquivos é `node:fs/promises`.', 'Em ESM, a pasta do arquivo atual está em `import.meta.` + uma propriedade.'], refs: [R.esm('import.meta.dirname'), R.fs('fsPromises.readFile'), R.esm('Top-level await')] },
  'm01-l3-e3': { nivel: 1, refs: [R.packages('Determining module system')] },
  'm01-l3-e4': { nivel: 2, dicas: ['Na doc de módulos CommonJS, procure "Caching": o que acontece no segundo `require` do mesmo arquivo?'], refs: [R.modules('Caching')] },
  'm01-l3-e5': { nivel: 2, refs: [R.import('import()')] },
  'm01-l3-e6': { nivel: 3,
    contexto: c`´´´js
define('a', (require, module) => { module.exports = 42; });
requireMod('a'); // 42 (e a fábrica só roda na primeira vez)
requireMod('nada'); // lança Error("Cannot find module 'nada'")
´´´`,
    dicas: ['Se `cache.has(name)`, devolva `cache.get(name).exports` direto.', 'Crie `const module = { exports: {} }` e guarde no cache **antes** de chamar a fábrica.', 'Chame `factory(requireMod, module)` e devolva `module.exports`. Guardar antes de executar é o que faz o ciclo funcionar.'],
    refs: [R.modules('Cycles'), R.modules('Caching'), R.map()] },

  // Módulo 2
  'm02-l1-x1': { refs: [R.timers('setTimeout')] },
  'm02-l1-e1': { nivel: 1, contexto: c`Se o arquivo existir, aparece o valor de ´porta´. Se não, aparece ´Não consegui ler: ENOENT´.`, dicas: ['No padrão error-first, o primeiro parâmetro do callback é o erro.', 'Erros do sistema têm uma propriedade curta com o código, como `ENOENT`.'], refs: [R.errors('error.code'), R.fs('fs.readFile'), R.jsonParse()] },
  'm02-l1-e2': { nivel: 1, dicas: ['`forEach` roda na hora. `setTimeout` só agenda.'], refs: [R.forEach(), R.timers('setTimeout')] },
  'm02-l1-e3': { nivel: 2, refs: [R.tick()] },
  'm02-l1-e4': { nivel: 3,
    contexto: c`´´´js
const somaLenta = (a, b, cb) => setTimeout(() => cb(null, a + b), 5);
const somaAsync = promisify(somaLenta);
await somaAsync(2, 3); // 5
´´´
Se o callback receber um erro, a Promise rejeita com esse erro.`,
    dicas: ['Devolva `new Promise((resolve, reject) => { ... })`.', 'Dentro, chame `fn(...args, (err, value) => err ? reject(err) : resolve(value))`.', 'Para preservar o `this`, use `fn.call(this, ...)` e escreva a função de retorno com `function`, não arrow. Envolva a chamada em `try/catch` para erros síncronos.'],
    refs: [R.util('util.promisify'), R.promise(), R.arrow('this')] },
  'm02-l2-x1': { refs: [R.await(), R.all()] },
  'm02-l2-e1': { nivel: 1, refs: [R.allSettled()] },
  'm02-l2-e2': { nivel: 1, contexto: c`´carregarPainel(7)´ devolve ´{ user, pedidos }´, com as duas buscas acontecendo **ao mesmo tempo**. Se uma falhar, o erro é logado e repassado.`, dicas: ['O combinador que espera **todas** as Promises e devolve um array com os resultados.', 'O bloco que captura erros depois do `try`.'], refs: [R.all(), R.tryCatch()] },
  'm02-l2-e3': { nivel: 2, dicas: ['Tudo antes do primeiro `await` de uma função async roda na hora.', 'O `.then` de B foi agendado antes da continuação depois do `await null`.'], refs: [R.await(), R.loop()] },
  'm02-l2-e4': { nivel: 2, dicas: ['`race` fica com a primeira que terminar; `any` com a primeira que **resolver**; `all` falha na primeira que rejeitar.'], refs: [R.race(), R.any(), R.all()] },
  'm02-l2-e5': { nivel: 2,
    contexto: c`´´´js
await withTimeout(esperar(5, 'ok'), 50);   // 'ok'
await withTimeout(esperar(80, 'x'), 10);   // rejeita: err.name === 'TimeoutError'
´´´`,
    dicas: ['Crie uma segunda Promise que rejeita depois de `ms` com `setTimeout`.', 'Coloque as duas numa corrida com `Promise.race([promise, timeout])`.', 'Guarde o id do timer e chame `clearTimeout` no `.finally(...)`.'],
    refs: [R.race(), R.timers('clearTimeout'), R.error('name')] },
  'm02-l2-e6': { nivel: 3,
    contexto: c`Com ´retries: 3´ e ´delay: 20´, uma função que sempre falha é chamada **4 vezes** (1 + 3 novas tentativas), esperando 20, 40 e 80 ms entre elas. No fim, a Promise rejeita com o erro da última tentativa.`,
    dicas: ['Use um laço `for (let tentativa = 0; ; tentativa++)` com `try { return await fn(); } catch (err) { ... }`.', 'No `catch`, se `tentativa >= retries` ou `err.retryable === false`, relance o erro.', 'Senão, espere com `await new Promise(r => setTimeout(r, espera))` e multiplique `espera` pelo `factor`.'],
    refs: [R.await(), R.tryCatch()] },
  'm02-l2-n1': { nivel: 3,
    contexto: c`´await fetchJson('http://127.0.0.1:PORTA/ok')´ devolve ´{ ok: true }´. Uma rota que responde 404 lança na hora um erro com ´err.status === 404´. Uma rota que demora mais que ´timeout´ falha com ´TimeoutError´.`,
    dicas: ['`fetch(url, { signal: AbortSignal.timeout(timeout) })` cancela sozinho depois do tempo.', '`res.ok` é `true` para 2xx. Para os outros, crie um `Error` e coloque `err.status = res.status`.', 'O 4xx precisa escapar do `catch` que serve para retentar: marque o erro (por exemplo `err.final = true`) e relance quando ele estiver marcado.'],
    refs: [R.fetch(), R.abortTimeout()] },
  'm02-l3-x1': { refs: [R.loop(), R.process('process.nextTick')] },
  'm02-l3-e1': { nivel: 2, dicas: ['Ordem: síncrono, fila inteira do `nextTick`, fila de microtasks.', 'Um `nextTick` agendado **dentro** de uma microtask só roda quando a fila de microtasks esvaziar.'], refs: [R.process('process.nextTick'), R.tick()] },
  'm02-l3-e2': { nivel: 3, dicas: ['O callback do `readFile` roda na fase poll. Qual fase vem logo depois?'], refs: [R.loop('setImmediate() vs setTimeout()')] },
  'm02-l3-e3': { nivel: 1, refs: [R.loop()] },
  'm02-l3-e4': { nivel: 2, refs: [R.tick(), R.loop('process.nextTick()')] },
  'm02-l3-e5': { nivel: 2, contexto: c`Um array de 1 milhão de itens é processado em lotes de 1000. Entre um lote e outro, o servidor consegue atender outras requisições.`, dicas: ['O método de array que pega um pedaço, de `i` até `i + tamanho`.', 'Qual função agenda para a fase *check*, depois do I/O?'], refs: [R.slice(), R.timers('setImmediate')] },
  'm02-l3-e6': { nivel: 3,
    contexto: c`´´´js
const limit = pLimit(2);
const r = await Promise.all([3, 1, 2].map((n) => limit(() => esperar(n * 5, n))));
// r = [3, 1, 2], mas nunca mais de 2 rodando ao mesmo tempo
´´´`,
    dicas: ['`limit(fn)` devolve uma Promise: guarde `{ fn, resolve, reject }` numa fila e tente começar o próximo.', 'Crie uma função `next()`: se `active < concurrency` e a fila não está vazia, tire um item e execute.', 'Execute com `Promise.resolve().then(fn).then(resolve, reject).finally(() => { active--; next(); })`.'],
    refs: [R.promise(), R.class()] },

  // Módulo 3
  'm03-l1-e1': { nivel: 1, dicas: ['`..` sobe uma pasta. Em `resolve`, um caminho absoluto no meio descarta o que vem antes.'], refs: [R.path('path.join'), R.path('path.resolve'), R.path('path.extname')] },
  'm03-l1-e2': { nivel: 1, refs: [R.process('process.cwd()')] },
  'm03-l1-e3': { nivel: 1, contexto: c`O caminho final é sempre ´<pasta deste arquivo>/templates/email.html´, de qualquer pasta que você rode o comando.`, dicas: ['O método de `path` que junta pedaços.', 'Em ESM: `import.meta.dirname`.', 'Sem encoding, `readFile` devolve Buffer. Qual encoding devolve texto?'], refs: [R.path('path.join'), R.esm('import.meta.dirname'), R.fs('fsPromises.readFile')] },
  'm03-l1-e4': { nivel: 2, contexto: c`Em ´/home/vitor/app/config.js´, ´import.meta.url´ vale ´'file:///home/vitor/app/config.js'´; no fim, ´__dirname´ deve valer ´'/home/vitor/app'´.`, dicas: ['A função que converte `file:///...` em caminho fica em `node:url`.', 'Depois, `path.dirname` tira o nome do arquivo e deixa a pasta.'], refs: [R.url('url.fileURLToPath'), R.esm('import.meta.url'), R.path('path.dirname')] },
  'm03-l1-e5': { nivel: 3,
    contexto: c`| Chamada | Devolve |
|---|---|
| ´joinPosix('src', 'rotas', '..', 'app.js')´ | ´'src/app.js'´ |
| ´joinPosix('/', '..', 'etc')´ | ´'/etc'´ |
| ´joinPosix('a', '..', '..', 'b')´ | ´'../b'´ |
| ´joinPosix('a', '..')´ | ´'.'´ |`,
    dicas: ['Junte tudo com `/` e depois quebre em segmentos com `split(\'/\')`.', 'Use uma pilha: para cada segmento, ignore `\'\'` e `.`; com `..`, faça `pop()` se puder, ou guarde `..` se o caminho for relativo.', 'No fim: prefixo `/` se era absoluto, `\'.\'` se ficou vazio, e preserve a barra final.'],
    refs: [R.path('path.posix'), R.split()] },
  'm03-l2-e1': { nivel: 1, contexto: c`Arquivo existe: devolve o conteúdo parseado. Arquivo não existe: devolve ´{ tema: 'escuro' }´. Arquivo sem permissão ou JSON quebrado: o erro sobe.`, dicas: ['Erros de sistema têm `err.code`.', 'O código para "arquivo não existe" está na tabela da teoria.'], refs: [R.errors('Common system errors')] },
  'm03-l2-e2': { nivel: 1, contexto: c`Numa pasta com ´README.md´, ´notas.md´, ´foto.png´ e a subpasta ´docs/´, o resultado é ´['<dir>/README.md', '<dir>/notas.md']´.`, dicas: ['Na doc de `fsPromises.readdir`, procure a opção que devolve objetos `Dirent`.', 'O objeto `Dirent` tem um método que diz se é arquivo.'], refs: [R.fs('fsPromises.readdir'), R.fs('Class: fs.Dirent')] },
  'm03-l2-e3': { nivel: 2, refs: [R.fs('fsPromises.rename')] },
  'm03-l2-e4': { nivel: 3,
    contexto: c`´´´js
const store = createJsonStore(fsFalso, 'db.json');
await store.read();                          // {} se o arquivo não existe
await store.update((d) => ({ ...d, n: 1 })); // grava e devolve { n: 1 }
´´´
20 chamadas de ´update´ ao mesmo tempo, cada uma somando 1, precisam terminar com ´n: 20´.`,
    dicas: ['`read`: `try { return JSON.parse(await fs.readFile(file, \'utf8\')) } catch (err) { ... }` tratando `ENOENT`.', '`write`: grave em `file + \'.tmp\'` e depois `await fs.rename(tmp, file)`.', 'Para a fila: guarde uma Promise `chain` e encadeie cada `update` com `chain = chain.then(...)`. Use `.catch(() => {})` para um erro não travar a fila.'],
    refs: [R.fs('fsPromises.rename'), R.promise('then')] },
  'm03-l2-n1': { nivel: 3,
    contexto: c`Para a árvore ´a.txt´, ´src/index.js´, ´src/lib/util.js´, ´.git/config´ e ´node_modules/x/i.js´, o generator produz ´a.txt´, ´src/index.js´ e ´src/lib/util.js´ (em qualquer ordem).`,
    dicas: ['`await readdir(dir, { withFileTypes: true })` devolve `Dirent`s com `isDirectory()` e `isFile()`.', 'Para subpastas, delegue com `yield* walk(caminhoDaSubpasta, prefixo)`.', 'Monte o caminho relativo com `prefix ? prefix + \'/\' + nome : nome`.'],
    refs: [R.fs('fsPromises.readdir'), R.generator('yield*')] },
  'm03-l2-n2': { nivel: 3,
    contexto: c`´await writeJsonAtomic('a/b/estado.json', { n: 1 })´ cria as pastas e grava exatamente:
´´´text
{
  "n": 1
}
´´´
(com quebra de linha no final). Nenhum arquivo ´.tmp´ pode sobrar, nem quando ´JSON.stringify´ falhar.`,
    dicas: ['`mkdir(path.dirname(file), { recursive: true })` cria as pastas.', 'Nome do temporário: `path.join(dir, \'.\' + path.basename(file) + \'.\' + randomUUID() + \'.tmp\')`.', 'Faça o `JSON.stringify` dentro do `try` e, no `catch`, `await rm(tmp, { force: true })` antes de relançar.'],
    refs: [R.fs('fsPromises.mkdir'), R.fs('fsPromises.rename'), R.crypto('crypto.randomUUID')] },
  'm03-l3-e1': { nivel: 1, dicas: ['`emit` chama os ouvintes na hora, na ordem em que foram registrados.'], refs: [R.events('emitter.emit'), R.events('emitter.once')] },
  'm03-l3-e2': { nivel: 1, refs: [R.events('Error events')] },
  'm03-l3-e3': { nivel: 1, contexto: c`O programa espera o servidor subir e mostra ´ouvindo na porta 51234´ (o número muda a cada execução).`, dicas: ['A função de `node:events` que transforma um evento em Promise.', 'O evento que o servidor emite quando começa a escutar.'], refs: [R.events('events.once'), R.net("Event: 'listening'")] },
  'm03-l3-e4': { nivel: 2, contexto: c`Quando chega a mensagem com o ´id´ esperado, a Promise resolve e o ouvinte é removido: ´socket.listenerCount('message')´ volta a ser o que era antes.`, dicas: ['O método inverso de `on`.', 'Precisa passar a mesma função que foi registrada.'], refs: [R.events('emitter.off')] },
  'm03-l3-e5': { nivel: 3,
    contexto: c`´´´js
const e = new MiniEmitter();
e.on('a', (x) => console.log(x)).once('a', () => console.log('uma vez'));
e.emit('a', 1); // 1, uma vez  -> devolve true
e.emit('a', 2); // 2           -> devolve true
e.emit('b');    // nada        -> devolve false
´´´`,
    dicas: ['Guarde em `this.events` um `Map` de nome do evento para array de `{ fn, once }`.', 'No `emit`, percorra uma **cópia** do array (`[...list]`) e remova o ouvinte `once` antes de chamá-lo.', 'Sem ouvintes: se o evento for `\'error\'`, lance `args[0]`; senão devolva `false`.'],
    refs: [R.events('Class: EventEmitter'), R.map(), R.splice()] },

  // Módulo 4
  'm04-l1-e1': { nivel: 1, dicas: ['`length` de string conta caracteres; `Buffer.byteLength` conta bytes. Em UTF-8, `ã` ocupa 2 bytes.'], refs: [R.buffer('Buffer.byteLength'), R.buffer('Buffers and character encodings')] },
  'm04-l1-e2': { nivel: 2, refs: [R.buffer('Buffer.byteLength')] },
  'm04-l1-e3': { nivel: 1, contexto: c`Se o cliente mandar ´{"nome":"João"}´ em dois pedaços, ´body´ termina como o texto ´'{"nome":"João"}'´, com o ´ã´ inteiro.`, dicas: ['Para adicionar ao array: `push`.', 'O método estático de `Buffer` que junta vários buffers num só.'], refs: [R.buffer('Buffer.concat'), R.buffer('buf.toString')] },
  'm04-l1-e4': { nivel: 1, contexto: c`O resultado é um texto como ´'kD3s9vX...'´, com 43 caracteres, sem ´+´, ´/´ ou ´=´.`, dicas: ['Para tokens, 32 bytes é o tamanho mais comum.', 'Procure na doc de Buffer o encoding que é "base64 seguro para URL".'], refs: [R.crypto('crypto.randomBytes'), R.buffer('Buffers and character encodings')] },
  'm04-l1-e5': { nivel: 3,
    contexto: c`| Chamada | Devolve |
|---|---|
| ´utf8ByteLength('node')´ | ´4´ |
| ´utf8ByteLength('ação')´ | ´6´ |
| ´utf8ByteLength('€')´ | ´3´ |
| ´utf8ByteLength('🚀')´ | ´4´ |`,
    dicas: ['`for (const ch of str)` percorre por caractere completo, inclusive emojis.', '`ch.codePointAt(0)` devolve o número do caractere.', 'Compare com os limites da tabela (`0x7f`, `0x7ff`, `0xffff`) e some 1, 2, 3 ou 4.'],
    refs: [R.codePointAt(), R.forOf()] },
  'm04-l2-e1': { nivel: 1, contexto: c`´backup.sql´ (de qualquer tamanho) vira ´backup.sql.gz´ usando pouca memória. Se der erro no meio, a mensagem aparece e nenhum arquivo fica aberto.`, dicas: ['A versão com Promise de `pipeline` fica em `node:stream/promises`.', 'Para ler arquivo em stream: `fs.create...Stream`. Para comprimir: `zlib.create...`.'], refs: [R.stream('stream.pipeline'), R.fs('fs.createReadStream'), R.zlib('zlib.createGzip')] },
  'm04-l2-e2': { nivel: 2, refs: [R.stream('writable.write'), R.stream("Event: 'drain'")] },
  'm04-l2-e3': { nivel: 2, contexto: c`Mesmo com 10 milhões de linhas, a memória fica estável: quando o buffer enche, o código espera antes de continuar escrevendo.`, dicas: ['A mesma função `once` de `node:events` da lição de eventos.', 'O evento que avisa que o buffer esvaziou.', 'O método que avisa que não vem mais nada.'], refs: [R.stream("Event: 'drain'"), R.stream('writable.end'), R.events('events.once')] },
  'm04-l2-e4': { nivel: 1, refs: [R.stream('stream.pipeline')] },
  'm04-l2-e5': { nivel: 3,
    contexto: c`| Chunks recebidos | Linhas produzidas |
|---|---|
| ´['ol', 'á mu', 'ndo\nfim']´ | ´'olá mundo'´, ´'fim'´ |
| ´['x\r\ny\r', '\n']´ | ´'x'´, ´'y'´ |
| ´['um\ndois']´ | ´'um'´, ´'dois'´ |`,
    dicas: ['Guarde numa variável `rest` o pedaço que ainda não terminou em `\\n`.', 'Para cada chunk: `rest += chunk` e, enquanto houver `\\n` em `rest`, corte a linha, faça `yield` e guarde o resto.', 'No fim, se `rest` não estiver vazio, faça `yield rest`. Lembre de tirar o `\\r` final.'],
    refs: [R.forAwait(), R.generator(), R.indexOf()] },
  'm04-l2-n1': { nivel: 3,
    contexto: c`´await gzipFile('log.txt', 'log.txt.gz')´ devolve algo como ´{ bytesIn: 3900000, bytesOut: 61000 }´, e o ´.gz´ descomprimido é idêntico ao original.`,
    dicas: ['`pipeline` aceita um async generator no meio: `async function* (source) { for await (const chunk of source) { ...; yield chunk; } }`.', 'Some `chunk.length` em `bytesIn` dentro desse generator.', 'Guarde o `createWriteStream(dest)` numa variável e use `out.bytesWritten` depois do pipeline.'],
    refs: [R.stream('stream.pipeline'), R.fs('writeStream.bytesWritten'), R.zlib('zlib.createGzip')] },
  'm04-l3-e1': { nivel: 2, contexto: c`´pipeline(entrada, new Maiusculas(), saida)´ grava o mesmo texto, tudo em maiúsculas.`, dicas: ['A classe base para transformar dados fica em `node:stream`.', 'Na doc, a seção "Implementing a transform stream" mostra o nome do método.'], refs: [R.stream('Implementing a transform stream')] },
  'm04-l3-e2': { nivel: 1, dicas: ['Chamar `numeros()` não executa nada: só cria o iterador.'], refs: [R.generator()] },
  'm04-l3-e3': { nivel: 2, refs: [R.stream('readable[Symbol.asyncIterator]')] },
  'm04-l3-e4': { nivel: 2,
    contexto: c`´´´js
// range(5) produz 1, 2, 3, 4, 5
batch(map(range(5), (n) => n * n), 3); // produz [1, 4, 9] e depois [16, 25]
´´´`,
    dicas: ['`map`: `for await (const item of source) yield await fn(item);`.', '`batch`: acumule num array; quando chegar a `size`, faça `yield` e comece um novo.', 'Depois do laço, se sobrou alguma coisa, faça `yield` do lote final.'],
    refs: [R.forAwait(), R.generator()] },
  'm04-l3-e5': { nivel: 1, contexto: c`Um arquivo com 1.200 linhas gera 3 chamadas a ´createMany´: duas com 500 registros e uma com 200.`, dicas: ['Cada linha do NDJSON é um JSON: qual função transforma texto em objeto?', 'Para percorrer um async iterable: `for ___ (const ...)`.'], refs: [R.jsonParse(), R.forAwait()] },
  'm04-l3-n1': { nivel: 3,
    contexto: c`Para um CSV com cabeçalho ´data,loja,valor´ e 120 mil linhas, ´sumColumn(arquivo, 'valor')´ devolve ´{ total, rows: 120000, invalid: 2 }´, com ´total´ exato até o centavo.`,
    dicas: ['`createInterface({ input: createReadStream(file), crlfDelay: Infinity })` e depois `for await (const line of rl)`.', 'Na primeira linha não vazia, descubra o índice da coluna com `header.indexOf(column)`.', 'Some `Math.round(valor * 100)` (centavos) e divida por 100 só no fim. Feche o `rl` num `finally`.'],
    refs: [R.readline('readline.createInterface'), R.forAwait()] },

  // Módulo 5
  'm05-l1-e1': { nivel: 1, contexto: c`´sendJson(res, 200, { ok: true })´ responde com status 200, cabeçalho ´content-type: application/json´, ´content-length´ correto e o corpo ´{"ok":true}´.`, dicas: ['O método que envia status e cabeçalhos de uma vez.', '`content-length` é em bytes, como no módulo 4.', 'O método que termina a resposta enviando o corpo.'], refs: [R.http('response.writeHead'), R.http('response.end'), R.buffer('Buffer.byteLength')] },
  'm05-l1-e2': { nivel: 1, contexto: c`Para ´/produtos?pagina=2&ordem=preco´: ´pagina´ é ´2´ (número), ´ordem´ é ´'preco'´ e o caminho é ´'/produtos'´.`, dicas: ['A classe global que entende URLs.', 'A propriedade de URL com os parâmetros da query.', 'A propriedade com o caminho, sem a query.'], refs: [R.url('Class: URL'), R.url('Class: URLSearchParams')] },
  'm05-l1-e3': { nivel: 1, refs: [{ t: 'MDN · Códigos de status HTTP', u: 'https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Status' }] },
  'm05-l1-e4': { nivel: 2, refs: [R.process("Event: 'uncaughtException'")] },
  'm05-l1-e5': { nivel: 2,
    contexto: c`| Padrão e caminho | Devolve |
|---|---|
| ´'/users/:id'´, ´'/users/42'´ | ´{ id: '42' }´ |
| ´'/users/:id'´, ´'/users/1/extra'´ | ´null´ |
| ´'/busca/:termo'´, ´'/busca/p%C3%A3o'´ | ´{ termo: 'pão' }´ |
| ´'/arquivos/*'´, ´'/arquivos/a/b.txt'´ | ´{ '*': 'a/b.txt' }´ |`,
    dicas: ['Quebre os dois em segmentos com `split(\'/\').filter(Boolean)` (isso já ignora a barra final).', 'Compare posição a posição: se o segmento do padrão começa com `:`, guarde o valor com `decodeURIComponent`; senão, os dois têm que ser iguais.', 'Para o `*` no último segmento, junte o resto do caminho com `join(\'/\')`.'],
    refs: [R.split(), { t: 'MDN · decodeURIComponent()', u: 'https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent' }] },
  'm05-l1-n1': { nivel: 2,
    contexto: c`| Requisição | Resposta |
|---|---|
| ´GET /saude´ | 200 ´{"ok":true}´ |
| ´GET /eco?msg=olá´ | 200 ´{"msg":"olá"}´ |
| ´GET /eco´ | 400 ´{"erro":"msg obrigatório"}´ |
| ´GET /qualquer´ | 404 ´{"erro":"Rota não encontrada"}´ |`,
    dicas: ['Dentro do handler, crie `new URL(req.url, \'http://localhost\')` para ter `pathname` e `searchParams`.', 'Escreva uma função `sendJson(res, status, data)` como a do exercício #1 e use em todas as respostas.', '`searchParams.get(\'msg\')` devolve `null` quando o parâmetro não existe.'],
    refs: [R.http('http.createServer'), R.url('Class: URLSearchParams')] },
  'm05-l2-e1': { nivel: 1, contexto: c`´throw new HttpError(404, 'Tarefa não encontrada')´ cria um erro com ´err.status === 404´, ´err.message´ preenchida e ´err instanceof Error === true´.`, dicas: ['Para herdar de `Error`: `class HttpError ___ Error`.', 'No construtor da subclasse, primeiro chame o construtor do pai.'], refs: [R.class('extends'), R.error()] },
  'm05-l2-e2': { nivel: 2, refs: [{ t: 'MDN · 415 Unsupported Media Type', u: 'https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Status/415' }] },
  'm05-l2-e3': { nivel: 1, contexto: c`Um ´HttpError(404, ...)´ vira resposta 404 com a mensagem. Qualquer outro erro vira 500 com ´{"erro":"Erro interno"}´ e é logado no servidor.`, dicas: ['O operador que testa se um objeto é de uma classe.', 'Erro desconhecido = erro interno do servidor: qual status?'], refs: [{ t: 'MDN · instanceof', u: 'https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/instanceof' }, R.error('message')] },
  'm05-l2-e4': { nivel: 3,
    contexto: c`| Corpo enviado | Resultado |
|---|---|
| ´{"a":1}´ em dois chunks | ´{ a: 1 }´ |
| (vazio) | ´undefined´ |
| ´{oops´ | lança erro com ´status = 400´ |
| maior que ´limit´ | lança erro com ´status = 413´, sem ler o resto |`,
    dicas: ['Some `chunk.byteLength` e lance o 413 de dentro do `for await` assim que passar do limite.', 'Para juntar os `Uint8Array`: crie `new Uint8Array(size)` e use `all.set(parte, offset)`.', 'Decodifique com `new TextDecoder(\'utf-8\').decode(all)` e envolva o `JSON.parse` num `try/catch` que lança o 400.'],
    refs: [R.forAwait(), R.textDecoder(), R.jsonParse()] },
  'm05-l2-n1': { nivel: 3,
    contexto: c`| Requisição | Resposta |
|---|---|
| ´POST /eco´ JSON ´{"nome":"João"}´ | 201 ´{"recebido":{"nome":"João"},"bytes":17}´ |
| ´POST /eco´ com ´{oops´ | 400 |
| ´POST /eco´ sem ´content-type´ JSON | 415 |
| ´POST /eco´ com mais de 1024 bytes | 413 |
| qualquer outra rota | 404 |`,
    dicas: ['Escreva uma função `readJson(req, limit)` que lança erros com `status`, e trate tudo num único `try/catch` no handler.', 'Leia o corpo com `for await (const chunk of req)`, somando `chunk.length`.', 'No 413, mande o cabeçalho `connection: close` para o servidor não ler o resto do corpo.'],
    refs: [R.http('Class: http.IncomingMessage'), R.http('response.setHeader')] },
  'm05-l3-e1': { nivel: 2, dicas: ['Cada middleware só termina depois que o `next()` (o resto da cadeia) termina.'], refs: [R.exWriting()] },
  'm05-l3-e2': { nivel: 1, refs: [R.exWriting()] },
  'm05-l3-e3': { nivel: 3,
    contexto: c`´´´js
await compose([
  async (ctx, next) => { log.push(1); await next(); log.push(4); },
  async (ctx, next) => { log.push(2); await next(); log.push(3); },
])({});
// log = [1, 2, 3, 4]
´´´`,
    dicas: ['Escreva uma função interna `dispatch(i)` que chama `middlewares[i](ctx, () => dispatch(i + 1))`.', 'Envolva o resultado em `Promise.resolve(...)` e capture erros síncronos com `try/catch` devolvendo `Promise.reject(err)`.', 'Para detectar `next()` duplo, guarde o último índice despachado: se `i <= lastIndex`, rejeite.'],
    refs: [R.promise('resolve'), R.exWriting()] },
  'm05-l3-e4': { nivel: 3,
    contexto: c`´´´js
const r = createRouter();
r.get('/tarefas/:id', (ctx) => { ctx.body = { id: ctx.params.id }; });
await r.handle({ method: 'GET', path: '/tarefas/5', headers: {}, status: 200 }); // ctx.body = { id: '5' }
// PUT no mesmo caminho: ctx.status = 405 e ctx.headers.allow = 'GET'
´´´`,
    dicas: ['`get`, `post`, `put` e `delete` só fazem `routes.push({ method, pattern, handler })`.', 'No `handle`, para cada rota cujo padrão bate, se o método for diferente guarde-o numa lista `allowed`; se for igual, preencha `ctx.params` e chame o handler.', 'Se nada bateu: 405 com `allowed.join(\', \')` quando a lista não estiver vazia, senão 404.'],
    refs: [R.exRouting(), R.join()] },

  // Módulo 6
  'm06-l1-e1': { nivel: 1, contexto: c`Rodando ´node --test´, aparece um teste chamado "remove acentos e espaços" passando.`, dicas: ['A função que registra um teste tem o mesmo nome do módulo.', 'O modo estrito do assert se importa com `node:assert/...`.'], refs: [R.test('test()'), R.assert('Strict assertion mode')] },
  'm06-l1-e2': { nivel: 2, dicas: ['No modo estrito, `1` e `\'1\'` são diferentes.', 'Em `deepEqual`, a ordem das chaves de objeto não importa, mas a ordem dos itens de array importa.'], refs: [R.assert('assert.deepStrictEqual'), R.assert('assert.strictEqual')] },
  'm06-l1-e3': { nivel: 1, contexto: c`O teste passa quando ´service.cadastrar´ **rejeita** com um erro de nome ´ConflictError´ e mensagem contendo "já cadastrado".`, dicas: ['Para funções assíncronas, o assert é diferente de `throws`.', 'O segundo argumento pode validar propriedades do erro, como `name` e a mensagem.'], refs: [R.assert('assert.rejects')] },
  'm06-l1-e4': { nivel: 1, refs: [R.test('beforeEach')] },
  'm06-l1-e5': { nivel: 3,
    contexto: c`| Chamada | Devolve |
|---|---|
| ´deepStrictEqual({ a: 1, b: [1] }, { b: [1], a: 1 })´ | ´true´ |
| ´deepStrictEqual([1, 2], [2, 1])´ | ´false´ |
| ´deepStrictEqual(NaN, NaN)´ | ´true´ |
| ´deepStrictEqual(['a'], { 0: 'a' })´ | ´false´ |`,
    dicas: ['Comece com `if (Object.is(a, b)) return true;` e trate os não-objetos.', 'Compare protótipos com `Object.getPrototypeOf` e trate `Date` com `getTime()`.', 'Compare as chaves com `Object.keys` e chame a função recursivamente. Para ciclos, guarde pares já vistos num `Map`.'],
    refs: [R.objectIs(), R.assert('assert.deepStrictEqual'), R.map()] },
  'm06-l2-e1': { nivel: 1, contexto: c`O teste confirma que ´mailer.send´ foi chamado **uma vez** e que o primeiro argumento tem ´to: 'vitor@exemplo.com'´.`, dicas: ['A função de `mock` que cria uma função espiã.', 'Em `fn.mock`, há um método que conta as chamadas e um array `calls`, em que cada item tem `arguments`.'], refs: [R.test('mock.fn'), R.test('ctx.callCount')] },
  'm06-l2-e2': { nivel: 2, contexto: c`O teste roda em milissegundos: avança o relógio falso em 499 ms (nenhuma chamada) e depois em mais 1 ms (uma chamada).`, dicas: ['Os relógios falsos ficam em `t.mock.___`.', 'O método que avança o tempo falso.'], refs: [R.test('Timers'), R.test('timers.tick')] },
  'm06-l2-e3': { nivel: 1, refs: [R.test('Mocking')] },
  'm06-l2-e4': { nivel: 2,
    contexto: c`´´´js
const s = fn((a, b) => a + b);
s(1, 2);            // 3
s.calls;            // [{ args: [1, 2], result: 3, error: undefined }]
s.callCount();      // 1
´´´`,
    dicas: ['Dentro da função espiã, crie `const call = { args, result: undefined, error: undefined }` e faça `spy.calls.push(call)`.', 'Execute a implementação num `try`; guarde o retorno em `call.result` ou o erro em `call.error` (e relance).', 'Para `mockImplementationOnce`, use uma fila: `const atual = fila.length ? fila.shift() : impl`.'],
    refs: [R.test('mock.fn'), R.arrow()] },
  'm06-l2-e5': { nivel: 2,
    contexto: c`Com ´ttlMs: 100´ e o relógio em ´1000´: ´create('u1')´ devolve ´{ id: 'sess_1', userId: 'u1', expiresAt: 1100 }´. Com o relógio em ´1100´, ´get('sess_1')´ devolve ´null´ e remove a sessão.`,
    dicas: ['`create` só monta o objeto com `randomId()` e `clock() + ttlMs`, grava com `store.set` e devolve.', '`get`: se não existe, `null`; se `expiresAt <= clock()`, chame `store.delete` e devolva `null`.', '`touch` reaproveita o `get` e grava a sessão com um novo `expiresAt`.'],
    refs: [R.map()] },
  'm06-l3-e1': { nivel: 1, contexto: c`Antes de todos os testes, o servidor sobe numa porta livre e ´base´ fica como ´'http://127.0.0.1:51234'´.`, dicas: ['O hook que roda uma vez antes de todos os testes.', 'A porta que pede ao sistema "qualquer porta livre".', '`server.address()` devolve um objeto com a porta.'], refs: [R.test('before'), R.http('server.listen'), R.events('events.once')] },
  'm06-l3-e2': { nivel: 1, refs: [R.test('Randomizing tests execution order')] },
  'm06-l3-e3': { nivel: 1, refs: [R.test('Collecting code coverage')] },
  'm06-l3-e4': { nivel: 1, contexto: c`O laço gera 4 testes, um para cada linha da tabela, e cada um confere o status 422 e o campo inválido em ´details´.`, dicas: ['Para percorrer os itens de um array: `for (const ... ___ lista)`.', 'Status de dados inválidos pela regra de negócio.', 'O método da resposta do `fetch` que lê o corpo como JSON.'], refs: [R.forOf(), R.fetch('Response.json')] },

  // Módulo 7
  'm07-l1-e1': { nivel: 1, contexto: c`´POST /tarefas´ com ´{"titulo":"Estudar"}´ responde 201, cabeçalho ´location: /tarefas/1´ e a tarefa criada em JSON.`, dicas: ['O método do app que registra um middleware global.', 'O corpo já parseado fica em `req.___`.', 'O método de `res` que define o status e devolve o próprio `res`.'], refs: [R.exApi('express.json'), R.exApi('res.status'), R.exApi('res.location')] },
  'm07-l1-e2': { nivel: 1, dicas: ['`app.use(\'/api\', ...)` só roda para caminhos que começam com `/api`.', 'Quem responde sem chamar `next()` encerra a cadeia.'], refs: [R.exUsing()] },
  'm07-l1-e3': { nivel: 1, refs: [R.exErrors('Promise'), R.exMigrate('promessas rejeitadas')] },
  'm07-l1-e4': { nivel: 2, contexto: c`´GET /arquivos/fotos/2026/praia.jpg´ envia o arquivo; ´GET /livros´ lista; ´GET /livros/42´ busca um.`, dicas: ['No Express 5 o curinga precisa de nome e é escrito com um símbolo antes do nome.', 'Parâmetro opcional usa chaves envolvendo a barra e o parâmetro.'], refs: [R.exMigrate('Caminho de rota correspondente'), R.exRouting()] },
  'm07-l1-e5': { nivel: 1, refs: [R.exUsing()] },
  'm07-l2-e1': { nivel: 1, contexto: c`Qualquer erro de uma rota chega aqui: 4xx responde com a mensagem do erro, 5xx responde ´{"erro":"Erro interno"}´.`, dicas: ['O primeiro parâmetro de um middleware de erro.', 'A propriedade de `res` que diz se a resposta já começou a ser enviada.'], refs: [R.exErrors(), R.exApi('res.headersSent')] },
  'm07-l2-e2': { nivel: 2, refs: [R.exErrors('quatro argumentos')] },
  'm07-l2-e3': { nivel: 1, contexto: c`As rotas do arquivo respondem em ´/tarefas´, ´/tarefas/:id´ etc.`, dicas: ['A função do Express que cria um roteador separado.', 'O caminho onde o roteador de tarefas é montado.'], refs: [R.exRouting('express.Router')] },
  'm07-l2-e4': { nivel: 3,
    contexto: c`Com ´validate({ body: exigeTitulo, params: exigeId })´ e uma requisição sem título e com ´id: 'x'´, a resposta é 422 com ´details´ contendo issues marcadas com ´in: 'body'´ e ´in: 'params'´, e o ´next´ **não** é chamado.`,
    dicas: ['Percorra `[\'body\', \'query\', \'params\']`; para cada parte com schema, chame `schema.safeParse(req[parte])`.', 'Junte os issues com `{ ...issue, in: parte }` e guarde os dados válidos num objeto.', 'Se houver issues: `return res.status(422).json(...)`. O `return` evita chamar `next()` depois de responder.'],
    refs: [R.zod('safeParse'), R.exWriting()] },
  'm07-l2-n1': { nivel: 3,
    contexto: c`| Requisição | Resposta |
|---|---|
| ´POST /tarefas´ ´{"titulo":"  Estudar  "}´ | 201 ´{"id":1,"titulo":"Estudar"}´ + ´location: /tarefas/1´ |
| ´POST /tarefas´ ´{"titulo":"   "}´ | 422 com ´details´ |
| ´GET /tarefas/1´ | 200 com a tarefa |
| ´GET /tarefas/999´ | 404 (lançado dentro de handler async) |
| ´GET /xyz´ | 404 em JSON |`,
    dicas: ['Guarde as tarefas num `Map` e um contador `nextId` dentro de `createApp`.', 'Com Zod: `z.object({ titulo: z.string().trim().min(1).max(120) })` e `safeParse(req.body ?? {})`.', 'Registre o 404 genérico e o middleware de erro (4 parâmetros) **depois** das rotas.'],
    refs: [R.zod('safeParse'), R.exErrors(), R.exMigrate('req.body')] },
  'm07-l3-e1': { nivel: 1, refs: [R.exApi('app.use'), R.exApi('req.originalUrl')] },
  'm07-l3-e2': { nivel: 2, dicas: ['Com um erro pendente, o Express pula os middlewares comuns e só roda os de 4 parâmetros.'], refs: [R.exErrors()] },
  'm07-l3-e3': { nivel: 3,
    contexto: c`´´´js
const app = createApp();
app.use((req, res, next) => next(new Error('x')));
app.use((err, req, res, next) => send(res, 400, err.message));
await app.handle({ method: 'GET', url: '/' }, res); // res.statusCode === 400
´´´`,
    dicas: ['Guarde as layers num array `stack`, cada uma com `method`, `path`, `fn` e `exact` (`get`/`post` são exatos, `use` é por prefixo).', 'No `handle`, crie uma função `next(err)` com um índice que avança; pule as layers cujo caminho ou método não batem.', 'Uma layer de erro tem `fn.length === 4` e só roda quando há `err`; as outras só rodam sem `err`. Trate `throw` e Promise rejeitada como `next(err)`.'],
    refs: [R.exWriting(), R.exErrors()] },
};

// ───── Aplica ─────
const all = window.__TRILHA_MODULES;
const missing = [];
for (const m of all) {
  for (const l of m.lessons || []) {
    if (LICOES[l.id]) l.refs = LICOES[l.id];
    for (const ex of l.exercises) {
      const a = EX[ex.id];
      if (!a) { missing.push(ex.id); continue; }
      Object.assign(ex, a, { nivel: ex.nivel || a.nivel });
    }
  }
}
if (missing.length) console.warn('Exercícios sem apoio:', missing.join(', '));
window.__TRILHA_APOIO = { EX, LICOES, missing };
})();
