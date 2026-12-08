// A tela React passa pela montagem do servidor (lib/tela/build.js) antes do iframe: os arquivos do aluno viram um JS
// e um CSS, que entram no documento de sempre (montarDocumento) ao lado do corpo (.html), com o import map do React
// local. Funções puras: a página usa com o buildTela da api.ts, e o verificador, com o construirTela direto.
// Com tipos (só em "Rodar testes", nunca na prévia), a montagem também traz os erros do tsc, que viram o primeiro
// resultado ("Tipos (tsc)", comTipos), como no desafio TS.
import type { ChallengeResult, TestResult } from '../../lib/runner.d.ts';
import type { PedidoBuild, ResultadoBuild } from '../../lib/tela/build.d.ts';
import { IMPORT_MAP } from '../../lib/tela/pacotes.js';
import { TIPOS } from '../../lib/tipos-tsc.js';
import type { ArquivoTela } from './documento.ts';

/** O import map do iframe: o do registro dos pacotes (lib/tela/pacotes.js), o mesmo que o servidor usa. */
export const IMPORT_MAP_TELA: Record<string, string> = IMPORT_MAP;

/** `tipos`: confere os .ts e .tsx com o tsc (só para rodar os testes: a prévia não pede). */
export interface OpcoesMontagem { entrada?: string; tailwind?: boolean; tipos?: boolean }
/**
 * Os arquivos para montarDocumento (e, com `tipos`, os erros do tsc: [] é sem erro), ou o resultado que a execução
 * mostra no lugar dos testes.
 */
export type Montagem = { arquivos: ArquivoTela[]; tipos?: string[] } | { falha: ChallengeResult };

/** A entrada da montagem: a do exercício; senão main.tsx, se existir; senão main.jsx (os nomes do template do Vite). */
export const entradaDe = (arquivos: ArquivoTela[], entrada?: string): string =>
  entrada ?? (arquivos.some((a) => a.nome === 'main.tsx') ? 'main.tsx' : 'main.jsx');

/** O corpo (.html) do aluno, o CSS e o JS da montagem, nessa ordem; sem CSS, sem <style> vazio. */
export function arquivosMontados(htmls: ArquivoTela[], r: ResultadoBuild): ArquivoTela[] {
  return [...htmls, ...(r.css ? [{ nome: 'montagem.css', codigo: r.css }] : []), { nome: 'montagem.js', codigo: r.js }];
}

// Erro de montagem é do código do aluno (import errado, JSX sem fechar): conta como erro. Cada erro já vem com o
// arquivo e a linha ("App.jsx:4:10 — <explicação> (<original>)"); com mais de um, eles vão para "Erros".
function falhaDaMontagem(erros: string[]): ChallengeResult {
  if (erros.length === 1) return { fatal: `o projeto não montou: ${erros[0]}`, logs: [] };
  return { fatal: `o projeto não montou (${erros.length} erros):`, stderr: erros.join('\n'), logs: [] };
}

// A falha da trilha que o servidor descreve (ResultadoBuild.infra: o Tailwind ou o tsc que passou do tempo, o tsc que
// falta ou quebrou): a mensagem já vem em português, e não conta erro.
const falhaDaTrilha = (fatal: string): ChallengeResult => ({ fatal, infra: true, logs: [] });

// O servidor que não respondeu, que falhou ao montar (HTTP 500) ou que não tem a rota: a falha é da trilha, não do
// aluno. O 500 vem de um servidor que está de pé (o ErroHttp da api.ts traz o status): o motivo fica no terminal dele.
function falhaDoServidor(err: unknown): ChallengeResult {
  const motivo = err instanceof Error ? err.message : String(err);
  const status = (err as { status?: unknown } | null)?.status;
  const fatal = typeof status === 'number' && status >= 500
    ? `Não consegui montar o projeto (${motivo}): o servidor local falhou ao montar; veja o terminal onde ele roda.`
    : `Não consegui montar o projeto no servidor local (${motivo}). Ele está rodando? Se a trilha acabou de ser atualizada, pare o npm run dev e rode de novo.`;
  return { fatal, infra: true, logs: [] };
}

/**
 * Monta no servidor todos os arquivos (o Tailwind procura as classes no .html também) e devolve os arquivos do
 * documento, com os erros do tsc quando pediu `tipos`, ou a falha: erro de montagem (do aluno) ou da trilha (`infra`:
 * o servidor fora do ar, o Tailwind ou o tsc que passou do tempo, o tsc que falta). Cancelada pelo `signal`, o erro sobe.
 */
export async function montar(
  arquivos: ArquivoTela[],
  o: OpcoesMontagem,
  build: (p: PedidoBuild, signal?: AbortSignal) => Promise<ResultadoBuild>,
  signal?: AbortSignal,
): Promise<Montagem> {
  const pedido: PedidoBuild = {
    arquivos, entrada: entradaDe(arquivos, o.entrada), ...(o.tailwind ? { tailwind: true } : {}), ...(o.tipos ? { tipos: true } : {}),
  };
  let r: ResultadoBuild;
  try {
    r = await build(pedido, signal);
  } catch (err) {
    if (signal?.aborted) throw err;
    return { falha: falhaDoServidor(err) };
  }
  if (r.infra !== undefined) return { falha: falhaDaTrilha(r.infra) };
  if (r.erros.length) return { falha: falhaDaMontagem(r.erros) };
  const montados = arquivosMontados(arquivos.filter((a) => a.nome.toLowerCase().endsWith('.html')), r);
  return r.tipos ? { arquivos: montados, tipos: r.tipos } : { arquivos: montados };
}

/** A falha como linhas de erro no console da prévia: o fatal e cada linha de "Erros". */
export function linhasDaFalha(f: ChallengeResult): { nivel: 'erro'; texto: string }[] {
  return [f.fatal, ...(f.stderr ? f.stderr.split('\n') : [])].filter((t): t is string => !!t).map((texto) => ({ nivel: 'erro', texto }));
}

/**
 * O resultado dos testes de uma tela com tipos, como o do desafio TS: "Tipos (tsc)" primeiro, com um erro do tsc por
 * linha, e os testes do iframe depois. Quando o iframe não rodou os testes (fatal), os erros do tsc vão no começo do
 * stderr. `tipos` undefined: a tela não confere tipos, e o resultado fica como veio.
 */
export function comTipos(r: ChallengeResult, tipos: string[] | undefined): ChallengeResult {
  if (tipos === undefined) return r;
  if (r.fatal) {
    if (!tipos.length) return r;
    return { ...r, stderr: [`${TIPOS}:`, ...tipos, ...(r.stderr ? ['', r.stderr] : [])].join('\n') };
  }
  const resultado: TestResult = tipos.length ? { name: TIPOS, pass: false, error: tipos.join('\n') } : { name: TIPOS, pass: true };
  return { ...r, results: [resultado, ...(r.results ?? [])] };
}
