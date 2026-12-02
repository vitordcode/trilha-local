# Trilha Web · versão local

Jornada de estudo de desenvolvimento web em **8 etapas**, misturando tecnologias que se apoiam: Node.js, JavaScript, TypeScript, HTML e CSS, React, Tailwind, testes de front e Next.js. Lições curtas, exercícios práticos, XP, revisão do que você errou e código rodando no **Node de verdade** da sua máquina: `fs`, `http`, `child_process`, streams e pacotes do npm.

Hoje estão escritos os módulos Node 00 a 07 (147 exercícios). Os outros aparecem como "em breve" e entram aos poucos, uma etapa por vez.

## Rodando

Requer **Node 22.18 ou mais novo** (é a versão que roda `.ts` sem build; recomendado: 24 LTS).

```sh
npm install
npm start       # gera o build (vite build) e serve a página
npm run dev     # para editar conteúdo ou interface: um processo só, a página recarrega sozinha
```

Abra http://localhost:4321 no navegador.

| Variável | Padrão | Para quê |
|---|---|---|
| `PORT` | `4321` | porta do servidor |
| `TRILHA_DATA` | `data/progress.json` | onde o progresso é salvo |
| `TRILHA_LOG` | (vazio) | `1` loga cada chamada da API no terminal |

> **Segurança.** O servidor executa qualquer código que recebe, com as permissões do seu usuário. Por isso ele só escuta em `127.0.0.1` e recusa chamadas vindas de outras origens. Não o exponha na rede.

## A jornada

Cada etapa junta módulos de tecnologias que se apoiam, na ordem recomendada. Em **negrito**, os módulos já escritos; os outros estão "em breve".

| Etapa | Foco | Módulos |
|---|---|---|
| 1 · Base prática | escrever JS do dia a dia, montar telas com HTML e CSS, rodar scripts | JavaScript: funções, arrays e objetos · **Node 00 Primeiros passos** · HTML e CSS: semântica e formulários · HTML e CSS: flexbox e grid |
| 2 · Assincronia e módulos | buscar dados e lidar com o tempo | JavaScript: Promises, async/await e fetch · **Node 01 Runtime e primeiros scripts** · **Node 02 Assincronia e event loop** · JavaScript: erros e módulos ESM · **Node 03 path, fs e events** · HTML e CSS: layout responsivo |
| 3 · TypeScript no dia a dia | tipar o que você já escreve | TypeScript: tipos, interfaces e narrowing · JavaScript: classes, Map e Set · TypeScript: funções, generics e tipos utilitários · Node 15 Scripts Node em TypeScript |
| 4 · React: componentes e estado | montar interfaces | React: componentes, props e eventos · Tailwind: utilitários, layout e responsivo · React: estado, listas e formulários · TypeScript: tipando props e eventos |
| 5 · React: hooks e rotas | os padrões do dia a dia | React: `useEffect` e busca de dados · React: `useRef`, `useReducer` e Context · React: custom hooks · TypeScript: generics em hooks · React: rotas com React Router · Tailwind: componentes e tema escuro · Testes: Vitest e Testing Library |
| 6 · Back-end com Node | criar a API que o front consome | **Node 04 Buffers e Streams** · **Node 05 HTTP puro** · **Node 06 Testes com node:test** · **Node 07 Express 5** · TypeScript: TS e Zod no back-end · Node 08 Fastify (opcional) |
| 7 · Full-stack com Next.js | juntar tudo num app só | Next.js: rotas e layouts · Next.js: Server e Client Components · Next.js: dados, cache e Server Actions · Node 09 SQL com pg · Node 10 ORMs · Next.js: Route Handlers e middleware · Node 11 Autenticação · Testes: Playwright |
| 8 · Produção | deixar pronto para o mundo | React: performance e acessibilidade · Next.js: SEO, imagens e deploy · Testes: estratégia e CI · Node 13 Arquitetura · Node 14 Produção · Node 12 Concorrência (opcional) |

- **Liberação:** a Etapa 1 está sempre aberta. A seguinte abre quando você fizer 60% dos exercícios e projetos **obrigatórios já escritos** da anterior. Etapas só com módulos "em breve" não travam as seguintes. Dentro de uma etapa, tudo fica aberto. Uma etapa começada não volta a fechar, e o **modo livre** (em Ajustes) abre tudo.
- **Para ir além:** lições e módulos opcionais dão XP, mas não contam para liberar a próxima etapa nem para fechar o módulo.
- **Continuar** (no Painel) leva ao próximo módulo não terminado da etapa aberta mais baixa.
- Um XP, um Nv e uma sequência de dias para tudo; a porcentagem aparece por etapa e por tecnologia.

Cada exercício mostra o **nível** (fácil, médio ou desafiador), **o que se espera** (exemplos de entrada e saída), **onde consultar** (a documentação oficial e o termo para buscar com Ctrl+F) e **dicas em escada**, uma de cada vez. Usar dica tira só o bônus de primeira tentativa.

## Progresso e backups

- O progresso fica em `data/progress.json` (ou em `TRILHA_DATA`), gravado de forma atômica, uma escrita por vez. A página também guarda uma cópia no navegador.
- **Migração automática da v1.** Na primeira abertura, a v2 lê o progresso da Trilha Node (inclusive a cópia antiga do navegador, se for mais nova), acrescenta os campos novos e não apaga nada. Antes da primeira gravação v2, o servidor guarda o arquivo antigo em `progress.v1.bak.json`, uma vez só.
- **Cópias de segurança.** Antes de gravar por cima de um arquivo ilegível (JSON quebrado ou sem `xp`) ou de um progresso com mais XP do que o que chega (restaurar um backup antigo, apagar o progresso), o servidor guarda o arquivo atual em `progress.antes-<data>.json`, na mesma pasta. Se não conseguir guardar a cópia, a gravação é recusada e a página mostra o erro de sincronização. Essas cópias não somem sozinhas: apague as que não quiser mais.
- Se o arquivo estiver ilegível na abertura, a página mostra o erro, continua com a cópia do navegador e não grava por cima dele.
- **Ajustes → Copiar backup** copia o progresso inteiro; **Restaurar backup** aceita um backup da v1 (inclusive o da versão hospedada em claude.ai) ou da v2 e **substitui** o progresso atual.

`data/` fica fora do git. Faça backup desse arquivo, ou coloque-o num repositório privado.

## Como a execução funciona

- Cada execução cria uma pasta em `.runs/<uuid>/` dentro do projeto, roda `node` como processo filho e apaga a pasta no fim. Ficar dentro do projeto é o que permite `import express from 'express'`.
- No desafio, o seu código passa primeiro por `node --check`, para erros de sintaxe apontarem a sua linha. Depois ele é juntado aos testes num único `.mjs`.
- Limites: 8 s por execução, 4 execuções simultâneas, 200 KB de saída.
- A revisão de projeto e a dica do Claude geram um prompt: você cola numa conversa com o Claude e, na revisão, cola a resposta (um JSON) de volta.

O próprio `server.js` é material de estudo: ele usa quase tudo dos módulos 1 a 5 (`process`, `fs/promises`, streams, `pipeline`, `http`, erros com status, gravação atômica e graceful shutdown).

## Estrutura

```text
server.js                 servidor HTTP (node:http): a página (Vite em dev, dist/ no start) e a API
lib/runner.js             executor: desafios e scripts em processos Node isolados
index.html, vite.config.ts, tsconfig.json
src/
  content/
    schema.ts             tipos: Tecnologia, Etapa, Module, Lesson, Exercise (união por `type`), Project, Ref
    helpers.ts            c`...`, crase, defineModule, defineEtapa, planejados
    refs.ts               atalhos para a documentação oficial (R.process, R.fs, js(...), mdn(...))
    tecnologias.ts        as 8 tecnologias: nome, cor da etiqueta e fontes aceitas nas referências
    jornada.ts            as 8 etapas, com os módulos na ordem recomendada
    index.ts              junta tudo em CONTEUDO e monta o índice por id
    modulos/
      node/               m00.ts…m07.ts, node-real.ts, apoio.ts, planejados.ts (m08–m15), index.ts
      js/ ts/ css/ react/ tailwind/ testes/ next/    planejados.ts: os módulos "em breve"
  formats/
    <tipo>/schema.ts      tipo do exercício e XP do formato
    <tipo>/verify.ts      regra do verificador para o formato
    <tipo>/View.tsx       a tela do formato
    defs.ts verifiers.ts registry.ts    juntam os formatos
  engine/                 TypeScript puro: estado, migração, XP, Nv, sequência, liberação, revisão, conquistas
  verificador/            regras de estrutura e de execução do npm run verificar
  web/                    a página em React: main.tsx, App.tsx, store, rotas, shell/, views/, exercise/, ui/, styles/
scripts/verificar.ts      confere todo o conteúdo com o executor real
test/                     testes node:test
data/progress.json        seu progresso (criado no primeiro uso)
```

A interface antiga (JavaScript puro em `public/`) saiu na v2. Ela continua no histórico do git, no commit `cdab2c7`.

## Escrevendo conteúdo

### Regra de conteúdo prático

Teoria curta: o que é, quando usar e um exemplo real. Exercícios em cenário de projeto (um `useDebounce` de busca, uma rota com parâmetro, um formulário com validação) e quase nada de funcionamento interno. Quando o "por dentro" aparecer, ele vai para uma lição com `opcional: true`, que a página mostra como "Para ir além". Um módulo inteiro também pode ser `opcional: true`.

### Um módulo novo

1. Crie `src/content/modulos/<tecnologia>/<id>.ts` com `export default defineModule({ ... })`. Os ids levam a tecnologia como prefixo e são únicos no conjunto todo: módulo `js-01`, lição `js-01-l1`, exercício `js-01-l1-e1`, projeto `js-01-p`. Os módulos Node continuam no padrão `m00`, `m00-l1`, `m00-l1-e1`, `m00-p`.
2. Tire o módulo da lista de `planejados.ts` da tecnologia e acrescente-o em `CONTEUDO.modulos`, no `src/content/index.ts`. A etapa e a ordem dele já estão em `jornada.ts`.
3. Rode `npm run checar`, `npm test` e `npm run verificar -- js-01`.

```ts
import { c, defineModule } from '../../helpers.ts';
import { js } from '../../refs.ts';

const map = js('Global_Objects/Array/map', 'Array.prototype.map()');

export default defineModule({
  id: 'js-01', num: 1, tecnologia: 'js',
  title: 'Funções, arrays e objetos no dia a dia',
  summary: 'As ferramentas de JS que aparecem em todo código de interface.',
  goals: ['Transformar uma lista de tarefas com `map` e `filter` sem mutar a original'],
  lessons: [{
    id: 'js-01-l1', title: 'map e filter', minutes: 20, refs: [map()],
    theory: c`O ´map´ devolve um array novo do mesmo tamanho. ...`,
    exercises: [
      { id: 'js-01-l1-e1', type: 'quiz', nivel: 1, refs: [map('valor de retorno')],
        q: 'O que `[1, 2].map((n) => n * 2)` devolve?', options: ['`[2, 4]`', '`undefined`'], answer: 0,
        explain: 'Um array novo; o original continua `[1, 2]`.' },
    ],
  }],
  project: { id: 'js-01-p', title: 'Resumo das tarefas', brief: '...', requirements: ['...'] },
});
```

- `c` é um `String.raw` em que `´` vira crase e `§{` vira `${`: assim dá para escrever markdown com blocos de código e template literals dentro de um template literal. Em texto com aspas simples, use a crase normal; o `npm test` acusa `´` solto.
- Cada exercício traz o próprio apoio: `nivel` (1, 2 ou 3) e `refs` em todos; em `lacuna` e `desafio`, também `contexto` ("o que se espera") e `dicas` (no desafio, pelo menos 3). As referências precisam apontar para as `fontes` da tecnologia, em `tecnologias.ts`.
- Nos testes de um `desafio` use `test(nome, fn)`, `eq(atual, esperado)`, `ok(valor)`, `throws(fn)` e `sleep(ms)`. Em desafios `runtime: 'node'`, carregue módulos com `await import('node:fs/promises')` e prefixe as variáveis auxiliares com `$`, para não colidirem com o código do aluno.

| `type` | Campos principais |
|---|---|
| `exemplo` | `code`, `output` (saída mostrada); opcionais `argv`, `env`, `files`, `lang: 'cjs'`, `outputVaries: true` quando a saída muda de máquina para máquina |
| `quiz` | `q`, `options`, `answer` (índice), `explain` |
| `lacuna` | `code` com `{{0}}`, `{{1}}`…; `answers` (lista de respostas aceitas por lacuna) |
| `saida` | `code`, `answer`; opcionais `run`, `files`, `argv`, `env`, `lang: 'cjs'` |
| `desafio` | `prompt`, `starter`, `tests`, `solution`; `runtime: 'node'` se precisar do Node real |

### Uma etapa nova

Acrescente um `defineEtapa({ num, titulo, foco, objetivos, modulos, projeto })` em `src/content/jornada.ts`: `objetivos` com 3 ou 4 frases, `modulos` com os ids na ordem recomendada e o projeto da etapa. Todo módulo precisa estar em exatamente uma etapa (o verificador e os testes conferem). A conquista "Etapa N concluída" sai sozinha da jornada. Os testes de `test/jornada.test.ts` fixam as 8 etapas de hoje: ajuste-os junto.

### Um formato novo

1. Crie a pasta `src/formats/<tipo>/` com:
   - `schema.ts`: a interface do exercício (`extends ExBase`, com `type: '<tipo>'`) e o `def` (rótulo, plural, XP base e bônus de primeira tentativa, e as capacidades que exige, como `node`).
   - `verify.ts`: `verify(ex, ctx)` devolve a lista de problemas; o `ctx` roda desafios, scripts e `node --check` no executor real.
   - `View.tsx`: a tela, que recebe `FormatViewProps` e chama `onMiss`, `onSolve` e `onReveal`. XP, dicas, revisão e rascunho ficam no cartão do exercício e no `engine/`.
2. Acrescente uma linha em `src/formats/defs.ts`, `src/formats/verifiers.ts` e `src/formats/registry.ts` (com o arranjo `split`, enunciado à esquerda e tela à direita, ou `stack`, numa coluna), e o tipo novo na união `ExerciseBody` de `src/content/schema.ts`. O `npm run checar` aponta o que faltar.

## Comandos

```sh
npm test                    # testes node:test: engine, migração, servidor, conteúdo, verificador
npm run checar              # tsc --noEmit: tipos de src/, scripts/, test/ e lib/
npm run verificar           # todo o conteúdo no executor real
npm run verificar -- m03    # só um módulo
```

O verificador roda cada solução de referência contra os testes, garante que o código inicial **não** passa, executa cada "prever saída" e cada exemplo conferindo a saída, compila cada lacuna preenchida e exige nível, referências oficiais, "o que se espera" e dicas onde o formato pede. Ele também recusa id repetido e módulo fora das etapas.
