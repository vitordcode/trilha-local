import type { ContentIndex } from '../content/index.ts';
import { JORNADA } from '../content/jornada.ts';
import type { Progress } from './state.ts';
import { bestStreak } from './streak.ts';
import { doneCount, etapaStats } from './stats.ts';
import type { EngineEvent, Result } from './progress.ts';

export interface Conquista {
  id: string;
  code: string;
  name: string;
  desc: string;
  test(s: Progress, idx: ContentIndex): boolean;
}

const etapaConcluida = (n: number) => (s: Progress, idx: ContentIndex): boolean => {
  const etapa = idx.conteudo.etapas.find((e) => e.num === n);
  if (!etapa) return false;
  // etapa com módulo obrigatório "em breve" nunca fecha
  const faltaEscrever = etapa.modulos.some((id) => { const m = idx.modules.get(id); return !!m && m.planned && !m.opcional; });
  if (faltaEscrever) return false;
  const st = etapaStats(s, idx, etapa);
  return st.total > 0 && st.pct === 1;
};

export const CONQUISTAS: Conquista[] = [
  { id: 'primeiro', code: '01', name: 'Primeiro `node`', desc: 'Concluir o primeiro exercício.', test: (s, idx) => doneCount(s, idx) >= 1 },
  { id: 'dez', code: '10', name: 'Esquentando o V8', desc: 'Concluir 10 exercícios.', test: (s, idx) => doneCount(s, idx) >= 10 },
  { id: 'cinquenta', code: '50', name: 'Meio caminho de produção', desc: 'Concluir 50 exercícios.', test: (s, idx) => doneCount(s, idx) >= 50 },
  { id: 'cem', code: '100', name: 'Centena de commits', desc: 'Concluir 100 exercícios.', test: (s, idx) => doneCount(s, idx) >= 100 },
  { id: 'licao', code: 'L1', name: 'Lição fechada', desc: 'Concluir uma lição inteira.', test: (s) => Object.keys(s.lessonsDone).length >= 1 },
  { id: 'perfeita', code: '★', name: 'Lição perfeita', desc: 'Fechar uma lição acertando tudo de primeira.', test: (s) => Object.values(s.lessonsDone).some((l) => l.perfect) },
  { id: 'seq5', code: '×5', name: 'Sem stack trace', desc: '5 acertos de primeira seguidos.', test: (s) => s.bestFirstTryRun >= 5 },
  { id: 'seq15', code: '×15', name: 'Zero exceções', desc: '15 acertos de primeira seguidos.', test: (s) => s.bestFirstTryRun >= 15 },
  { id: 'streak3', code: '3d', name: 'Hábito iniciado', desc: '3 dias seguidos estudando.', test: (s) => bestStreak(s.xpByDay) >= 3 },
  { id: 'streak7', code: '7d', name: 'Semana completa', desc: '7 dias seguidos estudando.', test: (s) => bestStreak(s.xpByDay) >= 7 },
  { id: 'streak30', code: '30d', name: 'Processo de longa duração', desc: '30 dias seguidos estudando.', test: (s) => bestStreak(s.xpByDay) >= 30 },
  { id: 'meta', code: 'XP', name: 'Meta do dia', desc: 'Bater a meta diária de XP.', test: (s) => Object.values(s.xpByDay).some((v) => v >= s.settings.dailyGoal) },
  { id: 'modulo', code: 'M1', name: 'Módulo concluído', desc: 'Concluir um módulo inteiro, com projeto.', test: (s) => Object.keys(s.modulesDone).length >= 1 },
  { id: 'modulos5', code: 'M5', name: 'Fundamentos sólidos', desc: 'Concluir 5 módulos.', test: (s) => Object.keys(s.modulesDone).length >= 5 },
  { id: 'projeto', code: 'PR', name: 'PR aprovado', desc: 'Ter um projeto aprovado na revisão do Claude.', test: (s) => Object.values(s.projects).some((p) => p.done && p.by === 'claude') },
  { id: 'revisor', code: 'RV', name: 'Débito técnico zerado', desc: 'Resolver 10 itens da revisão.', test: (s) => s.reviewCleared >= 10 },
  { id: 'xp1000', code: '1k', name: 'Mil de XP', desc: 'Juntar 1.000 XP.', test: (s) => s.xp >= 1000 },
  { id: 'xp5000', code: '5k', name: 'Cinco mil de XP', desc: 'Juntar 5.000 XP.', test: (s) => s.xp >= 5000 },
  ...JORNADA.map((e): Conquista => ({
    id: `etapa-${e.num}`, code: `E${e.num}`, name: `Etapa ${e.num} concluída`,
    desc: `Concluir os módulos obrigatórios da Etapa ${e.num}: ${e.titulo}.`,
    test: etapaConcluida(e.num),
  })),
];

// Versão que muta `s` (usada dentro das funções que já trabalham numa cópia).
export function aplicarConquistas(s: Progress, idx: ContentIndex, now: Date, events: EngineEvent[]): void {
  for (const a of CONQUISTAS) {
    if (!s.achievements[a.id] && a.test(s, idx)) {
      s.achievements[a.id] = now.getTime();
      events.push({ kind: 'conquista', name: a.name.replace(/`/g, '') });
    }
  }
}

export function checkAchievements(s: Progress, idx: ContentIndex, now: Date): Result {
  const state = structuredClone(s);
  const events: EngineEvent[] = [];
  aplicarConquistas(state, idx, now, events);
  return { state, events };
}
