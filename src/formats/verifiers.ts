import type { Exercise, ExerciseType } from '../content/schema.ts';
import type { VerifyCtx } from './types.ts';
import { verify as exemplo } from './exemplo/verify.ts';
import { verify as quiz } from './quiz/verify.ts';
import { verify as lacuna } from './lacuna/verify.ts';
import { verify as saida } from './saida/verify.ts';
import { verify as desafio } from './desafio/verify.ts';
import { verify as tela } from './tela/verify.ts';

export const VERIFIERS: { [T in ExerciseType]: (ex: Extract<Exercise, { type: T }>, ctx: VerifyCtx) => Promise<string[]> } = {
  exemplo, quiz, lacuna, saida, desafio, tela,
};
