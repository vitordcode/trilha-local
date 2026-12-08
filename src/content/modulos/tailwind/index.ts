import type { Module } from '../../schema.ts';
import tailwind01 from './tailwind-01.ts';
import { PLANEJADOS_TAILWIND } from './planejados.ts';

// Módulos escritos entram na frente; os "em breve" ficam no fim.
export const MODULOS_TAILWIND: Module[] = [tailwind01, ...PLANEJADOS_TAILWIND];
