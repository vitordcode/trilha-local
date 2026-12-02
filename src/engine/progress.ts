import type { ContentIndex } from '../content/index.ts';
import type { WrittenModule } from '../content/schema.ts';
import { FORMAT_DEFS } from '../formats/defs.ts';
import { CONQUISTAS } from './achievements.ts';
import { aplicarConquistas as aplicar } from './internal/conquistas.ts';
import { levelInfo } from './levels.ts';
import { defaultState } from './state.ts';
import type { PlaygroundDraft, Progress, ProjectState, ReviewFeedback } from './state.ts';
import { dayKey } from './streak.ts';
import { lessonStats, moduleStats } from './stats.ts';

export const XP = { lessonBonus: 20, perfectBonus: 10, moduleBonus: 100, projectClaude: 150, projectSelf: 100, review: 3 } as const;

export type Outcome = { firstTry: boolean; revealed: boolean; missed?: boolean };
export type Mode = 'normal' | 'review' | 'practice';
export type EngineEvent =
  | { kind: 'xp'; amount: number; label: string }
  | { kind: 'meta' }
  | { kind: 'levelUp'; n: number; title: string; next: number | null }
  | { kind: 'conquista'; name: string }
  | { kind: 'info'; text: string };
export type Result = { state: Progress; events: EngineEvent[] };

// As funções abaixo mutam `s`, que é sempre uma cópia criada pela função exportada.
function award(s: Progress, now: Date, events: EngineEvent[], amount: number, label: string): void {
  if (amount <= 0) return;
  const antes = levelInfo(s.xp).n;
  s.xp += amount;
  const k = dayKey(now);
  const prevDay = s.xpByDay[k] || 0;
  s.xpByDay[k] = prevDay + amount;
  events.push({ kind: 'xp', amount, label });
  const meta = s.settings.dailyGoal;
  if (prevDay < meta && s.xpByDay[k] >= meta) events.push({ kind: 'meta' });
  const depois = levelInfo(s.xp);
  if (depois.n > antes) events.push({ kind: 'levelUp', n: depois.n, title: depois.title, next: depois.next });
}

function checkModule(s: Progress, idx: ContentIndex, now: Date, events: EngineEvent[], m: WrittenModule): void {
  if (s.modulesDone[m.id]) return;
  if (moduleStats(s, m).pct === 1) {
    s.modulesDone[m.id] = now.getTime();
    award(s, now, events, XP.moduleBonus, `módulo ${m.num} concluído`);
  }
}

function completeExercise(s: Progress, idx: ContentIndex, now: Date, events: EngineEvent[], id: string, o: Outcome): void {
  if (s.done[id]) return;
  const hit = idx.exercises.get(id);
  if (!hit) return;
  const { ex, lesson, module } = hit;
  const { firstTry, revealed } = o;
  const missed = o.missed ?? !firstTry;
  s.done[id] = { at: now.getTime(), firstTry: firstTry && !revealed, revealed };
  // vai para a revisão o que foi errado ou revelado; pedir dica e acertar não conta como erro
  if ((revealed || missed) && !s.review.includes(id)) s.review.push(id);
  if (firstTry && !revealed) { s.firstTryRun++; s.bestFirstTryRun = Math.max(s.bestFirstTryRun, s.firstTryRun); }
  else s.firstTryRun = 0;
  const xp = FORMAT_DEFS[ex.type].xp;
  const gain = revealed ? 0 : xp.base + (firstTry ? xp.firstTry : 0);
  if (gain) award(s, now, events, gain, firstTry ? 'de primeira' : '');
  else events.push({ kind: 'info', text: 'Resposta revelada. O exercício foi para a revisão.' });
  if (lessonStats(s, lesson).pct === 1 && !s.lessonsDone[lesson.id]) {
    const perfect = lesson.exercises.every((e) => s.done[e.id]?.firstTry);
    s.lessonsDone[lesson.id] = { at: now.getTime(), perfect };
    award(s, now, events, XP.lessonBonus + (perfect ? XP.perfectBonus : 0), perfect ? 'lição perfeita' : 'lição concluída');
  }
  checkModule(s, idx, now, events, module);
}

export function solve(s0: Progress, idx: ContentIndex, id: string, mode: Mode, o: Outcome, now: Date): Result {
  const s = structuredClone(s0);
  const events: EngineEvent[] = [];
  if (mode === 'review') {
    s.review = s.review.filter((x) => x !== id);
    if (!o.revealed) { s.reviewCleared++; award(s, now, events, XP.review, 'revisão'); }
    aplicar(CONQUISTAS, s, idx, now, events);
    return { state: s, events };
  }
  if (mode === 'practice' || s.done[id]) {
    events.push({ kind: 'info', text: o.revealed ? 'Resposta revelada' : 'Certo. Prática sem XP.' });
    return { state: s, events };
  }
  completeExercise(s, idx, now, events, id, o);
  aplicar(CONQUISTAS, s, idx, now, events);
  return { state: s, events };
}

export function revealInReview(s0: Progress, id: string): Progress {
  const s = structuredClone(s0);
  s.review = s.review.filter((x) => x !== id);
  s.review.push(id); // volta para o fim da fila
  return s;
}

export function recordAttempt(s0: Progress, id: string): Progress {
  const s = structuredClone(s0);
  s.attempts[id] = (s.attempts[id] || 0) + 1;
  return s;
}

function projeto(s: Progress, projectId: string): ProjectState {
  return (s.projects[projectId] ??= {});
}

export function setProjectCheck(s0: Progress, projectId: string, i: number, checked: boolean): Progress {
  const s = structuredClone(s0);
  const ps = projeto(s, projectId);
  (ps.checks ??= {})[i] = checked;
  return s;
}

export function setProjectCode(s0: Progress, projectId: string, code: string): Progress {
  const s = structuredClone(s0);
  projeto(s, projectId).code = code;
  return s;
}

const moduloComProjeto = (idx: ContentIndex, moduleId: string): WrittenModule | null => {
  const m = idx.modules.get(moduleId);
  return m && !m.planned && m.project ? m : null;
};

export function registerProjectReview(s0: Progress, idx: ContentIndex, moduleId: string, code: string, f: ReviewFeedback, now: Date): Result {
  const s = structuredClone(s0);
  const events: EngineEvent[] = [];
  const m = moduloComProjeto(idx, moduleId);
  if (!m?.project) return { state: s, events };
  const ps = projeto(s, m.project.id);
  ps.code = code;
  ps.feedback = f;
  ps.reviews = (ps.reviews || 0) + 1;
  if (f && f.aprovado && !ps.done) {
    ps.done = true; ps.by = 'claude'; ps.at = now.getTime();
    award(s, now, events, XP.projectClaude, 'projeto aprovado');
    checkModule(s, idx, now, events, m);
    aplicar(CONQUISTAS, s, idx, now, events);
  }
  return { state: s, events };
}

export function selfCompleteProject(s0: Progress, idx: ContentIndex, moduleId: string, code: string, now: Date): Result {
  const s = structuredClone(s0);
  const events: EngineEvent[] = [];
  const m = moduloComProjeto(idx, moduleId);
  if (!m?.project) return { state: s, events };
  const ps = projeto(s, m.project.id);
  if (ps.done) return { state: s, events };
  ps.done = true; ps.by = 'self'; ps.at = now.getTime();
  ps.code = code;
  award(s, now, events, XP.projectSelf, 'projeto entregue');
  checkModule(s, idx, now, events, m);
  aplicar(CONQUISTAS, s, idx, now, events);
  return { state: s, events };
}

export function setDraft(s0: Progress, key: string, value: string | PlaygroundDraft): Progress {
  const s = structuredClone(s0);
  s.drafts[key] = value;
  return s;
}

export function setSettings(s0: Progress, patch: Partial<Progress['settings']>): Progress {
  const s = structuredClone(s0);
  s.settings = { ...s.settings, ...patch };
  return s;
}

export function resetProgress(s0: Progress): Progress {
  return { ...defaultState(), settings: structuredClone(s0.settings) };
}
