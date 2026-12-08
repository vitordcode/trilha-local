import type { Module } from '../../schema.ts';
import react01 from './react-01.ts';
import react02 from './react-02.ts';
import { PLANEJADOS_REACT } from './planejados.ts';

// Módulos escritos entram na frente; os "em breve" ficam no fim.
export const MODULOS_REACT: Module[] = [react01, react02, ...PLANEJADOS_REACT];
