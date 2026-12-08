import type { Ref } from './schema.ts';

type Atalho = (busca?: string) => Ref;

export const node = (pagina: string, titulo: string): Atalho => (busca) => ({ t: `Node.js · ${titulo}`, u: `https://nodejs.org/api/${pagina}.html`, busca });
export const mdn = (caminho: string, titulo: string, lang = 'pt-BR'): Atalho => (busca) => ({ t: `MDN · ${titulo}`, u: `https://developer.mozilla.org/${lang}/docs/${caminho}`, busca });
export const js = (caminho: string, titulo: string, lang?: string): Atalho => mdn(`Web/JavaScript/Reference/${caminho}`, titulo, lang);
export const html = (caminho: string, titulo: string, lang?: string): Atalho => mdn(`Web/HTML/${caminho}`, titulo, lang);
export const css = (caminho: string, titulo: string, lang?: string): Atalho => mdn(`Web/CSS/${caminho}`, titulo, lang);
export const webdev = (caminho: string, titulo: string): Atalho => (busca) => ({ t: `web.dev · ${titulo}`, u: `https://web.dev/${caminho}`, busca });
export const learn = (caminho: string, titulo: string): Atalho => (busca) => ({ t: `Node.js Learn · ${titulo}`, u: `https://nodejs.org/en/learn/${caminho}`, busca });
export const express = (caminho: string, titulo: string): Atalho => (busca) => ({ t: `Express 5 · ${titulo}`, u: `https://expressjs.com/${caminho}`, busca });
/** O handbook do TypeScript: `tsdoc('2/narrowing.html', 'Narrowing')`. */
export const tsdoc = (caminho: string, titulo: string): Atalho => (busca) => ({ t: `TypeScript · ${titulo}`, u: `https://www.typescriptlang.org/docs/handbook/${caminho}`, busca });
/** A documentação do React: `reactdoc('learn/rendering-lists', 'Rendering Lists')`. */
export const reactdoc = (caminho: string, titulo: string): Atalho => (busca) => ({ t: `React · ${titulo}`, u: `https://react.dev/${caminho}`, busca });
/** A documentação do Tailwind CSS: `twdoc('padding', 'padding')`. */
export const twdoc = (caminho: string, titulo: string): Atalho => (busca) => ({ t: `Tailwind CSS · ${titulo}`, u: `https://tailwindcss.com/docs/${caminho}`, busca });

export const R = {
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
  zod: (busca?: string): Ref => ({ t: 'Zod · documentação', u: 'https://zod.dev', busca }),
  tsTipos: tsdoc('2/everyday-types.html', 'Everyday Types'), tsNarrowing: tsdoc('2/narrowing.html', 'Narrowing'),
  tsObjetos: tsdoc('2/objects.html', 'Object Types'), tsFuncoes: tsdoc('2/functions.html', 'More on Functions'),
  tsGenerics: tsdoc('2/generics.html', 'Generics'), tsUtilitarios: tsdoc('utility-types.html', 'Utility Types'),
};
