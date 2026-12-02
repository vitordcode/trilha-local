import type { ContentIndex } from '../content/index.ts';
import type { Etapa, Lesson, Module, TecSlug, WrittenModule } from '../content/schema.ts';
import type { Progress } from './state.ts';

export const UNLOCK_PCT = 0.6;

export interface Stats { total: number; done: number; pct: number }
export interface ModuleStats extends Stats { projectDone: boolean }
export interface EtapaStats extends Stats { emBreve: boolean }
export type NextStep =
  | { kind: 'licao'; lesson: Lesson; module: WrittenModule }
  | { kind: 'projeto'; module: WrittenModule };

const razao = (done: number, total: number): number => (total ? done / total : 0);
const obrigatorio = (m: Module | undefined): m is WrittenModule => !!m && !m.planned && !m.opcional;
const projetoFeito = (s: Progress, m: WrittenModule): boolean => !!(m.project && s.projects[m.project.id]?.done);

export function lessonStats(s: Progress, lesson: Lesson): Stats {
  const total = lesson.exercises.length;
  const done = lesson.exercises.filter((e) => s.done[e.id]).length;
  return { total, done, pct: razao(done, total) };
}

export function moduleStats(s: Progress, m: Module): ModuleStats {
  if (m.planned) return { total: 0, done: 0, pct: 0, projectDone: false };
  let total = 0, done = 0;
  for (const l of m.lessons) {
    if (l.opcional) continue;
    for (const ex of l.exercises) { total++; if (s.done[ex.id]) done++; }
  }
  const projectDone = projetoFeito(s, m);
  if (m.project) { total++; if (projectDone) done++; }
  return { total, done, pct: razao(done, total), projectDone };
}

function somar(s: Progress, modulos: Iterable<Module | undefined>): EtapaStats {
  let total = 0, done = 0;
  for (const m of modulos) {
    if (!obrigatorio(m)) continue;
    const st = moduleStats(s, m);
    total += st.total; done += st.done;
  }
  return { total, done, pct: razao(done, total), emBreve: total === 0 };
}

export function etapaStats(s: Progress, idx: ContentIndex, etapa: Etapa): EtapaStats {
  return somar(s, etapa.modulos.map((id) => idx.modules.get(id)));
}

export function tecStats(s: Progress, idx: ContentIndex, slug: TecSlug): EtapaStats {
  return somar(s, [...idx.modules.values()].filter((m) => m.tecnologia === slug));
}

// Alguma coisa da etapa já foi feita: ids que não existem no conteúdo não contam.
function comecada(s: Progress, idx: ContentIndex, etapa: Etapa): boolean {
  for (const id of etapa.modulos) {
    const m = idx.modules.get(id);
    if (!m || m.planned) continue;
    if (projetoFeito(s, m)) return true;
    if (m.lessons.some((l) => l.exercises.some((e) => s.done[e.id]))) return true;
  }
  return false;
}

export function isEtapaUnlocked(s: Progress, idx: ContentIndex, num: number): boolean {
  if (s.settings.freeMode || num <= 1) return true;
  const etapa = idx.conteudo.etapas.find((e) => e.num === num);
  if (!etapa) return false;
  if (comecada(s, idx, etapa)) return true;
  const prev = idx.conteudo.etapas.find((e) => e.num === num - 1);
  if (!prev) return true;
  if (!isEtapaUnlocked(s, idx, prev.num)) return false;
  const st = etapaStats(s, idx, prev);
  return st.emBreve || st.pct >= UNLOCK_PCT;
}

export function isModuleOpen(s: Progress, idx: ContentIndex, moduleId: string): boolean {
  const m = idx.modules.get(moduleId);
  if (!m || m.planned) return false;
  const etapa = idx.etapaOf.get(moduleId);
  return etapa ? isEtapaUnlocked(s, idx, etapa.num) : true;
}

export function nextStep(s: Progress, idx: ContentIndex): NextStep | null {
  const etapas = [...idx.conteudo.etapas].sort((a, b) => a.num - b.num);
  for (const etapa of etapas) {
    if (!isEtapaUnlocked(s, idx, etapa.num)) continue;
    for (const id of etapa.modulos) {
      const m = idx.modules.get(id);
      if (!obrigatorio(m)) continue;
      for (const lesson of m.lessons) {
        if (lesson.opcional) continue;
        const ls = lessonStats(s, lesson);
        if (ls.total > 0 && ls.pct < 1) return { kind: 'licao', lesson, module: m };
      }
      if (m.project && !projetoFeito(s, m)) return { kind: 'projeto', module: m };
    }
  }
  return null;
}

export const doneCount = (s: Progress, idx: ContentIndex): number => Object.keys(s.done).filter((id) => idx.exercises.has(id)).length;

export const reviewQueue = (s: Progress, idx: ContentIndex): string[] => s.review.filter((id) => idx.exercises.has(id));
