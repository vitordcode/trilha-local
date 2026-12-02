import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { CONTEUDO } from '../src/content/index.ts';
import type { Conteudo, TecSlug, WrittenModule } from '../src/content/schema.ts';
import { verificarEstrutura } from '../src/verificador/estrutura.ts';

const escrito = (c: Conteudo, id: string) => c.modulos.find((m) => m.id === id) as WrittenModule;
const acha = (c: Conteudo, id: string) => {
  for (const m of c.modulos) if (!m.planned) for (const l of m.lessons) for (const e of l.exercises) if (e.id === id) return e;
  throw new Error(id);
};

function comExercicioDuplicado(): Conteudo {
  const c = structuredClone(CONTEUDO);
  const m = escrito(c, 'm01');
  m.lessons[1]!.exercises.push(structuredClone(m.lessons[0]!.exercises[0]!));
  return c;
}
function comRef(tec: TecSlug, url: string): Conteudo {
  const c = structuredClone(CONTEUDO);
  const m = escrito(c, 'm01');
  m.tecnologia = tec;
  m.lessons[0]!.exercises[0]!.refs[0]!.u = url;
  return c;
}
function semEtapa(id: string): Conteudo {
  const c = structuredClone(CONTEUDO);
  for (const e of c.etapas) e.modulos = e.modulos.filter((x) => x !== id);
  return c;
}
function comDicas(id: string, n: number): Conteudo {
  const c = structuredClone(CONTEUDO);
  const ex = acha(c, id);
  ex.dicas = ex.dicas!.slice(0, n);
  return c;
}

test('conteúdo real sem problemas de estrutura', () => eq(verificarEstrutura(CONTEUDO), []));
test('id repetido', () => ok(verificarEstrutura(comExercicioDuplicado()).some((p) => /repetido/.test(p.msg))));
test('ref fora das fontes da tecnologia', () => ok(verificarEstrutura(comRef('react', 'https://nodejs.org/api/fs.html')).some((p) => /fonte/.test(p.msg))));
test('ref http é recusada', () => ok(verificarEstrutura(comRef('node', 'http://nodejs.org/api/fs.html')).some((p) => /fonte/.test(p.msg))));
test('módulo fora das etapas', () => ok(verificarEstrutura(semEtapa('m03')).some((p) => /etapa/.test(p.msg))));
test('módulo em duas etapas', () => {
  const c = structuredClone(CONTEUDO);
  c.etapas[1]!.modulos.push(c.etapas[0]!.modulos[0]!);
  ok(verificarEstrutura(c).some((p) => /etapa/.test(p.msg)));
});
test('etapa citando módulo inexistente', () => {
  const c = structuredClone(CONTEUDO);
  c.etapas[0]!.modulos.push('zz99');
  ok(verificarEstrutura(c).some((p) => /etapa/.test(p.msg)));
});
test('desafio com 2 dicas', () => ok(verificarEstrutura(comDicas('m02-l1-e4', 2)).some((p) => /3 dicas/.test(p.msg))));

// npm run verificar -- mXX: a estrutura também é conferida, só que filtrada para o módulo
test('só um módulo: a estrutura confere o módulo pedido e deixa os outros de fora', () => {
  const c = semEtapa('m03');
  ok(verificarEstrutura(c, 'm03').some((p) => p.id === 'm03' && /etapa/.test(p.msg)));
  eq(verificarEstrutura(c, 'm01'), []);
});
test('só um módulo: entram os problemas das lições e dos exercícios dele', () => {
  ok(verificarEstrutura(comDicas('m02-l1-e4', 2), 'm02').some((p) => p.id === 'm02-l1-e4' && /3 dicas/.test(p.msg)));
  eq(verificarEstrutura(comDicas('m02-l1-e4', 2), 'm03'), []);
  ok(verificarEstrutura(comExercicioDuplicado(), 'm01').some((p) => /repetido/.test(p.msg)));
  eq(verificarEstrutura(comExercicioDuplicado(), 'm02'), []);
});
test('npm run verificar -- <id que não existe>: mostra o erro e sai com 1, sem rodar nada', () => {
  const r = spawnSync(process.execPath, ['scripts/verificar.ts', 'zz99'], { cwd: path.join(import.meta.dirname, '..'), encoding: 'utf8' });
  eq(r.status, 1);
  ok(/zz99/.test(r.stderr) && /não existe/.test(r.stderr), r.stderr);
  ok(!/exercícios conferidos/.test(r.stdout), r.stdout);
});
