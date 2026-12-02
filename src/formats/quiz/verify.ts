import type { VerifyCtx } from '../types.ts';
import type { QuizEx } from './schema.ts';

export async function verify(ex: QuizEx, _ctx: VerifyCtx): Promise<string[]> {
  return ex.answer >= 0 && ex.answer < ex.options.length ? [] : ['resposta fora das opções'];
}
