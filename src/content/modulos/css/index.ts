import type { Module } from '../../schema.ts';
import { PLANEJADOS_CSS } from './planejados.ts';

// Módulos escritos entram na frente; os "em breve" ficam no fim.
export const MODULOS_CSS: Module[] = [...PLANEJADOS_CSS];
