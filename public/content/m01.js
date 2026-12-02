// Convenção dos arquivos de conteúdo: c`...` é String.raw; ´ vira crase e §{ vira ${ no texto final.
(() => {
const c = (s, ...v) => String.raw(s, ...v).replace(/´/g, '`').replace(/§\{/g, '${');

registerModule({
  id: 'm01', num: 1,
  title: 'Runtime e primeiros scripts',
  summary: 'Como o Node executa seu código, o objeto process, argumentos de linha de comando e o sistema de módulos.',
  goals: [
    'Explicar o que é V8, o que é libuv e o que o Node adiciona por cima do JavaScript',
    'Ler argumentos e variáveis de ambiente e encerrar o processo com o código de saída certo',
    'Escolher entre CommonJS e ESM e saber por que ´import.meta.dirname´ existe',
    'Construir uma CLI pequena e robusta sem nenhuma dependência',
  ],
  lessons: [
    {
      id: 'm01-l1', title: 'O que o Node realmente é', minutes: 20,
      theory: c`
No módulo 0 você usou ´process.argv´ e o REPL. Agora vamos olhar o que existe por trás do Node e aprender a ler argumentos do jeito que as CLIs profissionais fazem.

Node é o motor **V8** (o mesmo do Chrome) mais a biblioteca **libuv**, que dá acesso a arquivos, rede, timers e um pool de threads. Por cima disso vêm os módulos do core: ´node:fs´, ´node:http´, ´node:path´ e outros.

O que **não** existe no Node: ´window´, ´document´, ´localStorage´. O objeto global é ´globalThis´, e o objeto que representa o processo atual é ´process´.

´´´sh
node arquivo.js        # executa um script
node                   # abre o REPL
node -e "console.log(1 + 1)"
node --watch app.js    # reinicia quando o arquivo muda
´´´

> Os argumentos da linha de comando ficam em ´process.argv´. As duas primeiras posições são o caminho do executável ´node´ e o caminho do script. Os seus argumentos começam no índice 2.
`,
      exercises: [
        { id: 'm01-l1-x1', type: 'exemplo', nivel: 1,
          prompt: 'O que existe e o que não existe no Node. `typeof` mostra o tipo de cada coisa; `undefined` quer dizer que ela não existe.',
          code: c`console.log(typeof window);
console.log(typeof globalThis);
console.log(typeof setTimeout);
console.log(typeof structuredClone);`,
          output: 'undefined\nobject\nfunction\nfunction',
          explain: c`´window´ é só do navegador. ´globalThis´ é o objeto global nos dois ambientes. ´setTimeout´ e ´structuredClone´ existem nos dois.` },
        { id: 'm01-l1-e1', type: 'quiz', q: 'Qual peça do Node cuida do event loop, do acesso a arquivos e do pool de threads?',
          options: ['V8', 'libuv', 'npm', 'O próprio ECMAScript'], answer: 1,
          explain: c`O V8 executa o JavaScript. A **libuv** fornece o event loop, I/O assíncrono e o thread pool (usado por ´fs´, ´crypto´, ´dns.lookup´ e ´zlib´).` },
        { id: 'm01-l1-e2', type: 'quiz', q: 'Qual destas linhas quebra ao rodar com `node script.js`?',
          options: ['´console.log(globalThis.setTimeout === setTimeout)´', '´console.log(process.platform)´', '´console.log(window.location.href)´', '´console.log(typeof structuredClone)´'], answer: 2,
          explain: c`´window´ só existe no navegador. No Node, ´globalThis´ é o objeto global. ´structuredClone´, ´fetch´ e ´URL´ existem nos dois ambientes.` },
        { id: 'm01-l1-e3', type: 'lacuna', prompt: 'Rodando `node saudar.js Vitor Porto`, o script deve imprimir `Olá, Vitor de Porto`.',
          code: c`// saudar.js
const [nome, cidade] = process.{{0}}.slice({{1}});
console.log(´Olá, §{nome} de §{cidade}´);`,
          answers: [['argv'], ['2']],
          explain: c`´process.argv[0]´ é o executável do Node e ´process.argv[1]´ é o caminho do script. ´slice(2)´ deixa só os seus argumentos.` },
        { id: 'm01-l1-e4', type: 'saida', argv: ['--porta', '3000'], prompt: 'O comando foi `node args.js --porta 3000`. O que sai no terminal?',
          code: c`const args = process.argv.slice(2);
console.log(args.length);
console.log(typeof args[1]);
console.log(args[1] + 1);`,
          answer: '2\nstring\n30001',
          explain: c`Tudo em ´process.argv´ é **string**. ´'3000' + 1´ concatena. Converta com ´Number(args[1])´ antes de fazer contas.` },
        { id: 'm01-l1-e5', type: 'lacuna', prompt: 'Use o parser nativo do Node (sem bibliotecas) para ler `--porta 8080 --verbose`.',
          code: c`import { {{0}} } from 'node:util';

const { values } = parseArgs({
  args: process.argv.slice(2),
  options: {
    porta: { type: '{{1}}', short: 'p', default: '3000' },
    verbose: { type: '{{2}}', short: 'v' },
  },
});
console.log(Number(values.porta), values.verbose);`,
          answers: [['parseArgs'], ['string'], ['boolean']],
          explain: c`´util.parseArgs´ é estável desde o Node 20. Ele só conhece os tipos ´string´ e ´boolean´, então números ainda precisam de conversão.` },
        { id: 'm01-l1-e6', type: 'desafio',
          prompt: c`Implemente ´parseFlags(argv)´ **sem** usar ´parseArgs´. Receba um array já sem as duas primeiras posições e devolva ´{ flags, positional }´.

- ´--nome=Vitor´ vira ´flags.nome = 'Vitor'´
- ´--verbose´ sozinho vira ´flags.verbose = true´
- ´--no-cor´ vira ´flags.cor = false´
- O resto vai para ´positional´, na ordem
- Depois de ´--´, tudo é posicional`,
          starter: c`function parseFlags(argv) {
  const flags = {};
  const positional = [];
  // seu código aqui
  return { flags, positional };
}`,
          tests: c`test('flag com valor', () => eq(parseFlags(['--nome=Vitor']).flags, { nome: 'Vitor' }));
test('flag booleana', () => eq(parseFlags(['--verbose']).flags, { verbose: true }));
test('negação com --no-', () => eq(parseFlags(['--no-cor']).flags, { cor: false }));
test('posicionais em ordem', () => eq(parseFlags(['a', '--x', 'b']).positional, ['a', 'b']));
test('valor com sinal de igual dentro', () => eq(parseFlags(['--query=a=b']).flags, { query: 'a=b' }));
test('tudo depois de -- é posicional', () => eq(parseFlags(['--a', '--', '--b', 'c']), { flags: { a: true }, positional: ['--b', 'c'] }));`,
          solution: c`function parseFlags(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--') { positional.push(...argv.slice(i + 1)); break; }
    if (!arg.startsWith('--')) { positional.push(arg); continue; }
    const body = arg.slice(2);
    const eqAt = body.indexOf('=');
    if (eqAt !== -1) flags[body.slice(0, eqAt)] = body.slice(eqAt + 1);
    else if (body.startsWith('no-')) flags[body.slice(3)] = false;
    else flags[body] = true;
  }
  return { flags, positional };
}`,
          explain: c`Use ´indexOf('=')´ em vez de ´split('=')´: valores podem conter ´=´. O ´--´ é a convenção POSIX para "acabaram as opções", a mesma usada em ´npm run dev -- --port 4000´.` },
      ],
    },
    {
      id: 'm01-l2', title: 'process: ambiente, saída e encerramento', minutes: 25,
      theory: c`
´process.env´ guarda as variáveis de ambiente, **sempre como string** ou ´undefined´. Desde o Node 20.6 dá para carregar um ´.env´ sem bibliotecas:

´´´sh
node --env-file=.env app.js
´´´

O **código de saída** diz ao shell (e ao CI, ao Docker, ao systemd) se o programa deu certo: ´0´ é sucesso, qualquer outro valor é falha.

- ´process.exitCode = 1´ marca falha e deixa o Node terminar o que estava pendente.
- ´process.exit(1)´ mata o processo **na hora**, mesmo com escritas pendentes em ´stdout´.

Mensagens de erro vão para ´stderr´ (´console.error´), dados para ´stdout´ (´console.log´). Assim ´node app.js > saida.txt´ guarda só os dados.
`,
      exercises: [
        { id: 'm01-l2-x1', type: 'exemplo', nivel: 1, env: { PORT: '8080' },
          prompt: 'Variáveis de ambiente funcionam como os argumentos: chegam como texto. Aqui o programa foi iniciado com `PORT=8080`.',
          code: c`const porta = Number(process.env.PORT ?? 3000);
console.log('Porta:', porta, typeof porta);
console.log('Ambiente:', process.env.NODE_ENV ?? 'development');`,
          output: 'Porta: 8080 number\nAmbiente: development',
          explain: c`´process.env.PORT´ era o texto ´'8080'´; o ´Number()´ converteu. ´NODE_ENV´ não foi definida, então valeu o padrão do ´??´.` },
        { id: 'm01-l2-e1', type: 'lacuna', prompt: 'Leia a porta do ambiente, com 3000 como padrão, e garanta que é um número.',
          code: c`const port = {{0}}(process.env.PORT {{1}} 3000);
server.listen(port);`,
          answers: [['Number', 'parseInt'], ['??', '||']],
          hint: 'Variáveis de ambiente são strings. Qual operador usa o valor da direita quando a esquerda é undefined?',
          explain: c`´??´ só cai no padrão quando o valor é ´null´ ou ´undefined´. ´||´ também cairia com string vazia, que às vezes é o que você quer. ´Number('abc')´ dá ´NaN´, então em produção valide o resultado.` },
        { id: 'm01-l2-e2', type: 'quiz', q: 'Seu script de migração falhou e você quer que o pipeline de CI pare. Qual é a forma mais segura de sinalizar isso?',
          options: ['´console.error("falhou")´ e deixar terminar', '´process.exitCode = 1´ e deixar o evento terminar normalmente', '´throw "falhou"´ dentro de um ´setTimeout´', '´process.exit(0)´'], answer: 1,
          explain: c`´process.exitCode = 1´ marca a falha sem cortar escritas e conexões pendentes. ´process.exit()´ resolve, mas pode perder logs que ainda estavam no buffer de ´stdout´.` },
        { id: 'm01-l2-e3', type: 'saida', prompt: 'O que aparece no terminal?',
          code: c`process.stdout.write('a');
process.stdout.write('b\n');
console.log('c', 1, true);
console.log(´§{process.env.NAO_EXISTE}´);`,
          answer: 'ab\nc 1 true\nundefined',
          explain: c`´process.stdout.write´ não adiciona quebra de linha. ´console.log´ separa argumentos com espaço e termina com ´\n´. Uma variável inexistente vira a string ´undefined´ dentro do template literal.` },
        { id: 'm01-l2-e4', type: 'lacuna', prompt: 'Trate o Ctrl+C para fechar o servidor com calma antes de sair.',
          code: c`process.{{0}}('{{1}}', () => {
  console.error('Recebi Ctrl+C, encerrando...');
  server.close(() => {
    process.exitCode = {{2}};
  });
});`,
          answers: [['on', 'once'], ['SIGINT'], ['0']],
          explain: c`Ctrl+C envia ´SIGINT´. O Docker e o Kubernetes enviam ´SIGTERM´ ao parar um container. Em produção você trata os dois: isso é o *graceful shutdown* que vamos aprofundar no módulo 14.` },
        { id: 'm01-l2-e5', type: 'quiz', q: 'Você roda `node app.js > dados.txt`. Qual linha **não** vai para o arquivo?',
          options: ['´console.log("ok")´', '´process.stdout.write("ok")´', '´console.error("falha")´', '´console.info("info")´'], answer: 2,
          explain: c`´>´ redireciona só o ´stdout´ (descritor 1). ´console.error´ e ´console.warn´ escrevem no ´stderr´ (descritor 2). Para mandar os dois: ´node app.js > tudo.txt 2>&1´.` },
        { id: 'm01-l2-e6', type: 'desafio',
          prompt: c`Implemente ´loadConfig(env)´. Ela recebe um objeto como ´process.env´ e devolve a configuração já validada e tipada.

- ´PORT´: número inteiro entre 1 e 65535. Padrão ´3000´.
- ´NODE_ENV´: ´'development'´, ´'test'´ ou ´'production'´. Padrão ´'development'´.
- ´DATABASE_URL´: obrigatória, precisa começar com ´postgres://´ ou ´postgresql://´.
- ´DEBUG´: ´'true'´ ou ´'1'´ viram ´true´. Qualquer outra coisa (ou ausência) vira ´false´.

Se algo for inválido, lance um ´Error´ cuja mensagem cite **o nome de todas as variáveis** com problema.`,
          starter: c`function loadConfig(env) {
  const errors = [];
  // valide cada variável e acumule os nomes com problema em errors

  if (errors.length) throw new Error('Configuração inválida: ' + errors.join(', '));
  return { port, nodeEnv, databaseUrl, debug };
}`,
          tests: c`const base = { DATABASE_URL: 'postgres://localhost/app' };
test('padrões', () => eq(loadConfig(base), { port: 3000, nodeEnv: 'development', databaseUrl: 'postgres://localhost/app', debug: false }));
test('converte PORT', () => eq(loadConfig({ ...base, PORT: '8080' }).port, 8080));
test('DEBUG=1 vira true', () => eq(loadConfig({ ...base, DEBUG: '1' }).debug, true));
test('PORT inválida lança', () => throws(() => loadConfig({ ...base, PORT: 'abc' })));
test('PORT fora da faixa lança', () => throws(() => loadConfig({ ...base, PORT: '70000' })));
test('DATABASE_URL ausente lança', () => throws(() => loadConfig({})));
test('lista todos os erros', () => {
  try { loadConfig({ PORT: '0', NODE_ENV: 'prod' }); ok(false, 'deveria lançar'); }
  catch (e) { ok(/PORT/.test(e.message) && /NODE_ENV/.test(e.message) && /DATABASE_URL/.test(e.message), e.message); }
});`,
          solution: c`function loadConfig(env) {
  const errors = [];
  const port = env.PORT === undefined ? 3000 : Number(env.PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) errors.push('PORT');
  const nodeEnv = env.NODE_ENV ?? 'development';
  if (!['development', 'test', 'production'].includes(nodeEnv)) errors.push('NODE_ENV');
  const databaseUrl = env.DATABASE_URL;
  if (!databaseUrl || !/^postgres(ql)?:\/\//.test(databaseUrl)) errors.push('DATABASE_URL');
  const debug = env.DEBUG === 'true' || env.DEBUG === '1';
  if (errors.length) throw new Error('Configuração inválida: ' + errors.join(', '));
  return { port, nodeEnv, databaseUrl, debug };
}`,
          explain: c`Acumular os erros em vez de lançar no primeiro poupa ciclos de "corrige, roda, quebra de novo". É o mesmo padrão que você usaria com ´z.object(...).safeParse(process.env)´. Receber ´env´ por parâmetro (em vez de ler ´process.env´ direto) torna a função testável.` },
      ],
    },
    {
      id: 'm01-l3', title: 'Módulos: CommonJS e ESM', minutes: 30,
      theory: c`
O Node tem dois sistemas de módulos:

- **CommonJS**: ´require()´ e ´module.exports´. Síncrono, carregado em tempo de execução. Padrão em arquivos ´.cjs´ ou quando o ´package.json´ não diz nada.
- **ESM**: ´import´ e ´export´. Análise estática, ´await´ no topo do arquivo, padrão em ´.mjs´ ou com ´"type": "module"´ no ´package.json´.

Use o prefixo ´node:´ para módulos do core (´import fs from 'node:fs'´). Ele deixa claro que não é um pacote do npm.

Em ESM não existem ´__dirname´ nem ´__filename´. Use ´import.meta.dirname´ e ´import.meta.filename´ (Node 20.11+).

> Todo módulo é executado **uma vez só**. Os próximos ´require´ ou ´import´ recebem o mesmo objeto, guardado em cache. É por isso que um módulo exportando uma instância funciona como singleton.
`,
      exercises: [
        { id: 'm01-l3-x1', type: 'exemplo', nivel: 1,
          files: { 'saudacao.js': "export function saudar(nome) {\n  return 'Olá, ' + nome + '!';\n}\n" },
          prompt: 'Dois arquivos: `saudacao.js` exporta uma função e `main.js` importa e usa.',
          code: c`// arquivo saudacao.js:
// export function saudar(nome) {
//   return 'Olá, ' + nome + '!';
// }

// arquivo main.js:
import { saudar } from './saudacao.js';
console.log(saudar('Vitor'));`,
          output: 'Olá, Vitor!',
          explain: c`´export´ deixa a função disponível para outros arquivos; ´import { saudar } from './saudacao.js'´ busca pelo **caminho relativo**, começando com ´./´. Em ESM a extensão ´.js´ é obrigatória no caminho.` },
        { id: 'm01-l3-e1', type: 'lacuna', noParse: true, prompt: 'Exporte e importe com CommonJS.',
          code: c`// soma.js
function soma(a, b) { return a + b; }
{{0}}.exports = { soma };

// app.js
const { soma } = {{1}}('./soma.js');`,
          answers: [['module'], ['require']],
          explain: c`´exports.soma = soma´ também funciona, porque ´exports´ começa apontando para ´module.exports´. Mas ´exports = { soma }´ **quebra**: você só reatribuiu a variável local.` },
        { id: 'm01-l3-e2', type: 'lacuna', prompt: 'O mesmo em ESM, lendo um arquivo ao lado do módulo.',
          code: c`// config.js
import { readFile } from '{{0}}';
import { join } from 'node:path';

const raw = await readFile(join(import.meta.{{1}}, 'config.json'), 'utf8');
{{2}} const config = JSON.parse(raw);`,
          answers: [['node:fs/promises', 'fs/promises'], ['dirname'], ['export']],
          explain: c`O ´await´ no topo só funciona em ESM. Quem importar ´config.js´ espera a leitura terminar antes de continuar.` },
        { id: 'm01-l3-e3', type: 'quiz', q: 'O `package.json` tem `"type": "module"`. Como fazer um arquivo específico continuar em CommonJS?',
          options: ['Colocar ´"use strict"´ no topo', 'Usar a extensão ´.cjs´', 'Usar ´require´ que o Node detecta sozinho', 'Não é possível'], answer: 1,
          explain: c`A extensão manda: ´.cjs´ é sempre CommonJS, ´.mjs´ é sempre ESM. O campo ´type´ só decide o que um ´.js´ comum significa.` },
        { id: 'm01-l3-e4', type: 'saida', lang: 'cjs',
          files: { 'contador.js': "console.log('carregando contador');\nlet total = 0;\nmodule.exports = { inc: () => ++total };\n" },
          run: "const a = require('./contador.js');\nconst b = require('./contador.js');\na.inc();\nconsole.log(b.inc());\nconsole.log(a === b);\n", prompt: 'Dois arquivos, rodando `node main.js`. O que aparece?',
          code: c`// contador.js
console.log('carregando contador');
let total = 0;
module.exports = { inc: () => ++total };

// main.js
const a = require('./contador.js');
const b = require('./contador.js');
a.inc();
console.log(b.inc());
console.log(a === b);`,
          answer: 'carregando contador\n2\ntrue',
          explain: c`O segundo ´require´ vem do cache (´require.cache´): o arquivo não executa de novo, e ´a´ e ´b´ são o mesmo objeto, com o mesmo ´total´.` },
        { id: 'm01-l3-e5', type: 'quiz', q: 'Por que o `import` do ESM permite *tree-shaking* e o `require` não?',
          options: ['Porque o ESM é mais novo', 'Porque ´import´ é estático: os nomes importados são conhecidos antes de executar o código', 'Porque ´require´ é assíncrono', 'Porque o ESM não tem cache'], answer: 1,
          explain: c`´require(caminho)´ é uma chamada de função comum: pode estar dentro de um ´if´ e o caminho pode ser calculado. ´import { x } from 'y'´ fica no topo e é analisável sem rodar nada. Para importar condicionalmente em ESM existe ´await import(caminho)´.` },
        { id: 'm01-l3-e6', type: 'desafio',
          prompt: c`Para entender o cache de módulos, implemente um sistema de módulos de brinquedo.

- ´define(nome, fabrica)´ registra um módulo. A fábrica recebe ´(require, module)´, igual a um arquivo CommonJS.
- ´requireMod(nome)´ executa a fábrica **só na primeira vez** e devolve ´module.exports´.
- Módulo não registrado: lance ´Error´ com a mensagem ´Cannot find module 'nome'´.
- Dependência circular (A pede B, que pede A): devolva o ´exports´ **parcial** de A, como o Node faz, sem entrar em loop.`,
          starter: c`const registry = new Map();
const cache = new Map();

function define(name, factory) {
  registry.set(name, factory);
}

function requireMod(name) {
  // seu código aqui
}`,
          tests: c`test('executa a fábrica', () => { define('a', (r, m) => { m.exports = 42; }); eq(requireMod('a'), 42); });
test('executa uma vez só', () => {
  let runs = 0;
  define('b', (r, m) => { runs++; m.exports = { n: runs }; });
  requireMod('b'); requireMod('b');
  eq(runs, 1);
  ok(requireMod('b') === requireMod('b'), 'mesmo objeto');
});
test('dependências', () => {
  define('c', (r, m) => { m.exports = r('a') + 1; });
  eq(requireMod('c'), 43);
});
test('módulo inexistente', () => {
  try { requireMod('nada'); ok(false); } catch (e) { eq(e.message, "Cannot find module 'nada'"); }
});
test('ciclo devolve exports parcial', () => {
  define('x', (r, m) => { m.exports.antes = true; const y = r('y'); m.exports.y = y.ok; });
  define('y', (r, m) => { const x = r('x'); m.exports.ok = x.antes === true; });
  eq(requireMod('x'), { antes: true, y: true });
});`,
          solution: c`const registry = new Map();
const cache = new Map();

function define(name, factory) {
  registry.set(name, factory);
}

function requireMod(name) {
  if (cache.has(name)) return cache.get(name).exports;
  const factory = registry.get(name);
  if (!factory) throw new Error("Cannot find module '" + name + "'");
  const module = { exports: {} };
  cache.set(name, module); // entra no cache ANTES de executar: é isso que resolve o ciclo
  factory(requireMod, module);
  return module.exports;
}`,
          explain: c`O detalhe que importa: o módulo entra no cache **antes** da fábrica rodar. No Node real é igual, e por isso uma dependência circular recebe um objeto incompleto em vez de travar. Se você já viu ´undefined is not a function´ vindo de um import circular, a causa é essa.` },
      ],
    },
  ],
  project: {
    id: 'm01-p', title: 'CLI conversor de unidades',
    brief: c`
Construa ´conv´, uma CLI sem nenhuma dependência do npm, que converte unidades.

´´´sh
node conv.js 10 km mi          # 6.2137
node conv.js 100 c f           # 212
node conv.js 5 gb mb --precisao=0
node conv.js --help
node conv.js --listar
´´´

Suporte pelo menos três categorias: distância (km, m, mi), temperatura (c, f, k) e dados (b, kb, mb, gb). Converter entre categorias diferentes (km para c, por exemplo) é erro.
`,
    starter: c`conv/
  package.json        # "type": "module", "bin": { "conv": "./conv.js" }
  conv.js             # shebang, leitura de argv, saída
  src/
    units.js          # tabela de unidades e fatores
    convert.js        # função pura convert(valor, de, para)
    args.js           # parse e validação dos argumentos`,
    requirements: [
      'Sem dependências do npm. Usa ´util.parseArgs´ ou um parser próprio',
      'Lógica de conversão em função pura, separada da leitura de ´argv´ e do ´console´',
      'Resultado vai para ´stdout´; mensagens de erro vão para ´stderr´',
      'Código de saída ´0´ em sucesso, ´1´ em erro de uso (unidade desconhecida, categorias diferentes, valor não numérico)',
      '´--help´ mostra o uso; ´--listar´ mostra as unidades por categoria',
      '´--precisao=N´ controla as casas decimais (padrão 4, sem zeros à direita)',
      'Temperatura convertida corretamente (não é só multiplicar por um fator)',
    ],
    stretch: [
      'Adicione o shebang ´#!/usr/bin/env node´ e rode ´npm link´ para usar ´conv´ como comando global',
      'Aceite entrada por pipe: ´echo 10 | node conv.js km mi´ lendo de ´process.stdin´',
      'Escreva testes com ´node:test´ para a função ´convert´ (adiantando o módulo 6)',
    ],
  },
});
})();
