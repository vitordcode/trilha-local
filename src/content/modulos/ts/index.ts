import type { Module } from '../../schema.ts';
import ts01 from './ts-01.ts';
import ts02 from './ts-02.ts';
import ts03 from './ts-03.ts';
import { PLANEJADOS_TS } from './planejados.ts';

// Módulos escritos entram na frente; os "em breve" ficam no fim.
export const MODULOS_TS: Module[] = [ts01, ts02, ts03, ...PLANEJADOS_TS];
