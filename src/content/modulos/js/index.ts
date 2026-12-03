import type { Module } from '../../schema.ts';
import { PLANEJADOS_JS } from './planejados.ts';

// Módulos escritos entram na frente; os "em breve" ficam no fim.
export const MODULOS_JS: Module[] = [...PLANEJADOS_JS];
