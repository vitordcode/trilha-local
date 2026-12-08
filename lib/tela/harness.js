// Harness da tela: script clássico carregado no <head> do iframe isolado (antes do código do aluno).
// Modo "teste": registra os casos de __trilha.rodar, roda cada um com limite de 4 s e posta o resultado
// (mesmo formato do ChallengeResult do desafio) para a página da trilha.
// Modo "previa": só repassa cada linha do console para a página.
// Nos dois modos, avisa { tipo: 'pronto' } no load.
// Com data-react (a tela React, com o import map), os testes rodam com o act() do React (ver "Modo React" abaixo).
// Dá ao aluno a mesma API de testes do desafio (test, eq, ok, throws, sleep; ver lib/runner.js),
// os auxiliares de tela ($, $$, css, rect, esperar, envios, largura, emHover, semHover, errosDoConsole, fonte) e a Testing Library
// (screen, userEvent...). No modo "teste", um reset de formulário também zera o texto que o userEvent acompanha (ver
// "Reset de formulário").
(() => {
  'use strict';
  const eu = document.currentScript;
  const token = eu.dataset.token;
  const modo = eu.dataset.modo;
  const react = eu.hasAttribute('data-react');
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
  // Nunca lança: o valor que não se deixa mostrar (sem toString e circular, um Proxy que lança) vira um texto fixo, e o
  // console.log do aluno não quebra o código dele.
  const texto = (v) => {
    if (typeof v === 'string') return v;
    try {
      if (v instanceof Error || typeof v === 'function' || typeof v === 'symbol') return String(v);
      if (v instanceof Element) return v.outerHTML; // console.log(el): o JSON de um elemento seria só {}
      try { return JSON.stringify(v) ?? String(v); } catch { return String(v); }
    } catch {
      try { return Object.prototype.toString.call(v); } catch { return '[valor que não dá para mostrar]'; }
    }
  };
  // O %d, o %i e o %f, como no console do navegador: o que não vira número (um Symbol, um valueOf que lança) é NaN.
  const numero = (v, inteiro) => {
    try { return String(inteiro ? Math.trunc(Number(v)) : Number(v)); } catch { return 'NaN'; }
  };
  const linha = (nivel, t) => {
    if (modo === 'previa') postar({ tipo: 'log', nivel, texto: t });
    else (nivel === 'erro' ? stderr : logs).push(t);
  };
  // Como o console do navegador: um texto com %s, %d, %i, %f, %o, %O ou %c recebe os argumentos seguintes, na ordem
  // (os avisos do React vêm assim: 'Each child in a list should have a unique "key" prop.%s%s …'). O %c é estilo:
  // some, com o argumento dele.
  const formatar = (args) => {
    let i = 1;
    const primeiro = typeof args[0] !== 'string' ? [] : [args[0].replace(/%[sdifoOc]/g, (m) => {
      if (i >= args.length) return m;
      const v = args[i++];
      if (m === '%c') return '';
      if (m === '%d' || m === '%i' || m === '%f') return numero(v, m !== '%f');
      return texto(v);
    })];
    return [...primeiro, ...args.slice(primeiro.length ? i : 0).map(texto)].join(' ');
  };
  for (const [metodo, nivel] of [['log', 'log'], ['info', 'log'], ['warn', 'log'], ['error', 'erro']]) {
    const original = console[metodo];
    console[metodo] = (...args) => {
      linha(nivel, formatar(args));
      original.apply(console, args);
    };
  }
  addEventListener('error', (e) => linha('erro', e.error instanceof Error ? String(e.error) : e.message));
  addEventListener('unhandledrejection', (e) => linha('erro', 'Promise rejeitada sem tratamento: ' + texto(e.reason)));
  // Um <script> que não carregou avisa no próprio elemento, e o evento não sobe: só a janela, na fase de captura, o vê.
  // Numa tela React, o import de um módulo que o servidor não entregou (o React de /sandbox/vendor/, com 404) derruba
  // o <script type="module"> inteiro: a página fica em branco, e a falha é da trilha. Na prévia, uma linha em português
  // no console; nos testes, o fatal de rodar diz o mesmo.
  const REACT_NAO_CARREGOU = 'O React da trilha não carregou (o servidor local não entregou os arquivos dele)';
  let reactFalhou = false;
  addEventListener('error', (e) => {
    if (!react || !(e.target instanceof HTMLScriptElement) || reactFalhou) return;
    reactFalhou = true;
    if (modo === 'previa') linha('erro', `${REACT_NAO_CARREGOU}: reinicie o servidor e atualize a página.`);
  }, true);

  // ── Os arquivos do aluno, para o fonte(nome) dos testes ──
  // Só nos testes, o documento os traz num <script type="application/json" id="trilha-fontes"> antes deste script: um
  // bloco de dados, que o navegador não executa (src/tela/documento.ts). O harness o lê já e o tira da página, antes
  // de o código do aluno rodar: a página testada fica igual à da prévia.
  const fontes = new Map();
  const blocoFontes = document.getElementById('trilha-fontes');
  if (blocoFontes) {
    try {
      for (const a of JSON.parse(blocoFontes.textContent)) fontes.set(a.nome, a.codigo);
    } catch { /* o bloco é nosso; se vier quebrado, o fonte() diz que o arquivo não veio */ }
    blocoFontes.remove();
  }
  // Sem os comentários, como o $fonte dos desafios (FONTE_DO_ALUNO, em src/content/helpers.ts): no JS (e no JSX e no
  // TS), um // ou /* dentro de aspas ou crases continua lá (uma URL, por exemplo), e uma barra invertida fora deles leva
  // o caractere seguinte junto; o comentário de linha sai até o fim da linha, e o de bloco vira um espaço. No CSS, sai
  // o /* */; no HTML, o <!-- -->.
  // O texto do JSX não é JavaScript, e sem um parser de JSX valem duas regras para ele: o // logo depois de um : é de
  // uma URL (https://…), e não um comentário; e uma aspa colada numa letra ou num número é um apóstrofo (d'água), e não
  // o começo de um texto entre aspas (no JavaScript, uma aspa nunca vem colada num nome). Um // ou um /* soltos no texto
  // do JSX ainda contam como comentário: os testes procuram formas de import, de tag e de chamada, e não o texto.
  const letraOuNumero = /[\p{L}\p{N}]/u;
  const semComentarios = (nome, s) => {
    const ext = nome.slice(nome.lastIndexOf('.') + 1).toLowerCase();
    if (ext === 'html') return s.replace(/<!--[\s\S]*?(?:-->|$)/g, ' ');
    if (ext === 'css') return s.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, ' ');
    let codigo = '';
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '/' && s[i + 1] === '/' && s[i - 1] !== ':') {
        const fim = s.indexOf('\n', i);
        i = (fim === -1 ? s.length : fim) - 1;
      } else if (ch === '/' && s[i + 1] === '*') {
        const fim = s.indexOf('*/', i + 2);
        i = fim === -1 ? s.length : fim + 1;
        codigo += ' ';
      } else if ((ch === "'" || ch === '"') && i > 0 && letraOuNumero.test(s[i - 1])) {
        codigo += ch;
      } else if (ch === "'" || ch === '"' || ch === '`') {
        // até a aspa que fecha, pulando as escapadas; aspas simples e duplas não passam do fim da linha
        let j = i + 1;
        while (j < s.length && s[j] !== ch && (ch === '`' || s[j] !== '\n')) j += s[j] === '\\' ? 2 : 1;
        codigo += s.slice(i, j + 1);
        i = j;
      } else if (ch === '\\') {
        codigo += s.slice(i, i + 2);
        i++;
      } else codigo += ch;
    }
    return codigo;
  };
  const fonte = (nome) => {
    if (!fontes.has(nome)) {
      const nomes = [...fontes.keys()];
      throw new Error(`fonte(${JSON.stringify(nome)}): não há arquivo com esse nome ${nomes.length ? 'na tela (os arquivos são ' + nomes.join(', ') + ')' : 'aqui: os arquivos do aluno não vieram para os testes'}`);
    }
    return semComentarios(nome, fontes.get(nome));
  };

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
  // Na janela, fase de captura: o harness vê todo submit antes dos handlers da página, e um stopPropagation() deles
  // não o esconde. A decisão fica para o fim do despacho: um submit que a página cancelou não é envio, como num
  // navegador de verdade (no padrão "valida e chama submit()", o envio vem do submit()). Para isso, um ouvinte nosso
  // entra no fim da lista de cada objeto do caminho, nas duas fases; decide o da janela, na bolha (o último de todos),
  // ou o do objeto em que a propagação parou (cancelBubble). O stopImmediatePropagation() pula também o nosso: aí a
  // decisão vem numa microtarefa (e, se o despacho já acabou, a CSP form-action 'none' segura a navegação).
  // O submit sintético também conta: é assim que o userEvent faz o Enter num formulário de um campo só.
  addEventListener('submit', (e) => {
    const form = e.target;
    const submitter = e.submitter;
    if (fechaDialog(form, submitter)) return;
    const caminho = e.composedPath();
    let decidiu = false;
    const noFim = (ev) => { if (ev === e && (e.cancelBubble || (ev.currentTarget === window && ev.eventPhase === Event.BUBBLING_PHASE))) decidir(); };
    const decidir = () => {
      if (decidiu) return;
      decidiu = true;
      for (const alvo of caminho) for (const capture of [true, false]) alvo.removeEventListener('submit', noFim, capture);
      if (e.defaultPrevented) return;
      e.preventDefault();
      registrar(form, submitter);
    };
    for (const alvo of caminho) for (const capture of [true, false]) alvo.addEventListener('submit', noFim, capture);
    const pararJa = e.stopImmediatePropagation;
    e.stopImmediatePropagation = function stopImmediatePropagation() {
      pararJa.call(this);
      queueMicrotask(decidir);
    };
  }, true);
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

  // ── Reset de formulário, nos testes ──
  // O userEvent 14 guarda o texto que ele mesmo digitou num campo e só o esquece quando um código troca o value pelo
  // setter, que ele intercepta. O reset do formulário (form.reset(), um <button type="reset">, o reset automático do
  // <form action> do React 19) volta os campos ao valor inicial sem passar pelo setter, e o userEvent.type seguinte
  // escreveria em cima do texto de antes ("Regar" e depois "RegarLigar"). Depois de cada reset, o harness reatribui o
  // value dos campos de texto (el.value = el.value, o mesmo valor), e o userEvent volta a ler o valor de verdade.
  // Numa microtarefa: o evento reset sai antes de os campos voltarem, e o reset roda logo depois do despacho. Um reset
  // cancelado (preventDefault) não mexe em nada. Caixas de marcar, rádios, arquivos e botões ficam de fora: neles,
  // atribuir o value muda o atributo (ou, num arquivo, lança).
  if (modo === 'teste') {
    const SEM_TEXTO = new Set(['checkbox', 'radio', 'file', 'hidden', 'submit', 'reset', 'button', 'image']);
    const deTexto = (el) => el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && !SEM_TEXTO.has(el.type));
    addEventListener('reset', (e) => {
      const form = e.target;
      if (!(form instanceof HTMLFormElement)) return;
      queueMicrotask(() => {
        if (e.defaultPrevented) return;
        for (const el of form.elements) if (deTexto(el)) el.value = el.value;
      });
    }, true);
  }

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

  // ── Hover simulado: emHover(el, fn) e semHover(fn) ──
  // O mouse dos testes não liga o :hover do CSS: o userEvent.hover só dispara os eventos (mouseover, mouseenter…), e o
  // navegador põe em :hover o elemento que está debaixo do cursor de verdade. emHover(el, fn) roda fn com o :hover dos
  // seletores valendo para el e para os elementos em volta dele, e só para eles (com o mouse em cima de um elemento, os
  // ancestrais também estão em :hover: é assim que o group-hover do Tailwind funciona). semHover(fn) roda fn sem nenhum
  // elemento em :hover: como a página dos testes fica visível, o cursor de verdade pode estar parado em cima do botão
  // que o teste lê, e o estado de antes não pode depender disso.
  // Como: cada :hover dos seletores vira [data-trilha-hover], e esse atributo vai em el e nos ancestrais. O \:hover de
  // dentro de um nome de classe escapado (.md\:hover\:bg-teal-700) fica como está. Desce por @media, @layer, @supports,
  // @container, @import e regras aninhadas. As transições que a troca começa (um transition-colors) pulam para o fim, e
  // fn já lê o valor final. Terminada fn, mesmo com erro, tudo volta como estava, e as transições da volta também pulam.
  const MARCA_HOVER = 'data-trilha-hover';
  // Um :hover de verdade: os dois-pontos não estão escapados, isto é, não vêm depois de um número ímpar de barras.
  const PSEUDO_HOVER = /(?<!(?<!\\)(?:\\\\)*\\):hover(?![\w-])/g;
  // Um :hover depois de um pseudo-elemento (::-webkit-scrollbar-thumb:hover) não tem elemento para marcar: a regra fica.
  const PSEUDO_ELEMENTO = /::|:(?:before|after|first-line|first-letter)(?![\w-])/;
  // O desfazer da simulação ligada, ou null. O caso que passa de 4 s deixa a dele ligada (o finally só roda quando fn
  // terminar, já no caso seguinte): o fim de cada caso a desfaz. Cada simulação tem o próprio desfazer, que só mexe no
  // que ela trocou e só vale uma vez; é a identidade dele que diz de quem é a simulação: o finally atrasado de um caso
  // que passou do tempo não desliga a de um caso seguinte, nem volta os seletores que ela trocou.
  let simulacao = null;
  const regrasDe = (folha) => {
    try { return folha.cssRules; } catch { return []; } // uma folha de outra origem não deixa ler as regras
  };
  const regrasComHover = () => {
    const achadas = [];
    const andar = (lista) => {
      for (const r of lista) {
        if (r.selectorText) {
          const novo = r.selectorText.replace(PSEUDO_HOVER, `[${MARCA_HOVER}]`);
          if (novo !== r.selectorText) achadas.push([r, r.selectorText, novo]);
        }
        if (r.cssRules) andar(r.cssRules);
        if (r.styleSheet) andar(regrasDe(r.styleSheet));
      }
    };
    for (const folha of [...document.styleSheets, ...document.adoptedStyleSheets]) andar(regrasDe(folha));
    return achadas;
  };
  // getAnimations() aplica antes as mudanças de estilo pendentes: as transições que a troca começou já estão na lista.
  const animacoes = () => new Set(document.getAnimations());
  const pularTransicoesNovas = (antes) => {
    for (const a of document.getAnimations()) if (!antes.has(a) && a instanceof CSSTransition) a.finish();
  };
  const simularHover = async (nome, el, fn) => {
    if (typeof fn !== 'function') throw new Error(`${nome}: falta a função que lê a página com o hover simulado`);
    if (nome === 'emHover' && !(el instanceof Element)) throw new Error('emHover(el, fn): el é um elemento da página; recebeu ' + texto(el));
    if (nome === 'emHover' && !el.isConnected) throw new Error('emHover(el, fn): esse elemento não está mais na página (o React pode tê-lo trocado por outro): busque-o de novo logo antes do emHover');
    if (simulacao) throw new Error(`${nome}: já há um emHover ou um semHover rodando, e um não vai dentro do outro`);
    const trocadas = [];
    const marcados = [];
    let desfeita = false;
    const desfazer = () => {
      if (desfeita) return;
      desfeita = true;
      if (simulacao === desfazer) simulacao = null;
      const antes = animacoes();
      for (const [r, sel] of trocadas) r.selectorText = sel;
      for (const e of marcados) e.removeAttribute(MARCA_HOVER);
      pularTransicoesNovas(antes);
    };
    simulacao = desfazer;
    try {
      const antes = animacoes();
      for (const [r, sel, novo] of regrasComHover()) {
        r.selectorText = novo;
        if (r.selectorText !== sel) trocadas.push([r, sel]);
        else if (!PSEUDO_ELEMENTO.test(sel)) throw new Error(`${nome}: o navegador recusou o seletor ${novo}, a troca do :hover de ${sel}, e essa regra ficaria fora da simulação`);
      }
      if (el) for (let e = el; e; e = e.parentElement) {
        e.setAttribute(MARCA_HOVER, '');
        marcados.push(e);
      }
      pularTransicoesNovas(antes);
    } catch (err) {
      desfazer();
      throw err;
    }
    try {
      return await fn();
    } finally {
      desfazer();
    }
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
    // As linhas de "Erros" até agora (console.error, erros e promessas rejeitadas sem tratamento), como o resultado as
    // mostra: os avisos do React (um class, uma lista sem key) saem aqui já na primeira renderização.
    errosDoConsole: () => stderr.slice(),
    fonte,
    largura,
    emHover: (el, fn) => simularHover('emHover', el, fn),
    semHover: (fn) => simularHover('semHover', null, fn),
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

  // ── Modo React (data-react, só nos testes) ──
  // Como o @testing-library/react: cada evento da Testing Library (userEvent, fireEvent) roda dentro do act() do React,
  // que aplica o estado novo e os efeitos antes de o evento terminar; o teste já vê a tela atualizada. O
  // IS_REACT_ACT_ENVIRONMENT fica true só dentro do act: uma atualização fora dele (um timer do aluno, um esperar())
  // segue o caminho normal do navegador, sem o aviso de "not wrapped in act" (por isso não há asyncWrapper: o do
  // @testing-library/react só desliga esse ambiente durante as esperas).
  // A primeira renderização também: o documento chama comecarReact(act) num módulo que roda antes do código do aluno,
  // e o act fica aberto até o load. O createRoot().render() do main.jsx entra na fila do act, e os testes só começam
  // depois de a fila esvaziar (renderização, efeitos do StrictMode e o que os efeitos mudarem).
  // Dentro do act, o React lança o erro de uma renderização em vez de avisar o navegador: o harness o devolve ao
  // navegador (reportError, que o ouvinte de error põe em "Erros"), e o teste segue com a tela que ficou.
  let primeiraRenderizacao = null;
  const relatar = (err) => {
    for (const e of err instanceof AggregateError ? err.errors : [err]) reportError(e);
  };
  const comecarReact = (act) => {
    if (!react || modo !== 'teste' || primeiraRenderizacao) return;
    TL.configure?.({
      eventWrapper: (cb) => {
        let r;
        const antes = globalThis.IS_REACT_ACT_ENVIRONMENT;
        globalThis.IS_REACT_ACT_ENVIRONMENT = true;
        try {
          act(() => { r = cb(); });
        } catch (err) {
          relatar(err);
        } finally {
          globalThis.IS_REACT_ACT_ENVIRONMENT = antes;
        }
        return r;
      },
    });
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    primeiraRenderizacao = new Promise((resolve) => {
      act(async () => { await carregou; }).then(resolve, (err) => {
        relatar(err);
        resolve();
      });
    }).finally(() => { globalThis.IS_REACT_ACT_ENVIRONMENT = false; });
  };

  globalThis.__trilha = {
    comecarReact,
    rodar: async (fn) => {
      chamou = true;
      await carregou;
      await primeiraRenderizacao;
      // Sem o React, a primeira renderização nem começou (o módulo que entrega o act ao harness não carregou), ou um
      // módulo do React não veio: a página está em branco, e cada teste falharia como erro do aluno.
      if (react && modo === 'teste' && (!primeiraRenderizacao || reactFalhou)) {
        return final({ fatal: `${REACT_NAO_CARREGOU}, e os testes não rodaram: reinicie o servidor e rode de novo.`, infra: true });
      }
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
        } finally {
          clearTimeout(timer);
          // um emHover ou semHover que ficou ligado (o caso passou do tempo no meio dele) não vaza para o caso seguinte
          simulacao?.();
        }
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
