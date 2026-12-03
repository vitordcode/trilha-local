// Conferido em 2026-12-03: MDN (Módulos JavaScript, import, export, import() e o objeto do módulo, try...catch e
// finally, throw, Error, Error: cause, extends, super, constructor com a ValidationError, instanceof, Usando promises,
// Promise.prototype.catch(), evento unhandledrejection, console.error, Object.groupBy) e a documentação do Vite
// (resolve.extensions: o Vite completa a extensão que falta no import).
// Conferido no Node 24.22:
// - o import é uma ligação: um push no array importado aparece em quem importou, um `export let` mudado pelo dono
//   aparece novo, e reatribuir o nome importado lança "TypeError: Assignment to constant variable.";
// - import sem chaves de um arquivo sem default, ou com um nome que não existe, para antes de rodar com
//   "SyntaxError: The requested module './tarefas.js' does not provide an export named 'default'" (ou 'tarefa');
//   sem a extensão, "Error [ERR_MODULE_NOT_FOUND]: Cannot find module '…/tarefas' … Did you mean to import
//   "./tarefas.js"?"; `import { pendentes, default }` é "SyntaxError: Unexpected reserved word", e
//   `import pendentes, resumo from` é "SyntaxError: Unexpected token ','";
// - import() devolve o objeto do módulo (o mesmo nas duas chamadas), roda o arquivo só na primeira, e um arquivo que
//   não existe rejeita com code 'ERR_MODULE_NOT_FOUND'; './relatorios/../tarefas.js' carrega ./tarefas.js;
// - JSON.parse('{ tema: escuro }') lança "SyntaxError: Expected property name or '}' in JSON at position 2 (line 1
//   column 3)"; console.log de um Error com cause mostra o original como "[cause]: …";
// - this antes do super lança "ReferenceError: Must call super constructor in derived class before accessing 'this' or
//   returning from derived constructor"; sem this.name, o erro continua "Error"; o campo de classe name também vale;
// - throw 'texto': o catch recebe uma string, sem message, name nem stack; '10' >= 0 é true;
// - uma Promise rejeitada sem await nem catch: o Node escreve o que vem depois na mesma rodada, termina com o erro e
//   o código 1, e um setTimeout agendado não roda; return sem await dentro de try deixa a rejeição escapar do catch.
import { c, defineModule } from '../../helpers.ts';
import { js, mdn } from '../../refs.ts';

const R = {
  // Lição 1
  modulos: mdn('Web/JavaScript/Guide/Modules', 'Módulos JavaScript'),
  import: js('Statements/import', 'import'),
  importEn: js('Statements/import', 'import, com o import que só o dono muda (inglês)', 'en-US'),
  export: js('Statements/export', 'export'),
  groupBy: js('Global_Objects/Object/groupBy', 'Object.groupBy() (inglês)', 'en-US'),
  filter: js('Global_Objects/Array/filter', 'Array.prototype.filter()'),
  // Lição 2
  tryCatch: js('Statements/try...catch', 'try...catch'),
  throw: js('Statements/throw', 'throw'),
  error: js('Global_Objects/Error', 'Error'),
  cause: js('Global_Objects/Error/cause', 'Error: cause'),
  extends: js('Classes/extends', 'extends'),
  super: js('Operators/super', 'super'),
  instanceof: js('Operators/instanceof', 'instanceof'),
  controleDeFluxo: mdn('Web/JavaScript/Guide/Control_flow_and_error_handling', 'Controle de fluxo e manipulação de erro'),
  trim: js('Global_Objects/String/trim', 'String.prototype.trim()'),
  includes: js('Global_Objects/Array/includes', 'Array.prototype.includes()'),
  // Lição 3
  await: js('Operators/await', 'await'),
  usandoPromises: mdn('Web/JavaScript/Guide/Using_promises', 'Usando promises'),
  promiseCatch: js('Global_Objects/Promise/catch', 'Promise.prototype.catch()'),
  importDinamico: js('Operators/import', 'import() (inglês)', 'en-US'),
  rejeicaoSolta: mdn('Web/API/Window/unhandledrejection_event', 'Window: evento unhandledrejection (inglês)', 'en-US'),
  consoleError: mdn('Web/API/console/error_static', 'console.error()'),
  hasOwn: js('Global_Objects/Object/hasOwn', 'Object.hasOwn()'),
};

// Código mostrado de um exemplo com vários arquivos: cada um com o nome no topo, na ordem dada.
const arquivos = (...lista: [string, string][]): string => lista.map(([nome, codigo]) => `// ── ${nome} ──\n${codigo}`).join('\n\n');

// ─────────────────────────── Arquivos dos exercícios ───────────────────────────

// Lição 1, exemplo: um projeto pequeno em quatro arquivos.
const X1_TAREFAS = c`export const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente', categoria: 'casa' },
  { id: 2, titulo: 'Revisar o PR do login', status: 'feita', categoria: 'trabalho' },
  { id: 3, titulo: 'Comprar pão', status: 'pendente', categoria: 'casa' },
  { id: 4, titulo: 'Enviar o relatório', status: 'feita', categoria: 'trabalho' },
];`;
const X1_FILTROS = c`const ehPendente = (t) => t.status === 'pendente';

export function pendentes(tarefas) {
  return tarefas.filter(ehPendente);
}

export function daCategoria(tarefas, categoria) {
  return tarefas.filter((t) => t.categoria === categoria);
}`;
const X1_RESUMO = c`import { pendentes } from './filtros.js';

export default function resumo(tarefas) {
  return ´§{tarefas.length} tarefas, §{pendentes(tarefas).length} pendentes´;
}`;
const X1_MAIN = c`import { tarefas } from './tarefas.js';
import { pendentes } from './filtros.js';
import * as filtros from './filtros.js';
import montarResumo from './resumo.js';

console.log(pendentes(tarefas).map((t) => t.titulo));
console.log(filtros.daCategoria(tarefas, 'casa').length);
console.log(montarResumo(tarefas));`;

// Lição 1, saída: o import não copia.
const S1_TAREFAS = c`export const tarefas = [{ titulo: 'Pagar a conta de luz' }];
export let total = tarefas.length;

export function adicionar(titulo) {
  tarefas.push({ titulo });
  total = tarefas.length;
}`;
const S1_MAIN = c`import { tarefas, total, adicionar } from './tarefas.js';
import * as dados from './tarefas.js';

const copia = [...tarefas];
adicionar('Comprar pão');

console.log(tarefas.length, copia.length);
console.log(total, dados.total);
console.log(dados.tarefas === tarefas);`;

// Os dados do app nos desafios da lição 1 e da lição 3.
const TAREFAS_JS = c`// tarefas.js: os dados do app, num arquivo só deles
export const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', status: 'pendente', categoria: 'casa' },
  { id: 2, titulo: 'Revisar o PR do login', status: 'feita', categoria: 'trabalho' },
  { id: 3, titulo: 'Ler o capítulo de módulos', status: 'pendente', categoria: 'estudos' },
  { id: 4, titulo: 'Comprar pão', status: 'pendente', categoria: 'casa' },
  { id: 5, titulo: 'Enviar o relatório', status: 'feita', categoria: 'trabalho' },
];
`;

// A ValidationError e a validarTarefa da lição 2 (a solução do primeiro desafio dela).
const VALIDATION_ERROR = c`class ValidationError extends Error {
  constructor(mensagem, campo) {
    super(mensagem);
    this.name = 'ValidationError';
    this.campo = campo;
  }
}`;
const VALIDAR_TAREFA = c`function validarTarefa(dados) {
  if (typeof dados.titulo !== 'string' || dados.titulo.trim() === '') {
    throw new ValidationError('o título é obrigatório', 'titulo');
  }
  if (!['casa', 'trabalho', 'estudos'].includes(dados.categoria)) {
    throw new ValidationError('a categoria precisa ser casa, trabalho ou estudos', 'categoria');
  }
  if (dados.minutos !== undefined && !(typeof dados.minutos === 'number' && dados.minutos >= 0)) {
    throw new ValidationError('minutos precisa ser um número maior ou igual a zero', 'minutos');
  }
}`;

// Lição 2, segundo desafio: o banco que pode falhar.
const BANCO_JS = c`// banco.js: finge o banco de dados do app
let proximoId = 1;
let proximaFalha = null;

// As tarefas gravadas até agora.
export const gravadas = [];

// Grava a tarefa e devolve uma cópia com o id que o banco criou.
// Quando o banco falha, lança o erro técnico dele.
export function gravar(tarefa) {
  if (proximaFalha) {
    const erro = proximaFalha;
    proximaFalha = null;
    throw erro;
  }
  const gravada = { id: proximoId++, ...tarefa };
  gravadas.push(gravada);
  return gravada;
}

// Para os testes: faz o próximo gravar() lançar este erro (null desfaz).
export function falharNaProxima(erro) {
  proximaFalha = erro;
}
`;

// Lição 3, saída: um relatório carregado com import().
const S3_RELATORIO = c`console.log('carregando relatorio.js');

export const titulo = 'Resumo';

export default function gerar(tarefas) {
  return tarefas.length + ' tarefas';
}`;
const S3_MAIN = c`console.log('início');
const tarefas = ['Pagar a conta de luz', 'Comprar pão'];

const modulo = await import('./relatorio.js');
console.log(modulo.titulo, modulo.default(tarefas));

const deNovo = await import('./relatorio.js');
console.log(deNovo === modulo);

try {
  await import('./mensal.js');
} catch (erro) {
  console.log(erro.code);
}`;

// Lição 3, primeiro desafio: os relatórios carregados sob demanda.
const ERROS_SO_VALIDACAO = c`// erros.js: a ValidationError da lição 2, agora num arquivo só dela
export ${VALIDATION_ERROR}
`;
const RELATORIO_RESUMO = c`// relatorios/resumo.js: quantas tarefas há e quantas estão pendentes
// Anota que este arquivo rodou: os testes conferem que ele só carrega quando é pedido.
(globalThis.relatoriosCarregados ??= []).push('resumo');

export default function resumo(tarefas) {
  const pendentes = tarefas.filter((t) => t.status === 'pendente').length;
  return ´§{tarefas.length} tarefas, §{pendentes} pendentes´;
}
`;
const RELATORIO_CATEGORIAS = c`// relatorios/categorias.js: quantas tarefas há em cada categoria
// Anota que este arquivo rodou: os testes conferem que ele só carrega quando é pedido.
(globalThis.relatoriosCarregados ??= []).push('categorias');

export default function categorias(tarefas) {
  const contagem = {};
  for (const t of tarefas) contagem[t.categoria] = (contagem[t.categoria] ?? 0) + 1;
  return Object.entries(contagem).map(([categoria, n]) => ´§{categoria}: §{n}´).join(' · ');
}
`;

// Lição 3, segundo desafio: os erros do app, a validação e a API.
const ERROS_DO_APP = c`// erros.js: os erros do app, cada um com o que a tela precisa para explicar a falha
export ${VALIDATION_ERROR}

// A API respondeu, mas com um status de erro (400, 500...).
export class HttpError extends Error {
  constructor(status, caminho) {
    super(´§{caminho} respondeu §{status}´);
    this.name = 'HttpError';
    this.status = status;
  }
}

// O pedido nem chegou à API: sem rede, servidor fora do ar.
export class NetworkError extends Error {
  constructor(caminho, opcoes) {
    super(´sem conexão ao pedir §{caminho}´, opcoes);
    this.name = 'NetworkError';
  }
}
`;
const VALIDAR_JS = c`// validar.js: a validarTarefa da lição 2, agora num arquivo só dela
import { ValidationError } from './erros.js';

export ${VALIDAR_TAREFA}
`;
const API_JS = c`// api.js: fala com a API e traduz as falhas para os erros de ./erros.js
import { HttpError, NetworkError } from './erros.js';

async function pedir(caminho, opcoes) {
  let resposta;
  try {
    resposta = await fetch(caminho, opcoes);
  } catch (erro) {
    throw new NetworkError(caminho, { cause: erro });
  }
  if (!resposta.ok) throw new HttpError(resposta.status, caminho);
  return resposta.json();
}

// POST /tarefas: devolve a tarefa que a API criou, com id e status.
export function criarTarefa(dados) {
  return pedir('/tarefas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  });
}
`;

export default defineModule({
  id: 'js-03', num: 3, tecnologia: 'js',
  title: 'Erros e módulos ESM',
  summary: 'Separar o código em arquivos e falhar de forma que dê para entender.',
  goals: [
    c`Dividir um projeto em arquivos por responsabilidade, com ´export´ nomeado, ´export default´ e ´import * as´`,
    c`Lançar erros que dizem o que aconteceu: ´Error´ com ´cause´ e classes próprias, como ´ValidationError´`,
    c`Decidir o que fazer com cada erro usando ´instanceof´, e relançar o que não é seu`,
    c`Tratar as falhas de código assíncrono num só lugar e carregar módulos sob demanda com ´import()´`,
  ],
  lessons: [
    // ─────────────────────────────── Lição 1 ───────────────────────────────
    {
      id: 'js-03-l1', title: 'Dividir o código em módulos', minutes: 30,
      refs: [R.modulos(), R.import(), R.export(), R.importEn('Imported values can only be modified by the exporter')],
      theory: c`
O app de tarefas cresceu: os dados, os filtros, o resumo, a validação. Num arquivo só, tudo enxerga tudo, e uma mudança num canto quebra outro. Neste módulo, cada parte vai para o próprio arquivo.

Na lição "Módulos: CommonJS e ESM", do módulo Runtime e primeiros scripts, você viu o ´import´ e o ´export´ do ESM e que cada módulo roda uma vez só. Aqui o foco é dividir um projeto de verdade.

### Um arquivo por responsabilidade

´´´
src/
  main.js       a entrada: junta as peças e roda o programa
  tarefas.js    os dados
  filtros.js    as funções que escolhem tarefas
  resumo.js     o texto do resumo
´´´

Um teste rápido: se a descrição de um arquivo precisa de um "e" ("filtra e grava e mostra"), ele faz coisas demais. Cada arquivo exporta só o que os outros usam; o resto fica escondido dentro dele.

### ´export´ nomeado

´´´js
// filtros.js
const ehPendente = (t) => t.status === 'pendente';   // sem export: só este arquivo enxerga

export function pendentes(tarefas) {
  return tarefas.filter(ehPendente);
}

export function daCategoria(tarefas, categoria) {
  return tarefas.filter((t) => t.categoria === categoria);
}
´´´

Quem importa usa chaves e o mesmo nome do export. O caminho começa com ´./´ (ou ´../´) e leva a extensão:

´´´js
// main.js
import { tarefas } from './tarefas.js';
import { pendentes, daCategoria } from './filtros.js';

console.log(pendentes(tarefas).length);
´´´

O ´export´ também pode ficar no fim do arquivo, numa linha só: ´export { pendentes, daCategoria };´. Para usar outro nome no seu arquivo, renomeie no import: ´import { pendentes as filtrarPendentes } from './filtros.js'´.

### ´export default´

Um arquivo pode ter **um** export default, a coisa principal dele. Quem importa não usa chaves e escolhe o nome:

´´´js
// resumo.js
import { pendentes } from './filtros.js';

export default function resumo(tarefas) {
  return ´§{tarefas.length} tarefas, §{pendentes(tarefas).length} pendentes´;
}
´´´

´´´js
// main.js
import montarResumo from './resumo.js';
´´´

Um arquivo pode ter os dois. Para importar os dois numa linha, o default vem primeiro, sem chaves, e os nomeados depois, entre chaves: com um ´relatorio.js´ que tem um default e um ´export function cabecalho´, fica ´import relatorio, { cabecalho } from './relatorio.js'´.

| | Nomeado | Default |
|---|---|---|
| Quantos por arquivo | vários | um |
| No import | entre chaves, com o nome do export | sem chaves, com o nome que você quiser |
| Bom para | um arquivo com várias funções | um arquivo com uma coisa principal, como um componente React |

Muitos projetos preferem o nomeado: o nome é o mesmo em todo arquivo, e uma busca acha todos os usos.

### ´import * as´

Para pegar tudo o que um arquivo exporta num objeto só:

´´´js
import * as filtros from './filtros.js';

filtros.pendentes(tarefas);
filtros.daCategoria(tarefas, 'casa');
´´´

O objeto ´filtros´ tem uma chave por export, e um export default aparece como ´filtros.default´. Ajuda quando o arquivo tem muitas funções e você quer ver, em cada chamada, de onde a função vem.

### O import não copia

´import { tarefas }´ não cria uma cópia da lista: é uma ligação com a ´tarefas´ do outro arquivo. Todo arquivo que importa vê o mesmo array, então um ´push´ feito num lugar aparece em todos. E se o próprio dono trocar o valor de um ´export let´, quem importou vê o valor novo.

O contrário não vale: quem importa não pode reatribuir. ´tarefas = []´ em ´main.js´ lança ´TypeError: Assignment to constant variable.´. Para mudar os dados, o arquivo dono deles exporta uma função, como ´adicionar(titulo)´.

### Quando o import falha

O Node confere os imports antes de rodar a primeira linha do programa. Estes três erros aparecem muito:

| Erro | Causa |
|---|---|
| ´SyntaxError: The requested module './tarefas.js' does not provide an export named 'default'´ | import sem chaves de um arquivo que só tem exports nomeados |
| ´SyntaxError: The requested module './tarefas.js' does not provide an export named 'tarefa'´ | o nome entre chaves não bate com o export (aqui, faltou o "s") |
| ´Error [ERR_MODULE_NOT_FOUND]: Cannot find module '…/tarefas'´, com ´Did you mean to import "./tarefas.js"?´ | faltou a extensão |

Em projetos com Vite, a ferramenta completa a extensão que falta. No Node e no navegador, não: o caminho precisa ter o ´.js´.
`,
      exercises: [
        { id: 'js-03-l1-x1', type: 'exemplo', nivel: 1,
          refs: [R.modulos('Exportações padrão versus exportações nomeadas'), R.import('Importar várias exportações do módulo'), R.export('Usando a exportação padrão')],
          prompt: c`Um projeto pequeno em quatro arquivos: os dados, os filtros, o resumo e a entrada, ´main.js´, que junta tudo. Rodando ´node main.js´, a saída é a de baixo. Clique em **Executar no Node** para conferir.`,
          code: arquivos(['tarefas.js', X1_TAREFAS], ['filtros.js', X1_FILTROS], ['resumo.js', X1_RESUMO], ['main.js', X1_MAIN]),
          run: X1_MAIN,
          files: { 'tarefas.js': X1_TAREFAS + '\n', 'filtros.js': X1_FILTROS + '\n', 'resumo.js': X1_RESUMO + '\n' },
          output: `[ 'Pagar a conta de luz', 'Comprar pão' ]
2
4 tarefas, 2 pendentes`,
          explain: c`O ´main.js´ importa com chaves os exports nomeados (´tarefas´ e ´pendentes´), sem chaves o default de ´resumo.js´, com o nome que quis (´montarResumo´), e tudo de ´filtros.js´ como o objeto ´filtros´. O ´resumo.js´ também importa de ´filtros.js´: um arquivo pode usar outro, e o ´filtros.js´ roda uma vez só, mesmo importado por dois. A ´ehPendente´ não tem ´export´: fora de ´filtros.js´, ela não existe.` },

        { id: 'js-03-l1-q1', type: 'quiz', nivel: 1,
          refs: [R.modulos('Exportações padrão versus exportações nomeadas'), R.export('Usando a exportação padrão')],
          q: 'O `filtros.js` abaixo tem um export nomeado e um default. Qual linha do `main.js` importa os dois?',
          code: c`// filtros.js
export function pendentes(tarefas) {
  return tarefas.filter((t) => t.status === 'pendente');
}

export default function resumo(tarefas) {
  return ´§{tarefas.length} tarefas´;
}`,
          options: [
            "`import { pendentes, resumo } from './filtros.js';`",
            "`import resumo, { pendentes } from './filtros.js';`",
            "`import pendentes, resumo from './filtros.js';`",
            "`import { pendentes, default } from './filtros.js';`",
          ],
          answer: 1,
          explain: c`O default vem primeiro, sem chaves, com o nome que você escolher; os nomeados vêm entre chaves, com o nome do export. A primeira opção para o programa antes de rodar: ´resumo´ é o nome da função, mas ela saiu como default, e não existe um export nomeado ´resumo´ (´does not provide an export named 'resumo'´). Sem chaves só cabe um nome, o do default, então a terceira é erro de sintaxe. E ´default´ é palavra reservada: entre chaves, ele precisa de um nome novo, como em ´import { pendentes, default as resumo }´.` },

        { id: 'js-03-l1-s1', type: 'saida', nivel: 2,
          refs: [R.importEn('Imported values can only be modified by the exporter'), R.import('Importar o conteúdo de todo um módulo')],
          prompt: 'Dois arquivos, rodando `node main.js`. O que aparece na saída, linha por linha?',
          dicas: ['O `import` não copia: `tarefas` em `main.js` é o mesmo array de `tarefas.js`. Já o `[...tarefas]` cria um array novo, na hora em que roda.'],
          code: arquivos(['tarefas.js', S1_TAREFAS], ['main.js', S1_MAIN]),
          run: S1_MAIN,
          files: { 'tarefas.js': S1_TAREFAS + '\n' },
          answer: `2 1
2 2
true`,
          hint: c`´total´ é um ´export let´ que o próprio ´tarefas.js´ muda dentro de ´adicionar´.`,
          explain: c`´tarefas´ em ´main.js´ é uma ligação com o array de ´tarefas.js´, e não uma cópia: o ´push´ de ´adicionar´ aparece aqui. A ´copia´ foi feita antes do ´push´, então ficou com 1. O ´total´ também acompanha: quando ´tarefas.js´ muda o ´export let´, quem importou vê o valor novo, pelo nome e pelo objeto ´dados´. E ´dados.tarefas´ é o mesmo array: o ´import * as´ também não copia nada.` },

        { id: 'js-03-l1-g1', type: 'lacuna', nivel: 2,
          refs: [R.export('Sintaxe'), R.modulos('Importando recursos para o seu script'), R.import('Importar o conteúdo de todo um módulo')],
          prompt: 'Complete os exports de `filtros.js` e os imports de `main.js`.',
          contexto: c`´filtros.js´ exporta a função ´pendentes´ com nome e a função ´resumo´ como default. ´main.js´ importa o default com o nome ´montarResumo´ e o arquivo inteiro como o objeto ´filtros´. A saída é a dos comentários.`,
          dicas: [
            'Em `filtros.js`, uma função sai com nome e a outra é a principal do arquivo. Em `main.js`, as lacunas são o caminho completo, o import de tudo e o nome de um export.',
            'O default se escreve com duas palavras antes de `function`. No caminho, falta o que o Node não completa sozinho.',
            'Para juntar todos os exports num objeto, o import usa um asterisco e `as`. Depois, o objeto tem uma chave por export: chame a função pelo nome com que ela foi exportada.',
          ],
          code: c`// ── filtros.js ──
{{0}} function pendentes(tarefas) {
  return tarefas.filter((t) => t.status === 'pendente');
}

{{1}} function resumo(tarefas) {
  return ´§{tarefas.length} tarefas, §{pendentes(tarefas).length} pendentes´;
}

// ── main.js ──
import montarResumo from './filtros{{2}}';
import {{3}} as filtros from './filtros.js';
import { tarefas } from './tarefas.js';

console.log(filtros.{{4}}(tarefas).length);   // → 2
console.log(montarResumo(tarefas));              // → 4 tarefas, 2 pendentes`,
          answers: [['export'], ['export default'], ['.js'], ['*'], ['pendentes']],
          explain: c`Com ´export default´, ´resumo´ sai como a função principal do arquivo, e ´main.js´ dá a ela o nome que quiser (´montarResumo´). O ´import * as filtros´ junta os exports num objeto: ´filtros.pendentes´ é a função nomeada, e ´filtros.default´ seria o ´resumo´. Sem o ´.js´, o Node para antes de rodar, com ´ERR_MODULE_NOT_FOUND´.` },

        { id: 'js-03-l1-q2', type: 'quiz', nivel: 2,
          refs: [R.import('Importando Padrões'), R.modulos('Exportações padrão versus exportações nomeadas')],
          q: 'O `main.js` abaixo importa sem chaves. O que acontece ao rodar `node main.js`?',
          code: c`// tarefas.js
export const tarefas = [
  { titulo: 'Pagar a conta de luz', status: 'pendente' },
];

// main.js
import tarefas from './tarefas.js';
console.log('carregou', tarefas.length);`,
          options: [
            'Mostra `carregou 1`: sem chaves, o import pega o único export do arquivo',
            'Mostra `carregou undefined`: `tarefas` vem `undefined`, porque o arquivo não tem default',
            'Mostra `carregou 1`, mas o `main.js` recebe uma cópia da lista, e não a original',
            'O Node para antes de rodar a primeira linha, com um `SyntaxError` sobre o export `default`',
          ],
          answer: 3,
          explain: c`Sem chaves, o import pede o export default, e ´tarefas.js´ só tem um export nomeado. O Node confere os imports antes de rodar qualquer linha, então nem o ´console.log´ roda: ´SyntaxError: The requested module './tarefas.js' does not provide an export named 'default'´. Não vira ´undefined´ nem procura "o único export". A correção é ´import { tarefas } from './tarefas.js'´, e aí ´main.js´ recebe o próprio array, e não uma cópia.` },

        { id: 'js-03-l1-d1', type: 'desafio', nivel: 3,
          refs: [R.import('Importar várias exportações do módulo'), R.export('Usando exportações explícitas'), R.groupBy('Using Object.groupBy()'), R.filter()],
          prompt: c`O app ganhou um arquivo só para os dados: a aba ´tarefas.js´, acima do editor, exporta a lista ´tarefas´. O seu código faz o papel de ´filtros.js´: importe a lista de lá e **exporte** duas funções, sem parâmetros:

- ´pendentes()´ devolve as tarefas com status ´'pendente'´, as próprias tarefas da lista, na ordem dela;
- ´porCategoria()´ devolve um objeto comum com uma chave por categoria e, em cada uma, as tarefas daquela categoria, na ordem da lista.

As funções leem a lista importada a cada chamada: se ´tarefas.js´ ganhar uma tarefa, a próxima chamada já a inclui. A lista não muda.`,
          contexto: c`Com a lista da aba ´tarefas.js´:

| Chamada | O que se espera |
|---|---|
| ´pendentes()´ | as tarefas 1, 3 e 4, nessa ordem |
| ´porCategoria()´ | ´{ casa: [tarefa 1, tarefa 4], trabalho: [tarefa 2, tarefa 5], estudos: [tarefa 3] }´ |
| as duas, com a lista vazia | ´[]´ e ´{}´ |

Os testes importam a mesma lista de ´./tarefas.js´, mudam o que tem nela entre um caso e outro e chamam as funções de novo. Eles também conferem os exports do seu código.`,
          dicas: [
            'A primeira linha do código é um import com chaves, com o caminho relativo e a extensão. Os dados ficam só na aba `tarefas.js`: não copie a lista para o seu código.',
            'As funções não recebem a lista: elas usam a `tarefas` importada, lida dentro da função, a cada chamada. Uma cópia feita fora da função, como um `[...tarefas]` no topo, não acompanha as mudanças.',
            'Para `porCategoria`, o `Object.groupBy` do módulo Funções, arrays e objetos no dia a dia devolve exatamente esse formato (um `reduce` também serve). E falta o `export`: antes de cada `function`, ou num `export { … }` no fim do arquivo.',
          ],
          files: { 'tarefas.js': TAREFAS_JS },
          starter: c`// Os dados estão na aba tarefas.js, acima do editor.
// Importe a lista de lá e exporte as duas funções.

function pendentes() {
  // as tarefas com status 'pendente'
}

function porCategoria() {
  // { casa: [...], trabalho: [...], estudos: [...] }
}`,
          solution: c`import { tarefas } from './tarefas.js';

export function pendentes() {
  return tarefas.filter((t) => t.status === 'pendente');
}

export function porCategoria() {
  return Object.groupBy(tarefas, (t) => t.categoria);
}`,
          // importa o arquivo juntado (desafio.mjs) só para conferir os exports do código do aluno
          tests: c`import * as $modulo from './desafio.mjs';
import { tarefas as $tarefas } from './tarefas.js';

// A lista como ela chega, antes de qualquer teste chamar as funções.
const $itensNoInicio = [...$tarefas];
const $dadosNoInicio = structuredClone($tarefas);

const $mostrar = (v) => (v instanceof Map ? 'um Map' : JSON.stringify(v) ?? String(v));
const $titulos = (lista) => (Array.isArray(lista) ? lista.map((t) => t?.titulo) : lista);

// A função do seu código com esse nome, ou undefined se ela não existir.
const $funcao = (nome) => ({
  pendentes: typeof pendentes === 'function' ? pendentes : undefined,
  porCategoria: typeof porCategoria === 'function' ? porCategoria : undefined,
})[nome];

// O que se espera de cada função, calculado da lista de ./tarefas.js como ela está agora.
const $pendentesEsperadas = () => $tarefas.filter((t) => t.status === 'pendente');
const $porCategoriaEsperado = () => {
  const grupos = {};
  for (const t of $tarefas) (grupos[t.categoria] ??= []).push(t);
  return grupos;
};

// Chama a função, sem argumentos, e explica em português um erro que escapar dela. A lista é conferida logo depois
// de cada chamada: comparada só no fim, uma mudança que se desfaz na chamada seguinte (dois reverse) passaria.
const $chamar = (nome) => {
  const fn = $funcao(nome);
  ok(fn !== undefined, 'declare a função ' + nome + '() no seu código');
  const itensAntes = [...$tarefas];
  const dadosAntes = structuredClone($tarefas);
  let r;
  try {
    r = fn();
  } catch (e) {
    const msg = String(e?.message ?? e);
    let porque = '';
    if (e instanceof TypeError && /Assignment to constant variable/.test(msg)) porque = ': um nome importado (ou declarado com const) não pode receber outro valor. Guarde o resultado numa variável local, como const lista = tarefas.filter(…)';
    else if (e instanceof TypeError && fn.length > 0) porque = ': a função é chamada sem argumentos, então o parâmetro dela fica undefined. Leia a lista importada de ./tarefas.js, e não um parâmetro';
    else if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe. Confira o import da lista (import { tarefas } from \'./tarefas.js\') e se os nomes estão escritos igual em todo lugar';
    else if (e instanceof TypeError) porque = ': o código leu algo de um valor que não é o esperado, como undefined';
    throw new Error(nome + '() lançou um erro (' + msg + ')' + porque);
  }
  const trocouItens = $tarefas.length !== itensAntes.length || $tarefas.some((t, i) => t !== itensAntes[i]);
  const mexeuNasTarefas = !trocouItens && JSON.stringify($tarefas) !== JSON.stringify(dadosAntes);
  if (trocouItens || mexeuNasTarefas) {
    // devolve a lista como estava, para os próximos testes conferirem as funções e não a bagunça
    $tarefas.splice(0, $tarefas.length, ...itensAntes);
    itensAntes.forEach((t, i) => Object.assign(t, dadosAntes[i]));
  }
  ok(!trocouItens, nome + '() mudou a lista de ./tarefas.js (a ordem ou os itens dela): filtre e agrupe sem mexer na lista. sort, reverse, splice e push mudam a lista original');
  ok(!mexeuNasTarefas, nome + '() mudou as tarefas de ./tarefas.js: filtre e agrupe sem mexer nos objetos delas (um t.status = … muda a tarefa original)');
  return r;
};

// As mesmas tarefas da lista de ./tarefas.js (===), e não cópias delas.
const $mesmas = (r, esperado) => Array.isArray(r) && r.length === esperado.length && r.every((t, i) => t === esperado[i]);
const $copia = (nome) => nome + '() devolveu tarefas iguais às de ./tarefas.js, mas não as mesmas: a função precisa ler a lista importada de ./tarefas.js, e não uma cópia dos dados. Apague a lista copiada e use a tarefas do import';

// Confere cada função contra a lista de ./tarefas.js como ela está agora.
const $conferirPendentes = (quando = '') => {
  const r = $chamar('pendentes');
  ok(Array.isArray(r), quando + 'pendentes() precisa devolver um array, e devolveu ' + $mostrar(r) + (r === undefined ? ' (faltou o return?)' : ''));
  const esperado = $pendentesEsperadas();
  eq($titulos(r), $titulos(esperado), quando + 'pendentes() devolve as tarefas com status "pendente", na ordem da lista');
  ok($mesmas(r, esperado), $copia('pendentes'));
};
const $conferirPorCategoria = (quando = '') => {
  const r = $chamar('porCategoria');
  ok(!(r instanceof Map), 'porCategoria() devolveu um Map: aqui o resultado é um objeto comum, { casa: [...], ... }, como o do Object.groupBy (é o Map.groupBy que devolve um Map)');
  ok(r !== null && typeof r === 'object' && !Array.isArray(r), quando + 'porCategoria() precisa devolver um objeto com uma chave por categoria, e devolveu ' + $mostrar(r) + (r === undefined ? ' (faltou o return?)' : ''));
  const esperado = $porCategoriaEsperado();
  eq(Object.keys(r).sort(), Object.keys(esperado).sort(), quando + 'as chaves de porCategoria() são as categorias que aparecem na lista');
  for (const categoria of Object.keys(esperado)) {
    eq($titulos(r[categoria]), $titulos(esperado[categoria]), quando + 'em porCategoria(), a chave ' + categoria + ' tem as tarefas dessa categoria, inteiras e na ordem da lista');
    ok($mesmas(r[categoria], esperado[categoria]), $copia('porCategoria'));
  }
};

// Muda a lista de ./tarefas.js para conferir, e a devolve como era no fim, mesmo se o teste falhar.
const $comListaMudada = (mudar, conferir) => {
  const original = [...$tarefas];
  try {
    mudar();
    conferir();
  } finally {
    $tarefas.splice(0, $tarefas.length, ...original);
  }
};

test('pendentes() devolve as tarefas pendentes de ./tarefas.js', () => {
  $conferirPendentes();
});

test('porCategoria() agrupa as tarefas de ./tarefas.js por categoria', () => {
  $conferirPorCategoria();
});

test('as duas funções leem a lista de ./tarefas.js a cada chamada', () => {
  const antes = $titulos($pendentesEsperadas()).join(' | ');
  $comListaMudada(() => {
    $tarefas[0] = { ...$tarefas[0], status: 'feita' };
    $tarefas.push({ id: 6, titulo: 'Marcar o dentista', status: 'pendente', categoria: 'saude' });
  }, () => {
    const quando = 'depois de ./tarefas.js ganhar a tarefa 6 e a tarefa 1 virar feita, ';
    const r = $chamar('pendentes');
    ok(!(Array.isArray(r) && $titulos(r).join(' | ') === antes), quando + 'pendentes() devolveu o mesmo de antes: a função precisa ler a lista importada de ./tarefas.js a cada chamada, e não uma cópia dos dados ou um resultado calculado antes');
    $conferirPendentes(quando);
    const grupos = $chamar('porCategoria');
    ok(grupos !== null && typeof grupos === 'object' && Object.hasOwn(grupos, 'saude'), quando + 'porCategoria() não tem a categoria saude, da tarefa nova: a função precisa ler a lista importada de ./tarefas.js a cada chamada, e não uma cópia dos dados');
    $conferirPorCategoria(quando);
  });
  $comListaMudada(() => $tarefas.splice(0), () => {
    eq($chamar('pendentes'), [], 'com a lista de ./tarefas.js vazia, pendentes() devolve []');
    eq($chamar('porCategoria'), {}, 'com a lista de ./tarefas.js vazia, porCategoria() devolve {}');
  });
});

test('pendentes e porCategoria são exports nomeados', () => {
  for (const nome of ['pendentes', 'porCategoria']) {
    const fn = $funcao(nome);
    ok(fn !== undefined, 'declare a função ' + nome + '() no seu código');
    ok($modulo.default !== fn, nome + ' saiu como export default: aqui são dois exports nomeados, um para cada função');
    ok($modulo[nome] === fn, 'exporte a função ' + nome + ': escreva export antes de function, ou export { ' + nome + ' } no fim do arquivo');
  }
});

test('a lista de ./tarefas.js não muda', () => {
  $chamar('pendentes');
  $chamar('porCategoria');
  eq($tarefas, $dadosNoInicio, 'a lista de ./tarefas.js mudou depois das chamadas: filtre e agrupe sem mexer na lista nem nas tarefas (sort, reverse, splice e push mudam a lista original)');
  ok($tarefas.every((t, i) => t === $itensNoInicio[i]), 'a lista de ./tarefas.js ficou com outras tarefas no lugar das originais: não troque os itens dela');
});`,
          explain: c`O ´import { tarefas }´ liga o seu código à lista de ´tarefas.js´, e as funções a leem a cada chamada: é por isso que acompanham as mudanças dos testes. Uma lista colada no seu código, ou uma cópia feita no topo do arquivo, ficaria parada no tempo. ´export { pendentes, porCategoria }´ no fim do arquivo também passa, e um ´reduce´ no lugar do ´Object.groupBy´ dá o mesmo objeto.` },
      ],
    },

    // ─────────────────────────────── Lição 2 ───────────────────────────────
    {
      id: 'js-03-l2', title: 'Erros que explicam o que aconteceu', minutes: 40,
      refs: [R.tryCatch(), R.error(), R.cause(), R.controleDeFluxo('Declarações de Manipulação de Error')],
      theory: c`
Um erro bom responde a três perguntas: o que deu errado, onde, e o que fazer agora. Esta lição mostra como lançar erros assim e como quem os pega decide o que fazer com cada um.

### ´try´, ´catch´ e ´finally´

´´´js
function salvar(dados) {
  mostrarCarregando();
  try {
    validarTarefa(dados);       // pode lançar
    return gravar(dados);       // pode lançar
  } catch (erro) {
    console.error('não salvou:', erro.message);
    throw erro;
  } finally {
    esconderCarregando();       // roda sempre: deu certo, lançou ou retornou
  }
}
´´´

- O ´throw´ interrompe a função na hora, e o erro sobe até o primeiro ´catch´ no caminho. Sem nenhum, o programa para.
- O ´catch´ recebe o erro. Se não precisar dele, escreva só ´catch {´.
- O ´finally´ roda depois do ´try´ e do ´catch´, mesmo quando um deles tem ´return´ ou ´throw´. É o lugar da limpeza: fechar um arquivo, esconder o "carregando". Ele nem precisa de ´catch´: ´try { … } finally { … }´ limpa e deixa o erro subir.

### Lance sempre um ´Error´

O JavaScript deixa lançar qualquer coisa, até um texto: ´throw 'título vazio'´. Não faça isso. Um texto não tem ´message´, ´name´ nem ´stack´: quem pega lê ´erro.message´ e recebe ´undefined´, e ninguém sabe em que linha o problema nasceu. Um ´Error´ traz:

| Propriedade | O que é |
|---|---|
| ´name´ | o tipo: ´'Error'´, ´'TypeError'´, ´'SyntaxError'´... |
| ´message´ | o texto que você passou para o ´new Error(…)´ |
| ´stack´ | a pilha: a linha onde o erro foi criado e as chamadas até ela |

### Relançar com contexto: ´cause´

O erro de baixo costuma ser técnico e não diz o que o app estava fazendo: ´ENOSPC: no space left on device, write´. Em vez de deixar só ele subir, embrulhe-o num erro novo que conta a história, com o original em ´cause´:

´´´js
try {
  gravar(tarefa);
} catch (erro) {
  throw new Error(´não deu para salvar a tarefa "§{tarefa.titulo}"´, { cause: erro });
}
´´´

A mensagem nova diz o que falhou do ponto de vista do app, e ´erro.cause´ guarda o original inteiro, com a pilha dele. No Node, um ´console.error´ desse erro mostra os dois, com o original marcado como ´[cause]´.

### Uma classe para cada tipo de erro

"Título vazio" não é uma falha do sistema: a pessoa só precisa corrigir um campo. Uma classe própria marca esse tipo de erro e leva o que a tela precisa saber:

´´´js
class ValidationError extends Error {
  constructor(mensagem, campo) {
    super(mensagem);              // o Error guarda a mensagem e a pilha
    this.name = 'ValidationError';
    this.campo = campo;           // o campo que a tela vai marcar
  }
}

throw new ValidationError('o título é obrigatório', 'titulo');
´´´

- ´extends Error´ faz a classe ser um ´Error´: ela ganha ´message´ e ´stack´, e ´instanceof Error´ vale.
- ´super(mensagem)´ vem antes de qualquer ´this´. Usar ´this´ antes dele lança ´ReferenceError: Must call super constructor in derived class before accessing 'this'…´.
- ´this.name´: sem ele, ´erro.name´ continua ´'Error'´, e o texto do erro também: ´String(erro)´ e a primeira linha de ´erro.stack´ começam com ´Error:´. O código que decide pelo ´name´ e um log que grava ´String(erro)´ veem ´Error´. O console do Node e o do navegador mostram ´ValidationError´ mesmo assim, porque tiram o nome da classe, e por isso a falta passa despercebida. Um campo de classe, ´name = 'ValidationError';´, faz o mesmo que o ´this.name´.
- O nome segue o padrão dos erros do próprio JavaScript (´TypeError´, ´SyntaxError´): termina em ´Error´.

### ´instanceof´ para decidir

Quem pega o erro decide pelo tipo, e não pelo texto da mensagem, que muda quando alguém reescreve a frase:

´´´js
try {
  salvar(dados);
} catch (erro) {
  if (erro instanceof ValidationError) {
    marcarCampo(erro.campo, erro.message);   // a pessoa corrige o campo
  } else {
    throw erro;   // não é com este código: deixe subir
  }
}
´´´

Pegue só o que você sabe tratar e relance o resto. Um ´catch (erro) {}´ vazio engole tudo: o banco fora do ar vira silêncio, e o problema aparece longe dali, sem pista nenhuma.
`,
      exercises: [
        { id: 'js-03-l2-x1', type: 'exemplo', nivel: 1,
          refs: [R.error('Tipos de erro customizados'), R.cause('Relançando um erro com a causa'), R.instanceof('Descrição')],
          prompt: c`Uma ´ValidationError´ com o campo que falhou, e um erro técnico relançado com contexto e ´cause´. Clique em **Executar no Node** para conferir.`,
          code: c`class ValidationError extends Error {
  constructor(mensagem, campo) {
    super(mensagem);
    this.name = 'ValidationError';
    this.campo = campo;
  }
}

function validarTitulo(titulo) {
  if (titulo.trim() === '') {
    throw new ValidationError('o título é obrigatório', 'titulo');
  }
}

try {
  validarTitulo('   ');
} catch (erro) {
  console.log(erro instanceof ValidationError, erro instanceof Error);
  console.log(erro.name, '|', erro.campo, '|', erro.message);
}

function lerConfig(texto) {
  try {
    return JSON.parse(texto);
  } catch (erro) {
    throw new Error('o arquivo config.json está quebrado', { cause: erro });
  }
}

try {
  lerConfig('{ tema: escuro }');
} catch (erro) {
  console.log(erro.message);
  console.log('causa:', erro.cause.name, '-', erro.cause.message);
}`,
          output: `true true
ValidationError | titulo | o título é obrigatório
o arquivo config.json está quebrado
causa: SyntaxError - Expected property name or '}' in JSON at position 2 (line 1 column 3)`,
          explain: c`A ´ValidationError´ é as duas coisas: do tipo dela e um ´Error´, por causa do ´extends´. O ´name´ e o ´campo´ vêm do construtor, e a mensagem vai para o ´Error´ pelo ´super´. No segundo caso, a mensagem do ´JSON.parse´ é técnica e não diz qual arquivo quebrou: o erro novo conta isso, e o original continua inteiro em ´erro.cause´.` },

        { id: 'js-03-l2-q1', type: 'quiz', nivel: 1,
          refs: [R.tryCatch('Cláusulas catch condicionais'), R.throw('Relançando uma exceção'), R.instanceof()],
          q: '`salvar(dados)` lançou um `TypeError: Cannot read properties of undefined`. O que este `catch` faz com ele?',
          code: c`try {
  salvar(dados);
} catch (erro) {
  if (erro instanceof ValidationError) {
    marcarCampo(erro.campo, erro.message);
  } else {
    throw erro;
  }
}`,
          options: [
            'Relança o `TypeError`, que sobe para quem chamou este código',
            'Chama `marcarCampo`, porque todo erro que chega ao `catch` é tratado ali',
            'Engole o `TypeError`: o `catch` pegou, então o erro termina aqui',
            'Chama `marcarCampo(undefined, …)`, porque o `TypeError` não tem `campo`',
          ],
          answer: 0,
          explain: c`Um ´TypeError´ não é ´instanceof ValidationError´, então o ´if´ não entra, e o ´else´ relança o mesmo erro. Pegar um erro não obriga a tratá-lo: este ´catch´ só cuida do que sabe resolver, o dado inválido, e deixa o resto subir. Assim o ´TypeError´, que é um bug, não vira um campo marcado à toa nem some em silêncio.` },

        { id: 'js-03-l2-s1', type: 'saida', nivel: 2,
          refs: [R.tryCatch('A cláusula finally'), R.controleDeFluxo('Declaração try...catch')],
          prompt: 'Uma função com `try`, `catch` e `finally`, chamada duas vezes. O que aparece na saída, linha por linha?',
          dicas: ['O `finally` roda antes de a função devolver o valor, mesmo quando o `try` ou o `catch` têm `return`.'],
          code: c`function salvar(titulo) {
  console.log('abrindo o banco');
  try {
    if (titulo === '') throw new Error('título vazio');
    console.log('gravou', titulo);
    return 'ok';
  } catch (erro) {
    console.log('falhou:', erro.message);
    return 'erro';
  } finally {
    console.log('fechando o banco');
  }
}

console.log(salvar('Comprar pão'));
console.log(salvar(''));`,
          answer: `abrindo o banco
gravou Comprar pão
fechando o banco
ok
abrindo o banco
falhou: título vazio
fechando o banco
erro`,
          hint: c`O ´console.log´ de fora só escreve depois que ´salvar´ termina, e ela só termina depois do ´finally´.`,
          explain: c`O ´return 'ok'´ marca o valor, mas a função só sai depois do ´finally´: por isso ´fechando o banco´ aparece antes do ´ok´. Com o título vazio, o ´throw´ pula o ´gravou´, o ´catch´ marca ´'erro'´, e o ´finally´ roda do mesmo jeito. É o lugar da limpeza que não pode faltar, dando certo ou não.` },

        { id: 'js-03-l2-g1', type: 'lacuna', nivel: 2,
          refs: [R.extends('Usando extends'), R.super('Usando super em classes'), R.cause('Relançando um erro com a causa'), R.instanceof()],
          prompt: 'Complete a classe de erro, o `throw`, o relançamento com contexto e a decisão no `catch`.',
          contexto: c`´ValidationError´ é um ´Error´ com ´name´ e ´campo´. ´salvar´ lança essa classe para o título vazio e embrulha os erros de ´gravar´ num ´Error´ com o original em ´cause´. No fim, o ´catch´ só trata a ´ValidationError´ e relança o resto.`,
          dicas: [
            'As lacunas seguem a ordem da teoria: a palavra que faz a classe herdar de `Error`, a chamada que entrega a mensagem a ele, a palavra que lança, a opção que guarda o original e o operador que confere a classe.',
            'Numa classe que herda de outra, o construtor chama o construtor de cima antes de usar `this`. O erro original vai numa opção do `new Error`, no segundo argumento.',
            'No `catch`, o `if` pergunta se o erro foi criado pela classe `ValidationError` (ou por uma que herda dela).',
          ],
          code: c`class ValidationError {{0}} Error {
  constructor(mensagem, campo) {
    {{1}}(mensagem);
    this.name = 'ValidationError';
    this.campo = campo;
  }
}

function salvar(dados) {
  if (!dados.titulo) {
    {{2}} new ValidationError('o título é obrigatório', 'titulo');
  }
  try {
    return gravar(dados);
  } catch (erro) {
    throw new Error('não deu para salvar a tarefa', { {{3}}: erro });
  }
}

try {
  salvar({ titulo: '' });
} catch (erro) {
  if (erro {{4}} ValidationError) {
    console.log('confira o campo', erro.campo);   // → confira o campo titulo
  } else {
    throw erro;
  }
}`,
          answers: [['extends'], ['super'], ['throw'], ['cause'], ['instanceof']],
          explain: c`Sem ´extends Error´, o objeto não teria pilha nem passaria no ´instanceof Error´; sem o ´super(mensagem)´ antes do ´this´, o construtor lança ´ReferenceError´. A opção ´cause´ guarda o erro de ´gravar´ inteiro, e a mensagem nova diz o que o app estava fazendo. O ´instanceof´ separa o dado inválido, que a pessoa corrige, do resto, que sobe.` },

        { id: 'js-03-l2-d1', type: 'desafio', nivel: 2,
          refs: [R.error('Tipos de erro customizados'), R.super('Usando super em classes'), R.trim(), R.includes()],
          prompt: c`O formulário de nova tarefa manda os dados assim: ´{ titulo: 'Comprar pão', categoria: 'casa', minutos: 10 }´. Escreva:

- a classe ´ValidationError´, que estende ´Error´, com ´name´ igual a ´'ValidationError'´ e o campo com problema em ´campo´: ´new ValidationError(mensagem, campo)´;
- ´validarTarefa(dados)´, que confere os campos nesta ordem e lança uma ´ValidationError´ no **primeiro** problema, com o nome do campo em ´campo´:
  - ´titulo´: obrigatório, um texto com algo além de espaços;
  - ´categoria´: ´'casa'´, ´'trabalho'´ ou ´'estudos'´;
  - ´minutos´: opcional; quando vem, é um número maior ou igual a zero.

Com os dados certos, a função não lança nada. Os dados recebidos não mudam.`,
          contexto: c`| Chamada | O que se espera |
|---|---|
| ´validarTarefa({ titulo: '  ', categoria: 'casa' })´ | lança ´ValidationError´ com ´campo: 'titulo'´ |
| ´validarTarefa({ titulo: 'Comprar pão', categoria: 'lazer' })´ | lança com ´campo: 'categoria'´ |
| ´validarTarefa({ titulo: 'Comprar pão', categoria: 'casa', minutos: '10' })´ | lança com ´campo: 'minutos'´: ´'10'´ é texto |
| ´validarTarefa({ titulo: '', categoria: 'lazer' })´ | lança com ´campo: 'titulo'´, o primeiro da ordem |
| ´validarTarefa({ titulo: 'Comprar pão', categoria: 'casa' })´ | não lança |

A mensagem é sua, para a pessoa ler, como ´'o título é obrigatório'´. Os testes conferem ´instanceof ValidationError´, ´instanceof Error´, ´name´ e ´campo´.`,
          dicas: [
            'Comece pela classe: o construtor recebe a mensagem e o campo. A mensagem vai para o `Error`; o `name` e o `campo` ficam no próprio objeto.',
            'Na classe, o `super(mensagem)` vem antes de qualquer `this`. Em `validarTarefa`, um `if` por campo, na ordem pedida, cada um com o seu `throw`: o primeiro `throw` já interrompe a função.',
            'Um título só de espaços também é vazio: `trim()` tira os espaços das pontas. Para a categoria, uma lista com as três e `includes`. Em `minutos`, `undefined` quer dizer que o campo não veio; quando vier, confira o tipo com `typeof` e depois o valor.',
          ],
          starter: c`// Os dados chegam do formulário assim:
// { titulo: 'Comprar pão', categoria: 'casa', minutos: 10 }

class ValidationError extends Error {
  constructor(mensagem, campo) {
    // guarde a mensagem, o name e o campo
  }
}

function validarTarefa(dados) {
  // confira titulo, categoria e minutos, nesta ordem,
  // e lance uma ValidationError no primeiro problema
}`,
          solution: VALIDATION_ERROR + '\n\n' + VALIDAR_TAREFA,
          tests: c`const $mostrar = (v) => JSON.stringify(v) ?? String(v);

// O mesmo erro que o seu código lançaria para super esquecido, com a explicação em português.
const $semSuper = (e) => new Error('o construtor da ValidationError não chamou super(mensagem), ou usou this antes dele: numa classe que estende outra, o construtor começa pelo super (' + e.message + ')');

// Roda validarTarefa e devolve { lancou, erro }.
const $rodar = (dados) => {
  try {
    validarTarefa(dados);
    return { lancou: false };
  } catch (erro) {
    return { lancou: true, erro };
  }
};

// Confere que validarTarefa(dados) lançou uma ValidationError no campo esperado, com uma mensagem para cada engano.
// dica: o que falta quando a função não lançou nada.
const $conferirErro = (dados, campo, dica) => {
  ok(typeof ValidationError === 'function', 'declare a classe ValidationError no seu código: class ValidationError extends Error { ... }');
  const quando = 'com ' + $mostrar(dados) + ', ';
  const r = $rodar(dados);
  ok(r.lancou, quando + 'validarTarefa não lançou nada: ' + dica);
  const e = r.erro;
  if (e instanceof ReferenceError && /super/.test(e.message)) throw $semSuper(e);
  if (e instanceof ReferenceError) throw new Error(quando + 'validarTarefa lançou um ReferenceError (' + e.message + '): o código usa um nome que não existe. Confira os nomes da classe e das variáveis');
  if (e instanceof TypeError) throw new Error(quando + 'validarTarefa quebrou com um TypeError (' + e.message + ') antes de chegar ao throw: confira como o código lê ' + campo);
  ok(typeof e !== 'string', quando + 'validarTarefa lançou um texto (' + $mostrar(e) + '), e não um erro: um texto não tem name, stack nem campo. Lance new ValidationError(mensagem, campo)');
  if (!(e instanceof Error) && e instanceof ValidationError) throw new Error('a ValidationError não é um Error: a classe precisa estender Error (class ValidationError extends Error), senão o erro não tem a pilha (stack) e instanceof Error dá false');
  ok(e instanceof Error, quando + 'validarTarefa lançou um objeto comum (' + $mostrar(e) + '), e não um erro: ele não tem a pilha (stack) de onde aconteceu. Lance new ValidationError(mensagem, campo)');
  ok(e instanceof ValidationError, quando + 'validarTarefa lançou um ' + e.name + ', e não uma ValidationError: quem chama usa instanceof ValidationError para separar dado inválido de falha do sistema');
  eq(e.name, 'ValidationError', 'o name do erro saiu "' + e.name + '": na classe, defina this.name = \'ValidationError\' depois do super (ou um campo name = \'ValidationError\')');
  if (e.message === campo && e.campo !== campo) throw new Error(quando + 'a ValidationError saiu com a mensagem "' + campo + '" e o campo ' + $mostrar(e.campo) + ': confira a ordem dos argumentos, new ValidationError(mensagem, campo)');
  ok(e.campo !== undefined, quando + 'a ValidationError não diz qual campo está errado (campo: undefined): guarde o campo em this.campo no construtor e passe o nome dele no throw');
  eq(e.campo, campo, quando + 'o campo do erro precisa ser "' + campo + '"');
  ok(typeof e.message === 'string' && e.message.trim() !== '', quando + 'a ValidationError precisa de uma mensagem para a pessoa, como "o título é obrigatório"');
};

test('a classe ValidationError estende Error e guarda o campo', () => {
  ok(typeof ValidationError === 'function', 'declare a classe ValidationError no seu código: class ValidationError extends Error { ... }');
  let e;
  try {
    e = new ValidationError('o título é obrigatório', 'titulo');
  } catch (erro) {
    if (erro instanceof ReferenceError && /super/.test(erro.message)) throw $semSuper(erro);
    throw new Error('new ValidationError(mensagem, campo) lançou um erro (' + (erro?.message ?? erro) + ')');
  }
  ok(e instanceof Error, 'a classe precisa estender Error (class ValidationError extends Error): só assim o erro tem message e stack, e instanceof Error vale');
  eq(e.name, 'ValidationError', 'o name do erro saiu "' + e.name + '": na classe, defina this.name = \'ValidationError\' depois do super (ou um campo name = \'ValidationError\')');
  eq(e.message, 'o título é obrigatório', 'a mensagem vem no primeiro argumento: passe-a para o Error com super(mensagem)');
  eq(e.campo, 'titulo', 'o segundo argumento é o campo: guarde-o em this.campo');
  ok(typeof e.stack === 'string', 'o erro precisa da pilha (stack), que vem do Error: chame super(mensagem)');
});

test('título vazio, só de espaços ou que não é texto: campo titulo', () => {
  $conferirErro({ categoria: 'casa' }, 'titulo', 'sem título, lance new ValidationError(mensagem, \'titulo\')');
  $conferirErro({ titulo: '', categoria: 'casa' }, 'titulo', 'o título vazio precisa lançar new ValidationError(mensagem, \'titulo\')');
  $conferirErro({ titulo: '   ', categoria: 'casa' }, 'titulo', 'um título só de espaços também é vazio. Confira com trim()');
  $conferirErro({ titulo: 42, categoria: 'casa' }, 'titulo', 'o título precisa ser um texto. Confira o tipo com typeof');
});

test('categoria fora da lista: campo categoria', () => {
  $conferirErro({ titulo: 'Comprar pão', categoria: 'lazer' }, 'categoria', 'a categoria precisa ser casa, trabalho ou estudos');
  $conferirErro({ titulo: 'Comprar pão' }, 'categoria', 'sem categoria, lance new ValidationError(mensagem, \'categoria\')');
});

test('minutos negativo ou em texto: campo minutos', () => {
  $conferirErro({ titulo: 'Comprar pão', categoria: 'casa', minutos: -5 }, 'minutos', 'minutos, quando vem, é um número maior ou igual a zero');
  $conferirErro({ titulo: 'Comprar pão', categoria: 'casa', minutos: '10' }, 'minutos', '\'10\' é um texto, e não um número: a comparação \'10\' >= 0 dá true, porque o texto vira número nela. Confira o tipo com typeof');
});

test('dados certos não lançam', () => {
  for (const dados of [
    { titulo: 'Comprar pão', categoria: 'casa' },
    { titulo: 'Ler o capítulo de módulos', categoria: 'estudos', minutos: 0 },
    { titulo: 'Revisar o PR do login', categoria: 'trabalho', minutos: 30 },
  ]) {
    const r = $rodar(dados);
    if (!r.lancou) continue;
    const e = r.erro;
    if (e instanceof ReferenceError && /super/.test(e.message)) throw $semSuper(e);
    let porque = '';
    if (e?.campo === 'minutos' && dados.minutos === undefined) porque = ': minutos é opcional, então só confira quando ele vier (dados.minutos !== undefined)';
    else if (e?.campo === 'minutos') porque = ': ' + dados.minutos + ' é um número maior ou igual a zero';
    throw new Error('com ' + $mostrar(dados) + ', validarTarefa lançou (' + (e?.message ?? e) + '), e os dados estão certos' + porque);
  }
});

test('o primeiro campo com problema é o que aparece', () => {
  $conferirErro({ titulo: '', categoria: 'lazer', minutos: -1 }, 'titulo', 'o título vazio precisa lançar');
  $conferirErro({ titulo: 'Comprar pão', categoria: 'lazer', minutos: -1 }, 'categoria', 'a categoria lazer precisa lançar');
});

test('os dados recebidos não mudam', () => {
  const dados = { titulo: '  Comprar pão  ', categoria: 'casa', minutos: 5 };
  const antes = structuredClone(dados);
  const r = $rodar(dados);
  ok(!r.lancou, 'com ' + $mostrar(antes) + ', validarTarefa lançou (' + (r.erro?.message ?? r.erro) + '), e o título tem texto além dos espaços');
  eq(dados, antes, 'os dados recebidos mudaram: confira sem mexer neles (o trim() devolve um texto novo, sem trocar dados.titulo)');
});`,
          explain: c`Cada ´if´ confere um campo e lança na hora, então a ordem dos ´if´ é a ordem das mensagens: a pessoa vê o primeiro problema. O ´typeof´ antes do ´trim()´ protege de um título que não é texto, e o ´typeof dados.minutos === 'number'´ recusa o ´'10'´, que passaria num ´dados.minutos >= 0´, porque o texto vira número na comparação. Um campo de classe, ´name = 'ValidationError';´, também passa no lugar do ´this.name´.` },

        { id: 'js-03-l2-d2', type: 'desafio', nivel: 3,
          refs: [R.cause('Relançando um erro com a causa'), R.tryCatch('Cláusulas catch condicionais'), R.throw('Relançando uma exceção'), R.import('Importar uma única exportação de um módulo')],
          prompt: c`Agora a tarefa validada vai para o banco. A aba ´banco.js´ tem ´gravar(tarefa)´, que grava e devolve uma cópia com o ´id´ que o banco criou, ou lança o erro técnico do banco quando ele falha. Escreva ´salvar(dados)´:

- valida com a ´validarTarefa´ do desafio anterior, que já está no código inicial; a ´ValidationError´ dela sai **como veio**, e nada é gravado;
- grava com ´gravar(dados)´, importada de ´./banco.js´, e devolve a tarefa gravada;
- se ´gravar´ lançar, ´salvar´ lança um ´Error´ novo com o título da tarefa na mensagem, como ´não deu para salvar a tarefa "Comprar pão"´, e o erro do banco em ´cause´.`,
          contexto: c`Com ´dados = { titulo: 'Comprar pão', categoria: 'casa' }´:

| O que acontece | ´salvar(dados)´ |
|---|---|
| ´gravar´ grava | devolve a tarefa que ´gravar´ devolveu, com o ´id´ |
| o título chega vazio (´''´) | lança a ´ValidationError´ de ´validarTarefa´, com ´campo: 'titulo'´, e ´gravar´ nem é chamada |
| ´gravar´ lança ´Error: ENOSPC: no space left on device, write´ | lança ´Error: não deu para salvar a tarefa "Comprar pão"´, com ´cause´ igual ao erro de ´gravar´ |

Os testes usam ´falharNaProxima(erro)´, da aba ´banco.js´, para fazer o banco falhar, e conferem o que ficou gravado em ´gravadas´.`,
          dicas: [
            'São três passos, nesta ordem: validar, gravar e devolver. O primeiro já está pronto: é só chamar a `validarTarefa`. O `gravar` vem da aba `banco.js`, com um import.',
            'Só o `gravar` vai dentro do `try`. Se a validação também ficar lá dentro, o `catch` embrulha a `ValidationError` junto, e quem chama perde o `instanceof` e o `campo`.',
            'No `catch`, lance um `new Error` com o título na mensagem e um segundo argumento: o objeto de opções com o erro que chegou ao `catch`. Relançar o erro do banco como veio não serve: a mensagem dele não diz qual tarefa falhou.',
          ],
          files: { 'banco.js': BANCO_JS },
          starter: c`// A ValidationError e a validarTarefa do desafio anterior:
${VALIDATION_ERROR}

${VALIDAR_TAREFA}

// gravar(tarefa) está na aba banco.js: importe de lá.

function salvar(dados) {
  // valide, grave e devolva a tarefa gravada;
  // se o banco falhar, lance um Error com contexto e cause
}`,
          solution: c`import { gravar } from './banco.js';

${VALIDATION_ERROR}

${VALIDAR_TAREFA}

function salvar(dados) {
  validarTarefa(dados);
  try {
    return gravar(dados);
  } catch (erro) {
    throw new Error(´não deu para salvar a tarefa "§{dados.titulo}"´, { cause: erro });
  }
}`,
          tests: c`import { gravadas as $gravadas, falharNaProxima as $falharNaProxima } from './banco.js';

const $mostrar = (v) => JSON.stringify(v) ?? String(v);

// Roda salvar e devolve { valor } ou { erro }: alguns testes esperam que ela lance.
const $rodar = (dados) => {
  try {
    return { valor: salvar(dados) };
  } catch (erro) {
    return { erro };
  }
};

// Um erro de programação (nome que não existe, valor errado) que o catch do salvar embrulhou.
const $bugEmbrulhado = (e) => e?.cause instanceof ReferenceError || e?.cause instanceof TypeError;

// Explica em português um erro que o teste não esperava. Se o catch embrulhou um erro
// de programação, explica o de dentro, que é o que precisa de conserto.
const $explicarErro = (erro) => {
  const e = $bugEmbrulhado(erro) ? erro.cause : erro;
  const msg = (e !== erro ? String(erro.message) + ', e o cause dele é: ' : '') + String(e?.message ?? e);
  let porque = '';
  if (e instanceof ReferenceError && /gravar/.test(msg)) porque = ': a função gravar vem da aba banco.js. Importe com import { gravar } from \'./banco.js\'';
  else if (e instanceof ReferenceError && /super/.test(msg)) porque = ': o construtor da ValidationError usa this antes do super(mensagem)';
  else if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe (confira os nomes das funções e variáveis)';
  else if (e instanceof TypeError) porque = ': o código leu algo de um valor que não é o esperado';
  else if (typeof ValidationError === 'function' && e instanceof ValidationError) porque = ': os dados deste teste estão certos, e a validarTarefa não deveria lançar';
  return new Error('salvar lançou um erro (' + msg + ')' + porque);
};

test('grava a tarefa válida e devolve o que o banco gravou', () => {
  ok(typeof salvar === 'function', 'declare a função salvar(dados)');
  const antes = $gravadas.length;
  const r = $rodar({ titulo: 'Comprar pão', categoria: 'casa' });
  if (r.erro !== undefined) throw $explicarErro(r.erro);
  eq($gravadas.length, antes + 1, 'salvar precisa gravar a tarefa uma vez, com gravar(dados) de ./banco.js');
  ok(r.valor !== undefined, 'salvar devolveu undefined: devolva o que gravar() devolveu (faltou o return?)');
  ok(r.valor === $gravadas.at(-1), 'devolva a tarefa que gravar() devolveu, com o id que o banco criou, e não os dados recebidos');
});

test('dados inválidos: a ValidationError sai como veio, e nada é gravado', () => {
  const antes = $gravadas.length;
  const r = $rodar({ titulo: '', categoria: 'casa' });
  eq($gravadas.length, antes, 'salvar gravou uma tarefa sem título: valide com validarTarefa(dados) antes de chamar gravar');
  ok(r.erro !== undefined, 'com o título vazio, salvar devolveu ' + $mostrar(r.valor) + ' em vez de lançar: chame validarTarefa(dados) e deixe a ValidationError subir');
  const e = r.erro;
  if (typeof ValidationError === 'function' && e?.cause instanceof ValidationError) throw new Error('a ValidationError foi embrulhada num erro novo ("' + e.message + '"): ela precisa sair como veio, porque quem chama usa instanceof ValidationError e erro.campo para marcar o campo. Deixe a validação fora do try que embrulha os erros do banco, ou relance a ValidationError sem embrulhar');
  if (e instanceof ReferenceError || e instanceof TypeError) throw $explicarErro(e);
  ok(typeof ValidationError === 'function' && e instanceof ValidationError, 'com o título vazio, salvar precisa lançar a ValidationError da validarTarefa, e lançou ' + (e?.name ?? $mostrar(e)) + ': ' + (e?.message ?? ''));
  eq(e.campo, 'titulo', 'a ValidationError que sai de salvar é a da validarTarefa, com o campo titulo');
});

test('erro do banco: lança um Error novo, com o título e o original em cause', () => {
  const $erroDoBanco = new Error('ENOSPC: no space left on device, write');
  $falharNaProxima($erroDoBanco);
  let r;
  try {
    r = $rodar({ titulo: 'Comprar pão', categoria: 'casa' });
  } finally {
    $falharNaProxima(null);
  }
  if (r.erro instanceof ReferenceError || r.erro instanceof TypeError || $bugEmbrulhado(r.erro)) throw $explicarErro(r.erro);
  ok(r.erro !== undefined, 'o banco falhou, e salvar devolveu ' + $mostrar(r.valor) + ' em vez de lançar: um catch que só devolve um valor esconde a falha. Lance um Error com o contexto');
  ok(r.erro !== $erroDoBanco, 'salvar relançou o erro do banco como veio ("ENOSPC: …"), e a mensagem dele não diz o que o app estava fazendo: lance um new Error com o contexto e o original em { cause: erro }');
  ok(r.erro instanceof Error, 'lance um Error (new Error(...)), e não ' + $mostrar(r.erro));
  ok(r.erro.cause !== undefined, 'o erro novo não guarda o original (cause: undefined): passe { cause: erro } como segundo argumento do new Error, senão a mensagem do banco se perde');
  ok(r.erro.cause !== $erroDoBanco.message, 'cause precisa ser o próprio erro do banco, e não só a mensagem dele: { cause: erro }');
  ok(r.erro.cause === $erroDoBanco, 'cause precisa ser o erro que gravar() lançou, o mesmo objeto, e chegou ' + $mostrar(r.erro.cause));
  ok(!(typeof ValidationError === 'function' && r.erro instanceof ValidationError), 'a falha do banco não é um dado inválido: lance um Error comum, e não uma ValidationError');
  ok(String(r.erro.message).includes('Comprar pão'), 'a mensagem precisa dizer qual tarefa não foi salva (o título "Comprar pão"), e chegou "' + r.erro.message + '"');
});`,
          explain: c`Com só o ´gravar´ no ´try´, a ´ValidationError´ nem passa pelo ´catch´: ela sai da ´validarTarefa´ direto para quem chamou, com o ´campo´. Um ´try´ em volta de tudo também passa, desde que o ´catch´ relance a ´ValidationError´ como veio (´if (erro instanceof ValidationError) throw erro;´). O erro novo conta qual tarefa falhou, e o ´cause´ guarda o ´ENOSPC´ para quem for investigar o banco.` },
      ],
    },

    // ─────────────────────────────── Lição 3 ───────────────────────────────
    {
      id: 'js-03-l3', title: 'Erros em código assíncrono e import() dinâmico', minutes: 45,
      refs: [R.usandoPromises('Propagação de erros'), R.await(), R.importDinamico(), R.modulos('Carregamento dinâmico do módulo')],
      theory: c`
Com ´await´, um erro assíncrono vira um ´throw´ comum, e tudo da lição 2 vale. O cuidado está nos lugares onde a Promise escapa do ´try´.

### ´await´ dentro do ´try´

O ´catch´ só vê a rejeição de uma Promise esperada **dentro** do ´try´:

´´´js
async function carregar() {
  try {
    const tarefas = await buscarTarefas();   // a rejeição vira um throw nesta linha
    return tarefas;
  } catch (erro) {
    throw new Error('não deu para carregar as tarefas', { cause: erro });
  }
}
´´´

Sem o ´await´, ´buscarTarefas()´ devolve a Promise na hora, o ´try´ termina sem erro e, quando a Promise rejeitar, o ´catch´ já ficou para trás. Vale também para o ´return´: dentro de um ´try´, escreva ´return await buscarTarefas()´, como você viu no módulo Promises, async/await e fetch.

### Promise rejeitada sem ninguém para tratar

Uma função ´async´ chamada sem ´await´ e sem ´.catch´ deixa a rejeição solta:

´´´js
async function salvarRascunho(texto) {
  throw new Error('disco cheio');
}

salvarRascunho('…');        // ninguém espera esta Promise
console.log('depois');
´´´

- No Node, o programa escreve ´depois´ e logo em seguida **termina**, com o erro e o código de saída 1, como você viu no módulo Assincronia e event loop. O que estava agendado, como um ´setTimeout´, não roda mais.
- No navegador, a página continua, e o console mostra o erro como ´Uncaught (in promise)´.

Quando você não quer esperar, mas precisa tratar, pendure um ´.catch´ na Promise:

´´´js
salvarRascunho(texto).catch((erro) => console.error('rascunho não salvo', erro));
´´´

´window.addEventListener('unhandledrejection', …)´ no navegador e ´process.on('unhandledRejection', …)´ no Node avisam de toda rejeição solta do programa. Servem para registrar o que escapou, e não para tratar o erro.

### ´import()´: carregar só quando precisa

O ´import´ do topo do arquivo carrega tudo quando o programa começa. Uma parte que quase nunca é usada, como um relatório pesado ou a tradução para outro idioma, pode esperar o pedido. O ´import()´ carrega um módulo na hora em que é chamado:

´´´js
const modulo = await import('./idiomas/en.js');
const textos = modulo.default;    // o export default do arquivo
´´´

- ´import()´ devolve uma Promise do objeto do módulo, o mesmo do ´import * as´: os exports nomeados são chaves dele, e o default fica em ´.default´.
- O código do arquivo roda no primeiro ´import()´. Os próximos recebem o mesmo objeto, sem rodar o arquivo de novo.
- O caminho é relativo ao arquivo que chama o ´import()´, como no ´import´ do topo.
- Um arquivo que não existe faz a Promise rejeitar com ´ERR_MODULE_NOT_FOUND´.

O caminho do ´import()´ pode ser montado na hora, e é aí que mora o perigo. Nunca monte o caminho direto com o que chegou de fora, de um formulário, da URL ou do terminal. Confira numa lista dos valores conhecidos **antes**:

´´´js
const IDIOMAS = ['pt', 'en', 'es'];

async function carregarIdioma(codigo) {
  if (!IDIOMAS.includes(codigo)) {
    throw new ValidationError(´idioma desconhecido: §{codigo}´, 'idioma');
  }
  const modulo = await import(´./idiomas/§{codigo}.js´);
  return modulo.default;
}
´´´

Sem a lista, ´carregarIdioma('../config')´ carregaria ´./config.js´, um arquivo que não tem nada a ver com idiomas, e um código que não existe viraria um ´ERR_MODULE_NOT_FOUND´ com o caminho interno do projeto, em vez de uma mensagem para a pessoa.

### Uma entrada que trata tudo num só lugar

As funções de baixo, como ´validarTarefa´, ´buscarTarefas´ e ´carregarRelatorio´, só lançam. Quem conversa com a pessoa é a **entrada** do programa, o ´main.js´: ela chama as peças dentro de um ´try´ e transforma cada tipo de erro numa mensagem.

´´´js
// main.js: node src/main.js resumo
import { ValidationError } from './erros.js';
import { carregarRelatorio } from './relatorios.js';
import { tarefas } from './tarefas.js';

try {
  const gerar = await carregarRelatorio(process.argv[2]);
  console.log(gerar(tarefas));
} catch (erro) {
  if (erro instanceof ValidationError) {
    console.log(´Confira o §{erro.campo}: §{erro.message}´);
  } else {
    console.log('Algo deu errado. Tente de novo.');
    console.error(erro);         // o erro inteiro, com a pilha e o cause, para quem vai consertar
    process.exitCode = 1;
  }
}
´´´

- Cada erro conhecido vira uma frase que diz o que fazer.
- O inesperado vira uma frase genérica para a pessoa, e o erro inteiro vai para o ´console.error´: engolido, ninguém descobriria o que quebrou.
- Uma mensagem por falha, num lugar só: nada de ´console.log´ perdido no meio de ´api.js´, nem a mesma falha avisada duas vezes.
`,
      exercises: [
        { id: 'js-03-l3-x1', type: 'exemplo', nivel: 1,
          refs: [R.await('Descrição'), R.usandoPromises('Propagação de erros'), R.promiseCatch('Usando o método catch')],
          prompt: c`A mesma busca que falha, com e sem ´await´ dentro do ´try´. A trilha simula a rede fora do ar. Clique em **Executar no Node** para conferir.`,
          code: c`// a trilha simula a API: este fetch responde sem sair para a internet
import { simularFetch } from './fetch-falso.js';
const fetch = simularFetch({ '/tarefas': { falhaDeRede: true } });

async function buscarTarefas() {
  const resposta = await fetch('/tarefas');
  if (!resposta.ok) throw new Error('falha: ' + resposta.status);
  return resposta.json();
}

async function comAwait() {
  try {
    return await buscarTarefas();    // a rejeição vira um throw aqui dentro
  } catch (erro) {
    return 'o catch pegou: ' + erro.message;
  }
}

async function semAwait() {
  try {
    return buscarTarefas();          // a Promise sai do try antes de rejeitar
  } catch (erro) {
    return 'o catch pegou: ' + erro.message;
  }
}

console.log(await comAwait());
await semAwait().catch((erro) => console.log('escapou do catch:', erro.message));`,
          output: `o catch pegou: fetch failed
escapou do catch: fetch failed`,
          explain: c`Em ´comAwait´, o ´await´ transforma a rejeição num ´throw´ dentro do ´try´, e o ´catch´ pega. Em ´semAwait´, o ´return´ entrega a Promise ainda pendente, o ´try´ termina sem erro, e a rejeição chega depois, direto para quem chamou: o ´catch´ de dentro nem vê. Aqui quem chamou pendurou um ´.catch´; sem ele, a rejeição ficaria solta, e o Node terminaria o programa com o erro.` },

        { id: 'js-03-l3-q1', type: 'quiz', nivel: 1,
          refs: [R.rejeicaoSolta('Usage notes'), R.usandoPromises('Propagação de erros')],
          q: 'Este código roda no Node. O que acontece?',
          code: c`async function salvarRascunho() {
  throw new Error('disco cheio');
}

salvarRascunho();
console.log('depois');
setTimeout(() => console.log('um segundo depois'), 1000);`,
          options: [
            'Mostra `depois` e `um segundo depois`; o erro some, porque ninguém esperou a Promise',
            'Para no `throw`, antes de mostrar `depois`, como um erro síncrono',
            'Mostra `depois` e termina com o erro; `um segundo depois` nunca aparece',
            'Mostra `depois`, `um segundo depois` e só então o erro, quando o programa acaba',
          ],
          answer: 2,
          explain: c`Chamada sem ´await´, ´salvarRascunho´ devolve uma Promise rejeitada, e o código segue: ´depois´ aparece. Logo em seguida, o Node percebe que ninguém tratou a rejeição e termina o programa com o erro e o código de saída 1, sem esperar o ´setTimeout´. Um ´await´ dentro de um ´try´, ou um ´.catch´ pendurado na Promise, resolveria. No navegador, a página seguiria, com o erro no console.` },

        { id: 'js-03-l3-s1', type: 'saida', nivel: 2,
          refs: [R.importDinamico('Module namespace object'), R.modulos('Carregamento dinâmico do módulo')],
          prompt: 'Dois arquivos, rodando `node main.js`. O `relatorio.js` só é carregado com `import()`. O que aparece na saída, linha por linha?',
          dicas: ['O código de um módulo roda na primeira vez que ele é importado, e não antes. E o `import()` de um arquivo que não existe rejeita como qualquer Promise.'],
          code: arquivos(['relatorio.js', S3_RELATORIO], ['main.js', S3_MAIN]),
          run: S3_MAIN,
          files: { 'relatorio.js': S3_RELATORIO + '\n' },
          answer: `início
carregando relatorio.js
Resumo 2 tarefas
true
ERR_MODULE_NOT_FOUND`,
          hint: c`O segundo ´import()´ do mesmo arquivo não roda o código dele de novo.`,
          explain: c`O ´relatorio.js´ só roda no primeiro ´import()´, depois do ´início´. A Promise entrega o objeto do módulo: os nomeados são chaves dele, e o default fica em ´.default´. O segundo ´import()´ recebe o mesmo objeto, sem rodar o arquivo de novo. E um arquivo que não existe faz a Promise rejeitar; o ´try´ com ´await´ pega o erro, com o código ´ERR_MODULE_NOT_FOUND´.` },

        { id: 'js-03-l3-d1', type: 'desafio', nivel: 2,
          refs: [R.importDinamico('Importing modules with a non-literal specifier'), R.importDinamico('Importing defaults'), R.includes(), R.hasOwn()],
          prompt: c`O app tem relatórios na pasta ´relatorios/´, um por arquivo, e cada arquivo exporta como default a função que gera o relatório a partir da lista de tarefas. Eles são pouco usados, então só carregam quando alguém pede. Escreva ´carregarRelatorio(tipo)´, uma função ´async´ que:

- para ´'resumo'´ e ´'categorias'´, carrega ´relatorios/<tipo>.js´ com ´import()´ e devolve a função do relatório, o export default do arquivo;
- para qualquer outro tipo, lança uma ´ValidationError´ com ´campo: 'tipo'´ e o tipo na mensagem, como ´tipo de relatório desconhecido: mensal´, **sem** tentar importar nada.

A ´ValidationError´ é a mesma da lição 2, agora num arquivo só dela: a aba ´erros.js´. Importe de lá.`,
          contexto: c`| ´tipo´ | O que ´carregarRelatorio´ faz |
|---|---|
| ´'resumo'´ | a função de ´resumo.js´: chamada com a lista, ela dá ´'5 tarefas, 3 pendentes'´ |
| ´'categorias'´ | a função de ´categorias.js´ |
| ´'mensal'´ | lança ´ValidationError´ com ´campo: 'tipo'´ |
| ´'../tarefas'´ | lança ´ValidationError´, sem carregar ´tarefas.js´ |

Cada relatório anota em ´globalThis.relatoriosCarregados´ quando roda: os testes conferem que ele só carrega quando é pedido.`,
          dicas: [
            'Primeiro a conferência, depois o `import()`: com um tipo fora da lista, a função lança antes de montar qualquer caminho.',
            'Uma lista com os dois tipos conhecidos e o `includes` decidem quem passa. Conferir só se o arquivo existe não basta: `../tarefas` aponta para um arquivo que existe, fora da pasta `relatorios`.',
            'O `import()` devolve uma Promise: espere com `await`. O que chega é o objeto do módulo, e a função do relatório está no `.default` dele. O caminho é relativo ao seu código: `./relatorios/`, o tipo e `.js`.',
          ],
          files: {
            'erros.js': ERROS_SO_VALIDACAO,
            'tarefas.js': TAREFAS_JS,
            'relatorios/resumo.js': RELATORIO_RESUMO,
            'relatorios/categorias.js': RELATORIO_CATEGORIAS,
          },
          starter: c`import { ValidationError } from './erros.js';

// Os tipos de relatório são os arquivos da pasta relatorios:
// 'resumo' (relatorios/resumo.js) e 'categorias' (relatorios/categorias.js).

async function carregarRelatorio(tipo) {
  // confira o tipo, carregue o arquivo com import()
  // e devolva a função do relatório (o export default)
}`,
          solution: c`import { ValidationError } from './erros.js';

const TIPOS = ['resumo', 'categorias'];

async function carregarRelatorio(tipo) {
  if (!TIPOS.includes(tipo)) {
    throw new ValidationError(´tipo de relatório desconhecido: §{tipo}´, 'tipo');
  }
  const modulo = await import(´./relatorios/§{tipo}.js´);
  return modulo.default;
}`,
          tests: c`import { ValidationError as $ValidationError } from './erros.js';
import { tarefas as $tarefas } from './tarefas.js';

// Os relatórios que já tinham rodado antes do primeiro teste: um import no topo do arquivo carrega todos de cara.
// A espera curta deixa terminar uma chamada de teste solta no topo do código (sem await), que entra na foto.
await new Promise((resolve) => setTimeout(resolve, 50));
const $carregadosNoInicio = [...(globalThis.relatoriosCarregados ?? [])];
const $carregados = () => globalThis.relatoriosCarregados ?? [];
const $mostrar = (v) => (typeof v === 'function' ? 'uma função' : JSON.stringify(v) ?? String(v));
// Um caminho de arquivo desta execução, a partir da pasta dela: './tarefas.js'.
const $relativo = (url) => String(url ?? '').replace(new URL('.', import.meta.url).href, './');

// Uma Promise que rejeita sem ninguém esperar por ela derrubaria o processo antes de mostrar os resultados:
// aqui ela só aparece no console, e os testes explicam o engano.
process.on('unhandledRejection', (e) => console.warn('Promise rejeitada sem await: ' + (e?.message ?? e)));

// Roda carregarRelatorio e devolve { valor } ou { erro }: alguns testes esperam que ela lance.
const $rodar = async (tipo) => {
  ok(typeof carregarRelatorio === 'function', 'declare a função carregarRelatorio(tipo)');
  try {
    return { valor: await carregarRelatorio(tipo) };
  } catch (erro) {
    return { erro };
  }
};

// Explica em português um erro que o teste não esperava.
const $explicarErro = (tipo, e) => {
  const msg = String(e?.message ?? e);
  let porque = '';
  if (e?.code === 'ERR_MODULE_NOT_FOUND') return new Error('carregarRelatorio(' + $mostrar(tipo) + ') tentou importar ' + $relativo(e.url) + ', que não existe: o import() resolve o caminho a partir do seu código, e o relatório está em ./relatorios/' + tipo + '.js');
  if (e instanceof $ValidationError || e?.name === 'ValidationError') porque = ': ' + tipo + ' é um dos tipos conhecidos, e só os outros lançam';
  else if (e instanceof ReferenceError) porque = ': o código usa um nome que não existe (a ValidationError vem da aba erros.js: importe de lá)';
  else if (e instanceof TypeError) porque = ': o código usou um valor que não é o esperado';
  return new Error('carregarRelatorio(' + $mostrar(tipo) + ') lançou um erro (' + msg + ')' + porque);
};

// Os relatórios que rodaram depois da foto "antes": um arquivo só roda no primeiro import, então só aparece uma vez.
const $novosDesde = (antes) => $carregados().filter((t) => !antes.includes(t));
const $arquivos = (tipos) => tipos.map((t) => 'relatorios/' + t + '.js').join(' e ');

// Confere a função devolvida para um tipo conhecido.
const $conferirRelatorio = async (tipo, esperado) => {
  const antes = [...$carregados()];
  const r = await $rodar(tipo);
  if (r.erro !== undefined) throw $explicarErro(tipo, r.erro);
  const v = r.valor;
  const chamada = 'carregarRelatorio(\'' + tipo + '\') ';
  ok(!(v !== null && typeof v === 'object' && 'default' in v), chamada + 'devolveu o módulo inteiro, o objeto que o import() entrega: a função do relatório é o export default dele, em modulo.default');
  ok(typeof v === 'function', chamada + 'precisa devolver a função do relatório, e devolveu ' + $mostrar(v) + (v === undefined ? ': faltou o return, ou o .default foi lido da Promise que o import() devolve. Espere o módulo com await e devolva o .default dele' : ''));
  ok($carregados().includes(tipo), chamada + 'devolveu uma função, mas relatorios/' + tipo + '.js não rodou: carregue esse arquivo com import()');
  const outros = $novosDesde(antes).filter((t) => t !== tipo);
  ok(outros.length === 0, chamada + 'também carregou ' + $arquivos(outros) + ': importe só o arquivo do tipo pedido, e não todos os relatórios para depois escolher');
  eq(v($tarefas), esperado, chamada + 'devolve a função de relatorios/' + tipo + '.js');
  ok(v === (await import('./relatorios/' + tipo + '.js')).default, chamada + 'precisa devolver o próprio export default de relatorios/' + tipo + '.js, e não outra função');
};

// Confere que um tipo fora da lista vira ValidationError. destino: o arquivo que o caminho montado carregaria.
const $conferirRecusa = async (tipo, destino) => {
  const r = await $rodar(tipo);
  const quando = 'com o tipo ' + $mostrar(tipo) + ', carregarRelatorio ';
  if (r.erro === undefined) {
    if (destino) throw new Error(quando + 'não lançou (devolveu ' + $mostrar(r.valor) + '): um caminho montado com esse tipo leva a ' + destino + ', que não é um relatório da lista. Confira o tipo numa lista dos tipos conhecidos antes de montar o caminho, e lance ValidationError para o resto');
    throw new Error(quando + 'devolveu ' + $mostrar(r.valor) + ' em vez de lançar uma ValidationError: confira o tipo numa lista dos tipos conhecidos');
  }
  const e = r.erro;
  if (e?.code === 'ERR_MODULE_NOT_FOUND') throw new Error(quando + 'tentou importar ' + $relativo(e.url) + ', que não existe (ERR_MODULE_NOT_FOUND): o import() rodou com um tipo que ninguém conferiu. Confira o tipo numa lista dos tipos conhecidos antes de montar o caminho, e lance ValidationError para o resto');
  if (e instanceof ReferenceError) throw new Error(quando + 'lançou um ReferenceError (' + e.message + '): o código usa um nome que não existe. A ValidationError vem da aba erros.js: import { ValidationError } from \'./erros.js\'');
  if (e instanceof TypeError) throw new Error(quando + 'quebrou com um TypeError (' + e.message + '): confira o tipo contra a lista antes de usar qualquer método nele');
  if (e instanceof Error && e.name === 'ValidationError' && !(e instanceof $ValidationError)) throw new Error(quando + 'lançou uma ValidationError que não é a de ./erros.js: importe a classe de lá em vez de declarar outra. Duas classes com o mesmo nome são classes diferentes, e o instanceof de quem chama só reconhece a de erros.js');
  ok(e instanceof $ValidationError, quando + 'precisa lançar uma ValidationError (a de ./erros.js), e lançou ' + (e?.name ?? $mostrar(e)) + ': ' + (e?.message ?? ''));
  eq(e.campo, 'tipo', quando + 'lançou uma ValidationError, mas o campo dela precisa ser "tipo"');
  if (typeof tipo === 'string' && tipo !== '') ok(String(e.message).includes(tipo), quando + 'lançou, mas a mensagem precisa dizer qual tipo chegou (' + tipo + '), como "tipo de relatório desconhecido: ' + tipo + '", e chegou "' + e.message + '"');
};

// Este teste vem primeiro, com os relatórios ainda sem carregar: um tipo recusado não pode rodar nenhum deles.
test('tipo desconhecido lança ValidationError, sem tentar importar', async () => {
  for (const tipo of ['mensal', '', undefined]) {
    const antes = [...$carregados()];
    await $conferirRecusa(tipo);
    const novos = $novosDesde(antes);
    ok(novos.length === 0, 'com o tipo ' + $mostrar(tipo) + ', carregarRelatorio lançou a ValidationError, mas antes carregou ' + $arquivos(novos) + ': conferiu o tipo depois de importar. Confira o tipo primeiro, e só então importe o arquivo do tipo pedido');
  }
});

test('resumo: carrega relatorios/resumo.js e devolve a função dele', async () => {
  await $conferirRelatorio('resumo', '5 tarefas, 3 pendentes');
});

test('categorias: carrega relatorios/categorias.js e devolve a função dele', async () => {
  await $conferirRelatorio('categorias', 'casa: 2 · trabalho: 2 · estudos: 1');
});

test('os relatórios só carregam quando são pedidos', () => {
  const quais = $carregadosNoInicio.length === 1 ? 'o relatório ' + $carregadosNoInicio[0] + ' já tinha' : 'os relatórios ' + $carregadosNoInicio.join(' e ') + ' já tinham';
  ok($carregadosNoInicio.length === 0, quais + ' carregado antes de os testes começarem: um import no topo do arquivo carrega tudo quando o programa começa. Carregue com import() dentro de carregarRelatorio (e, se o seu código chama carregarRelatorio fora de uma função para testar, apague essa chamada)');
});

test('tipo que monta um caminho para fora da lista lança ValidationError', async () => {
  await $conferirRecusa('../tarefas', './tarefas.js');
  await $conferirRecusa('resumo/../../erros', './erros.js');
  await $conferirRecusa('../relatorios/resumo', './relatorios/resumo.js por um caminho torto');
});`,
          explain: c`A lista dos tipos conhecidos é a porta: só ´'resumo'´ e ´'categorias'´ chegam ao ´import()´, e todo o resto vira uma ´ValidationError´ que a tela sabe explicar. Um ´switch´ com um ´case´ por tipo e o ´import()´ escrito em cada um também passa. Num objeto de carregadores (´{ resumo: () => import('./relatorios/resumo.js'), … }´), confira com ´Object.hasOwn(carregadores, tipo)´, porque ´carregadores['toString']´ existe em todo objeto. O que não passa é montar o caminho primeiro e torcer, porque ´'../tarefas'´ carregaria um arquivo que não é relatório. Também não passa importar os dois relatórios para depois escolher: o pedido de um deles carregaria o outro à toa.` },

        { id: 'js-03-l3-d2', type: 'desafio', nivel: 3,
          refs: [R.await('Descrição'), R.instanceof(), R.consoleError(), R.usandoPromises('Propagação de erros')],
          prompt: c`É a entrada do formulário de nova tarefa: a tela chama ´enviarFormulario(dados)´ e mostra a frase que ela devolver. As peças estão nas abas: ´validar.js´ tem a ´validarTarefa´ da lição 2, e ´api.js´ tem ´criarTarefa(dados)´, que faz o POST e traduz as falhas para as classes de ´erros.js´. Escreva ´enviarFormulario(dados)´, uma função ´async´ que valida, cria a tarefa na API e **sempre devolve uma frase**, sem lançar:

| O que aconteceu | A frase |
|---|---|
| a API criou a tarefa | ´Tarefa criada: Comprar pão (id 7).´ |
| ´ValidationError´ | ´Confira o campo titulo: o título é obrigatório.´ (o ´campo´ e a ´message´ do erro) |
| ´NetworkError´ | ´Sem conexão. Confira a internet e tente de novo.´ |
| ´HttpError´ | ´O servidor respondeu 503. Tente de novo mais tarde.´ (o ´status´ do erro) |
| qualquer outro erro | ´Algo deu errado. Tente de novo.´, e o erro inteiro vai para o ´console.error´ |`,
          contexto: c`Os testes trocam o ´fetch´ por uma API simulada a cada teste: ´POST /tarefas´ responde 201 com a tarefa criada (´id: 7´), ou falha sem rede, com um status de erro ou com um corpo que não é JSON. Eles conferem a frase devolvida e as chamadas: com dados inválidos, nada vai para a API.

No caso inesperado, o ´.json()´ de ´api.js´ lança um ´SyntaxError´, e os testes conferem que o ´console.error´ recebeu esse erro, e não só a mensagem dele.`,
          dicas: [
            'Tudo dentro de um `try`: a validação e a chamada à API. No `catch`, um `if` por classe de erro, com `instanceof`, na ordem da tabela.',
            'A `criarTarefa` é `async`: dentro do `try`, ela precisa de `await`. Sem ele, a falha chega depois de o `try` terminar, o `catch` não vê, e a frase sai com `undefined`.',
            'Cada `if` devolve a frase da sua linha, montada com o `campo`, a `message` ou o `status` do erro. O que não cair em nenhum `if` é o inesperado: passe o próprio erro para o `console.error` e devolva a frase genérica.',
          ],
          files: { 'erros.js': ERROS_DO_APP, 'validar.js': VALIDAR_JS, 'api.js': API_JS },
          starter: c`import { ValidationError, HttpError, NetworkError } from './erros.js';
import { validarTarefa } from './validar.js';
import { criarTarefa } from './api.js';

async function enviarFormulario(dados) {
  // valide, crie a tarefa na API e devolva a frase para a pessoa;
  // cada falha vira a frase da tabela
}`,
          solution: c`import { ValidationError, HttpError, NetworkError } from './erros.js';
import { validarTarefa } from './validar.js';
import { criarTarefa } from './api.js';

async function enviarFormulario(dados) {
  try {
    validarTarefa(dados);
    const criada = await criarTarefa(dados);
    return ´Tarefa criada: §{criada.titulo} (id §{criada.id}).´;
  } catch (erro) {
    if (erro instanceof ValidationError) return ´Confira o campo §{erro.campo}: §{erro.message}.´;
    if (erro instanceof NetworkError) return 'Sem conexão. Confira a internet e tente de novo.';
    if (erro instanceof HttpError) return ´O servidor respondeu §{erro.status}. Tente de novo mais tarde.´;
    console.error(erro);
    return 'Algo deu errado. Tente de novo.';
  }
}`,
          tests: c`import { ValidationError as $ValidationError, HttpError as $HttpError, NetworkError as $NetworkError } from './erros.js';

const $novaTarefa = () => ({ titulo: 'Comprar pão', categoria: 'casa' });
const $mostrar = (v) => (v instanceof Promise ? 'uma Promise' : JSON.stringify(v) ?? String(v));
const $GENERICA = 'Algo deu errado. Tente de novo.';

// Instala a API de teste no fetch global e devolve o fetch simulado (com as chamadas anotadas em f.chamadas).
// Uma simularFetch declarada no seu código esconde a dos testes, e o teste avisa antes de rodar.
const $instalar = (resposta) => {
  ok(simularFetch === globalThis.simularFetch, 'o seu código declara uma simularFetch, que esconde a que os testes usam: apague essa declaração. Nos desafios, os testes simulam a API por você');
  const f = simularFetch({ 'POST /tarefas': resposta });
  globalThis.fetch = f;
  return f;
};

// A API que cria: 201 com a tarefa, id 7.
const $apiQueCria = () => $instalar((pedido) => ({ status: 201, json: { id: 7, status: 'pendente', ...JSON.parse(pedido.body) } }));

// Uma Promise que rejeita sem ninguém esperar por ela (uma criarTarefa sem await, por exemplo) derrubaria o processo
// antes de mostrar os resultados: aqui ela só aparece no console, e os testes explicam o engano.
process.on('unhandledRejection', (e) => console.warn('Promise rejeitada sem await: ' + (e?.message ?? e)));

// Roda enviarFormulario anotando o que foi para o console.error; devolve { valor, erro, errosNoConsole }.
const $rodar = async (dados) => {
  ok(typeof enviarFormulario === 'function', 'declare a função enviarFormulario(dados)');
  const errosNoConsole = [];
  const original = console.error;
  console.error = (...args) => errosNoConsole.push(args);
  try {
    return { valor: await enviarFormulario(dados), errosNoConsole };
  } catch (erro) {
    return { erro, errosNoConsole };
  } finally {
    console.error = original;
  }
};

// Confere que a chamada devolveu uma frase, com uma explicação para cada jeito de a falha escapar.
// quando: o que a API fez neste teste.
const $conferirFrase = (r, quando, esperada) => {
  const e = r.erro;
  if (e !== undefined) {
    if (e instanceof ReferenceError) throw new Error(quando + 'enviarFormulario lançou um ReferenceError (' + e.message + '): o código usa um nome que não existe. As peças vêm das abas: erros.js, validar.js e api.js');
    if (e instanceof $NetworkError || e instanceof $HttpError) throw new Error(quando + 'enviarFormulario rejeitou com ' + e.name + ' em vez de devolver a frase: a rejeição de criarTarefa escapou do try. Dentro do try, espere com await (const criada = await criarTarefa(dados), ou return await …), senão o catch nem vê a falha');
    throw new Error(quando + 'enviarFormulario lançou ' + (e?.name ?? $mostrar(e)) + ' (' + (e?.message ?? '') + ') em vez de devolver a frase: a entrada trata todas as falhas e sempre devolve uma frase para a pessoa');
  }
  const v = r.valor;
  ok(typeof v === 'string', quando + 'enviarFormulario precisa devolver a frase, um texto, e devolveu ' + $mostrar(v) + (v === undefined ? ' (faltou o return?)' : ''));
  if (/undefined/.test(v) && /^Tarefa criada/.test(v)) throw new Error(quando + 'a frase saiu "' + v + '": faltou await antes de criarTarefa(dados)? Sem ele, você tem a Promise, e não a tarefa, e uma falha da API escapa do try');
  if (v === $GENERICA && esperada !== $GENERICA) throw new Error(quando + 'enviarFormulario devolveu a frase genérica, e esta falha tem frase própria: "' + esperada + '". Separe os erros no catch com instanceof, um if por classe');
  eq(v, esperada, quando + 'a frase devolvida');
};

test('cria a tarefa e devolve a frase de sucesso', async () => {
  const f = $apiQueCria();
  const dados = $novaTarefa();
  const r = await $rodar(dados);
  $conferirFrase(r, 'com a API criando a tarefa, ', 'Tarefa criada: Comprar pão (id 7).');
  eq(f.chamadas.length, 1, 'enviarFormulario precisa criar a tarefa com um POST só, pela criarTarefa(dados)');
  eq(JSON.parse(f.chamadas[0].body), dados, 'o corpo do POST são os dados recebidos: passe-os para criarTarefa(dados) como vieram');
});

test('dado inválido: frase com o campo, sem chamar a API', async () => {
  for (const [dados, esperada] of [
    [{ titulo: '', categoria: 'casa' }, 'Confira o campo titulo: o título é obrigatório.'],
    [{ titulo: 'Comprar pão', categoria: 'lazer' }, 'Confira o campo categoria: a categoria precisa ser casa, trabalho ou estudos.'],
  ]) {
    const f = $apiQueCria();
    const r = await $rodar(dados);
    eq(f.chamadas.length, 0, 'com ' + $mostrar(dados) + ', enviarFormulario chamou a API: valide com validarTarefa(dados) antes de criarTarefa, e com dados inválidos nada vai para o servidor');
    $conferirFrase(r, 'com ' + $mostrar(dados) + ', ', esperada);
  }
});

test('sem rede: frase de conexão', async () => {
  $instalar({ falhaDeRede: true });
  $conferirFrase(await $rodar($novaTarefa()), 'sem rede, ', 'Sem conexão. Confira a internet e tente de novo.');
});

test('API com status de erro: frase com o status', async () => {
  for (const status of [503, 409]) {
    $instalar({ status, json: { erro: 'não deu' } });
    $conferirFrase(await $rodar($novaTarefa()), 'com a API respondendo ' + status + ', ', 'O servidor respondeu ' + status + '. Tente de novo mais tarde.');
  }
});

test('erro inesperado: frase genérica e o erro inteiro no console.error', async () => {
  $instalar({ status: 201, texto: 'tarefa criada' });
  const r = await $rodar($novaTarefa());
  const quando = 'com a API respondendo um corpo que não é JSON (o .json() lança SyntaxError), ';
  $conferirFrase(r, quando, $GENERICA);
  const logados = r.errosNoConsole.flat();
  ok(logados.length > 0, quando + 'nada foi para o console.error: o erro inesperado sumiu, e ninguém descobriria o que quebrou. Passe o próprio erro para o console.error antes de devolver a frase genérica');
  ok(logados.some((a) => a instanceof SyntaxError), quando + 'o console.error recebeu ' + logados.map($mostrar).join(', ') + ', e não o erro: passe o próprio objeto (console.error(erro)), que traz a pilha e o cause, e não só a mensagem dele');
});`,
          explain: c`A entrada é o único lugar que conversa com a pessoa: ´validarTarefa´ e ´criarTarefa´ só lançam, e o ´catch´ escolhe a frase pelo tipo do erro. O ´await´ dentro do ´try´ é o que traz as falhas da API até o ´catch´. O inesperado não ganha frase própria, porque ninguém sabe o que foi: a pessoa recebe a frase genérica, e o ´console.error´ guarda o erro inteiro, com a pilha, para quem for consertar. Um ´else if´ em cadeia, no lugar dos ´if´ com ´return´, dá no mesmo.` },
      ],
    },
  ],
  project: {
    id: 'js-03-p',
    title: 'Biblioteca de tarefas em módulos',
    brief: c`Quebre o código do app de tarefas em módulos: os dados, os filtros, os relatórios carregados sob demanda, os erros próprios e uma entrada que trata tudo num só lugar.

Este projeto tem vários arquivos, então ele sai do Playground: crie uma pasta nova no seu computador, fora da trilha, com um ´package.json´ que tem ´"type": "module"´, e rode ´node src/main.js listar´ no terminal, como no módulo Runtime e primeiros scripts. Ainda não há um servidor de verdade: o ´api.js´ da estrutura sugerida finge a API com uma pausa, e a falha vem do terminal (´--falha=rede´ ou ´--falha=500´). Quando terminar, cole os arquivos na entrega desta página, um depois do outro, cada um com o nome dele num comentário.`,
    starter: c`tarefas-em-modulos/
  package.json          { "type": "module" }
  src/
    main.js             a entrada: lê o comando, chama as peças e trata todos os erros
    tarefas.js          export const tarefas = [...]
    filtros.js          pendentes, daCategoria e porCategoria (exports nomeados)
    erros.js            ValidationError, HttpError e NetworkError
    validar.js          validarTarefa(dados)
    api.js              buscarTarefas() e criarTarefa(dados): o começo está abaixo
    relatorios/
      resumo.js         export default function (tarefas)
      categorias.js     export default function (tarefas)

// ── src/api.js ──
// Finge a API: responde depois de uma pausa. A falha vem do terminal:
//   node src/main.js listar --falha=rede
//   node src/main.js criar "Comprar pão" casa --falha=500
import { HttpError, NetworkError } from './erros.js';
import { tarefas } from './tarefas.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const falha = process.argv.find((a) => a.startsWith('--falha='))?.slice('--falha='.length);

async function pedir(caminho, responder) {
  await sleep(200); // finge a demora da rede
  if (falha === 'rede') throw new NetworkError(caminho, { cause: new TypeError('fetch failed') });
  if (falha === '500') throw new HttpError(500, caminho);
  return responder();
}

export const buscarTarefas = () => pedir('/tarefas', () => structuredClone(tarefas));
export const criarTarefa = (dados) => pedir('/tarefas', () => ({ id: tarefas.length + 1, status: 'pendente', ...dados }));

// ── src/main.js ──
//   node src/main.js listar
//   node src/main.js criar "Comprar pão" casa
//   node src/main.js relatorio resumo
const [comando, ...resto] = process.argv.slice(2).filter((a) => !a.startsWith('--'));`,
    requirements: [
      'Cada arquivo tem uma responsabilidade e exporta só o que os outros usam; todo import usa caminho relativo com `.js`, e o programa roda com `node src/main.js`',
      '`filtros.js` tem só exports nomeados, e cada relatório de `relatorios/` tem um `export default`, importado com o nome que o código escolher',
      '`erros.js` tem as três classes, todas com `extends Error`, o `name` certo e o dado de cada uma: `campo` na `ValidationError`, `status` na `HttpError` e o erro original em `cause` na `NetworkError`',
      '`node src/main.js criar "" casa` mostra `Confira o campo titulo: …` sem chamar a API: a `validarTarefa` lança `ValidationError` para título vazio, categoria fora da lista e minutos negativos',
      '`node src/main.js relatorio <tipo>` carrega o relatório com `import()` só quando ele é pedido, e um tipo fora da lista, inclusive `../tarefas`, vira `ValidationError` sem importar nada',
      'Só o `main.js` conversa com a pessoa: um `try/catch` transforma cada falha numa frase (campo inválido, sem conexão, status do servidor), e o erro inesperado mostra uma frase genérica, vai inteiro para o `console.error` e deixa `process.exitCode = 1`',
      'Com `--falha=rede` e `--falha=500`, o programa mostra a frase certa e termina sem pilha de erro solta: nenhuma Promise fica sem `await` ou `.catch`',
    ],
    stretch: [
      '`criar` grava a lista num arquivo `dados/tarefas.json` com `writeFile`, e um erro do disco é relançado com contexto e `cause` (`não deu para salvar a tarefa "…"`)',
      'Um terceiro relatório, `atrasadas`, que entra só na lista de tipos e na pasta `relatorios`, sem mudar o resto do `main.js`',
      'Uma opção `--falha=json`, em que a API devolve um texto que não é JSON: confira que o erro cai no caminho do inesperado, com a frase genérica e o `SyntaxError` no `console.error`',
      'Um comando `filtrar <categoria>` que usa `import * as filtros` e mostra os títulos daquela categoria',
      'Um comando desconhecido mostra uma frase de uso (`Comandos: listar, criar, relatorio`) em vez de um erro',
    ],
  },
});
