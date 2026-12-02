import type { Etapa, LegacyModule, Module, PlannedModule, TecSlug } from './schema.ts';

// Convenção do conteúdo: ´ vira crase e §{ vira ${ no texto final.
export const crase = (s: string): string => s.replace(/´/g, '`').replace(/§\{/g, '${');

// c`...` é String.raw com a convenção acima.
export const c = (s: TemplateStringsArray, ...v: unknown[]): string => crase(String.raw(s, ...v));

/** Aplica `crase` em todo texto de `x`, em qualquer profundidade (troca no lugar e devolve `x`). */
export function craseEmTudo<T>(x: T): T {
  if (Array.isArray(x)) {
    x.forEach((v, i) => { x[i] = typeof v === 'string' ? crase(v) : craseEmTudo(v); });
  } else if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>;
    for (const [k, v] of Object.entries(o)) o[k] = typeof v === 'string' ? crase(v) : craseEmTudo(v);
  }
  return x;
}

export const defineModule = <M extends Module>(m: M): M => m;
export const defineLegacyModule = (m: LegacyModule): LegacyModule => m;
export const definePlanned = (m: PlannedModule): PlannedModule => m;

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
