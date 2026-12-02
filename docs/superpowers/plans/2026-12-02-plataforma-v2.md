# Plataforma v2 · Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Recriar a interface da Trilha em React + TypeScript (Vite) como uma jornada de 8 etapas que mistura tecnologias. Servidor, executor, conteúdo Node e progresso continuam valendo.

**Architecture:** O `server.js` continua sendo o único processo. Em dev, ele usa o Vite como middleware (com HMR na mesma porta); em produção, serve `dist/`. O conteúdo vira TypeScript tipado em `src/content/`. Os formatos de exercício são pastas em `src/formats/`. A lógica de progresso fica em `src/engine/`, em TS puro e testada com `node:test`. A interface fica em `src/web/`. O verificador passa a ser `scripts/verificar.ts`, que roda direto no Node, com remoção de tipos.

**Tech Stack:** Node ≥ 22.18 (aqui 24.22) · React 19.3 · Vite 8.4 + @vitejs/plugin-react 6.3 · TypeScript 7.0 · CodeMirror 6 · node:test.

**Spec:** `docs/superpowers/specs/2026-12-02-plataforma-v2-design.md`

## Global Constraints

- Trabalhar num worktree, no branch `plataforma-v2` (skill superpowers:using-git-worktrees). O `main` continua servindo a v1, para o Vitor seguir estudando. No worktree, `data/` começa vazia; para testar com dados reais, use `TRILHA_DATA=<cópia>`.
- `package.json`: `"engines": { "node": ">=22.18" }`. Arquivos `.ts` importam com extensão explícita (`'./x.ts'`), usam `import type` para tipos e só sintaxe apagável (sem `enum`, `namespace` nem parameter properties). Assim o Node roda tudo sem build.
- Servidor só em `127.0.0.1`, `PORT` padrão `4321`. A checagem de origem de `/api/*` (`server.js:126-130`) não muda. `/api/health`, `/api/progress`, `/api/run` e `/api/exec` mantêm o mesmo contrato.
- Os ids da trilha Node não mudam: módulos `m00`…`m14`, lições `m01-l1`, exercícios `m01-l1-e4`, projetos `m01-p`. Os ids novos usam o prefixo da tecnologia: `js-01`, `js-01-l1`, `js-01-l1-e1`, `js-01-p`.
- `data/progress.json` mantém todas as chaves da v1 e ganha `v: 2` e `settings.sidebarCollapsed`. Chave nova do `localStorage`: `trilha-web:v2`; a da v1 é `trilha-node:v1`.
- Liberação: `UNLOCK_PCT = 0.6`. XP por formato: exemplo 3/+0 · quiz 5/+5 · lacuna 10/+5 · saida 10/+5 · desafio 30/+10 (base/+bônus de primeira). Lição +20 (+10 se perfeita) · módulo +100 · projeto aprovado +150 · projeto marcado +100 · acerto na revisão +3. Nv: `threshold(n) = 50*(n-1)*n`, 30 níveis.
- Textos da interface em português do Brasil, no tom da v1. Os tokens visuais (cores, fontes, tema escuro) saem de `public/index.html:12-49`.
- Dependências novas de runtime: só `react`, `react-dom` e os pacotes do CodeMirror. `express` e `zod` continuam (os exercícios usam).
- Um processo só em dev: `npm run dev` = `node server.js --dev`.
- Testes com `node:test`. Nos exemplos, `eq` = `assert.deepStrictEqual` e `ok` = `assert.ok`, importados de `node:assert/strict`. Como `npm run checar` também confere `test/`, os testes precisam passar no `tsc`.

## Review Focus

1. **`progress.json` corrompido ou servidor fora do ar na abertura.** A página mostra o erro de sincronização, continua com a cópia do navegador e **nunca** grava um estado padrão por cima do arquivo. → teste de `escolherEstadoInicial` na Task 4.
2. **Progresso com ids que não existem mais no conteúdo** (em `done`, `review`, `drafts`). Eles são ignorados nas contagens e na fila, sem quebrar nada. → teste na Task 5.
3. **Etapas só com módulos "em breve" no meio da cadeia** (hoje as Etapas 3, 4 e 5). Elas não travam as seguintes para sempre, o "Continuar" pula essas etapas e a porcentagem aparece como "em breve", não como 0%. → testes na Task 5.
4. **Restaurar um backup inválido** (JSON quebrado ou sem `xp`). Aparece a mensagem de erro e o progresso fica intacto. → teste de `migrate` na Task 4 e conferência na tela na Task 9.
5. **Recarregar a página logo depois de digitar num desafio.** O rascunho sobrevive: o salvamento pendente é forçado no `pagehide`. → conferência na tela na Task 8.

---

## Mapa de arquivos

```text
package.json, tsconfig.json, vite.config.ts, index.html       (Task 1)
server.js                                                      modificar (Task 1)
lib/runner.d.ts                                                tipos do runner.js (Task 6)
src/content/schema.ts helpers.ts refs.ts tecnologias.ts        (Task 2)
src/content/modulos/node/*.ts                                  conversão (Task 2)
src/content/jornada.ts, modulos/<tec>/planejados.ts, index.ts  (Task 3)
src/formats/types.ts, <tipo>/schema.ts, defs.ts                (Task 2: tipos e XP)
src/formats/<tipo>/verify.ts, verifiers.ts                     (Task 6)
src/formats/<tipo>/View.tsx, registry.ts                       (Task 8)
src/engine/{state,levels,streak,stats,progress,achievements,index}.ts  (Tasks 4 e 5)
src/verificador/{estrutura,execucao}.ts, scripts/verificar.ts  (Task 6)
src/web/ui/markup.ts, src/web/router.ts                        (Task 7)
src/web/{main.tsx,App.tsx,api.ts,store.tsx,styles/*.css,ui/*,shell/*}  (Task 7)
src/web/exercise/ExerciseCard.tsx, ui/Editor.tsx, views/Licao.tsx, views/Revisar.tsx  (Task 8)
src/web/views/{Painel,Etapa,Tecnologia,Modulo,Projeto,Conquistas,Ajustes,Playground}.tsx  (Task 9)
test/*.test.ts, test/fixtures/*                                (todas)
public/, scripts/verificar.js, scripts/comparar-v1.ts          remover (Task 10)
```

---

### Task 1: Ferramentas e servidor com Vite

**Files:**
- Modify: `package.json`, `server.js`, `.gitignore` (já tem `dist/`)
- Create: `tsconfig.json`, `vite.config.ts`, `index.html` (raiz), `src/web/main.tsx`
- Test: `test/server.test.ts`

**Interfaces:**
- Produces: `npm run dev` (um processo, HMR na mesma porta), `npm start` (build + `dist/`), `npm test`, `npm run checar`. O servidor grava `data/progress.v1.bak.json` antes de sobrescrever um arquivo de progresso que não seja v2.

- [ ] **Step 1: Instalar as dependências**

Run: `npm i react@^19.3 react-dom@^19.3 codemirror@^6 @codemirror/lang-javascript @codemirror/language @codemirror/state @codemirror/view @codemirror/commands @lezer/highlight && npm i -D vite@^8.4 @vitejs/plugin-react@^6.3 typescript@^7 @types/react@^19.3 @types/react-dom@^19.3 @types/node@^24`
Expected: instala sem erro de peer dependency.

- [ ] **Step 2: Scripts, tsconfig e vite.config**

`package.json` → `name: "trilha-web"`, `engines.node: ">=22.18"`, scripts:
`dev: "node server.js --dev"` · `prestart: "vite build"` · `start: "node server.js"` · `test: "node --test \"test/**/*.test.ts\""` · `checar: "tsc --noEmit"` · `verificar: "node scripts/verificar.js"` (passa a `.ts` na Task 6).

`tsconfig.json`: `target es2023`, `lib [es2023, dom, dom.iterable]`, `module preserve`, `moduleResolution bundler`, `jsx react-jsx`, `strict`, `noEmit`, `allowImportingTsExtensions`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `isolatedModules`, `skipLibCheck`, `types [node, vite/client]`, `include [src, scripts, test, lib, vite.config.ts]`. Se o TS 7 recusar alguma opção, confira a documentação atual (Context7) e ajuste, mantendo: sem emit, imports com `.ts` e só sintaxe apagável.

`vite.config.ts`: `plugins: [react()]`, `publicDir: false` (o `public/` antigo não pode ir para o `dist/`), `build.outDir: 'dist'`, `server.watch.ignored: ['**/.runs/**', '**/data/**', '**/dist/**']`.

`index.html` (raiz): `lang="pt-BR"`, título "Trilha Web", o mesmo `<link>` das fontes IBM Plex de `public/index.html:7-9`, `<div id="root">` e `<script type="module" src="/src/web/main.tsx">`. `main.tsx` monta `<p>Trilha Web</p>` por enquanto.

- [ ] **Step 3: Escrever o teste do servidor**

`test/server.test.ts` sobe `node server.js` como processo filho, numa porta livre (pegue uma com `net.createServer().listen(0)`) e com `TRILHA_DATA` num diretório temporário. Ele espera o texto `rodando em` no stdout e mata o processo no `after`.

```ts
test('health responde', async () => { const r = await fetch(`${base}/api/health`); eq(r.status, 200); ok((await r.json()).ok); });
test('origem estranha é recusada', async () => {
  const r = await fetch(`${base}/api/run`, { method: 'POST', headers: { origin: 'http://exemplo.com', 'content-type': 'application/json' }, body: '{}' });
  eq(r.status, 403);
});
test('gravar v2 sobre um arquivo v1 cria o .bak uma vez só', async () => {
  // antes de subir o servidor: escreve {v:1,xp:275,...} em TRILHA_DATA
  await put({ v: 2, xp: 280 });
  eq(JSON.parse(await readFile(bak, 'utf8')).xp, 275);
  await put({ v: 2, xp: 290 });
  eq(JSON.parse(await readFile(bak, 'utf8')).xp, 275); // o .bak não é sobrescrito
  eq(JSON.parse(await readFile(dataFile, 'utf8')).xp, 290);
});
```

- [ ] **Step 4: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL no teste do `.bak` (o arquivo não existe). Os dois primeiros já passam.

- [ ] **Step 5: Mudar o `server.js`**

- `const DEV = process.argv.includes('--dev')`. Em DEV, depois de criar o `server`: `const { createServer: createVite } = await import('vite'); vite = await createVite({ root: ROOT, server: { middlewareMode: true, hmr: { server } }, appType: 'spa' })`. Em `handle`, uma rota que não é `/api/*` vai para `vite.middlewares(req, res, () => sendJson(res, 404, { erro: 'Arquivo não encontrado' }))`. Confira a API de middleware do Vite 8 no Context7.
- Fora do DEV: `PUBLIC = path.join(ROOT, 'dist')`, servindo `index.html` sem a injeção de `__TRILHA_LOCAL` (apague `server.js:111-116`). Se `dist/index.html` não existir, responda 500 com `{ erro: 'Rode npm start (ele gera o build) ou npm run dev' }`.
- `saveProgress(data)`: antes do `writeFile`, se `DATA_FILE` existir, o JSON dele tiver `(v ?? 1) < 2` e `data/progress.v1.bak.json` (no mesmo diretório de `DATA_FILE`) não existir, copie o arquivo atual para o `.bak` com `copyFile`.
- A mensagem de início muda para `Trilha Web rodando em http://localhost:${PORT}`, com `(dev)` quando for o caso.

- [ ] **Step 6: Rodar os testes**

Run: `npm test`
Expected: 3 testes passando.

- [ ] **Step 7: Conferir dev e start**

Run: `npm run dev` e abra http://localhost:4321 → aparece "Trilha Web". Edite o texto em `main.tsx` → a página atualiza sem reiniciar o processo. `curl -s localhost:4321/api/health` → `{"ok":true,...}`.
Run: `npm start` → o build roda, http://localhost:4321 mostra "Trilha Web" e `dist/` não contém nada de `public/`.

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json tsconfig.json vite.config.ts index.html src/web/main.tsx server.js test/server.test.ts
git commit -m "Vite e React no servidor local, com .bak do progresso v1"
```

---

### Task 2: Conteúdo tipado e conversão da trilha Node

**Files:**
- Create: `src/formats/types.ts`, `src/formats/{exemplo,quiz,lacuna,saida,desafio}/schema.ts`, `src/formats/defs.ts`
- Create: `src/content/{schema,helpers,refs,tecnologias}.ts`
- Create: `src/content/modulos/node/{m00..m07,node-real,apoio,planejados,index}.ts`
- Create: `scripts/comparar-v1.ts` (apagado na Task 10)
- Test: `test/conteudo-node.test.ts`

**Interfaces:**
- Produces (`src/formats/types.ts`): `type Capability = 'node' | 'tela' | 'tsc' | 'oficina'`; `interface ExBase { id: string; prompt?: string; explain?: string; lang?: 'cjs'; runtime?: 'node' }`; `interface FormatDef<T extends string> { type: T; label: string; plural: string; xp: { base: number; firstTry: number }; requires?: Capability[] }`; `execLang(code: string, lang?: string): 'cjs' | 'mjs'` (a regra de `public/app.js:920`).
- Produces (`<tipo>/schema.ts`): `ExemploEx`, `QuizEx`, `LacunaEx`, `SaidaEx`, `DesafioEx` com os campos levantados do conteúdo atual (abaixo) e `export const def: FormatDef<'<tipo>'>`.
- Produces (`src/formats/defs.ts`): `FORMAT_DEFS: Record<ExerciseType, FormatDef<ExerciseType>>`.
- Produces (`src/content/schema.ts`): `Nivel`, `Ref { t; u; busca? }`, `Apoio { nivel: Nivel; refs: Ref[]; contexto?: string; dicas?: string[] }`, `ExerciseBody` (união dos 5), `Exercise = ExerciseBody & Apoio`, `ExerciseType`, `LegacyExercise = ExerciseBody & Partial<Apoio>`, `Lesson { id; title; minutes; theory; exercises: Exercise[]; refs: Ref[]; opcional? }`, `Project { id; title; brief; starter?; requirements: string[]; stretch?: string[] }`, `TecSlug = 'node'|'js'|'ts'|'css'|'react'|'tailwind'|'testes'|'next'`, `WrittenModule { id; num; tecnologia: TecSlug; title; summary; goals; lessons: Lesson[]; project?: Project; opcional?; planned?: false }`, `PlannedModule { id; num; tecnologia; title; summary; topics: string[]; project?: { title; brief }; opcional?; planned: true }`, `Module = WrittenModule | PlannedModule`, `LegacyModule` (igual a `WrittenModule`, mas com `LegacyExercise` e `refs?` na lição), `Tecnologia { slug; nome; cor; fontes: string[] }`, `Etapa { num; titulo; foco; objetivos: string[]; modulos: string[]; projeto?: { title; brief } }`, `Conteudo { tecnologias; etapas; modulos: Module[] }`.
- Produces (`helpers.ts`): `c(strings, ...v): string` (igual ao atual: `String.raw` e depois `´`→`` ` `` e `§{`→`${`), `defineModule<M extends Module>(m: M): M`, `defineLegacyModule(m: LegacyModule): LegacyModule`, `definePlanned(m: PlannedModule): PlannedModule`, `defineEtapa(e: Etapa): Etapa`.
- Produces (`refs.ts`): `R` com todos os atalhos de `public/content/apoio.js:7-40`, e os construtores `node`, `mdn`, `js`, `learn`, `express`.
- Produces (`modulos/node/index.ts`): `MODULOS_NODE: Module[]` (m00–m07 escritos, depois m08–m14 planejados, nessa ordem).

Campos por formato (vindos do conteúdo atual): exemplo `code, output?, outputVaries?, noExec?, run?, argv?, env?, files?` · quiz `q, options, answer, code?` · lacuna `code, answers: string[][], hint?, noParse?, argv?` · saida `code, answer, hint?, run?, noRun?, noExec?, argv?, env?, files?` · desafio `prompt, starter, tests, solution`.

`tecnologias.ts` (cor = tom da etiqueta; `fontes` = hostnames aceitos nas refs):

| slug | nome | cor | fontes |
|---|---|---|---|
| node | Node.js | #2C7A3D | nodejs.org, developer.mozilla.org, expressjs.com, zod.dev |
| js | JavaScript | #A86E12 | developer.mozilla.org |
| ts | TypeScript | #3A5BA0 | www.typescriptlang.org, zod.dev |
| css | HTML e CSS | #7A3E8C | developer.mozilla.org, web.dev |
| react | React | #1F7A8C | react.dev, reactrouter.com |
| tailwind | Tailwind | #0E7490 | tailwindcss.com |
| testes | Testes de front | #B3372E | vitest.dev, testing-library.com, playwright.dev, mswjs.io |
| next | Next.js | #1B211D | nextjs.org, react.dev |

- [ ] **Step 1: Escrever o comparador `scripts/comparar-v1.ts`**

Ele carrega o conteúdo antigo do mesmo jeito que `scripts/verificar.js:19-26` (com `vm`, na ordem do `public/index.html`) e o novo com `import { MODULOS_NODE } from '../src/content/modulos/node/index.ts'`. Depois remove, nos dois lados e em qualquer profundidade, as chaves `tecnologia` e `opcional` e compara com `assert.deepStrictEqual`. Imprime `conteúdo idêntico (N exercícios)` ou deixa o erro do assert aparecer com o caminho da diferença.

- [ ] **Step 2: Escrever o teste `test/conteudo-node.test.ts`**

```ts
test('todo exercício tem nivel e refs', () => { for (const ex of exercicios(MODULOS_NODE)) { ok([1, 2, 3].includes(ex.nivel), ex.id); ok(ex.refs.length > 0, ex.id); } });
test('lições opcionais', () => { eq(licao('m02-l3').opcional, true); eq(licao('m07-l3').opcional, true); eq(licao('m02-l1').opcional, undefined); });
test('planejados opcionais', () => { eq(modulo('m08').opcional, true); eq(modulo('m12').opcional, true); eq(modulo('m09').opcional, undefined); });
test('todos são node', () => { ok(MODULOS_NODE.every((m) => m.tecnologia === 'node')); eq(MODULOS_NODE.map((m) => m.id).join(), 'm00,m01,m02,m03,m04,m05,m06,m07,m08,m09,m10,m11,m12,m13,m14'); });
test('desafios de Node real entram no fim da lição', () => { eq(licao('m01-l2').exercises.at(-1)!.id, 'm01-l2-n1'); eq(licao('m01-l2').exercises.at(-1)!.runtime, 'node'); });
```

- [ ] **Step 3: Rodar e ver falhar**

Run: `npm test` → FAIL (módulos não existem).

- [ ] **Step 4: Criar os tipos e helpers** (`src/formats/types.ts`, os 5 `schema.ts`, `defs.ts`, `src/content/schema.ts`, `helpers.ts`, `refs.ts`, `tecnologias.ts`), com os nomes acima.

- [ ] **Step 5: Converter os módulos, sem tocar no texto**

Para cada `public/content/m0N.js` → `src/content/modulos/node/m0N.ts`:
- Apague `(() => {` e a linha `const c = …` (mantenha comentários). No topo: `import { c, defineLegacyModule } from '../../helpers.ts';`
- `registerModule({` vira `export default defineLegacyModule({`. Depois de `num: N,`, acrescente `tecnologia: 'node',`.
- O fechamento `});\n})();` vira `});`.
- Em `m02.ts`, no objeto da lição `m02-l3`, acrescente `opcional: true,`; em `m07.ts`, na `m07-l3`, idem.

`node-real.js` → `node-real.ts`: exporte `NODE_REAL: { lesson: string; ex: LegacyExercise }[]` e troque o `find`/`add` locais por `const add = (lesson: string, ex: Omit<DesafioEx, 'type' | 'runtime'> & Partial<Apoio>) => { NODE_REAL.push({ lesson, ex: { runtime: 'node', type: 'desafio', ...ex } }); };`. As chamadas `add(...)` ficam idênticas.

`apoio.js` → `apoio.ts`: importe `R` de `refs.ts` (apague as linhas 7-40), exporte `LICOES: Record<string, Ref[]>` e `EX: Record<string, Apoio>` e apague o bloco "Aplica" (linhas 483-496).

`roadmap.js` → `planejados.ts`: `export const PLANEJADOS_NODE: PlannedModule[]`, com `definePlanned({ ...m, tecnologia: 'node', planned: true })` para cada item, e `opcional: true` em m08 e m12.

`index.ts`: faz o mesmo que o `index.html` e o `apoio.js` faziam, nesta ordem:
1. Lista m00–m07.
2. Para cada `NODE_REAL`, faz `push` do `ex` na lição indicada (lança erro se a lição não existir).
3. Aplica `LICOES[l.id]` em `l.refs`.
4. Aplica `Object.assign(ex, EX[ex.id], { nivel: ex.nivel || EX[ex.id].nivel })`.
5. Termina com `PLANEJADOS_NODE`.

O resultado é tipado como `Module[]`; use uma função `asWritten(m: LegacyModule): WrittenModule`, que confere em tempo de execução que todo exercício ficou com `nivel` e `refs`.

- [ ] **Step 6: Rodar o comparador e os testes**

Run: `node scripts/comparar-v1.ts` → `conteúdo idêntico (147 exercícios)`
Run: `npm test` → passa. Run: `npm run checar` → sem erros.

- [ ] **Step 7: Commit**

```bash
git add src/formats src/content scripts/comparar-v1.ts test/conteudo-node.test.ts
git commit -m "Conteúdo tipado: trilha Node convertida para TypeScript"
```

---

### Task 3: Jornada, módulos "em breve" e índice do conteúdo

**Files:**
- Create: `src/content/jornada.ts`, `src/content/modulos/{js,ts,css,react,tailwind,testes,next}/planejados.ts`, `src/content/index.ts`
- Test: `test/jornada.test.ts`

**Interfaces:**
- Consumes: `MODULOS_NODE`, `TECNOLOGIAS`, `defineEtapa`, `definePlanned` (Task 2).
- Produces (`src/content/index.ts`): `CONTEUDO: Conteudo`; `buildIndex(c: Conteudo): ContentIndex`, onde `ContentIndex = { conteudo: Conteudo; modules: Map<string, Module>; lessons: Map<string, { lesson: Lesson; module: WrittenModule }>; exercises: Map<string, { ex: Exercise; lesson: Lesson; module: WrittenModule }>; etapaOf: Map<string, Etapa>; tec: Map<TecSlug, Tecnologia> }`; `IDX = buildIndex(CONTEUDO)`.

Ids e títulos (o implementador escreve `summary`, `topics` e `project` de cada um, seguindo a tabela da jornada no spec e a regra de conteúdo prático; m15 é Node, num 15):

| Etapa · título · foco | `modulos` na ordem recomendada |
|---|---|
| 1 · Base prática · escrever JS do dia a dia, montar telas com HTML e CSS, rodar scripts | `js-01` Funções, arrays e objetos no dia a dia · `m00` · `css-01` HTML semântico e formulários · `css-02` Flexbox e grid na prática |
| 2 · Assincronia e módulos · buscar dados e lidar com o tempo | `js-02` Promises, async/await e fetch · `m01` · `m02` · `js-03` Erros e módulos ESM · `m03` · `css-03` Layout responsivo |
| 3 · TypeScript no dia a dia · tipar o que você já escreve | `ts-01` Tipos, interfaces e narrowing · `js-04` Classes, Map e Set · `ts-02` Funções, generics e tipos utilitários · `m15` Scripts Node em TypeScript |
| 4 · React: componentes e estado · montar interfaces | `react-01` Componentes, props e eventos · `tailwind-01` Utilitários, layout e responsivo · `react-02` Estado, listas e formulários · `ts-03` Tipando props e eventos |
| 5 · React: hooks e rotas · os padrões do dia a dia | `react-03` useEffect e busca de dados · `react-04` useRef, useReducer e Context · `react-05` Custom hooks · `ts-04` Generics em hooks · `react-06` Rotas com React Router · `tailwind-02` Componentes reaproveitáveis e tema escuro · `testes-01` Vitest e Testing Library |
| 6 · Back-end com Node · criar a API que o front consome | `m04` · `m05` · `m06` · `m07` · `ts-05` TypeScript e Zod no back-end · `m08` |
| 7 · Full-stack com Next.js · juntar tudo num app só | `next-01` Rotas e layouts do App Router · `next-02` Server e Client Components · `next-03` Dados, cache e Server Actions · `m09` · `m10` · `next-04` Route Handlers e middleware · `m11` · `testes-02` Playwright |
| 8 · Produção · deixar pronto para o mundo | `react-07` Performance e acessibilidade · `next-05` SEO, imagens e deploy · `testes-03` Estratégia de testes e CI · `m13` · `m14` · `m12` |

Cada etapa ganha `objetivos` (3 ou 4 frases práticas) e um `projeto` (título + brief) seguindo o fio condutor do spec: o app de tarefas cresce de etapa em etapa.

- [ ] **Step 1: Escrever `test/jornada.test.ts`**

```ts
test('8 etapas, numeradas de 1 a 8', () => eq(CONTEUDO.etapas.map((e) => e.num).join(), '1,2,3,4,5,6,7,8'));
test('cada módulo está em exatamente uma etapa', () => {
  const vistos = CONTEUDO.etapas.flatMap((e) => e.modulos);
  eq(new Set(vistos).size, vistos.length);
  eq(new Set(vistos), new Set(CONTEUDO.modulos.map((m) => m.id)));
});
test('ids únicos em módulos, lições, exercícios e projetos', () => { /* junta todos os ids e compara o tamanho com o do Set */ });
test('Etapa 1 na ordem recomendada', () => eq(CONTEUDO.etapas[0].modulos.join(), 'js-01,m00,css-01,css-02'));
test('índice', () => { eq(IDX.etapaOf.get('m02')!.num, 2); eq(IDX.exercises.get('m01-l1-e4')!.module.id, 'm01'); eq(IDX.modules.get('react-05')!.planned, true); });
test('módulos novos usam o prefixo da tecnologia', () => { for (const m of CONTEUDO.modulos) if (m.tecnologia !== 'node') ok(m.id.startsWith(m.tecnologia + '-'), m.id); });
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npm test` → FAIL.
- [ ] **Step 3: Escrever `jornada.ts`, os 7 `planejados.ts` e `index.ts`** (`CONTEUDO.modulos` = `MODULOS_NODE` + planejados das outras tecnologias).
- [ ] **Step 4: Rodar** — Run: `npm test && npm run checar` → passa.
- [ ] **Step 5: Commit** — `git commit -m "Jornada de 8 etapas e módulos em breve"` (adicione os arquivos acima).

---

### Task 4: Engine (estado, migração, Nv e sequência)

**Files:**
- Create: `src/engine/state.ts`, `src/engine/levels.ts`, `src/engine/streak.ts`
- Create: `test/fixtures/progress-v1.json` (sintético, não é o do Vitor)
- Test: `test/state.test.ts`, `test/levels.test.ts`

**Interfaces:**
- Produces (`state.ts`): `interface Progress { v: 2; xp: number; done: Record<string, { at: number; firstTry: boolean; revealed: boolean }>; attempts: Record<string, number>; xpByDay: Record<string, number>; achievements: Record<string, number>; review: string[]; reviewCleared: number; lessonsDone: Record<string, { at: number; perfect: boolean }>; modulesDone: Record<string, number>; projects: Record<string, ProjectState>; drafts: Record<string, string | PlaygroundDraft>; firstTryRun: number; bestFirstTryRun: number; settings: { freeMode: boolean; dailyGoal: number; sidebarCollapsed: boolean }; updatedAt: number }`; `ProjectState { checks?: Record<number, boolean>; code?: string; feedback?: ReviewFeedback; reviews?: number; done?: boolean; by?: 'claude' | 'self'; at?: number }`; `ReviewFeedback { aprovado: boolean; nota: number; resumo?: string; pontos_fortes?: string[]; problemas?: { gravidade: 'alta'|'media'|'baixa'; descricao: string; sugestao?: string }[]; proximo_passo?: string }`; `PlaygroundDraft { code: string; lang: 'mjs'|'cjs'; args: string }`.
- Produces: `defaultState(): Progress` (`dailyGoal 60`, `freeMode false`, `sidebarCollapsed false`); `migrate(raw: unknown): Progress` (lança `Error('backup inválido')` se `raw` não for objeto ou se `xp` não for número; espalha os padrões, depois `raw`, depois `v: 2`; mescla `settings`; `review` que não for array vira `[]`); `escolherEstadoInicial(i: { disco: unknown | null; discoFalhou: boolean; lsV1: unknown | null; lsV2: unknown | null }): { state: Progress; gravarNoDisco: boolean }`.
- Produces (`levels.ts`): `threshold(n: number): number`, `LEVEL_TITLES: readonly string[]` (30), `levelInfo(xp: number): { n: number; title: string; cur: number; next: number | null; pct: number }`.
- Produces (`streak.ts`): `dayKey(d?: Date): string` (`YYYY-MM-DD`, hora local), `streak(xpByDay, now: Date): number`, `bestStreak(xpByDay): number`, com o mesmo comportamento de `public/app.js:156,166-182`.

`escolherEstadoInicial`: os candidatos são os `migrate` válidos de `disco`, `lsV2` e `lsV1`; os inválidos são ignorados. Fica o de maior `updatedAt`; no empate, o `disco` ganha. `gravarNoDisco = !discoFalhou && (escolhido não veio do disco || o disco não tinha v 2)`. Sem candidatos: `defaultState()` e `gravarNoDisco: false`.

`LEVEL_TITLES`: Recém-chegado ao console · Leitor de documentação · Domador de arrays · Mestre das Promises · Caçador de bugs · Artesão de layouts · Tipador de primeira viagem · Domador do TypeScript · Criador de componentes · Mestre dos hooks · Arquiteto de rotas · Estilista do Tailwind · Guardião dos testes · Encanador de streams · Artesão de HTTP · Arquiteto de APIs · Validador de contratos · Guardião do banco · Full-stack em formação · Piloto do App Router · Mestre das Server Actions · Engenheiro de performance · Defensor da acessibilidade · Guardião da produção · Full-stack pleno · Referência do time · Sênior da web · Arquiteto de produto · Mentor · Core contributor.

A fixture `progress-v1.json` tem todas as chaves da v1 preenchidas (como em `public/app.js:37-41`): `xp: 275`, 3 itens em `done`, `xpByDay` com 2 dias, uma conquista, `review: ['m01-l1-e4']`, `lessonsDone` com `m00-l1`, um rascunho de desafio e `drafts.__playground`, `settings: { freeMode: false, dailyGoal: 60 }`, `updatedAt: 1796149174091`, sem `v`.

- [ ] **Step 1: Escrever os testes**

```ts
test('migrate preserva tudo da v1', () => {
  const v1 = fixture(); const s = migrate(v1);
  for (const k of Object.keys(v1)) if (k !== 'settings' && k !== 'v') assert.deepEqual(s[k], v1[k], k);
  eq(s.v, 2); eq(s.settings.dailyGoal, 60); eq(s.settings.sidebarCollapsed, false);
});
test('migrate é idempotente', () => assert.deepEqual(migrate(migrate(fixture())), migrate(fixture())));
test('backup inválido lança erro', () => { assert.throws(() => migrate(null)); assert.throws(() => migrate({ xp: '10' })); assert.throws(() => migrate('texto')); });
test('disco com falha nunca é sobrescrito', () => {
  const r = escolherEstadoInicial({ disco: null, discoFalhou: true, lsV1: null, lsV2: { ...fixture(), updatedAt: 5 } });
  eq(r.gravarNoDisco, false); eq(r.state.updatedAt, 5);
});
test('tudo vazio dá o padrão sem gravar', () => { const r = escolherEstadoInicial({ disco: null, discoFalhou: false, lsV1: null, lsV2: null }); eq(r.gravarNoDisco, false); eq(r.state.xp, 0); });
test('disco v1 é escolhido e regravado como v2', () => { const r = escolherEstadoInicial({ disco: fixture(), discoFalhou: false, lsV1: null, lsV2: null }); eq(r.state.xp, 275); eq(r.gravarNoDisco, true); });
test('navegador mais novo ganha e vai para o disco', () => {
  const r = escolherEstadoInicial({ disco: { ...fixture(), v: 2, updatedAt: 1 }, discoFalhou: false, lsV1: { ...fixture(), xp: 300, updatedAt: 9 }, lsV2: null });
  eq(r.state.xp, 300); eq(r.gravarNoDisco, true);
});
test('níveis', () => { eq(levelInfo(275).n, 2); eq(levelInfo(300).n, 3); eq(LEVEL_TITLES.length, 30); eq(levelInfo(43_500).n, 30); eq(levelInfo(99_999).next, null); });
test('sequência', () => { const d = { '2026-11-30': 10, '2026-12-01': 5 }; eq(streak(d, new Date('2026-12-02T10:00')), 2); eq(bestStreak({ ...d, '2026-11-20': 3 }), 2); });
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npm test` → FAIL.
- [ ] **Step 3: Implementar `state.ts`, `levels.ts` e `streak.ts`** com as assinaturas acima.
- [ ] **Step 4: Rodar** — Run: `npm test && npm run checar` → passa.
- [ ] **Step 5: Conferir com o progresso real (sem commitar)**

Run: `node -e "import('./src/engine/state.ts').then(async ({migrate}) => { const fs = await import('node:fs'); const s = migrate(JSON.parse(fs.readFileSync(process.env.HOME + '/trilha-backups/progress-2026-12-02-antes-v2.json', 'utf8'))); console.log(s.xp, Object.keys(s.done).length, Object.keys(s.lessonsDone)) })"`
Expected: `275 20 [ 'm00-l1', 'm00-l2', 'm00-l3' ]`

- [ ] **Step 6: Commit** — `git commit -m "Engine: estado v2, migração, níveis e sequência"`.

---

### Task 5: Engine (estatísticas, liberação, XP, revisão, projetos e conquistas)

**Files:**
- Create: `src/engine/stats.ts`, `src/engine/progress.ts`, `src/engine/achievements.ts`, `src/engine/index.ts`
- Create: `test/fixtures/conteudo-mini.ts`
- Test: `test/stats.test.ts`, `test/progress.test.ts`

**Interfaces:**
- Consumes: `Progress`, `migrate`, `levelInfo`, `dayKey`, `streak`, `bestStreak` (Task 4); `ContentIndex`, `buildIndex` (Task 3); `FORMAT_DEFS` (Task 2).
- Produces (`stats.ts`):
  - `lessonStats(s, lesson) → { total; done; pct }`: todos os exercícios.
  - `moduleStats(s, module) → { total; done; pct; projectDone }`: só as lições obrigatórias, mais o projeto. Um módulo planejado dá `{0,0,0,false}`.
  - `etapaStats(s, idx, etapa) → { total; done; pct; emBreve: boolean }`: soma o `moduleStats` dos módulos escritos e não opcionais. `emBreve` é verdadeiro quando `total === 0`.
  - `tecStats(s, idx, slug)`: a mesma soma, para os módulos da tecnologia.
  - `isEtapaUnlocked(s, idx, num): boolean` e `isModuleOpen(s, idx, moduleId): boolean` (etapa liberada e módulo não planejado).
  - `nextStep(s, idx): { kind: 'licao'; lesson; module } | { kind: 'projeto'; module } | null`.
  - `doneCount(s, idx)` (só ids existentes) e `reviewQueue(s, idx): string[]` (só ids existentes).
- Produces (`progress.ts`):
  - `type Outcome = { firstTry: boolean; revealed: boolean; missed?: boolean }`, `type Mode = 'normal' | 'review' | 'practice'`.
  - `type EngineEvent = { kind: 'xp'; amount: number; label: string } | { kind: 'meta' } | { kind: 'levelUp'; n: number; title: string; next: number | null } | { kind: 'conquista'; name: string } | { kind: 'info'; text: string }`, `type Result = { state: Progress; events: EngineEvent[] }`.
  - `solve(s, idx, id, mode, o: Outcome, now: Date): Result`: equivale ao `onSolved` + `completeExercise` + `checkModule` + `checkAchievements` de `public/app.js:340-389`.
  - `revealInReview(s, id): Progress` (manda o item para o fim da fila) e `recordAttempt(s, id): Progress`.
  - `setProjectCheck(s, projectId, i, checked): Progress` e `setProjectCode(s, projectId, code): Progress`.
  - `registerProjectReview(s, idx, moduleId, code, f: ReviewFeedback, now): Result`, como o `apply` de `public/app.js:1039-1053`.
  - `selfCompleteProject(s, idx, moduleId, code, now): Result`, como em `public/app.js:1064-1073`.
  - `setDraft(s, key, value): Progress`, `setSettings(s, patch): Progress` e `resetProgress(s): Progress` (mantém `settings`).
  - Toda função devolve um estado novo: use `structuredClone` e mutação do clone. Nenhuma chama `Date.now()`; todas recebem `now`.
- Produces (`achievements.ts`): `interface Conquista { id; code; name; desc; test(s, idx): boolean }`; `CONQUISTAS` (as 18 de `public/app.js:310-329`, com os mesmos ids, mais `etapa-1`…`etapa-8`: code `E1`…`E8`, nome `Etapa N concluída`, desc `Concluir os módulos obrigatórios da Etapa N: <título>.`; o teste é verdadeiro quando a etapa não tem módulo obrigatório "em breve", tem `total > 0` e `pct === 1`); `checkAchievements(s, idx, now): Result`.
- Produces (`index.ts`): reexporta tudo de `state`, `levels`, `streak`, `stats`, `progress` e `achievements`, e `XP = { lessonBonus: 20, perfectBonus: 10, moduleBonus: 100, projectClaude: 150, projectSelf: 100, review: 3 }`.

Regras que os testes fixam:
- **Liberação:** com `freeMode`, tudo aberto. A Etapa 1 está sempre aberta. Uma etapa com qualquer exercício ou projeto feito não fecha. Fora disso, a Etapa N abre se a N−1 estiver aberta e, além disso, ou a N−1 tem `emBreve` ou o `pct` dela é pelo menos 0.6.
- **`nextStep`:** percorre as etapas abertas em ordem e, dentro de cada uma, os módulos em ordem, pulando os planejados e os opcionais. Devolve a primeira lição obrigatória com `pct < 1`; não havendo, o projeto não entregue.
- **Módulo concluído:** quando `moduleStats.pct === 1`, recebe +100 e `modulesDone[id] = now`.

`conteudo-mini.ts` monta, com `buildIndex`, três etapas:
- **E1:** `a` (escrito) com `a-l1` (`a-l1-e1` quiz, `a-l1-e2` desafio), `a-l2` (opcional, com `a-l2-e1` quiz) e o projeto `a-p`; mais `p1` (planejado).
- **E2:** só `p2` (planejado).
- **E3:** `b` (escrito) com `b-l1` (`b-l1-e1` quiz, `b-l1-e2` lacuna).

- [ ] **Step 1: Escrever `test/stats.test.ts`**

```ts
test('opcional não conta no módulo', () => { const s = feito(['a-l1-e1', 'a-l1-e2']); eq(moduleStats(s, mod('a')).total, 3); eq(moduleStats(s, mod('a')).done, 2); });
test('E2 só com em breve não trava a E3', () => { const s = feito(['a-l1-e1', 'a-l1-e2']); eq(etapaStats(s, idx, et(2)).emBreve, true); eq(isEtapaUnlocked(s, idx, 2), true); eq(isEtapaUnlocked(s, idx, 3), true); });
test('E3 fechada abaixo de 60% da E1', () => eq(isEtapaUnlocked(feito(['a-l1-e1']), idx, 3), false));
test('etapa começada não fecha', () => eq(isEtapaUnlocked(feito(['b-l1-e1']), idx, 3), true));
test('modo livre abre tudo', () => eq(isEtapaUnlocked(livre(feito([])), idx, 3), true));
test('ids desconhecidos são ignorados', () => { const s = { ...feito(['a-l1-e1', 'sumiu-e9']), review: ['sumiu-e9', 'a-l1-e1'] }; eq(doneCount(s, idx), 1); eq(reviewQueue(s, idx).join(), 'a-l1-e1'); });
// passo(s) = nextStep(s, idx) reduzido a: id da lição, 'projeto:<moduleId>' ou null
test('continuar pula opcional e planejado', () => { eq(passo(feito(['a-l1-e1'])), 'a-l1'); eq(passo(feito(['a-l1-e1', 'a-l1-e2'])), 'projeto:a'); });
test('continuar chega na E3 passando pela E2 em breve', () => eq(passo(projetoFeito(feito(['a-l1-e1', 'a-l1-e2']), 'a-p')), 'b-l1'));
```

- [ ] **Step 2: Escrever `test/progress.test.ts`**

```ts
const now = new Date('2026-12-02T10:00');
test('desafio de primeira: 40 XP e evento', () => { const r = solve(vazio(), idx, 'a-l1-e2', 'normal', { firstTry: true, revealed: false }, now); eq(r.state.xp, 40); ok(r.events.some((e) => e.kind === 'xp' && e.amount === 40)); eq(r.state.xpByDay['2026-12-02'], 40); });
test('revelar: 0 XP e vai para a revisão', () => { const r = solve(vazio(), idx, 'a-l1-e2', 'normal', { firstTry: false, revealed: true }, now); eq(r.state.xp, 0); eq(r.state.review.join(), 'a-l1-e2'); });
test('lição perfeita dá 30 de bônus', () => { let s = solve(vazio(), idx, 'a-l1-e1', 'normal', { firstTry: true, revealed: false }, now).state; s = solve(s, idx, 'a-l1-e2', 'normal', { firstTry: true, revealed: false }, now).state; eq(s.xp, 10 + 40 + 30); eq(s.lessonsDone['a-l1'].perfect, true); });
test('módulo fecha sem a lição opcional', () => { /* a-l1 completa + selfCompleteProject('a') → modulesDone.a definido e +100 */ });
test('acerto na revisão: +3, sai da fila, reviewCleared+1', () => { /* estado com review ['a-l1-e1'] e done → solve(..., 'review', ...) */ });
test('prática não dá XP', () => { /* solve em 'practice' → xp igual */ });
test('projeto aprovado pelo Claude: +150 e by claude', () => { /* registerProjectReview com aprovado true */ });
test('projeto reprovado guarda feedback e conta revisões', () => { /* aprovado false → done undefined, reviews 1 */ });
test('subir de nível emite levelUp', () => { /* xp 90 + desafio 40 → evento levelUp n 2 */ });
test('meta diária emite meta uma vez', () => { /* dailyGoal 30: um desafio de 40 → um evento meta; o segundo não emite */ });
test('conquista da etapa só sem em breve', () => { /* E3 completa → etapa-3 ganha; E1 completa com p1 planejado → etapa-1 não ganha */ });
test('resetProgress mantém settings', () => { /* freeMode true → continua true, xp 0 */ });
```

O implementador escreve os corpos marcados com `/* */`, usando exatamente esses valores e asserções.

- [ ] **Step 3: Rodar e ver falhar** — Run: `npm test` → FAIL.
- [ ] **Step 4: Implementar `stats.ts`, `progress.ts`, `achievements.ts` e `index.ts`** com as assinaturas e regras acima.
- [ ] **Step 5: Rodar** — Run: `npm test && npm run checar` → passa.
- [ ] **Step 6: Commit** — `git commit -m "Engine: etapas, liberação, XP, revisão, projetos e conquistas"`.

---

### Task 6: Verificador em TypeScript

**Files:**
- Create: `lib/runner.d.ts`, `src/formats/<tipo>/verify.ts` (os 5), `src/formats/verifiers.ts`, `src/verificador/estrutura.ts`, `src/verificador/execucao.ts`, `scripts/verificar.ts`
- Modify: `package.json` (`verificar: "node scripts/verificar.ts"`)
- Test: `test/verificador.test.ts`

**Interfaces:**
- Consumes: `CONTEUDO`, `buildIndex` (Task 3); `FORMAT_DEFS`, `execLang` (Task 2); `runChallenge` e `runScript` de `lib/runner.js`.
- Produces (`src/formats/types.ts`, acrescentar): `interface VerifyCtx { runChallenge(i: { code: string; tests: string }): Promise<ChallengeResult>; runScript(i: { code: string; lang: 'mjs'|'cjs'; args?: string[]; env?: Record<string,string>; files?: Record<string,string> }): Promise<ScriptResult>; checkSyntax(code: string, lang: 'mjs'|'cjs'): Promise<string | null> }` (os tipos `ChallengeResult` e `ScriptResult` vêm de `lib/runner.d.ts`).
- Produces: em cada `verify.ts`, `verify(ex, ctx): Promise<string[]>`, com as regras de `scripts/verificar.js:37-47,55-76` para o seu formato. `VERIFIERS: { [T in ExerciseType]: (ex: Extract<Exercise, { type: T }>, ctx: VerifyCtx) => Promise<string[]> }`.
- Produces (`estrutura.ts`): `verificarEstrutura(c: Conteudo): { id: string; msg: string }[]` com as regras comuns:
  - `nivel` em 1, 2 ou 3.
  - `refs` não vazias e com hostname dentro das `fontes` da tecnologia do módulo.
  - "o que se espera" e dicas em desafio e lacuna, como em `scripts/verificar.js:51-53`, e pelo menos 3 dicas em desafio.
  - Lição escrita sem `refs`.
  - Ids repetidos (módulo, lição, exercício, projeto).
  - Módulo fora de todas as etapas ou em mais de uma.
  - Etapa citando um módulo inexistente.
- Produces (`execucao.ts`): `verificarExecucao(c: Conteudo, ctx: VerifyCtx, only?: string): Promise<{ checked: number; modules: number; problems: { id: string; msg: string }[] }>`.
- `scripts/verificar.ts`: o argumento opcional é o id de um módulo (`npm run verificar -- m03`). Ele imprime cada problema como `✗ id\n  msg` e, no fim, `${checked} exercícios conferidos em ${modules} módulos · ${n} problema(s)`; `exitCode` 1 se houver problema.

- [ ] **Step 1: Escrever `test/verificador.test.ts`**

```ts
test('conteúdo real sem problemas de estrutura', () => eq(verificarEstrutura(CONTEUDO), []));
test('id repetido', () => ok(verificarEstrutura(comExercicioDuplicado()).some((p) => /repetido/.test(p.msg))));
test('ref fora das fontes da tecnologia', () => ok(verificarEstrutura(comRef('react', 'https://nodejs.org/api/fs.html')).some((p) => /fonte/.test(p.msg))));
test('módulo fora das etapas', () => ok(verificarEstrutura(semEtapa('m03')).some((p) => /etapa/.test(p.msg))));
test('desafio com 2 dicas', () => ok(verificarEstrutura(comDicas('m02-l1-e4', 2)).some((p) => /3 dicas/.test(p.msg))));
```

Os construtores (`comExercicioDuplicado` e os outros) fazem `structuredClone(CONTEUDO)` e alteram um ponto só.

- [ ] **Step 2: Rodar e ver falhar** — Run: `npm test` → FAIL.
- [ ] **Step 3: Implementar** `runner.d.ts`, os 5 `verify.ts`, `verifiers.ts`, `estrutura.ts`, `execucao.ts` e `scripts/verificar.ts`. O `checkSyntax` grava num diretório temporário e roda `node --check`, como em `scripts/verificar.js:70-74`.
- [ ] **Step 4: Rodar tudo**

Run: `npm test` → passa. Run: `npm run verificar` → `147 exercícios conferidos em 8 módulos · 0 problema(s)`. Run: `npm run verificar -- m03` → só o m03.

- [ ] **Step 5: Commit** — `git commit -m "Verificador em TypeScript, com regras por formato e por tecnologia"`.

---

### Task 7: Base da interface (marcação, rotas, store, shell e layout)

**Files:**
- Create: `src/web/ui/markup.ts`, `src/web/router.ts`, `src/web/api.ts`, `src/web/store.tsx`, `src/web/App.tsx`
- Create: `src/web/styles/base.css` (tokens e componentes portados), `src/web/styles/layout.css`
- Create: `src/web/shell/{Layout,Sidebar,Topbar}.tsx`, `src/web/ui/{Toasts,Modal,PromptModal,Markdown,CodeBlock,TecTag}.tsx`
- Modify: `src/web/main.tsx`
- Test: `test/markup.test.ts`, `test/router.test.ts`

**Interfaces:**
- Consumes: tudo de `src/engine/index.ts`; `IDX` e `CONTEUDO`.
- Produces (`markup.ts`): `esc`, `inline`, `md`, `highlight(src, lang?)`, cópias fiéis de `public/app.js:154,217-300`, devolvendo HTML como string.
- Produces (`router.ts`): `type Route = { kind: 'painel' | 'revisar' | 'conquistas' | 'ajustes' | 'playground' } | { kind: 'etapa'; num: number } | { kind: 'tec'; slug: TecSlug } | { kind: 'modulo'; id: string } | { kind: 'projeto'; moduleId: string } | { kind: 'licao'; id: string }`; `parseRoute(hash: string, idx: ContentIndex): Route`, em que o desconhecido vira `painel`; `href(r: Route): string`; o hook `useRoute(): Route`, que escuta `hashchange`.
- Produces (`api.ts`): `health()`, `getProgress()`, `putProgress(state)`, `runTests(code, tests)` (`/api/run`), `exec({ code, lang, args, env, files })` (`/api/exec`); quando `!res.ok`, lançam `Error(data.erro)`.
- Produces (`store.tsx`): `<TrilhaProvider>` e `useTrilha(): { state: Progress; idx: ContentIndex; node: string | null; dataFile: string | null; sync: 'loading' | 'disk' | 'error'; apply(fn: (s: Progress) => Progress | Result): void; practice: Set<string>; setPractice(id: string, on: boolean): void }`.
  - `apply` grava `updatedAt = Date.now()`, salva no `localStorage` `trilha-web:v2` na hora e faz o `PUT` com debounce de 1200 ms.
  - Os eventos viram toasts (`+N XP label`, `Meta diária batida`, `Conquista: nome`) e o modal de subida de Nv.
  - No boot: `health` → `getProgress` (uma falha vira `discoFalhou`) → `escolherEstadoInicial` com os dois `localStorage` → `PUT` se `gravarNoDisco`.
  - No `pagehide`, o `PUT` pendente sai na hora (com `fetch(..., { keepalive: true })`).
- Produces (shell): a barra lateral é a da seção "Rotas e tela" do spec.
  - Marca `$ trilha web`, com `Versão local · Node vX`.
  - Navegação: Painel, Revisar (contagem), Conquistas, Playground e Ajustes.
  - JORNADA: as 8 etapas, com `pct` ou 🔒 ou "em breve". A etapa aberta é a da rota atual; sem ela, a do `nextStep`. Ela mostra os módulos com `TecTag`, `·` para "em breve" e `pct`, e o módulo ativo mostra as lições e o projeto.
  - TECNOLOGIAS: atalhos `#tec-<slug>`.
  - O rótulo de sincronização fica embaixo.
  - O topo é o de `public/app.js:520-536`, com o botão de recolher a barra quando ela estiver recolhida.

Layout (`layout.css`), conforme a seção "Layout: usar a tela inteira" do spec:
- `.content` com `max-width: 1600px; margin-inline: auto`.
- Classes `.page-lesson` (grid `minmax(0, 72ch) 300px`, coluna da direita fixa com `position: sticky`), `.split` (grid `minmax(0, 1fr) minmax(0, 1.2fr)`) e `.grid-etapas` (`repeat(auto-fill, minmax(320px, 1fr))`).
- Faixas: `≥1280px` duas colunas; `860–1279px` uma coluna, com o `.split` empilhado; `<860px` o layout de celular de `public/index.html:244-252`.
- Barra lateral recolhida (`settings.sidebarCollapsed`): a coluna dela some e o conteúdo usa toda a largura.

- [ ] **Step 1: Escrever os testes**

```ts
test('md: bloco de código, tabela e destaque', () => { ok(md('```js\nconst a = 1\n```').startsWith('<pre class="code"><span class="tk-k">const</span>')); ok(md('| a | b |\n|---|---|\n| 1 | 2 |').includes('<th>a</th>')); ok(md('> nota').includes('class="callout"')); });
test('inline escapa e mantém código', () => eq(inline('<b> `x`'), '&lt;b&gt; <code>x</code>'));
test('rotas antigas continuam valendo', () => { eq(parseRoute('#m01-l1', IDX), { kind: 'licao', id: 'm01-l1' }); eq(parseRoute('#m00-projeto', IDX), { kind: 'projeto', moduleId: 'm00' }); eq(parseRoute('#m03', IDX), { kind: 'modulo', id: 'm03' }); });
test('rotas novas', () => { eq(parseRoute('#etapa-3', IDX), { kind: 'etapa', num: 3 }); eq(parseRoute('#tec-react', IDX), { kind: 'tec', slug: 'react' }); eq(parseRoute('#nada', IDX), { kind: 'painel' }); eq(parseRoute('#etapa-99', IDX), { kind: 'painel' }); });
test('href é o inverso de parseRoute', () => { for (const h of ['#painel', '#etapa-2', '#tec-node', '#m01', '#m01-l2', '#m01-projeto']) eq(href(parseRoute(h, IDX)), h); });
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npm test` → FAIL.
- [ ] **Step 3: Implementar `markup.ts` e `router.ts`** — Run: `npm test` → passa.
- [ ] **Step 4: Implementar `api.ts`, `store.tsx`, os estilos, o shell e a `App.tsx`.** As views ainda não existentes mostram um título provisório, como `<h1>Lição m01-l1</h1>`.
- [ ] **Step 5: Conferir na tela** (`npm run dev`, com `TRILHA_DATA` apontando para uma cópia de `~/trilha-backups/progress-2026-12-02-antes-v2.json`)

Expected: o topo mostra `Nv 2` e `275`; a JORNADA mostra a Etapa 1 aberta com `js-01 ·`, `m00 Primeiros passos`, `css-01 ·`, `css-02 ·`; a Etapa 2 aparece aberta (tem exercícios feitos de m01). `data/progress.v1.bak.json` foi criado ao lado da cópia. Recolher a barra e recarregar → ela continua recolhida. Em 1920px não sobra faixa vazia; em 390px a barra vira menu.

- [ ] **Step 6: Commit** — `git commit -m "Interface: marcação, rotas, store, barra lateral e layout largo"`.

---

### Task 8: Exercícios, editor, lição e revisão

**Files:**
- Create: `src/web/ui/Editor.tsx`, `src/web/exercise/ExerciseCard.tsx`, `src/web/exercise/types.ts`, `src/formats/{exemplo,quiz,lacuna,saida,desafio}/View.tsx`, `src/formats/registry.ts`
- Create: `src/web/views/Licao.tsx`, `src/web/views/Revisar.tsx`
- Test: verificação na tela (os componentes se apoiam no engine e no markup, que já têm testes)

**Interfaces:**
- Consumes: `useTrilha`, `solve`, `recordAttempt`, `revealInReview`, `setDraft`, `FORMAT_DEFS`, `api.runTests`, `api.exec`, `execLang`, `highlight`, `md`.
- Produces (`exercise/types.ts`): `interface FormatViewProps<E extends Exercise> { ex: E; mode: Mode; solved: boolean; missed: number; hinted: boolean; onMiss(): void; onSolve(): void; onReveal(): void; draft: string | undefined; setDraft(v: string): void }`.
- Produces (`registry.ts`): `FORMAT_VIEWS: { [T in ExerciseType]: { View: ComponentType<FormatViewProps<Extract<Exercise, { type: T }>>>; layout: 'split' | 'stack' } }`: `split` para lacuna, saida e desafio; `stack` para exemplo e quiz.
- Produces (`Editor.tsx`): `<Editor value onChange onRun? minRows? ariaLabel />` com CodeMirror 6, `lang-javascript`, `indentWithTab`, Ctrl/Cmd+Enter → `onRun`, tema escuro com as cores de `.tk-*` (`public/index.html:171-175`) e rolagem horizontal dentro do próprio editor.
- Produces (`ExerciseCard.tsx`): `<ExerciseCard ex n mode />`.
  - Cuida do cabeçalho (`public/app.js:702`), do enunciado, do "o que se espera", de "Onde consultar", das dicas em escada (`hint-next`), de `missed` e `hinted`, da explicação depois de resolver, de "Praticar de novo (sem XP)" e de "Próximo exercício" ou "Próximo item".
  - No layout `split`, o enunciado e o apoio ficam à esquerda e a `View` à direita.
  - `onMiss()` incrementa `missed` e chama `recordAttempt` no modo normal. `onSolve()` chama o `solve` do engine com `{ firstTry: !missed && !hinted, revealed: false, missed: missed > 0 }`. `onReveal()` chama o `solve` do engine com `revealed: true` no modo normal, ou `revealInReview` na revisão.

Comportamento de cada formato (paridade com `public/app.js`):
- **exemplo:** código, saída e "Executar no Node" (exceto com `noExec`), mais o botão "Entendi" → `onSolve()` (693-698, 1254-1259).
- **quiz:** opções A–F; uma errada fica marcada e desativada e chama `onMiss()`; a certa chama `onSolve()` (718-722, 763-782).
- **lacuna:** campos com a largura da maior resposta; Enter verifica; a comparação usa a `norm` de 484; mostra "N lacunas erradas" e a `hint`; "Ver resposta" aparece a partir de 2 erros (724-737, 784-810).
- **saida:** compara linha a linha com `normLines`/`norm`; mostra "São X linhas…" ou "A linha N não bate"; "Ver resposta" a partir de 2 erros; depois de resolver, "Executar no Node e conferir" (739-744, 812-832, 902-926).
- **desafio:** `Editor` com o rascunho (`drafts[id] ?? starter`, gravado com debounce de 600 ms) e os botões "Rodar testes no Node", "Pedir dica ao Claude" (`PromptModal` com o prompt de 944-956, com "mentor de Node.js" trocado por "mentor de desenvolvimento web" e com a tecnologia do módulo citada), "Restaurar código inicial" e "Ver os testes".
  - Rodar o código inicial sem mudança não conta como erro.
  - O resultado lista ✓/✗, `console.log` e stderr.
  - "Ver resposta" (a solução de referência) aparece a partir de 3 erros (746-757, 834-876, 878-900).
- **`Licao.tsx`:** `.page-lesson` com a teoria (`<details>`, aberta enquanto nada foi feito) à esquerda e "Nesta lição" fixo à direita: a lista de exercícios com status, número e rótulo (um clique rola até o card), a barra `done/total` e as `refs` da lição. Os cards ocupam a largura toda. No fim, "Próxima lição" / "Projeto do módulo" / "Voltar ao módulo" (658-673). Lição opcional mostra a etiqueta "Para ir além". Se a etapa estiver fechada, aparece a tela de módulo bloqueado (Task 9).
- **`Revisar.tsx`:** a fila de `reviewQueue`, a posição guardada na sessão, "Pular por agora" e "Reler a teoria da lição" (1077-1089).

- [ ] **Step 1: Implementar `Editor`, `ExerciseCard`, as 5 `View`, `registry`, `Licao` e `Revisar`.**
- [ ] **Step 2: Rodar os testes e o checador** — Run: `npm test && npm run checar` → passa.
- [ ] **Step 3: Conferir na tela** (`npm run dev`, com a cópia de dados)

Em `#m00-l4`:
- um exemplo com "Entendi" dá +3 XP;
- um quiz errado e depois certo não dá o bônus de primeira;
- uma lacuna com 2 erros mostra "Ver resposta", e revelar manda o exercício para Revisar.

Em `#m02-l1`:
- o desafio `m02-l1-e4`, com o código inicial, falha sem contar erro;
- escreva a solução, recarregue a página logo depois de digitar (menos de 1 s) e confira que o rascunho continua;
- Ctrl+Enter roda e passa: +40 XP e um toast.

Em `#m01-l2`, o desafio `m01-l2-n1` (Node real) roda.

Em `#revisar`, o item revelado aparece, e acertar dá +3 e tira o item da fila.

Em 1440px, o desafio fica lado a lado e "Nesta lição" acompanha a rolagem. Em 1024px, o editor fica abaixo do enunciado, sem rolagem horizontal na página.

- [ ] **Step 4: Commit** — `git commit -m "Interface: formatos de exercício, editor, lição e revisão"`.

---

### Task 9: Painel, etapa, tecnologia, módulo, projeto, conquistas, ajustes e playground

**Files:**
- Create: `src/web/views/{Painel,Etapa,Tecnologia,Modulo,Projeto,Conquistas,Ajustes,Playground}.tsx`
- Modify: `src/web/App.tsx` (troca os títulos provisórios)

**Interfaces:**
- Consumes: `useTrilha`, `useRoute`, `href`, todas as funções do engine, `api.exec`, `PromptModal`, `Editor`, `markup`.

Telas (a parte de `public/app.js` indicada define o comportamento; o layout é o do spec):
- **Painel:**
  - Coluna principal: "Continuar", via `nextStep` ("Continuar: <lição>" + "Etapa N · <Tec> NN", ou "Fazer o projeto: …", ou a mensagem de fim); as etapas em `.grid-etapas` (título, foco, `pct` ou 🔒 "abre com 60% da Etapa N-1" ou "em breve", e a quantidade de módulos); a linha "Por tecnologia", com o `tecStats` de cada uma; e as conquistas recentes.
  - Faixa lateral em ≥1280px: os blocos de Nv, XP, sequência e exercícios, mais o mapa de calor de 16 semanas (559-607).
- **Etapa** (`#etapa-N`): foco, objetivos, a barra de `etapaStats` e os cartões dos módulos na ordem recomendada (`TecTag`, "em breve", "Para ir além", `pct`). Se a etapa estiver fechada, um aviso com o `pct` da anterior e o link para ela, e o modo livre lembrado. Fecha com o projeto da etapa (em breve).
- **Tecnologia** (`#tec-<slug>`): o nome, a barra de `tecStats` e os módulos agrupados por etapa.
- **Módulo:** os caminhos de "em breve", "bloqueado" e "normal" (618-656). O bloqueio passa a ser o da etapa: "Conclua 60% da Etapa N-1 para liberar. Você está em X%." O rótulo do módulo é `<Tec> NN · título`, e as lições opcionais aparecem com "Para ir além".
- **Projeto:** como em 972-1073: requisitos (`setProjectCheck`), "Se quiser ir além", estrutura sugerida, a entrega no `Editor` (`setProjectCode`, debounce de 600 ms), "Gerar prompt de revisão para o Claude" (`PromptModal` com `acceptJson` → `registerProjectReview`; o prompt é o de 1016-1038, com "revisor sênior de Node.js" trocado por "revisor sênior de <nome da tecnologia>"), "Marcar como feito (+100 XP)" liberado quando todos os requisitos estiverem marcados, e o retorno da revisão (999-1008).
- **Conquistas:** a grade de `CONQUISTAS`, os 30 Nv com `threshold` e o "Como o XP funciona", com os valores de `FORMAT_DEFS` e `XP` (1090-1109).
- **Ajustes:** modo livre ("Libera todas as etapas sem exigir 60% da anterior."), meta (de 10 a 500), copiar backup, restaurar backup (`migrate`, que **substitui** o progresso; se falhar, "Esse texto não é um backup válido." e nada muda), apagar progresso com confirmação (`resetProgress`) e o rótulo de sincronização (1110-1127, 1292-1314).
- **Playground:** como em 1130-1172, com o `Editor` à esquerda e a saída à direita em ≥1280px.

- [ ] **Step 1: Implementar as 8 telas.**
- [ ] **Step 2: Rodar os testes e o checador** — Run: `npm test && npm run checar` → passa.
- [ ] **Step 3: Conferir na tela** (`npm run dev`, com a cópia de dados)

- `#painel`: "Continuar" aponta para uma lição de m00; a Etapa 1 aparece aberta; as Etapas 3, 4 e 5 aparecem "em breve" ou fechadas, nunca com "0%".
- `#etapa-2` lista `js-02 · m01 m02 js-03 · m03 css-03 ·` nessa ordem.
- `#tec-node` mostra os módulos Node nas etapas 1, 2, 3 (m15), 6, 7 e 8.
- `#m02` mostra a lição 3 com "Para ir além".
- `#m09` mostra "Conteúdo em preparação".
- `#m00-projeto`:
  - marcar todos os requisitos libera "Marcar como feito";
  - colar `{"aprovado": false, "nota": 6, "resumo": "x"}` no modal registra a revisão sem dar XP.
- `#ajustes`:
  - o modo livre abre a Etapa 8;
  - restaurar `isto não é json` mostra o erro e o XP continua o mesmo;
  - copiar e depois restaurar o mesmo backup mantém tudo.
- `#playground`: roda com argumentos `a "b c"` e mostra `argv: [ 'a', 'b c' ]`.

- [ ] **Step 4: Commit** — `git commit -m "Interface: painel, etapas, tecnologias, módulos, projetos, conquistas, ajustes e playground"`.

---

### Task 10: Limpeza, README e verificação final

**Files:**
- Delete: `public/`, `scripts/verificar.js`, `scripts/comparar-v1.ts`
- Modify: `README.md`, `package.json` (`description`)

- [ ] **Step 1: Apagar o legado e conferir que nada importa ele**

Run: `git rm -r public scripts/verificar.js scripts/comparar-v1.ts && grep -rn "public/\|verificar.js\|__TRILHA" src scripts server.js lib test vite.config.ts index.html`
Expected: nenhum resultado.

- [ ] **Step 2: Reescrever o README** com: como rodar (`npm install`, `npm run dev`, `npm start`, as variáveis `PORT`, `TRILHA_DATA` e `TRILHA_LOG`); a jornada (a tabela das 8 etapas); a migração automática e o `.bak`; a estrutura de pastas; como criar um módulo (`defineModule`, os ids com prefixo, a regra de conteúdo prático e o `opcional`), uma etapa e um formato (a pasta com `schema.ts`, `verify.ts` e `View.tsx`, e uma linha em `defs.ts`, `verifiers.ts`, `registry.ts` e na união de `content/schema.ts`); os comandos `npm test`, `npm run checar` e `npm run verificar`; e a nota de segurança atual (`README.md:47`).

- [ ] **Step 3: Verificação completa**

Run: `npm run checar && npm test && npm run verificar`
Expected: sem erros de tipo · testes passando · `147 exercícios conferidos em 8 módulos · 0 problema(s)`.

Run: `npm start`, com `TRILHA_DATA` apontando para uma cópia nova do backup real. Capture o Painel, `#m02-l1` e `#m02-l1` rolado até o desafio, em 1920, 1440, 1024 e 390 px (com a skill de navegador). Confira:
- não há faixa vazia em 1920 nem em 1440;
- o texto da teoria fica em cerca de 72 caracteres;
- em 1440, editor e enunciado ficam lado a lado;
- em 390, o menu funciona;
- o tema escuro do sistema é respeitado.

Run: `curl -s -o /dev/null -w "%{http_code}" -X POST -H "Origin: http://exemplo.com" -H "content-type: application/json" -d '{}' localhost:4321/api/run` → `403`.

Run: `lsof -nP -iTCP:4321 -sTCP:LISTEN` → só `127.0.0.1:4321`.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "Plataforma v2: remove a interface antiga e atualiza o README"
```

- [ ] **Step 5: Integrar o branch** com a skill superpowers:finishing-a-development-branch. Depois do merge no `main`, a primeira abertura migra o `data/progress.json` real do Vitor e cria o `.bak`. Confira na tela que aparecem 275 XP (ou mais, se ele estudou nesse meio-tempo), Nv 2 e as lições m00-l1 a m00-l3 concluídas.
