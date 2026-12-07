// Marcação em texto: escape, realce de sintaxe e o markdown mínimo da v1.
// Devolve HTML como string e não toca no DOM, para rodar também nos testes em Node.

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

// ───────────────────────── Realce de sintaxe ─────────────────────────
const KW = new Set('const let var function return if else for while do switch case break continue new class extends super this import from export default async await try catch finally throw typeof instanceof in of null undefined true false yield delete void static get set'.split(' '));
// TypeScript: as palavras dos tipos, que o editor também pinta. Elas também servem de nome, e aí ficam sem cor, como
// no editor: propriedade (depois de ponto, `ex.type`, ou antes de `:`/`?:`, `{ type: 'x' }`), nome declarado
// (`const type`, `function is`) ou parâmetro e variável em uso (antes de `=`, `,` ou `)`: `f(type)`, `(a, is = 2)`).
const KW_TS = new Set('type interface enum implements namespace declare abstract private protected public readonly override keyof infer is asserts unique as satisfies'.split(' '));
const DECLARA_ANTES = /\b(?:const|let|var|function)\s+$/;
const NOME_DEPOIS = /^\s*(?:\??:|=|,|\))/;
const comoPalavraTs = (src: string, inicio: number, fim: number): boolean =>
  src[inicio - 1] !== '.' && !NOME_DEPOIS.test(src.slice(fim)) && !DECLARA_ANTES.test(src.slice(Math.max(0, inicio - 16), inicio));
const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`|\b\d[\d_.]*n?\b|\b[A-Za-z_$][\w$]*\b)/gm;

export function highlight(src: string, lang = 'js'): string {
  if (lang === 'sh' || lang === 'bash') return highlightShell(src);
  if (lang === 'text' || lang === 'json' || lang === 'sql') return lang === 'sql' ? highlightSQL(src) : esc(src);
  if (lang === 'css') return highlightCSS(src);
  if (lang === 'html') return highlightHTML(src);
  const ts = lang === 'ts' || lang === 'tsx';
  let out = '', last = 0;
  src.replace(TOKEN, (m: string, _g: string, offset: number) => {
    out += esc(src.slice(last, offset));
    last = offset + m.length;
    const after = src.slice(last).match(/^\s*\(/);
    const palavraTs = ts && KW_TS.has(m) && comoPalavraTs(src, offset, last);
    if (m.startsWith('//') || m.startsWith('/*')) out += `<span class="tk-c">${esc(m)}</span>`;
    else if (/^['"`]/.test(m)) out += `<span class="tk-s">${esc(m)}</span>`;
    else if (/^\d/.test(m)) out += `<span class="tk-n">${esc(m)}</span>`;
    else if (KW.has(m) || palavraTs) out += `<span class="tk-k">${esc(m)}</span>`;
    else if (after) out += `<span class="tk-f">${esc(m)}</span>`;
    else out += esc(m);
    return m;
  });
  return out + esc(src.slice(last));
}

/** Quantas linhas um <pre> com este código mostra: o \n do fim não abre linha nova. */
export const linhasDoBloco = (src: string): number => src.replace(/\n$/, '').split('\n').length;

function highlightShell(src: string): string {
  return src.split('\n').map((line) => {
    if (/^\s*#/.test(line)) return `<span class="tk-c">${esc(line)}</span>`;
    return esc(line).replace(/^(\s*\$?\s*)(\S+)/, (_all, p: string, cmd: string) => `${p}<span class="tk-f">${cmd}</span>`);
  }).join('\n');
}

const span = (cls: string, s: string) => `<span class="${cls}">${esc(s)}</span>`;

// CSS: comentário, texto, @regra, função (rgb, var), propriedade (nome seguido de `:` que termina em `;` ou `}`,
// e não em `{` como `a:hover {`), !important, número com unidade e cor #hex. Os demais nomes saem inteiros e sem cor.
// A lacuna realça pedaços soltos do código, então nada aqui depende do que veio antes.
const CSS_TOKEN = /(\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(@-?[A-Za-z][\w-]*)|(-?-?[A-Za-z_][\w-]*)(?=\()|(-?-?[A-Za-z_][\w-]*)(?=\s*:[^{};]*(?:[;}]|$))|(!\s*important\b)|((?<![\w#.-])-?(?:\d+\.?\d*|\.\d+)(?:%|[A-Za-z]+)?)|(#[0-9A-Fa-f]{3,8}\b)|(-?-?[A-Za-z_][\w-]*)/g;

function highlightCSS(src: string): string {
  let out = '', last = 0;
  for (const m of src.matchAll(CSS_TOKEN)) {
    out += esc(src.slice(last, m.index));
    last = m.index + m[0].length;
    const [t, com, str, regra, fn, prop, imp, num, hex] = m;
    if (com) out += span('tk-c', t);
    else if (str) out += span('tk-s', t);
    else if (regra || imp || prop) out += span('tk-k', t);
    else if (fn) out += span('tk-f', t);
    else if (num || hex) out += span('tk-n', t);
    else out += esc(t);
  }
  return out + esc(src.slice(last));
}

// HTML: comentário, nome da tag, atributos (nome e valor) e o conteúdo de <style> e <script> com o realce deles.
// Tag sem fechar (num pedaço de lacuna) sai como texto a partir do ponto em que o padrão para de casar.
const HTML_TAG = /<!--[\s\S]*?(?:-->|$)|<(\/?)([A-Za-z][\w:-]*|!doctype\b)((?:[^<>"']|"[^"]*"|'[^']*')*)(\/?>)?/gi;
const HTML_ATRIBUTO = /("[^"]*"|'[^']*')|(=)|([^\s"'=\/>]+)/g;

function atributosHTML(s: string): string {
  let out = '', last = 0, valor = false;
  for (const m of s.matchAll(HTML_ATRIBUTO)) {
    out += esc(s.slice(last, m.index));
    last = m.index + m[0].length;
    const [t, aspas, igual] = m;
    if (igual) { out += esc(t); valor = true; continue; }
    out += span(aspas || valor ? 'tk-s' : 'tk-f', t);
    valor = false;
  }
  return out + esc(s.slice(last));
}

function highlightHTML(src: string): string {
  let out = '', last = 0;
  const tag = new RegExp(HTML_TAG); // lastIndex próprio: o laço pula o conteúdo de <style> e <script>
  for (let m = tag.exec(src); m; m = tag.exec(src)) {
    out += esc(src.slice(last, m.index));
    last = m.index + m[0].length;
    const [t, barra, nome, attrs = '', fim = ''] = m;
    if (nome === undefined) { out += span('tk-c', t); continue; }
    out += esc('<' + barra) + span('tk-k', nome) + atributosHTML(attrs) + esc(fim);
    const embutido = !barra && fim === '>' && /^(script|style)$/i.test(nome) ? nome.toLowerCase() : null;
    if (!embutido) continue;
    const ate = src.slice(last).search(new RegExp(`</${embutido}`, 'i'));
    const corpo = ate < 0 ? src.slice(last) : src.slice(last, last + ate);
    out += highlight(corpo, embutido === 'style' ? 'css' : 'js');
    last += corpo.length;
    tag.lastIndex = last;
  }
  return out + esc(src.slice(last));
}

function highlightSQL(src: string): string {
  const kws = /\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|PRIMARY|KEY|REFERENCES|NOT|NULL|DEFAULT|JOIN|LEFT|INNER|ON|ORDER|BY|LIMIT|OFFSET|RETURNING|AND|OR|BEGIN|COMMIT|ROLLBACK|INDEX|UNIQUE|SERIAL|TEXT|INTEGER|TIMESTAMPTZ|NOW|GROUP|HAVING|COUNT|AS)\b/g;
  return esc(src).replace(kws, '<span class="tk-k">$1</span>');
}

// ───────────────────────── Markdown mínimo ─────────────────────────
export function inline(s: string): string {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
}

export function md(src: string | null | undefined): string {
  if (!src) return '';
  const lines = src.replace(/\r/g, '').split('\n');
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const fence = line.match(/^```(\w*)/);
    if (fence) {
      const lang = fence[1] || 'js';
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
      i++;
      out.push(`<pre class="code">${highlight(buf.join('\n'), lang)}</pre>`);
      continue;
    }
    if (/^\s*[-*] /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*] /.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*] /, ''));
      out.push(`<ul>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</ul>`);
      continue;
    }
    if (line.startsWith('> ')) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) buf.push(lines[i++].slice(2));
      out.push(`<div class="callout">${inline(buf.join(' '))}</div>`);
      continue;
    }
    if (/^\s*\|/.test(line)) {
      const rows: string[] = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = (r: string) => r.trim().replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
      const body = rows.filter((r) => !/^\s*\|[\s:|-]+\|\s*$/.test(r));
      const [head, ...rest] = body;
      out.push(`<div style="overflow-x:auto"><table class="md-table"><thead><tr>${cells(head).map((h) => `<th>${inline(h)}</th>`).join('')}</tr></thead><tbody>${rest.map((r) => `<tr>${cells(r).map((d) => `<td>${inline(d)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^### /.test(line)) { out.push(`<h3>${inline(line.slice(4))}</h3>`); i++; continue; }
    if (!line.trim()) { i++; continue; }
    const buf: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^```|^\s*[-*] |^> |^### |^\s*\|/.test(lines[i])) buf.push(lines[i++]);
    out.push(`<p>${inline(buf.join(' '))}</p>`);
  }
  return out.join('');
}
