(() => {
  'use strict';

  // ───────────────────────── Configuração de gamificação ─────────────────────────
  const XP = {
    base: { exemplo: 3, quiz: 5, lacuna: 10, saida: 10, desafio: 30 },
    firstTry: { exemplo: 0, quiz: 5, lacuna: 5, saida: 5, desafio: 10 },
    lessonBonus: 20,
    moduleBonus: 100,
    projectClaude: 150,
    projectSelf: 100,
    review: 3,
  };
  const LEVELS = [
    'Recém-chegado ao REPL', 'Leitor de process.argv', 'Domador de callbacks', 'Mestre das Promises',
    'Navegante do Event Loop', 'Encanador de Streams', 'Artesão de HTTP', 'Arquiteto de APIs',
    'Guardião do Banco', 'Engenheiro de Runtime', 'Sênior de Node', 'Core Contributor',
  ];
  const threshold = (n) => 50 * (n - 1) * n; // Nv2=100, Nv3=300, Nv4=600 ...
  const UNLOCK_PCT = 0.6;
  const STORAGE_KEY = 'trilha-node:v1';

  // ───────────────────────── Dados de conteúdo ─────────────────────────
  const LOCAL = !!window.__TRILHA_LOCAL;
  const MODULES = (window.__TRILHA_MODULES || []).slice().sort((a, b) => a.num - b.num);
  if (!LOCAL) for (const m of MODULES) for (const l of m.lessons || []) l.exercises = l.exercises.filter((e) => e.runtime !== 'node');
  const EX_INDEX = new Map();
  const LESSON_INDEX = new Map();
  for (const m of MODULES) {
    for (const l of m.lessons || []) {
      LESSON_INDEX.set(l.id, { lesson: l, module: m });
      for (const ex of l.exercises) EX_INDEX.set(ex.id, { ex, lesson: l, module: m });
    }
  }

  // ───────────────────────── Estado ─────────────────────────
  const defaultState = () => ({
    v: 1, xp: 0, done: {}, attempts: {}, xpByDay: {}, achievements: {}, review: [], reviewCleared: 0,
    lessonsDone: {}, modulesDone: {}, projects: {}, drafts: {}, firstTryRun: 0, bestFirstTryRun: 0,
    settings: { freeMode: false, dailyGoal: 60 }, updatedAt: 0,
  });
  let state = loadLocal() || defaultState();
  const practice = new Set(); // exercícios refeitos sem XP nesta sessão

  function loadLocal() {
    try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? migrate(JSON.parse(raw)) : null; } catch { return null; }
  }
  function migrate(s) {
    const d = defaultState();
    return { ...d, ...s, settings: { ...d.settings, ...(s.settings || {}) } };
  }

  const remote = { db: null, ref: null, status: 'local', timer: null, kind: null, node: null };
  async function api(path, opts = {}) {
    const res = await fetch(path, { ...opts, headers: { 'content-type': 'application/json', ...(opts.headers || {}) } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.erro || 'HTTP ' + res.status);
    return data;
  }
  async function initLocal() {
    setSync('loading');
    try {
      const health = await api('/api/health');
      remote.node = health.node;
      remote.dataFile = health.dataFile;
      const { state: disk } = await api('/api/progress');
      remote.kind = 'disk';
      remote.ref = true;
      if (disk) {
        const incoming = migrate(disk);
        if ((incoming.updatedAt || 0) >= (state.updatedAt || 0)) { state = incoming; saveLocal(); }
        else pushRemote();
      } else if (state.updatedAt) pushRemote();
      setSync('disk');
      render();
    } catch (err) {
      console.warn('Servidor local indisponível', err);
      setSync('error');
    }
  }
  async function initRemote() {
    if (LOCAL) return initLocal();
    if (!window.claude || typeof window.claude.use !== 'function') { setSync('local'); return; }
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user || typeof user.id !== 'function') { setSync('local'); return; }
      const id = await user.id();
      if (!id) { setSync('local'); return; }
      remote.db = db;
      remote.kind = 'claude';
      remote.ref = db.doc(`data/users/${id}/progress`);
      setSync('loading');
      const snap = await withTimeout(remote.ref.get(), 10000);
      const data = unwrapSnap(snap);
      if (data && data.state) {
        const incoming = migrate(JSON.parse(data.state));
        if ((incoming.updatedAt || 0) > (state.updatedAt || 0)) { state = incoming; saveLocal(); render(); }
        else if ((state.updatedAt || 0) > (incoming.updatedAt || 0)) pushRemote();
      } else if (state.updatedAt) pushRemote();
      setSync('cloud');
    } catch (err) {
      console.warn('Sincronização indisponível', err);
      setSync('local');
    }
  }
  function unwrapSnap(snap) {
    if (!snap) return null;
    if (snap.exists === false) return null;
    if (typeof snap.data === 'function') return snap.data();
    if (snap.data && typeof snap.data === 'object') return snap.data;
    return snap;
  }
  function withTimeout(p, ms) {
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error('timeout')), ms);
      p.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
    });
  }
  function saveLocal() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* sem storage */ } }
  function save() {
    state.updatedAt = Date.now();
    saveLocal();
    if (remote.ref) { clearTimeout(remote.timer); remote.timer = setTimeout(pushRemote, 1200); }
  }
  let pushing = false, pendingPush = false;
  async function pushRemote() {
    if (!remote.ref) return;
    if (pushing) { pendingPush = true; return; }
    pushing = true;
    try {
      if (remote.kind === 'disk') { await api('/api/progress', { method: 'PUT', body: JSON.stringify({ state }) }); setSync('disk'); }
      else { await remote.ref.set({ state: JSON.stringify(state), updatedAt: state.updatedAt }); setSync('cloud'); }
    }
    catch (err) { console.warn('Falha ao salvar na conta', err); setSync('error'); }
    finally { pushing = false; if (pendingPush) { pendingPush = false; pushRemote(); } }
  }
  function setSync(s) {
    remote.status = s;
    const el = document.getElementById('sync');
    if (el) el.textContent = syncLabel();
  }
  function syncLabel() {
    return {
      local: 'Progresso salvo só neste navegador. Exporte um backup em Ajustes.',
      loading: 'Carregando seu progresso…',
      cloud: 'Progresso salvo na sua conta Claude.',
      disk: `Progresso salvo em ${remote.dataFile || 'data/progress.json'}.`,
      error: LOCAL ? 'Servidor local fora do ar. Rode npm start de novo; o progresso segue salvo neste navegador.' : 'Não consegui salvar na conta agora. O progresso segue salvo neste navegador.',
    }[remote.status];
  }

  // ───────────────────────── Utilidades ─────────────────────────
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayXP = () => state.xpByDay[dayKey()] || 0;

  function levelInfo(xp = state.xp) {
    let n = 1;
    while (n < LEVELS.length && xp >= threshold(n + 1)) n++;
    const cur = threshold(n);
    const next = n < LEVELS.length ? threshold(n + 1) : null;
    return { n, title: LEVELS[n - 1], cur, next, pct: next ? (xp - cur) / (next - cur) : 1 };
  }
  function streak() {
    const d = new Date();
    if (!state.xpByDay[dayKey(d)]) d.setDate(d.getDate() - 1);
    let s = 0;
    while (state.xpByDay[dayKey(d)]) { s++; d.setDate(d.getDate() - 1); }
    return s;
  }
  function bestStreak() {
    const days = Object.keys(state.xpByDay).filter((k) => state.xpByDay[k] > 0).sort();
    let best = 0, run = 0, prev = null;
    for (const k of days) {
      const d = new Date(k + 'T12:00:00');
      if (prev && (d - prev) / 86400000 < 1.5) run++; else run = 1;
      best = Math.max(best, run); prev = d;
    }
    return best;
  }
  function moduleStats(m) {
    if (!m.lessons || !m.lessons.length) return { total: 0, done: 0, pct: 0, projectDone: false };
    let total = 0, done = 0;
    for (const l of m.lessons) for (const ex of l.exercises) { total++; if (state.done[ex.id]) done++; }
    const projectDone = !!(m.project && state.projects[m.project.id]?.done);
    if (m.project) { total++; if (projectDone) done++; }
    return { total, done, pct: total ? done / total : 0, projectDone };
  }
  function lessonStats(l) {
    const total = l.exercises.length;
    const done = l.exercises.filter((e) => state.done[e.id]).length;
    return { total, done, pct: total ? done / total : 0 };
  }
  function isUnlocked(m) {
    if (state.settings.freeMode) return true;
    const i = MODULES.indexOf(m);
    if (i <= 0) return true;
    if (moduleStats(m).done > 0) return true; // já começou: não bloqueia de novo
    const prev = MODULES[i - 1];
    if (prev.planned) return isUnlocked(prev);
    return moduleStats(prev).pct >= UNLOCK_PCT;
  }
  function totalExercises() { return EX_INDEX.size; }
  function doneCount() { return Object.keys(state.done).filter((id) => EX_INDEX.has(id)).length; }
  function nextLesson() {
    for (const m of MODULES) {
      if (m.planned || !isUnlocked(m)) continue;
      for (const l of m.lessons) if (lessonStats(l).pct < 1) return { m, l };
      if (m.project && !state.projects[m.project.id]?.done) return { m, project: m.project };
    }
    return null;
  }

  // ───────────────────────── Realce de sintaxe ─────────────────────────
  const KW = new Set('const let var function return if else for while do switch case break continue new class extends super this import from export default async await try catch finally throw typeof instanceof in of null undefined true false yield delete void static get set'.split(' '));
  const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`|\b\d[\d_.]*n?\b|\b[A-Za-z_$][\w$]*\b)/gm;
  function highlight(src, lang = 'js') {
    if (lang === 'sh' || lang === 'bash') return highlightShell(src);
    if (lang === 'text' || lang === 'json' || lang === 'sql') return lang === 'sql' ? highlightSQL(src) : esc(src);
    let out = '', last = 0;
    src.replace(TOKEN, (m, _g, offset) => {
      out += esc(src.slice(last, offset));
      last = offset + m.length;
      const after = src.slice(last).match(/^\s*\(/);
      if (m.startsWith('//') || m.startsWith('/*')) out += `<span class="tk-c">${esc(m)}</span>`;
      else if (/^['"`]/.test(m)) out += `<span class="tk-s">${esc(m)}</span>`;
      else if (/^\d/.test(m)) out += `<span class="tk-n">${esc(m)}</span>`;
      else if (KW.has(m)) out += `<span class="tk-k">${esc(m)}</span>`;
      else if (after) out += `<span class="tk-f">${esc(m)}</span>`;
      else out += esc(m);
      return m;
    });
    return out + esc(src.slice(last));
  }
  function highlightShell(src) {
    return src.split('\n').map((line) => {
      if (/^\s*#/.test(line)) return `<span class="tk-c">${esc(line)}</span>`;
      return esc(line).replace(/^(\s*\$?\s*)(\S+)/, (all, p, cmd) => `${p}<span class="tk-f">${cmd}</span>`);
    }).join('\n');
  }
  function highlightSQL(src) {
    const kws = /\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|PRIMARY|KEY|REFERENCES|NOT|NULL|DEFAULT|JOIN|LEFT|INNER|ON|ORDER|BY|LIMIT|OFFSET|RETURNING|AND|OR|BEGIN|COMMIT|ROLLBACK|INDEX|UNIQUE|SERIAL|TEXT|INTEGER|TIMESTAMPTZ|NOW|GROUP|HAVING|COUNT|AS)\b/g;
    return esc(src).replace(kws, '<span class="tk-k">$1</span>');
  }

  // ───────────────────────── Markdown mínimo ─────────────────────────
  function inline(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }
  function md(src) {
    if (!src) return '';
    const lines = src.replace(/\r/g, '').split('\n');
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const fence = line.match(/^```(\w*)/);
      if (fence) {
        const lang = fence[1] || 'js';
        const buf = [];
        i++;
        while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
        i++;
        out.push(`<pre class="code">${highlight(buf.join('\n'), lang)}</pre>`);
        continue;
      }
      if (/^\s*[-*] /.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*] /.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*] /, ''));
        out.push(`<ul>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</ul>`);
        continue;
      }
      if (line.startsWith('> ')) {
        const buf = [];
        while (i < lines.length && lines[i].startsWith('> ')) buf.push(lines[i++].slice(2));
        out.push(`<div class="callout">${inline(buf.join(' '))}</div>`);
        continue;
      }
      if (/^\s*\|/.test(line)) {
        const rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
        const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
        const body = rows.filter((r) => !/^\s*\|[\s:|-]+\|\s*$/.test(r));
        const [head, ...rest] = body;
        out.push(`<div style="overflow-x:auto"><table class="md-table"><thead><tr>${cells(head).map((h) => `<th>${inline(h)}</th>`).join('')}</tr></thead><tbody>${rest.map((r) => `<tr>${cells(r).map((d) => `<td>${inline(d)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
        continue;
      }
      if (/^### /.test(line)) { out.push(`<h3>${inline(line.slice(4))}</h3>`); i++; continue; }
      if (!line.trim()) { i++; continue; }
      const buf = [];
      while (i < lines.length && lines[i].trim() && !/^```|^\s*[-*] |^> |^### |^\s*\|/.test(lines[i])) buf.push(lines[i++]);
      out.push(`<p>${inline(buf.join(' '))}</p>`);
    }
    return out.join('');
  }

  // ───────────────────────── Ícones ─────────────────────────
  const ICON = {
    flame: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c1 3.5-1.5 5.2-1.5 8 0 1.4 1 2.5 2.3 2.5 1.6 0 2.4-1.3 2.2-3.3C17.7 11 19 13.3 19 15.5 19 19.6 15.9 22 12 22s-7-2.4-7-6.5C5 10 10.5 7.5 12 2z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>',
  };

  // ───────────────────────── Conquistas ─────────────────────────
  const ACHIEVEMENTS = [
    { id: 'primeiro', code: '01', name: 'Primeiro `node`', desc: 'Concluir o primeiro exercício.', test: () => doneCount() >= 1 },
    { id: 'dez', code: '10', name: 'Esquentando o V8', desc: 'Concluir 10 exercícios.', test: () => doneCount() >= 10 },
    { id: 'cinquenta', code: '50', name: 'Meio caminho de produção', desc: 'Concluir 50 exercícios.', test: () => doneCount() >= 50 },
    { id: 'cem', code: '100', name: 'Centena de commits', desc: 'Concluir 100 exercícios.', test: () => doneCount() >= 100 },
    { id: 'licao', code: 'L1', name: 'Lição fechada', desc: 'Concluir uma lição inteira.', test: () => Object.keys(state.lessonsDone).length >= 1 },
    { id: 'perfeita', code: '★', name: 'Lição perfeita', desc: 'Fechar uma lição acertando tudo de primeira.', test: () => Object.values(state.lessonsDone).some((l) => l.perfect) },
    { id: 'seq5', code: '×5', name: 'Sem stack trace', desc: '5 acertos de primeira seguidos.', test: () => state.bestFirstTryRun >= 5 },
    { id: 'seq15', code: '×15', name: 'Zero exceções', desc: '15 acertos de primeira seguidos.', test: () => state.bestFirstTryRun >= 15 },
    { id: 'streak3', code: '3d', name: 'Hábito iniciado', desc: '3 dias seguidos estudando.', test: () => bestStreak() >= 3 },
    { id: 'streak7', code: '7d', name: 'Semana completa', desc: '7 dias seguidos estudando.', test: () => bestStreak() >= 7 },
    { id: 'streak30', code: '30d', name: 'Processo de longa duração', desc: '30 dias seguidos estudando.', test: () => bestStreak() >= 30 },
    { id: 'meta', code: 'XP', name: 'Meta do dia', desc: 'Bater a meta diária de XP.', test: () => Object.values(state.xpByDay).some((v) => v >= state.settings.dailyGoal) },
    { id: 'modulo', code: 'M1', name: 'Módulo concluído', desc: 'Concluir um módulo inteiro, com projeto.', test: () => Object.keys(state.modulesDone).length >= 1 },
    { id: 'modulos5', code: 'M5', name: 'Fundamentos sólidos', desc: 'Concluir 5 módulos.', test: () => Object.keys(state.modulesDone).length >= 5 },
    { id: 'projeto', code: 'PR', name: 'PR aprovado', desc: 'Ter um projeto aprovado na revisão do Claude.', test: () => Object.values(state.projects).some((p) => p.done && p.by === 'claude') },
    { id: 'revisor', code: 'RV', name: 'Débito técnico zerado', desc: 'Resolver 10 itens da revisão.', test: () => state.reviewCleared >= 10 },
    { id: 'xp1000', code: '1k', name: 'Mil de XP', desc: 'Juntar 1.000 XP.', test: () => state.xp >= 1000 },
    { id: 'xp5000', code: '5k', name: 'Cinco mil de XP', desc: 'Juntar 5.000 XP.', test: () => state.xp >= 5000 },
  ];
  function checkAchievements() {
    for (const a of ACHIEVEMENTS) {
      if (!state.achievements[a.id] && a.test()) {
        state.achievements[a.id] = Date.now();
        toast(`Conquista: <b>${esc(a.name.replace(/`/g, ''))}</b>`);
      }
    }
  }

  // ───────────────────────── Progressão ─────────────────────────
  function award(amount, label) {
    if (amount <= 0) return;
    const before = levelInfo().n;
    state.xp += amount;
    const k = dayKey();
    const prevDay = state.xpByDay[k] || 0;
    state.xpByDay[k] = prevDay + amount;
    toast(`<b>+${amount} XP</b> ${esc(label)}`);
    if (prevDay < state.settings.dailyGoal && state.xpByDay[k] >= state.settings.dailyGoal) toast('Meta diária batida');
    const after = levelInfo();
    if (after.n > before) levelUpModal(after);
  }
  function completeExercise(id, { firstTry, revealed, missed = !firstTry }) {
    if (state.done[id]) return;
    const { ex, lesson, module } = EX_INDEX.get(id);
    state.done[id] = { at: Date.now(), firstTry: !!firstTry && !revealed, revealed: !!revealed };
    // vai para a revisão o que foi errado ou revelado; pedir dica e acertar não conta como erro
    if (revealed || missed) { if (!state.review.includes(id)) state.review.push(id); }
    if (firstTry && !revealed) { state.firstTryRun++; state.bestFirstTryRun = Math.max(state.bestFirstTryRun, state.firstTryRun); }
    else state.firstTryRun = 0;
    const gain = revealed ? 0 : XP.base[ex.type] + (firstTry ? XP.firstTry[ex.type] : 0);
    if (gain) award(gain, firstTry ? 'de primeira' : '');
    else toast('Resposta revelada. O exercício foi para a revisão.');
    const ls = lessonStats(lesson);
    if (ls.pct === 1 && !state.lessonsDone[lesson.id]) {
      const perfect = lesson.exercises.every((e) => state.done[e.id]?.firstTry);
      state.lessonsDone[lesson.id] = { at: Date.now(), perfect };
      award(XP.lessonBonus + (perfect ? 10 : 0), perfect ? 'lição perfeita' : 'lição concluída');
    }
    checkModule(module);
    checkAchievements();
    save();
    renderChrome();
  }
  function checkModule(m) {
    if (state.modulesDone[m.id]) return;
    const st = moduleStats(m);
    if (st.pct === 1) { state.modulesDone[m.id] = Date.now(); award(XP.moduleBonus, `módulo ${m.num} concluído`); }
  }
  function recordAttempt(id) { state.attempts[id] = (state.attempts[id] || 0) + 1; save(); return state.attempts[id]; }
  function onSolved(id, mode, { firstTry, revealed, missed }) {
    if (mode === 'review') {
      state.review = state.review.filter((x) => x !== id);
      if (!revealed) { state.reviewCleared++; award(XP.review, 'revisão'); }
      checkAchievements(); save(); renderChrome();
      return;
    }
    if (mode === 'practice' || state.done[id]) { toast(revealed ? 'Resposta revelada' : 'Certo. Prática sem XP.'); return; }
    completeExercise(id, { firstTry, revealed, missed });
  }

  // ───────────────────────── Toasts e modais ─────────────────────────
  function toast(html) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = html;
    const box = $('#toasts');
    box.appendChild(el);
    while (box.children.length > 3) box.firstElementChild.remove();
    setTimeout(() => el.remove(), 3200);
  }
  function modal(html, onMount) {
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal-bg" data-action="close-modal"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
    const first = root.querySelector('button, textarea, input');
    if (first) first.focus();
    if (onMount) onMount(root);
  }
  function closeModal() { $('#modal-root').innerHTML = ''; }
  function levelUpModal(info) {
    modal(`<div class="big">Nv ${info.n}</div><h2>${esc(info.title)}</h2><p class="muted">Você subiu de nível. Próximo nível em ${info.next ? (info.next - state.xp) + ' XP' : '—'}.</p><div class="row"><button class="btn primary" data-action="close-modal">Continuar</button></div>`);
  }

  // ───────────────────────── Execução de desafios (Web Worker) ─────────────────────────
  const WORKER_SRC = `
  self.onmessage = async (e) => {
    const { code, tests } = e.data;
    const logs = [];
    const fmt = (v) => { if (typeof v === 'string') return v; try { return JSON.stringify(v); } catch (_) { return String(v); } };
    const con = { log: (...a) => logs.push(a.map(fmt).join(' ')), error: (...a) => logs.push(a.map(fmt).join(' ')), warn: (...a) => logs.push(a.map(fmt).join(' ')), info: (...a) => logs.push(a.map(fmt).join(' ')) };
    const cases = [];
    const test = (name, fn) => cases.push({ name, fn });
    const deep = (a, b) => {
      if (Object.is(a, b)) return true;
      if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return false;
      if (Array.isArray(a) !== Array.isArray(b)) return false;
      if (a instanceof Map && b instanceof Map) return a.size === b.size && [...a].every(([k, v]) => b.has(k) && deep(v, b.get(k)));
      if (a instanceof Set && b instanceof Set) return a.size === b.size && [...a].every((v) => b.has(v));
      const ka = Object.keys(a), kb = Object.keys(b);
      return ka.length === kb.length && ka.every((k) => deep(a[k], b[k]));
    };
    const eq = (actual, expected, msg) => { if (!deep(actual, expected)) throw new Error((msg ? msg + ': ' : '') + 'esperado ' + fmt(expected) + ', recebido ' + fmt(actual)); };
    const ok = (v, msg) => { if (!v) throw new Error(msg || 'esperado valor verdadeiro, recebido ' + fmt(v)); };
    const throws = async (fn, msg) => { let threw = false; try { await fn(); } catch (_) { threw = true; } if (!threw) throw new Error(msg || 'esperado que lançasse um erro'); };
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const proc = { nextTick: (fn, ...a) => queueMicrotask(() => fn(...a)), env: {}, argv: ['node', 'script.js'], exitCode: undefined };
    const setImm = (fn, ...a) => setTimeout(fn, 0, ...a);
    const mod = { exports: {} };
    const req = (name) => { throw new Error('require("' + name + '") não existe no navegador. Use só JavaScript puro neste desafio.'); };
    try {
      const run = new Function('console', 'test', 'eq', 'ok', 'throws', 'sleep', 'process', 'setImmediate', 'module', 'exports', 'require', code + '\\n;\\n' + tests);
      run(con, test, eq, ok, throws, sleep, proc, setImm, mod, mod.exports, req);
    } catch (err) {
      self.postMessage({ fatal: err && err.name === 'EvalError' ? 'eval' : (err && err.name ? err.name + ': ' : '') + String(err && err.message || err), logs });
      return;
    }
    const results = [];
    for (const c of cases) {
      try { await c.fn(); results.push({ name: c.name, pass: true }); }
      catch (err) { results.push({ name: c.name, pass: false, error: String(err && err.message || err) }); }
    }
    self.postMessage({ results, logs });
  };`;
  let workerUrl = null;
  async function runTests(code, tests) {
    if (LOCAL) {
      try { return await api('/api/run', { method: 'POST', body: JSON.stringify({ code, tests }) }); }
      catch (err) { return { fatal: 'Não consegui falar com o servidor local (' + err.message + '). Ele está rodando?' }; }
    }
    return new Promise((resolve) => {
      let w;
      try {
        workerUrl = workerUrl || URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' }));
        w = new Worker(workerUrl);
      } catch (err) { resolve({ fatal: 'worker' }); return; }
      const t = setTimeout(() => { w.terminate(); resolve({ fatal: 'Tempo esgotado (4 s). Tem algum loop infinito ou Promise que nunca resolve?' }); }, 4000);
      w.onmessage = (e) => { clearTimeout(t); w.terminate(); resolve(e.data); };
      w.onerror = (e) => { clearTimeout(t); w.terminate(); resolve({ fatal: e.message || 'Erro ao executar' }); e.preventDefault(); };
      w.postMessage({ code, tests });
    });
  }

  // ───────────────────────── Claude dentro da página ─────────────────────────
  async function getSample() {
    if (!window.claude || typeof window.claude.use !== 'function') return null;
    try { return await window.claude.use('sample'); } catch { return null; }
  }
  function sampleError(err) {
    if (err && err.code === 'not_granted') return 'O acesso ao Claude não foi autorizado nesta página.';
    if (err && err.code === 'rate_limited') return 'Muitas chamadas seguidas. Espere um minuto e tente de novo.';
    return 'Não consegui falar com o Claude agora. Tente de novo em instantes.';
  }

  // ───────────────────────── Normalização de respostas ─────────────────────────
  const norm = (s) => String(s ?? '').trim().replace(/[“”"`]/g, "'").replace(/\s+/g, ' ').replace(/\s*([(){}[\],.;:=<>+\-*/!?&|])\s*/g, '$1').replace(/;$/, '');
  const normLines = (s) => String(s ?? '').replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean);

  // ───────────────────────── Render: chrome ─────────────────────────
  function renderChrome() { renderSidebar(); renderTopbar(); }
  function currentRoute() { return (location.hash || '#painel').slice(1) || 'painel'; }

  function renderSidebar() {
    const route = currentRoute();
    const activeMod = route.match(/^(m\d+)/)?.[1];
    const reviewN = state.review.filter((id) => EX_INDEX.has(id)).length;
    const nav = [
      ['painel', 'Painel'],
      ['revisar', 'Revisar', reviewN],
      ['conquistas', 'Conquistas', null],
      ...(LOCAL ? [['playground', 'Playground']] : []),
      ['ajustes', 'Ajustes'],
    ];
    const tree = MODULES.map((m) => {
      const unlocked = isUnlocked(m);
      const st = moduleStats(m);
      const pct = m.planned ? 'em breve' : `${Math.round(st.pct * 100)}%`;
      const open = activeMod === m.id && !m.planned && unlocked;
      const sub = open ? `<div class="sub">${m.lessons.map((l) => {
        const ls = lessonStats(l);
        return `<a href="#${l.id}" class="${route === l.id ? 'active' : ''}"><span class="dot ${ls.pct === 1 ? 'done' : ls.done ? 'part' : ''}"></span>${esc(l.title)}</a>`;
      }).join('')}${m.project ? `<a href="#${m.id}-projeto" class="${route === m.id + '-projeto' ? 'active' : ''}"><span class="dot ${st.projectDone ? 'done' : ''}"></span>Projeto: ${esc(m.project.title)}</a>` : ''}</div>` : '';
      return `<a href="#${m.id}" class="${activeMod === m.id ? 'active' : ''} ${unlocked ? '' : 'locked'}"><span class="mod-num">${pad(m.num)}</span><span class="mod-title">${esc(m.title)}</span>${unlocked ? `<span class="mod-pct">${pct}</span>` : ICON.lock}</a>${sub}`;
    }).join('');
    $('#sidebar').innerHTML = `
      <div class="brand"><span class="brand-name"><b>$</b> node trilha.js</span><span class="brand-sub">${LOCAL ? `Versão local${remote.node ? ' · Node ' + esc(remote.node) : ''}` : 'Do runtime ao deploy, na prática'}</span></div>
      <nav class="nav">${nav.map(([r, label, count]) => `<a href="#${r}" class="${route === r ? 'active' : ''}">${label}${count ? `<span class="count">${count}</span>` : ''}</a>`).join('')}</nav>
      <div class="tree"><div class="tree-label">Módulos</div>${tree}</div>
      <div class="sync" id="sync">${syncLabel()}</div>`;
  }

  function renderTopbar() {
    const li = levelInfo();
    const s = streak();
    const goal = state.settings.dailyGoal;
    const t = todayXP();
    $('#topbar').innerHTML = `
      <button class="menu-btn" data-action="menu" aria-label="Abrir menu">Menu</button>
      <div class="lvl">
        <span class="lvl-badge">Nv ${li.n}</span>
        <div class="lvl-info">
          <span class="lvl-title">${esc(li.title)} <span class="muted num">· ${state.xp}${li.next ? ` / ${li.next}` : ''} XP</span></span>
          <div class="bar xp" role="progressbar" aria-label="Progresso de nível" aria-valuenow="${Math.round(li.pct * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.round(li.pct * 100)}%"></i></div>
        </div>
      </div>
      <span class="chip" title="XP de hoje / meta diária">${ICON.target}<span class="num">${t}/${goal}</span></span>
      <span class="chip streak" title="Dias seguidos estudando">${ICON.flame}<span class="num">${s} ${s === 1 ? 'dia' : 'dias'}</span></span>`;
  }

  // ───────────────────────── Render: views ─────────────────────────
  function render() {
    renderChrome();
    const route = currentRoute();
    const view = $('#view');
    let html;
    if (route === 'painel') html = viewDashboard();
    else if (route === 'revisar') html = viewReview();
    else if (route === 'conquistas') html = viewAchievements();
    else if (route === 'ajustes') html = viewSettings();
    else if (route === 'playground') html = viewPlayground();
    else if (/^m\d+-projeto$/.test(route)) html = viewProject(route.replace('-projeto', ''));
    else if (LESSON_INDEX.has(route)) html = viewLesson(route);
    else if (MODULES.some((m) => m.id === route)) html = viewModule(route);
    else html = viewDashboard();
    view.innerHTML = html;
    mountEditors(view);
    $('#sidebar').classList.remove('open');
    document.getElementById('main').scrollTop = 0;
  }

  function viewDashboard() {
    const li = levelInfo();
    const s = streak();
    const nxt = nextLesson();
    const done = doneCount();
    const total = totalExercises();
    const modulesDone = Object.keys(state.modulesDone).length;
    const contentModules = MODULES.filter((m) => !m.planned).length;
    const cont = nxt
      ? nxt.l
        ? `<a class="btn primary" href="#${nxt.l.id}">Continuar: ${esc(nxt.l.title)}</a><span class="muted small">Módulo ${nxt.m.num} · ${esc(nxt.m.title)}</span>`
        : `<a class="btn primary" href="#${nxt.m.id}-projeto">Fazer o projeto: ${esc(nxt.project.title)}</a><span class="muted small">Módulo ${nxt.m.num}</span>`
      : '<span class="muted">Tudo o que está liberado foi concluído. Peça ao Claude os próximos módulos.</span>';
    const recent = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).sort((a, b) => state.achievements[b.id] - state.achievements[a.id]).slice(0, 3);
    return `
      <div class="head"><h1>Painel</h1><p class="lede">Cada exercício vale XP. Acertar de primeira vale mais. O que você errar volta na Revisar até fixar.</p></div>
      <div class="card"><div class="row">${cont}</div></div>
      <div class="grid tiles">
        <div class="tile"><span class="k">Nível</span><span class="v">${li.n}</span><span class="s">${esc(li.title)}</span></div>
        <div class="tile"><span class="k">XP total</span><span class="v">${state.xp}</span><span class="s">${li.next ? `faltam ${li.next - state.xp} para o Nv ${li.n + 1}` : 'nível máximo'}</span></div>
        <div class="tile"><span class="k">Sequência</span><span class="v">${s}</span><span class="s">recorde: ${bestStreak()} ${bestStreak() === 1 ? 'dia' : 'dias'}</span></div>
        <div class="tile"><span class="k">Exercícios</span><span class="v">${done}<span class="muted" style="font-size:16px">/${total}</span></span><span class="s">${modulesDone} de ${contentModules} módulos concluídos</span></div>
      </div>
      <div class="card">
        <div class="card-head"><h3>Atividade das últimas 16 semanas</h3><span class="muted small" style="margin-left:auto">Hoje: ${todayXP()} de ${state.settings.dailyGoal} XP</span></div>
        <div class="bar xp"><i style="width:${Math.min(100, Math.round(todayXP() / state.settings.dailyGoal * 100))}%"></i></div>
        ${heatmap()}
      </div>
      <div class="head"><h2>Trilha</h2></div>
      <div class="list">${MODULES.map(moduleCard).join('')}</div>
      ${recent.length ? `<div class="head"><h2>Conquistas recentes</h2></div><div class="grid two">${recent.map(achCard).join('')}</div>` : ''}`;
  }
  function heatmap() {
    const weeks = 16;
    const end = new Date();
    const start = new Date(end);
    start.setDate(end.getDate() - end.getDay() - (weeks - 1) * 7);
    const cells = [];
    const d = new Date(start);
    const todayK = dayKey();
    while (d <= end) {
      const k = dayKey(d);
      const v = state.xpByDay[k] || 0;
      const lvl = v === 0 ? '' : v < 20 ? 'l1' : v < 50 ? 'l2' : v < 100 ? 'l3' : 'l4';
      cells.push(`<i class="${lvl} ${k === todayK ? 'today' : ''}" title="${k}: ${v} XP"></i>`);
      d.setDate(d.getDate() + 1);
    }
    return `<div class="heat" role="img" aria-label="Mapa de atividade diária">${cells.join('')}</div>`;
  }
  function moduleCard(m) {
    const unlocked = isUnlocked(m);
    const st = moduleStats(m);
    const right = m.planned ? 'em breve' : unlocked ? `${st.done}/${st.total}` : 'bloqueado';
    return `<a class="mod-card ${unlocked ? '' : 'locked'}" href="#${m.id}">
      <span class="n">${pad(m.num)}</span>
      <span class="t"><strong>${esc(m.title)}</strong><span class="muted small">${esc(m.summary)}</span>${m.planned ? '' : `<span class="bar"><i style="width:${Math.round(st.pct * 100)}%"></i></span>`}</span>
      <span class="p">${right}</span></a>`;
  }

  function viewModule(id) {
    const m = MODULES.find((x) => x.id === id);
    const unlocked = isUnlocked(m);
    const prev = MODULES[MODULES.indexOf(m) - 1];
    if (m.planned) {
      return `
        <div class="crumbs"><a href="#painel">Painel</a><span>/</span><span>Módulo ${m.num}</span></div>
        <div class="head"><h1>${pad(m.num)} · ${esc(m.title)}</h1><p class="lede">${esc(m.summary)}</p></div>
        <div class="card"><h3>Conteúdo em preparação</h3><p class="muted">Este módulo já está no mapa da trilha. Quando chegar perto dele, peça ao Claude para escrever as lições. Elas aparecem aqui sem perder seu progresso.</p></div>
        <div class="card"><h3>O que você vai praticar</h3><div class="theory"><ul>${m.topics.map((t) => `<li>${inline(t)}</li>`).join('')}</ul></div></div>
        ${m.project ? `<div class="card"><div class="card-head"><span class="tag">projeto</span><h3>${esc(m.project.title)}</h3></div><div class="theory">${md(m.project.brief)}</div></div>` : ''}`;
    }
    if (!unlocked) {
      const pst = moduleStats(prev);
      return `
        <div class="crumbs"><a href="#painel">Painel</a><span>/</span><span>Módulo ${m.num}</span></div>
        <div class="head"><h1>${pad(m.num)} · ${esc(m.title)}</h1><p class="lede">${esc(m.summary)}</p></div>
        <div class="card"><h3>Módulo bloqueado</h3><p class="muted">Conclua ${Math.round(UNLOCK_PCT * 100)}% do módulo ${prev.num} para liberar. Você está em ${Math.round(pst.pct * 100)}%. Se preferir estudar fora de ordem, ative o modo livre em Ajustes.</p><div class="row"><a class="btn primary" href="#${prev.id}">Ir para o módulo ${prev.num}</a></div></div>`;
    }
    const st = moduleStats(m);
    return `
      <div class="crumbs"><a href="#painel">Painel</a><span>/</span><span>Módulo ${m.num}</span></div>
      <div class="head"><h1>${pad(m.num)} · ${esc(m.title)}</h1><p class="lede">${esc(m.summary)}</p></div>
      <div class="card"><div class="card-head"><h3>Ao final deste módulo você consegue</h3><span class="xp-tag">${st.done}/${st.total} concluídos</span></div><div class="theory"><ul>${m.goals.map((g) => `<li>${inline(g)}</li>`).join('')}</ul></div><div class="bar"><i style="width:${Math.round(st.pct * 100)}%"></i></div></div>
      <div class="list">
        ${m.lessons.map((l, i) => {
          const ls = lessonStats(l);
          const types = countTypes(l);
          return `<a class="lesson-row" href="#${l.id}"><span class="dot ${ls.pct === 1 ? 'done' : ls.done ? 'part' : ''}"></span><span><strong>${m.num}.${i + 1} ${esc(l.title)}</strong><br><span class="muted small">${types}</span></span><span class="meta">${ls.done}/${ls.total} · ~${l.minutes} min</span></a>`;
        }).join('')}
        ${m.project ? `<a class="lesson-row" href="#${m.id}-projeto"><span class="dot ${st.projectDone ? 'done' : ''}"></span><span><strong>Projeto: ${esc(m.project.title)}</strong><br><span class="muted small">Projeto prático no seu computador, com revisão do Claude</span></span><span class="meta">${st.projectDone ? 'entregue' : `+${XP.projectClaude} XP`}</span></a>` : ''}
      </div>`;
  }
  function countTypes(l) {
    const c = {};
    for (const e of l.exercises) c[e.type] = (c[e.type] || 0) + 1;
    const names = { exemplo: 'exemplos', quiz: 'quiz', lacuna: 'lacunas', saida: 'prever saída', desafio: 'desafios' };
    return Object.entries(c).map(([k, v]) => `${v} ${names[k]}`).join(' · ');
  }

  function viewLesson(id) {
    const { lesson: l, module: m } = LESSON_INDEX.get(id);
    if (!isUnlocked(m)) return viewModule(m.id);
    const idx = m.lessons.indexOf(l);
    const ls = lessonStats(l);
    const nextL = m.lessons[idx + 1];
    const nextHref = nextL ? `#${nextL.id}` : m.project ? `#${m.id}-projeto` : `#${m.id}`;
    const nextLabel = nextL ? `Próxima lição: ${nextL.title}` : m.project ? `Projeto do módulo: ${m.project.title}` : 'Voltar ao módulo';
    const theoryOpen = ls.done === 0;
    return `
      <div class="crumbs"><a href="#painel">Painel</a><span>/</span><a href="#${m.id}">Módulo ${m.num}</a><span>/</span><span>Lição ${idx + 1}</span></div>
      <div class="head"><h1>${m.num}.${idx + 1} ${esc(l.title)}</h1><div class="row"><span class="muted small">${ls.done}/${ls.total} exercícios · ~${l.minutes} min</span></div><div class="bar" style="max-width:320px"><i style="width:${Math.round(ls.pct * 100)}%"></i></div></div>
      <details class="theory-box" ${theoryOpen ? 'open' : ''}><summary><span class="tag">teoria</span>O mínimo para começar</summary><div class="theory">${md(l.theory)}</div>${refsBlock(l.refs, 'Documentação desta lição')}</details>
      ${l.exercises.map((ex, i) => exerciseCard(ex, i + 1, practice.has(ex.id) ? 'practice' : 'normal')).join('')}
      <div class="row"><a class="btn ${ls.pct === 1 ? 'primary' : ''}" href="${nextHref}">${esc(nextLabel)}</a></div>`;
  }

  // ───────────────────────── Exercícios ─────────────────────────
  const TYPE_LABEL = { exemplo: 'exemplo resolvido', quiz: 'quiz', lacuna: 'lacuna', saida: 'prever saída', desafio: 'desafio' };
  const LEVEL_LABEL = { 1: 'fácil', 2: 'médio', 3: 'desafiador' };
  // Primeira tentativa = não errou e não pediu dica
  const isFirstTry = (card) => !card.dataset.missed && !card.dataset.hinted;
  function contextoBlock(ex) {
    if (!ex.contexto) return '';
    return `<div class="context"><span class="label">O que se espera</span><div class="theory">${md(ex.contexto)}</div></div>`;
  }
  // Referências: { t: título, u: url, busca?: termo para procurar com Ctrl+F na página }
  function refsBlock(refs, label = 'Onde consultar') {
    if (!refs || !refs.length) return '';
    return `<div class="refs"><span class="label">${label}</span><ul>${refs.map((r) => `<li><a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.t)}</a>${r.busca ? ` <span class="muted">→ procure por</span> <code class="inline-code">${esc(r.busca)}</code>` : ''}</li>`).join('')}</ul></div>`;
  }
  function hintsBlock(ex, solved) {
    if (solved || !ex.dicas || !ex.dicas.length) return '';
    return `<div class="hints"><div class="hint-list"></div><div class="row"><button class="btn ghost" data-action="hint-next">Preciso de uma dica (0/${ex.dicas.length})</button><span class="muted small">Usar dica tira só o bônus de primeira tentativa.</span></div></div>`;
  }
  function exemploBody(ex, solved) {
    return `<pre class="code">${highlight(ex.code, ex.lang)}</pre>
      ${ex.output ? `<div><span class="label">Saída no terminal</span><div class="logs">${esc(ex.output)}</div></div>` : ''}
      ${LOCAL && !ex.noExec ? `<div class="exec-box"><div class="row"><button class="btn" data-action="exec-saida" data-id="${ex.id}">Executar no Node</button><span class="muted small">Altere à vontade no Playground.</span></div><div class="exec-out"></div></div>` : ''}
      ${solved ? '' : '<div class="row"><button class="btn primary" data-action="understood">Entendi</button></div>'}`;
  }
  function exerciseCard(ex, n, mode) {
    const solved = mode === 'normal' && !!state.done[ex.id];
    const xp = XP.base[ex.type] + XP.firstTry[ex.type];
    const head = `<div class="card-head"><span class="tag ${ex.type}">${TYPE_LABEL[ex.type]}</span>${ex.nivel ? `<span class="lvl-pill n${ex.nivel}">${LEVEL_LABEL[ex.nivel]}</span>` : ''}${n ? `<span class="muted small mono">#${n}</span>` : ''}${solved ? '<span class="status ok">Concluído</span>' : ''}<span class="xp-tag">${mode === 'review' ? `+${XP.review} XP` : solved || mode === 'practice' ? 'prática' : `até +${xp} XP`}</span></div>`;
    const prompt = ex.prompt ? `<div class="theory">${md(ex.prompt)}</div>` : '';
    let body = '';
    if (ex.type === 'exemplo') body = exemploBody(ex, solved);
    else if (ex.type === 'quiz') body = quizBody(ex, solved);
    else if (ex.type === 'lacuna') body = lacunaBody(ex, solved);
    else if (ex.type === 'saida') body = saidaBody(ex, solved);
    else if (ex.type === 'desafio') body = desafioBody(ex, solved);
    const after = solved ? (ex.type === 'exemplo' ? explainBlock(ex) : `${explainBlock(ex)}${execButton(ex)}<div class="row"><button class="btn ghost" data-action="practice" data-id="${ex.id}">Praticar de novo (sem XP)</button></div>`) : '';
    return `<section class="card ${solved ? 'done' : ''}" id="ex-${ex.id}" data-ex="${ex.id}" data-mode="${mode}">${head}${prompt}${contextoBlock(ex)}${refsBlock(ex.refs)}${body}${hintsBlock(ex, solved)}<div class="fb" aria-live="polite"></div>${after}</section>`;
  }
  function explainBlock(ex, extra = '') {
    if (!ex.explain && !extra) return '';
    return `<div class="explain">${extra}${ex.explain ? `<div class="theory">${md(ex.explain)}</div>` : ''}</div>`;
  }

  function quizBody(ex, solved) {
    const q = `<div class="theory"><p><strong>${inline(ex.q)}</strong></p></div>${ex.code ? `<pre class="code">${highlight(ex.code, ex.lang)}</pre>` : ''}`;
    const opts = ex.options.map((o, i) => `<button class="opt ${solved && i === ex.answer ? 'right' : ''}" data-action="quiz" data-i="${i}" ${solved ? 'disabled' : ''}><span class="letter">${'ABCDEF'[i]}</span><span>${inline(o)}</span></button>`).join('');
    return `${q}<div class="options">${opts}</div>`;
  }

  function lacunaBody(ex, solved) {
    const parts = ex.code.split(/\{\{(\d+)\}\}/);
    let html = '';
    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 0) html += highlight(parts[i], ex.lang);
      else {
        const k = Number(parts[i]);
        const ans = ex.answers[k];
        const w = Math.max(4, ...ans.map((a) => a.length)) + 1;
        html += `<input class="blank ${solved ? 'ok' : ''}" data-blank="${k}" style="width:${w}ch" aria-label="Lacuna ${k + 1}" autocomplete="off" autocapitalize="off" spellcheck="false" ${solved ? `value="${esc(ans[0])}" disabled` : ''}>`;
      }
    }
    return `<div class="code-wrap">${html}</div>${solved ? '' : `<div class="row"><button class="btn primary" data-action="check-lacuna">Verificar</button><span class="muted small">Enter verifica · Tab pula para a próxima lacuna</span></div>`}`;
  }

  function saidaBody(ex, solved) {
    return `<pre class="code">${highlight(ex.code, ex.lang)}</pre>
      <label class="label" for="out-${ex.id}">O que aparece no terminal? Uma saída por linha.</label>
      <textarea class="plain mono" id="out-${ex.id}" rows="${Math.max(3, normLines(ex.answer).length + 1)}" spellcheck="false" ${solved ? 'disabled' : ''}>${solved ? esc(ex.answer) : ''}</textarea>
      ${solved ? '' : '<div class="row"><button class="btn primary" data-action="check-saida">Verificar</button></div>'}`;
  }

  function desafioBody(ex, solved) {
    const draft = state.drafts[ex.id] ?? ex.starter;
    return `<label class="label" for="code-${ex.id}">Seu código</label>
      <textarea class="editor" id="code-${ex.id}" data-editor="${ex.id}" spellcheck="false" rows="${Math.max(10, draft.split('\n').length + 2)}">${esc(draft)}</textarea>
      <div class="row">
        <button class="btn primary" data-action="run">${LOCAL ? 'Rodar testes no Node' : 'Rodar testes'}</button>
        <button class="btn" data-action="hint">Pedir dica ao Claude</button>
        <button class="btn ghost" data-action="reset-code">Restaurar código inicial</button>
        <span class="muted small">Ctrl+Enter roda os testes</span>
      </div>
      <details><summary class="muted small" style="cursor:pointer">Ver os testes</summary><pre class="code">${highlight(ex.tests)}</pre></details>`;
  }

  function revealButton(ex) {
    return `<button class="btn ghost" data-action="reveal">Ver resposta</button>`;
  }

  function handleQuiz(card, btn) {
    const id = card.dataset.ex, mode = card.dataset.mode;
    const ex = EX_INDEX.get(id).ex;
    const i = Number(btn.dataset.i);
    const fb = $('.fb', card);
    if (i === ex.answer) {
      btn.classList.add('right');
      card.querySelectorAll('.opt').forEach((b) => (b.disabled = true));
      const firstTry = isFirstTry(card);
      fb.innerHTML = `<p class="status ok">Correto.</p>${explainBlock(ex)}`;
      onSolved(id, mode, { firstTry, revealed: false, missed: !!card.dataset.missed });
      appendContinue(card, mode);
    } else {
      btn.classList.add('wrong');
      btn.disabled = true;
      card.dataset.missed = '1';
      if (mode === 'normal') recordAttempt(id);
      fb.innerHTML = `<p class="status bad">Não é essa. Tente outra.</p>`;
    }
  }

  function handleLacuna(card) {
    const id = card.dataset.ex, mode = card.dataset.mode;
    const ex = EX_INDEX.get(id).ex;
    const inputs = [...card.querySelectorAll('.blank')];
    let allOk = true;
    for (const inp of inputs) {
      const k = Number(inp.dataset.blank);
      const good = ex.answers[k].some((a) => norm(a) === norm(inp.value));
      inp.classList.toggle('ok', good);
      inp.classList.toggle('bad', !good);
      if (!good) allOk = false;
    }
    const fb = $('.fb', card);
    if (allOk) {
      inputs.forEach((i) => (i.disabled = true));
      card.querySelector('[data-action="check-lacuna"]')?.closest('.row')?.remove();
      fb.innerHTML = `<p class="status ok">Tudo certo.</p>${explainBlock(ex)}`;
      onSolved(id, mode, { firstTry: isFirstTry(card), revealed: false, missed: !!card.dataset.missed });
      appendContinue(card, mode);
    } else {
      card.dataset.missed = String(Number(card.dataset.missed || 0) + 1);
      if (mode === 'normal') recordAttempt(id);
      const wrong = inputs.filter((i) => i.classList.contains('bad')).length;
      fb.innerHTML = `<p class="status bad">${wrong === 1 ? '1 lacuna errada' : `${wrong} lacunas erradas`}.</p>${ex.hint ? `<p class="muted small">Dica: ${inline(ex.hint)}</p>` : ''}${Number(card.dataset.missed) >= 2 ? `<div class="row">${revealButton(ex)}</div>` : ''}`;
      inputs.find((i) => i.classList.contains('bad'))?.focus();
    }
  }

  function handleSaida(card) {
    const id = card.dataset.ex, mode = card.dataset.mode;
    const ex = EX_INDEX.get(id).ex;
    const ta = card.querySelector('textarea');
    const got = normLines(ta.value), want = normLines(ex.answer);
    const good = got.length === want.length && got.every((l, i) => norm(l) === norm(want[i]));
    const fb = $('.fb', card);
    if (good) {
      ta.disabled = true;
      card.querySelector('[data-action="check-saida"]')?.closest('.row')?.remove();
      fb.innerHTML = `<p class="status ok">Exatamente essa saída.</p>${explainBlock(ex)}${execButton(ex)}`;
      onSolved(id, mode, { firstTry: isFirstTry(card), revealed: false, missed: !!card.dataset.missed });
      appendContinue(card, mode);
    } else {
      card.dataset.missed = String(Number(card.dataset.missed || 0) + 1);
      if (mode === 'normal') recordAttempt(id);
      const firstBad = want.findIndex((l, i) => norm(l) !== norm(got[i] ?? ''));
      const where = got.length !== want.length ? `São ${want.length} linhas de saída; você escreveu ${got.length}.` : `A linha ${firstBad + 1} não bate.`;
      fb.innerHTML = `<p class="status bad">Não é essa saída. ${where}</p>${ex.hint ? `<p class="muted small">Dica: ${inline(ex.hint)}</p>` : ''}${Number(card.dataset.missed) >= 2 ? `<div class="row">${revealButton(ex)}</div>` : ''}`;
    }
  }

  async function handleRun(card) {
    const id = card.dataset.ex, mode = card.dataset.mode;
    const ex = EX_INDEX.get(id).ex;
    const ta = card.querySelector('textarea');
    const fb = $('.fb', card);
    const btn = card.querySelector('[data-action="run"]');
    btn.disabled = true;
    fb.innerHTML = '<p class="muted small">Rodando testes…</p>';
    const res = await runTests(ta.value, ex.tests);
    btn.disabled = false;
    const untouched = ta.value.trim() === ex.starter.trim(); // rodar o código inicial não conta como erro
    if (res.fatal) {
      const msg = res.fatal === 'eval' || res.fatal === 'worker'
        ? 'Esta visualização bloqueia a execução de código. Use "Pedir dica ao Claude" para revisar sua solução, ou abra a página em claude.ai.'
        : `Seu código não rodou: ${esc(res.fatal)}`;
      fb.innerHTML = `<p class="status bad">${msg}</p>${res.stderr && res.stderr !== res.fatal ? `<div><span class="label">stderr</span><div class="logs">${esc(res.stderr.slice(0, 4000))}</div></div>` : ''}${logsBlock(res.logs)}`;
      if (untouched) return;
      if (mode === 'normal') recordAttempt(id);
      card.dataset.missed = String(Number(card.dataset.missed || 0) + 1);
      maybeRevealCode(card, ex);
      return;
    }
    const passed = res.results.filter((r) => r.pass).length;
    const list = `<div class="results">${res.results.map((r) => `<div class="${r.pass ? 'pass' : 'fail'}">${r.pass ? '✓' : '✗'} ${esc(r.name)}${r.pass ? '' : ` — ${esc(r.error)}`}</div>`).join('')}</div>`;
    if (passed === res.results.length && passed > 0) {
      fb.innerHTML = `<p class="status ok">${passed}/${passed} testes passando.</p>${list}${logsBlock(res.logs)}${explainBlock(ex)}`;
      onSolved(id, mode, { firstTry: isFirstTry(card), revealed: false, missed: !!card.dataset.missed });
      appendContinue(card, mode);
    } else {
      fb.innerHTML = `<p class="status bad">${passed}/${res.results.length} testes passando.</p>${list}${logsBlock(res.logs)}`;
      if (untouched) return;
      card.dataset.missed = String(Number(card.dataset.missed || 0) + 1);
      if (mode === 'normal') recordAttempt(id);
      maybeRevealCode(card, ex);
    }
  }
  function maybeRevealCode(card, ex) {
    if (Number(card.dataset.missed) >= 3 && ex.solution) $('.fb', card).insertAdjacentHTML('beforeend', `<div class="row">${revealButton(ex)}</div>`);
  }
  function logsBlock(logs) {
    if (!logs || !logs.length) return '';
    return `<div><span class="label">console.log</span><div class="logs">${esc(logs.slice(0, 60).join('\n'))}</div></div>`;
  }

  function handleReveal(card) {
    const id = card.dataset.ex, mode = card.dataset.mode;
    const ex = EX_INDEX.get(id).ex;
    const fb = $('.fb', card);
    let shown = '';
    if (ex.type === 'lacuna') {
      card.querySelectorAll('.blank').forEach((inp) => { inp.value = ex.answers[Number(inp.dataset.blank)][0]; inp.classList.remove('bad'); inp.classList.add('ok'); inp.disabled = true; });
      card.querySelector('[data-action="check-lacuna"]')?.closest('.row')?.remove();
    } else if (ex.type === 'saida') {
      const ta = card.querySelector('textarea'); ta.value = ex.answer; ta.disabled = true;
      card.querySelector('[data-action="check-saida"]')?.closest('.row')?.remove();
    } else if (ex.type === 'desafio') {
      shown = `<span class="label">Solução de referência</span><pre class="code">${highlight(ex.solution)}</pre>`;
    }
    fb.innerHTML = `<p class="status bad">Resposta revelada. Esse exercício vai para a Revisar.</p>${explainBlock(ex, shown)}${execButton(ex)}`;
    if (mode === 'review') {
      state.review = state.review.filter((x) => x !== id);
      state.review.push(id); // volta para o fim da fila
      reviewPos = Math.max(0, reviewPos - 1);
      save(); renderChrome();
    } else onSolved(id, mode, { firstTry: false, revealed: true });
    appendContinue(card, mode);
  }

  function execButton(ex) {
    if (!LOCAL || ex.type !== 'saida' || ex.noExec) return '';
    return `<div class="exec-box"><div class="row"><button class="btn" data-action="exec-saida" data-id="${ex.id}">Executar no Node e conferir</button></div><div class="exec-out"></div></div>`;
  }
  function execOutput(r) {
    const parts = [];
    if (r.stdout) parts.push(`<span class="label">stdout</span><div class="logs">${esc(r.stdout.slice(0, 8000))}</div>`);
    if (r.stderr) parts.push(`<span class="label">stderr</span><div class="logs" style="color:var(--bad)">${esc(r.stderr.slice(0, 8000))}</div>`);
    if (!r.stdout && !r.stderr) parts.push('<span class="muted small">Sem saída.</span>');
    parts.push(`<span class="muted small mono">${r.killed ? 'interrompido por tempo (8 s)' : `código de saída ${r.exitCode}`} · ${r.ms} ms · Node ${esc(remote.node || '')}</span>`);
    return `<div style="display:flex;flex-direction:column;gap:6px">${parts.join('')}</div>`;
  }
  async function handleExecSaida(btn) {
    const ex = EX_INDEX.get(btn.dataset.id).ex;
    const out = btn.closest('.exec-box').querySelector('.exec-out');
    btn.disabled = true;
    out.innerHTML = '<p class="muted small">Executando…</p>';
    try {
      const lang = ex.lang === 'cjs' || (/\brequire\(/.test(ex.run || ex.code) && !/\bimport\s/.test(ex.run || ex.code)) ? 'cjs' : 'mjs';
      const r = await api('/api/exec', { method: 'POST', body: JSON.stringify({ code: ex.run || ex.code, lang, args: ex.argv || [], env: ex.env || {}, files: ex.files || {} }) });
      out.innerHTML = execOutput(r);
    } catch (err) {
      out.innerHTML = `<p class="status bad">Falhou: ${esc(err.message)}</p>`;
    } finally { btn.disabled = false; }
  }

  function appendContinue(card, mode) {
    if (mode === 'review') {
      $('.fb', card).insertAdjacentHTML('beforeend', '<div class="row"><button class="btn primary" data-action="next-review">Próximo item</button></div>');
      return;
    }
    const next = card.nextElementSibling;
    if (next && next.matches('section.card')) {
      $('.fb', card).insertAdjacentHTML('beforeend', '<div class="row"><button class="btn" data-action="scroll-next">Próximo exercício</button></div>');
    }
  }

  async function handleHint(card) {
    const id = card.dataset.ex;
    const { ex, lesson } = EX_INDEX.get(id);
    const ta = card.querySelector('textarea');
    const fb = $('.fb', card);
    const prompt = `Você é um mentor de Node.js ajudando um desenvolvedor fullstack brasileiro que está estudando Node a fundo. Responda em português do Brasil.

Lição: ${lesson.title}
Enunciado do desafio:
${ex.prompt}

Testes que o código precisa passar:
${ex.tests}

Código atual do aluno:
${ta.value}

Dê UMA dica curta (no máximo 5 frases) que aponte o próximo passo ou o erro principal. Não escreva a solução completa nem mais que 3 linhas de código. Se o código já parece correto, diga o que conferir.`;
    const sample = await getSample();
    if (!sample) { promptModal('Pedir dica ao Claude', prompt); return; }
    const btn = card.querySelector('[data-action="hint"]');
    btn.disabled = true;
    fb.innerHTML = '<div class="explain"><span class="label">Dica do Claude</span><div class="theory" data-hint>Pensando…</div></div>';
    const target = fb.querySelector('[data-hint]');
    try {
      const res = await sample(prompt, { modelTier: 'quick', onText: ({ text }) => { target.innerHTML = md(text); } });
      target.innerHTML = md(res.text);
    } catch (err) {
      target.textContent = sampleError(err);
    } finally { btn.disabled = false; }
  }

  // ───────────────────────── Projeto ─────────────────────────
  function viewProject(mid) {
    const m = MODULES.find((x) => x.id === mid);
    if (!m || !m.project) return viewDashboard();
    if (!isUnlocked(m)) return viewModule(m.id);
    const p = m.project;
    const ps = state.projects[p.id] || {};
    const checks = ps.checks || {};
    const allChecked = p.requirements.every((_, i) => checks[i]);
    return `
      <div class="crumbs"><a href="#painel">Painel</a><span>/</span><a href="#${m.id}">Módulo ${m.num}</a><span>/</span><span>Projeto</span></div>
      <div class="head"><h1>Projeto: ${esc(p.title)}</h1><p class="lede">Feito no seu computador, com Node instalado. Quando terminar, cole o código abaixo e peça a revisão.</p></div>
      ${ps.done ? `<div class="card done"><p class="status ok">Projeto entregue${ps.by === 'claude' ? ' e aprovado pelo Claude' : ''}.</p></div>` : ''}
      <div class="card"><div class="card-head"><span class="tag">enunciado</span><span class="xp-tag">+${XP.projectClaude} XP com aprovação</span></div><div class="theory">${md(p.brief)}</div></div>
      ${p.starter ? `<div class="card"><h3>Estrutura sugerida</h3><pre class="code">${highlight(p.starter, p.starterLang || 'text')}</pre></div>` : ''}
      <div class="card"><h3>Requisitos</h3><div class="checklist">${p.requirements.map((r, i) => `<label><input type="checkbox" id="req-${p.id}-${i}" data-action="req" data-pid="${p.id}" data-i="${i}" ${checks[i] ? 'checked' : ''}><span>${inline(r)}</span></label>`).join('')}</div></div>
      ${p.stretch && p.stretch.length ? `<div class="card"><h3>Se quiser ir além</h3><div class="theory"><ul>${p.stretch.map((s) => `<li>${inline(s)}</li>`).join('')}</ul></div></div>` : ''}
      <div class="card">
        <h3>Entrega</h3>
        <label class="label" for="proj-${p.id}">Cole os arquivos principais. Separe cada um com uma linha <code class="inline-code">// arquivo: caminho/nome.js</code></label>
        <textarea class="editor" id="proj-${p.id}" data-proj="${p.id}" rows="16" spellcheck="false" placeholder="// arquivo: src/index.js">${esc(ps.code || '')}</textarea>
        <div class="row">
          <button class="btn primary" data-action="review-project" data-mid="${m.id}">${LOCAL ? 'Gerar prompt de revisão para o Claude' : 'Pedir revisão ao Claude'}</button>
          <button class="btn" data-action="self-complete" data-mid="${m.id}" ${allChecked && !ps.done ? '' : 'disabled'} title="Marque todos os requisitos para liberar">Marcar como feito (+${XP.projectSelf} XP)</button>
        </div>
        <div class="proj-fb" aria-live="polite">${ps.feedback ? feedbackHtml(ps.feedback) : ''}</div>
      </div>`;
  }
  function feedbackHtml(f) {
    const probs = (f.problemas || []).map((p) => `<li><span class="sev ${esc(p.gravidade)}">${esc(p.gravidade)}</span> ${inline(p.descricao)}${p.sugestao ? `<br><span class="muted small">${inline(p.sugestao)}</span>` : ''}</li>`).join('');
    return `<div class="feedback">
      <div class="card-head"><span class="status ${f.aprovado ? 'ok' : 'bad'}">${f.aprovado ? 'Aprovado' : 'Ainda não aprovado'}</span><span class="xp-tag">nota ${esc(f.nota)}/10</span></div>
      <p>${inline(f.resumo || '')}</p>
      ${(f.pontos_fortes || []).length ? `<div><span class="label">Pontos fortes</span><div class="theory"><ul>${f.pontos_fortes.map((s) => `<li>${inline(s)}</li>`).join('')}</ul></div></div>` : ''}
      ${probs ? `<div><span class="label">O que corrigir</span><div class="theory"><ul>${probs}</ul></div></div>` : ''}
      ${f.proximo_passo ? `<div class="callout">${inline(f.proximo_passo)}</div>` : ''}
    </div>`;
  }
  async function handleReviewProject(btn) {
    const m = MODULES.find((x) => x.id === btn.dataset.mid);
    const p = m.project;
    const ta = document.getElementById(`proj-${p.id}`);
    const out = btn.closest('.card').querySelector('.proj-fb');
    const code = ta.value.trim();
    if (code.length < 40) { out.innerHTML = '<p class="status bad">Cole o código do projeto antes de pedir a revisão.</p>'; return; }
    const prompt = `Você é um revisor sênior de Node.js corrigindo o projeto de um desenvolvedor fullstack brasileiro que está aprofundando Node.js. Seja rigoroso e específico, como num code review de PR. Responda em português do Brasil.

Módulo ${m.num}: ${m.title}
Projeto: ${p.title}

Enunciado:
${p.brief}

Requisitos obrigatórios:
${p.requirements.map((r, i) => `${i + 1}. ${r}`).join('\n')}

Código entregue:
<<<CODIGO
${code.slice(0, 60000)}
CODIGO>>>

Regras:
- Aprove somente se TODOS os requisitos obrigatórios forem atendidos e não houver bug grave.
- Aponte problemas de corretude, tratamento de erros, uso das APIs do Node e legibilidade.
- Não reescreva o projeto. Sugestões curtas, com no máximo 4 linhas de código cada.

Responda SOMENTE com JSON válido neste formato:
{"aprovado": true|false, "nota": número de 0 a 10, "resumo": "2 frases", "pontos_fortes": ["..."], "problemas": [{"gravidade": "alta"|"media"|"baixa", "descricao": "...", "sugestao": "..."}], "proximo_passo": "uma frase"}`;
    const apply = (f) => {
      const ps = state.projects[p.id] = state.projects[p.id] || {};
      ps.code = code;
      ps.feedback = f;
      ps.reviews = (ps.reviews || 0) + 1;
      if (f && f.aprovado && !ps.done) {
        ps.done = true; ps.by = 'claude'; ps.at = Date.now();
        award(XP.projectClaude, 'projeto aprovado');
        checkModule(m);
        checkAchievements();
      }
      save();
      out.innerHTML = feedbackHtml(f);
      renderChrome();
    };
    const sample = await getSample();
    if (!sample) { promptModal('Revisão do projeto pelo Claude', prompt, { acceptJson: apply }); return; }
    btn.disabled = true;
    out.innerHTML = '<p class="muted small">O Claude está revisando seu código…</p>';
    try {
      apply(await sample.json(prompt, { modelTier: 'complex' }));
    } catch (err) {
      out.innerHTML = `<p class="status bad">${sampleError(err)}</p>`;
    } finally { btn.disabled = false; }
  }
  function handleSelfComplete(btn) {
    const m = MODULES.find((x) => x.id === btn.dataset.mid);
    const p = m.project;
    const ps = state.projects[p.id] = state.projects[p.id] || {};
    if (ps.done) return;
    ps.done = true; ps.by = 'self'; ps.at = Date.now();
    ps.code = document.getElementById(`proj-${p.id}`).value;
    award(XP.projectSelf, 'projeto entregue');
    checkModule(m); checkAchievements(); save(); render();
  }

  // ───────────────────────── Revisar / Conquistas / Ajustes ─────────────────────────
  let reviewPos = 0;
  function viewReview() {
    const items = state.review.filter((id) => EX_INDEX.has(id));
    if (!items.length) {
      return `<div class="head"><h1>Revisar</h1><p class="lede">Aqui voltam os exercícios que você errou ou cuja resposta você revelou. Cada acerto na revisão vale +${XP.review} XP e tira o item da fila.</p></div>
        <div class="card"><p>Fila vazia. ${state.reviewCleared ? `Você já resolveu ${state.reviewCleared} ${state.reviewCleared === 1 ? 'item' : 'itens'} da revisão.` : ''}</p></div>`;
    }
    if (reviewPos >= items.length) reviewPos = 0;
    const id = items[reviewPos];
    const { ex, lesson, module } = EX_INDEX.get(id);
    return `<div class="head"><h1>Revisar</h1><p class="lede">${items.length} ${items.length === 1 ? 'item' : 'itens'} na fila. Item ${reviewPos + 1}: lição ${module.num}.${module.lessons.indexOf(lesson) + 1}, ${esc(lesson.title)}.</p></div>
      ${exerciseCard(ex, null, 'review')}
      <div class="row"><button class="btn ghost" data-action="skip-review">Pular por agora</button><a class="btn ghost" href="#${lesson.id}">Reler a teoria da lição</a></div>`;
  }
  function achCard(a) {
    const got = state.achievements[a.id];
    return `<div class="ach ${got ? 'got' : ''}"><span class="ic">${esc(a.code)}</span><span><strong class="name">${inline(a.name)}</strong><br><span class="muted small">${esc(a.desc)}${got ? ` · ${new Date(got).toLocaleDateString('pt-BR')}` : ''}</span></span></div>`;
  }
  function viewAchievements() {
    const got = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).length;
    const rows = LEVELS.map((t, i) => {
      const n = i + 1, li = levelInfo();
      return `<div class="lesson-row" style="${n === li.n ? 'border-color:var(--xp)' : ''}"><span class="lvl-badge" style="${n > li.n ? 'opacity:.4' : ''}">Nv ${n}</span><span class="${n > li.n ? 'muted' : ''}">${esc(t)}</span><span class="meta">${threshold(n)} XP</span></div>`;
    }).join('');
    return `<div class="head"><h1>Conquistas</h1><p class="lede">${got} de ${ACHIEVEMENTS.length} desbloqueadas.</p></div>
      <div class="grid two">${ACHIEVEMENTS.map(achCard).join('')}</div>
      <div class="head"><h2>Níveis</h2></div><div class="list">${rows}</div>
      <div class="card"><h3>Como o XP funciona</h3><div class="theory"><ul>
        <li>Quiz: ${XP.base.quiz} XP (+${XP.firstTry.quiz} de primeira). Lacuna e prever saída: ${XP.base.lacuna} XP (+${XP.firstTry.lacuna}). Desafio: ${XP.base.desafio} XP (+${XP.firstTry.desafio}).</li>
        <li>Lição concluída: +${XP.lessonBonus} XP (+10 se for perfeita). Módulo concluído: +${XP.moduleBonus} XP.</li>
        <li>Projeto aprovado pelo Claude: +${XP.projectClaude} XP. Marcado por você: +${XP.projectSelf} XP.</li>
        <li>Revelar a resposta não dá XP e manda o exercício para a Revisar.</li>
      </ul></div></div>`;
  }
  function viewSettings() {
    return `<div class="head"><h1>Ajustes</h1></div>
      <div class="card">
        <h3>Estudo</h3>
        <div class="checklist"><label><input type="checkbox" id="set-free" data-action="set-free" ${state.settings.freeMode ? 'checked' : ''}><span><strong>Modo livre</strong><br><span class="muted small">Libera todos os módulos sem exigir ${Math.round(UNLOCK_PCT * 100)}% do anterior.</span></span></label></div>
        <div class="row"><label class="label" for="set-goal">Meta diária de XP</label><input id="set-goal" type="number" min="10" max="500" step="10" value="${state.settings.dailyGoal}" style="width:90px;padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--ink);font:inherit"><button class="btn" data-action="set-goal">Salvar meta</button></div>
      </div>
      <div class="card">
        <h3>Backup do progresso</h3>
        <p class="muted small">${esc(syncLabel())}</p>
        <div class="row"><button class="btn" data-action="export">Copiar backup</button><button class="btn" data-action="import">Restaurar backup</button></div>
      </div>
      <div class="card">
        <h3>Recomeçar do zero</h3>
        <p class="muted small">Apaga XP, exercícios, conquistas e projetos.</p>
        <div class="row"><button class="btn" data-action="reset-all">Apagar progresso</button></div>
      </div>`;
  }

  // ───────────────────────── Playground ─────────────────────────
  const PLAYGROUND_START = `import { readdir } from 'node:fs/promises';
import os from 'node:os';

console.log('Node', process.version, 'em', os.platform(), os.arch());
console.log('Arquivos na pasta de execução:', await readdir('.'));
console.log('argv:', process.argv.slice(2));
`;
  function viewPlayground() {
    if (!LOCAL) return `<div class="head"><h1>Playground</h1></div><div class="card"><p>O Playground executa código no Node de verdade e só existe na versão local da trilha.</p></div>`;
    const pg = state.drafts.__playground || { code: PLAYGROUND_START, lang: 'mjs', args: '' };
    return `<div class="head"><h1>Playground</h1><p class="lede">Rode qualquer código no Node ${esc(remote.node || '')} da sua máquina. Cada execução acontece numa pasta temporária, apagada no fim, e pode importar pacotes instalados no projeto (express, zod).</p></div>
      <div class="card">
        <div class="row">
          <label class="label" for="pg-lang">Formato</label>
          <select id="pg-lang" style="padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--ink);font:inherit">
            <option value="mjs" ${pg.lang === 'mjs' ? 'selected' : ''}>ESM (.mjs)</option>
            <option value="cjs" ${pg.lang === 'cjs' ? 'selected' : ''}>CommonJS (.cjs)</option>
          </select>
          <label class="label" for="pg-args">Argumentos</label>
          <input id="pg-args" value="${esc(pg.args)}" placeholder="--porta 3000 arquivo.txt" spellcheck="false" style="flex:1;min-width:180px;padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--ink);font-family:var(--font-mono);font-size:13px">
        </div>
        <textarea class="editor" id="pg-code" data-playground="1" spellcheck="false" rows="18">${esc(pg.code)}</textarea>
        <div class="row"><button class="btn primary" data-action="pg-run">Executar</button><button class="btn ghost" data-action="pg-reset">Restaurar exemplo</button><span class="muted small">Ctrl+Enter executa · limite de 8 s por execução</span></div>
        <div class="pg-out" aria-live="polite"></div>
      </div>`;
  }
  function playgroundState() {
    return { code: $('#pg-code').value, lang: $('#pg-lang').value, args: $('#pg-args').value };
  }
  async function handlePlaygroundRun() {
    const pg = playgroundState();
    state.drafts.__playground = pg; save();
    const out = $('.pg-out');
    const btn = $('[data-action="pg-run"]');
    btn.disabled = true;
    out.innerHTML = '<p class="muted small">Executando…</p>';
    try {
      const args = pg.args.match(/"[^"]*"|'[^']*'|\S+/g)?.map((a) => a.replace(/^["']|["']$/g, '')) || [];
      out.innerHTML = execOutput(await api('/api/exec', { method: 'POST', body: JSON.stringify({ code: pg.code, lang: pg.lang, args }) }));
    } catch (err) {
      out.innerHTML = `<p class="status bad">Falhou: ${esc(err.message)}</p>`;
    } finally { btn.disabled = false; }
  }

  // ───────────────────────── Claude sem integração: prompt copiável ─────────────────────────
  function promptModal(title, prompt, { acceptJson = null } = {}) {
    modal(`<h3>${esc(title)}</h3>
      <p class="muted small">A integração com o Claude só funciona na versão hospedada em claude.ai. Aqui, copie o prompt abaixo e cole numa conversa com o Claude${acceptJson ? '. Depois cole a resposta dele no segundo campo para registrar a revisão' : ''}.</p>
      <textarea class="plain mono" id="prompt-text" rows="8" readonly>${esc(prompt)}</textarea>
      <div class="row"><button class="btn primary" data-action="copy-prompt">Copiar prompt</button><span class="small copy-fb muted"></span></div>
      ${acceptJson ? `<label class="label" for="prompt-answer">Resposta do Claude (o JSON)</label><textarea class="plain mono" id="prompt-answer" rows="6" placeholder='{"aprovado": true, ...}'></textarea><p class="small answer-fb"></p>` : ''}
      <div class="row">${acceptJson ? '<button class="btn primary" data-action="accept-answer">Registrar revisão</button>' : ''}<button class="btn" data-action="close-modal">Fechar</button></div>`);
    modalAccept = acceptJson;
    $('.modal').style.maxWidth = '640px';
  }
  let modalAccept = null;

  // ───────────────────────── Editores ─────────────────────────
  function mountEditors(root) {
    root.querySelectorAll('textarea.editor').forEach((ta) => {
      ta.addEventListener('keydown', (e) => {
        if (e.key === 'Tab' && !e.shiftKey) {
          e.preventDefault();
          const s = ta.selectionStart, end = ta.selectionEnd;
          ta.value = ta.value.slice(0, s) + '  ' + ta.value.slice(end);
          ta.selectionStart = ta.selectionEnd = s + 2;
          ta.dispatchEvent(new Event('input'));
        } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
          const card = ta.closest('[data-ex]');
          if (card) { e.preventDefault(); handleRun(card); }
          else if (ta.dataset.playground) { e.preventDefault(); handlePlaygroundRun(); }
        }
      });
      let t;
      ta.addEventListener('input', () => {
        clearTimeout(t);
        t = setTimeout(() => {
          if (ta.dataset.editor) state.drafts[ta.dataset.editor] = ta.value;
          if (ta.dataset.playground) state.drafts.__playground = playgroundState();
          if (ta.dataset.proj) { const ps = state.projects[ta.dataset.proj] = state.projects[ta.dataset.proj] || {}; ps.code = ta.value; }
          save();
        }, 600);
      });
    });
    root.querySelectorAll('.blank').forEach((inp) => {
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); handleLacuna(inp.closest('[data-ex]')); } });
    });
  }

  // ───────────────────────── Eventos ─────────────────────────
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    const card = el.closest('[data-ex]');
    if (action === 'close-modal') { if (e.target === el || el.tagName === 'BUTTON') closeModal(); return; }
    if (action === 'menu') { $('#sidebar').classList.toggle('open'); return; }
    if (action === 'quiz') return handleQuiz(card, el);
    if (action === 'check-lacuna') return handleLacuna(card);
    if (action === 'check-saida') return handleSaida(card);
    if (action === 'run') return handleRun(card);
    if (action === 'hint') return handleHint(card);
    if (action === 'reveal') return handleReveal(card);
    if (action === 'reset-code') {
      const ex = EX_INDEX.get(card.dataset.ex).ex;
      card.querySelector('textarea').value = ex.starter;
      delete state.drafts[ex.id]; save();
      return;
    }
    if (action === 'practice') {
      const id = el.dataset.id;
      practice.add(id);
      const { ex } = EX_INDEX.get(id);
      const old = document.getElementById(`ex-${id}`);
      const n = old.querySelector('.mono')?.textContent.replace('#', '');
      delete state.drafts[id];
      old.outerHTML = exerciseCard(ex, Number(n) || null, 'practice');
      mountEditors(document.getElementById(`ex-${id}`));
      return;
    }
    if (action === 'scroll-next') { card.nextElementSibling?.scrollIntoView({ behavior: 'smooth', block: 'start' }); card.nextElementSibling?.querySelector('input, textarea, button')?.focus({ preventScroll: true }); return; }
    if (action === 'next-review' || action === 'skip-review') { if (action === 'skip-review') reviewPos++; render(); return; }
    if (action === 'review-project') return handleReviewProject(el);
    if (action === 'exec-saida') return handleExecSaida(el);
    if (action === 'understood') {
      el.closest('.row').remove();
      $('.fb', card).innerHTML = `<p class="status ok">Ótimo. Siga para o próximo.</p>${explainBlock(EX_INDEX.get(card.dataset.ex).ex)}`;
      onSolved(card.dataset.ex, card.dataset.mode, { firstTry: true, revealed: false });
      appendContinue(card, card.dataset.mode);
      return;
    }
    if (action === 'hint-next') {
      const ex = EX_INDEX.get(card.dataset.ex).ex;
      const list = card.querySelector('.hint-list');
      const shown = list.children.length;
      if (shown < ex.dicas.length) {
        list.insertAdjacentHTML('beforeend', `<div class="hint"><strong>Dica ${shown + 1}:</strong> ${inline(ex.dicas[shown])}</div>`);
        card.dataset.hinted = '1';
      }
      const n = list.children.length;
      if (n >= ex.dicas.length) el.remove(); else el.textContent = `Preciso de outra dica (${n}/${ex.dicas.length})`;
      return;
    }
    if (action === 'pg-run') return handlePlaygroundRun();
    if (action === 'pg-reset') { $('#pg-code').value = PLAYGROUND_START; delete state.drafts.__playground; save(); return; }
    if (action === 'copy-prompt') {
      const fbc = $('.copy-fb');
      try { await navigator.clipboard.writeText($('#prompt-text').value); fbc.textContent = 'Copiado.'; }
      catch { $('#prompt-text').select(); fbc.textContent = 'Selecionei o texto: use Ctrl+C.'; }
      return;
    }
    if (action === 'accept-answer') {
      const raw = $('#prompt-answer').value;
      const json = raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1);
      try {
        const f = JSON.parse(json);
        if (typeof f.aprovado !== 'boolean') throw new Error();
        const fn = modalAccept; closeModal(); fn(f);
      } catch { $('.answer-fb').textContent = 'Não achei um JSON válido com o campo "aprovado". Cole a resposta inteira do Claude.'; }
      return;
    }
    if (action === 'self-complete') return handleSelfComplete(el);
    if (action === 'export') {
      try { await navigator.clipboard.writeText(JSON.stringify(state)); toast('Backup copiado. Guarde num arquivo .json.'); }
      catch { modal(`<h3>Backup</h3><p class="muted small">Copie o texto abaixo.</p><textarea class="plain mono" rows="8" readonly>${esc(JSON.stringify(state))}</textarea><div class="row"><button class="btn" data-action="close-modal">Fechar</button></div>`); }
      return;
    }
    if (action === 'import') {
      modal(`<h3>Restaurar backup</h3><label class="label" for="imp">Cole o conteúdo do backup</label><textarea class="plain mono" id="imp" rows="8"></textarea><p class="small fb-imp"></p><div class="row"><button class="btn primary" data-action="do-import">Restaurar</button><button class="btn" data-action="close-modal">Cancelar</button></div>`);
      return;
    }
    if (action === 'do-import') {
      try { const s = migrate(JSON.parse($('#imp').value)); if (typeof s.xp !== 'number') throw new Error(); state = s; save(); closeModal(); render(); toast('Progresso restaurado'); }
      catch { $('.fb-imp').textContent = 'Esse texto não é um backup válido.'; }
      return;
    }
    if (action === 'reset-all') {
      modal(`<h3>Apagar todo o progresso?</h3><p class="muted">Isso zera XP, exercícios, conquistas e projetos. Não dá para desfazer, a não ser com um backup.</p><div class="row"><button class="btn" data-action="close-modal">Cancelar</button><button class="btn primary" data-action="do-reset" style="background:var(--bad);border-color:var(--bad)">Apagar</button></div>`);
      return;
    }
    if (action === 'do-reset') { const settings = state.settings; state = defaultState(); state.settings = settings; save(); closeModal(); render(); return; }
    if (action === 'set-goal') {
      const v = Math.max(10, Math.min(500, Number($('#set-goal').value) || 60));
      state.settings.dailyGoal = v; save(); renderChrome(); toast(`Meta diária: ${v} XP`); return;
    }
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.action === 'req') {
      const ps = state.projects[el.dataset.pid] = state.projects[el.dataset.pid] || {};
      ps.checks = ps.checks || {};
      ps.checks[el.dataset.i] = el.checked;
      save();
      const card = el.closest('.content');
      const m = MODULES.find((x) => x.project && x.project.id === el.dataset.pid);
      const all = m.project.requirements.every((_, i) => ps.checks[i]);
      const b = card.querySelector('[data-action="self-complete"]');
      if (b) b.disabled = !all || !!ps.done;
    }
    if (el.dataset.action === 'set-free') { state.settings.freeMode = el.checked; save(); renderChrome(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModal(); $('#sidebar').classList.remove('open'); } });
  window.addEventListener('hashchange', () => { closeModal(); render(); });

  render();
  setTimeout(initRemote, 0);
})();
