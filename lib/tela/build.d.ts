export interface ArquivoBuild { nome: string; codigo: string }

/**
 * `arquivos`: no máximo 30 e 300 KB, com nomes de pastas separadas por `/`, segmentos `[A-Za-z0-9_-]+` e as extensões
 * .html, .css, .js, .jsx, .ts e .tsx; cada nome com até 100 caracteres e 4 pastas, nenhuma chamada node_modules.
 * `entrada`: o .js/.jsx/.ts/.tsx que começa a montagem (o main.jsx do Vite). `tailwind`: o CSS passa pelo Tailwind,
 * num processo à parte com 10 s de limite. `tipos`: aceito, mas ainda não confere nada (a Tarefa 3 liga o tsc).
 */
export interface PedidoBuild { arquivos: ArquivoBuild[]; entrada: string; tailwind?: boolean; tipos?: boolean }

export interface ResultadoBuild {
  /** Módulo ESM com os imports de 'react', 'react-dom/client'… externos (o import map resolve); '' quando há erros. */
  js: string;
  /** O CSS importado pelo JS, na ordem em que os módulos rodam; com tailwind, já compilado. '' quando há erros. */
  css: string;
  /** "App.jsx:4:10 — <explicação em português> (<mensagem original>)"; [] quando montou. */
  erros: string[];
  /** Só com `tipos`: as linhas de "Tipos (tsc)", como no desafio TS; [] é sem erro (Tarefa 3). */
  tipos?: string[];
}

/**
 * Monta os arquivos do aluno em memória: os imports relativos (com ou sem extensão, ou uma pasta com index, como no
 * Vite) e os pacotes do IMPORT_MAP. Qualquer outro import, um arquivo que não existe, um erro de sintaxe (JS ou CSS)
 * e um @import no CSS que não seja o do Tailwind viram `erros`, com arquivo, linha e coluna. Um pedido fora da forma
 * (problemaNoPedido) também, sem montar nada.
 */
export function construirTela(p: PedidoBuild): Promise<ResultadoBuild>;

/**
 * O primeiro problema na forma do pedido (tipos, nomes, quantidade, tamanho, entrada), em português; undefined se está
 * certo. Nomes: até 100 caracteres e 4 pastas, e nenhuma pasta node_modules (em qualquer mistura de maiúsculas).
 */
export function problemaNoPedido(p: unknown): string | undefined;

/**
 * Os erros de uma falha do build do rolldown, em português ("App.jsx:5:7 — … (…)"); um erro sem a lista `errors` é
 * lançado de novo. Nunca é vazia: uma falha sem erros listados vira "a montagem falhou (…)".
 */
export function errosDoRolldown(err: unknown): string[];

/** O primeiro caminho que não está em nenhuma das pastas (nem é uma delas), ou undefined. */
export function foraDasPastas(caminhos: string[], pastas: string[]): string | undefined;

/** O rolldown, o postcss e o Tailwind estão instalados? */
export function buildDisponivel(): boolean;

/** Especificador → caminho do módulo em /sandbox/vendor/ (o import map do iframe põe a origem da trilha na frente). */
export const IMPORT_MAP: Record<string, string>;
