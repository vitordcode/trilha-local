# Trilha Node.js · versão local

Plataforma de estudo de Node.js com exercícios práticos, gamificação e **execução no Node de verdade** da sua máquina: `fs`, `http`, `child_process`, streams e pacotes do npm.

## Rodando

Requer **Node 22 ou mais novo** (recomendado: 24 LTS).

```sh
npm install
npm start
# Trilha Node.js rodando em http://localhost:4321
```

Abra http://localhost:4321 no navegador.

| Variável | Padrão | Para quê |
|---|---|---|
| `PORT` | `4321` | porta do servidor |
| `TRILHA_DATA` | `data/progress.json` | onde o progresso é salvo |
| `TRILHA_LOG` | (vazio) | `1` loga cada chamada da API no terminal |

## Trazendo o progresso da versão hospedada

1. Na versão em claude.ai: **Ajustes → Copiar backup**.
2. Aqui: **Ajustes → Restaurar backup** e cole.

O progresso local fica em `data/progress.json`, gravado de forma atômica. Faça backup desse arquivo, ou coloque-o num repositório privado.

## O que muda em relação à versão hospedada

| Recurso | Hospedada | Local |
|---|---|---|
| Desafios | JavaScript puro num Web Worker | Node real, processo separado por execução |
| Desafios com `fs`, `http`, `child_process`, Express | ocultos | 9 desafios extras (marcados "Node real") |
| Prever saída | só comparar a resposta | também **Executar no Node** e ver a saída real |
| Playground | não existe | editor livre, ESM ou CommonJS, com argumentos |
| Revisão de projeto e dicas | o Claude responde dentro da página | a página gera o prompt; você cola no Claude e cola a resposta de volta |
| Progresso | conta Claude | `data/progress.json` |

## Como a execução funciona

- Cada execução cria uma pasta em `.runs/<uuid>/` dentro do projeto, roda `node` como processo filho e apaga a pasta no fim. Ficar dentro do projeto é o que permite `import express from 'express'`.
- No desafio, o seu código passa primeiro por `node --check`, para erros de sintaxe apontarem a sua linha. Depois ele é juntado aos testes num único `.mjs`.
- Limites: 8 s por execução, 4 execuções simultâneas, 200 KB de saída.

> **Segurança.** O servidor executa qualquer código que recebe, com as permissões do seu usuário. Por isso ele só escuta em `127.0.0.1` e recusa chamadas vindas de outras origens. Não o exponha na rede.

## Estrutura

```text
server.js              servidor HTTP (node:http, sem framework): interface + API
lib/runner.js          executor: desafios e scripts em processos Node isolados
public/                interface (a mesma da versão hospedada)
  app.js               motor: rotas, exercícios, XP, níveis, revisão
  content/m00..m07.js  módulos com lições
  content/apoio.js     nível, contexto, dicas e referências de cada exercício
  content/node-real.js desafios que só rodam no Node real
  content/roadmap.js   módulos 8 a 14, ainda sem lições
scripts/verificar.js   confere todo o conteúdo com o executor real
data/progress.json     seu progresso (criado no primeiro uso)
```

O próprio `server.js` é material de estudo: ele usa quase tudo dos módulos 1 a 5 (`process`, `fs/promises`, streams, `pipeline`, `http`, erros com status, gravação atômica e graceful shutdown).

## Como a trilha está organizada

| Módulo | Para quê |
|---|---|
| 0 · Primeiros passos | rodar arquivos, `console`, `process`, `process.argv` passo a passo e como ler a documentação oficial |
| 1 a 7 | runtime, assincronia, módulos do core, streams, HTTP puro, testes e Express 5 |
| 8 a 14 | mapeados, ainda sem lições |

Cada exercício mostra:

- **Nível**: fácil, médio ou desafiador.
- **O que se espera**: exemplos concretos de entrada e saída, antes de você começar.
- **Onde consultar**: links da documentação oficial (Node.js, MDN, Express) e o termo para buscar com Ctrl+F.
- **Dicas em escada**: uma de cada vez. Usar dica tira só o bônus de primeira tentativa; não manda o exercício para a revisão.

## Escrevendo exercícios novos

Cada módulo é um arquivo em `public/content/` que chama `registerModule({...})`. Tipos de exercício:

| `type` | Campos principais |
|---|---|
| `exemplo` | `code`, `output` (saída mostrada); opcionais `argv`, `env`, `files`, `lang: 'cjs'`, `outputVaries: true` quando a saída muda de máquina para máquina |
| `quiz` | `q`, `options`, `answer` (índice), `explain` |
| `lacuna` | `code` com `{{0}}`, `{{1}}`…; `answers` (lista de respostas aceitas por lacuna) |
| `saida` | `code`, `answer`; opcionais `run`, `files`, `argv`, `env`, `lang: 'cjs'` |
| `desafio` | `prompt`, `starter`, `tests`, `solution`; `runtime: 'node'` se precisar do Node real |

O apoio ao aluno fica em `public/content/apoio.js`, separado do enunciado:

```js
'm01-l1-e4': {
  nivel: 1,                                   // 1 fácil · 2 médio · 3 desafiador
  contexto: '| Comando | Saída |\n|---|---|\n| `node a.js 3` | `4` |',
  dicas: ['primeira dica, mais vaga', 'segunda, mais direta', 'terceira, quase a resposta'],
  refs: [R.process('process.argv'), R.typeof()], // página oficial + termo de busca
},
```

As referências usam atalhos (`R.process`, `R.fs`, `R.slice`, `R.exRouting`...) definidos no topo de `apoio.js`. Cada atalho aponta para uma página oficial; o argumento é o termo que o aluno vai buscar na página.

Nos testes use `test(nome, fn)`, `eq(atual, esperado)`, `ok(valor)`, `throws(fn)` e `sleep(ms)`. Em desafios `runtime: 'node'`, carregue módulos com `await import('node:fs/promises')` e prefixe as variáveis auxiliares com `$`, para não colidirem com o código do aluno.

Depois de editar:

```sh
npm run verificar          # todos os módulos
npm run verificar -- m03   # só um
```

O verificador roda cada solução de referência contra os testes, garante que o código inicial **não** passa, executa cada "prever saída" e cada exemplo resolvido conferindo a saída, compila cada lacuna preenchida e exige nível, contexto, dicas e referências oficiais em todos os exercícios.
