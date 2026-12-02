import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { highlight, inline, md } from '../src/web/ui/markup.ts';

test('md: bloco de código, tabela e destaque', () => { ok(md('```js\nconst a = 1\n```').startsWith('<pre class="code"><span class="tk-k">const</span>')); ok(md('| a | b |\n|---|---|\n| 1 | 2 |').includes('<th>a</th>')); ok(md('> nota').includes('class="callout"')); });
test('inline escapa e mantém código', () => eq(inline('<b> `x`'), '&lt;b&gt; <code>x</code>'));

test('realce css marca propriedade e comentário', () => { const h = highlight('/* c */ a { color: red; }', 'css'); ok(h.includes('/* c */') && /<span[^>]*>color<\/span>/.test(h)); });
test('realce html marca tag e atributo', () => { const h = highlight('<label for="t">Título</label>', 'html'); ok(/<span[^>]*>label<\/span>/.test(h) && h.includes('&lt;')); });
// O realce vai para dangerouslySetInnerHTML: fora os <span> dele, nenhuma tag pode passar, nem em pedaço de lacuna.
test('realce html e css escapam o código', () => {
  const casos: [string, string][] = [
    ['<img src=x onerror="alert(1)"><style>a { content: "</b>" }</style><script>if (a < b) x()</script>', 'html'],
    ['<label for="', 'html'],
    ['">Título</label><input ', 'html'],
    ['a::after { content: "<b>"; } /* <i>', 'css'],
  ];
  for (const [src, lang] of casos) {
    const h = highlight(src, lang);
    ok(!/<(?!\/?span\b)/.test(h), h);
    eq(h.replace(/<\/?span[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'), src);
  }
});
