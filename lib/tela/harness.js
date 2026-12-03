// Harness da tela: script clássico carregado no <head> do iframe isolado (antes do código do aluno).
// Modo "teste": registra os casos de __trilha.rodar, roda cada um com limite de 4 s e posta o resultado
// (mesmo formato do ChallengeResult do desafio) para a página da trilha.
// Modo "previa": só repassa cada linha do console para a página.
// Nos dois modos, avisa { tipo: 'pronto' } no load.
// Dá ao aluno a mesma API de testes do desafio (test, eq, ok, throws, sleep; ver lib/runner.js),
// os auxiliares de tela ($, $$, css, rect, esperar, envios, largura) e a Testing Library (screen, userEvent...).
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
  const registrar = (form, submitter) => {
    const dados = {};
    for (const [campo, valor] of new FormData(form, submitter)) {
      if (!(campo in dados)) dados[campo] = valor;
      else if (Array.isArray(dados[campo])) dados[campo].push(valor);
      else dados[campo] = [dados[campo], valor];
    }
    enviados.push(dados);
    linha('log', 'Formulário enviado: ' + texto(dados));
  };
  // <form method="dialog"> (ou um botão com formmethod="dialog") não navega: fecha o <dialog>. Fica com o navegador.
  const fechaDialog = (form, submitter) => (submitter?.hasAttribute('formmethod') ? submitter.formMethod : form.method) === 'dialog';
  // Na janela, fase de bolha: os handlers do aluno no formulário e no documento rodam antes. Um submit que eles
  // cancelaram não é envio, como num navegador de verdade (no padrão "valida e chama submit()", o envio vem do submit()).
  addEventListener('submit', (e) => {
    if (fechaDialog(e.target, e.submitter) || e.defaultPrevented) return;
    e.preventDefault();
    registrar(e.target, e.submitter);
  });
  // form.submit() pelo JS não dispara o evento submit (nem valida os campos): sem isto o envio sumiria de envios().
  const submitOriginal = HTMLFormElement.prototype.submit;
  HTMLFormElement.prototype.submit = function submit() {
    if (fechaDialog(this)) return submitOriginal.call(this);
    if (this.isConnected) registrar(this); // fora da página, o submit() de verdade também não faz nada
  };
  addEventListener('click', (e) => {
    const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
    if (!a || e.defaultPrevented) return;
    const href = a.getAttribute('href');
    if (href.startsWith('#')) return;
    e.preventDefault();
    linha('log', `Link para ${href} (a navegação fica desligada aqui)`);
  });
  // location.href = …, location.assign(), reload() ou um <meta http-equiv="refresh">: o location não deixa trocar
  // esses métodos, e a Navigation API não avisa num documento de origem opaca. Então o harness para a navegação logo
  // depois de ela começar: stop() numa tarefa nova, porque no próprio beforeunload ela ainda não começou (e, numa
  // microtarefa, o refresh do <meta> passa). Conferido no Chromium. Uma navegação pedida pelo pai (trocar o srcdoc)
  // não para com isso.
  // Com a página ainda carregando, o stop() cancela o DOMContentLoaded e o load: o harness os dispara depois, para a
  // página (e os testes, que esperam o load) seguir como se tivesse carregado. Mas os módulos que ainda não tinham
  // rodado (os testes, se a navegação veio no topo do JS do aluno) não rodam mais: aí o resultado diz por quê.
  const parar = stop.bind(window);
  let viuConteudo = false;
  let viuLoad = false;
  let navegouCarregando = false;
  document.addEventListener('DOMContentLoaded', () => { viuConteudo = true; }, { once: true });
  addEventListener('load', () => { viuLoad = true; }, { once: true });
  addEventListener('beforeunload', () => {
    linha('log', 'A página tentou ir para outro endereço, com location.href, location.assign ou parecido (a navegação fica desligada aqui)');
    if (!viuLoad) navegouCarregando = true;
    setTimeout(() => {
      parar();
      if (document.readyState !== 'complete') return;
      if (!viuConteudo) document.dispatchEvent(new Event('DOMContentLoaded', { bubbles: true }));
      if (!viuLoad) dispatchEvent(new Event('load'));
    }, 0);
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
  // Um quadro desenhado, ou 50 ms: fora da área visível o Chromium para o requestAnimationFrame do iframe.
  const quadro = () => new Promise((r) => { requestAnimationFrame(() => r()); setTimeout(r, 50); });
  // Daqui de dentro não dá para mudar a largura do iframe: o harness pede a quem hospeda (a página da trilha ou o
  // verificador), que confere o pedido e muda a largura. O resize avisa que mudou (ele não vem se a largura já é a
  // pedida); dois quadros depois, o layout já aplicou as media queries.
  // Encerra a espera da chamada ainda pendente: a chamada mais nova assume, e a última largura pedida é a que vale.
  let substituir = null;
  const largura = async (px) => {
    if (!Number.isInteger(px) || px < 240 || px > 1920) {
      throw new Error('largura(px) aceita de 240 a 1920 px; recebeu ' + (typeof px === 'string' ? JSON.stringify(px) : String(px)));
    }
    const pendente = substituir;
    pendente?.();
    // Com um pedido de outra largura a caminho, a largura de agora não diz nada: pede de novo e espera.
    if (!pendente && innerWidth === px) return;
    const mudou = await new Promise((resolve, reject) => {
      const acabar = () => {
        clearTimeout(timer);
        removeEventListener('resize', conferir);
        if (substituir === trocada) substituir = null;
      };
      const conferir = () => {
        if (innerWidth !== px) return;
        acabar();
        resolve(true);
      };
      const trocada = () => {
        acabar();
        resolve(false);
      };
      const timer = setTimeout(() => {
        acabar();
        // Numa aba em segundo plano o resize pode não vir: se a largura já é a pedida, vale.
        if (innerWidth === px) resolve(true);
        else reject(new Error(`a página não mudou de largura: pediu ${px} px e continua com ${innerWidth} px`));
      }, 2000);
      substituir = trocada;
      addEventListener('resize', conferir);
      postar({ tipo: 'largura', px });
    });
    if (!mudou) return; // uma chamada mais nova assumiu
    await quadro();
    await quadro();
  };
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
    largura,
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
      if (chamou) return;
      final({
        fatal: navegouCarregando
          ? 'Os testes não rodaram: o código foi para outro endereço (location.href, location.assign…) enquanto a página carregava, e aqui a navegação fica desligada. Deixe a mudança de endereço para depois de uma ação, como um clique.'
          : 'Os testes não rodaram: confira se o HTML não deixou aberto um comentário <!--, <textarea>, <title> ou <style>, ou se há erro de sintaxe nos testes.',
      });
    });
  }
})();
