import type { Module } from '../../schema.ts';
import css01 from './css-01.ts';
import { PLANEJADOS_CSS } from './planejados.ts';

// Módulos escritos entram na frente; os "em breve" ficam no fim.
export const MODULOS_CSS: Module[] = [css01, ...PLANEJADOS_CSS];
