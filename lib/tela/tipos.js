// A conferência de tipos da tela React (tipos: true) e da lacuna tsx: os .ts e .tsx do aluno passam pelo tsc do projeto
// numa pasta de execução em .runs/, apagada no fim, com o tsconfig de um projeto Vite com React (DOM, JSX automático,
// resolução de bundler). Como a pasta fica dentro do projeto, o tsc acha os tipos do React (@types/react, com o
// react/jsx-runtime) subindo até o node_modules daqui. Os erros saem como no desafio TS, um por linha:
// "App.tsx:4:15 — <explicação> (TSnnnn: <mensagem do tsc>)". O tsc é o do runner (rodarTsc, com o limite de 10 s), e a
// falha dele (que falta, que quebra, que passa do tempo) é da trilha, e não do aluno: volta em `infra`.
// Opções conferidas em 2026-12-07 com o tsc 7.0.2 e o @types/react 19.3.3 do node_modules.
import { caminhosRelativos, gravarNaPasta, rodarTsc, tscDisponivel, withRunDir } from '../runner.js';
import { TSC_AUSENTE, explicarErroReact, linhaDoErro } from '../runner-ts.js';

export { explicarErroReact };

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

/**
 * Confere os tipos dos .ts e .tsx entre os `arquivos` ({ nome, codigo }, já validados pela montagem). Devolve
 * { tipos }, as linhas dos erros ([] quando compila, e também quando não há nenhum .ts ou .tsx), ou { infra }, a
 * mensagem em português quando o tsc falta, quebra ou passa de 10 s.
 */
export async function conferirTipos(arquivos) {
  if (!arquivos.some((a) => TS.test(a.nome))) return { tipos: [] };
  if (!tscDisponivel()) return { infra: TSC_AUSENTE };
  const fontes = new Map(arquivos.map((a) => [a.nome, a.codigo]));
  return withRunDir(async (dir) => {
    await gravarNaPasta(dir, [
      ...fontes, ['tsconfig.json', JSON.stringify({ compilerOptions: OPCOES }, null, 2)], ['globais.d.ts', GLOBAIS],
    ]);
    const tsc = await rodarTsc(dir);
    if (tsc.fatal) return { infra: tsc.fatal };
    const jsxPorArquivo = new Map();
    const tipos = [];
    for (const e of tsc.erros) {
      // o tsc mostra o caminho a partir da pasta, que é o nome do arquivo do aluno (components/Item.tsx)
      const fonte = fontes.get(e.arquivo);
      let jsx;
      if (fonte !== undefined && /\.[jt]sx$/.test(e.arquivo)) {
        if (!jsxPorArquivo.has(e.arquivo)) jsxPorArquivo.set(e.arquivo, await lugaresDoJsx(e.arquivo, fonte));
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
  return r.tipos.length ? r.tipos.join('\n') : null;
}
