# Trilha Web · versão local

Jornada de estudo de desenvolvimento web em **8 etapas**, misturando tecnologias que se apoiam: Node.js, JavaScript, TypeScript, HTML e CSS, React, Tailwind, testes de front e Next.js. Lições curtas, exercícios práticos, XP, revisão do que você errou e código rodando de verdade: no **Node** da sua máquina (`fs`, `http`, `child_process`, streams e pacotes do npm) e, nas **telas** de HTML, CSS e JavaScript, numa página isolada dentro do próprio navegador.

Hoje estão escritas as **Etapas 1, 2, 3 e 4** inteiras (HTML e CSS 01 a 03, JavaScript 01 a 04, TypeScript 01 a 03, React 01 e 02, Tailwind 01, Node 00 a 03 e Node 15), mais os módulos Node 04 a 07: 415 exercícios em 22 módulos. Os outros aparecem como "em breve" e entram aos poucos, uma etapa por vez.

## Rodando

Requer **Node 22.18 ou mais novo** (é a versão que roda `.ts` sem build; recomendado: 24 LTS).

```sh
npm install
npm start       # gera o build (vite build) e serve a página
npm run dev     # para editar conteúdo ou interface: um processo só, a página recarrega sozinha
```

Abra http://localhost:4321 no navegador.

**Depois de atualizar o código** (um `git pull`, uma etapa nova), rode `npm install` e reinicie o `npm run dev` (Ctrl+C e rode de novo; com `npm start`, o mesmo). Recarregar a página não basta: o `npm run dev` só recarrega a interface, e mudanças no `server.js` e dependências novas só chegam com o servidor reiniciado.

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
| 1 · Base prática | montar telas com HTML e CSS, escrever o JS do dia a dia e rodar scripts | **HTML e CSS 01 HTML semântico e formulários** · **HTML e CSS 02 Flexbox e grid na prática** · **JavaScript 01 Funções, arrays e objetos no dia a dia** · **Node 00 Primeiros passos** |
| 2 · Assincronia e módulos | buscar dados e lidar com o tempo | **JavaScript 02 Promises, async/await e fetch** · **Node 01 Runtime e primeiros scripts** · **Node 02 Assincronia e event loop** · **JavaScript 03 Erros e módulos ESM** · **Node 03 path, fs e events** · **HTML e CSS 03 Layout responsivo** |
| 3 · TypeScript no dia a dia | tipar o que você já escreve | **TypeScript: tipos, interfaces e narrowing** · **JavaScript: classes, Map e Set** · **TypeScript: funções, generics e tipos utilitários** · **Node 15 Scripts Node em TypeScript** |
| 4 · React: componentes e estado | montar interfaces | **React: componentes, props e eventos** · **Tailwind: utilitários, layout e responsivo** · **React: estado, listas e formulários** · **TypeScript: tipando props e eventos** |
| 5 · React: hooks e rotas | os padrões do dia a dia | React: `useEffect` e busca de dados · React: `useRef`, `useReducer` e Context · React: custom hooks · TypeScript: generics em hooks · React: rotas com React Router · Tailwind: componentes e tema escuro · Testes: Vitest e Testing Library |
| 6 · Back-end com Node | criar a API que o front consome | **Node 04 Buffers e Streams** · **Node 05 HTTP puro** · **Node 06 Testes com node:test** · **Node 07 Express 5** · TypeScript: TS e Zod no back-end · Node 08 Fastify (opcional) |
| 7 · Full-stack com Next.js | juntar tudo num app só | Next.js: rotas e layouts · Next.js: Server e Client Components · Next.js: dados, cache e Server Actions · Node 09 SQL com pg · Node 10 ORMs · Next.js: Route Handlers e middleware · Node 11 Autenticação · Testes: Playwright |
| 8 · Produção | deixar pronto para o mundo | React: performance e acessibilidade · Next.js: SEO, imagens e deploy · Testes: estratégia e CI · Node 13 Arquitetura · Node 14 Produção · Node 12 Concorrência (opcional) |

A Etapa 1 segue o app de tarefas do começo: primeiro a página (HTML semântico e formulário, depois flexbox e grid), em seguida o JavaScript que transforma a lista de tarefas e, por último, o Node para rodar scripts no terminal. Com o progresso zerado, o **Continuar** abre a primeira lição do HTML e CSS 01.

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

### A tela: HTML, CSS e JS no navegador

A **tela** é o exercício de página: um editor com uma aba por arquivo (por exemplo `index.html`, `estilo.css` e `app.js`), a prévia ao lado e os testes do exercício. Esse código não passa pelo Node: roda no seu navegador.

- A página monta um documento com os seus arquivos (o `.html` vira o corpo, cada `.css` um `<style>` e cada `.js` um `<script type="module">`) e o carrega num iframe isolado, com `sandbox="allow-scripts allow-forms"` (sem `allow-same-origin`) e uma CSP com `connect-src 'none'`. O código do exercício não lê nada da página da trilha nem fala com o servidor; além disso, todo pedido a `/api/*` com método diferente de GET e HEAD exige o cabeçalho `x-trilha: 1`.
- A prévia se atualiza logo depois que você para de digitar, e o `console.log` da página aparece embaixo dela. Os botões Ajustar, 390, 768 e 1024 mudam a largura da prévia.
- **Rodar testes** carrega um iframe novo, com 1024 px de largura e 600 de altura, e roda os testes lá dentro. Eles usam a mesma API do desafio (`test`, `eq`, `ok`, `throws`, `sleep`), a Testing Library (`screen`, `within`, `userEvent`, `fireEvent`, `waitFor`) e auxiliares de tela: `$` e `$$` (querySelector), `css(el, prop)` (valor computado), `rect(el)` (posição e tamanho), `esperar(fn)`, `envios()` (formulários enviados, pelo botão ou por `form.submit()`; um envio que o código da página cancela com `preventDefault()` não conta, como num navegador), `await largura(px)` (muda a largura do iframe, de 240 a 1920 px, e espera as media queries valerem; no fim dos testes ele volta à largura de antes), `await emHover(el, fn)` (roda `fn` com o `:hover` do CSS valendo para `el` e os elementos em volta dele, e só para eles, e devolve o que `fn` devolver: o mouse dos testes não liga o `:hover`, porque o `userEvent.hover` só dispara os eventos), `await semHover(fn)` (roda `fn` sem nenhum elemento em `:hover`, para ler o estado de antes sem depender de onde o cursor de verdade parou), `errosDoConsole()` (as linhas de "Erros" até agora: `console.error`, erros e promessas rejeitadas sem tratamento; numa tela React, os avisos da primeira renderização, como um `class` no JSX ou uma lista sem `key`, já estão lá) e `fonte(nome)` (o arquivo do aluno como ele o escreveu, sem os comentários; um nome que não existe lança um erro).
- A página, na prévia e nos testes, nunca sai do lugar: um clique em link ou um `location.href = …`/`location.assign(…)` vira uma linha no console ("a navegação fica desligada aqui"), e um envio de formulário vai para `envios()` (um `stopPropagation()` no código da página não esconde o envio). Um `<form method="dialog">` fecha o `<dialog>` normalmente.
- **Tela React** (`stack: 'react'`, com `tailwind: true` quando usa o Tailwind): antes da prévia e dos testes, o servidor local monta o projeto (`POST /api/tela/build`: rolldown e, com Tailwind, o `@tailwindcss/postcss`). O React vem da própria trilha, em modo de desenvolvimento, por um import map: funciona offline, e avisos como o da `key` aparecem no console e em "Erros". Um erro de montagem (import que não existe, JSX sem fechar) mostra o arquivo e a linha. Nos testes, cada evento da Testing Library roda no `act()` do React: depois de `await userEvent.click(…)`, a tela já mostra o estado novo.
- **Tela React com tipos** (arquivos `.tsx`, em telas com `tipos`): além do build, o `tsc` confere o projeto em modo `strict` e o primeiro resultado dos testes é **Tipos (tsc)**, com uma linha por erro (arquivo, linha e a explicação em português ao lado da mensagem original). Os testes de comportamento rodam mesmo com erro de tipo. O `tsc` roda no servidor, numa pasta de `.runs/` apagada no fim, com limite de 10 s. Só o **Rodar testes** passa pelo `tsc`: a prévia monta sem conferir os tipos, e uma tela com erro de tipo aparece nela normalmente.
- **Capacidades do servidor:** a página pergunta ao servidor o que ele sabe fazer: `node`, `tela`, `tsc` (telas e desafios com tipos) e `build` (telas React e Tailwind). Sem a capacidade, o exercício avisa o que falta em vez de rodar pela metade.
- Limites: 8 s por execução e 4 s por caso de teste. Um laço infinito no código termina com o aviso de tempo esgotado, e a página da trilha continua respondendo.
- O harness, a Testing Library e o React vêm de `/sandbox/*`, a única rota com CORS aberto (`Access-Control-Allow-Origin: *`). Na primeira tela aberta, eles são empacotados (rolldown) e guardados em `.cache/tela-vendor/`; depois disso, só são lidos de lá.
- O **exemplo com prévia** usa o mesmo iframe, só para ler: os arquivos do exemplo e a página funcionando, sem testes. Ele tem os mesmos botões de largura da tela, que mudam a largura do iframe sem recarregar a página.

O próprio `server.js` é material de estudo: ele usa quase tudo dos módulos 1 a 5 (`process`, `fs/promises`, streams, `pipeline`, `http`, erros com status, gravação atômica e graceful shutdown).

### Exercícios de TypeScript

Os exercícios com `lang: 'ts'` passam por duas conferências. Primeiro o `tsc` do próprio projeto, em modo `strict`; depois o Node 24 roda o código apagando os tipos (type stripping), sem build.

- Os erros de tipo aparecem como o primeiro resultado, **Tipos (tsc)**: uma linha por erro, com a linha em `seu-codigo.ts` e uma explicação em português ao lado da mensagem original do `tsc`.
- Os testes de execução rodam mesmo com erro de tipo: você vê o que o código faz e o que o compilador reclama ao mesmo tempo.
- Só roda sintaxe que dá para apagar: nada de `enum`, `namespace` ou parameter properties (`constructor(private x: number)`). Se você usar uma, o resumo do erro sugere a troca, por exemplo um objeto `as const`.
- Os imports levam a extensão explícita: `import type { Tarefa } from './tarefas.ts'`.

## Estrutura

```text
server.js                 servidor HTTP (node:http): a página (Vite em dev, dist/ no start) e a API
lib/runner.js             executor: desafios e scripts em processos Node isolados
lib/tela/                 harness.js (API de testes da tela) e sandbox.js (os arquivos de /sandbox/*)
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
      css/                css-01.ts, css-02.ts, planejados.ts, index.ts
      js/                 js-01.ts, planejados.ts, index.ts
      ts/ react/ tailwind/ testes/ next/    planejados.ts: os módulos "em breve"
  formats/
    <tipo>/schema.ts      tipo do exercício e XP do formato
    <tipo>/verify.ts      regra do verificador para o formato
    <tipo>/View.tsx       a tela do formato
    defs.ts verifiers.ts registry.ts    juntam os formatos
  engine/                 TypeScript puro: estado, migração, XP, Nv, sequência, liberação, revisão, conquistas
  tela/                   documento.ts (monta a página isolada da tela) e host.ts (prévia e testes no iframe)
  verificador/            regras de estrutura e de execução do npm run verificar
  web/                    a página em React: main.tsx, App.tsx, store, rotas, shell/, views/, exercise/, ui/, styles/
scripts/verificar.ts      confere todo o conteúdo com o executor real
scripts/tela-playwright.ts   roda as telas do verificador num Chromium sem cabeça
test/                     testes node:test
data/progress.json        seu progresso (criado no primeiro uso)
```

A interface antiga (JavaScript puro em `public/`) saiu na v2. Ela continua no histórico do git, no commit `cdab2c7`.

## Escrevendo conteúdo

### Regra de conteúdo prático

Teoria curta: o que é, quando usar e um exemplo real. Exercícios em cenário de projeto (um `useDebounce` de busca, uma rota com parâmetro, um formulário com validação) e quase nada de funcionamento interno. Quando o "por dentro" aparecer, ele vai para uma lição com `opcional: true`, que a página mostra como "Para ir além". Um módulo inteiro também pode ser `opcional: true`.

### Um módulo novo

1. Crie `src/content/modulos/<tecnologia>/<id>.ts` com `export default defineModule({ ... })`. Os ids levam a tecnologia como prefixo e são únicos no conjunto todo: módulo `js-01`, lição `js-01-l1`, exercício `js-01-l1-e1`, projeto `js-01-p`. Os módulos Node continuam no padrão `m00`, `m00-l1`, `m00-l1-e1`, `m00-p`.
2. Tire o módulo da lista de `planejados.ts` da tecnologia e acrescente-o no `index.ts` da pasta, antes dos planejados (como `MODULOS_CSS` e `MODULOS_JS`). Se a pasta ainda não tem `index.ts`, crie um e troque o `PLANEJADOS_<TEC>` por ele em `CONTEUDO.modulos`, no `src/content/index.ts`. A etapa e a ordem do módulo já estão em `jornada.ts`.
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
- Cada exercício traz o próprio apoio: `nivel` (1, 2 ou 3) e `refs` em todos; em `lacuna`, `desafio` e `tela`, também `contexto` ("o que se espera") e `dicas` (no desafio e na tela, pelo menos 3). As referências precisam apontar para as `fontes` da tecnologia, em `tecnologias.ts`.
- Cada módulo novo tem pelo menos 15 exercícios e 2 práticos (desafio ou tela). Os módulos Node 00 a 07, da v1, ficam fora dessa conta.
- Nos testes de um `desafio` use `test(nome, fn)`, `eq(atual, esperado)`, `ok(valor)`, `throws(fn)` e `sleep(ms)`. A `sleep` é global, então o aluno pode declarar a própria (a dele vale no módulo, inclusive para os testes); os outros quatro não podem ser declarados de novo, e quem tenta recebe um erro em português. Em desafios `runtime: 'node'`, carregue módulos com `await import('node:fs/promises')` e prefixe as variáveis auxiliares com `$`, para não colidirem com o código do aluno.
- Um import que falha antes de o desafio rodar ganha um resumo em português, e o stderr guarda a linha do Node. São três casos: o import sem chaves de um arquivo sem default, um nome que o arquivo não exporta, e um arquivo que não existe (sem a extensão, o resumo pede o `.js`). Nas mensagens de erro, os caminhos da pasta da execução aparecem relativos a ela (`./tarefas`), e o arquivo do aluno aparece como `seu-codigo.js`.
- **Fetch simulado.** Sem internet (a trilha funciona offline), `simularFetch(rotas, opcoes)` devolve um `fetch` que responde por rotas, com um `Response` de verdade. A chave da rota é `'GET /tarefas'` ou só `'/tarefas'` (qualquer método), com ou sem `?busca`; o valor é a resposta (`{ status, json, texto, headers, atraso, falhaDeRede }`) ou uma função `(pedido) => resposta`. `atraso` (em ms, também em `opcoes`) faz a resposta demorar, `falhaDeRede: true` recusa como uma queda de rede e rota inexistente dá 404. O fetch devolvido guarda os pedidos em `.chamadas` (`url`, `method`, `headers`, `body`). No `desafio` é global e os testes fazem `globalThis.fetch = simularFetch({...})`; no `exemplo` e na `saida` (Node), o código importa: `import { simularFetch } from './fetch-falso.js'`. Num `desafio`, o `fetch` de verdade recusa tudo que não seja loopback, com uma mensagem em português, e deixa passar o loopback (`127.0.0.1`, `localhost`, `[::1]`): os desafios Node podem chamar o próprio servidor. Nenhum exercício chega à rede de verdade.
- **Arquivos de apoio.** O `desafio` aceita `files: { 'tarefas.js': '...' }`: arquivos só de leitura, gravados ao lado do código do aluno (que importa com `import { x } from './tarefas.js'`; os testes também). Na página viram abas somente leitura acima do editor. Não confunda com o `files` do `exemplo` e da `saida`, na tabela abaixo: lá são arquivos que o código roda e lê, não apoio só de leitura do aluno. O nome é relativo, sem `..`, e não pode ser um dos que a trilha grava (`fetch-falso.js`, `preludio.js`, `package.json`, `seu-codigo.mjs`, `seu-codigo.js`, `desafio.mjs`); com nome inválido o desafio nem roda.
- Nos testes de uma `tela` vale a mesma API, mais a Testing Library e os auxiliares `$`, `$$`, `css`, `rect`, `esperar`, `envios`, `largura`, `emHover`, `semHover`, `errosDoConsole` e `fonte` (veja [A tela](#a-tela-html-css-e-js-no-navegador)). `errosDoConsole()` serve para o que só avisa no console: o React aceita um `class` ou uma lista sem `key` e avisa, e a página certa não deixa aviso. A lista vale para a execução inteira (a renderização e os testes de antes também entram), então um teste que confere o que uma ação deixa no console guarda o tamanho antes dela e lê só as linhas novas: `const n = errosDoConsole().length; await userEvent.click(botao); const novas = errosDoConsole().slice(n);`. `fonte(nome)` é para os poucos requisitos de estrutura que nenhum comportamento prova (o cabeçalho num arquivo próprio, os dados que descem por props em vez de um import no componente filho, um número que vem de uma conta e não digitado): use com parcimônia, porque o comportamento é o que conta. Ele lê o arquivo como JavaScript, sem um parser de JSX: no texto do JSX, o `//` de uma URL (depois de `:`) e o apóstrofo colado numa letra (`d'água`) não confundem, mas um `//` ou um `/*` soltos no texto contam como comentário. Por isso, procure formas de `import`, de tag (`<Cabecalho`) e de chamada (`{Cabecalho(`), e não o texto do JSX. Use `await largura(px)` sempre com `await`, entre 240 e 1920: fora disso dá erro. Terminados os testes, o iframe volta à largura de antes. Consulte por papel e rótulo (`screen.queryByRole`, `queryByLabelText`) com `ok(x, 'mensagem em português')`: a mensagem dos `getBy…` vem em inglês. Para layout, compare posições e valores computados na largura de teste de 1024 px, ou em outra com `await largura(390)`, nunca pixel exato. Para o hover, leia o estado de antes com `semHover` e o de depois com `emHover`: `const antes = await semHover(() => css(botao, 'background-color'))` e `const com = await emHover(botao, () => css(botao, 'background-color'))`. Durante `fn`, cada `:hover` dos seletores vira `[data-trilha-hover]`, e esse atributo vai em `el` e nos ancestrais dele (é assim que o `group-hover:` vale); o `\:hover` escapado no nome de uma classe (`.md\:hover\:bg-teal-700`) fica como está, e a troca desce por `@media`, `@layer`, `@supports` e regras aninhadas. As transições que a troca começa (um `transition-colors`) pulam para o fim, e `fn` já lê o valor final. Depois de `fn`, mesmo com erro, os seletores e os atributos voltam, e um `emHover` dentro de outro (ou de um `semHover`) dá erro. O `hover:` do Tailwind 4 fica dentro de `@media (hover: hover)`: num aparelho sem mouse ele não vale nem com o `emHover`, então confira `matchMedia('(hover: hover)').matches` antes, com uma mensagem que explique.

| `type` | Campos principais |
|---|---|
| `exemplo` | `code`, `output` (saída mostrada); opcionais `argv`, `env`, `files`, `lang: 'cjs'` ou `'ts'`, `outputVaries: true` quando a saída muda de máquina para máquina. Exemplo de página: `tela` (lista de `{ nome, codigo }`, com `.html`, `.css` e `.js`) no lugar de `code` |
| `quiz` | `q`, `options`, `answer` (índice), `explain` |
| `lacuna` | `code` com `{{0}}`, `{{1}}`…; `answers` (lista de respostas aceitas por lacuna); `lang: 'css'` ou `'html'` para lacunas de página (no CSS, o código é uma folha inteira, com seletor e bloco); `lang: 'ts'` para TypeScript |
| `saida` | `code`, `answer`; opcionais `run`, `files`, `argv`, `env`, `lang: 'cjs'` ou `'ts'` |
| `desafio` | `prompt`, `starter`, `tests`, `solution`; `runtime: 'node'` se precisar do Node real; `lang: 'ts'` para TypeScript (o aluno escreve `seu-codigo.ts`) |
| `tela` | `prompt`, `arquivos` (cada um com `nome`, `starter`, `solucao` e, opcional, `somenteLeitura`), `tests` (rodam no navegador) |

Com `lang: 'ts'`, o `tsc` do projeto confere os tipos e depois o Node roda o código apagando os tipos (type stripping): só sintaxe que dá para apagar (nada de `enum`, `namespace` ou parameter properties) e imports com a extensão `.ts`. No desafio, a conferência acontece a cada execução e vira o primeiro resultado, "Tipos (tsc)", com um erro por linha; os testes de tipo usam `Expect<Equal<…>>` e `// @ts-expect-error`, com a mensagem em português num comentário logo acima. No exemplo, na saída e na lacuna (preenchida), quem confere é o verificador: o código precisa compilar.

### Uma etapa nova

Acrescente um `defineEtapa({ num, titulo, foco, objetivos, modulos, projeto })` em `src/content/jornada.ts`: `objetivos` com 3 ou 4 frases, `modulos` com os ids na ordem recomendada e o projeto da etapa. Todo módulo precisa estar em exatamente uma etapa (o verificador e os testes conferem). A conquista "Etapa N concluída" sai sozinha da jornada. Os testes de `test/jornada.test.ts` fixam as 8 etapas de hoje: ajuste-os junto.

### Um formato novo

1. Crie a pasta `src/formats/<tipo>/` com:
   - `schema.ts`: a interface do exercício (`extends ExBase`, com `type: '<tipo>'`) e o `def` (rótulo, plural, XP base e bônus de primeira tentativa, e as capacidades que exige, como `node` ou `tela`).
   - `verify.ts`: `verify(ex, ctx)` devolve a lista de problemas; o `ctx` roda desafios, scripts e `node --check` no executor real.
   - `View.tsx`: a tela, que recebe `FormatViewProps` e chama `onMiss`, `onSolve` e `onReveal`. XP, dicas, revisão e rascunho ficam no cartão do exercício e no `engine/`.
2. Acrescente uma linha em `src/formats/defs.ts`, `src/formats/verifiers.ts` e `src/formats/registry.ts` (com o arranjo `split`, enunciado à esquerda e tela à direita, ou `stack`, numa coluna), e o tipo novo na união `ExerciseBody` de `src/content/schema.ts`. O `npm run checar` aponta o que faltar.

## Comandos

```sh
npm test                    # testes node:test: engine, migração, servidor, conteúdo, verificador
npm run checar              # tsc --noEmit: tipos de src/, scripts/, test/ e lib/
npm run verificar           # todo o conteúdo no executor real
npm run verificar -- m03    # só um módulo
npm run verificar -- --sem-navegador   # tudo menos as telas e os exemplos com prévia, sem abrir o Chromium
```

O verificador roda cada solução de referência contra os testes, garante que o código inicial **não** passa, executa cada "prever saída" e cada exemplo conferindo a saída, compila cada lacuna preenchida (as de CSS passam pelo lightningcss) e exige nível, referências oficiais, "o que se espera" e dicas onde o formato pede. Ele também recusa id repetido, módulo fora das etapas e módulo novo abaixo da cota (15 exercícios, 2 práticos).

### O Chromium do verificador

Para estudar, a página usa o seu navegador. Já o `npm run verificar` roda cada tela (a solução passa, o código inicial não, sem erro no console) e carrega cada exemplo com prévia num **Chromium sem cabeça**, pelo `playwright-core` (dependência de desenvolvimento). O Chromium abre na primeira tela e fecha no fim. Numa cópia nova do projeto, instale-o uma vez:

```sh
npx playwright-core install chromium-headless-shell
```

Sem ele, o verificador para e mostra esse comando. Para conferir só o resto, use `npm run verificar -- --sem-navegador`: o resumo final diz quantos exercícios ficaram de fora ("N pulados (sem navegador)"). O `npm test` pula sozinho os testes de tela que precisam do Chromium quando ele não está instalado.
