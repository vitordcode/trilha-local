import type { Module } from '../../schema.ts';
import js01 from './js-01.ts';
import js02 from './js-02.ts';
import js03 from './js-03.ts';
import js04 from './js-04.ts';
import { PLANEJADOS_JS } from './planejados.ts';

// Módulos escritos entram na frente; os "em breve" ficam no fim.
export const MODULOS_JS: Module[] = [js01, js02, js03, js04, ...PLANEJADOS_JS];
