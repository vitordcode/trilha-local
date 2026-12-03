// Harness da tela: script clássico carregado no <head> do iframe isolado (antes do código do aluno).
// Modo "teste": registra os casos de __trilha.rodar, roda cada um com limite de 4 s e posta o resultado
// (mesmo formato do ChallengeResult do desafio) para a página da trilha.
// Modo "previa": só repassa cada linha do console para a página.
// Nos dois modos, avisa { tipo: 'pronto' } no load.
// Dá ao aluno a mesma API de testes do desafio (test, eq, ok, throws, sleep; ver lib/runner.js),
// os auxiliares de tela ($, $$, css, rect, esperar, envios) e a Testing Library (screen, userEvent...).
(() => {
  'use strict';
  const eu = document.currentScript;
  const token = eu.dataset.token;
  const modo = eu.dataset.modo;
  const TL = globalThis.__TL || {};
  // Erro curto: a mensagem padrão traz o DOM inteiro ("Ignored nodes: … <body>…"), que enche cada linha do resultado.
  TL.configure?.({
    getElementError: (msg) => {
      const err = new Error(msg ?? '');
      err.name = 'TestingLibraryElementError';
      return err;
    },
  });

  const postar = (msg) => parent.postMessage({ __trilha: token, ...msg }, '*');
  // A página terminou de carregar (o código do aluno rodou sem travar): a prévia usa isto para notar um laço infinito.
  // É o primeiro ouvinte de load, então 'pronto' sai antes do resultado dos testes.
  addEventListener('load', () => postar({ tipo: 'pronto' }));

  // ── Console: em teste guarda para o resultado; na prévia manda cada linha para a página ──
  const logs = [];
  const stderr = [];
  const texto = (v) => {
    if (typeof v === 'string') return v;
    if (v instanceof Error || typeof v === 'function' || typeof v === 'symbol') return String(v);
    if (v instanceof Element) return v.outerHTML; // console.log(el): o JSON de um elemento seria só {}
    try { return JSON.stringify(v) ?? String(v); } catch { return String(v); }
  };
  const linha = (nivel, t) => {
    if (modo === 'previa') postar({ tipo: 'log', nivel, texto: t });
    else (nivel === 'erro' ? stderr : logs).push(t);
  };
  for (const [metodo, nivel] of [['log', 'log'], ['info', 'log'], ['warn', 'log'], ['error', 'erro']]) {
    const original = console[metodo];
    console[metodo] = (...args) => {
      linha(nivel, args.map(texto).join(' '));
      original.apply(console, args);
    };
  }
  addEventListener('error', (e) => linha('erro', e.error instanceof Error ? String(e.error) : e.message));
  addEventListener('unhandledrejection', (e) => linha('erro', 'Promise rejeitada sem tratamento: ' + texto(e.reason)));

  // ── Navegação desligada: o iframe nunca sai desta página no meio dos testes ──
  const enviados = [];
  // Na janela, fase de bolha: os handlers do aluno no formulário e no documento rodam antes.
  addEventListener('submit', (e) => {
    e.preventDefault();
    const dados = {};
    for (const [campo, valor] of new FormData(e.target, e.submitter)) {
      if (!(campo in dados)) dados[campo] = valor;
      else if (Array.isArray(dados[campo])) dados[campo].push(valor);
      else dados[campo] = [dados[campo], valor];
    }
    enviados.push(dados);
    linha('log', 'Formulário enviado: ' + texto(dados));
  });
  addEventListener('click', (e) => {
    const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
    if (!a || e.defaultPrevented) return;
    const href = a.getAttribute('href');
    if (href.startsWith('#')) return;
    e.preventDefault();
    linha('log', `Link para ${href} (a navegação fica desligada aqui)`);
  });

  // ── API de testes (a mesma do desafio, de lib/runner.js) ──
  const casos = [];
  const fmt = (v) => { if (typeof v === 'string') return v; try { return JSON.stringify(v); } catch { return String(v); } };
  const deep = (a, b) => {
    if (Object.is(a, b)) return true;
    if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (a instanceof Map && b instanceof Map) return a.size === b.size && [...a].every(([k, v]) => b.has(k) && deep(v, b.get(k)));
    if (a instanceof Set && b instanceof Set) return a.size === b.size && [...a].every((v) => b.has(v));
    const ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every((k) => deep(a[k], b[k]));
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  Object.assign(globalThis, {
    test: (name, fn) => { casos.push({ name, fn }); },
    eq: (actual, expected, msg) => { if (!deep(actual, expected)) throw new Error((msg ? msg + ': ' : '') + 'esperado ' + fmt(expected) + ', recebido ' + fmt(actual)); },
    ok: (v, msg) => { if (!v) throw new Error(msg || 'esperado valor verdadeiro, recebido ' + fmt(v)); },
    throws: async (fn, msg) => { let t = false; try { await fn(); } catch { t = true; } if (!t) throw new Error(msg || 'esperado que lançasse um erro'); },
    sleep,
    // ── Auxiliares de tela ──
    $: (sel) => document.querySelector(sel),
    $$: (sel) => [...document.querySelectorAll(sel)],
    css: (el, prop) => getComputedStyle(el).getPropertyValue(prop),
    rect: (el) => {
      const r = el.getBoundingClientRect();
      const o = {};
      for (const k of ['x', 'y', 'top', 'right', 'bottom', 'left', 'width', 'height']) o[k] = Math.round(r[k]);
      return o;
    },
    // Repete fn até ela não lançar (ou o tempo acabar). setTimeout e não requestAnimationFrame: rAF para num iframe escondido.
    esperar: async (fn, ms = 2000) => {
      const fim = Date.now() + ms;
      for (;;) {
        try { return await fn(); } catch (err) { if (Date.now() >= fim) throw err; }
        await sleep(20);
      }
    },
    envios: () => enviados.slice(),
    within: TL.within,
    fireEvent: TL.fireEvent,
    waitFor: TL.waitFor,
    userEvent: TL.userEvent,
  });

  // ── Execução ──
  let chamou = false;
  const carregou = new Promise((r) => addEventListener('load', r, { once: true }));
  const final = (r) => {
    const msg = { tipo: 'resultado', ...r, logs };
    if (stderr.length) msg.stderr = stderr.join('\n');
    postar(msg);
  };
  globalThis.__trilha = {
    rodar: async (fn) => {
      chamou = true;
      await carregou;
      // O screen da biblioteca nasceu no <head>, sem <body>, e toda consulta dele lança: este é ligado ao corpo de agora.
      if (TL.within) globalThis.screen = TL.within(document.body);
      const t0 = performance.now();
      try {
        await fn();
      } catch (err) {
        return final({ fatal: texto(err) });
      }
      const results = [];
      for (const c of casos) {
        let timer;
        try {
          await Promise.race([
            Promise.resolve().then(c.fn),
            new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('teste passou de 4 s')), 4000); }),
          ]);
          results.push({ name: c.name, pass: true });
        } catch (err) {
          results.push({ name: c.name, pass: false, error: (err && err.message) || String(err) });
        } finally { clearTimeout(timer); }
      }
      final({ results, ms: Math.round(performance.now() - t0) });
    },
  };
  if (modo === 'teste') {
    addEventListener('load', () => {
      if (!chamou) final({ fatal: 'Os testes não rodaram: confira se o HTML não deixou aberto um comentário <!--, <textarea>, <title> ou <style>, ou se há erro de sintaxe nos testes.' });
    });
  }
})();
