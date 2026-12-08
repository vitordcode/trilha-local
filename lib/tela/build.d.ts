export interface ArquivoBuild { nome: string; codigo: string }

/**
 * `arquivos`: no máximo 30 e 300 KB, com nomes de pastas separadas por `/`, segmentos `[A-Za-z0-9_-]+` e as extensões
 * .html, .css, .js, .jsx, .ts e .tsx; cada nome com até 100 caracteres e 4 pastas, nenhuma chamada node_modules.
 * `entrada`: o .js/.jsx/.ts/.tsx que começa a montagem (o main.jsx do Vite). `tailwind`: o CSS passa pelo Tailwind,
 * num processo à parte com 10 s de limite. `tipos`: depois de montar sem erros, os .ts e .tsx passam pelo tsc
 * (lib/tela/tipos.js), também com 10 s de limite.
 */
export interface PedidoBuild { arquivos: ArquivoBuild[]; entrada: string; tailwind?: boolean; tipos?: boolean }

export interface ResultadoBuild {
  /** Módulo ESM com os imports de 'react', 'react-dom/client'… externos (o import map resolve); '' quando há erros. */
  js: string;
  /** O CSS importado pelo JS, na ordem em que os módulos rodam; com tailwind, já compilado. '' quando há erros. */
  css: string;
  /**
   * "App.jsx:4:10 — <explicação em português> (<mensagem original>)"; [] quando montou. Erros do código do aluno. Com
   * `tipos`, também a referência de tipo que sai do exercício (import type, import() nos tipos, /// <reference>…), ou
   * o aviso de que o tsc leu um arquivo de fora: aí nenhuma linha do tsc vem.
   */
  erros: string[];
  /**
   * Só com `tipos`, e só quando montou: as linhas de "Tipos (tsc)", como no desafio TS ("App.tsx:4:15 — <explicação>
   * (TSnnnn: <mensagem do tsc>)"); [] é sem erro de tipo. Com erro de montagem, o tsc não roda.
   */
  tipos?: string[];
  /**
   * A falha da trilha, e não do código do aluno, em português: a montagem do JS que caiu (o rolldown, com um código
   * aninhado demais) ou que passou de 10 s, o Tailwind que passou de 10 s, o tsc que falta, que quebrou ou que passou
   * de 10 s. Com ela, `js` e `css` vêm vazios e `erros`, []: a página mostra a mensagem como fatal com `infra: true`
   * (montagem.ts), sem contar um erro.
   */
  infra?: string;
}

/**
 * Monta os arquivos do aluno em memória: os imports relativos (com ou sem extensão, ou uma pasta com index, como no
 * Vite) e os pacotes do IMPORT_MAP. Qualquer outro import, um arquivo que não existe, um erro de sintaxe (JS ou CSS)
 * e um @import no CSS que não seja o do Tailwind viram `erros`, com arquivo, linha e coluna. Um pedido fora da forma
 * (problemaNoPedido) também, sem montar nada. O rolldown roda num processo à parte, por montagem: o processo que cai
 * (um código aninhado demais), o tempo esgotado dele ou do Tailwind e a falha do tsc vêm em `infra`.
 */
export function construirTela(p: PedidoBuild): Promise<ResultadoBuild>;

/**
 * A montagem do JS em memória (`mapa`: nome → código), sem validação. Só para o processo da montagem (montar-js.js):
 * o rolldown com o código do aluno nunca roda no processo do servidor.
 */
export function montarJs(mapa: Map<string, string>, entrada: string): Promise<{ codigo: string; css: string[]; erros: string[] }>;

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

/**
 * O primeiro erro de sintaxe de um .js/.jsx/.ts/.tsx pelo parser da montagem ("main.jsx:2:22 — erro de sintaxe: …
 * (<mensagem do parser>)"), ou null quando ele aceita. Não resolve imports nem roda nada (a lacuna jsx no verificador).
 */
export function erroDeSintaxe(nome: string, codigo: string): Promise<string | null>;

/** O primeiro caminho que não está em nenhuma das pastas (nem é uma delas), ou undefined. */
export function foraDasPastas(caminhos: string[], pastas: string[]): string | undefined;

/** O rolldown, o postcss e o Tailwind estão instalados? */
export function buildDisponivel(): boolean;

/** Especificador → caminho do módulo em /sandbox/vendor/ (o import map do iframe põe a origem da trilha na frente). */
export const IMPORT_MAP: Record<string, string>;
