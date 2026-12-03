import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { MODULOS_NODE } from '../src/content/modulos/node/index.ts';
import type { Exercise, Lesson, Module, WrittenModule } from '../src/content/schema.ts';

const escritos = (ms: Module[]): WrittenModule[] => ms.filter((m): m is WrittenModule => !m.planned);
const exercicios = (ms: Module[]): Exercise[] => escritos(ms).flatMap((m) => m.lessons.flatMap((l) => l.exercises));
const licao = (id: string): Lesson => {
  const l = escritos(MODULOS_NODE).flatMap((m) => m.lessons).find((x) => x.id === id);
  if (!l) throw new Error('lição não encontrada: ' + id);
  return l;
};
const modulo = (id: string): Module => {
  const m = MODULOS_NODE.find((x) => x.id === id);
  if (!m) throw new Error('módulo não encontrado: ' + id);
  return m;
};

test('todo exercício tem nivel e refs', () => { for (const ex of exercicios(MODULOS_NODE)) { ok([1, 2, 3].includes(ex.nivel), ex.id); ok(ex.refs.length > 0, ex.id); } });
test('lições opcionais', () => { eq(licao('m02-l3').opcional, true); eq(licao('m07-l3').opcional, true); eq(licao('m02-l1').opcional, undefined); });
test('planejados opcionais', () => { eq(modulo('m08').opcional, true); eq(modulo('m12').opcional, true); eq(modulo('m09').opcional, undefined); });
test('todos são node', () => { ok(MODULOS_NODE.every((m) => m.tecnologia === 'node')); eq(MODULOS_NODE.map((m) => m.id).join(), 'm00,m01,m02,m03,m04,m05,m06,m07,m15,m08,m09,m10,m11,m12,m13,m14'); });
test('desafios de Node real entram no fim da lição', () => { eq(licao('m01-l2').exercises.at(-1)!.id, 'm01-l2-n1'); eq(licao('m01-l2').exercises.at(-1)!.runtime, 'node'); });
