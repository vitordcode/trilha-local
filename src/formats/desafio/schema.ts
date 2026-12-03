import type { ExBase, FormatDef } from '../types.ts';

export interface DesafioEx extends ExBase {
  type: 'desafio';
  prompt: string;
  starter: string;
  tests: string;
  solution: string;
  /**
   * Arquivos de apoio, só de leitura: gravados ao lado do código do aluno (seu-codigo.js), que importa com
   * `import { x } from './tarefas.js'`. Os testes também importam. Nome relativo, sem `..`. No desafio TS
   * (`lang: 'ts'`), o aluno escreve seu-codigo.ts e importa `./tarefas.ts`.
   */
  files?: Record<string, string>;
}

export const def: FormatDef<'desafio'> = {
  type: 'desafio',
  label: 'desafio',
  plural: 'desafios',
  xp: { base: 30, firstTry: 10 },
  requires: ['node'],
};
