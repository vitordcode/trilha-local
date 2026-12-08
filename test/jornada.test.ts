import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { CONTEUDO, IDX } from '../src/content/index.ts';
import type { WrittenModule } from '../src/content/schema.ts';

test('8 etapas, numeradas de 1 a 8', () => eq(CONTEUDO.etapas.map((e) => e.num).join(), '1,2,3,4,5,6,7,8'));
test('cada módulo está em exatamente uma etapa', () => {
  const vistos = CONTEUDO.etapas.flatMap((e) => e.modulos);
  eq(new Set(vistos).size, vistos.length);
  eq(new Set(vistos), new Set(CONTEUDO.modulos.map((m) => m.id)));
});
test('ids únicos em módulos, lições, exercícios e projetos', () => {
  const escritos = CONTEUDO.modulos.filter((m): m is WrittenModule => !m.planned);
  const ids = [
    ...CONTEUDO.modulos.map((m) => m.id),
    ...escritos.flatMap((m) => m.lessons.flatMap((l) => [l.id, ...l.exercises.map((e) => e.id)])),
    ...escritos.flatMap((m) => (m.project ? [m.project.id] : [])),
  ];
  eq(new Set(ids).size, ids.length);
});
test('Etapa 1 na ordem recomendada', () => eq(CONTEUDO.etapas[0].modulos.join(), 'css-01,css-02,js-01,m00'));
test('Etapa 2 na ordem recomendada', () => eq(CONTEUDO.etapas[1].modulos.join(), 'js-02,m01,m02,js-03,m03,css-03'));
test('Etapa 3 na ordem recomendada', () => eq(CONTEUDO.etapas[2].modulos.join(), 'ts-01,js-04,ts-02,m15'));
test('Etapa 4 na ordem recomendada', () => eq(CONTEUDO.etapas[3].modulos.join(), 'react-01,tailwind-01,react-02,ts-03'));
test('as etapas prontas não têm módulo em breve', () => {
  for (const num of [1, 2, 3, 4]) {
    const etapa = CONTEUDO.etapas.find((e) => e.num === num)!;
    const emBreve = etapa.modulos.filter((id) => IDX.modules.get(id)!.planned);
    ok(emBreve.length === 0, `módulos em breve na Etapa ${num}: ${emBreve.join(', ')}`);
  }
});
test('índice', () => {
  eq(IDX.etapaOf.get('m02')!.num, 2);
  eq(IDX.exercises.get('m01-l1-e4')!.module.id, 'm01');
  eq(IDX.modules.get('react-05')!.planned, true);
});
test('módulos novos usam o prefixo da tecnologia', () => {
  for (const m of CONTEUDO.modulos) if (m.tecnologia !== 'node') ok(m.id.startsWith(m.tecnologia + '-'), m.id);
});
test('cada etapa tem objetivos e projeto; cada módulo em breve tem tópicos e projeto', () => {
  for (const e of CONTEUDO.etapas) {
    ok(e.objetivos.length >= 3 && e.objetivos.length <= 4, 'objetivos etapa ' + e.num);
    ok(e.projeto, 'projeto etapa ' + e.num);
  }
  for (const m of CONTEUDO.modulos) if (m.planned) { ok(m.topics.length >= 4, m.id); ok(m.project, m.id); }
});
test('módulos em breve não têm ´ solto nos textos', () => {
  for (const m of CONTEUDO.modulos) if (m.planned) {
    for (const t of [m.summary, ...m.topics, m.project?.brief ?? '']) ok(!t.includes('´'), m.id + ': ' + t);
  }
});
test('nenhum texto do conteúdo tem ´ ou §{ solto', () => {
  const soltos: string[] = [];
  const visitar = (x: unknown, onde: string): void => {
    if (typeof x === 'string') {
      if (x.includes('´') || x.includes('§{')) soltos.push(`${onde}: ${x.slice(0, 60)}`);
    } else if (Array.isArray(x)) {
      x.forEach((v, i) => visitar(v, `${onde}[${i}]`));
    } else if (x && typeof x === 'object') {
      const id = (x as { id?: unknown }).id;
      for (const [k, v] of Object.entries(x)) visitar(v, `${typeof id === 'string' ? id : onde}.${k}`);
    }
  };
  visitar(CONTEUDO, 'CONTEUDO');
  ok(soltos.length === 0, `${soltos.length} textos com ´ ou §{ solto, por exemplo:\n${soltos.slice(0, 5).join('\n')}`);
});
