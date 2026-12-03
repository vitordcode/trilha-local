import { test } from 'node:test';
import { deepStrictEqual as eq, ok, rejects } from 'node:assert/strict';
import { simularFetch } from '../lib/fetch-falso.js';

test('simularFetch devolve json e registra a chamada', async () => {
  const f = simularFetch({ '/tarefas': { json: [{ id: 1 }] } });
  const r = await f('/tarefas');
  ok(r instanceof Response);
  eq(r.status, 200);
  ok(r.ok);
  eq(r.headers.get('content-type'), 'application/json');
  eq(await r.json(), [{ id: 1 }]);
  eq(f.chamadas.length, 1);
  eq(f.chamadas[0]!.method, 'GET');
  eq(f.chamadas[0]!.url, 'http://api.local/tarefas');
  eq(f.chamadas[0]!.body, null);
});

test('rota por método: POST atende o POST e o GET cai no 404 com erro', async () => {
  const f = simularFetch({ 'POST /tarefas': (req) => ({ status: 201, json: { id: 7, ...JSON.parse(req.body!) } }) });
  const r = await f('/tarefas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ titulo: 'Estudar' }) });
  eq(r.status, 201);
  eq(await r.json(), { id: 7, titulo: 'Estudar' });
  eq(f.chamadas[0], { url: 'http://api.local/tarefas', method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"titulo":"Estudar"}' });
  const g = await f('/tarefas');
  eq(g.status, 404);
  ok(!g.ok);
  eq(await g.json(), { erro: 'rota não encontrada: GET /tarefas' });
});

test('o caminho com a busca vale antes do caminho sozinho', async () => {
  const f = simularFetch({
    '/tarefas?feito=true': { json: ['com busca'] },
    '/tarefas': { json: ['sem busca'] },
  });
  eq(await (await f('/tarefas?feito=true')).json(), ['com busca']);
  eq(await (await f('/tarefas?feito=false')).json(), ['sem busca']);
  // URL absoluta de qualquer host também passa pelas rotas
  eq(await (await f(new URL('https://exemplo.com/tarefas'))).json(), ['sem busca']);
});

test('aceita um Request: método, cabeçalhos e corpo vêm dele', async () => {
  const f = simularFetch({ 'PUT /tarefas/1': (req) => ({ json: { recebido: req.body } }) });
  const r = await f(new Request('http://api.local/tarefas/1', { method: 'PUT', headers: { 'x-a': '1' }, body: 'oi' }));
  eq(await r.json(), { recebido: 'oi' });
  eq(f.chamadas[0]!.method, 'PUT');
  eq(f.chamadas[0]!.headers['x-a'], '1');
});

test('status 500 resolve com ok false', async () => {
  const f = simularFetch({ '/tarefas': { status: 500, json: { erro: 'quebrou' } } });
  const r = await f('/tarefas');
  ok(!r.ok);
  eq(r.status, 500);
});

test('texto e cabeçalhos da resposta', async () => {
  const f = simularFetch({ '/oi': { texto: 'olá', headers: { 'x-total': '3' } } });
  const r = await f('/oi');
  eq(await r.text(), 'olá');
  eq(r.headers.get('x-total'), '3');
});

test('falhaDeRede recusa com TypeError, como o fetch do Node', async () => {
  const f = simularFetch({ '/tarefas': { falhaDeRede: true } });
  await rejects(f('/tarefas'), (err: unknown) => err instanceof TypeError && err.message === 'fetch failed');
  eq(f.chamadas.length, 1);
});

test('atraso: a chamada entra em chamadas antes de esperar', async () => {
  const f = simularFetch({ '/lento': { json: 1, atraso: 60 } });
  const t0 = performance.now();
  const p = f('/lento');
  eq(f.chamadas.length, 1);
  eq(await (await p).json(), 1);
  ok(performance.now() - t0 >= 55, 'esperava uns 60 ms');
});

test('atraso nas opções vale para todas as rotas, e o da resposta tem preferência', async () => {
  // só limite de baixo e ordem: com outros arquivos de teste em paralelo, um limite de cima pode estourar à toa
  const f = simularFetch({ '/a': { json: 'a' }, '/b': { json: 'b', atraso: 0 } }, { atraso: 60 });
  const ordem: string[] = [];
  const t0 = performance.now();
  await Promise.all([f('/a').then(() => ordem.push('a')), f('/b').then(() => ordem.push('b'))]);
  ok(performance.now() - t0 >= 55, 'o /a esperou o atraso das opções');
  eq(ordem, ['b', 'a'], 'o /b, com atraso 0 na resposta, chega antes');
});

test('chave de rota com acento ou espaço casa com o fetch do mesmo texto (percent-encoding dos dois lados)', async () => {
  const f = simularFetch({
    '/tarefas?status=concluída': { json: 'concluídas' },
    'GET /busca?q=a b': { json: 'busca' },
    '/tarefas/olá': { json: 'olá' },
  });
  eq(await (await f('/tarefas?status=concluída')).json(), 'concluídas');
  eq(await (await f('/tarefas?status=conclu%C3%ADda')).json(), 'concluídas');
  eq(await (await f('/busca?q=a b')).json(), 'busca');
  eq(await (await f('/busca?q=a%20b')).json(), 'busca');
  eq(await (await f('/tarefas/olá')).json(), 'olá');
  eq((await f('/busca?q=a b', { method: 'POST', body: '' })).status, 404);
});

const timers = () => process.getActiveResourcesInfo().filter((r) => r === 'Timeout').length;

test('atraso + abort() no meio: recusa com AbortError antes do atraso e limpa o timer', async () => {
  const f = simularFetch({ '/lento': { json: 1, atraso: 1000 } });
  const c = new AbortController();
  const antes = timers();
  const t0 = performance.now();
  const p = f('/lento', { signal: c.signal });
  setTimeout(() => c.abort(), 30);
  await rejects(p, (err: unknown) => err instanceof DOMException && err.name === 'AbortError');
  ok(performance.now() - t0 < 500, 'devia recusar logo depois do abort');
  eq(timers(), antes, 'o timer do atraso devia ter sido limpo');
});

test('abort durante uma rota async lenta: recusa logo e ignora a resposta que chega depois', async () => {
  let respondeu = false;
  const f = simularFetch({ '/lenta': async () => { await new Promise((r) => setTimeout(r, 80)); respondeu = true; return { json: 1, atraso: 1000 }; } });
  const c = new AbortController();
  const antes = timers();
  const p = f('/lenta', { signal: c.signal });
  setTimeout(() => c.abort(), 10);
  await rejects(p, { name: 'AbortError' });
  ok(!respondeu);
  await new Promise((r) => setTimeout(r, 120)); // a rota termina; o atraso dela não chega a virar timer
  ok(respondeu);
  eq(timers(), antes);
});

test('abort com motivo: recusa com o próprio motivo', async () => {
  const f = simularFetch({ '/lento': { json: 1 } }, { atraso: 1000 });
  const c = new AbortController();
  const motivo = new Error('busca velha');
  const p = f('/lento', { signal: c.signal });
  c.abort(motivo);
  await rejects(p, (err: unknown) => err === motivo);
});

test('signal já abortado: recusa sem esperar', async () => {
  const f = simularFetch({ '/lento': { json: 1, atraso: 1000 } });
  const t0 = performance.now();
  await rejects(f('/lento', { signal: AbortSignal.abort() }), { name: 'AbortError' });
  ok(performance.now() - t0 < 500, 'o atraso é de 1000 ms');
  eq(f.chamadas.length, 1);
});

test('rota função pode ser async', async () => {
  const f = simularFetch({ '/conta': async () => ({ json: 42 }) });
  eq(await (await f('/conta')).json(), 42);
});

test('GET com corpo recusa com TypeError, como o fetch de verdade', async () => {
  const f = simularFetch({ '/x': { json: 1 } });
  await rejects(f('/x', { body: 'oi' }), TypeError);
});
