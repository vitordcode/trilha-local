import type { Module } from '../../schema.ts';
import js01 from './js-01.ts';
import js02 from './js-02.ts';
import { PLANEJADOS_JS } from './planejados.ts';

// Módulos escritos entram na frente; os "em breve" ficam no fim.
export const MODULOS_JS: Module[] = [js01, js02, ...PLANEJADOS_JS];
