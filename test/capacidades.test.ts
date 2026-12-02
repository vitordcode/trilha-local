import { test } from 'node:test';
import { deepStrictEqual as eq } from 'node:assert/strict';
import { capacidadesDe } from '../src/formats/capacidades.ts';
import type { Exercise } from '../src/content/schema.ts';

const apoio = { nivel: 1 as const, refs: [] };
const desafio: Exercise = { id: 'd', type: 'desafio', prompt: 'p', starter: '', tests: '', solution: '', ...apoio };
const exemplo: Exercise = { id: 'e', type: 'exemplo', code: '1', ...apoio };
const quiz: Exercise = { id: 'q', type: 'quiz', q: '?', options: ['a', 'b'], answer: 0, ...apoio };
const lacuna: Exercise = { id: 'l', type: 'lacuna', code: '', answers: [], ...apoio };

test('desafio precisa de node', () => eq(capacidadesDe(desafio).join(), 'node'));
test('exemplo sem execução não precisa de nada', () => eq(capacidadesDe({ ...exemplo, noExec: true } as Exercise).length, 0));
test('exemplo executável precisa de node', () => eq(capacidadesDe(exemplo).join(), 'node'));
test('quiz e lacuna não precisam de nada', () => {
  eq(capacidadesDe(quiz).length, 0);
  eq(capacidadesDe(lacuna).length, 0);
});
