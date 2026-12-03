// Conferido em 2026-12-03: a documentação do Node 24 (Modules: TypeScript, process, util.parseArgs e util.inspect,
// fs/promises, os.tmpdir, path.dirname, Errors, ESM: extensões obrigatórias, Packages: subpath imports), a
// referência do tsconfig (target, module, strict, noEmit, allowImportingTsExtensions, verbatimModuleSyntax,
// erasableSyntaxOnly, types, paths), o handbook do TypeScript (Narrowing, Enums) e as notas das
// versões 4.9 (satisfies), 5.0 (verbatimModuleSyntax) e 5.8 (erasableSyntaxOnly); o tsx pelo Context7
// (/privatenumber/tsx: transforma o código, lê o tsconfig e o paths, não confere tipos).
// Conferido no Node 24.22:
// - node arquivo.ts roda sem flag e sem aviso; um erro de tipo roda mesmo assim; as linhas e colunas do .ts ficam;
// - as mensagens de enum, namespace com código, parameter property e import equals (ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX),
//   o decorator (Invalid or unexpected token), o namespace só de tipos rodando, a flag --experimental-transform-types
//   (roda o enum, com ExperimentalWarning);
// - import sem extensão e com .js para um .ts (ERR_MODULE_NOT_FOUND, sem sugestão), tipo num import comum (does not
//   provide an export named), inclusive PathLike de node:fs e InspectOptions de node:util; paths do tsconfig (Cannot
//   find package '@lib/…', também com a flag) e subpath imports com # e .ts (rodam);
// - o que o import type não carrega (a saída da lição 1), as saídas de Number, parseInt, ?? e || com o ambiente, os
//   erros de readFile (ENOENT, EISDIR) e de JSON.parse (SyntaxError), JSON.parse(Buffer), o return sem await que
//   escapa do catch, o mkdir sem await (o writeFile falhou com ENOENT em 49 de 50 tentativas), o parseArgs (tipos
//   dos values e o Unknown option) e o npm run x -- args, que acrescenta os argumentos no fim do script.
// Conferido no tsc 7.0.2 do projeto, com as opções do runner: TS2835 e TS1294 (o código inicial do desafio da lição 1),
// TS1484 só depois do caminho certo, TS1361, TS5097, TS5096, TS2591 e TS2584 sem types (o padrão é [] no TS 6 e 7),
// strict ligado por padrão, o enum e o import { Config } aceitos sem erasableSyntaxOnly e sem verbatimModuleSyntax, o
// import sem extensão aceito sem module nodenext, TS5112, TS2550 com target es2022, TS2322 do process.env, o never do
// process.exit, TS18046 no catch, TS2345 do Buffer e da Promise no JSON.parse, TS2561, TS2551, TS2322 e TS2741 do
// satisfies e o formato do tsc --pretty.
// O projeto foi conferido numa pasta de rascunho com o tsconfig da lição 2: os requisitos compilam no tsc e rodam no
// Node.
import { c, defineModule } from '../../helpers.ts';
import { js, node, tsdoc } from '../../refs.ts';
import type { Ref } from '../../schema.ts';

// Uma opção da referência do tsconfig (a página tem uma âncora por opção).
const tsconfig = (opcao: string) => (): Ref => ({ t: `TypeScript · tsconfig: ${opcao}`, u: `https://www.typescriptlang.org/tsconfig/#${opcao}` });

const R = {
  ts: node('typescript', 'TypeScript'),
  process: node('process', 'process'),
  util: node('util', 'util'),
  fs: node('fs', 'fs (arquivos)'),
  erros: node('errors', 'Erros'),
  esm: node('esm', 'Módulos ESM'),
  pacotes: node('packages', 'Pacotes (package.json)'),
  path: node('path', 'path'),
  module: tsconfig('module'),
  verbatim: tsconfig('verbatimModuleSyntax'),
  apagavel: tsconfig('erasableSyntaxOnly'),
  extensoes: tsconfig('allowImportingTsExtensions'),
  types: tsconfig('types'),
  paths: tsconfig('paths'),
  narrowing: tsdoc('2/narrowing.html', 'Narrowing'),
  enums: tsdoc('enums.html', 'Enums'),
  ts49: tsdoc('release-notes/typescript-4-9.html', 'TypeScript 4.9 (satisfies)'),
  ts58: tsdoc('release-notes/typescript-5-8.html', 'TypeScript 5.8 (erasableSyntaxOnly)'),
  jsonParse: js('Global_Objects/JSON/parse', 'JSON.parse()'),
  jsonStringify: js('Global_Objects/JSON/stringify', 'JSON.stringify()'),
  isInteger: js('Global_Objects/Number/isInteger', 'Number.isInteger()'),
  nullish: js('Operators/Nullish_coalescing', 'Operador ??'),
};

// Código mostrado de um exemplo ou de uma saída com vários arquivos: cada um com o nome no topo, na ordem dada.
const arquivos = (...lista: [string, string][]): string => lista.map(([nome, codigo]) => `// ── ${nome} ──\n${codigo.trimEnd()}`).join('\n\n');

// ─────────────────────────── Arquivos dos exercícios ───────────────────────────

// Lição 1, exemplo: um tipo e uma função num arquivo, e o main.ts que importa cada um do jeito certo.
const X1_HORAS = c`export interface Registro {
  projeto: string;
  minutos: number;
}

export function totalPorProjeto(registros: Registro[]): Map<string, number> {
  const total = new Map<string, number>();
  for (const r of registros) total.set(r.projeto, (total.get(r.projeto) ?? 0) + r.minutos);
  return total;
}
`;

const X1_MAIN = c`import type { Registro } from './horas.ts';
import { totalPorProjeto } from './horas.ts';

const registros = [
  { projeto: 'site', minutos: 90 },
  { projeto: 'app', minutos: 45 },
  { projeto: 'site', minutos: 30 },
] satisfies Registro[];

for (const [projeto, minutos] of totalPorProjeto(registros)) {
  console.log(´§{projeto}: §{minutos / 60} h´);
}
`;

// Lição 1, saída: o arquivo importado só com import type não é carregado.
const S1_FORMATOS = c`console.log('formatos.ts rodou');

export type Formato = 'json' | 'csv';
export const FORMATOS: Formato[] = ['json', 'csv'];
`;

const S1_PADRAO = c`console.log('padrao.ts rodou');

export const PADRAO = 'csv';
`;

const S1_MAIN = c`console.log('main.ts começou');

import type { Formato } from './formatos.ts';
import { PADRAO } from './padrao.ts';

const escolhido: Formato = PADRAO;
console.log('formato:', escolhido);
`;

// Lição 1, desafio: a configuração do log, numa aba só de leitura.
const CONFIG_TS = c`// config.ts: a configuração do log e o valor padrão
export interface Config {
  prefixo: string;
  mostrarDebug: boolean;
}

export const PADRAO: Config = { prefixo: '[backup]', mostrarDebug: false };
`;

// Lição 2, desafio: o Resultado dos projetos anteriores.
const RESULTADO_TS = c`// resultado.ts: o Resultado do módulo Tipos, interfaces e narrowing
export type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: string };
`;

// Lição 3, exemplo: dois arquivos de configuração de backup.
const X3_BACKUP = '{ "destino": "/mnt/backup", "avisar": "ana@exemplo.com" }\n';
const X3_ANTIGO = '{ "destino": "/mnt/backup", "manterDias": "30" }\n';

const X3_MAIN = c`import { readFile } from 'node:fs/promises';

type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: string };

interface ConfigBackup {
  destino: string;
  manterDias: number;
  compactar: boolean;
}

// satisfies: o tsc confere o objeto contra o tipo e mantém o tipo de cada campo
const PADRAO = { destino: './backup', manterDias: 7, compactar: true } satisfies ConfigBackup;

// Um campo que falta fica com o padrão; um campo com o tipo errado é erro.
function lerConfig(json: unknown): Resultado<ConfigBackup> {
  if (typeof json !== 'object' || json === null) return { ok: false, erro: 'a configuração não é um objeto' };
  const config: ConfigBackup = { ...PADRAO };
  if ('destino' in json) {
    if (typeof json.destino !== 'string') return { ok: false, erro: 'destino precisa ser um texto' };
    config.destino = json.destino;
  }
  if ('manterDias' in json) {
    if (typeof json.manterDias !== 'number') return { ok: false, erro: 'manterDias precisa ser um número' };
    config.manterDias = json.manterDias;
  }
  if ('compactar' in json) {
    if (typeof json.compactar !== 'boolean') return { ok: false, erro: 'compactar precisa ser true ou false' };
    config.compactar = json.compactar;
  }
  return { ok: true, valor: config };
}

for (const arquivo of ['backup.json', 'antigo.json']) {
  const dados: unknown = JSON.parse(await readFile(arquivo, 'utf8'));
  const r = lerConfig(dados);
  console.log(arquivo, r.ok ? r.valor : r.erro);
}
`;

// Lição 3, saída: o que cada arquivo dá ao ler e ao conferir.
const S3_LISTA = '[1, 2, 3]\n';
const S3_OBJETO = '{ "itens": [1, 2] }\n';
const S3_QUEBRADO = '[1, 2,\n';

const S3_MAIN = c`import { readFile } from 'node:fs/promises';

async function descrever(caminho: string): Promise<string> {
  try {
    const dados: unknown = JSON.parse(await readFile(caminho, 'utf8'));
    return Array.isArray(dados) ? ´lista com §{dados.length} itens´ : 'não é lista';
  } catch (err) {
    if (err instanceof SyntaxError) return 'JSON inválido';
    if (err instanceof Error && 'code' in err) return ´erro §{err.code}´;
    throw err;
  }
}

for (const caminho of ['lista.json', 'objeto.json', 'quebrado.json', 'sumiu.json', '.']) {
  console.log(caminho, '→', await descrever(caminho));
}
`;

// Lição 3, desafios: os tipos, o Resultado e a lerTarefa dos projetos anteriores.
const TAREFAS_TS = c`// tarefas.ts: os tipos, o Resultado e a lerTarefa do módulo Tipos, interfaces e narrowing
export type Status = 'aberta' | 'fazendo' | 'feita';

export interface Tarefa {
  readonly id: number;
  titulo: string;
  status: Status;
  prazo?: string;
}

export type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: string };

function ehStatus(valor: unknown): valor is Status {
  return valor === 'aberta' || valor === 'fazendo' || valor === 'feita';
}

// Confere um item de fora: uma Tarefa nova, só com os campos dela, ou null.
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

// O código do aluno, sem os comentários, para os testes que conferem um construto que o comportamento não prova.
const FONTE = c`const $fonte = (): string =>
  $fs.readFileSync(new URL('./seu-codigo.ts', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');`;

// Os testes dos desafios da lição 3 rodam numa pasta temporária nova, que vira a pasta atual: os caminhos das
// mensagens ficam curtos (tarefas.json), e a pasta some no fim, mesmo quando o teste falha.
const NA_PASTA_TEMPORARIA = c`// Cria uma pasta temporária com os arquivos dados, roda f com ela como pasta atual e, no fim, volta e apaga a pasta.
const $naPastaTemporaria = async (prefixo: string, arquivos: Record<string, string>, f: () => Promise<void>): Promise<void> => {
  const antes = process.cwd();
  const pasta = await $mkdtemp($join($tmpdir(), prefixo));
  try {
    for (const [nome, conteudo] of Object.entries(arquivos)) await $writeFile($join(pasta, nome), conteudo);
    process.chdir(pasta);
    await f();
  } finally {
    process.chdir(antes);
    // uma gravação que o código não esperou termina antes de a pasta sumir
    await sleep(50);
    await $rm(pasta, { recursive: true, force: true });
  }
};`;

export default defineModule({
  id: 'm15', num: 15, tecnologia: 'node',
  title: 'Scripts Node em TypeScript',
  summary: c`Rodar e organizar scripts Node tipados, do ´node arquivo.ts´ ao ´tsc --noEmit´.`,
  goals: [
    c`Rodar ´.ts´ direto no Node 24, sabendo o que o type stripping apaga, o que ele recusa (´enum´, ´namespace´, parameter properties) e quando ainda vale o ´tsx´`,
    c`Escrever os imports que o Node pede: caminho com ´.ts´ e tipos com ´import type´`,
    c`Montar o ´tsconfig.json´ de um projeto de scripts, com os tipos do Node vindos do ´@types/node´, e conferir os tipos com ´tsc --noEmit´ antes de rodar`,
    c`Ler ´process.argv´ e ´process.env´ com tipo, valores padrão e erros claros, e ler e gravar JSON no disco com ´unknown´, validação e ´satisfies´`,
  ],
  lessons: [
    // ─────────────────────────────── Lição 1 ───────────────────────────────
    {
      id: 'm15-l1', title: 'Rodar .ts no Node', minutes: 30,
      refs: [R.ts('Type stripping'), R.ts('TypeScript features'), R.ts('Importing types without type keyword'), R.ts('Full TypeScript support')],
      theory: c`
Nos projetos dos módulos Tipos, interfaces e narrowing e Funções, generics e tipos utilitários, o Node rodou os seus ´.ts´ com ´node src/main.ts´, e o ´tsc´ conferiu os tipos. Este módulo explica o que acontece nesse ´node arquivo.ts´ e organiza um script de verdade em TypeScript: o ´tsconfig.json´, os argumentos e as variáveis de ambiente, e os arquivos JSON lidos e gravados no disco.

### O Node apaga os tipos

No Node 24, ´node arquivo.ts´ roda sem flag nenhuma e sem aviso; o recurso é estável desde a versão 24.12. O nome dele é **type stripping**: antes de rodar, o Node troca cada pedaço de TypeScript por espaços e roda o JavaScript que sobra.

´´´ts
import type { Tarefa } from './tipos.ts';

function pendentes(tarefas: Tarefa[]): number {
  return tarefas.filter((t) => t.status !== 'feita').length;
}
´´´

Para o Node, a linha do ´import type´ vira uma linha em branco, e a função fica assim:

´´´ts
function pendentes(tarefas          )         {
  return tarefas.filter((t) => t.status !== 'feita').length;
}
´´´

- Como os tipos viram espaços, a linha e a coluna de um erro no terminal são as do seu ´.ts´.
- O Node não confere nada: ´const n: number = 'texto'´ roda, e um ´console.log(n)´ mostra ´texto´. Quem confere os tipos é o ´tsc´, assunto da próxima lição.
- O Node também não lê o ´tsconfig.json´.

### O que o Node recusa

Apagar só funciona com o que é tipo. Algumas construções do TypeScript geram JavaScript, e essas o Node recusa antes de rodar a primeira linha, com ´SyntaxError [ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]´:

| Construção | O Node diz | No lugar, use |
|---|---|---|
| ´enum Prioridade { Baixa = 'baixa' }´ | ´TypeScript enum is not supported in strip-only mode´ | um objeto ´as const´ e o tipo derivado dele |
| ´namespace Util { export const x = 1; }´ | ´TypeScript namespace declaration is not supported in strip-only mode´ | funções e constantes exportadas do módulo |
| ´constructor(private saldo: number) {}´ | ´TypeScript parameter property is not supported in strip-only mode´ | o campo declarado na classe e ´this.saldo = saldo´ no construtor |
| ´import fs = require('node:fs');´ | ´TypeScript import equals declaration is not supported in strip-only mode´ | ´import fs from 'node:fs';´ |

Um ´namespace´ só com tipos (´namespace Tipos { export type Id = number; }´) roda: não há nada para gerar. Os decorators (´@registrar´ em cima de uma classe) param com outro erro, ´SyntaxError: Invalid or unexpected token´.

O ´enum´ de texto vira um objeto ´as const´ e um tipo com o mesmo nome, como no módulo Tipos, interfaces e narrowing:

´´´ts
const Prioridade = { Baixa: 'baixa', Alta: 'alta' } as const;
type Prioridade = (typeof Prioridade)[keyof typeof Prioridade];   // 'baixa' | 'alta'
´´´

´Prioridade.Alta´ continua valendo, e o tipo aceita também o texto ´'alta'´, o que o ´enum´ não aceitava.

O Node para no primeiro problema que acha. O ´tsc´, com a opção ´erasableSyntaxOnly´ (próxima lição), aponta todos de uma vez, antes de rodar: ´This syntax is not allowed when 'erasableSyntaxOnly' is enabled.´ Existe uma flag, ´--experimental-transform-types´, que faz o Node gerar o JavaScript do ´enum´; ela é experimental e avisa a cada execução (´ExperimentalWarning: Transform Types is an experimental feature and might change at any time´). Em código novo, fique no que se apaga.

### Imports: a extensão ´.ts´ e o ´import type´

Duas regras, as duas porque o Node olha um arquivo de cada vez:

1. **O caminho leva a extensão do arquivo**, como no ESM do módulo Erros e módulos ESM: ´'./tipos.ts'´. Sem ela, ´Error [ERR_MODULE_NOT_FOUND]: Cannot find module '…/tipos' imported from …/main.ts´, e, para um ´.ts´, o Node nem sugere o nome certo. ´'./tipos.js'´ para um ´tipos.ts´ também não acha: o Node procura o arquivo com o nome escrito.
2. **Tipo vem com ´import type´.** O Node apaga um ´import type { Tarefa }´ inteiro. Num import comum, ele não tem como saber que ´Tarefa´ é só um tipo: procura um valor com esse nome no ´tipos.ts´ já apagado, e para: ´SyntaxError: The requested module './tipos.ts' does not provide an export named 'Tarefa'´.

´´´ts
import type { Tarefa, Status } from './tipos.ts';          // só tipos: a linha some
import { lerTarefa, type Resultado } from './tarefas.ts';  // valor e tipo: o type marca o que some
´´´

A regra vale para os tipos do Node: ´PathLike´ (de ´node:fs´) e ´InspectOptions´ (de ´node:util´) só existem para o ´tsc´, e ´import { PathLike } from 'node:fs'´ para com ´The requested module 'node:fs' does not provide an export named 'PathLike'´.

Como no JavaScript, um arquivo importado roda antes do corpo de quem importa. Um arquivo que só aparece em ´import type´ nem é carregado: a linha some antes de rodar.

### Quando ainda vale o ´tsx´

Para o que o Node não cobre, a documentação do Node indica um pacote de fora, como o ´tsx´ (´npm install --save-dev tsx´ e ´npx tsx src/main.ts´). Ele também não confere tipos, mas transforma o código antes de rodar, então aceita o ´enum´, e lê o ´tsconfig.json´.

Um caso comum é o atalho ´paths´ do ´tsconfig.json´ (´"@lib/*": ["./src/lib/*"]´): o ´tsc´ aceita ´import { conectar } from '@lib/db.ts'´, mas o Node, que não lê o ´tsconfig.json´, procura um pacote com esse nome: ´Error [ERR_MODULE_NOT_FOUND]: Cannot find package '@lib/db.ts' imported from …´. O atalho que o Node entende são os subpath imports do ´package.json´, que começam com ´#´:

´´´json
{
  "type": "module",
  "imports": { "#lib/*": "./src/lib/*" }
}
´´´

e ´import { conectar } from '#lib/db.ts'´ roda.

O ´tsx´ vale a pena num projeto que já usa ´enum´, ´namespace´ ou ´paths´, com arquivos ´.tsx´ (o Node não roda nenhum) ou num Node anterior ao 22.18, em que o type stripping não vem ligado. Para scripts novos, ´node´ e ´tsc´ bastam, sem dependência a mais.
`,
      exercises: [
        { id: 'm15-l1-x1', type: 'exemplo', nivel: 1, lang: 'ts',
          refs: [R.ts('Importing types without type keyword'), R.esm('Mandatory file extensions')],
          prompt: c`Dois arquivos: o ´horas.ts´ exporta uma interface e uma função, e o ´main.ts´ importa cada uma do jeito que o Node pede, o tipo com ´import type´, a função com ´import´, as duas com ´.ts´ no caminho. Rodando ´node main.ts´, a saída é a de baixo. Clique em **Executar no Node** para conferir.`,
          code: arquivos(['horas.ts', X1_HORAS], ['main.ts', X1_MAIN]),
          run: X1_MAIN,
          files: { 'horas.ts': X1_HORAS },
          output: `site: 2 h
app: 0.75 h`,
          explain: c`O Node apagou a linha do ´import type´, a interface do ´horas.ts´, as anotações e o ´satisfies Registro[]´, e rodou o resto. O ´satisfies´ fez o ´tsc´ conferir cada registro contra a ´Registro´. Trocar os dois imports por ´import { Registro, totalPorProjeto } from './horas.ts'´ faz o Node parar antes da primeira linha: depois de apagado, o ´horas.ts´ não exporta nenhum ´Registro´.` },

        { id: 'm15-l1-q1', type: 'quiz', nivel: 1, lang: 'ts',
          refs: [R.ts('TypeScript features'), R.erros('ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX'), R.ts58('The --erasableSyntaxOnly Option')],
          q: 'O Node 24 roda cada linha abaixo apagando os tipos. Qual delas ele recusa, com `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`?',
          options: [
            "`import type { Tarefa, Status } from './tipos.ts';`",
            '`const padrao = { limite: 10 } satisfies Opcoes;`',
            '`class Conta { constructor(private saldo: number) {} }`',
            '`const nome = (dados as { nome: string }).nome;`',
          ],
          answer: 2,
          explain: c`O ´private saldo´ no parâmetro do construtor é uma parameter property: ela cria o campo ´this.saldo´ e o preenche, e esse JavaScript não está escrito em lugar nenhum. O Node não gera código, então recusa: ´TypeScript parameter property is not supported in strip-only mode´. As outras três só têm tipo para apagar: a linha do ´import type´ some inteira, o ´satisfies Opcoes´ some e deixa o objeto, e o ´as { nome: string }´ some e deixa só o ´dados´ entre os parênteses. No lugar da parameter property, declare o campo na classe e atribua no construtor.` },

        { id: 'm15-l1-g1', type: 'lacuna', nivel: 2, lang: 'ts',
          refs: [R.ts('Importing types without type keyword'), R.verbatim()],
          prompt: 'Complete os imports e a constante de opções. Os tipos vêm do Node (`@types/node`), e o arquivo roda no Node 24 apagando os tipos.',
          contexto: c`´PathLike´ (de ´node:fs´) e ´InspectOptions´ (de ´node:util´) só existem como tipos, no pacote ´@types/node´; ´appendFile´ e ´inspect´ são funções de verdade. A constante ´OPCOES´ é conferida contra ´InspectOptions´ sem perder o tipo de cada campo. O código preenchido compila no ´tsc´ e roda no Node.`,
          dicas: [
            'Pergunte de cada nome importado: ele existe quando o código roda, ou só para o `tsc`?',
            'Uma linha que só importa tipos começa com `import type`. Numa linha que mistura uma função e um tipo, a palavra vai dentro das chaves, colada antes do nome do tipo.',
            'A última lacuna é o operador que confere um valor contra um tipo e mantém o tipo do valor, o mesmo do módulo Tipos, interfaces e narrowing: ele fica entre o objeto e o nome do tipo.',
          ],
          code: c`import { appendFile } from 'node:fs/promises';
import {{0}} { PathLike } from 'node:fs';
import { inspect, {{1}} InspectOptions } from 'node:util';

// Cada objeto numa linha só, até dois níveis de profundidade
const OPCOES = { breakLength: Infinity, depth: 2 } {{2}} InspectOptions;

async function registrar(arquivo: PathLike, dados: object): Promise<void> {
  await appendFile(arquivo, inspect(dados, OPCOES) + '\n');
}

await registrar('backup.log', { pasta: '/home/ana', arquivos: 12 });`,
          answers: [['type'], ['type'], ['satisfies']],
          explain: c`´PathLike´ e ´InspectOptions´ são só tipos: com ´import type´ (a linha inteira) ou com ´type´ antes do nome (dentro das chaves), o Node apaga o import deles e não procura nada no módulo. Sem o ´type´, ele para: ´The requested module 'node:fs' does not provide an export named 'PathLike'´. O ´satisfies´ faz o ´tsc´ conferir as opções (um ´deph´ no lugar de ´depth´ dá ´Object literal may only specify known properties, but 'deph' does not exist in type 'InspectOptions'. Did you mean to write 'depth'?´) e some quando o código roda.` },

        { id: 'm15-l1-s1', type: 'saida', nivel: 2, lang: 'ts',
          refs: [R.ts('Importing types without type keyword'), R.esm('import Specifiers')],
          prompt: 'Três arquivos, rodando `node main.ts`. O que aparece na saída, linha por linha?',
          dicas: ['Os arquivos importados rodam antes do corpo de quem importa, na ordem dos imports. Mas uma linha de `import type` some antes de rodar.'],
          code: arquivos(['formatos.ts', S1_FORMATOS], ['padrao.ts', S1_PADRAO], ['main.ts', S1_MAIN]),
          run: S1_MAIN,
          files: { 'formatos.ts': S1_FORMATOS, 'padrao.ts': S1_PADRAO },
          answer: `padrao.ts rodou
main.ts começou
formato: csv`,
          hint: c`O ´main.ts´ importa dois arquivos, mas um dos imports é só de tipo.`,
          explain: c`O Node apaga a linha do ´import type´ antes de rodar, então o ´formatos.ts´ nem é carregado, e o ´console.log´ dele não aparece. O ´padrao.ts´ vem num import comum: ele roda antes do corpo do ´main.ts´, mesmo com o ´console.log('main.ts começou')´ escrito acima dos imports, porque os imports rodam primeiro. O ´Formato´ só serve ao ´tsc´, que confere que o ´'csv'´ do ´PADRAO´ é um ´Formato´.` },

        { id: 'm15-l1-q2', type: 'quiz', nivel: 2, lang: 'ts',
          refs: [R.ts('Path aliases'), R.pacotes('Subpath imports'), R.paths()],
          q: 'O `tsconfig.json` tem `"paths": { "@lib/*": ["./src/lib/*"] }`, e o `npx tsc` passa sem erro com o import abaixo, no `src/main.ts`. O que acontece com `node src/main.ts`?',
          code: c`import { conectar } from '@lib/db.ts';`,
          options: [
            'Roda: o Node lê o `paths` do `tsconfig.json` e acha o `src/lib/db.ts`',
            'Roda, mas avisa que o `paths` é experimental, como a flag de transformar tipos',
            'Para com `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`: o `paths` é sintaxe que o Node não apaga',
            "Para com `Cannot find package '@lib/db.ts'`: o Node não lê o `tsconfig.json`",
          ],
          answer: 3,
          explain: c`O Node não lê o ´tsconfig.json´, então o ´paths´ só existe para o ´tsc´. Sem ´./´ no começo, o Node trata ´@lib/db.ts´ como o nome de um pacote e para com ´Error [ERR_MODULE_NOT_FOUND]: Cannot find package '@lib/db.ts' imported from …´. O import em si não tem sintaxe de TypeScript, então não é o ´ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX´. Para um atalho que o Node entende, use os subpath imports do ´package.json´, que começam com ´#´ (´import { conectar } from '#lib/db.ts'´), ou o caminho relativo; o ´tsx´, que lê o ´paths´, também resolve.` },

        { id: 'm15-l1-d1', type: 'desafio', nivel: 3, lang: 'ts',
          refs: [R.ts('TypeScript features'), R.ts('Importing types without type keyword'), R.enums('Objects vs Enums'), R.apagavel()],
          prompt: c`Um script de backup veio de um projeto antigo, que rodava com o ´tsx´. No Node 24, ele não roda: tem um ´enum´ e um import sem extensão. Corrija o arquivo para rodar com ´node´:

- troque o ´enum Nivel´ por um objeto ´Nivel´ com ´as const´ e um tipo ´Nivel´ derivado dele, com o mesmo nome: o script continua escrevendo ´Nivel.Erro´, e agora também pode passar o texto ´'erro'´;
- corrija o import da aba ´config.ts´: o caminho com a extensão, e cada nome do jeito que o Node pede (´Config´ é só um tipo; ´PADRAO´ é um valor).

A função ´linhaDoLog´ continua como está.`,
          contexto: c`| Chamada | O que se espera |
|---|---|
| ´linhaDoLog(Nivel.Erro, 'disco cheio')´ | ´'[backup] ERRO: disco cheio'´ |
| ´linhaDoLog('info', 'copiando 12 arquivos')´ | ´'[backup] INFO: copiando 12 arquivos'´ |
| ´linhaDoLog(Nivel.Debug, 'lendo a pasta')´ | ´null´: o ´PADRAO´ não mostra debug |
| ´linhaDoLog(Nivel.Debug, 'lendo a pasta', { prefixo: '[teste]', mostrarDebug: true })´ | ´'[teste] DEBUG: lendo a pasta'´ |
| ´linhaDoLog('aviso', 'disco quase cheio')´ | erro no ´tsc´: ´'aviso'´ não é um ´Nivel´ |

O Node mostra um erro de cada vez e para no primeiro; o ´tsc´, em **Tipos (tsc)**, mostra todos os que acha. Um pode esconder outro: o ´tsc´ só reclama do ´Config´ num import comum depois que o caminho estiver certo. Os testes de tipo conferem o tipo ´Nivel´, o objeto ´Nivel´ (os três níveis, ´readonly´) e a assinatura de ´linhaDoLog´; os de execução, as linhas da tabela.`,
          dicas: [
            'Comece pelo resultado **Tipos (tsc)**: cada linha aponta um problema, com a explicação. O erro do Node, junto, para no primeiro que encontra.',
            "O objeto troca o `enum` linha por linha: `Debug: 'debug'` no lugar de `Debug = 'debug'`, e `as const` depois da chave que fecha. O tipo vem logo abaixo, com o mesmo nome, tirado do objeto com `typeof` e `keyof`.",
            "O caminho é `'./config.ts'`. Como `Config` é só um tipo e `PADRAO` é um valor, eles vão em dois imports (`import type { Config }` e `import { PADRAO }`) ou num só, com `type` antes do `Config`, dentro das chaves.",
          ],
          files: { 'config.ts': CONFIG_TS },
          starter: c`import { Config, PADRAO } from './config';

enum Nivel {
  Debug = 'debug',
  Info = 'info',
  Erro = 'erro',
}

// A linha que o script mostra no terminal, ou null para uma mensagem de debug quando a configuração não mostra debug.
function linhaDoLog(nivel: Nivel, texto: string, config: Config = PADRAO): string | null {
  if (nivel === Nivel.Debug && !config.mostrarDebug) return null;
  return ´§{config.prefixo} §{nivel.toUpperCase()}: §{texto}´;
}`,
          solution: c`import type { Config } from './config.ts';
import { PADRAO } from './config.ts';

const Nivel = {
  Debug: 'debug',
  Info: 'info',
  Erro: 'erro',
} as const;
type Nivel = (typeof Nivel)[keyof typeof Nivel];

// A linha que o script mostra no terminal, ou null para uma mensagem de debug quando a configuração não mostra debug.
function linhaDoLog(nivel: Nivel, texto: string, config: Config = PADRAO): string | null {
  if (nivel === Nivel.Debug && !config.mostrarDebug) return null;
  return ´§{config.prefixo} §{nivel.toUpperCase()}: §{texto}´;
}`,
          tests: c`import * as $fs from 'node:fs';
import type { Config as $Config } from './config.ts';

// Nivel, o tipo, é a união dos três textos: 'debug' | 'info' | 'erro'
type _tipoNivel = Expect<Equal<Nivel, 'debug' | 'info' | 'erro'>>;

// Nivel, o objeto, tem os três níveis, cada um com o seu texto, e é readonly (as const)
type _objetoNivel = Expect<Equal<typeof Nivel, { readonly Debug: 'debug'; readonly Info: 'info'; readonly Erro: 'erro' }>>;

// linhaDoLog recebe o nível, o texto e a configuração, que pode faltar (vale o PADRAO)
type _parametros = Expect<Equal<Parameters<typeof linhaDoLog>, [nivel: Nivel, texto: string, config?: $Config]>>;

// linhaDoLog devolve a linha (string) ou null
type _retorno = Expect<Equal<ReturnType<typeof linhaDoLog>, string | null>>;

// Esta função só passa pelo tsc: ela nunca roda.

const $soOTscConfere = () => {
  // quem chama também pode passar o texto do nível: 'erro' é um Nivel
  linhaDoLog('erro', 'disco cheio');
  // um texto que não é nível precisa dar erro
  // @ts-expect-error
  linhaDoLog('aviso', 'disco quase cheio');
};

const $mostrar = (v: unknown): string => (v === undefined ? 'undefined' : JSON.stringify(v) ?? String(v));
const $mensagem = (e: unknown): string => String((e as { message?: unknown } | null)?.message ?? e);

${FONTE}

// Chama linhaDoLog, explica um erro que escapar dela e compara com o esperado.
const $confere = (qual: string, f: () => unknown, esperado: string | null, nota = ''): void => {
  ok(typeof linhaDoLog === 'function', 'declare a função linhaDoLog(nivel, texto, config)');
  let r: unknown;
  try {
    r = f();
  } catch (e) {
    let porque = '';
    if (e instanceof ReferenceError && /PADRAO/.test($mensagem(e))) porque = ': o PADRAO é um valor, e um import type não traz valor nenhum (o Node apaga a linha). Importe o PADRAO num import comum; só o Config vai no import type';
    else if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe';
    else if (e instanceof TypeError) porque = ': o código usou um valor que não é o esperado, como undefined';
    throw new Error(qual + ' lançou um erro (' + $mensagem(e) + ')' + porque);
  }
  eq(r, esperado, qual + nota);
};

test('Nivel é um objeto as const com os três níveis, e o tipo Nivel vem dele', () => {
  if (Array.isArray(Nivel)) throw new Error("Nivel virou uma lista: o script usa Nivel.Erro, e a lista não tem nomes. Use um objeto: const Nivel = { Debug: 'debug', … } as const");
  ok(typeof Nivel === 'object' && Nivel !== null, 'Nivel precisa ser um objeto, e é ' + $mostrar(Nivel));
  eq({ ...Nivel }, { Debug: 'debug', Info: 'info', Erro: 'erro' }, 'os níveis do objeto Nivel e o texto de cada um');
  // qualquer tipo Nivel que parta do typeof Nivel vale (com um tipo auxiliar no meio também); um escrito à mão não cita o objeto
  ok(/\btype\s+Nivel\s*=[^;=]*\btypeof\s+Nivel\b/.test($fonte()), 'derive o tipo Nivel do objeto, com o mesmo nome, como em type Nivel = (typeof Nivel)[keyof typeof Nivel]. Escrito à mão, ele não acompanha um nível novo no objeto');
});

test('linhaDoLog monta a linha com o prefixo e o nível', () => {
  $confere("linhaDoLog(Nivel.Erro, 'disco cheio')", () => linhaDoLog(Nivel.Erro, 'disco cheio'), '[backup] ERRO: disco cheio');
  $confere("linhaDoLog(Nivel.Info, 'copiando 12 arquivos')", () => linhaDoLog(Nivel.Info, 'copiando 12 arquivos'), '[backup] INFO: copiando 12 arquivos');
  // o texto do nível também é um Nivel: linhaDoLog('erro', …) vale o mesmo que linhaDoLog(Nivel.Erro, …)
  $confere("linhaDoLog('erro', 'sem permissão')", () => linhaDoLog('erro', 'sem permissão'), '[backup] ERRO: sem permissão', ': o texto do nível também serve');
});

test('debug só aparece quando a configuração mostra debug', () => {
  $confere("linhaDoLog(Nivel.Debug, 'lendo a pasta')", () => linhaDoLog(Nivel.Debug, 'lendo a pasta'), null, ': o PADRAO não mostra debug');
  $confere("linhaDoLog(Nivel.Debug, 'lendo a pasta', { prefixo: '[teste]', mostrarDebug: true })", () => linhaDoLog(Nivel.Debug, 'lendo a pasta', { prefixo: '[teste]', mostrarDebug: true }), '[teste] DEBUG: lendo a pasta');
});`,
          explain: c`O objeto ´as const´ guarda os textos exatos, ´readonly´, e o tipo ´(typeof Nivel)[keyof typeof Nivel]´ é a união dos valores: ´'debug' | 'info' | 'erro'´. Com o mesmo nome para os dois, ´Nivel.Erro´ continua valendo, e ´'erro'´ também, o que o ´enum´ não deixava. No import, ´import { PADRAO, type Config } from './config.ts'´ passa igual aos dois imports separados; ´import type { Config, PADRAO }´ não, porque o ´PADRAO´ é usado como valor e o Node apaga a linha inteira. Uma lista ´as const´ no lugar do objeto também não serve: o script usa ´Nivel.Erro´, e a lista não tem nomes.` },
      ],
    },

    // ─────────────────────────────── Lição 2 ───────────────────────────────
    {
      id: 'm15-l2', title: 'tsconfig e tsc --noEmit', minutes: 35,
      refs: [R.module(), R.verbatim(), R.apagavel(), R.types(), R.process('process.env'), R.util('util.parseArgs([config])')],
      theory: c`
Na lição anterior, o Node rodou o ´.ts´ sem conferir nada. Quem confere é o ´tsc´, o compilador do TypeScript, que num projeto de scripts não grava arquivo nenhum: ele lê o código e aponta os erros antes de o Node rodar.

### Instalar e configurar

´´´sh
npm install --save-dev typescript @types/node
´´´

O ´typescript´ traz o ´tsc´, e o ´@types/node´ traz os tipos das APIs do Node (´process´, ´Buffer´, ´node:fs´…), que o próprio Node não descreve. O ´tsc´ lê as opções do ´tsconfig.json´, na raiz do projeto. Este é o do projeto do módulo Tipos, interfaces e narrowing:

´´´json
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
´´´

Cada opção alinha o ´tsc´ com o Node, que é quem roda o código:

| Opção | O que faz | Sem ela |
|---|---|---|
| ´"module": "nodenext"´ | o ´tsc´ resolve os imports como o Node: no ESM, o import relativo precisa da extensão | o ´tsc´ aceita ´import { A } from './config'´, que o Node não acha |
| ´"allowImportingTsExtensions": true´ | deixa o caminho do import terminar em ´.ts´ | ´An import path can only end with a '.ts' extension when 'allowImportingTsExtensions' is enabled.´ |
| ´"noEmit": true´ | o ´tsc´ só confere, sem gravar ´.js´: quem roda o ´.ts´ é o Node | com a opção de cima, o ´tsc´ recusa a configuração: ´Option 'allowImportingTsExtensions' can only be used when one of 'noEmit', 'emitDeclarationOnly', or 'rewriteRelativeImportExtensions' is set.´ |
| ´"verbatimModuleSyntax": true´ | exige ´import type´ para o que é só tipo | o ´tsc´ aceita ´import { Config, PADRAO }´ com um tipo no meio, e o Node para |
| ´"erasableSyntaxOnly": true´ | recusa o que o Node não apaga: ´enum´, ´namespace´ com código, parameter properties | o ´tsc´ aceita o ´enum´, e o Node para |
| ´"types": ["node"]´ | carrega os tipos do ´@types/node´ | no TypeScript 6 e 7, nenhum pacote de tipos entra sozinho, nem instalado: ´Cannot find name 'process'. Do you need to install type definitions for node?´ |
| ´"strict": true´ | liga as conferências rígidas: ´null´ e ´undefined´, parâmetro sem tipo, ´unknown´ no ´catch´ | no TypeScript 6 e 7, ele já vem ligado; escrito, fica claro para quem lê |
| ´"target": "es2024"´ | a versão do JavaScript; sem gravar nada, ela decide que funções nativas o ´tsc´ conhece | com ´"es2022"´, o ´Object.groupBy´ dá ´Property 'groupBy' does not exist on type 'ObjectConstructor'.´ |

O ´include´ diz quais arquivos conferir: tudo o que está em ´src´. O ´tsc´ aceita comentários no ´tsconfig.json´.

### Conferir antes de rodar

´´´sh
npx tsc --noEmit
´´´

Sem nomes de arquivo, o ´tsc´ lê o ´tsconfig.json´ e confere todos os arquivos do ´include´. Cada erro sai com o arquivo, a linha e a coluna (´src/main.ts:1:7 - error TS2322: …´), e no fim vem o total (´Found 1 error in src/main.ts:1´). Sem erro, ele não mostra nada. O ´--noEmit´ repete o que o ´tsconfig.json´ já diz: na linha de comando, deixa claro que o comando só confere.

Um nome de arquivo muda tudo: ´npx tsc src/main.ts´ ignoraria o ´tsconfig.json´, e o TypeScript 7 recusa: ´error TS5112: tsconfig.json is present but will not be loaded if files are specified on commandline. Use '--ignoreConfig' to skip this error.´ Rode sem nomes.

No ´package.json´, os scripts juntam as duas etapas:

´´´json
"scripts": {
  "checar": "tsc --noEmit",
  "limpar": "tsc --noEmit && node src/limpar.ts"
}
´´´

O ´tsc´ termina com o código 0 quando não acha erro, e com outro código quando acha. O ´&&´ só roda o comando da direita depois de um 0: com ´npm run limpar´, o Node só roda código que passou no ´tsc´. O que vem depois de ´--´ vai para o fim do script: ´npm run limpar -- --dias 30´ roda ´node src/limpar.ts --dias 30´. Esta trilha faz o mesmo: o ´npm run checar´ dela é um ´tsc --noEmit´.

### O que chega de fora: ´process.argv´ e ´process.env´

O ´@types/node´ descreve o ´process´ do módulo Runtime e primeiros scripts:

- ´process.argv´ é ´string[]´: o caminho do Node, o do script e os argumentos. O ´tsc´ não confere o índice: ´process.argv[5]´ é ´string´ para ele, mas, quando o item não existe, é ´undefined´.
- ´process.env´ é ´NodeJS.ProcessEnv´, e cada variável é ´string | undefined´, porque pode não existir:

´´´ts
const porta: string = process.env.PORTA;
// Type 'string | undefined' is not assignable to type 'string'.
´´´

Para lidar com o ´undefined´:

- ´process.env.PORTA ?? '3000'´: o padrão entra quando a variável não existe. Uma variável definida vazia (´PORTA= node main.ts´) é o texto ´''´, e o ´??´ a mantém;
- ´process.env.PORTA || '3000'´: o padrão entra também no texto vazio;
- um ´if´ que confere e encerra o script, como o de baixo.

O ´process.env.PORTA!´ só esconde: o ´!´ manda o ´tsc´ acreditar que o valor existe. Compila, e o ´undefined´ chega mesmo assim; um ´porta.length´ quebra com ´Cannot read properties of undefined (reading 'length')´.

### Texto para número

O ambiente e os argumentos são sempre texto. Para um número, converta e confira:

- ´Number(texto)´ olha o texto inteiro: ´Number('8080')´ é ´8080´, ´Number('80a')´ é ´NaN´, e ´Number('')´ é ´0´;
- ´parseInt(texto, 10)´ lê até o primeiro caractere que não é dígito: ´parseInt('8080x', 10)´ é ´8080´, e o valor torto passa;
- o ´NaN´ não é menor nem maior que nada, então ´n < 1 || n > 65535´ deixa o ´NaN´ passar. ´Number.isInteger(n)´ recusa o ´NaN´ e o ´2.5´.

´´´ts
const texto = process.env.PORTA ?? '3000';
const porta = Number(texto);
if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
  console.error(´PORTA precisa ser um número inteiro de 1 a 65535, e veio "§{texto}"´);
  process.exit(1);
}
´´´

O ´process.exit´ tem o retorno ´never´: ele nunca volta. Depois de um ´if (url === undefined) { …; process.exit(1); }´, o ´tsc´ sabe que ´url´ é ´string´, como depois de um ´return´ ou de um ´throw´.

### Funções que recebem o ambiente

Um script lê o ´process´ uma vez, na entrada, e passa os valores para as funções:

´´´ts
function lerPorta(env: NodeJS.ProcessEnv): Resultado<number> { … }

const porta = lerPorta(process.env);   // no script
lerPorta({ PORTA: '80a' });            // num teste: um objeto comum serve de ambiente
´´´

A função não depende do ambiente de quem roda e não encerra o processo: devolve um ´Resultado´, e quem chama decide o que fazer com o erro.

Com muitas opções, o ´parseArgs´ do ´node:util´ ajuda, e os valores já saem com tipo:

´´´ts
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  args: process.argv.slice(2),
  options: { porta: { type: 'string' }, verboso: { type: 'boolean' } },
});
// values.porta: string | undefined; values.verboso: boolean | undefined
´´´

Uma opção que ele não conhece lança ´TypeError [ERR_PARSE_ARGS_UNKNOWN_OPTION]: Unknown option '--prota'´, e o número continua texto: a conversão e a conferência ficam com você.
`,
      exercises: [
        { id: 'm15-l2-x1', type: 'exemplo', nivel: 1, noExec: true,
          refs: [R.module(), R.verbatim(), R.apagavel(), R.extensoes()],
          prompt: c`O ´tsconfig.json´ e os scripts do ´package.json´ de um projeto de scripts Node em TypeScript, com o porquê de cada linha num comentário. Este exemplo não roda aqui: copie para um projeto seu, instale o ´typescript´ e o ´@types/node´ e rode ´npm run checar´.`,
          code: arquivos(['tsconfig.json', `{
  "compilerOptions": {
    // o JavaScript do Node 24: sem gravar nada, decide as funções nativas que o tsc conhece
    "target": "es2024",
    // os imports como o Node resolve: no ESM, o caminho relativo leva a extensão
    "module": "nodenext",
    // null, undefined, parâmetro sem tipo, unknown no catch (no TypeScript 6 e 7, já vem ligado)
    "strict": true,
    // o tsc só confere; quem roda o .ts é o Node
    "noEmit": true,
    // deixa o import terminar em .ts, como o Node pede
    "allowImportingTsExtensions": true,
    // tipo só entra com import type, que o Node apaga
    "verbatimModuleSyntax": true,
    // recusa o que o Node não apaga: enum, namespace com código, parameter properties
    "erasableSyntaxOnly": true,
    // os tipos do Node (process, Buffer, node:fs…), do pacote @types/node
    "types": ["node"]
  },
  // os arquivos que o tsc confere
  "include": ["src"]
}`], ['package.json', `{
  "type": "module",
  "scripts": {
    "checar": "tsc --noEmit",
    "limpar": "tsc --noEmit && node src/limpar.ts"
  }
}`]),
          explain: c`Cada opção fecha um buraco entre o que o ´tsc´ aceita e o que o Node roda: sem ´verbatimModuleSyntax´, o ´tsc´ aceitaria um tipo num import comum, que o Node recusa; sem ´erasableSyntaxOnly´, aceitaria o ´enum´; sem ´module´ ´nodenext´, aceitaria o import sem extensão. O ´"limpar"´ junta as duas etapas: o ´&&´ só roda o ´node´ quando o ´tsc´ termina sem erro. O ´npm install --save-dev typescript @types/node´ acrescenta as ´devDependencies´ ao ´package.json´.` },

        { id: 'm15-l2-q1', type: 'quiz', nivel: 1,
          refs: [R.process('Exit codes')],
          q: 'Com o script abaixo no `package.json`, o `src/limpar.ts` tem um erro de tipo. O que acontece com `npm run limpar`?',
          code: `"scripts": {
  "limpar": "tsc --noEmit && node src/limpar.ts"
}`,
          options: [
            'O `tsc` mostra o erro e termina com falha, e o `&&` não deixa o `node` rodar',
            'O `tsc` mostra o erro, e o `node` roda o script mesmo assim, logo depois',
            'O `node` roda primeiro e o `tsc` confere depois, porque o Node é mais rápido',
            'Nenhum dos dois mostra nada: com `noEmit`, o `tsc` não escreve na tela',
          ],
          answer: 0,
          explain: c`O ´&&´ do terminal roda o comando da esquerda primeiro e só roda o da direita quando o da esquerda termina com o código 0. O ´tsc´ termina com 0 quando não acha erro, e com outro código quando acha: aí o ´node´ não roda. O ´noEmit´ só impede o ´tsc´ de gravar arquivos ´.js´; os erros ele mostra do mesmo jeito.` },

        { id: 'm15-l2-s1', type: 'saida', nivel: 2, lang: 'ts',
          refs: [R.process('process.env'), R.nullish(), R.isInteger()],
          prompt: c`O script roda com ´LIMITE=25itens LIMITE_VAZIO= node main.ts´, e a variável ´NAO_EXISTE´ não está definida. O código compila sem erro. O que aparece na saída, linha por linha?`,
          dicas: ["Uma variável que não existe é `undefined`, e uma definida vazia é o texto `''`. O `??` só troca `undefined` e `null`; o `||` troca qualquer valor que conta como falso, e o texto vazio conta."],
          env: { LIMITE: '25itens', LIMITE_VAZIO: '' },
          code: c`const bruto = process.env.LIMITE;          // string | undefined
console.log(Number(bruto));
console.log(Number.parseInt(bruto ?? '', 10));

const vazio = process.env.LIMITE_VAZIO;
console.log(Number(vazio));
console.log(´[§{vazio ?? 'padrão'}]´);
console.log(´[§{vazio || 'padrão'}]´);

console.log(Number(process.env.NAO_EXISTE));`,
          answer: `NaN
25
0
[]
[padrão]
NaN`,
          hint: c`O ´Number´ olha o texto inteiro; o ´parseInt´ lê até o primeiro caractere que não é dígito.`,
          explain: c`´Number('25itens')´ é ´NaN´: o texto inteiro precisa ser um número. O ´parseInt´ para no ´i´ e devolve ´25´, aceitando um valor torto. ´Number('')´ é ´0´, e não ´NaN´: um número que ninguém digitou. Com a variável vazia, o ´??´ mantém o ´''´ (ela existe), e o ´||´ troca pelo padrão. E ´Number(undefined)´ é ´NaN´. Para um número do ambiente, converta com ´Number´ e confira com ´Number.isInteger´, que recusa o ´NaN´.` },

        { id: 'm15-l2-g1', type: 'lacuna', nivel: 2, lang: 'ts',
          refs: [R.process('process.env'), R.process('process.exit([code])'), R.narrowing('Control flow analysis')],
          prompt: 'Complete o tipo do ambiente, o tipo do token e a chamada que encerra o script.',
          contexto: c`´lerToken´ recebe o ambiente (´process.env´), com o tipo que o ´@types/node´ dá a ele. A variável pode não existir, e o ´token´ é anotado com os dois tipos possíveis. Sem token, o script mostra o erro e termina com o código 1; depois do ´if´, o ´tsc´ já sabe que o ´token´ é ´string´, e o ´return token´ compila. O código preenchido compila no ´tsc´.`,
          dicas: [
            'O tipo do `process.env` fica no namespace `NodeJS`, que o `@types/node` declara.',
            'Cada variável do ambiente pode faltar: o tipo dela é `string` ou o valor de quem não existe.',
            'A última lacuna é o método do `process` que encerra o script com um código de saída. Como ele nunca volta, o `tsc` sabe que, depois do `if`, o token não é `undefined`.',
          ],
          code: c`// O script de deploy precisa do token da API, que vem do ambiente: API_TOKEN=abc123 node deploy.ts
function lerToken(env: NodeJS.{{0}}): string {
  const token: string | {{1}} = env.API_TOKEN;
  if (token === undefined || token === '') {
    console.error('Defina a variável API_TOKEN: API_TOKEN=abc123 node deploy.ts');
    process.{{2}}(1);
  }
  return token;
}

console.log(lerToken(process.env).length);`,
          answers: [['ProcessEnv'], ['undefined'], ['exit']],
          explain: c`O ´NodeJS.ProcessEnv´ descreve o ´process.env´: cada variável é ´string | undefined´. O ´process.exit´ tem o retorno ´never´ (ele nunca volta), então, depois do ´if´, o ´tsc´ tira o ´undefined´ do ´token´. Sem o ´process.exit(1)´ dentro do ´if´, o ´return token´ não compila: ´Type 'string | undefined' is not assignable to type 'string'.´` },

        { id: 'm15-l2-q2', type: 'quiz', nivel: 2, lang: 'ts',
          refs: [R.verbatim(), R.ts('Importing types without type keyword')],
          q: 'Um projeto tirou o `verbatimModuleSyntax` do `tsconfig.json`. O `config.ts` exporta a interface `Config` e a constante `PADRAO`. O que acontece com a linha abaixo?',
          code: c`import { Config, PADRAO } from './config.ts';`,
          options: [
            'O `tsc` acusa o `Config` sem `import type`, e o Node roda normalmente',
            'O `tsc` aceita, e o Node para: o `config.ts` não exporta um valor `Config`',
            'Os dois aceitam: sem a opção, o Node também descobre sozinho que `Config` é tipo',
            'Os dois recusam: sem a opção, nenhum import de tipo funciona, nem com `import type`',
          ],
          answer: 1,
          explain: c`Sem ´verbatimModuleSyntax´, o ´tsc´ deixa um tipo num import comum, porque, quando ele mesmo gera o JavaScript, sabe apagar esse nome. O Node não sabe: ele apaga cada arquivo sozinho, sem abrir o ´config.ts´ para descobrir que ´Config´ é uma interface, e para com ´does not provide an export named 'Config'´. Com a opção ligada, o ´tsc´ acusa a linha antes de rodar (´'Config' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled.´), e é por isso que ela fica no ´tsconfig.json´ de um script.` },

        { id: 'm15-l2-d1', type: 'desafio', nivel: 3, lang: 'ts',
          refs: [R.process('process.argv'), R.process('process.env'), R.isInteger(), R.nullish()],
          prompt: c`O script que lista as tarefas dos próximos dias (´node src/prazos.ts --dias 30 --detalhado´) lê as opções do terminal e do ambiente. Escreva ´lerOpcoes(argv, env)´: ela recebe os argumentos (quem chama passa o ´process.argv.slice(2)´) e o ambiente (o ´process.env´) e devolve um ´Resultado<Opcoes>´, sem lançar erro e sem ler o ´process´ de verdade.

- ´arquivo´: o valor de ´TAREFAS_ARQUIVO´ no ambiente; se ela não existir ou estiver vazia, ´'tarefas.json'´;
- ´dias´: o número depois de ´--dias´, inteiro de 1 a 365; sem ´--dias´, ´7´;
- ´detalhado´: ´true´ com ´--detalhado´; sem ele, ´false´.

Percorra o ´argv´ com um laço; as opções podem vir em qualquer ordem. Os erros viram ´{ ok: false, erro }´, com estas mensagens:

- ´--dias´ no fim, sem o número: ´falta o número depois de --dias´;
- um número fora da regra: ´--dias precisa ser um número inteiro de 1 a 365, e veio "abc"´, com o texto recebido entre as aspas;
- qualquer outro argumento: ´argumento desconhecido: --dia´, com o argumento.

Tipe os parâmetros com os tipos do ´@types/node´. O ´Resultado´ vem da aba ´resultado.ts´.`,
          contexto: c`| Chamada | O que se espera |
|---|---|
| ´lerOpcoes([], {})´ | ´{ ok: true, valor: { arquivo: 'tarefas.json', dias: 7, detalhado: false } }´ |
| ´lerOpcoes(['--dias', '30', '--detalhado'], { TAREFAS_ARQUIVO: 'casa.json' })´ | ´{ ok: true, valor: { arquivo: 'casa.json', dias: 30, detalhado: true } }´ |
| ´lerOpcoes([], { TAREFAS_ARQUIVO: '' })´ | o ´arquivo´ é ´'tarefas.json'´ |
| ´lerOpcoes(['--dias', '10dias'], {})´ | ´{ ok: false, erro: '--dias precisa ser um número inteiro de 1 a 365, e veio "10dias"' }´ |
| ´lerOpcoes(['--dias'], {})´ | ´{ ok: false, erro: 'falta o número depois de --dias' }´ |
| ´lerOpcoes(['30'], {})´ | ´{ ok: false, erro: 'argumento desconhecido: 30' }´ |

Os testes de tipo conferem o retorno e que ´lerOpcoes´ aceita o ´process.argv.slice(2)´ e o ´process.env´ e recusa um número no ´argv´. Os testes de execução chamam a função com listas e ambientes montados neles, inclusive valores tortos para o ´--dias´ (´abc´, ´0´, ´400´, ´2.5´, ´10dias´ e o texto vazio).`,
          dicas: [
            'Comece pelos tipos: o `argv` é uma lista de textos, e o ambiente tem um tipo próprio no `@types/node`. O retorno é `Resultado<Opcoes>`, e cada `return` devolve um dos dois formatos.',
            'Guarde os padrões em variáveis (`let dias = 7`) e percorra o `argv` com um `for` de índice. No `--dias`, o número é o item seguinte, `argv[i + 1]`, que pode não existir: aí ele é `undefined`, mesmo com o tipo `string`. Depois de usar o número, pule-o com `i++`.',
            "Converta com `Number(texto)`, e não com `parseInt`, que aceita `10dias`, e recuse com `!Number.isInteger(n) || n < 1 || n > 365`. Para o arquivo, `env.TAREFAS_ARQUIVO || 'tarefas.json'`: o `||` troca também o texto vazio, e o `??`, não.",
          ],
          files: { 'resultado.ts': RESULTADO_TS },
          starter: c`import type { Resultado } from './resultado.ts';

interface Opcoes {
  arquivo: string;
  dias: number;
  detalhado: boolean;
}

// argv: os argumentos depois do nome do script (process.argv.slice(2)); env: o ambiente (process.env)
function lerOpcoes(argv, env) {
}`,
          solution: c`import type { Resultado } from './resultado.ts';

interface Opcoes {
  arquivo: string;
  dias: number;
  detalhado: boolean;
}

// argv: os argumentos depois do nome do script (process.argv.slice(2)); env: o ambiente (process.env)
function lerOpcoes(argv: string[], env: NodeJS.ProcessEnv): Resultado<Opcoes> {
  const arquivo = env.TAREFAS_ARQUIVO || 'tarefas.json';
  let dias = 7;
  let detalhado = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--detalhado') {
      detalhado = true;
    } else if (arg === '--dias') {
      const texto = argv[i + 1];
      if (texto === undefined) return { ok: false, erro: 'falta o número depois de --dias' };
      const n = Number(texto);
      if (!Number.isInteger(n) || n < 1 || n > 365) {
        return { ok: false, erro: ´--dias precisa ser um número inteiro de 1 a 365, e veio "§{texto}"´ };
      }
      dias = n;
      i++;
    } else {
      return { ok: false, erro: ´argumento desconhecido: §{arg}´ };
    }
  }
  return { ok: true, valor: { arquivo, dias, detalhado } };
}`,
          tests: c`import type { Resultado as $Resultado } from './resultado.ts';

// lerOpcoes devolve Resultado<Opcoes>: { ok: true; valor: Opcoes } ou { ok: false; erro: string }
type _retorno = Expect<Equal<ReturnType<typeof lerOpcoes>, $Resultado<{ arquivo: string; dias: number; detalhado: boolean }>>>;

// Esta função só passa pelo tsc: ela nunca roda.

const $soOTscConfere = () => {
  // no script, lerOpcoes recebe o process de verdade: os tipos dos parâmetros aceitam os dois
  lerOpcoes(process.argv.slice(2), process.env);
  // num teste, um objeto comum serve de ambiente, até com a variável undefined
  lerOpcoes(['--dias', '30'], { TAREFAS_ARQUIVO: undefined });
  // o argv é uma lista de textos: um número na lista precisa dar erro
  // @ts-expect-error
  lerOpcoes(['--dias', 30], {});
  // cada variável do ambiente é texto: um número precisa dar erro
  // @ts-expect-error
  lerOpcoes([], { TAREFAS_ARQUIVO: 3 });
};

type $R = { ok?: unknown; valor?: unknown; erro?: unknown };
const $mostrar = (v: unknown): string => (v === undefined ? 'undefined' : JSON.stringify(v) ?? String(v));
const $mensagem = (e: unknown): string => String((e as { message?: unknown } | null)?.message ?? e);

// Durante cada chamada, o process de verdade ganha um argumento e uma variável marcados: se a resposta
// trouxer a marca, a função leu o process, e não o argv e o env recebidos.
const $DO_PROCESSO_ARGV = '--do-processo';
const $DO_PROCESSO_ENV = 'do-processo.json';
const $leuOProcesso = (texto: string, chamada: string): void => {
  if (texto.includes($DO_PROCESSO_ARGV) || texto.includes(process.execPath)) throw new Error(chamada + ': lerOpcoes leu o process.argv de verdade. Leia o argv recebido: o script passa o process.argv.slice(2), e um teste passa a lista que quiser');
  if (texto.includes($DO_PROCESSO_ENV)) throw new Error(chamada + ': lerOpcoes leu o process.env de verdade. Leia o env recebido: o script passa o process.env, e um teste passa o objeto que quiser');
};

// Chama lerOpcoes, explica um erro que escapar dela e confere que veio um Resultado.
const $ler = (argv: string[], env: Record<string, string | undefined>): { r: $R; chamada: string } => {
  ok(typeof lerOpcoes === 'function', 'declare a função lerOpcoes(argv, env)');
  const chamada = 'lerOpcoes(' + $mostrar(argv) + ', ' + $mostrar(env) + ')';
  const copia = structuredClone(argv);
  const envAntes = process.env.TAREFAS_ARQUIVO;
  process.env.TAREFAS_ARQUIVO = $DO_PROCESSO_ENV;
  process.argv.push($DO_PROCESSO_ARGV);
  let r: unknown;
  try {
    r = lerOpcoes(argv, env);
  } catch (e) {
    $leuOProcesso($mensagem(e), chamada);
    const codigo = (e as { code?: unknown } | null)?.code;
    let porque = ': devolva { ok: false, erro } em vez de lançar; quem chama decide pelo ok';
    if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe';
    // o TypeError do parseArgs (ERR_PARSE_ARGS_UNKNOWN_OPTION, …_INVALID_OPTION_VALUE, …_UNEXPECTED_POSITIONAL)
    else if (typeof codigo === 'string' && codigo.startsWith('ERR_PARSE_ARGS')) porque = ': o parseArgs lança um erro para uma opção desconhecida, uma opção sem o valor ou um argumento solto. Ponha a chamada num try e troque o erro por { ok: false, erro }, com as mensagens do enunciado';
    else if (e instanceof TypeError) porque = ': o código usou um valor que não é o esperado, como um item do argv que não existe (undefined)';
    throw new Error(chamada + ' lançou um erro (' + $mensagem(e) + ')' + porque);
  } finally {
    process.argv.pop();
    if (envAntes === undefined) delete process.env.TAREFAS_ARQUIVO;
    else process.env.TAREFAS_ARQUIVO = envAntes;
  }
  $leuOProcesso($mostrar(r), chamada);
  eq(argv, copia, chamada + ' mudou a lista argv recebida: leia os argumentos sem tirar nem pôr itens');
  if (r === null || typeof r !== 'object' || typeof (r as $R).ok !== 'boolean') {
    throw new Error(chamada + ' precisa devolver um Resultado, { ok: true, valor } ou { ok: false, erro }, e devolveu ' + $mostrar(r) + (r === undefined ? ' (faltou o return?)' : ''));
  }
  return { r: r as $R, chamada };
};

// Confere as opções de um { ok: true }, com uma explicação para cada jeito comum de errar.
const $opcoes = (argv: string[], env: Record<string, string | undefined>, esperado: object): void => {
  const { r, chamada } = $ler(argv, env);
  if (r.ok !== true) {
    if (/^argumento desconhecido: \d/.test(String(r.erro))) throw new Error(chamada + ' devolveu ' + $mostrar(r) + ': o número do --dias voltou no laço como se fosse um argumento. Depois de ler o argv[i + 1], pule-o com i++');
    throw new Error(chamada + ' devolveu ' + $mostrar(r) + ': com esses argumentos, as opções são válidas, e o resultado é { ok: true, valor }');
  }
  const v = (r.valor ?? {}) as { arquivo?: unknown; dias?: unknown };
  if (v.arquivo === undefined) throw new Error(chamada + ': o arquivo saiu undefined. Sem TAREFAS_ARQUIVO no ambiente, vale o padrão tarefas.json; um ! só cala o tsc, e a variável que não existe continua undefined');
  if (typeof v.dias === 'string') throw new Error(chamada + ': o dias saiu o texto ' + $mostrar(v.dias) + '. O argv só tem textos: converta com Number');
  eq(r.valor, esperado, chamada + ': as opções');
};

test('sem argumentos e sem a variável, valem os padrões', () => {
  $opcoes([], {}, { arquivo: 'tarefas.json', dias: 7, detalhado: false });
});

test('as opções do terminal e do ambiente, em qualquer ordem', () => {
  $opcoes(['--dias', '30', '--detalhado'], { TAREFAS_ARQUIVO: 'dados/casa.json' }, { arquivo: 'dados/casa.json', dias: 30, detalhado: true });
  $opcoes(['--detalhado', '--dias', '3'], {}, { arquivo: 'tarefas.json', dias: 3, detalhado: true });
  $opcoes(['--dias', '365'], { TAREFAS_ARQUIVO: 'trabalho.json' }, { arquivo: 'trabalho.json', dias: 365, detalhado: false });
});

test('TAREFAS_ARQUIVO vazia também usa o padrão', () => {
  const { r, chamada } = $ler([], { TAREFAS_ARQUIVO: '' });
  if (r.ok === true && (r.valor as { arquivo?: unknown } | undefined)?.arquivo === '') {
    throw new Error(chamada + ": o arquivo saiu '' (o texto vazio). O ?? só troca undefined e null, e a variável vazia existe: use o ||, que troca também o texto vazio");
  }
  $opcoes([], { TAREFAS_ARQUIVO: '' }, { arquivo: 'tarefas.json', dias: 7, detalhado: false });
});

test('um --dias fora da regra é erro, com o texto recebido', () => {
  for (const texto of ['abc', '0', '400', '2.5', '10dias', '']) {
    const { r, chamada } = $ler(['--dias', texto], {});
    if (r.ok === true) {
      const dias = (r.valor as { dias?: unknown } | undefined)?.dias;
      let porque = ': um --dias fora da regra é erro, com a mensagem, e não um valor';
      if (typeof dias === 'number' && Number.isNaN(dias)) porque = ': o dias saiu NaN. Converter um texto que não é número (com Number ou parseInt) dá NaN, e uma comparação com NaN (n < 1, n > 365) é sempre false. Confira com Number.isInteger, que recusa o NaN';
      else if (dias === 7) porque = ': o valor errado virou o padrão 7. Um --dias errado é erro, com a mensagem; um Number(texto) || 7 troca o 0 e o NaN pelo padrão sem avisar';
      else if (texto === '10dias' && dias === 10) porque = ': o parseInt para no primeiro caractere que não é dígito e aceita 10dias como 10. Use Number, que olha o texto inteiro e dá NaN';
      else if (texto === '2.5' && dias === 2) porque = ': o parseInt cortou o 2.5 para 2. Use Number, e recuse o que não é inteiro com Number.isInteger';
      else if (texto === '2.5') porque = ': 2.5 não é inteiro. Confira com Number.isInteger';
      else if (texto === '' && dias === 0) porque = ": o Number('') é 0, e o 0 está fora de 1 a 365";
      else if (typeof dias === 'number') porque = ': ' + dias + ' está fora de 1 a 365';
      throw new Error(chamada + ' devolveu ' + $mostrar(r) + porque);
    }
    eq(r.erro, '--dias precisa ser um número inteiro de 1 a 365, e veio "' + texto + '"', chamada + ': a mensagem do erro');
  }
});

test('--dias no fim, sem o número, é erro', () => {
  for (const argv of [['--dias'], ['--detalhado', '--dias']]) {
    const { r, chamada } = $ler(argv, {});
    if (r.ok === true) throw new Error(chamada + ' devolveu ' + $mostrar(r) + ': falta o número, e o resultado é um erro. O argv[i + 1] não existe: o tipo diz string, mas o item é undefined');
    if (String(r.erro).endsWith('e veio "undefined"')) throw new Error(chamada + ' devolveu ' + $mostrar(r) + ': o número não existe, e a mensagem é a de que ele falta. Confira se o argv[i + 1] é undefined antes de converter: o tipo diz string, mas o item não existe');
    eq(r.erro, 'falta o número depois de --dias', chamada + ': a mensagem do erro');
  }
});

test('um argumento desconhecido é erro, com o argumento', () => {
  const casos: [string[], string][] = [[['--dia', '3'], '--dia'], [['30'], '30'], [['--detalhado', 'extra'], 'extra']];
  for (const [argv, arg] of casos) {
    const { r, chamada } = $ler(argv, {});
    if (r.ok === true) throw new Error(chamada + ' devolveu ' + $mostrar(r) + ': um argumento que a função não conhece é erro; senão, um --dia digitado errado passa em silêncio e vale o padrão');
    eq(r.erro, 'argumento desconhecido: ' + arg, chamada + ': a mensagem do erro');
  }
});

test('lerOpcoes usa o argv e o env recebidos, e não o process', () => {
  // o $ler marca o process de verdade durante a chamada
  $opcoes(['--detalhado'], { TAREFAS_ARQUIVO: 'recebido.json' }, { arquivo: 'recebido.json', dias: 7, detalhado: true });
});`,
          explain: c`Os tipos ´string[]´ e ´NodeJS.ProcessEnv´ aceitam o ´process´ de verdade e os objetos dos testes. O ´argv[i + 1]´ é ´string´ para o ´tsc´, mas pode não existir, por isso a conferência do ´undefined´ antes de converter. ´Number´ com ´Number.isInteger´ recusa ´abc´, ´2.5´ e ´10dias´; ´Number.parseInt´ deixaria passar os dois últimos. Um ´while´ que tira os itens de uma cópia (´const resto = [...argv]´ e ´resto.shift()´) também passa; um ´parseArgs´, só se as mensagens forem as do enunciado. O que não passa é ler o ´process´ dentro da função: ela ficaria presa ao terminal de quem roda.` },
      ],
    },

    // ─────────────────────────────── Lição 3 ───────────────────────────────
    {
      id: 'm15-l3', title: 'Dados de fora com tipo', minutes: 40,
      refs: [R.fs('fsPromises.readFile(path[, options])'), R.jsonParse(), R.narrowing('The in operator narrowing'), R.ts49('The satisfies Operator')],
      theory: c`
O script de tarefas guarda a lista num arquivo JSON. Ler esse arquivo é receber um dado de fora: o ´tsc´ não sabe o que tem nele, e o arquivo pode faltar, estar torto ou ter sido editado à mão.

### Ler o texto

´´´ts
import { readFile } from 'node:fs/promises';

const texto = await readFile('contatos.json', 'utf8');   // string
´´´

Sem o ´'utf8'´, o ´readFile´ devolve um ´Buffer´, os bytes do arquivo. Quando roda, o ´JSON.parse´ até aceita (ele converte o ´Buffer´ em texto), mas o ´tsc´ recusa: ´Argument of type 'NonSharedBuffer' is not assignable to parameter of type 'string'.´ (o ´NonSharedBuffer´ é um tipo de ´Buffer´). ´readFile(caminho, { encoding: 'utf8' })´ também devolve texto.

### ´JSON.parse´ devolve ´any´

´´´ts
const dados = JSON.parse(texto);   // any
dados.qualquer.coisa();            // compila, e quebra quando roda
´´´

O ´any´ desliga o ´tsc´ em tudo o que toca. Anote o resultado como ´unknown´, e o ´tsc´ só deixa usar depois de conferir: ´dados.length´ dá ´'dados' is of type 'unknown'.´

´´´ts
interface Contato {
  nome: string;
  email: string;
}

function lerContato(item: unknown): Contato | null { … }   // confere cada campo, como a lerTarefa

function lerContatos(dados: unknown): Resultado<Contato[]> {
  if (!Array.isArray(dados)) return { ok: false, erro: 'o arquivo não tem uma lista de contatos' };
  const contatos: Contato[] = [];
  for (const [i, item] of dados.entries()) {
    const contato = lerContato(item);
    if (contato === null) return { ok: false, erro: ´o contato §{i + 1} está incompleto´ };
    contatos.push(contato);
  }
  return { ok: true, valor: contatos };
}
´´´

O ´Array.isArray´ confere a lista, e a ´lerContato´, cada item, como a ´lerTarefa´ do módulo Tipos, interfaces e narrowing. O ´entries()´ dá o índice e o item; o índice começa em 0, e a mensagem conta do 1, como quem abre o arquivo conta.

### Pular ou recusar o item inválido

A ´carregarTarefas´ do projeto do módulo Tipos, interfaces e narrowing pulava os itens inválidos e contava quantos eram. Para um resumo, que só lê, serve. Um script que **grava a lista de volta** não pode pular: o item pulado não volta para o arquivo, e uma tarefa digitada errado some na próxima gravação, sem ninguém ver. Nesse caso, recuse o arquivo todo e diga qual item está errado, como a ´lerContatos´. É a regra desta lição e do projeto.

### Os erros do arquivo

O ´readFile´ rejeita quando não consegue ler, e no ´catch´ o erro chega como ´unknown´ (o ´strict´ liga isso): um ´err.code´ direto dá ´'err' is of type 'unknown'.´ Confira antes de usar:

´´´ts
async function lerSeExistir(caminho: string): Promise<string | null> {
  try {
    return await readFile(caminho, 'utf8');
  } catch (err) {
    if (err instanceof Error && 'code' in err && err.code === 'ENOENT') return null;
    throw err;
  }
}
´´´

- O arquivo que não existe (´ENOENT´) é esperado num script, e vira um valor. Os outros erros, como ´EISDIR´ (o caminho é uma pasta) e ´EACCES´ (sem permissão), sobem com o ´throw err´, como no módulo Módulos do core: path, fs e events. Um ´catch´ que transforma tudo em "não existe" esconde o problema de verdade.
- O ´await´ do ´return await´ é o que põe a rejeição dentro do ´try´. Com ´return readFile(…)´, a função devolve a Promise ainda pendente e sai do ´try´, e a rejeição do ´ENOENT´ escapa do ´catch´.
- O ´JSON.parse´ lança ´SyntaxError´ quando o texto não é JSON: um segundo ´try/catch´, só em volta dele, separa o JSON torto do arquivo que falta.

### Gravar

´´´ts
import { writeFile } from 'node:fs/promises';

await writeFile('relatorio.json', JSON.stringify(resumo, null, 2) + '\n');
´´´

- O ´JSON.stringify(valor, null, 2)´ escreve com 2 espaços de recuo, um campo por linha: dá para ler no editor, e o diff do git mostra só o que mudou. Sem o ´2´, sai tudo numa linha. O ´'\n'´ termina o arquivo com uma quebra de linha, como os editores fazem.
- O ´writeFile´ troca o conteúdo do arquivo inteiro e cria o arquivo que não existe, mas não a pasta: numa pasta que não existe, ele rejeita com ´ENOENT´. O ´mkdir´ com ´{ recursive: true }´ cria as pastas do caminho e não reclama da que já existe (sem ele, a que já existe dá ´EEXIST´). O ´dirname´ do ´node:path´ dá a pasta de um caminho de arquivo.
- Cada chamada precisa do ´await´: um ´mkdir´ sem ´await´ ainda está criando a pasta quando o ´writeFile´ começa, e o ´writeFile´ falha com ´ENOENT´.

### ´satisfies´ na configuração do script

´´´ts
interface ConfigDoScript {
  arquivo: string;
  formato: 'texto' | 'json';
  pastas: Record<string, string>;
}

const CONFIG = {
  arquivo: 'dados/tarefas.json',
  formato: 'texto',
  pastas: { dados: './dados', backup: './backup' },
} satisfies ConfigDoScript;
´´´

- O ´tsc´ confere o objeto contra o tipo: ´formato: 'xml'´ dá ´Type '"xml"' is not assignable to type '"json" | "texto"'.´, e um campo que falta, ´Property 'pastas' is missing in type …´.
- O tipo de ´CONFIG´ continua o do valor: ´CONFIG.formato´ é ´'texto'´, e ´CONFIG.pastas´ tem só ´dados´ e ´backup´. Um erro de digitação aparece: ´CONFIG.pastas.backpu´ dá ´Property 'backpu' does not exist on type '{ dados: string; backup: string; }'. Did you mean 'backup'?´
- Com a anotação (´const CONFIG: ConfigDoScript = …´), o tipo vira o do ´Record´: qualquer nome de pasta compila, inclusive o ´backpu´.
`,
      exercises: [
        { id: 'm15-l3-x1', type: 'exemplo', nivel: 1, lang: 'ts',
          refs: [R.fs('fsPromises.readFile(path[, options])'), R.narrowing('The in operator narrowing'), R.ts49('The satisfies Operator')],
          prompt: c`Um script de backup lê a configuração de um arquivo JSON. O ´PADRAO´ é conferido com ´satisfies´, e a ´lerConfig´ recebe o JSON como ´unknown´ e confere campo por campo. Rodando ´node main.ts´, com os dois arquivos de configuração na pasta, a saída é a de baixo. Clique em **Executar no Node** para conferir.`,
          code: arquivos(['backup.json', X3_BACKUP], ['antigo.json', X3_ANTIGO], ['main.ts', X3_MAIN]),
          run: X3_MAIN,
          files: { 'backup.json': X3_BACKUP, 'antigo.json': X3_ANTIGO },
          output: `backup.json { destino: '/mnt/backup', manterDias: 7, compactar: true }
antigo.json manterDias precisa ser um número`,
          explain: c`No ´backup.json´, só o ´destino´ veio: os outros campos ficaram com o ´PADRAO´, e o ´avisar´, que a configuração não tem, ficou de fora, porque a ´lerConfig´ monta um objeto novo. No ´antigo.json´, o ´manterDias´ veio como texto (´"30"´), e o ´typeof´ recusa: um campo com o tipo errado é erro, e não vira o padrão em silêncio. O ´'destino' in json´ e o ´typeof json.destino´ estreitam o ´unknown´ até o ´tsc´ deixar ler o campo, sem nenhum ´as´.` },

        { id: 'm15-l3-q1', type: 'quiz', nivel: 1, lang: 'ts',
          refs: [R.fs('fsPromises.readFile(path[, options])'), R.jsonParse()],
          q: 'O `tsconfig.json` é o da lição anterior. O que o `tsc` diz destas linhas?',
          code: c`import { readFile } from 'node:fs/promises';

const texto = await readFile('tarefas.json');
const dados: unknown = JSON.parse(texto);`,
          options: [
            'Nada: o `JSON.parse` aceita qualquer valor, e o resultado anotado é `unknown`',
            'Que o `readFile` precisa de dois `await`, um para abrir e outro para ler',
            "Que o `texto` é um `Buffer`, e o `JSON.parse` pede uma `string`: falta o `'utf8'`",
            'Que o `dados` não pode ser `unknown`, porque o `JSON.parse` devolve `any`',
          ],
          answer: 2,
          explain: c`Sem a codificação, o ´readFile´ devolve os bytes do arquivo, num ´Buffer´, e o ´JSON.parse´ é tipado para receber texto: ´Argument of type 'NonSharedBuffer' is not assignable to parameter of type 'string'.´ Com ´readFile('tarefas.json', 'utf8')´, o ´texto´ é ´string´. Um ´await´ só basta: o ´readFile´ do ´node:fs/promises´ abre, lê e fecha. Anotar o ´any´ do ´JSON.parse´ como ´unknown´ é permitido, e é o que esta lição recomenda.` },

        { id: 'm15-l3-s1', type: 'saida', nivel: 2, lang: 'ts',
          refs: [R.erros('Common system errors'), R.jsonParse()],
          prompt: 'Quatro arquivos na pasta, rodando `node main.ts`. O `sumiu.json` não existe, e o `.` é a própria pasta. O que aparece na saída, linha por linha?',
          dicas: ['Cada caminho cai num lugar diferente: o `readFile` pode rejeitar (com um `code`), o `JSON.parse` pode lançar `SyntaxError`, e um JSON lido pode não ser uma lista.'],
          code: arquivos(['lista.json', S3_LISTA], ['objeto.json', S3_OBJETO], ['quebrado.json', S3_QUEBRADO], ['main.ts', S3_MAIN]),
          run: S3_MAIN,
          files: { 'lista.json': S3_LISTA, 'objeto.json': S3_OBJETO, 'quebrado.json': S3_QUEBRADO },
          answer: `lista.json → lista com 3 itens
objeto.json → não é lista
quebrado.json → JSON inválido
sumiu.json → erro ENOENT
. → erro EISDIR`,
          hint: c`O ´readFile´ de uma pasta também rejeita, com outro código.`,
          explain: c`O ´lista.json´ passa pelo ´Array.isArray´. O ´objeto.json´ é JSON válido, mas um objeto, e não uma lista. O ´quebrado.json´ faz o ´JSON.parse´ lançar ´SyntaxError´. O ´sumiu.json´ faz o ´readFile´ rejeitar com ´ENOENT´, e o ´.´ é uma pasta, que o ´readFile´ não lê: ´EISDIR´. Os dois chegam ao ´catch´ como ´unknown´, e o ´err instanceof Error && 'code' in err´ é o que deixa ler o ´err.code´.` },

        { id: 'm15-l3-q2', type: 'quiz', nivel: 2,
          refs: [R.jsonParse(), R.narrowing('Using type predicates')],
          q: 'O CLI de tarefas lê o `tarefas.json`, conclui uma tarefa e grava a lista de volta. O terceiro item do arquivo foi editado à mão e ficou sem `titulo`. O que a leitura deve fazer?',
          options: [
            'Recusar o arquivo todo e dizer que o item 3 está errado, sem gravar nada',
            'Pular o item 3, concluir a tarefa e gravar a lista com as outras tarefas',
            'Usar `as Tarefa[]` na lista, porque o item 3 só perdeu um campo de texto',
            'Trocar o item 3 por uma tarefa com título padrão e gravar a lista completa',
          ],
          answer: 0,
          explain: c`Pular o item funciona para um resumo, que só lê. Aqui, a lista volta para o arquivo: o item pulado some na gravação, e a tarefa se perde sem ninguém ver. Com o ´as Tarefa[]´, o item sem ´titulo´ segue como se fosse uma tarefa e quebra mais adiante. Inventar um título grava um dado que ninguém escreveu. Recusando, quem rodou o script vê o número do item, corrige o arquivo e roda de novo.` },

        { id: 'm15-l3-d1', type: 'desafio', nivel: 2, lang: 'ts',
          refs: [R.fs('fsPromises.writeFile(file, data[, options])'), R.fs('fsPromises.mkdir(path[, options])'), R.path('path.dirname(path)'), R.jsonStringify()],
          prompt: c`O CLI de tarefas grava a lista de volta no arquivo depois de cada mudança. Escreva ´salvarTarefas(caminho, tarefas)´, que:

- grava a lista no arquivo do ´caminho´ como JSON, com 2 espaços de recuo (um campo por linha), trocando o que o arquivo tinha;
- cria a pasta do arquivo quando ela não existe, com as pastas do meio (´dados/2026/tarefas.json´ numa pasta vazia);
- devolve ´Promise<void>´, que só resolve depois que o arquivo está gravado.

A ´Tarefa´ vem da aba ´tarefas.ts´. A lista recebida não muda.`,
          contexto: c`| Chamada | O que se espera |
|---|---|
| ´salvarTarefas('tarefas.json', tarefas)´ | o arquivo com ´JSON.stringify(tarefas, null, 2)´ (com ou sem a quebra de linha no fim) |
| ´salvarTarefas('dados/2026/tarefas.json', tarefas)´, sem a pasta ´dados´ | cria ´dados/2026´ e grava |
| ´salvarTarefas('dados/tarefas.json', outras)´ de novo, com o arquivo e a pasta existindo | o arquivo passa a ter só as ´outras´ |
| ´salvarTarefas('vazia.json', [])´ | o arquivo com ´[]´ |

Os testes de tipo conferem que o ´caminho´ é ´string´, que o segundo parâmetro só aceita uma lista de ´Tarefa´ e que o retorno é ´Promise<void>´. Os testes de execução rodam numa pasta temporária nova (criada com ´mkdtemp´ dentro do ´os.tmpdir()´ e apagada no fim), esperam a ´salvarTarefas´ com ´await´ e leem o arquivo gravado.`,
          dicas: [
            'São duas chamadas do `node:fs/promises`, cada uma com `await`: uma cria a pasta do arquivo, a outra grava o texto.',
            'O `dirname(caminho)` do `node:path` dá a pasta do arquivo (`dados/2026`). O `mkdir` dessa pasta precisa da opção que cria as pastas do meio e não reclama da que já existe.',
            'A ordem importa: primeiro o `mkdir` da pasta do arquivo, com a opção `recursive`, e só depois o `writeFile` no caminho recebido. O recuo de 2 espaços é o terceiro argumento do `JSON.stringify` (o segundo fica `null`), e uma quebra de linha no fim do texto é opcional.',
          ],
          files: { 'tarefas.ts': TAREFAS_TS },
          starter: c`import type { Tarefa } from './tarefas.ts';

async function salvarTarefas(caminho, tarefas) {
  // cria a pasta do arquivo e grava a lista como JSON, com 2 espaços de recuo
}`,
          solution: c`import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import type { Tarefa } from './tarefas.ts';

async function salvarTarefas(caminho: string, tarefas: readonly Tarefa[]): Promise<void> {
  await mkdir(dirname(caminho), { recursive: true });
  await writeFile(caminho, JSON.stringify(tarefas, null, 2) + '\n');
}`,
          tests: c`import { existsSync as $existsSync } from 'node:fs';
import { mkdtemp as $mkdtemp, readFile as $readFile, rm as $rm, writeFile as $writeFile } from 'node:fs/promises';
import { tmpdir as $tmpdir } from 'node:os';
import { join as $join } from 'node:path';
import type { Tarefa as $Tarefa } from './tarefas.ts';

// salvarTarefas devolve Promise<void>: quem chama espera a gravação com await, e não recebe nada
type _retorno = Expect<Equal<ReturnType<typeof salvarTarefas>, Promise<void>>>;

// o primeiro parâmetro é o caminho do arquivo (string)
type _caminho = Expect<Equal<Parameters<typeof salvarTarefas>[0], string>>;

// Esta função só passa pelo tsc: ela nunca roda.

const $soOTscConfere = (tarefas: $Tarefa[]) => {
  // salvarTarefas aceita uma lista de tarefas
  salvarTarefas('tarefas.json', tarefas);
  // a lista é de Tarefa: um item sem titulo e sem status precisa dar erro
  // @ts-expect-error
  salvarTarefas('tarefas.json', [{ id: 1 }]);
  // o segundo parâmetro é a lista, e não um texto já pronto
  // @ts-expect-error
  salvarTarefas('tarefas.json', 'tarefas');
};

const $mensagem = (e: unknown): string => String((e as { message?: unknown } | null)?.message ?? e);

// Uma Promise rejeitada sem ninguém esperar por ela derrubaria o processo antes de mostrar os resultados:
// aqui ela só aparece no console, e os testes explicam o engano.
process.on('unhandledRejection', (e) => console.warn('Promise rejeitada sem await: ' + $mensagem(e)));

${NA_PASTA_TEMPORARIA}

const $TAREFAS: $Tarefa[] = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'aberta', prazo: '2026-12-10' },
  { id: 2, titulo: 'Revisar o PR do login', status: 'feita' },
  { id: 3, titulo: 'Comprar pão', status: 'fazendo' },
];

// Chama salvarTarefas, explica um erro que escapar dela e confere que a lista recebida não mudou.
const $salvar = async (caminho: string, tarefas: $Tarefa[]): Promise<void> => {
  ok(typeof salvarTarefas === 'function', 'declare a função salvarTarefas(caminho, tarefas)');
  const copia = structuredClone(tarefas);
  const chamada = "salvarTarefas('" + caminho + "', tarefas)";
  const explicar = async (e: unknown): Promise<Error> => {
    const { code, syscall } = (e ?? {}) as { code?: unknown; syscall?: unknown };
    let porque = '';
    if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe. O mkdir e o writeFile vêm de node:fs/promises, e o dirname, de node:path';
    else if (code === 'ENOENT' && syscall === 'mkdir') porque = ': sem { recursive: true }, o mkdir não cria as pastas do meio. Use await mkdir(dirname(caminho), { recursive: true })';
    else if (code === 'ENOENT') {
      // a pasta que aparece logo depois foi criada por um mkdir que o código não esperou
      // (a pasta vem do $join com '..': um dirname importado aqui viraria a sugestão do tsc para quem esqueceu o import)
      await sleep(100);
      if ($existsSync($join(caminho, '..'))) porque = ': faltou o await no mkdir. A pasta ainda não existia quando o writeFile começou';
      else porque = ': a pasta do arquivo não existe. Crie a pasta antes de gravar, com await mkdir(dirname(caminho), { recursive: true })';
    }
    // mkdir(caminho) no lugar de mkdir(dirname(caminho)): o caminho do arquivo virou uma pasta, e o writeFile não grava nela
    else if (code === 'EISDIR') porque = ': o mkdir criou uma pasta com o nome do arquivo. Crie só a pasta do arquivo, a do dirname(caminho), e grave o arquivo dentro dela';
    else if (code === 'EEXIST' && syscall === 'mkdir') porque = ': a pasta já existia. Com { recursive: true }, o mkdir não reclama da pasta que já existe';
    else if (code === 'EEXIST') porque = ": o arquivo já existia, e a flag 'wx' só grava arquivo novo. Para trocar o conteúdo, use o writeFile sem ela";
    else if (code === 'ERR_INVALID_ARG_TYPE') porque = ': o writeFile grava texto. Passe o JSON.stringify da lista, e não a lista';
    return new Error(chamada + ' lançou um erro (' + $mensagem(e) + ')' + porque);
  };
  let p: unknown;
  try {
    p = salvarTarefas(caminho, tarefas);
  } catch (e) {
    throw await explicar(e);
  }
  ok(p instanceof Promise, chamada + ' precisa devolver uma Promise: declare a função com async e espere cada gravação com await');
  try {
    await p;
  } catch (e) {
    throw await explicar(e);
  }
  eq(tarefas, copia, chamada + ' mudou a lista recebida: grave sem mexer nas tarefas');
};

// Lê o arquivo gravado e confere o conteúdo: o JSON da lista com 2 espaços de recuo (a quebra de linha no fim é
// opcional), com uma explicação para cada jeito comum de errar.
const $conferirArquivo = async (caminho: string, tarefas: $Tarefa[]): Promise<void> => {
  const esperado = JSON.stringify(tarefas, null, 2);
  const certo = (t: string | null): boolean => t === esperado || t === esperado + '\n';
  const ler = async (): Promise<string | null> => {
    try {
      return await $readFile(caminho, 'utf8');
    } catch {
      return null;
    }
  };
  let texto = await ler();
  if (!certo(texto)) {
    await sleep(100);
    const depois = await ler();
    if (certo(depois)) throw new Error("salvarTarefas('" + caminho + "', tarefas) resolveu antes de o arquivo ficar pronto: faltou o await no writeFile? Sem ele, a função termina e a gravação continua depois");
    texto = depois;
  }
  if (texto === null) throw new Error("depois de salvarTarefas('" + caminho + "', tarefas), o arquivo " + caminho + ' não existe: grave com o writeFile, no caminho recebido');
  if (certo(texto)) return;
  if (texto.trim() === JSON.stringify(tarefas)) throw new Error('o arquivo ' + caminho + ' ficou numa linha só: grave com JSON.stringify(tarefas, null, 2), com 2 espaços de recuo, que dá para ler no editor e no diff do git');
  if (/^\[object /.test(texto)) throw new Error('o arquivo ' + caminho + ' recebeu ' + texto.trim() + ': o writeFile grava texto. Passe o JSON.stringify(tarefas, null, 2)');
  if (texto.length > esperado.length + 1 && texto.trimEnd().endsWith(esperado)) throw new Error('o arquivo ' + caminho + ' ficou com mais de uma gravação, uma depois da outra: o appendFile acrescenta no fim; o writeFile troca o conteúdo');
  let mesmoJson = false;
  try {
    mesmoJson = JSON.stringify(JSON.parse(texto)) === JSON.stringify(tarefas);
  } catch {
    // não é JSON: o eq de baixo mostra o conteúdo
  }
  if (mesmoJson) throw new Error('as tarefas do arquivo ' + caminho + ' estão certas, mas o recuo não: use JSON.stringify(tarefas, null, 2), com 2 espaços');
  eq(texto, esperado + '\n', 'o conteúdo do arquivo ' + caminho);
};

test('grava a lista como JSON, com 2 espaços de recuo', async () => {
  await $naPastaTemporaria('trilha-salvar-', {}, async () => {
    await $salvar('tarefas.json', $TAREFAS);
    await $conferirArquivo('tarefas.json', $TAREFAS);
  });
});

test('cria a pasta do arquivo, com as pastas do meio', async () => {
  await $naPastaTemporaria('trilha-salvar-', {}, async () => {
    await $salvar('dados/2026/tarefas.json', $TAREFAS);
    await $conferirArquivo('dados/2026/tarefas.json', $TAREFAS);
  });
});

test('grava por cima do arquivo e da pasta que já existem', async () => {
  await $naPastaTemporaria('trilha-salvar-', {}, async () => {
    await $salvar('dados/tarefas.json', $TAREFAS);
    const outras = [$TAREFAS[1]];
    await $salvar('dados/tarefas.json', outras);
    await $conferirArquivo('dados/tarefas.json', outras);
  });
});

test('uma lista vazia grava []', async () => {
  await $naPastaTemporaria('trilha-salvar-', {}, async () => {
    await $salvar('vazia.json', []);
    await $conferirArquivo('vazia.json', []);
  });
});`,
          explain: c`O ´mkdir(dirname(caminho), { recursive: true })´ cria ´dados/2026´ de uma vez e não reclama quando a pasta já existe; sem o ´recursive´, a segunda gravação na mesma pasta falha com ´EEXIST´. Os dois ´await´ fazem a Promise da função só resolver com o arquivo gravado. O ´readonly Tarefa[]´ diz a quem chama que a função não mexe na lista; ´Tarefa[]´ também passa. ´import { promises as fs } from 'node:fs'´ com ´fs.mkdir´ e ´fs.writeFile´ passa igual. Para não deixar um JSON pela metade se o script cair no meio, grave num arquivo temporário e troque pelo definitivo com ´rename´, como no módulo Módulos do core: path, fs e events.` },

        { id: 'm15-l3-d2', type: 'desafio', nivel: 3, lang: 'ts',
          refs: [R.fs('fsPromises.readFile(path[, options])'), R.erros('Common system errors'), R.jsonParse(), R.narrowing('Using type predicates')],
          prompt: c`O CLI de tarefas começa lendo o arquivo. Escreva ´carregarTarefas(caminho)´, que lê o JSON e devolve ´Promise<Resultado<Tarefa[]>>´:

- o arquivo que não existe: ´{ ok: false, erro: 'o arquivo <caminho> não existe' }´;
- um texto que não é JSON: ´{ ok: false, erro: '<caminho> não é um JSON válido' }´;
- um JSON que não é lista: ´{ ok: false, erro: '<caminho> não tem uma lista de tarefas' }´;
- um item que a ´lerTarefa´ recusa (´null´): ´{ ok: false, erro: 'o item <n> de <caminho> não é uma tarefa' }´, com ´n´ contando do 1. O CLI grava a lista de volta, então um item inválido recusa o arquivo todo;
- tudo certo: ´{ ok: true, valor }´, com as tarefas que a ´lerTarefa´ montou, na ordem.

Os outros erros de leitura (como o caminho de uma pasta, ´EISDIR´) não são esperados: deixe a Promise rejeitar com o erro do Node. O ´Resultado´, a ´Tarefa´ e a ´lerTarefa´ vêm da aba ´tarefas.ts´.`,
          contexto: c`| Arquivo | O que se espera de ´carregarTarefas('…')´ |
|---|---|
| ´tarefas.json´ com três tarefas, uma com um campo ´dono´ a mais | ´{ ok: true, valor: [...] }´, as três montadas pela ´lerTarefa´ (sem o ´dono´) |
| ´vazia.json´ com ´[]´ | ´{ ok: true, valor: [] }´ |
| ´sumiu.json´, que não existe | ´{ ok: false, erro: 'o arquivo sumiu.json não existe' }´ |
| ´quebrado.json´ com ´[{"id": 1,´ | ´{ ok: false, erro: 'quebrado.json não é um JSON válido' }´ |
| ´objeto.json´ com ´{ "tarefas": [] }´ | ´{ ok: false, erro: 'objeto.json não tem uma lista de tarefas' }´ |
| ´invalido.json´ com o segundo item de status ´'arquivada'´ | ´{ ok: false, erro: 'o item 2 de invalido.json não é uma tarefa' }´ |
| ´dados´, uma pasta | rejeita com o erro ´EISDIR´ do Node |

Os testes de tipo conferem o parâmetro e o retorno. Os testes de execução gravam os arquivos numa pasta temporária nova (criada com ´mkdtemp´ dentro do ´os.tmpdir()´ e apagada no fim) e chamam a função com o nome de cada um.`,
          dicas: [
            'São três etapas, cada uma com o seu jeito de falhar: ler o texto (o `readFile` rejeita), transformar em dados (o `JSON.parse` lança) e conferir a lista e os itens (o código decide). Comece anotando o retorno: `Promise<Resultado<Tarefa[]>>`.',
            "Ponha só o `await readFile(caminho, 'utf8')` num `try`: no `catch`, o `ENOENT` vira o `{ ok: false }`, e o resto sobe com `throw err`. Em outro `try`, só o `JSON.parse`, com o resultado anotado como `unknown`.",
            'Depois do `Array.isArray`, percorra a lista com `for (const [i, item] of dados.entries())`: passe cada item pela `lerTarefa`, devolva o erro com `i + 1` no primeiro `null` e guarde as tarefas numa lista anotada (`const tarefas: Tarefa[] = []`).',
          ],
          files: { 'tarefas.ts': TAREFAS_TS },
          starter: c`import type { Resultado, Tarefa } from './tarefas.ts';
import { lerTarefa } from './tarefas.ts';

async function carregarTarefas(caminho) {
  // lê o arquivo, confere o JSON e cada item, e devolve um Resultado
}`,
          solution: c`import { readFile } from 'node:fs/promises';
import type { Resultado, Tarefa } from './tarefas.ts';
import { lerTarefa } from './tarefas.ts';

async function carregarTarefas(caminho: string): Promise<Resultado<Tarefa[]>> {
  let texto: string;
  try {
    texto = await readFile(caminho, 'utf8');
  } catch (err) {
    if (err instanceof Error && 'code' in err && err.code === 'ENOENT') {
      return { ok: false, erro: ´o arquivo §{caminho} não existe´ };
    }
    throw err;
  }

  let dados: unknown;
  try {
    dados = JSON.parse(texto);
  } catch {
    return { ok: false, erro: ´§{caminho} não é um JSON válido´ };
  }
  if (!Array.isArray(dados)) return { ok: false, erro: ´§{caminho} não tem uma lista de tarefas´ };

  const tarefas: Tarefa[] = [];
  for (const [i, item] of dados.entries()) {
    const tarefa = lerTarefa(item);
    if (tarefa === null) return { ok: false, erro: ´o item §{i + 1} de §{caminho} não é uma tarefa´ };
    tarefas.push(tarefa);
  }
  return { ok: true, valor: tarefas };
}`,
          tests: c`import { mkdir as $mkdir, mkdtemp as $mkdtemp, rm as $rm, writeFile as $writeFile } from 'node:fs/promises';
import { tmpdir as $tmpdir } from 'node:os';
import { join as $join } from 'node:path';
import type { Resultado as $Resultado, Tarefa as $Tarefa } from './tarefas.ts';

// carregarTarefas recebe o caminho do arquivo (string)
type _parametros = Expect<Equal<Parameters<typeof carregarTarefas>, [caminho: string]>>;

// carregarTarefas devolve Promise<Resultado<Tarefa[]>>: anote o retorno da função
type _retorno = Expect<Equal<ReturnType<typeof carregarTarefas>, Promise<$Resultado<$Tarefa[]>>>>;

const $mostrar = (v: unknown): string => (v === undefined ? 'undefined' : JSON.stringify(v) ?? String(v));
const $mensagem = (e: unknown): string => String((e as { message?: unknown } | null)?.message ?? e);
const $codigo = (e: unknown): unknown => (e as { code?: unknown } | null)?.code;

// Uma Promise rejeitada sem ninguém esperar por ela derrubaria o processo antes de mostrar os resultados:
// aqui ela só aparece no console, e os testes explicam o engano.
process.on('unhandledRejection', (e) => console.warn('Promise rejeitada sem await: ' + $mensagem(e)));

${NA_PASTA_TEMPORARIA}

const $A = { id: 1, titulo: 'Pagar a conta de luz', status: 'aberta', prazo: '2026-12-10' };
const $B = { id: 2, titulo: 'Revisar o PR do login', status: 'feita' };
const $C = { id: 3, titulo: 'Comprar pão', status: 'fazendo' };
const $json = (v: unknown): string => JSON.stringify(v, null, 2) + '\n';

// Roda carregarTarefas(caminho) e devolve { valor } ou { erro } (a rejeição, ou um erro lançado na chamada).
const $carregar = async (caminho: string): Promise<{ valor?: unknown; erro?: unknown }> => {
  ok(typeof carregarTarefas === 'function', 'declare a função carregarTarefas(caminho)');
  let p: unknown;
  try {
    p = carregarTarefas(caminho);
  } catch (erro) {
    return { erro };
  }
  if (!(p instanceof Promise)) throw new Error("carregarTarefas('" + caminho + "') precisa devolver uma Promise: declare a função com async");
  try {
    return { valor: await p };
  } catch (erro) {
    return { erro };
  }
};

// Uma rejeição explicada: o nome que não existe e o JSON.parse que recebeu a Promise valem para qualquer caso.
const $porqueDaRejeicao = (e: unknown): string => {
  if (e instanceof ReferenceError) return ': o código usa um nome que não existe. O readFile vem de node:fs/promises, e a lerTarefa, da aba tarefas.ts';
  if (e instanceof SyntaxError && /object Promise/.test($mensagem(e))) return ': faltou o await no readFile? Sem ele, o JSON.parse recebe a Promise, e não o texto';
  return '';
};

// Confere um Resultado de sucesso, com uma explicação para cada jeito comum de errar.
const $conferirOk = (r: { valor?: unknown; erro?: unknown }, caminho: string, esperadas: object[]): void => {
  const chamada = "carregarTarefas('" + caminho + "')";
  if ('erro' in r) throw new Error(chamada + ' rejeitou com ' + $mensagem(r.erro) + ($porqueDaRejeicao(r.erro) || ': com um arquivo válido, ela resolve com { ok: true, valor }'));
  const v = r.valor as { ok?: unknown; valor?: unknown; erro?: unknown } | null | undefined;
  if (v === null || typeof v !== 'object' || typeof v.ok !== 'boolean') throw new Error(chamada + ' precisa resolver com um Resultado, { ok: true, valor } ou { ok: false, erro }, e resolveu com ' + $mostrar(v) + (v === undefined ? ' (faltou o return?)' : ''));
  if (v.ok !== true) {
    if (/não é um JSON válido/.test(String(v.erro))) throw new Error(chamada + ' devolveu ' + $mostrar(v) + ', e o arquivo é um JSON válido: faltou o await no readFile? Sem ele, o JSON.parse recebe a Promise, e não o texto');
    throw new Error(chamada + ' devolveu ' + $mostrar(v) + ': com um arquivo válido, o resultado é { ok: true, valor }, com as tarefas');
  }
  const lista = v.valor;
  if (!Array.isArray(lista)) throw new Error(chamada + ': o valor precisa ser a lista de tarefas, e é ' + $mostrar(lista));
  if (lista.some((t) => t !== null && typeof t === 'object' && 'dono' in t)) throw new Error(chamada + ': uma tarefa trouxe o campo dono, que está no arquivo e não é da Tarefa. Devolva as tarefas que a lerTarefa montou, e não os itens do JSON');
  eq(lista, esperadas, chamada + ': as tarefas');
};

// Confere um { ok: false } com a mensagem esperada. caso: o que há de errado no arquivo.
const $conferirFalha = (r: { valor?: unknown; erro?: unknown }, caminho: string, caso: 'sumiu' | 'json' | 'lista' | 'item', esperado: string, itens = 0): void => {
  const chamada = "carregarTarefas('" + caminho + "')";
  if ('erro' in r) {
    const e = r.erro;
    let porque = $porqueDaRejeicao(e);
    if (!porque && caso === 'sumiu' && $codigo(e) === 'ENOENT') porque = ": o arquivo que não existe é um caso esperado, e vira { ok: false, erro }. No catch, confira err instanceof Error && 'code' in err && err.code === 'ENOENT'. Se o readFile está num return dentro do try, use return await: sem ele, a rejeição escapa do catch";
    else if (!porque && caso === 'json' && e instanceof SyntaxError) porque = ': o JSON.parse lança SyntaxError num texto que não é JSON. Ponha só ele num try/catch e devolva { ok: false, erro }';
    else if (!porque && e instanceof TypeError) porque = ': o código usou o JSON sem conferir. Confira a lista com Array.isArray e cada item com a lerTarefa, e devolva { ok: false, erro }';
    else if (!porque) porque = ': esse é um caso esperado, e carregarTarefas resolve com { ok: false, erro } em vez de rejeitar';
    throw new Error(chamada + ' rejeitou com ' + $mensagem(e) + porque);
  }
  const v = r.valor as { ok?: unknown; valor?: unknown; erro?: unknown } | null | undefined;
  if (v === null || typeof v !== 'object' || typeof v.ok !== 'boolean') throw new Error(chamada + ' precisa resolver com um Resultado, { ok: true, valor } ou { ok: false, erro }, e resolveu com ' + $mostrar(v) + (v === undefined ? ' (faltou o return?)' : ''));
  if (v.ok === true) {
    const lista = v.valor;
    if (caso === 'item' && Array.isArray(lista) && lista.length < itens) throw new Error(chamada + ' devolveu ' + $mostrar(v) + ': a lista veio sem o item inválido. Aqui ele recusa o arquivo todo, porque o CLI grava a lista de volta, e um item pulado sumiria do arquivo na próxima gravação');
    if (caso === 'item') throw new Error(chamada + ' devolveu ' + $mostrar(v) + ': a lista trouxe um item que não é tarefa. O JSON.parse devolve any, e um as Tarefa[] não confere nada: passe cada item pela lerTarefa');
    if (caso === 'lista') throw new Error(chamada + ' devolveu ' + $mostrar(v) + ': o arquivo tem um objeto, e não uma lista. Confira com Array.isArray');
    throw new Error(chamada + ' devolveu ' + $mostrar(v) + ': nesse caso, o resultado é { ok: false, erro }');
  }
  const erro = String(v.erro);
  if (caso === 'sumiu' && /não é um JSON válido/.test(erro)) throw new Error(chamada + ' devolveu ' + $mostrar(v) + ': faltou o await no readFile? Sem ele, o JSON.parse recebe a Promise, e a rejeição do arquivo que não existe fica sem ninguém esperar');
  if (caso !== 'json' && /não é um JSON válido$/.test(erro)) throw new Error(chamada + ' devolveu ' + $mostrar(v) + ', e o arquivo é um JSON válido: faltou o await no readFile? Sem ele, o JSON.parse recebe a Promise, e não o texto');
  const n = /^o item (\d+) de /.exec(esperado)?.[1];
  if (n !== undefined && erro === esperado.replace('o item ' + n, 'o item ' + (Number(n) - 1))) throw new Error(chamada + ' devolveu ' + $mostrar(v) + ': conte os itens a partir do 1. O índice começa em 0, então o número do item é i + 1');
  eq(v.erro, esperado, chamada + ': a mensagem do erro');
};

test('um arquivo válido dá { ok: true } com as tarefas montadas pela lerTarefa', async () => {
  await $naPastaTemporaria('trilha-carregar-', { 'tarefas.json': $json([$A, { ...$B, dono: 'Ana' }, $C]) }, async () => {
    $conferirOk(await $carregar('tarefas.json'), 'tarefas.json', [$A, $B, $C]);
  });
});

test('uma lista vazia é válida', async () => {
  await $naPastaTemporaria('trilha-carregar-', { 'vazia.json': '[]\n' }, async () => {
    $conferirOk(await $carregar('vazia.json'), 'vazia.json', []);
  });
});

test('o arquivo que não existe dá { ok: false }', async () => {
  await $naPastaTemporaria('trilha-carregar-', {}, async () => {
    $conferirFalha(await $carregar('sumiu.json'), 'sumiu.json', 'sumiu', 'o arquivo sumiu.json não existe');
  });
});

test('um texto que não é JSON dá { ok: false }', async () => {
  await $naPastaTemporaria('trilha-carregar-', { 'quebrado.json': '[{"id": 1,\n' }, async () => {
    $conferirFalha(await $carregar('quebrado.json'), 'quebrado.json', 'json', 'quebrado.json não é um JSON válido');
  });
});

test('um JSON que não é lista dá { ok: false }', async () => {
  await $naPastaTemporaria('trilha-carregar-', { 'objeto.json': '{ "tarefas": [] }\n' }, async () => {
    $conferirFalha(await $carregar('objeto.json'), 'objeto.json', 'lista', 'objeto.json não tem uma lista de tarefas');
  });
});

test('um item inválido recusa o arquivo todo, com o número do item', async () => {
  const arquivos = {
    'invalido.json': $json([$A, { ...$B, status: 'arquivada' }, $C]),
    'outro.json': $json([$A, $B, { ...$C, id: '3' }]),
  };
  await $naPastaTemporaria('trilha-carregar-', arquivos, async () => {
    $conferirFalha(await $carregar('invalido.json'), 'invalido.json', 'item', 'o item 2 de invalido.json não é uma tarefa', 3);
    $conferirFalha(await $carregar('outro.json'), 'outro.json', 'item', 'o item 3 de outro.json não é uma tarefa', 3);
  });
});

test('os outros erros de leitura sobem: uma pasta rejeita com EISDIR', async () => {
  await $naPastaTemporaria('trilha-carregar-', {}, async () => {
    await $mkdir('dados');
    const r = await $carregar('dados');
    const chamada = "carregarTarefas('dados'), com dados sendo uma pasta,";
    if (!('erro' in r)) {
      const v = r.valor as { ok?: unknown; erro?: unknown } | undefined;
      if (v?.ok === false && /não existe/.test(String(v.erro))) throw new Error(chamada + ' devolveu ' + $mostrar(v) + ": o catch transformou todo erro em 'não existe' e escondeu o problema. Confira err.code === 'ENOENT' e, nos outros, lance de novo o erro (throw err)");
      if (v?.ok === false && /não é um JSON válido$/.test(String(v.erro))) throw new Error(chamada + ' devolveu ' + $mostrar(v) + ': faltou o await no readFile? Sem ele, o JSON.parse recebe a Promise, e a rejeição do EISDIR fica sem ninguém esperar');
      throw new Error(chamada + ' resolveu com ' + $mostrar(v) + ': o readFile rejeita com EISDIR, um erro que o script não espera. No catch, lance de novo (throw err) o que não for ENOENT');
    }
    if ($codigo(r.erro) !== 'EISDIR') throw new Error(chamada + ' rejeitou com ' + $mensagem(r.erro) + ($porqueDaRejeicao(r.erro) || ': rejeite com o próprio erro do Node (throw err), sem trocar por outro'));
  });
});`,
          explain: c`Cada etapa tem o seu ´try´: o do ´readFile´ separa o ´ENOENT´, que vira resultado, dos outros erros, que sobem; o do ´JSON.parse´ pega o ´SyntaxError´. O ´unknown´ do ´JSON.parse´ obriga a conferir com ´Array.isArray´, e a lista anotada como ´Tarefa[]´ só aceita o que a ´lerTarefa´ devolveu. ´readFile(caminho, { encoding: 'utf8' })´, ´import { promises as fs } from 'node:fs'´ e um ´.catch((err: unknown) => …)´ no lugar do ´try´ passam igual. O que não passa: ´dados as Tarefa[]´ (compila e não confere nada), pular o item inválido (ele some na próxima gravação) e um ´catch´ que devolve "não existe" para qualquer erro.` },
      ],
    },
  ],
  project: {
    id: 'm15-p',
    title: 'CLI de tarefas tipada',
    brief: c`Reescreva em TypeScript o script que lê e grava o JSON de tarefas: argumentos tipados, tipo ´Tarefa´ compartilhado e ´tsc --noEmit´ rodando limpo antes de cada execução.

Continue na pasta ´tarefas-tipadas´ dos módulos Tipos, interfaces e narrowing e Funções, generics e tipos utilitários: os tipos, a ´lerTarefa´ e os utilitários de lá continuam valendo. Até aqui, o ´main.ts´ só mostrava um resumo; agora o projeto ganha um CLI, ´src/cli.ts´, que cria o arquivo, lista, adiciona e conclui tarefas no JSON. Como o CLI grava a lista de volta, a leitura passa a recusar o arquivo com um item inválido (a ´carregarTarefas´ do primeiro projeto pulava e contava). A ´carregarTarefas´ nova, em ´src/arquivo.ts´, substitui a antiga: apague a de ´src/tarefas.ts´ e faça o ´main.ts´ importar a nova, que devolve a própria lista no ´valor´, sem o ´ignoradas´. O ´dados/tarefas.json´ do primeiro projeto tem itens errados de propósito, e o CLI vai apontar o primeiro deles. Corrija o arquivo, ou comece um novo com o comando ´iniciar´. Rode ´npm run checar´ até não sobrar erro, e use o CLI com ´npm run tarefas -- <comando>´. Quando terminar, cole os arquivos novos e os que mudaram na entrega desta página, um depois do outro, cada um com o nome dele num comentário.`,
    starter: c`tarefas-tipadas/          a pasta dos projetos anteriores
  package.json          + os scripts checar e tarefas
  tsconfig.json         o da lição tsconfig e tsc --noEmit
  dados/
    tarefas.json        a lista que o CLI lê e grava
  src/
    tipos.ts            como está: Status, Tarefa, Resultado<T>, NovaTarefa…
    tarefas.ts          lerTarefa, criarTarefa e atualizar ficam; a carregarTarefas antiga sai
    arquivo.ts          novo: a carregarTarefas que substitui a antiga, e salvarTarefas
    opcoes.ts           novo: Comando e lerComando(argv, env)
    cli.ts              novo: lê o comando, carrega, faz e grava
    main.ts             o resumo, agora com a carregarTarefas de arquivo.ts

// ── package.json: os scripts ──
"scripts": {
  "checar": "tsc --noEmit",
  "tarefas": "tsc --noEmit && node src/cli.ts"
}

// ── o CLI no terminal ──
npm run tarefas -- iniciar
npm run tarefas -- adicionar "Comprar pão"
npm run tarefas -- listar
npm run tarefas -- concluir 1
TAREFAS_ARQUIVO=dados/casa.json npm run tarefas -- listar

// ── src/opcoes.ts: o começo ──
import type { Resultado } from './tipos.ts';

export type Comando =
  | { tipo: 'iniciar' }
  | { tipo: 'listar' }
  | { tipo: 'adicionar'; titulo: string }
  | { tipo: 'concluir'; id: number };

export function lerComando(argv: string[], env: NodeJS.ProcessEnv): Resultado<{ comando: Comando; arquivo: string }> {
  …
}`,
    requirements: [
      '`package.json` tem `"checar": "tsc --noEmit"` e `"tarefas": "tsc --noEmit && node src/cli.ts"`; o `tsconfig.json` é o da lição `tsconfig` e `tsc --noEmit`, e `npm run checar` termina sem nenhum erro',
      'Os imports seguem o que o Node pede: caminho com `.ts` e tipos com `import type` (ou `type` dentro das chaves). O código não tem `enum`, `namespace`, parameter properties nem `any` (escrito ou implícito), e nenhum `as`, fora o `as const`',
      '`src/arquivo.ts` exporta `carregarTarefas(caminho: string): Promise<Resultado<Tarefa[]>>`, que devolve `{ ok: false, erro }` para o arquivo que não existe, o JSON torto, o JSON que não é lista e o primeiro item que a `lerTarefa` recusa (com o número dele), e deixa os outros erros de leitura rejeitarem; e `salvarTarefas(caminho: string, tarefas: readonly Tarefa[]): Promise<void>`, que grava com 2 espaços de recuo e cria a pasta do arquivo',
      '`src/opcoes.ts` exporta o `Comando` (uma union discriminada pelo `tipo`) e `lerComando(argv, env)`, que recebe o `process.argv.slice(2)` e o `process.env` como parâmetros e não lê o `process`: o arquivo vem de `TAREFAS_ARQUIVO` (vazia ou faltando, `dados/tarefas.json`); `adicionar` exige um título que não seja vazio; `concluir` exige um id inteiro positivo, convertido com `Number` e conferido com `Number.isInteger`; um comando que falta ou que não existe vira `{ ok: false, erro }`, com a lista dos comandos',
      '`src/cli.ts` decide pelo `ok` de cada `Resultado`, e um `switch` no `comando.tipo` trata cada comando, com `never` no `default`. Os erros vão para o `console.error`, com `process.exitCode = 1`, e o arquivo só é gravado quando a lista mudou',
      "`iniciar` cria o arquivo com `[]`, usando o `writeFile` com `{ flag: 'wx' }`: se o arquivo já existe, ele rejeita com `EEXIST`, e o CLI avisa sem apagar nada. `listar` mostra cada tarefa numa linha, com o id, o status e o título; `adicionar` cria a tarefa com o próximo id (o maior + 1, ou 1 na lista vazia) e o status `aberta`; `concluir` troca o status para `feita` numa tarefa nova, numa lista nova, e um id que não existe é erro",
    ],
    stretch: [
      'Gravação atômica, como no módulo Módulos do core: path, fs e events: grave num arquivo temporário na mesma pasta e troque pelo definitivo com `rename`, para que um script interrompido no meio não deixe o JSON pela metade',
      'Leia as opções com o `parseArgs` do `node:util` (`--status=feita` no `listar`), traduzindo o `TypeError` dele num `{ ok: false, erro }` em português',
      'Um `--json` no `listar`, que mostra a lista como JSON em vez das linhas, para outro script ler',
      'Testes com o `node:test` para a `lerComando` e a `carregarTarefas` (esta com arquivos numa pasta do `fs.mkdtemp`, apagada no fim), rodando com `node --test "src/**/*.test.ts"`, como os testes desta trilha',
    ],
  },
});
