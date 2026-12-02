# Trilha Web: todas as etapas prontas para estudo, começando do zero

## Contexto

A Plataforma v2 está no `main` (`8b9b6ea`), e a primeira abertura já migrou o progresso: `data/progress.json` está em v2 e o `progress.v1.bak.json` foi criado às 14:32. A jornada tem 8 etapas, mas só os módulos Node m00–m07 têm conteúdo (147 exercícios). Os outros 37 estão "em breve": JS, HTML/CSS, TypeScript, React, Tailwind, testes de front, Next.js e os Node m08–m15. A plataforma só sabe rodar JavaScript no Node: não tem página renderizada, TypeScript, JSX nem projeto de verdade.

O Vitor quer:
- todas as trilhas prontas para estudar;
- começar do zero, apagando o progresso atual (275 XP, m00-l1..l3), porque Node não deveria vir antes de HTML, CSS e JS.

Decisões dele nesta conversa:

| Tema | Decisão |
|---|---|
| Formatos | Prática real: "tela" (editor + pré-visualização + testes sobre a página) para HTML/CSS, React e Tailwind; checagem de tipos para TS; Vitest + Testing Library de verdade; "oficinas" (pasta de projeto aberta no VS Code, verificada pela página) para Next.js, Playwright e banco de dados |
| Entrega | Etapa por etapa. A Etapa 1 completa sai primeiro, para ele começar; depois 2…8 sem parar para perguntar entre elas |
| Tamanho | Igual à trilha Node: ~3 lições por módulo, teoria curta, 15–20 exercícios (exemplos, quiz, lacunas, prever saída, 2–3 desafios com dicas) e o projeto do módulo |

Escala: são uns 650 exercícios e quatro executores novos, ou seja, várias sessões de trabalho. Este plano define a arquitetura, a ordem e o processo. Cada etapa sai pronta, verificada e juntada no `main`.

## Fase 0 · Zerar o progresso e limpar o que sobrou (agora)

1. Copio `data/progress.json` (e o `.bak`) para `~/trilha-backups/progress-<data>-antes-de-zerar.json`.
2. **Você fecha as abas da trilha.** Uma aba aberta guarda o estado antigo na memória e o gravaria de volta na próxima ação.
3. Gravo um estado zerado pelo próprio servidor, que já está rodando (PID 25101, `npm run dev` na pasta principal): `PUT /api/progress` com `defaultState()` de `src/engine/state.ts`, `updatedAt = Date.now()` e os seus ajustes (meta diária) mantidos.
   - Como o XP cai, o servidor guarda sozinho um `progress.antes-*.json` antes de gravar.
   - As cópias antigas no navegador (`trilha-web:v2`, `trilha-node:v1`) têm `updatedAt` mais antigo e perdem na próxima abertura.
4. Confiro com o navegador sem cabeça (0 XP, Nv 1, nada concluído) e confiro o arquivo em disco. Você reabre a aba e vê o mesmo.
5. Removo a worktree antiga e o branch local: `git worktree remove .claude/worktrees/plataforma-v2 && git branch -d plataforma-v2`. Ela está limpa e já juntada no `main`. O branch `origin/plataforma-v2` no GitHub só apago se você pedir.

## Arquitetura dos executores (decidida)

Todos devolvem o mesmo resultado que o desafio já usa: `{results, logs, fatal, ms}`, com `test/eq/ok/throws/sleep`. Assim a tela de resultados, o XP, as dicas, a revisão e os rascunhos não mudam.
- A lista de resultados sai de `src/formats/desafio/View.tsx` para `src/web/views/partes.tsx` como `<Resultados>`.
- `VerifyCtx` (`src/formats/types.ts:27`) ganha `runTela`, `runVitest` e `runOficina`.

**Capacidades de verdade.**
- `Capability = 'node'|'tsc'|'tela'|'vitest'|'oficina'`, e `capacidadesDe(ex)` em `src/formats/capacidades.ts`.
- `/api/health` diz o que está disponível. O cartão do exercício mostra o que falta instalar, em vez do botão de rodar.
- O verificador agrupa por capacidade e aceita `--sem-navegador` e `--oficinas`.

**Tela** (HTML/CSS/JS, depois React e Tailwind)
- **Onde roda:**
  - o código do aluno roda num `<iframe sandbox="allow-scripts allow-forms" srcdoc>`, sem `allow-same-origin`;
  - o CSP tem `connect-src 'none'`, e o iframe nunca alcança `/api`;
  - o documento é montado por `src/tela/documento.ts` (função pura);
  - `src/tela/host.ts` recebe os resultados por `postMessage`, conferindo `source` e `token`, e remove o iframe após 8 s.
- **Testes:** o harness `lib/tela/harness.js` traz:
  - a mesma API de testes do desafio;
  - os auxiliares `$`, `$$`, `css(el, prop)` (estilo computado), `rect`, `esperar`, `largura(px)` (redimensiona o iframe para testar o responsivo) e `mockFetch`;
  - `screen` e `userEvent` da Testing Library, embutidos;
  - depois, `acessibilidade()` com axe.
- **Formato `src/formats/tela/`:**
  - `TelaEx {arquivos: {nome, starter, solucao, somenteLeitura?}[], tests, stack: 'html'|'react', tailwind?, tipos?}`;
  - layout `split`: editor com abas por arquivo e pré-visualização ao vivo, com botões de largura;
  - o rascunho é um JSON numa string, então o engine não muda.
- **Outros formatos ganham tela:** `exemplo` ganha `tela?` (prévia só de leitura) e `lacuna` ganha `lang: 'css'|'html'|'jsx'|'tsx'|'ts'`. A lacuna de CSS é conferida com lightningcss, que já vem instalado.
- **Editor:** ganha `lang`, com `@codemirror/lang-html` e `lang-css`; JSX e TS são opções do lang-javascript.
- **React e JSX (Etapa 4):**
  - `POST /api/tela/build {files, entry, tailwind?, tipos?}` → `{js, css, erros, tipos?}`, usando o rolldown em memória (já instalado; passa a ser dependência direta);
  - React, react-dom e react-router saem de um pacote local gerado uma vez em `.cache/tela-vendor/` (React em modo desenvolvimento, para mostrar os avisos de `key`) e servido em `/sandbox/vendor/*` com import map: tudo funciona offline.
- **Tailwind v4:** compilado no servidor com `@tailwindcss/postcss`, determinístico. A versão de navegador detecta classes de forma assíncrona e deixa os testes instáveis.
- **Segurança:**
  - `/sandbox/*` é a única rota com `Access-Control-Allow-Origin: *`;
  - todo POST/PUT em `/api` passa a exigir o cabeçalho `x-trilha: 1`, e `Origin: null` é recusado;
  - o servidor continua só em 127.0.0.1.
- **Verificação:**
  - `playwright-core` como devDependency, mais `npx playwright install chromium` (~150 MB, uma vez);
  - `scripts/verificar.ts` sobe `server.js --dev` numa porta livre com `TRILHA_DATA` temporário (como `test/server.test.ts`) e roda as telas em 4 páginas paralelas;
  - regras: a solução passa, o código inicial falha, o build não tem erro, e a prévia do exemplo não tem erro no console.

**TypeScript (Etapa 3)**
- `desafio`, `saida`, `exemplo` e `lacuna` aceitam `lang: 'ts'`.
- O runner (`lib/runner.js`) grava `.ts` com o prelúdio tipado e os tipos globais `Equal`/`Expect`, roda o `tsc` nativo do projeto (strict, `erasableSyntaxOnly`) e depois o Node com type stripping.
- Os erros de tipo viram o primeiro resultado ("Tipos (tsc)"), com a linha do código do aluno. Os testes de execução rodam mesmo assim.
- Asserções de tipo usam `Expect<Equal<…>>` e `// @ts-expect-error`. Custo: ~0,1–0,3 s.

**Testes de front: formato `testar` (Etapa 5)**
- `TestarEx {arquivos, arquivoTeste, starter, solution, mutantes: {nome, arquivos}[]}`: o aluno escreve os testes.
- Roda Vitest + jsdom + Testing Library no servidor, em `.runs/`. Os testes do aluno rodam contra o componente certo e contra cada versão com bug.
- O resultado mostra "passa no componente certo" e "pega o bug: X". Leva ~2–3 s.

**Oficinas (Etapas 7 e 8, e os projetos de m09–m14)**
- **Pastas:**
  - `oficinas/package.json` + lockfile versionados, com as dependências compartilhadas: next, @playwright/test, vitest, prisma + adapter, pg, drizzle, PGlite + pglite-socket. Instala uma vez com `npm ci --prefix oficinas`.
  - Modelos em `oficinas/modelos/<id>/` (`oficina.json`, arquivos iniciais, `checks/`, `solucao/`), versionados. A cópia do aluno fica em `oficinas/<id>/`, fora do git.
- **Endpoints:**
  - `GET /api/oficinas`;
  - `POST /api/oficinas/:id/criar`;
  - `POST /api/oficinas/:id/servidor` (`next dev` em 127.0.0.1:4400+n, ou o banco PGlite);
  - `POST /api/oficinas/:id/checar`, que transmite a saída em NDJSON e termina com os resultados.
- **Regras de execução:** os comandos vêm só do `oficina.json` versionado, e os binários só de uma lista (next, vitest, playwright, prisma, drizzle-kit, tsc, node), sem shell. Cada execução tem tempo-limite, uma por oficina de cada vez.
- **Na página:** o exercício `oficina {oficina, check}` dá XP quando todos os checks passam. O projeto pode ser entregue por checks. Há um botão "Abrir no VS Code" (`vscode://file/...`).
- **Banco sem instalar Postgres:** os exercícios de m09/m10 usam PGlite dentro do Node (`query` devolve `{rows}`, como o `pg`; Drizzle com `drizzle-orm/pglite`). As oficinas usam `pglite-socket` para o `pg` e o Prisma de verdade conectarem. Isso passa antes por um teste rápido, e o plano B é `prisma dev`.

## Ordem de entrega

| Fase | Plataforma antes do conteúdo | Conteúdo |
|---|---|---|
| **1 · Etapa 1** (você começa aqui) | `x-trilha` + `Origin: null`; capacidades; formato tela para HTML/CSS/JS; harness e Testing Library DOM; Playwright no verificador; `exemplo.tela`; lacuna de CSS/HTML; editor HTML/CSS. Nova ordem da Etapa 1: **css-01 → css-02 → js-01 → m00** | css-01 HTML semântico e formulários, css-02 Flexbox e grid, js-01 Funções, arrays e objetos |
| 2 · Etapa 2 | `largura()` para o responsivo; `fetch` simulado no Node | js-02 Promises e fetch, js-03 Erros e ESM, css-03 Responsivo |
| 3 · Etapa 3 | `lang: 'ts'` em todos os formatos; editor em modo TS | ts-01, js-04, ts-02, m15 |
| 4 · Etapa 4 | `/api/tela/build`, React local, Tailwind, `tipos` na tela | react-01, tailwind-01, react-02, ts-03 |
| 5 · Etapa 5 | react-router na tela (teste rápido de `createHashRouter` em srcdoc; plano B: `createMemoryRouter`); `mockFetch`; formato `testar` | react-03..06, ts-04, tailwind-02, testes-01 |
| 6 · Etapa 6 | fastify (`inject()`) | ts-05, m08 Fastify (opcional) |
| 7 · Etapa 7 | Oficinas, PGlite, Playwright | next-01..03, m09, m10, next-04 (Next 16: `proxy.ts` no lugar de `middleware`), m11, testes-02 |
| 8 · Etapa 8 | axe e contagem de renders no harness; oficinas de deploy e CI | react-07, next-05, testes-03, m13, m14, m12 (opcional) |

Também por etapa:
- **Fontes oficiais** em `src/content/tecnologias.ts` e construtores em `src/content/refs.ts` para as fontes novas: react.dev, typescriptlang.org, tailwindcss.com, vitest.dev, testing-library.com, playwright.dev, nextjs.org, reactrouter.com, web.dev, fastify.dev, postgresql.org, node-postgres.com, prisma.io, orm.drizzle.team, pglite.dev, cheatsheetseries.owasp.org e docs.github.com.
- **Projetos e objetivos** da etapa em `src/content/jornada.ts`, mantendo o fio do "app de tarefas".

## Processo por módulo (repetido ~37 vezes)

1. **Desenho:** lições e lista de exercícios a partir dos tópicos em `src/content/modulos/<tec>/planejados.ts`, seguindo a regra prática do README: teoria curta, cenário de projeto, "por dentro" só em lição opcional.
2. **APIs conferidas no Context7** (React 19, React Router 7, Tailwind 4, Vitest, Next 16, Prisma 7, Zod 4, Fastify 5), com versão e data num comentário no topo do módulo.
3. **Escrita** em `src/content/modulos/<tec>/<id>.ts` com `defineModule` e apoio no próprio exercício (`nivel`, `refs`, `contexto`, ≥3 `dicas` no desafio). O módulo sai do `planejados.ts` e entra no `src/content/index.ts`.
4. **Verificação:** `npm run checar && npm test && npm run verificar -- <id>`. O verificador roda cada solução nos executores de verdade e confirma que o código inicial falha.
5. **Revisão** por um revisor separado: correção técnica contra a documentação, português, regra prática e curva de dificuldade. Mais uma conferência visual dos formatos novos (capturas em 1440 e 390).
6. **Commit** por módulo. No fim da etapa: projeto da etapa, README e testes.

Cotas novas no `src/verificador/estrutura.ts`: ≥15 exercícios por módulo, ≥2 desafios por módulo, ≥2 bugs por `testar`.

**Testes que hoje fixam o "em breve"** e mudam:
- `test/jornada.test.ts:22`: a ordem passa a `css-01,css-02,js-01,m00`.
- `test/jornada.test.ts:25`: deixa de exigir `react-05` em breve; no fim, um teste "nenhum módulo em breve".
- `test/stats.test.ts:40-50`: passa a uma regra genérica de liberação.
- `test/conteudo-node.test.ts:20-21`: m08 e m12 continuam `opcional`.

## Como executo

- **Isolamento e método:** cada fase roda numa worktree própria, com o fluxo de subagentes já usado na v2: uma tarefa por peça de plataforma e uma por módulo, cada uma com revisão, e uma revisão final da etapa.
- **Entrega:** a etapa pronta e verificada entra no `main` local, sem push. O seu `data/` não é tocado; o `npm run dev` que você deixa aberto só recarrega a página.
- **Contato:** entre as etapas eu não paro para perguntar. Só paro para algo irreversível, como apagar algo fora da worktree ou enviar ao GitHub.
- **Dependências novas,** adicionadas na fase que precisa delas:
  - `@codemirror/lang-html`, `lang-css`;
  - `@testing-library/dom`, `user-event`;
  - `playwright-core` (dev);
  - `rolldown`, `tailwindcss`, `@tailwindcss/postcss`;
  - `react-router`;
  - `vitest`, `jsdom`, `@testing-library/react`, `jest-dom`;
  - `fastify`;
  - `axe-core`;
  - e o `oficinas/package.json`.
- **Espaço em disco:** ~1 GB entre o Chromium e as dependências das oficinas.

## Riscos e o que fazer

- **Volume:**
  - um módulo por commit;
  - cotas no verificador;
  - você estuda a Etapa 1 enquanto eu escrevo as seguintes.
- **APIs que mudaram desde o meu treino:**
  - Context7 por módulo;
  - versões fixadas;
  - o verificador roda tudo contra as versões instaladas.
- **Verificador mais lento:**
  - 4 páginas em paralelo;
  - oficinas só com `--oficinas`;
  - estimativa de +1 min para telas e +1 min para `testar`.
- **App mais pesado:**
  - o pacote React da tela só carrega dentro do iframe;
  - as linguagens do editor carregam sob demanda;
  - se o conteúdo deixar a abertura lenta (~1,2 MB de fonte), cada módulo passa a carregar sob demanda.
- **Loop infinito na tela:** o iframe é removido em 8 s.
- **PGlite com Prisma e react-router em srcdoc:** um teste rápido antes da etapa, com plano B definido.

## Verificação

- **Fase 0:**
  - backup em `~/trilha-backups`;
  - `data/progress.json` com `xp: 0` e `updatedAt` atual;
  - painel com 0 XP e Nv 1 depois de recarregar;
  - `git worktree list` só com o `main`.
- **Por etapa:**
  - `npm run checar`, `npm test` e `npm run verificar` (com navegador) sem problemas;
  - capturas de cada formato novo em 1920, 1440, 1024 e 390, nos temas claro e escuro;
  - na Etapa 1: "Continuar" aponta para css-01, a Etapa 2 abre com 60% da Etapa 1, e o desafio de tela roda e mostra os testes;
  - o seu `data/progress.json` intacto.
- **Fim:**
  - `npm run verificar` confere todos os módulos (~650 exercícios) com 0 problemas;
  - oficinas com `--oficinas`;
  - o teste "nenhum módulo em breve" passa.

## Arquivos centrais

- `server.js`: rotas `/sandbox/*`, `/api/tela/build`, `/api/oficinas/*`, `x-trilha`.
- `lib/runner.js`: `lang: 'ts'`, `runVitest`. Novos: `lib/tela/harness.js`, `lib/tela/vendor.js`.
- Formatos:
  - `src/formats/types.ts`, `src/formats/capacidades.ts`;
  - `defs.ts`, `verifiers.ts`, `registry.ts`;
  - `src/content/schema.ts` (união `ExerciseBody`);
  - formatos novos `src/formats/tela/`, `src/formats/testar/`, `src/formats/oficina/`.
- Tela e interface:
  - `src/tela/documento.ts`, `src/tela/host.ts`;
  - `src/web/ui/Editor.tsx`, `src/web/exercise/ExerciseCard.tsx`, `src/web/views/partes.tsx`.
- Verificador: `scripts/verificar.ts`, `src/verificador/{estrutura,execucao}.ts`.
- Conteúdo:
  - `src/content/{jornada,tecnologias,refs,index}.ts`;
  - `src/content/modulos/<tec>/<id>.ts`;
  - `oficinas/`.
