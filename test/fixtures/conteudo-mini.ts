import { buildIndex } from '../../src/content/index.ts';
import { TECNOLOGIAS } from '../../src/content/tecnologias.ts';
import type { Conteudo, Etapa, Exercise, Lesson, PlannedModule, WrittenModule } from '../../src/content/schema.ts';

// Ids fora da regra de prefixo de propósito: é só um fixture para o engine.
const apoio = (): { nivel: 1; refs: [] } => ({ nivel: 1, refs: [] });
const quiz = (id: string): Exercise => ({ id, type: 'quiz', q: 'q', options: ['a', 'b'], answer: 0, ...apoio() });
const lacuna = (id: string): Exercise => ({ id, type: 'lacuna', code: '___', answers: [['x']], ...apoio() });
const desafio = (id: string): Exercise => ({ id, type: 'desafio', prompt: 'p', starter: '', tests: '', solution: '', ...apoio() });
const licao = (id: string, exercises: Exercise[], opcional?: boolean): Lesson => ({
  id, title: id, minutes: 5, theory: '', exercises, refs: [], ...(opcional ? { opcional } : {}),
});
const escrito = (id: string, num: number, lessons: Lesson[], project?: WrittenModule['project']): WrittenModule => ({
  id, num, tecnologia: 'node', title: id, summary: '', goals: [], lessons, ...(project ? { project } : {}),
});
const planejado = (id: string, num: number): PlannedModule => ({
  id, num, tecnologia: 'node', title: id, summary: '', topics: [], planned: true,
});
const etapa = (num: number, modulos: string[]): Etapa => ({ num, titulo: `Etapa ${num}`, foco: '', objetivos: [], modulos });

export const CONTEUDO_MINI: Conteudo = {
  tecnologias: TECNOLOGIAS,
  etapas: [etapa(1, ['a', 'p1']), etapa(2, ['p2']), etapa(3, ['b'])],
  modulos: [
    escrito('a', 1, [
      licao('a-l1', [quiz('a-l1-e1'), desafio('a-l1-e2')]),
      licao('a-l2', [quiz('a-l2-e1')], true),
    ], { id: 'a-p', title: 'Projeto A', brief: '', requirements: ['r1', 'r2'] }),
    planejado('p1', 2),
    planejado('p2', 3),
    escrito('b', 4, [licao('b-l1', [quiz('b-l1-e1'), lacuna('b-l1-e2')])]),
  ],
};

export const IDX_MINI = buildIndex(CONTEUDO_MINI);
