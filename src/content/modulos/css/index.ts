import type { Module } from '../../schema.ts';
import css01 from './css-01.ts';
import css02 from './css-02.ts';
import css03 from './css-03.ts';
import { PLANEJADOS_CSS } from './planejados.ts';

// Módulos escritos entram na frente; os "em breve" ficam no fim.
export const MODULOS_CSS: Module[] = [css01, css02, css03, ...PLANEJADOS_CSS];
