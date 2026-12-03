import type { Exercise } from '../content/schema.ts';
import { FORMAT_DEFS } from './defs.ts';
import type { Capability } from './types.ts';

/** O que o servidor local precisa saber fazer para este exercício funcionar. */
export function capacidadesDe(ex: Exercise): Capability[] {
  if (ex.type === 'exemplo') {
    // a prévia de um exemplo de página roda na tela; o resto é exemplo de Node
    if (ex.tela) return ['tela'];
    if (ex.noExec) return [];
  }
  // o desafio TS confere os tipos no tsc antes de rodar no Node (exemplo e saída TS, na página, só rodam no Node)
  if (ex.type === 'desafio' && ex.lang === 'ts') return ['node', 'tsc'];
  return FORMAT_DEFS[ex.type].requires ?? [];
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
  node: 'o Node', tela: 'a prévia de páginas', tsc: 'o TypeScript', vitest: 'o Vitest', oficina: 'as oficinas',
};

/** O aviso do cartão quando falta capacidade, com o que fazer. */
export function avisoFalta(faltam: readonly Capability[]): string {
  const nomes = faltam.map((c) => NOME_CAPACIDADE[c]).join(', ');
  return `Este exercício usa ${nomes}, que o servidor local em execução não oferece: ele provavelmente foi iniciado antes de a trilha ser atualizada. Pare o \`npm run dev\` (Ctrl+C) e rode de novo. Se o aviso continuar, rode \`npm install\` para instalar o que falta e reinicie mais uma vez.`;
}
