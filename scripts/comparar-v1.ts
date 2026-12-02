// Compara o conteúdo v1 (public/content/*.js, carregado com vm) com o novo (src/content/modulos/node).
// Remove `tecnologia` e `opcional` (campos novos) e exige igualdade total. Apagado na Task 10.
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
import vm from 'node:vm';
import { MODULOS_NODE } from '../src/content/modulos/node/index.ts';

const PUBLIC = path.join(import.meta.dirname, '..', 'public');

const html = await readFile(path.join(PUBLIC, 'index.html'), 'utf8');
const files = [...html.matchAll(/src="content\/([^"]+)"/g)].map((m) => m[1]);
const ctx = vm.createContext({ window: {}, console });
ctx.window.__TRILHA_MODULES = [];
ctx.registerModule = (m: unknown) => ctx.window.__TRILHA_MODULES.push(m);
for (const f of files) vm.runInContext(await readFile(path.join(PUBLIC, 'content', f), 'utf8'), ctx, { filename: f });

const NOVOS = new Set(['tecnologia', 'opcional']);

// Passa por JSON (objetos do vm têm outro Object.prototype) e tira as chaves novas em qualquer profundidade.
const normalizar = (v: unknown): unknown => {
  const limpar = (x: unknown): unknown => {
    if (Array.isArray(x)) return x.map(limpar);
    if (x && typeof x === 'object') {
      return Object.fromEntries(Object.entries(x).filter(([k]) => !NOVOS.has(k)).map(([k, val]) => [k, limpar(val)]));
    }
    // Os módulos em breve passaram a ter crases reais no lugar de ´.
    return typeof x === 'string' ? x.replace(/´/g, '`') : x;
  };
  return limpar(JSON.parse(JSON.stringify(v)));
};

const antigos = (ctx.window.__TRILHA_MODULES as Record<string, unknown>[]).map((m) => {
  // O roadmap antigo carrega `lessons: []`; PlannedModule não tem `lessons`.
  if (m.planned) delete m.lessons;
  return m;
});
const ids = new Set(antigos.map((m) => m.id));
const novos = MODULOS_NODE.filter((m) => ids.has(m.id));

assert.deepStrictEqual(normalizar(novos), normalizar(antigos));

let n = 0;
for (const m of novos) if (!m.planned) for (const l of m.lessons) n += l.exercises.length;
console.log(`conteúdo idêntico (${n} exercícios)`);
