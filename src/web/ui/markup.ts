// Marcação em texto: escape, realce de sintaxe e o markdown mínimo da v1 (public/app.js:154,217-300).
// Devolve HTML como string e não toca no DOM, para rodar também nos testes em Node.

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

// ───────────────────────── Realce de sintaxe ─────────────────────────
const KW = new Set('const let var function return if else for while do switch case break continue new class extends super this import from export default async await try catch finally throw typeof instanceof in of null undefined true false yield delete void static get set'.split(' '));
const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`|\b\d[\d_.]*n?\b|\b[A-Za-z_$][\w$]*\b)/gm;

export function highlight(src: string, lang = 'js'): string {
  if (lang === 'sh' || lang === 'bash') return highlightShell(src);
  if (lang === 'text' || lang === 'json' || lang === 'sql') return lang === 'sql' ? highlightSQL(src) : esc(src);
  let out = '', last = 0;
  src.replace(TOKEN, (m: string, _g: string, offset: number) => {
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

function highlightShell(src: string): string {
  return src.split('\n').map((line) => {
    if (/^\s*#/.test(line)) return `<span class="tk-c">${esc(line)}</span>`;
    return esc(line).replace(/^(\s*\$?\s*)(\S+)/, (_all, p: string, cmd: string) => `${p}<span class="tk-f">${cmd}</span>`);
  }).join('\n');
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
