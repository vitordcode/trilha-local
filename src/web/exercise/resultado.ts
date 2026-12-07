// O que a lista de resultados (Resultados, em partes.tsx) mostra: a linha do fatal e o que vem depois do nome de cada
// teste. Fica fora do .tsx para os testes rodarem no Node.
import type { ChallengeResult, TestResult } from '../../../lib/runner.js';
import { TIPOS } from '../../../lib/tipos-tsc.js';

/**
 * Só o "Tipos (tsc)" que falhou põe os erros embaixo do nome, um erro do tsc por linha. Qualquer outro teste fica como
 * sempre foi: ` — erro` ao lado do nome, inteiro, mesmo com quebras de linha dentro (o `eq` de duas strings com `\n`
 * é um erro só).
 */
export function erroDoResultado(t: TestResult): { aoLado: string } | { embaixo: string[] } {
  if (!t.pass && t.name === TIPOS && t.error) return { embaixo: t.error.split('\n') };
  return { aoLado: t.pass ? '' : ` — ${t.error ?? ''}` };
}

/**
 * A linha do fatal no topo dos resultados. "Seu código não rodou:" só quando a culpa é do código; o fatal da trilha
 * (`infra`: o servidor que não respondeu, a montagem que caiu, o tsc que falta ou passou do tempo, o Tailwind que
 * passou do tempo) já diz o que houve e o que fazer, e vem sem o prefixo.
 */
export function textoDoFatal(r: ChallengeResult): string | undefined {
  if (!r.fatal) return undefined;
  return r.infra ? r.fatal : `Seu código não rodou: ${r.fatal}`;
}
