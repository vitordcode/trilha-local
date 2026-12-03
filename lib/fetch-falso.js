// fetch simulado: responde por rotas, sem rede. O runner copia este arquivo para a pasta de cada execução.
// - no desafio, o prelúdio põe `simularFetch` no escopo global e os testes fazem `globalThis.fetch = simularFetch({...})`;
// - no exemplo e na saída, o código importa: `import { simularFetch } from './fetch-falso.js'`.
// Usa só o que o Node já traz (Request, Response, DOMException), então a resposta é um Response de verdade.
// Este arquivo também vira CommonJS (runScript com lang 'cjs'): a última linha precisa ser o `export { ... }`.

const BASE = 'http://api.local';
/** Status que não aceitam corpo no Response. */
const SEM_CORPO = new Set([101, 103, 204, 205, 304]);

// Espera `ms` ou até o signal abortar: aí recusa com o motivo dele e limpa o timer.
function esperar(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const aoAbortar = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', aoAbortar);
      resolve();
    }, ms);
    signal?.addEventListener('abort', aoAbortar, { once: true });
  });
}

// Como o fetch de verdade: o abort recusa na hora com signal.reason, mesmo no meio de uma rota async;
// o que a rota devolver depois é ignorado.
function cancelavel(signal, trabalho) {
  if (!signal) return trabalho();
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const aoAbortar = () => reject(signal.reason);
    signal.addEventListener('abort', aoAbortar, { once: true });
    trabalho().then(resolve, reject).finally(() => signal.removeEventListener('abort', aoAbortar));
  });
}

// As chaves passam pelo mesmo `new URL` que a URL pedida: '/tarefas?status=concluída' e '/busca?q=a b' viram
// percent-encoding dos dois lados e casam com o fetch do mesmo texto. 'GET /x' → método 'GET', caminho '/x'.
function normalizarRotas(rotas) {
  const mapa = new Map();
  for (const [chave, rota] of Object.entries(rotas)) {
    const m = /^([^\s/]+) (\/.*)$/.exec(chave);
    const u = new URL(m ? m[2] : chave, BASE);
    mapa.set((m ? m[1] + ' ' : '') + u.pathname + u.search, rota);
  }
  return mapa;
}

function acharRota(rotas, method, url) {
  // primeiro o caminho com a busca (/tarefas?feito=true), depois só o caminho; em cada um, a rota do método antes da geral
  const mapa = normalizarRotas(rotas);
  for (const caminho of [url.pathname + url.search, url.pathname]) {
    for (const chave of [`${method} ${caminho}`, caminho]) {
      if (mapa.has(chave)) return mapa.get(chave);
    }
  }
  return undefined;
}

function montarResposta(r, url) {
  const status = r.status ?? 200;
  const headers = new Headers(r.headers);
  let corpo = null;
  if (r.json !== undefined) {
    corpo = JSON.stringify(r.json);
    if (!headers.has('content-type')) headers.set('content-type', 'application/json');
  } else if (r.texto !== undefined) {
    corpo = r.texto;
  }
  const res = new Response(SEM_CORPO.has(status) ? null : corpo, { status, headers });
  // o Response criado à mão vem com url vazia; o do fetch traz a URL pedida
  Object.defineProperty(res, 'url', { value: url });
  return res;
}

/**
 * Cria um fetch que responde pelas `rotas`. A chave é 'MÉTODO /caminho' ou só '/caminho' (qualquer método);
 * o valor é a resposta ou uma função (pedido) => resposta. URL relativa é resolvida contra http://api.local.
 */
function simularFetch(rotas, opcoes = {}) {
  const chamadas = [];
  async function fetchFalso(input, init) {
    // O Request nativo valida como o fetch: GET com corpo, cabeçalho inválido e URL quebrada recusam com TypeError.
    const req = input instanceof Request ? new Request(input, init) : new Request(new URL(String(input), BASE), init);
    const signal = init?.signal ?? (input instanceof Request ? input.signal : undefined);
    const pedido = {
      url: req.url,
      method: req.method,
      headers: Object.fromEntries(req.headers),
      body: typeof init?.body === 'string' ? init.body : null,
    };
    // entra em `chamadas` antes de qualquer espera (o corpo que não é texto é lido logo abaixo)
    chamadas.push(pedido);
    return cancelavel(signal, async () => {
      if (pedido.body === null && req.body !== null) pedido.body = await req.text();
      const url = new URL(req.url);
      const rota = acharRota(rotas, req.method, url);
      const resposta = rota === undefined
        ? { status: 404, json: { erro: `rota não encontrada: ${req.method} ${url.pathname + url.search}` } }
        : typeof rota === 'function' ? await rota(pedido) : rota;
      if (!resposta || typeof resposta !== 'object') throw new TypeError(`a rota de ${req.method} ${url.pathname} não devolveu uma resposta ({ json }, { texto }, { status }...)`);
      const atraso = resposta.atraso ?? opcoes.atraso ?? 0;
      if (atraso > 0) await esperar(atraso, signal);
      else signal?.throwIfAborted();
      if (resposta.falhaDeRede) throw new TypeError('fetch failed', { cause: new Error('falha de rede simulada (falhaDeRede)') });
      return montarResposta(resposta, req.url);
    });
  }
  fetchFalso.chamadas = chamadas;
  return fetchFalso;
}

export { simularFetch };
