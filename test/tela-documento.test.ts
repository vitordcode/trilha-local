import { describe, test } from 'node:test';
import { deepStrictEqual as eq, ok, rejects } from 'node:assert/strict';
import type { PedidoBuild } from '../lib/tela/build.d.ts';
import { IMPORT_MAP } from '../lib/tela/build.js';
import { PACOTES_DE_TIPOS } from '../lib/tela/pacotes.js';
import { langDe, montarDocumento } from '../src/tela/documento.ts';
import { arquivosMontados, IMPORT_MAP_TELA, linhasDaFalha, montar } from '../src/tela/montagem.ts';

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

// ── Os arquivos do aluno para o fonte() dos testes: um bloco JSON (inerte: a CSP não o executa), só nos testes ──
const MAPA_FONTES = { react: '/sandbox/vendor/react.js' };
const blocoFontes = (doc: string) => /<script type="application\/json" id="trilha-fontes">(.*?)<\/script>/s.exec(doc);

test('com fontes, nos testes: os arquivos do aluno vão num bloco JSON antes do harness, sem nenhum < solto', () => {
  const fontes = [
    { nome: 'App.jsx', codigo: 'const s = "</script><script>alert(1)</script>"; // <!-- <script>' },
    { nome: 'index.html', codigo: '<div id="root"></div>' },
  ];
  const d = montarDocumento({ arquivos: [{ nome: 'montagem.js', codigo: '// app' }], origem: 'http://x', token: 't', tests: '', importMap: MAPA_FONTES, fontes });
  const bloco = blocoFontes(d);
  ok(bloco, d);
  ok(!bloco[1]!.includes('<'), bloco[1]);
  eq(JSON.parse(bloco[1]!), fontes);
  // o harness o lê quando roda (e o tira da página): ele vem antes
  ok(d.indexOf('id="trilha-fontes"') < d.indexOf('/sandbox/harness.js'), d);
  eq(d.split('</script>').length - 1, 7, d); // import map, fontes, testing-library, harness, act, montagem.js e testes
});

test('na prévia, os arquivos do aluno não entram no documento', () => {
  const fontes = [{ nome: 'App.jsx', codigo: 'export default 1;' }];
  ok(!montarDocumento({ arquivos: [], origem: 'http://x', token: 't', importMap: MAPA_FONTES, fontes }).includes('trilha-fontes'));
  ok(!montarDocumento({ arquivos: [], origem: 'http://x', token: 't', fontes }).includes('trilha-fontes'));
});

test('sem fontes, nenhum bloco, nem nos testes', () => {
  ok(!montarDocumento({ arquivos: [{ nome: 'index.html', codigo: '<p>oi</p>' }], origem: 'http://x', token: 't', tests: '' }).includes('trilha-fontes'));
});

// ── Tela React: import map, modo React do harness e a montagem ──
const MAPA = { react: '/sandbox/vendor/react.js', 'react-dom/client': '/sandbox/vendor/react-dom-client.js' };

test('com importMap: o import map vem antes de qualquer script, com a origem na frente, e a CSP fica igual', () => {
  const semMapa = montarDocumento({ arquivos: [{ nome: 'm.js', codigo: '// app' }], origem: 'http://127.0.0.1:9', token: 't', tests: '' });
  const d = montarDocumento({ arquivos: [{ nome: 'm.js', codigo: '// app' }], origem: 'http://127.0.0.1:9', token: 't', tests: '', importMap: MAPA });
  const csp = (doc: string) => /<meta http-equiv="Content-Security-Policy" content="([^"]*)">/.exec(doc)?.[1];
  eq(csp(d), csp(semMapa));
  ok(csp(d)?.includes("connect-src 'none'"));
  const mapa = /<script type="importmap">(.*?)<\/script>/s.exec(d);
  ok(mapa, d);
  eq(JSON.parse(mapa[1]!), { imports: { react: 'http://127.0.0.1:9/sandbox/vendor/react.js', 'react-dom/client': 'http://127.0.0.1:9/sandbox/vendor/react-dom-client.js' } });
  ok(d.indexOf('Content-Security-Policy') < d.indexOf('type="importmap"'));
  // antes de qualquer script: o harness também importa o react
  ok(d.indexOf('type="importmap"') < d.indexOf('<script src='), d);
  ok(d.indexOf('type="importmap"') < d.indexOf('type="module"'), d);
  ok(/<script src="[^"]*\/sandbox\/harness\.js"[^>]* data-react>/.test(d), d);
  ok(!semMapa.includes('importmap') && !semMapa.includes('data-react'), semMapa);
});

test('com importMap, nos testes: o módulo que entrega o act ao harness roda antes do código do aluno', () => {
  const d = montarDocumento({ arquivos: [{ nome: 'm.js', codigo: '// app' }], origem: 'http://x', token: 't', tests: '// testes', importMap: MAPA });
  const act = d.indexOf("import { act } from 'react';\n__trilha.comecarReact(act);");
  ok(act > d.indexOf('/sandbox/harness.js') && act < d.indexOf('// app') && d.indexOf('// app') < d.indexOf('// testes'), d);
  // na prévia, o React roda como no navegador: nada de act
  ok(!montarDocumento({ arquivos: [], origem: 'http://x', token: 't', importMap: MAPA }).includes('comecarReact'));
});

test('o import map não deixa um < fechar o script', () => {
  const d = montarDocumento({ arquivos: [], origem: 'http://x', token: 't', importMap: { react: '/sandbox/</script><script>alert(1)</script>' } });
  eq(d.split('</script>').length - 1, 3, d); // import map, testing-library e harness
  eq(JSON.parse(/<script type="importmap">(.*?)<\/script>/s.exec(d)![1]!).imports.react, 'http://x/sandbox/</script><script>alert(1)</script>');
});

test('langDe: a linguagem do editor pela extensão', () => {
  eq(['index.html', 'a.css', 'app.js', 'App.jsx', 'tipos.ts', 'main.tsx', 'estilo.CSS'].map(langDe), ['html', 'css', 'js', 'jsx', 'ts', 'tsx', 'css']);
});

test('arquivosMontados junta o corpo, o CSS e o JS da montagem', () => {
  const htmls = [{ nome: 'index.html', codigo: '<div id="root"></div>' }];
  eq(arquivosMontados(htmls, { js: '// js', css: '/* css */', erros: [] }).map((a) => [a.nome.slice(a.nome.lastIndexOf('.')), a.codigo]), [
    ['.html', '<div id="root"></div>'], ['.css', '/* css */'], ['.js', '// js'],
  ]);
  // sem CSS, sem <style> vazio
  eq(arquivosMontados(htmls, { js: '// js', css: '', erros: [] }).map((a) => a.codigo), ['<div id="root"></div>', '// js']);
  const d = montarDocumento({ arquivos: arquivosMontados(htmls, { js: '// js', css: '/* css */', erros: [] }), origem: 'http://x', token: 't', importMap: MAPA });
  ok(d.includes('<style>\n/* css */\n</style>') && d.includes('<script type="module">\n// js\n</script>') && d.includes('<body>\n<div id="root"></div>\n</body>'), d);
});

// Um registro só (lib/tela/pacotes.js): a página e o servidor usam o mesmo objeto, sem cópia para manter igual.
test('o import map da página é o mesmo do servidor', () => {
  ok(IMPORT_MAP_TELA === IMPORT_MAP);
  eq(Object.keys(IMPORT_MAP_TELA).sort(), ['react', 'react-dom', 'react-dom/client', 'react/jsx-dev-runtime', 'react/jsx-runtime']);
  eq(PACOTES_DE_TIPOS, ['@types/react', '@types/react-dom']);
});

describe('montar: a tela React passa pelo servidor antes do iframe', () => {
  const arquivos = [
    { nome: 'index.html', codigo: '<div id="root"></div>' },
    { nome: 'main.jsx', codigo: 'm' },
    { nome: 'App.jsx', codigo: 'a' },
  ];
  test('pede a montagem de todos os arquivos, com a entrada e o tailwind; devolve os arquivos do documento', async () => {
    const pedidos: PedidoBuild[] = [];
    const m = await montar(arquivos, { tailwind: true }, async (p) => {
      pedidos.push(p);
      return { js: '// js', css: '/* css */', erros: [] };
    });
    eq(pedidos, [{ arquivos, entrada: 'main.jsx', tailwind: true }]);
    eq(m, { arquivos: arquivosMontados([arquivos[0]!], { js: '// js', css: '/* css */', erros: [] }) });
  });
  test('entrada: a do exercício; senão main.tsx, se existir; senão main.jsx', async () => {
    const entradas: string[] = [];
    const build = async (p: PedidoBuild) => {
      entradas.push(p.entrada);
      return { js: '', css: '', erros: [] };
    };
    await montar(arquivos, { entrada: 'App.jsx' }, build);
    await montar([...arquivos, { nome: 'main.tsx', codigo: 't' }], {}, build);
    await montar(arquivos, {}, build);
    eq(entradas, ['App.jsx', 'main.tsx', 'main.jsx']);
  });
  test('erro de montagem é do aluno: fatal em português com arquivo e linha, sem infra', async () => {
    const um = await montar(arquivos, {}, async () => ({ js: '', css: '', erros: ['App.jsx:4:10 — erro de sintaxe (Unexpected token)'] }));
    eq(um, { falha: { fatal: 'o projeto não montou: App.jsx:4:10 — erro de sintaxe (Unexpected token)', logs: [] } });
    const dois = await montar(arquivos, {}, async () => ({ js: '', css: '', erros: ['App.jsx:4:10 — a', 'main.jsx:1:1 — b'] }));
    ok('falha' in dois && !dois.falha.infra && /2 erros/.test(dois.falha.fatal ?? ''), JSON.stringify(dois));
    eq('falha' in dois && dois.falha.stderr, 'App.jsx:4:10 — a\nmain.jsx:1:1 — b');
  });
  test('falha do servidor (rede, HTTP 500, rota que não existe) não é do aluno: infra', async () => {
    const m = await montar(arquivos, {}, async () => { throw new Error('HTTP 500'); });
    ok('falha' in m && m.falha.infra === true && m.falha.fatal?.includes('HTTP 500'), JSON.stringify(m));
  });
  // O servidor que respondeu com 500 está rodando: a mensagem manda ver o terminal dele, e não pergunta se ele está de pé.
  test('HTTP 500 (o servidor respondeu, mas falhou ao montar) e erro de rede: cada um com a sua mensagem', async () => {
    const http = (status: number) => Object.assign(new Error('Erro interno'), { status });
    eq(await montar(arquivos, {}, async () => { throw http(500); }), {
      falha: { fatal: 'Não consegui montar o projeto (Erro interno): o servidor local falhou ao montar; veja o terminal onde ele roda.', infra: true, logs: [] },
    });
    eq(await montar(arquivos, {}, async () => { throw new TypeError('Failed to fetch'); }), {
      falha: { fatal: 'Não consegui montar o projeto no servidor local (Failed to fetch). Ele está rodando? Se a trilha acabou de ser atualizada, pare o npm run dev e rode de novo.', infra: true, logs: [] },
    });
    // a rota que não existe (um servidor de antes da atualização) fica com a mensagem de reiniciar
    const antigo = await montar(arquivos, {}, async () => { throw Object.assign(new Error('Rota não encontrada'), { status: 404 }); });
    ok('falha' in antigo && /pare o npm run dev/.test(antigo.falha.fatal ?? ''), JSON.stringify(antigo));
  });
  test('cancelada no meio: o erro sobe, sem resultado', async () => {
    const ac = new AbortController();
    ac.abort();
    await rejects(montar(arquivos, {}, async () => { throw new DOMException('cancelado', 'AbortError'); }, ac.signal));
  });
  test('linhasDaFalha: o que a prévia mostra no console', () => {
    eq(linhasDaFalha({ fatal: 'o projeto não montou: 2 erros', stderr: 'a\nb', logs: [] }), [
      { nivel: 'erro', texto: 'o projeto não montou: 2 erros' }, { nivel: 'erro', texto: 'a' }, { nivel: 'erro', texto: 'b' },
    ]);
  });
});
