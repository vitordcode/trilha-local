import type { Etapa, LegacyModule, Module, PlannedModule } from './schema.ts';

// Convenção do conteúdo: c`...` é String.raw; ´ vira crase e §{ vira ${ no texto final.
export const c = (s: TemplateStringsArray, ...v: unknown[]): string =>
  String.raw(s, ...v).replace(/´/g, '`').replace(/§\{/g, '${');

export const defineModule = <M extends Module>(m: M): M => m;
export const defineLegacyModule = (m: LegacyModule): LegacyModule => m;
export const definePlanned = (m: PlannedModule): PlannedModule => m;
export const defineEtapa = (e: Etapa): Etapa => e;
