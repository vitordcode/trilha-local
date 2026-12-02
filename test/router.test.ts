import { test } from 'node:test';
import { deepStrictEqual as eq } from 'node:assert/strict';
import { IDX } from '../src/content/index.ts';
import { href, parseRoute } from '../src/web/router.ts';

test('rotas antigas continuam valendo', () => { eq(parseRoute('#m01-l1', IDX), { kind: 'licao', id: 'm01-l1' }); eq(parseRoute('#m00-projeto', IDX), { kind: 'projeto', moduleId: 'm00' }); eq(parseRoute('#m03', IDX), { kind: 'modulo', id: 'm03' }); });
test('rotas novas', () => { eq(parseRoute('#etapa-3', IDX), { kind: 'etapa', num: 3 }); eq(parseRoute('#tec-react', IDX), { kind: 'tec', slug: 'react' }); eq(parseRoute('#nada', IDX), { kind: 'painel' }); eq(parseRoute('#etapa-99', IDX), { kind: 'painel' }); });
test('href é o inverso de parseRoute', () => { for (const h of ['#painel', '#etapa-2', '#tec-node', '#m01', '#m01-l2', '#m01-projeto']) eq(href(parseRoute(h, IDX)), h); });
