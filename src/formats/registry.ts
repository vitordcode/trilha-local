// A tela de cada formato e o arranjo dela no cartão: `split` põe o enunciado e o apoio à esquerda e a
// View à direita (a partir de 1280px); `stack` deixa tudo numa coluna. Formato novo: uma pasta com
// schema.ts, verify.ts e View.tsx, e uma linha aqui.
import type { ComponentType } from 'react';
import type { Exercise, ExerciseType } from '../content/schema.ts';
import type { FormatViewProps } from '../web/exercise/types.ts';
import { View as Desafio } from './desafio/View.tsx';
import { View as Exemplo } from './exemplo/View.tsx';
import { View as Lacuna } from './lacuna/View.tsx';
import { View as Quiz } from './quiz/View.tsx';
import { View as Saida } from './saida/View.tsx';
import { View as Tela } from './tela/View.tsx';

export type FormatViews = {
  [T in ExerciseType]: {
    View: ComponentType<FormatViewProps<Extract<Exercise, { type: T }>>>;
    layout: 'split' | 'stack';
  };
};

export const FORMAT_VIEWS: FormatViews = {
  exemplo: { View: Exemplo, layout: 'stack' },
  quiz: { View: Quiz, layout: 'stack' },
  lacuna: { View: Lacuna, layout: 'split' },
  saida: { View: Saida, layout: 'split' },
  desafio: { View: Desafio, layout: 'split' },
  tela: { View: Tela, layout: 'stack' },
};
