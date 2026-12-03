// O que a lista de resultados (Resultados, em partes.tsx) mostra depois do nome de cada teste. Fica fora do .tsx para
// os testes rodarem no Node.
import type { TestResult } from '../../../lib/runner.js';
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
