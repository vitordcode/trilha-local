import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { highlight, inline, linhasDoBloco, md } from '../src/web/ui/markup.ts';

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

// Exemplo, saída, lacuna e os testes do desafio TS mostram o código com o realce de TS: as palavras dos tipos
// saem como palavra-chave, como no editor; no JS, continuam texto comum.
test('realce ts marca type, interface, keyof, as e satisfies; o js não', () => {
  const src = "type Status = 'aberta' | 'feita';\ninterface Tarefa { readonly id: number }\ntype K = keyof Tarefa;\nconst s = 'feita' as Status;\nconst c = { a: 1 } satisfies object;";
  const kw = (h: string) => [...h.matchAll(/<span class="tk-k">([^<]+)<\/span>/g)].map((m) => m[1]);
  eq(kw(highlight(src, 'ts')), ['type', 'interface', 'readonly', 'type', 'keyof', 'const', 'as', 'const', 'satisfies']);
  eq(kw(highlight(src, 'js')), ['const', 'const']);
  // depois de ponto, ou como chave de objeto e campo de interface, é propriedade, não palavra-chave
  eq(kw(highlight('ex.type = Object.is(a, b);', 'ts')), []);
  eq(kw(highlight("const e = { type: 'x' };\ninterface E { type?: string; is: boolean }", 'ts')), ['const', 'interface']);
  // como nome declarado ou parâmetro, é identificador, como no editor
  eq(kw(highlight('const type = 1;\nlet is = true;\nvar as;\nfunction f(type) {}\nfunction g(a, type, is = 2) {}\nfunction declare() {}', 'ts')),
    ['const', 'let', 'true', 'var', 'function', 'function', 'function']);
  // e as palavras de tipo continuam palavra-chave nos lugares de sempre
  eq(kw(highlight('function chaves<T>(o: T): (keyof T)[] { return [] as (keyof T)[]; }\ntype Par = [string, keyof Tarefa];', 'ts')),
    ['function', 'keyof', 'return', 'as', 'keyof', 'type', 'keyof']);
  ok(md('```ts\ntype N = number;\n```').startsWith('<pre class="code"><span class="tk-k">type</span>'));
  // o .tsx da tela React tem o realce do TS; o .jsx, o do JS
  eq(kw(highlight(src, 'tsx')), kw(highlight(src, 'ts')));
  eq(kw(highlight(src, 'jsx')), ['const', 'const']);
});

// "Ver os testes" numera as linhas: o número N tem de ser a linha que o erro chama de testes.mjs:N ou testes.ts:N
// (a linha N do texto dos testes). Um \n no fim não abre linha no <pre>; um no começo, sim.
test('linhasDoBloco conta as linhas que o bloco mostra', () => {
  eq(linhasDoBloco('a'), 1);
  eq(linhasDoBloco('a\nb'), 2);
  eq(linhasDoBloco('a\nb\n'), 2);
  eq(linhasDoBloco('a\n\n'), 2);
  eq(linhasDoBloco('\na'), 2);
  eq(linhasDoBloco(''), 1);
});
