import type { ExBase, FormatDef } from '../types.ts';

export interface QuizEx extends ExBase {
  type: 'quiz';
  q: string;
  options: string[];
  answer: number;
  code?: string;
}

export const def: FormatDef<'quiz'> = {
  type: 'quiz',
  label: 'quiz',
  plural: 'quizzes',
  xp: { base: 5, firstTry: 5 },
};
