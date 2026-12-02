import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { inline, md } from '../src/web/ui/markup.ts';

test('md: bloco de código, tabela e destaque', () => { ok(md('```js\nconst a = 1\n```').startsWith('<pre class="code"><span class="tk-k">const</span>')); ok(md('| a | b |\n|---|---|\n| 1 | 2 |').includes('<th>a</th>')); ok(md('> nota').includes('class="callout"')); });
test('inline escapa e mantém código', () => eq(inline('<b> `x`'), '&lt;b&gt; <code>x</code>'));
