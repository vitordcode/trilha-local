import type { Etapa, LegacyModule, Module, PlannedModule, TecSlug } from './schema.ts';

// Convenção do conteúdo: c`...` é String.raw; ´ vira crase e §{ vira ${ no texto final.
export const c = (s: TemplateStringsArray, ...v: unknown[]): string =>
  String.raw(s, ...v).replace(/´/g, '`').replace(/§\{/g, '${');

export const defineModule = <M extends Module>(m: M): M => m;
export const defineLegacyModule = (m: LegacyModule): LegacyModule => m;
export const definePlanned = (m: PlannedModule): PlannedModule => m;
const crase = (s: string): string => s.replace(/´/g, '`').replace(/§\{/g, '${');

// Monta os módulos "em breve" de uma tecnologia: converte ´ e §{ em summary, topics e project.brief.
export const planejados = (
  tecnologia: TecSlug,
  lista: Omit<PlannedModule, 'tecnologia' | 'planned'>[],
  opcionais: string[] = [],
): PlannedModule[] =>
  lista.map((m) => definePlanned({
    ...m,
    summary: crase(m.summary),
    topics: m.topics.map(crase),
    ...(m.project ? { project: { title: m.project.title, brief: crase(m.project.brief) } } : {}),
    tecnologia,
    planned: true,
    ...(opcionais.includes(m.id) ? { opcional: true } : {}),
  }));

export const defineEtapa = (e: Etapa): Etapa => e;
