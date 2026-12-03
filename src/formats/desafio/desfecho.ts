// O que uma execução dos testes do desafio vale para o progresso: a View chama onSolve, onMiss ou nada. Fica fora do
// .tsx para os testes rodarem no Node.
import type { ChallengeResult } from '../../../lib/runner.d.ts';

export type Desfecho = 'resolveu' | 'errou' | 'nada';

/**
 * Todos os testes passando resolve. Um teste que falha ou um fatal do código do aluno conta um erro (os erros levam ao
 * "Ver resposta" e à fila de revisão). Não contam: o código inicial rodado sem mudança (`intocado`) e a falha que é da
 * trilha, e não do aluno (`infra`: o tsc que falta, que quebrou ou que passou do tempo, e o servidor fora do ar).
 */
export function desfecho(r: ChallengeResult, intocado: boolean): Desfecho {
  const resultados = r.results ?? [];
  if (!r.fatal && resultados.length > 0 && resultados.every((t) => t.pass)) return 'resolveu';
  if (intocado || r.infra) return 'nada';
  return 'errou';
}
