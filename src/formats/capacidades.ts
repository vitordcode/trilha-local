import type { Exercise } from '../content/schema.ts';
import { FORMAT_DEFS } from './defs.ts';
import { montada } from './tela/schema.ts';
import type { Capability } from './types.ts';

/** O que o servidor local precisa saber fazer para este exercício funcionar. */
export function capacidadesDe(ex: Exercise): Capability[] {
  if (ex.type === 'exemplo') {
    // a prévia de um exemplo de página roda na tela (e o React passa antes pela montagem); o resto é exemplo de Node
    if (ex.tela) return montada(ex) ? ['tela', 'build'] : ['tela'];
    if (ex.noExec) return [];
  }
  // a tela React (ou com Tailwind) passa pela montagem do servidor: um servidor de antes da Etapa 4 não a tem. Com
  // tipos, os testes passam também pelo tsc: sem ele (o executável nativo que o npm install não trouxe), o cartão
  // mostra o aviso logo de cara, como no desafio TS, em vez de um fatal só ao rodar os testes
  if (ex.type === 'tela' && montada(ex)) return ex.tipos ? ['tela', 'build', 'tsc'] : ['tela', 'build'];
  const base = FORMAT_DEFS[ex.type].requires ?? [];
  // TS que roda no Node (desafio, exemplo, saída) pede também o tsc. O typescript é dependência do projeto: um
  // servidor com tsc é um servidor atual, e um de antes da Etapa 3 rodaria o TS como .mjs, com um SyntaxError e
  // nenhuma pista de reiniciar. O desafio ainda usa o tsc para conferir os tipos.
  return ex.lang === 'ts' && base.includes('node') ? [...base, 'tsc'] : base;
}

/**
 * As capacidades que o /api/health anuncia. Sem a lista, é o server.js de antes da etapa, que já rodava Node:
 * os exercícios de Node seguem funcionando até a pessoa reiniciar, e só a tela pede o reinício.
 */
export function capacidadesDoServidor(h: { node: string; capacidades?: Capability[] }): Capability[] {
  return h.capacidades ?? ['node'];
}

/**
 * O que o exercício precisa e o servidor que está rodando não oferece. Com algo faltando, o cartão não monta o
 * executor (prévia, testes): só o aviso. `null` é o servidor que ainda não respondeu, e aí nada bloqueia.
 */
export function faltamPara(ex: Exercise, capacidades: readonly Capability[] | null): Capability[] {
  return capacidades ? capacidadesDe(ex).filter((c) => !capacidades.includes(c)) : [];
}

const NOME_CAPACIDADE: Record<Capability, string> = {
  node: 'o Node', tela: 'a prévia de páginas', build: 'a montagem de React e Tailwind', tsc: 'o TypeScript', vitest: 'o Vitest',
  oficina: 'as oficinas',
};

/** O aviso do cartão quando falta capacidade, com o que fazer. */
export function avisoFalta(faltam: readonly Capability[]): string {
  const nomes = faltam.map((c) => NOME_CAPACIDADE[c]).join(', ');
  return `Este exercício usa ${nomes}, que o servidor local em execução não oferece: ele provavelmente foi iniciado antes de a trilha ser atualizada. Pare o \`npm run dev\` (Ctrl+C) e rode de novo. Se o aviso continuar, rode \`npm install\` para instalar o que falta e reinicie mais uma vez.`;
}
