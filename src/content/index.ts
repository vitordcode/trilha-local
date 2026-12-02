import type { Conteudo, Etapa, Exercise, Lesson, Module, TecSlug, Tecnologia, WrittenModule } from './schema.ts';
import { TECNOLOGIAS } from './tecnologias.ts';
import { JORNADA } from './jornada.ts';
import { MODULOS_NODE } from './modulos/node/index.ts';
import { PLANEJADOS_JS } from './modulos/js/planejados.ts';
import { PLANEJADOS_TS } from './modulos/ts/planejados.ts';
import { PLANEJADOS_CSS } from './modulos/css/planejados.ts';
import { PLANEJADOS_REACT } from './modulos/react/planejados.ts';
import { PLANEJADOS_TAILWIND } from './modulos/tailwind/planejados.ts';
import { PLANEJADOS_TESTES } from './modulos/testes/planejados.ts';
import { PLANEJADOS_NEXT } from './modulos/next/planejados.ts';

export interface ContentIndex {
  conteudo: Conteudo;
  modules: Map<string, Module>;
  lessons: Map<string, { lesson: Lesson; module: WrittenModule }>;
  exercises: Map<string, { ex: Exercise; lesson: Lesson; module: WrittenModule }>;
  etapaOf: Map<string, Etapa>;
  tec: Map<TecSlug, Tecnologia>;
}

export const CONTEUDO: Conteudo = {
  tecnologias: TECNOLOGIAS,
  etapas: JORNADA,
  modulos: [
    ...MODULOS_NODE,
    ...PLANEJADOS_JS, ...PLANEJADOS_TS, ...PLANEJADOS_CSS, ...PLANEJADOS_REACT,
    ...PLANEJADOS_TAILWIND, ...PLANEJADOS_TESTES, ...PLANEJADOS_NEXT,
  ],
};

export function buildIndex(c: Conteudo): ContentIndex {
  const modules = new Map<string, Module>();
  const lessons = new Map<string, { lesson: Lesson; module: WrittenModule }>();
  const exercises = new Map<string, { ex: Exercise; lesson: Lesson; module: WrittenModule }>();
  const etapaOf = new Map<string, Etapa>();
  for (const m of c.modulos) {
    modules.set(m.id, m);
    if (m.planned) continue;
    for (const lesson of m.lessons) {
      lessons.set(lesson.id, { lesson, module: m });
      for (const ex of lesson.exercises) exercises.set(ex.id, { ex, lesson, module: m });
    }
  }
  for (const e of c.etapas) for (const id of e.modulos) etapaOf.set(id, e);
  return { conteudo: c, modules, lessons, exercises, etapaOf, tec: new Map(c.tecnologias.map((t) => [t.slug, t])) };
}

export const IDX = buildIndex(CONTEUDO);
