// A conferência de tipos da tela React (tipos: true) e da lacuna tsx: os .ts e .tsx do aluno passam pelo tsc do projeto
// numa pasta de execução em .runs/, apagada no fim, com o tsconfig de um projeto Vite com React (DOM, JSX automático,
// resolução de bundler). Como a pasta fica dentro do projeto, o tsc acha os tipos do React (@types/react, com o
// react/jsx-runtime) subindo até o node_modules daqui. Os erros saem como no desafio TS, um por linha:
// "App.tsx:4:15 — <explicação> (TSnnnn: <mensagem do tsc>)". O tsc é o do runner (rodarTsc, com o limite de 10 s), e a
// falha dele (que falta, que quebra, que passa do tempo) é da trilha, e não do aluno: volta em `infra`.
// O tsc só pode ler o exercício, os tipos do React e as libs do TypeScript, em duas camadas, como o Tailwind na
// montagem: antes dele, as referências que só ele segue (import type, import() nos tipos, /// <reference>…) passam
// pelas regras dos imports da montagem (imports.js); depois, a lista do que ele leu (--listFiles) tem de caber nessas
// pastas, senão nenhuma linha dele chega ao aluno. As duas voltam em `erros`, como um import recusado na montagem.
// Opções conferidas em 2026-12-07 com o tsc 7.0.2 e o @types/react 19.3.3 do node_modules.
import { realpath } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { caminhosRelativos, gravarNaPasta, rodarTsc, tscDisponivel, withRunDir } from '../runner.js';
import { TSC_AUSENTE, explicarErroReact, linhaDoErro, pastaDasLibsDoTsc } from '../runner-ts.js';
import { foraDasPastas, referenciasRecusadas } from './imports.js';
import { PACOTES_DE_TIPOS } from './pacotes.js';

export { explicarErroReact };

const LEU_DE_FORA = "A conferência de tipos parou: o tsc leu um arquivo de fora do exercício. Os tipos só podem vir dos seus arquivos e do react: confira os import type, os import('…') dentro dos tipos e os /// <reference>.";
const SAIDA_CORTADA = 'A conferência de tipos parou: o tsc achou erros demais para a trilha mostrar (a saída dele passou de 200 KB). Corrija os primeiros erros do arquivo e rode de novo.';

const OPCOES = {
  strict: true,
  noEmit: true,
  jsx: 'react-jsx',
  lib: ['es2024', 'dom', 'dom.iterable'],
  types: [],
  module: 'esnext',
  moduleResolution: 'bundler',
  allowImportingTsExtensions: true,
  verbatimModuleSyntax: true,
  skipLibCheck: true,
};
// O import './index.css' é da montagem: para o tsc, um módulo vazio, como o vite/client declara. Sem isto, cada import
// de CSS seria um TS2882. O nome não colide com um arquivo do aluno: o dele não tem ponto antes da extensão.
const GLOBAIS = "declare module '*.css' {}\n";
const TS = /\.tsx?$/;

// Linha e coluna do tsc (contadas de 1, em unidades de UTF-16, como as posições de uma string do JS) → posição no texto.
function posicao(codigo, linha, coluna) {
  let i = 0;
  for (let n = 1; n < linha; n++) i = codigo.indexOf('\n', i) + 1;
  return i + coluna - 1;
}

// As posições do JSX em que o tsc põe os erros das props: o começo do nome de cada tag que abre (<Item) e de cada prop
// (tarefa=). O parser é o do rolldown, o mesmo da montagem: o arquivo já passou por ela, então ele lê sem erro.
async function lugaresDoJsx(nome, codigo) {
  const { parseSync } = await import('rolldown/utils');
  const lugares = new Map();
  const visitar = (no) => {
    if (Array.isArray(no)) return no.forEach(visitar);
    if (no === null || typeof no !== 'object') return;
    if (no.type === 'JSXOpeningElement') lugares.set(no.name.start, 'elemento');
    else if (no.type === 'JSXAttribute') lugares.set(no.name.start, 'atributo');
    for (const filho of Object.values(no)) if (filho !== null && typeof filho === 'object') visitar(filho);
  };
  visitar(parseSync(nome, codigo).program);
  return lugares;
}

// As pastas que o tsc pode ler, pelo caminho real: a da execução, a dos lib.*.d.ts do TypeScript e as dos tipos dos
// pacotes da tela como o tsc os acha a partir dela (no node_modules do projeto): os do registro (pacotes.js:
// @types/react, @types/react-dom) e o csstype, que o @types/react importa. Uma que não está instalada fica de fora (o
// tsc também não a leria).
async function pastasPermitidas(dir) {
  const doProjeto = createRequire(import.meta.url);
  const pacote = (req, nome) => {
    try {
      return path.dirname(req.resolve(`${nome}/package.json`));
    } catch {
      return undefined;
    }
  };
  const react = pacote(doProjeto, '@types/react');
  const tipos = PACOTES_DE_TIPOS.map((nome) => pacote(doProjeto, nome));
  const pastas = [dir, pastaDasLibsDoTsc(), ...tipos, react && pacote(createRequire(path.join(react, 'package.json')), 'csstype')];
  const reais = await Promise.all(pastas.filter(Boolean).map((p) => realpath(p).catch(() => undefined)));
  return reais.filter(Boolean);
}

// O tsc leu algum arquivo fora das pastas permitidas? Cada caminho vale pelo real (um link para fora conta como fora);
// um que não dá para conferir também.
async function leuDeFora(lidos, dir) {
  const pastas = await pastasPermitidas(dir);
  const reais = await Promise.all(lidos.map((f) => realpath(f).catch(() => undefined)));
  return reais.some((r) => r === undefined) || foraDasPastas(reais, pastas) !== undefined;
}

/**
 * O que a conferência de tipos lê do código com o parser do rolldown: { recusadas }, as referências dos .ts e .tsx
 * que saem do exercício (a primeira camada), e { lugares }, os lugares do JSX de cada .tsx (nome → [[posição,
 * 'elemento' | 'atributo'], …]), para a explicação dos erros das props. Na tela, roda no processo da montagem
 * (montar-js.js): o parser é nativo, e um código aninhado demais derrubaria quem o chama.
 */
export async function analisarParaOTsc(arquivos) {
  const mapa = new Map(arquivos.map((a) => [a.nome, a.codigo]));
  const ts = arquivos.filter((a) => TS.test(a.nome)).map((a) => a.nome);
  const recusadas = await referenciasRecusadas(mapa, ts);
  const lugares = {};
  if (!recusadas.length) {
    for (const nome of ts.filter((n) => n.endsWith('.tsx'))) lugares[nome] = [...await lugaresDoJsx(nome, mapa.get(nome))];
  }
  return { recusadas, lugares };
}

/**
 * Confere os tipos dos .ts e .tsx entre os `arquivos` ({ nome, codigo }, já validados pela montagem). Devolve
 * { tipos }, as linhas dos erros ([] quando compila, e também quando não há nenhum .ts ou .tsx); { erros }, quando
 * uma referência sai do exercício (antes do tsc, com a posição; ou depois, pelo que ele leu); ou { infra }, a mensagem
 * em português quando o tsc falta, quebra ou passa de 10 s. `analise`: o de analisarParaOTsc, quando já veio do
 * processo da montagem; sem ela (a lacuna tsx do verificador, com o código da trilha), o parser roda aqui.
 */
export async function conferirTipos(arquivos, analise) {
  const ts = arquivos.filter((a) => TS.test(a.nome)).map((a) => a.nome);
  if (!ts.length) return { tipos: [] };
  const { recusadas, lugares } = analise ?? await analisarParaOTsc(arquivos);
  if (recusadas.length) return { erros: recusadas };
  return tiposNoTsc(arquivos, lugares);
}

/**
 * A conferência no tsc, sem a primeira camada (as referências de conferirTipos): o tsc roda, e a lista do que ele leu
 * decide. Saiu das pastas permitidas, ou a lista pode ter ficado cortada: { erros }, sem nenhuma linha do tsc.
 * `lugares`: os lugares do JSX de analisarParaOTsc. Exportada para o teste da segunda camada sozinha.
 */
export async function tiposNoTsc(arquivos, lugares = {}) {
  if (!tscDisponivel()) return { infra: TSC_AUSENTE };
  const fontes = new Map(arquivos.map((a) => [a.nome, a.codigo]));
  return withRunDir(async (dir) => {
    await gravarNaPasta(dir, [
      ...fontes, ['tsconfig.json', JSON.stringify({ compilerOptions: OPCOES }, null, 2)], ['globais.d.ts', GLOBAIS],
    ]);
    const tsc = await rodarTsc(dir, { listarArquivos: true });
    if (tsc.fatal) return { infra: tsc.fatal };
    if (tsc.cortada) return { erros: [SAIDA_CORTADA] };
    if (await leuDeFora(tsc.lidos, dir)) return { erros: [LEU_DE_FORA] };
    const jsxPorArquivo = new Map();
    const tipos = [];
    for (const e of tsc.erros) {
      // o tsc mostra o caminho a partir da pasta, que é o nome do arquivo do aluno (components/Item.tsx)
      const fonte = fontes.get(e.arquivo);
      let jsx;
      if (fonte !== undefined && Object.hasOwn(lugares, e.arquivo)) {
        if (!jsxPorArquivo.has(e.arquivo)) jsxPorArquivo.set(e.arquivo, new Map(lugares[e.arquivo]));
        jsx = jsxPorArquivo.get(e.arquivo).get(posicao(fonte, e.linha, e.coluna));
      }
      tipos.push(caminhosRelativos(linhaDoErro(`${e.arquivo}:${e.linha}:${e.coluna}`, e, undefined, explicarErroReact(e, jsx)), dir));
    }
    return { tipos };
  });
}

/**
 * A lacuna tsx do verificador (o checkSyntax): o trecho como main.tsx, com o React e o DOM. null quando compila;
 * senão os erros, um por linha, ou o motivo de não ter conferido.
 */
export async function conferirTsx(codigo) {
  const r = await conferirTipos([{ nome: 'main.tsx', codigo }]);
  if (r.infra !== undefined) return r.infra;
  if (r.erros !== undefined) return r.erros.join('\n');
  return r.tipos.length ? r.tipos.join('\n') : null;
}
