import { test, before, after } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { createServer } from 'node:net';
import { chmod, mkdtemp, readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const ROOT = path.join(import.meta.dirname, '..');
let child: ChildProcess;
let base = '';
let dir = '';
let dataFile = '';
let bak = '';
let logErro = ''; // o stderr do servidor: fica aqui, fora da saída do npm test

function portaLivre(): Promise<number> {
  return new Promise((resolve, reject) => {
    const s = createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address() as { port: number };
      s.close(() => resolve(port));
    });
  });
}

function put(state: object) {
  return fetch(`${base}/api/progress`, { method: 'PUT', headers: { 'content-type': 'application/json', 'x-trilha': '1' }, body: JSON.stringify({ state }) });
}

// Sobe o server.js numa porta livre, com o `env` a mais; resolve quando ele diz que está rodando.
async function subir(env: Record<string, string>, args: string[] = []): Promise<{ child: ChildProcess; base: string }> {
  const port = await portaLivre();
  const c = spawn(process.execPath, [...args, 'server.js'], { cwd: ROOT, env: { ...process.env, ...env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'pipe'] });
  await new Promise<void>((resolve, reject) => {
    c.once('exit', (code) => reject(new Error(`servidor saiu com ${code}`)));
    c.stdout!.on('data', (d) => { if (String(d).includes('rodando em')) resolve(); });
  });
  return { child: c, base: `http://127.0.0.1:${port}` };
}

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'trilha-test-'));
  dataFile = path.join(dir, 'progress.json');
  bak = path.join(dir, 'progress.v1.bak.json');
  await writeFile(dataFile, JSON.stringify({ v: 1, xp: 275, done: {} }));
  // relógio parado (as cópias "antes" sempre disputam o mesmo nome) e stderr guardado em logErro
  const relogio = path.join(ROOT, 'test', 'fixtures', 'relogio-fixo.ts');
  ({ child, base } = await subir({ TRILHA_DATA: dataFile }, ['--import', relogio]));
  child.stderr!.on('data', (d) => { logErro += String(d); });
});

after(async () => {
  child?.kill();
  await rm(dir, { recursive: true, force: true });
});

test('health responde', async () => {
  const r = await fetch(`${base}/api/health`);
  eq(r.status, 200);
  ok(((await r.json()) as { ok: boolean }).ok);
});

test('POST sem x-trilha é recusado', async () => {
  const r = await fetch(`${base}/api/run`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: '', tests: '' }) });
  eq(r.status, 403);
});

test('PUT em /api/progress sem x-trilha → 403, e o progresso fica como estava', async () => {
  const antes = await readFile(dataFile, 'utf8');
  const r = await fetch(`${base}/api/progress`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ state: { v: 2, xp: 0 } }) });
  eq(r.status, 403);
  eq(await readFile(dataFile, 'utf8'), antes);
});

test('DELETE e PATCH em /api/* sem x-trilha → 403 (as rotas futuras já nascem protegidas)', async () => {
  eq((await fetch(`${base}/api/progress`, { method: 'DELETE' })).status, 403);
  eq((await fetch(`${base}/api/progress`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: '{}' })).status, 403);
  // com o cabeçalho, passa da proteção e cai no "rota não encontrada"
  eq((await fetch(`${base}/api/progress`, { method: 'DELETE', headers: { 'x-trilha': '1' } })).status, 404);
});

function run(corpo: object) {
  return fetch(`${base}/api/run`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-trilha': '1' }, body: JSON.stringify(corpo) });
}

test('/api/run repassa os arquivos de apoio ao desafio', async () => {
  const r = await run({
    code: "import { lista } from './tarefas.js';\nexport const total = () => lista.length;",
    tests: "test('total', () => eq(total(), 2));",
    files: { 'tarefas.js': 'export const lista = [1, 2];' },
  });
  eq(r.status, 200);
  eq(((await r.json()) as { results: unknown }).results, [{ name: 'total', pass: true }]);
});

test('/api/run com files que não é um objeto de textos → 422', async () => {
  for (const files of [['tarefas.js'], { 'tarefas.js': 1 }, 'tarefas.js']) {
    const r = await run({ code: '', tests: '', files });
    eq(r.status, 422, JSON.stringify(files));
  }
});

test('Origin null é recusado', async () => {
  const r = await fetch(`${base}/api/run`, { method: 'POST', headers: { origin: 'null', 'x-trilha': '1', 'content-type': 'application/json' }, body: '{}' });
  eq(r.status, 403);
});

test('health lista as capacidades', async () => {
  const h = (await (await fetch(`${base}/api/health`)).json()) as { capacidades: string[] };
  eq(h.capacidades, ['node', 'tsc', 'tela', 'build']);
});

test('sem o tsc instalado, health não lista tsc', async () => {
  const outro = await subir({ TRILHA_DATA: path.join(dir, 'sem-tsc.json'), TRILHA_TSC: path.join(dir, 'nao-existe', 'tsc') });
  try {
    const h = (await (await fetch(`${outro.base}/api/health`)).json()) as { capacidades: string[] };
    eq(h.capacidades, ['node', 'tela', 'build']);
  } finally {
    outro.child.kill();
  }
});

test('/api/run com lang ts confere os tipos e roda; outro lang → 422', async () => {
  const r = await run({ lang: 'ts', code: 'export const dobro = (n: number): number => n * 2;', tests: "test('dobro', () => eq(dobro(2), 4));" });
  eq(r.status, 200);
  eq(((await r.json()) as { results: unknown }).results, [{ name: 'Tipos (tsc)', pass: true }, { name: 'dobro', pass: true }]);
  const js = await run({ lang: 'js', code: 'export const a = 1;', tests: "test('a', () => eq(a, 1));" });
  eq(((await js.json()) as { results: unknown }).results, [{ name: 'a', pass: true }]);
  for (const lang of ['py', 'TS', 1]) eq((await run({ lang, code: '', tests: '' })).status, 422, String(lang));
});

test('/api/exec com lang ts roda main.ts', async () => {
  const r = await fetch(`${base}/api/exec`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-trilha': '1' },
    body: JSON.stringify({ lang: 'ts', code: "const nome: string = 'ts';\nconsole.log(nome);" }),
  });
  eq(r.status, 200);
  const s = (await r.json()) as { stdout: string; exitCode: number };
  eq([s.exitCode, s.stdout], [0, 'ts\n']);
});

function montar(corpo: unknown, cabecalhos: Record<string, string> = { 'x-trilha': '1' }) {
  return fetch(`${base}/api/tela/build`, { method: 'POST', headers: { 'content-type': 'application/json', ...cabecalhos }, body: JSON.stringify(corpo) });
}
const PEDIDO = {
  arquivos: [
    { nome: 'main.jsx', codigo: "import { createRoot } from 'react-dom/client';\nimport App from './App';\ncreateRoot(document.getElementById('root')).render(<App />);\n" },
    { nome: 'App.jsx', codigo: 'export default function App() { return <p>oi</p>; }\n' },
  ],
  entrada: 'main.jsx',
};

test('POST /api/tela/build sem x-trilha → 403', async () => {
  eq((await montar(PEDIDO, {})).status, 403);
});

test('POST /api/tela/build com o pedido fora da forma → 422 em português', async () => {
  const semArquivos = await montar({ entrada: 'main.jsx' });
  eq(semArquivos.status, 422);
  eq(((await semArquivos.json()) as { erro: string }).erro, 'Envie arquivos como uma lista de { nome, codigo }.');
  const nome = await montar({ ...PEDIDO, arquivos: [{ nome: '../x.jsx', codigo: '' }], entrada: '../x.jsx' });
  eq(nome.status, 422);
  ok(((await nome.json()) as { erro: string }).erro.startsWith('Nome de arquivo inválido: ../x.jsx.'));
  eq((await montar({ ...PEDIDO, tipos: 'sim' })).status, 422);
  // uma pasta node_modules (trocaria o Tailwind) e um nome longo demais (ENAMETOOLONG na pasta do Tailwind) → 422
  const pacote = await montar({ ...PEDIDO, arquivos: [...PEDIDO.arquivos, { nome: 'NODE_MODULES/tailwindcss.css', codigo: '' }], tailwind: true });
  eq(pacote.status, 422);
  eq(((await pacote.json()) as { erro: string }).erro, 'Nome de arquivo inválido: NODE_MODULES/tailwindcss.css. Nenhuma pasta pode se chamar node_modules: é nela que ficam os pacotes instalados.');
  const longo = await montar({ ...PEDIDO, arquivos: [...PEDIDO.arquivos, { nome: `${'a'.repeat(300)}.jsx`, codigo: '' }], tailwind: true });
  eq(longo.status, 422);
  eq(((await longo.json()) as { erro: string }).erro, `Nome de arquivo longo demais: ${'a'.repeat(30)}…. Use até 100 caracteres, contando as pastas.`);
});

test('POST /api/tela/build monta: 200 com o js, e o erro de montagem também é 200', async () => {
  const r = await montar(PEDIDO);
  eq(r.status, 200);
  const ok200 = (await r.json()) as { js: string; css: string; erros: string[] };
  eq([ok200.erros, ok200.css], [[], '']);
  ok(ok200.js.includes('from "react-dom/client"'), ok200.js);
  const ruim = await montar({ ...PEDIDO, arquivos: [{ nome: 'main.jsx', codigo: "import _ from 'lodash';\n" }] });
  eq(ruim.status, 200);
  eq(((await ruim.json()) as { erros: string[] }).erros, ["main.jsx:1:15 — o import de 'lodash' não é permitido: só dá para importar os seus arquivos e o react (Could not resolve 'lodash' in main.jsx)"]);
});

// As sondas da revisão final: código aninhado demais estourava a pilha do rolldown (nativo) e derrubava o servidor,
// sem log; depois, todo pedido dava "Failed to fetch". Agora cai só o processo da montagem.
test('POST /api/tela/build com código aninhado demais: 200 com a falha da trilha em português, e o servidor segue de pé', async () => {
  const PAROU = 'A montagem parou de repente; isso costuma acontecer com código aninhado demais (milhares de níveis de tags, parênteses ou operações). Simplifique o trecho e rode de novo.';
  const aninhados = [
    `export default function App() { return ${'<div>'.repeat(2000)}${'</div>'.repeat(2000)}; }\n`,
    `export default ${'('.repeat(5000)}1${')'.repeat(5000)};\n`,
    `export default 1${'+1'.repeat(20_000)};\n`,
  ];
  for (const app of aninhados) {
    const r = await montar({ ...PEDIDO, arquivos: [PEDIDO.arquivos[0], { nome: 'App.jsx', codigo: app }] });
    eq(r.status, 200);
    const corpo = await r.text();
    eq(JSON.parse(corpo), { js: '', css: '', erros: [], infra: PAROU });
    ok(!corpo.includes(ROOT), corpo);
    // a montagem seguinte funciona
    const normal = await montar(PEDIDO);
    eq([normal.status, ((await normal.json()) as { erros: string[] }).erros], [200, []]);
  }
  eq((await fetch(`${base}/api/health`)).status, 200);
});

test('POST /api/tela/build com Origin null → 403', async () => {
  eq((await montar(PEDIDO, { 'x-trilha': '1', origin: 'null' })).status, 403);
});

test('/sandbox/vendor/react.js com CORS aberto', async () => {
  const r = await fetch(`${base}/sandbox/vendor/react.js`);
  eq(r.status, 200);
  eq(r.headers.get('access-control-allow-origin'), '*');
  eq(r.headers.get('content-type'), 'text/javascript; charset=utf-8');
  ok((await r.text()).includes('useState'));
});

test('/sandbox/harness.js com CORS aberto', async () => {
  const r = await fetch(`${base}/sandbox/harness.js`);
  eq(r.status, 200);
  eq(r.headers.get('access-control-allow-origin'), '*');
  eq(r.headers.get('content-type'), 'text/javascript; charset=utf-8');
  eq(r.headers.get('cache-control'), 'no-store');
  ok((await r.text()).includes('__trilha'));
});

test('/sandbox/testing-library.js define __TL', async () => {
  const r = await fetch(`${base}/sandbox/testing-library.js`);
  eq(r.status, 200);
  eq(r.headers.get('access-control-allow-origin'), '*');
  ok((await r.text()).includes('__TL'));
});

test('/sandbox desconhecido é 404', async () => {
  eq((await fetch(`${base}/sandbox/server.js`)).status, 404);
  eq((await fetch(`${base}/sandbox/%2e%2e%2fserver.js`)).status, 404);
});

test('só /sandbox abre o CORS', async () => {
  eq((await fetch(`${base}/api/health`)).headers.get('access-control-allow-origin'), null);
});

test('origem estranha é recusada', async () => {
  const r = await fetch(`${base}/api/run`, { method: 'POST', headers: { origin: 'http://exemplo.com', 'x-trilha': '1', 'content-type': 'application/json' }, body: '{}' });
  eq(r.status, 403);
});

test('gravar v2 sobre um arquivo v1 cria o .bak uma vez só', async () => {
  eq((await put({ v: 2, xp: 280 })).status, 200);
  eq(JSON.parse(await readFile(bak, 'utf8')).xp, 275);
  eq((await put({ v: 2, xp: 290 })).status, 200);
  eq(JSON.parse(await readFile(bak, 'utf8')).xp, 275); // o .bak não é sobrescrito
  eq(JSON.parse(await readFile(dataFile, 'utf8')).xp, 290);
  eq(await copias(), []); // xp maior: nenhuma cópia "antes"
});

// O carimbo de toda cópia com o relógio parado em 2026-12-02T12:00:00.000Z (test/fixtures/relogio-fixo.ts).
const CARIMBO = '2026-12-02T12-00-00-000Z';

// Espera um trecho aparecer no stderr do servidor (a escrita no pipe pode chegar depois da resposta HTTP).
async function noLog(trecho: string): Promise<void> {
  for (let i = 0; i < 100 && !logErro.includes(trecho); i++) await new Promise((r) => setTimeout(r, 20));
  ok(logErro.includes(trecho), `esperava "${trecho}" no stderr do servidor; veio:\n${logErro}`);
}

// As cópias de segurança progress.antes-<data>.json, em ordem de criação (o nome leva a data).
async function copias(): Promise<string[]> {
  return (await readdir(dir)).filter((f) => /^progress\.antes-.+\.json$/.test(f)).sort();
}
async function novaCopia(antes: string[]): Promise<string> {
  const novas = (await copias()).filter((f) => !antes.includes(f));
  eq(novas.length, 1, `esperava uma cópia nova, vieram ${novas.length}`);
  return readFile(path.join(dir, novas[0]), 'utf8');
}

test('arquivo ilegível: guarda os bytes originais numa cópia antes de gravar por cima', async () => {
  const quebrado = '{"v": 2, "xp": 29';
  await writeFile(dataFile, quebrado);
  const antes = await copias();
  eq((await put({ v: 2, xp: 10 })).status, 200);
  eq(await novaCopia(antes), quebrado);
  eq(JSON.parse(await readFile(dataFile, 'utf8')).xp, 10);
});

test('arquivo sem xp numérico: guarda uma cópia antes de gravar por cima', async () => {
  const semXp = JSON.stringify({ v: 2, xp: '300', done: { 'm00-l1-e1': {} } });
  await writeFile(dataFile, semXp);
  const antes = await copias();
  eq((await put({ v: 2, xp: 10 })).status, 200);
  eq(await novaCopia(antes), semXp);
  eq(JSON.parse(await readFile(dataFile, 'utf8')).xp, 10);
});

test('xp menor que o do arquivo: guarda uma cópia antes de gravar', async () => {
  const antes = await copias();
  eq((await put({ v: 2, xp: 4 })).status, 200);
  eq(JSON.parse(await novaCopia(antes)).xp, 10);
  eq(JSON.parse(await readFile(dataFile, 'utf8')).xp, 4);
});

test('xp igual ou maior: não guarda cópia', async () => {
  const antes = await copias();
  eq((await put({ v: 2, xp: 4 })).status, 200);
  eq((await put({ v: 2, xp: 50 })).status, 200);
  eq(await copias(), antes);
  eq(JSON.parse(await readFile(dataFile, 'utf8')).xp, 50);
});

test('cópias no mesmo milissegundo ganham -1, -2… e não se sobrescrevem', async () => {
  // o relógio do servidor está parado (relogio-fixo.ts): toda cópia disputa o mesmo nome, e as n anteriores
  // deste arquivo já ocuparam progress.antes-<CARIMBO>.json e os sufixos -1 até -(n - 1)
  const nome = (k: number) => `progress.antes-${CARIMBO}${k ? '-' + k : ''}.json`;
  const antes = await copias();
  const n = antes.length;
  eq(antes, Array.from({ length: n }, (_, k) => nome(k)).sort());
  for (const xp of [40, 30, 20]) eq((await put({ v: 2, xp })).status, 200);
  const novas = (await copias()).filter((f) => !antes.includes(f));
  eq(novas.sort(), [n, n + 1, n + 2].map(nome).sort());
  const xps = await Promise.all(novas.map(async (f) => JSON.parse(await readFile(path.join(dir, f), 'utf8')).xp));
  eq(xps.sort((a, b) => b - a), [50, 40, 30]);
});

test('sem conseguir ler o arquivo para a cópia, recusa a gravação e não toca nele', { skip: process.getuid?.() === 0 && 'root lê qualquer arquivo' }, async () => {
  const conteudo = await readFile(dataFile, 'utf8');
  await chmod(dataFile, 0o000);
  try {
    eq((await put({ v: 2, xp: 1 })).status, 500);
  } finally {
    await chmod(dataFile, 0o644);
  }
  eq(await readFile(dataFile, 'utf8'), conteudo);
  await noLog('a gravação foi recusada');
  eq((await put({ v: 2, xp: 60 })).status, 200); // a fila de gravação segue funcionando
});
