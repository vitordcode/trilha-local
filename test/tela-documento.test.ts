import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { montarDocumento } from '../src/tela/documento.ts';

test('CSP sem rede e harness da origem', () => {
  const d = montarDocumento({ arquivos: [{ nome: 'index.html', codigo: '<h1>Oi</h1>' }], origem: 'http://127.0.0.1:9', token: 't1' });
  ok(d.includes("connect-src 'none'"));
  // scripts de fora só da pasta /sandbox/ da trilha, não da origem inteira
  ok(d.includes("script-src 'unsafe-inline' http://127.0.0.1:9/sandbox/;"), d);
  ok(d.includes('src="http://127.0.0.1:9/sandbox/harness.js"'));
  ok(d.includes('data-token="t1"'));
  ok(d.includes('<h1>Oi</h1>'));
  // a CSP vem antes de qualquer script ou estilo
  ok(d.indexOf('Content-Security-Policy') < d.indexOf('<script'));
});

// Os scripts do aluno e os testes ficam no <head> (módulo é adiado: roda depois de o body ser lido, na ordem):
// um <!--, <textarea>, <title> ou <style> sem fechar no HTML do aluno não engole os testes.
test('css, js e testes no head, na ordem; só o html no body', () => {
  const d = montarDocumento({
    arquivos: [
      { nome: 'app.js', codigo: '// app' },
      { nome: 'base.css', codigo: '/* base */' },
      { nome: 'index.html', codigo: '<main>corpo</main>' },
      { nome: 'tema.css', codigo: '/* tema */' },
      { nome: 'extra.js', codigo: '// extra' },
    ],
    origem: 'http://x',
    token: 't',
    tests: '// testes',
  });
  const at = (s: string) => {
    const i = d.indexOf(s);
    ok(i >= 0, `faltou ${s}`);
    return i;
  };
  ok(at('/sandbox/harness.js') < at('/* base */') && at('/* base */') < at('/* tema */'));
  ok(at('/* tema */') < at('// app') && at('// app') < at('// extra') && at('// extra') < at('// testes'));
  ok(at('// testes') < at('</head>'));
  ok(at('</head>') < at('<body>') && at('<body>') < at('<main>corpo</main>') && at('<main>corpo</main>') < at('</body>'));
  ok(d.includes('<script type="module">\n// app\n</script>'));
  ok(d.includes('<script type="module">__trilha.rodar(async () => {\n// testes\n});</script>'));
  ok(d.includes('data-modo="teste"'));
});

test('escapa fechamento de script e style', () => {
  const d = montarDocumento({
    arquivos: [{ nome: 'app.js', codigo: 'const s = "</script>"' }, { nome: 'e.css', codigo: 'a{content:"</style>"}' }],
    origem: 'http://x',
    token: 't',
    tests: 'test("a", () => ok("</script>"))',
  });
  eq(d.split('</script>').length - 1, 4); // só os nossos: testing-library, harness, app.js e testes
  eq(d.split('</style>').length - 1, 1);
  ok(d.includes('<\\/script>'));
  ok(d.includes('<\\/style>'));
});

// '<!--' seguido de '<script' dentro de um script põe o leitor de HTML no estado "double-escaped", e o </script>
// seguinte não fecha nada. `<\x21--` vale o mesmo num texto, num template, num comentário e numa regex (com /u também).
test('escapa <!-- no JS e nos testes', () => {
  const d = montarDocumento({
    arquivos: [{ nome: 'app.js', codigo: "const s = '<!--<script>';" }, { nome: 'index.html', codigo: '<p>oi</p>' }],
    origem: 'http://x',
    token: 't',
    tests: "test('a', () => eq('<!--'.length, 4))",
  });
  ok(!d.includes('<!--'), d);
  ok(d.includes("const s = '<\\x21--<script>';"), d);
  ok(d.includes("eq('<\\x21--'.length, 4)"), d);
  eq(d.split('</script>').length - 1, 4); // só os nossos: testing-library, harness, app.js e testes
});

test('sem testes, modo prévia', () => {
  const d = montarDocumento({ arquivos: [], origem: 'http://x', token: 't' });
  ok(d.includes('data-modo="previa"'));
  ok(!d.includes('__trilha.rodar'));
});

test('testes vazios ainda ligam o modo teste', () => {
  ok(montarDocumento({ arquivos: [], origem: 'http://x', token: 't', tests: '' }).includes('data-modo="teste"'));
});
