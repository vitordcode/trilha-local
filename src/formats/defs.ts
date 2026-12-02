import type { ExerciseType } from '../content/schema.ts';
import type { FormatDef } from './types.ts';
import { def as exemplo } from './exemplo/schema.ts';
import { def as quiz } from './quiz/schema.ts';
import { def as lacuna } from './lacuna/schema.ts';
import { def as saida } from './saida/schema.ts';
import { def as desafio } from './desafio/schema.ts';
import { def as tela } from './tela/schema.ts';

export const FORMAT_DEFS: Record<ExerciseType, FormatDef<ExerciseType>> = { exemplo, quiz, lacuna, saida, desafio, tela };
