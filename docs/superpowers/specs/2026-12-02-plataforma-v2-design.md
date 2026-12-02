# Trilha Web: de uma trilha de Node para uma jornada de desenvolvimento web por etapas

## Contexto

A Trilha Node.js local (`server.js` + `lib/runner.js` + `public/`) funciona bem: lições curtas, 5 formatos de exercício, código rodando no Node de verdade, XP, revisão e um verificador que confere todo o conteúdo (147 exercícios em m00–m07, contando os desafios de Node real). O Vitor quer transformar isso no projeto de estudo completo para virar expert em desenvolvimento web.

- **Para quem:** o próprio Vitor. Ele já usa React/Next no dia a dia.
- **Tecnologias:** Node (já existe), JS moderno, TypeScript, CSS e HTML, React, Tailwind, Testes de front e Next.js.
- **Foco em prática, não em "por dentro".** Palavras dele: praticar conceitos importantes (Promise, hooks, custom hook, rotas…), sem bater muito em como cada tecnologia funciona por baixo dos panos.
- **Caminho por etapas recomendadas, misturando tecnologias**, para o conteúdo ter relação e fazer sentido, e para o estudo ficar dinâmico e flexível.
- **Escala:** vão chegar mais questões e **outros formatos de estudo**. Acrescentar formato, módulo e etapa precisa ser barato.
- **Situação hoje:** ele está no módulo 0 da trilha Node (20 exercícios, 275 XP, Nv 2, desde 18/11/2026). O progresso fica em `data/progress.json` e não pode se perder. Ele só vai usar a versão local.

Isso dá vários projetos. Este documento cobre o **Projeto 1: Plataforma v2**, que também traz o mapa da jornada inteira. Depois vem o conteúdo, uma etapa por projeto, cada uma desenhada na sua vez.

## Caminhos considerados

| Caminho | Ganho | Custo | Decisão |
|---|---|---|---|
| Ampliar o app atual sem framework | conteúdo novo sai logo | cada formato novo mexe no `app.js`, que tem 1.336 linhas numa única função; a tela é redesenhada inteira via `innerHTML` a cada mudança, o que atrapalha editor e pré-visualização; o conteúdo não tem tipos | descartado por causa da escala |
| **Recriar a interface em React + TS (Vite), mantendo servidor, executor, conteúdo e progresso** | formato novo vira uma pasta; conteúdo tipado; base boa para editor, pré-visualização e oficinas; o Vitor consegue manter sozinho | reescrever cerca de 1.600 linhas de interface antes de qualquer conteúdo novo | **escolhido.** O Vitor pediu a minha opinião pensando em escala, então a decisão é minha |
| Tudo como oficina em pasta | motor mais simples; fluxo realista | perde o ritmo rápido de quiz, lacuna e "prever saída"; cada exercício fica mais pesado | descartado |
| Uma cópia do projeto por tecnologia | simples no primeiro dia | oito motores divergindo; não dá para misturar tecnologias numa etapa | descartado |

## A jornada (proposta para o Vitor revisar)

Oito etapas. Cada uma junta módulos de tecnologias que se apoiam. Os módulos da trilha Node que já existem (m00–m07) e os já mapeados (m08–m14) são encaixados onde fazem sentido, sem mudar o conteúdo. Os outros são novos e começam como "em breve". O nome **etapa** evita confusão com o **Nv** do XP e com o nível de dificuldade dos exercícios.

| Etapa | Foco | Módulos (tecnologia) |
|---|---|---|
| 1 · Base prática | escrever JS do dia a dia, montar telas com HTML e CSS, rodar scripts | JS: funções, arrays e objetos (map/filter/reduce, destructuring, spread, `?.`, `??`) · HTML: semântica e formulários · CSS: flexbox e grid na prática · Node m00 Primeiros passos |
| 2 · Assincronia e módulos | buscar dados e lidar com o tempo | JS: Promises, async/await, `fetch`, erros, ESM · Node m01 Runtime, m02 Assincronia (a lição "event loop por dentro" é opcional), m03 fs, path e events · CSS: responsivo |
| 3 · TypeScript no dia a dia | tipar o que você já escreve | TS: tipos, interfaces, unions e narrowing, funções, generics de uso diário, tipos utilitários · JS: classes, Map e Set · Node: scripts em TS |
| 4 · React: componentes e estado | montar interfaces | React: componentes e props, estado e eventos, listas e keys, formulários, renderização condicional · TS: tipando props e eventos · Tailwind: utilitários, layout, responsivo e estados (hover, focus) |
| 5 · React: hooks e rotas | os padrões do dia a dia | React: `useEffect` e busca de dados, `useRef`, `useReducer`, Context, **custom hooks** (useFetch, useDebounce, useLocalStorage), **rotas** com React Router (params, layouts, rotas protegidas) · TS: generics em hooks · Tailwind: componentes reaproveitáveis e tema escuro · Testes: Vitest e Testing Library em componentes e hooks |
| 6 · Back-end com Node | criar a API que o front consome | Node m04 Streams, m05 HTTP, m06 Testes, m07 Express 5 (a lição "Express por dentro" é opcional), m08 Fastify (opcional) · TS no back · validação com Zod |
| 7 · Full-stack com Next.js | juntar tudo num app só | Next: rotas e layouts, Server e Client Components na prática, busca de dados e cache, Server Actions e formulários, Route Handlers, middleware · Node m09 SQL, m10 ORMs, m11 Autenticação · Testes: Playwright |
| 8 · Produção | deixar pronto para o mundo | React: performance prática (memo, lazy, Suspense) e acessibilidade · Next: SEO, imagens e deploy · Node m13 Arquitetura, m14 Produção, m12 Concorrência (opcional) · Testes: estratégia e CI |

- **Fio condutor (proposta):** o projeto de cada etapa faz crescer um mesmo produto (o "app de tarefas" que a trilha Node já usa). Em uma etapa ele é uma página, depois uma interface React, uma API e por fim um app Next em produção. Assim cada etapa reaproveita a anterior. O projeto de cada módulo continua existindo.
- **Regra de conteúdo para módulos novos:** teoria curta ("o que é, quando usar, um exemplo real"), exercícios em cenário de projeto (um `useDebounce` de busca, uma rota com parâmetro, um formulário com validação), e quase nada de funcionamento interno. Funcionamento interno, quando aparecer, vai para uma lição marcada como opcional.

## Ordem dos projetos

1. **Plataforma v2** (este documento): interface nova, modelo de etapas e tecnologias, módulos Node encaixados, mapa da jornada inteira com os módulos novos "em breve".
2. Conteúdo da **Etapa 1**: acrescenta o formato **"tela"** (editor + pré-visualização em iframe + testes sobre o que aparece na página) para HTML e CSS.
3. **Etapa 2**: só conteúdo.
4. **Etapa 3**: acrescenta a checagem de tipos com `tsc` no executor.
5. **Etapa 4**: a "tela" ganha compilação de JSX e do Tailwind.
6. **Etapa 5**: testes de componente (Vitest e Testing Library) no executor.
7. **Etapa 6**: só conteúdo novo de TS/Zod; o resto já existe.
8. **Etapas 7 e 8**: acrescentam as **"oficinas"** (pasta de verdade editada no VS Code, com os testes rodados pela página) para Next.js e Playwright.

Enquanto isso, o Vitor segue estudando os módulos Node que já existem nas etapas 1 e 2.

## Objetivos, não-objetivos e o que não pode acontecer

**Objetivos do Projeto 1**
- Paridade total: tudo o que a trilha Node faz hoje continua funcionando, com o mesmo progresso.
- Jornada por etapas, com tecnologias como segundo eixo: um XP, um Nv e uma sequência de dias para tudo; porcentagem por etapa e por tecnologia.
- Flexibilidade: dentro de uma etapa, todos os módulos ficam abertos e a página só sugere uma ordem.
- Lições e módulos opcionais ("Para ir além"): dão XP, mas não contam para liberar a próxima etapa nem para fechar o módulo.
- Formatos como peças encaixáveis: acrescentar um formato = criar uma pasta, sem mexer no núcleo.
- Conteúdo em TypeScript: um campo errado aparece no editor; o verificador continua rodando todo o conteúdo nos executores de verdade.
- Mapa da jornada inteira visível desde já, com os módulos novos "em breve".

**Não-objetivos (ficam para depois)**
- Escrever lições novas: cada etapa é um projeto seguinte.
- Novos executores (tela, `tsc`, JSX, Tailwind, testes de componente, oficina): entram com a etapa que precisar deles.
- A versão hospedada no claude.ai: fica congelada como está. A v2 é só local.
- Reescrever o conteúdo Node que já existe: ele só é encaixado nas etapas e algumas lições viram opcionais.
- Login, vários usuários, app de celular, Tailwind na própria plataforma.

**Não pode acontecer (seria fracasso mesmo funcionando)**
- Perder ou corromper qualquer coisa de `data/progress.json` (XP, feitos, revisão, conquistas, rascunhos, projetos).
- Estudar ficar mais trabalhoso que hoje: ter que abrir dois terminais, esperar build a cada edição de conteúdo, ou a página ficar mais lenta.
- Escrever conteúdo ficar mais difícil que hoje.
- Enfraquecer a segurança: o servidor continua só em `127.0.0.1`, com a checagem de origem.

## Desenho

### Modelo de conteúdo

- **Tecnologia:** `slug` (`node`, `js`, `ts`, `css`, `react`, `tailwind`, `testes`, `next`), nome, cor da etiqueta e `fontes` (domínios oficiais aceitos nas referências; o verificador deixa de ter a lista fixa de `scripts/verificar.js:54` e passa a ler daqui).
- **Módulo:** como hoje (lições, objetivos, projeto), mais `tecnologia` e `opcional?`. Um módulo `planned: true` (em breve) tem só título, resumo, tópicos e projeto, como no `roadmap.js` de hoje.
- **Lição:** como hoje, mais `opcional?`.
- **Etapa:** `num`, título, foco, objetivos, a lista de ids de módulos **na ordem recomendada** e o projeto da etapa (opcional).
- **Jornada:** `content/jornada.ts` lista as etapas. Ela é o índice do conteúdo; um módulo que não está em nenhuma etapa é erro do verificador.
- **IDs são únicos no conjunto todo.** Os da trilha Node continuam iguais (`m01`, `m01-l1-e4`, `m01-p`), para o progresso continuar valendo. Os novos usam a tecnologia como prefixo (`react-05`, `react-05-l2-e3`, `react-05-p`). O verificador recusa id repetido.
- **A conversão do conteúdo Node é mecânica, sem reescrever texto.** Muda só o invólucro: `(() => { … registerModule({…}) })()` vira `export default defineModule({…})`, e o `const c = …` vira `import { c } from …`. O `node-real.js` passa a exportar `[{ lesson, ex }]` e o `apoio.js`, o mapa por id; um `node/index.ts` junta tudo. O que muda no conteúdo: `tecnologia: 'node'` em cada módulo, `opcional: true` em m02-l3 (event loop por dentro), m07-l3 (Express por dentro), m08 e m12, e o roadmap m08–m14 passa a ter os mesmos campos dos outros módulos "em breve".
- **Módulos novos** escrevem o apoio (nivel, contexto, dicas, refs) dentro do próprio exercício. O tipo final de `Exercise` exige esses campos onde o verificador já exige hoje (`scripts/verificar.js:48-54`).

### Estrutura de pastas

```text
server.js, lib/runner.js     mantidos. Passam a servir dist/; em dev, usam o Vite como middleware
index.html, vite.config.ts, tsconfig.json
src/
  content/
    schema.ts                tipos: Tecnologia, Etapa, Module, Lesson, Exercise (união por `type`), Project, Ref
    helpers.ts               `c` (String.raw com ´ e §{), defineModule, defineEtapa
    refs.ts                  atalhos R.* por fonte oficial (hoje no topo de apoio.js)
    tecnologias.ts           as 8 tecnologias
    jornada.ts               as 8 etapas
    modulos/
      node/                  m00.ts…m07.ts, node-real.ts, apoio.ts, planejados.ts (m08–m14), index.ts
      js/ ts/ css/ react/ tailwind/ testes/ next/   planejados.ts (os módulos "em breve" de cada etapa)
  formats/
    <tipo>/schema.ts         tipo do exercício + XP (TS puro, roda no Node)
    <tipo>/verify.ts         regra do verificador para esse formato (TS puro, sem React)
    <tipo>/View.tsx          componente da interface
    registry.ts              junta os View (usado pela página)
    verifiers.ts             junta os verify (usado pelo scripts/verificar.ts)
  engine/                    TS puro, sem React: estado, migração v1→v2, XP, Nv, sequência,
                             liberação de etapas, revisão, conquistas, persistência (/api/progress)
  web/                       main.tsx, App.tsx, rotas, views/, ui/ (Card, Markdown, CodeBlock, Editor, Hints, Refs, Toast, Modal)
scripts/verificar.ts         roda direto no Node (type stripping do Node ≥ 22.18; aqui há o 24.22)
test/                        node:test para engine/ e para a migração
```

Os 5 formatos atuais (`exemplo`, `quiz`, `lacuna`, `saida`, `desafio`) viram as 5 primeiras pastas de `formats/`. Um formato declara: `type`, rótulo e cor da etiqueta, XP (base e bônus de primeira), as capacidades que exige (`node` hoje; `tela`, `tsc` e `oficina` no futuro), o componente e a regra do verificador. O componente recebe `ex`, `mode` (normal, revisão ou prática), o rascunho e um `onSolved({ firstTry, revealed, missed })`. A lógica de XP, revisão e conclusão fica toda em `engine/`, igual à de hoje (`completeExercise` e `onSolved` em `public/app.js:352-389`).

### Progresso e liberação

- `data/progress.json` continua com o mesmo formato, mais `v: 2`. Como os ids não se repetem, `done`, `review`, `projects`, `lessonsDone`, `modulesDone` e `drafts` continuam como mapas únicos. As porcentagens por etapa e por tecnologia saem do conteúdo.
- **Migração v1→v2:** acrescenta campos e não apaga nada. Antes de gravar a v2 pela primeira vez, o servidor salva `data/progress.v1.bak.json`.
- **Cópia antiga no navegador:** a v1 também guarda o progresso no `localStorage` (`trilha-node:v1`). Na primeira carga, a v2 compara essa cópia com a do arquivo pelo `updatedAt` e fica com a mais nova antes de migrar, como o `initLocal` já faz hoje.
- **Backup:** copiar e restaurar aceitam v1 e v2. Restaurar continua **substituindo** o progresso inteiro (o Vitor só vai usar a versão local).
- **Liberação:** a Etapa 1 está sempre aberta. A Etapa N+1 abre quando 60% dos exercícios **obrigatórios já escritos** da Etapa N estiverem feitos (os módulos "em breve" e as lições opcionais não contam). Dentro de uma etapa, tudo fica aberto. O modo livre abre tudo. Uma etapa que já foi começada não volta a fechar, como hoje (`isUnlocked` em `public/app.js:196`).
- **Módulo concluído** (bônus de 100 XP): todas as lições obrigatórias e o projeto. Uma lição opcional dá XP normalmente.
- **"Continuar":** o próximo módulo não terminado da etapa aberta mais baixa, na ordem recomendada.
- **Nv:** a mesma fórmula, `threshold(n) = 50·(n-1)·n`, para o Nv atual não mudar (275 XP = Nv 2). A lista passa de 12 para cerca de 30 Nv, porque o conteúdo completo vale bem mais que o teto atual (6.600 XP). Os títulos passam a ser de web em geral (decisão minha). Os ids das conquistas atuais ficam iguais, para as já ganhas continuarem valendo; entram conquistas por etapa ("Etapa 1 concluída").

### Rotas e tela

- **Rotas em hash.** As de hoje continuam valendo sem mudança, porque os ids são únicos: `#painel`, `#m01`, `#m01-l1`, `#m01-projeto`, `#revisar`, `#conquistas`, `#ajustes`, `#playground`. Entram `#etapa-3` (a etapa com os módulos na ordem recomendada) e `#tec-react` (todos os módulos de uma tecnologia, em todas as etapas, com a porcentagem).
- **Barra lateral:** a jornada por etapas. A etapa atual fica aberta, com os seus módulos; cada módulo leva a etiqueta da tecnologia. Embaixo, os atalhos por tecnologia.

```text
┌ barra lateral ───────────────┐ ┌ Painel ─────────────────────────────────────┐
│ $ trilha web                 │ │ Nv 2 · 275 XP    meta 20/60    🔥 2 dias    │
│ Painel  Revisar (2)          │ │ Continuar: Etapa 1 › Node 00 › process.argv │
│ Conquistas  Playground       │ │                                             │
│ Ajustes                      │ │ Jornada                                     │
│ JORNADA                      │ │ 1 Base prática        ██░░░░  15%  aberta   │
│ 1 Base prática         15%   │ │ 2 Assincronia   🔒 abre com 60% da Etapa 1  │
│   [js]   Funções e arrays ·  │ │ 3 TypeScript          🔒                    │
│   [css]  HTML e formulários· │ │ …                                           │
│   [css]  Flexbox e grid   ·  │ │                                             │
│   [node] 00 Primeiros passos │ │ Por tecnologia                              │
│ 2 Assincronia          🔒    │ │ Node 12% · JS — · TS — · React — · …        │
│ …                            │ │                                             │
│ TECNOLOGIAS  node js ts …    │ │                                             │
└──────────────────────────────┘ └─────────────────────────────────────────────┘
```

  (`·` = em breve)
- **Identidade visual:** a mesma de hoje (IBM Plex, paleta verde e âmbar, tema escuro seguindo o sistema, menu no celular). Cores, fontes e componentes do CSS de `public/index.html:10-252` são reaproveitados. Cada tecnologia ganha uma cor de etiqueta dentro da paleta. **O layout muda** (abaixo).

### Layout: usar a tela inteira

Hoje o conteúdo tem `max-width: 980px` e fica encostado na barra lateral (`public/index.html:105`), deixando uma faixa vazia grande à direita em telas largas. Na v2:

- **A área de conteúdo ocupa a largura disponível**, até cerca de 1600px, centralizada. Passando disso, as margens ficam iguais dos dois lados.
- **Texto corrido** (teoria, enunciados) continua numa coluna de leitura de cerca de 72 caracteres, porque linhas longas cansam. O espaço ao lado deixa de sobrar e vira um **painel lateral fixo** com o índice da lição (exercícios com o status de cada um), o progresso da lição e o "Onde consultar".
- **Exercícios com código ficam lado a lado** (desafio, prever saída, lacuna, playground e, no futuro, a tela com pré-visualização): à esquerda, o enunciado, o "o que se espera", as dicas e as referências; à direita, o editor e o resultado dos testes ou a saída. Quiz e exemplo continuam numa coluna.
- **Painel:** as etapas em grade de cartões (2 ou 3 por linha), com Nv, meta, sequência e mapa de calor numa faixa ao lado.
- **A barra lateral pode ser recolhida** para dar mais espaço ao exercício, e a página lembra a escolha.
- **Faixas de largura:** a partir de 1280px, duas colunas e painel lateral; entre 860 e 1279px, uma coluna larga com o editor embaixo do enunciado; abaixo de 860px, como no celular hoje.

```text
≥1280px · lição
┌ lateral ┐┌──────────────────────────────────────────────────────────────────────────┐
│ jornada ││ Etapa 2 › JS › Promises na prática                                       │
│ 1 ✓     ││ ┌ teoria (≈72 caracteres) ───────────────────┐ ┌ Nesta lição ──────────┐ │
│ 2 ▸     ││ │ Uma Promise representa um valor que …      │ │ ✓ Exemplo              │ │
│   js ▸  ││ │ ```js …```                                 │ │ ✓ Lacuna               │ │
│   node  ││ └────────────────────────────────────────────┘ │ ○ Desafio: retry       │ │
│ 3 🔒    ││                                                │ ▓▓▓░░ 3/5 · Onde       │ │
│         ││                                                │ consultar: MDN …       │ │
│         ││                                                └────────────────────────┘ │
│         ││ ┌ Desafio · retry com backoff ───────────────────────────────────────────┐ │
│ [«]     ││ │ enunciado                     │ editor                                 │ │
│         ││ │ o que se espera               │ async function retry(fn, n) { … }      │ │
│         ││ │ dicas (1/3) · referências     │ [Rodar testes]  ✓ 3  ✗ 1               │ │
│         ││ └────────────────────────────────────────────────────────────────────────┘ │
└─────────┘└──────────────────────────────────────────────────────────────────────────┘
```
- **Editor:** CodeMirror 6 atrás de um componente `<Editor>`, com Ctrl+Enter para executar e Tab para indentar. A troca por Monaco fica para a Etapa 3, se a checagem de tipos enquanto se digita valer o peso (decisão minha).

### Servidor e comandos

- `npm run dev`: um processo só. O `server.js` sobe o Vite como middleware dentro do próprio `node:http`, com recarga automática ao editar conteúdo ou interface. Continua em 127.0.0.1:4321.
- `npm start`: `prestart` roda o `vite build`, e o `server.js` serve `dist/`.
- `/api/health`, `/api/progress`, `/api/run` e `/api/exec` continuam iguais. A injeção de `__TRILHA_LOCAL` sai. O código só da versão hospedada (`window.claude`, Web Worker) não é portado. A revisão de projeto continua gerando o prompt para colar no Claude.
- `npm test` roda `node --test`; `npm run verificar` passa a rodar o `scripts/verificar.ts`; `npm run checar` roda `tsc --noEmit`.

### Checklist de paridade (tudo isto precisa funcionar na v2)

Painel (Nv, meta do dia, sequência, mapa de calor, "continuar"); módulo com objetivos e lições; lição com teoria e exercícios; os 5 formatos, com "Executar no Node" no `exemplo` e no `saida` e desafios `runtime: 'node'`; dicas em escada; revelar resposta; refazer sem XP; revisão (fila, pular, próximo); projeto (requisitos, "ir além", entrega, prompt de revisão, colar resposta JSON, marcar como feito); conquistas; ajustes (modo livre, meta, copiar e restaurar backup, apagar progresso); playground (ESM/CJS, argumentos); toasts; modal de subida de Nv; rascunhos salvos; tema claro e escuro; layout de celular. Paridade aqui é de **funcionalidade**: o layout de tela larga é o novo, descrito acima. As ações atuais estão listadas pelos `data-action` em `public/app.js`.

### Fica a critério de quem constrói

O contrato do componente de formato pode ganhar `onAttempt` e `onReveal` além de `onSolved`; `npm run dev` ignora `.runs/` e `data/` na observação de arquivos; `prestart` pode pular o build se `dist/` estiver em dia; como conquistas e Revisar se mostram por etapa; os títulos dos ~30 Nv; os tópicos e os projetos de cada módulo "em breve" (seguindo a tabela da jornada e a regra de conteúdo); biblioteca de rotas (ou um roteador de hash próprio); gerenciamento de estado (context + reducer bastam); realce de sintaxe nos blocos de leitura (mantendo as cores atuais); versões exatas (as estáveis atuais de React, Vite, TypeScript e CodeMirror, conferidas no Context7); a divisão interna de `web/`.

## Passos de implementação

0. **Rede de segurança.** O projeto não está no git: `git init`, `.gitignore` (node_modules, .runs, dist e `data/` inteira, como hoje, para o progresso pessoal não entrar no histórico; decisão minha) e um commit do estado atual. Copiar `data/progress.json` para fora do projeto. Rodar `npm run verificar` e anotar o total de exercícios conferidos (é a linha de base: 147).
1. Salvar este desenho em `docs/superpowers/specs/2026-12-02-plataforma-v2-design.md`.
2. Instalar Vite, React, TypeScript, CodeMirror e tipos; criar `tsconfig` e `vite.config.ts`; ligar o Vite como middleware no `server.js` (dev) e servir `dist/` (start).
3. `content/schema.ts`, `helpers.ts`, `refs.ts`, `tecnologias.ts`; converter o conteúdo Node mecanicamente e conferir que o conteúdo carregado é idêntico ao antigo, comparando um JSON gerado pelos dois carregadores (fora os campos novos `tecnologia` e `opcional`).
4. `jornada.ts` com as 8 etapas e os módulos "em breve" de cada tecnologia (`planejados.ts`).
5. `engine/` com testes `node:test`: migração v1→v2 (rodar sobre uma cópia do `progress.json` real), XP, Nv, sequência, liberação de etapas (incluindo opcionais e "em breve" fora da conta), módulo concluído sem as opcionais, "continuar", revisão, conquistas.
6. `formats/` com os 5 formatos; `scripts/verificar.ts` usando `verifiers.ts`, as `fontes` de cada tecnologia, ids únicos e "todo módulo está em alguma etapa".
7. Interface: shell (barra lateral da jornada, topo, rotas), Painel, etapa, tecnologia, módulo, lição, projeto, revisão, conquistas, ajustes, playground.
8. Remover `public/` e `scripts/verificar.js`; atualizar o README (rodar, a jornada, como criar um módulo, uma etapa e um formato, e a regra de conteúdo prático).
9. Verificação completa (abaixo) e commit.

## Verificação

- `npm run checar` sem erros; `npm test` passando.
- `npm run verificar`: 147 exercícios conferidos, 0 problemas.
- Migração: carregar o `progress.json` real (cópia) → a v2 mantém 275 XP (Nv 2), os 20 exercícios feitos, as lições m00-l1 a m00-l3 concluídas, o `xpByDay`, as conquistas e os rascunhos. O `.bak` é criado.
- No navegador (`npm start` → http://localhost:4321, com a skill de navegador ou o Playwright): o Painel mostra o progresso real e "Continuar" aponta para Node 00; a Etapa 1 está aberta e a 2 fechada; o modo livre abre tudo; `#tec-node` mostra os módulos Node espalhados pelas etapas; m02-l3 aparece como "Para ir além"; fazer um exercício de cada formato; "Executar no Node"; um desafio `runtime: 'node'`; o playground; copiar e restaurar o backup sem perder nada; `#m01-l1` abre direto; tema escuro.
- Layout: capturas de tela do Painel, de uma lição e de um desafio em 1920, 1440, 1024 e 390px de largura. Em 1920 e 1440 não sobra faixa vazia; o texto corrido fica em cerca de 72 caracteres; editor e enunciado ficam lado a lado; recolher a barra lateral alarga o exercício e a escolha continua depois de recarregar a página.
- `npm run dev`: editar uma lição recarrega a página sem reiniciar o servidor; um processo só.
- Segurança: uma requisição para `/api/run` com `Origin: http://exemplo.com` → 403; o servidor não responde fora de 127.0.0.1.
