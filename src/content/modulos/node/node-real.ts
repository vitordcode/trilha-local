// Desafios que só rodam no Node de verdade (versão local). Marcados com runtime: 'node'.
// Cada um entra no fim da lição indicada. Nos testes, módulos são carregados com await import()
// e variáveis auxiliares começam com $, para não colidir com o código do aluno.
import { c } from '../../helpers.ts';
import type { Apoio, LegacyExercise } from '../../schema.ts';
import type { DesafioEx } from '../../../formats/desafio/schema.ts';
export const NODE_REAL: { lesson: string; ex: LegacyExercise }[] = [];
const add = (lesson: string, ex: Omit<DesafioEx, 'type' | 'runtime'> & Partial<Apoio>) => { NODE_REAL.push({ lesson, ex: { runtime: 'node', type: 'desafio', ...ex } }); };

// ───────── Módulo 1 · process e códigos de saída ─────────
add('m01-l2', {
  id: 'm01-l2-n1',
  prompt: c`**Node real.** Implemente ´runNode(args, options)´, que executa o Node como processo filho e devolve ´{ code, stdout, stderr }´ quando ele terminar.

- Use ´spawn´ de ´node:child_process´ com ´process.execPath´ (o mesmo Node que está rodando).
- Junte ´stdout´ e ´stderr´ como texto.
- ´options.input´, se existir, é escrito no ´stdin´ do filho.
- Se o processo não terminar em ´options.timeout´ ms (padrão 3000), mate-o e rejeite com um erro de ´name´ ´'TimeoutError'´.

É assim que ferramentas de CLI são testadas de verdade: rodando o binário e olhando o código de saída.`,
  starter: c`import { spawn } from 'node:child_process';

export function runNode(args, { input, timeout = 3000 } = {}) {
  // seu código aqui
}`,
  tests: c`const $os = await import('node:os'); const $fs = await import('node:fs/promises'); const $path = await import('node:path');
const $dir = await $fs.mkdtemp($path.join($os.tmpdir(), 'trilha-'));
const $script = async (name, src) => { const f = $path.join($dir, name); await $fs.writeFile(f, src); return f; };
test('captura stdout e código 0', async () => {
  const r = await runNode(['-e', 'console.log("oi")']);
  eq([r.code, r.stdout.trim()], [0, 'oi']);
});
test('captura código de saída diferente de zero', async () => {
  const f = await $script('falha.mjs', 'console.error("deu ruim"); process.exitCode = 3;');
  const r = await runNode([f]);
  eq([r.code, r.stderr.trim()], [3, 'deu ruim']);
});
test('repassa argumentos', async () => {
  const f = await $script('args.mjs', 'console.log(JSON.stringify(process.argv.slice(2)));');
  eq(JSON.parse((await runNode([f, '--porta', '8080'])).stdout), ['--porta', '8080']);
});
test('escreve no stdin', async () => {
  const f = await $script('eco.mjs', 'let s = ""; for await (const c of process.stdin) s += c; console.log(s.toUpperCase());');
  eq((await runNode([f], { input: 'node' })).stdout.trim(), 'NODE');
});
test('timeout mata o processo', async () => {
  try { await runNode(['-e', 'setInterval(() => {}, 1000)'], { timeout: 200 }); ok(false, 'deveria rejeitar'); }
  catch (e) { eq(e.name, 'TimeoutError'); }
});
test('limpeza', async () => { await $fs.rm($dir, { recursive: true, force: true }); ok(true); });`,
  solution: c`import { spawn } from 'node:child_process';

export function runNode(args, { input, timeout = 3000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, { stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', (chunk) => { stdout += chunk; });
    child.stderr.setEncoding('utf8').on('data', (chunk) => { stderr += chunk; });

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      const err = new Error('Processo passou de ' + timeout + ' ms');
      err.name = 'TimeoutError';
      reject(err);
    }, timeout);

    child.on('error', (err) => { clearTimeout(timer); reject(err); });
    child.on('close', (code) => { clearTimeout(timer); resolve({ code, stdout, stderr }); });

    if (input !== undefined) child.stdin.end(input);
    else child.stdin.end();
  });
}`,
  explain: c`Espere o evento ´close´, não o ´exit´: ´close´ só dispara depois que os streams de saída foram lidos até o fim. Com ´exit´ você pode perder as últimas linhas de ´stdout´. E sempre feche o ´stdin´ (´end()´), ou um filho que lê a entrada fica esperando para sempre.`,
});

// ───────── Módulo 2 · fetch com timeout e retry ─────────
add('m02-l2', {
  id: 'm02-l2-n1',
  prompt: c`**Node real.** Implemente ´fetchJson(url, { timeout, retries })´ usando o ´fetch´ nativo:

- Timeout real por tentativa com ´AbortSignal.timeout(timeout)´ (padrão 1000 ms).
- Status 2xx: devolve o corpo já parseado com ´res.json()´.
- Status 4xx: lança na hora (sem retry) um ´Error´ com a propriedade ´status´.
- Status 5xx, erro de rede ou timeout: tenta de novo até ´retries´ vezes (padrão 2), esperando ´50 * 2^tentativa´ ms entre elas.
- Esgotadas as tentativas, lança o último erro.

Os testes sobem um servidor ´node:http´ de verdade com rotas que falham de propósito.`,
  starter: c`export async function fetchJson(url, { timeout = 1000, retries = 2 } = {}) {
  // seu código aqui
}`,
  tests: c`const $http = await import('node:http'); const $events = await import('node:events');
let $flaky = 0;
const $server = $http.createServer((req, res) => {
  const send = (s, b) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(b)); };
  if (req.url === '/ok') return send(200, { ok: true });
  if (req.url === '/flaky') return ++$flaky <= 2 ? send(503, { erro: 'tente de novo' }) : send(200, { tentativa: $flaky });
  if (req.url === '/lento') return setTimeout(() => send(200, { lento: true }), 400);
  if (req.url === '/sempre500') return send(500, { erro: 'quebrado' });
  send(404, { erro: 'não existe' });
}).listen(0, '127.0.0.1');
await $events.once($server, 'listening');
const $base = 'http://127.0.0.1:' + $server.address().port;
test('2xx devolve JSON', async () => eq(await fetchJson($base + '/ok'), { ok: true }));
test('5xx é retentado até dar certo', async () => eq(await fetchJson($base + '/flaky', { retries: 3 }), { tentativa: 3 }));
test('4xx lança na hora com status', async () => {
  const t0 = performance.now();
  try { await fetchJson($base + '/nada', { retries: 3 }); ok(false); } catch (e) { eq(e.status, 404); }
  ok(performance.now() - t0 < 40, 'não deveria ter esperado para tentar de novo');
});
test('timeout aborta a requisição', async () => {
  try { await fetchJson($base + '/lento', { timeout: 100, retries: 0 }); ok(false, 'deveria falhar'); }
  catch (e) { ok(['TimeoutError', 'AbortError'].includes(e.name), 'erro recebido: ' + e.name); }
});
test('esgota as tentativas com backoff', async () => {
  const t0 = performance.now();
  try { await fetchJson($base + '/sempre500', { retries: 2 }); ok(false); } catch (e) { eq(e.status, 500); }
  ok(performance.now() - t0 >= 140, 'esperado pelo menos 50 + 100 ms de espera');
});
test('fecha o servidor', async () => { $server.close(); ok(true); });`,
  solution: c`const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function fetchJson(url, { timeout = 1000, retries = 2 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt > 0) await wait(50 * 2 ** (attempt - 1));
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(timeout) });
      if (res.ok) return await res.json();
      const err = new Error('HTTP ' + res.status + ' em ' + url);
      err.status = res.status;
      if (res.status < 500) throw Object.assign(err, { final: true });
      lastError = err;
    } catch (err) {
      if (err.final) throw err;
      lastError = err;
    }
  }
  throw lastError;
}`,
  explain: c`´AbortSignal.timeout()´ cancela a conexão de verdade, diferente do ´withTimeout´ da lição, que só para de esperar. Quando o timeout dispara, o ´fetch´ rejeita com ´name === 'TimeoutError'´. Note que o 4xx precisa escapar do ´catch´ que serve para os erros de rede: aqui isso é feito com a marca ´final´.`,
});

// ───────── Módulo 3 · fs de verdade ─────────
add('m03-l2', {
  id: 'm03-l2-n1',
  prompt: c`**Node real.** Implemente o async generator ´walk(dir)´, que percorre uma pasta recursivamente e produz o caminho **relativo** de cada arquivo (usando ´/´ como separador).

- Use ´readdir(dir, { withFileTypes: true })´ de ´node:fs/promises´.
- Ignore pastas e arquivos cujo nome começa com ´.´ e a pasta ´node_modules´.
- Não siga links simbólicos.
- Pasta inexistente: deixe o erro ´ENOENT´ subir.

Os testes criam uma árvore real numa pasta temporária.`,
  starter: c`import { readdir } from 'node:fs/promises';
import path from 'node:path';

export async function* walk(dir, prefix = '') {
  // seu código aqui
}`,
  tests: c`const $os = await import('node:os'); const $fs = await import('node:fs/promises'); const $path = await import('node:path');
const $root = await $fs.mkdtemp($path.join($os.tmpdir(), 'walk-'));
const $mk = async (rel, txt = 'x') => { const f = $path.join($root, rel); await $fs.mkdir($path.dirname(f), { recursive: true }); await $fs.writeFile(f, txt); };
await $mk('a.txt'); await $mk('src/index.js'); await $mk('src/lib/util.js'); await $mk('.git/config'); await $mk('node_modules/x/i.js'); await $mk('src/.env');
await $fs.symlink($path.join($root, 'src'), $path.join($root, 'atalho')).catch(() => {});
const $all = async (it) => { const out = []; for await (const f of it) out.push(f); return out.sort(); };
test('lista arquivos recursivamente, relativos e com /', async () => eq(await $all(walk($root)), ['a.txt', 'src/index.js', 'src/lib/util.js']));
test('é um async generator preguiçoso', async () => {
  const it = walk($root); const first = await it.next(); ok(!first.done && typeof first.value === 'string'); await it.return();
});
test('ENOENT sobe', async () => { try { for await (const _ of walk($path.join($root, 'nao-existe'))) {} ok(false); } catch (e) { eq(e.code, 'ENOENT'); } });
test('limpeza', async () => { await $fs.rm($root, { recursive: true, force: true }); ok(true); });`,
  solution: c`import { readdir } from 'node:fs/promises';
import path from 'node:path';

export async function* walk(dir, prefix = '') {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const rel = prefix ? prefix + '/' + entry.name : entry.name;
    if (entry.isDirectory()) yield* walk(path.join(dir, entry.name), rel);
    else if (entry.isFile()) yield rel;
    // isSymbolicLink(): ignorado de propósito
  }
}`,
  explain: c`´Dirent.isDirectory()´ não segue links simbólicos, então um link para a própria pasta não vira loop infinito. ´yield*´ delega para o generator da subpasta. Para árvores enormes, essa versão preguiçosa usa memória proporcional à profundidade, não ao número de arquivos.`,
});
add('m03-l2', {
  id: 'm03-l2-n2',
  prompt: c`**Node real.** Implemente ´writeJsonAtomic(file, data)´:

- Cria as pastas que faltarem.
- Escreve o JSON (indentado com 2 espaços e com ´\n´ no final) num arquivo temporário **na mesma pasta**, com nome único (use ´randomUUID´ de ´node:crypto´).
- Renomeia o temporário para o nome final com ´rename´.
- Se algo falhar, apaga o temporário antes de relançar o erro.

Os testes disparam 30 escritas concorrentes no mesmo arquivo e conferem que ele nunca fica corrompido.`,
  starter: c`import { writeFile, rename, mkdir, rm } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';

export async function writeJsonAtomic(file, data) {
  // seu código aqui
}`,
  tests: c`const $os = await import('node:os'); const $fs = await import('node:fs/promises'); const $path = await import('node:path');
const $dir = await $fs.mkdtemp($path.join($os.tmpdir(), 'atomic-'));
test('grava e cria pastas', async () => {
  const f = $path.join($dir, 'a/b/estado.json');
  await writeJsonAtomic(f, { n: 1 });
  eq(await $fs.readFile(f, 'utf8'), '{\n  "n": 1\n}\n');
});
test('escritas concorrentes nunca corrompem', async () => {
  const f = $path.join($dir, 'conc.json');
  await Promise.all(Array.from({ length: 30 }, (_, i) => writeJsonAtomic(f, { i, lixo: 'x'.repeat(20000) })));
  const final = JSON.parse(await $fs.readFile(f, 'utf8'));
  ok(Number.isInteger(final.i), 'arquivo final válido');
});
test('não sobra arquivo temporário', async () => {
  const left = (await $fs.readdir($dir)).filter((n) => n !== 'a' && n !== 'conc.json');
  eq(left, []);
});
test('falha limpa o temporário', async () => {
  const f = $path.join($dir, 'ruim.json');
  const circular = {}; circular.self = circular;
  await throws(() => writeJsonAtomic(f, circular));
  eq((await $fs.readdir($dir)).filter((n) => n.includes('ruim')), []);
});
test('limpeza', async () => { await $fs.rm($dir, { recursive: true, force: true }); ok(true); });`,
  solution: c`import { writeFile, rename, mkdir, rm } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';

export async function writeJsonAtomic(file, data) {
  const dir = path.dirname(file);
  await mkdir(dir, { recursive: true });
  const tmp = path.join(dir, '.' + path.basename(file) + '.' + randomUUID() + '.tmp');
  try {
    const json = JSON.stringify(data, null, 2) + '\n'; // lança antes de criar o arquivo se não der para serializar
    await writeFile(tmp, json);
    await rename(tmp, file);
  } catch (err) {
    await rm(tmp, { force: true });
    throw err;
  }
}`,
  explain: c`Com um nome de temporário fixo (´file + '.tmp'´), duas escritas concorrentes usariam o mesmo arquivo e uma poderia renomear o conteúdo pela metade da outra. O UUID resolve isso. O temporário fica na mesma pasta porque ´rename´ entre sistemas de arquivos diferentes falha com ´EXDEV´.`,
});

// ───────── Módulo 4 · streams de verdade ─────────
add('m04-l2', {
  id: 'm04-l2-n1',
  prompt: c`**Node real.** Implemente ´gzipFile(src, dest)´ com ´pipeline´ de ´node:stream/promises´:

- Lê ´src´ em stream, comprime com ´createGzip()´ e grava em ´dest´.
- Devolve ´{ bytesIn, bytesOut }´: bytes lidos da origem e bytes gravados no destino. Conte os bytes de entrada com uma etapa intermediária (um async generator no pipeline) e os de saída com ´stat´ ou com o ´bytesWritten´ do stream de escrita.
- Se a origem não existir, a Promise rejeita.

Os testes comprimem um arquivo de vários MB e descomprimem para comparar.`,
  starter: c`import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream/promises';

export async function gzipFile(src, dest) {
  // seu código aqui
}`,
  tests: c`const $os = await import('node:os'); const $fs = await import('node:fs/promises'); const $path = await import('node:path'); const $zlib = await import('node:zlib');
const $dir = await $fs.mkdtemp($path.join($os.tmpdir(), 'gz-'));
const $src = $path.join($dir, 'log.txt');
const $content = Array.from({ length: 60000 }, (_, i) => '2026-11-18T10:00:00Z GET /api/tarefas/' + (i % 50) + ' 200 12ms').join('\n');
await $fs.writeFile($src, $content);
test('comprime e o conteúdo volta igual', async () => {
  await gzipFile($src, $src + '.gz');
  eq($zlib.gunzipSync(await $fs.readFile($src + '.gz')).toString(), $content);
});
test('conta bytes de entrada e saída', async () => {
  const r = await gzipFile($src, $path.join($dir, 'b.gz'));
  eq(r.bytesIn, Buffer.byteLength($content));
  eq(r.bytesOut, (await $fs.stat($path.join($dir, 'b.gz'))).size);
  ok(r.bytesOut < r.bytesIn / 5, 'log repetitivo deveria comprimir bem');
});
test('origem inexistente rejeita', async () => { await throws(() => gzipFile($path.join($dir, 'nada.txt'), $path.join($dir, 'nada.gz'))); });
test('limpeza', async () => { await $fs.rm($dir, { recursive: true, force: true }); ok(true); });`,
  solution: c`import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream/promises';

export async function gzipFile(src, dest) {
  let bytesIn = 0;
  const out = createWriteStream(dest);
  await pipeline(
    createReadStream(src),
    async function* (source) {
      for await (const chunk of source) {
        bytesIn += chunk.length;
        yield chunk;
      }
    },
    createGzip(),
    out,
  );
  return { bytesIn, bytesOut: out.bytesWritten };
}`,
  explain: c`O generator no meio do pipeline é uma etapa "espiã": não muda os dados, só observa. O backpressure continua funcionando porque o ´for await´ só pede o próximo chunk quando o ´yield´ foi consumido pela etapa seguinte.`,
});
add('m04-l3', {
  id: 'm04-l3-n1',
  prompt: c`**Node real.** Implemente ´sumColumn(file, column)´, que lê um CSV grande em stream e soma uma coluna numérica.

- A primeira linha é o cabeçalho. ´column´ é o **nome** da coluna.
- Use ´createInterface´ de ´node:readline´ (com ´crlfDelay: Infinity´) sobre ´createReadStream´.
- Linhas vazias são puladas. Linhas com número de campos diferente do cabeçalho, ou valor não numérico, contam como inválidas.
- Devolve ´{ total, rows, invalid }´. Some em **centavos** (o valor tem duas casas decimais) e converta no final, para não acumular erro de ponto flutuante.
- Coluna inexistente no cabeçalho: lance um ´Error´.`,
  starter: c`import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

export async function sumColumn(file, column) {
  // seu código aqui
}`,
  tests: c`const $os = await import('node:os'); const $fs = await import('node:fs/promises'); const $path = await import('node:path');
const $dir = await $fs.mkdtemp($path.join($os.tmpdir(), 'csv-'));
const $file = $path.join($dir, 'vendas.csv');
const $lines = ['data,loja,valor'];
let $cents = 0;
for (let i = 0; i < 120000; i++) { const v = ((i % 997) * 13 + 7) / 100; $cents += Math.round(v * 100); $lines.push('2026-11-' + String(1 + (i % 28)).padStart(2, '0') + ',loja' + (i % 7) + ',' + v.toFixed(2)); }
$lines.splice(500, 0, 'quebrada,sem-valor'); $lines.splice(900, 0, '2026-11-01,loja1,abc'); $lines.splice(1200, 0, '');
await $fs.writeFile($file, $lines.join('\r\n'));
test('soma exata em centavos', async () => { const r = await sumColumn($file, 'valor'); eq(r.total, $cents / 100); });
test('conta linhas e inválidas', async () => { const r = await sumColumn($file, 'valor'); eq([r.rows, r.invalid], [120000, 2]); });
test('coluna inexistente lança', async () => { await throws(() => sumColumn($file, 'preco')); });
test('limpeza', async () => { await $fs.rm($dir, { recursive: true, force: true }); ok(true); });`,
  solution: c`import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

export async function sumColumn(file, column) {
  const rl = createInterface({ input: createReadStream(file), crlfDelay: Infinity });
  let header = null;
  let index = -1;
  let cents = 0, rows = 0, invalid = 0;
  try {
    for await (const line of rl) {
      if (!line.trim()) continue;
      const fields = line.split(',');
      if (!header) {
        header = fields;
        index = header.indexOf(column);
        if (index === -1) throw new Error('Coluna "' + column + '" não existe no cabeçalho');
        continue;
      }
      const value = Number(fields[index]);
      if (fields.length !== header.length || fields[index] === '' || !Number.isFinite(value)) { invalid++; continue; }
      cents += Math.round(value * 100);
      rows++;
    }
  } finally {
    rl.close();
  }
  return { total: cents / 100, rows, invalid };
}`,
  explain: c`´crlfDelay: Infinity´ faz o ´readline´ tratar ´\r\n´ como uma quebra só. O ´finally { rl.close() }´ garante que o arquivo seja fechado mesmo quando você lança no meio do ´for await´. Um CSV de verdade tem aspas e vírgulas dentro de campos: para isso use uma biblioteca como ´csv-parse´, que também trabalha em stream.`,
});

// ───────── Módulo 5 · servidores HTTP reais ─────────
add('m05-l1', {
  id: 'm05-l1-n1',
  prompt: c`**Node real.** Implemente ´createApp()´, que devolve um ´http.Server´ (sem chamar ´listen´):

- ´GET /saude´: 200 com ´{ ok: true }´.
- ´GET /eco?msg=texto´: 200 com ´{ msg: 'texto' }´. Sem o parâmetro: 400 com ´{ erro: 'msg obrigatório' }´.
- Qualquer outra rota: 404 com ´{ erro: 'Rota não encontrada' }´.
- Todas as respostas com ´content-type: application/json; charset=utf-8´ e ´content-length´ correto em bytes.

Os testes sobem seu servidor na porta 0 e fazem requisições com ´fetch´.`,
  starter: c`import { createServer } from 'node:http';

export function createApp() {
  return createServer((req, res) => {
    // seu código aqui
  });
}`,
  tests: c`const $events = await import('node:events');
const $server = createApp().listen(0, '127.0.0.1');
await $events.once($server, 'listening');
const $base = 'http://127.0.0.1:' + $server.address().port;
test('GET /saude', async () => { const r = await fetch($base + '/saude'); eq([r.status, await r.json()], [200, { ok: true }]); });
test('content-type JSON', async () => { const r = await fetch($base + '/saude'); ok(r.headers.get('content-type').startsWith('application/json')); });
test('eco com acento e content-length em bytes', async () => {
  const r = await fetch($base + '/eco?msg=' + encodeURIComponent('olá, mundo'));
  const raw = await r.text();
  eq(JSON.parse(raw), { msg: 'olá, mundo' });
  eq(Number(r.headers.get('content-length')), Buffer.byteLength(raw));
});
test('eco sem msg é 400', async () => eq((await fetch($base + '/eco')).status, 400));
test('404', async () => { const r = await fetch($base + '/nada'); eq([r.status, (await r.json()).erro], [404, 'Rota não encontrada']); });
test('fecha o servidor', async () => { $server.close(); ok(true); });`,
  solution: c`import { createServer } from 'node:http';

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
  });
  res.end(body);
}

export function createApp() {
  return createServer((req, res) => {
    const url = new URL(req.url, 'http://' + (req.headers.host ?? 'localhost'));
    if (req.method === 'GET' && url.pathname === '/saude') return sendJson(res, 200, { ok: true });
    if (req.method === 'GET' && url.pathname === '/eco') {
      const msg = url.searchParams.get('msg');
      if (msg === null) return sendJson(res, 400, { erro: 'msg obrigatório' });
      return sendJson(res, 200, { msg });
    }
    sendJson(res, 404, { erro: 'Rota não encontrada' });
  });
}`,
  explain: c`Devolver o servidor sem ´listen´ é o que deixa o app testável: o teste escolhe a porta (0) e fecha quando termina. É a mesma separação ´createApp´/´server.js´ que o projeto do módulo 6 pede.`,
});
add('m05-l2', {
  id: 'm05-l2-n1',
  prompt: c`**Node real.** Implemente ´createApp({ limit })´ com a rota ´POST /eco´, lendo o corpo de verdade do ´req´:

- ´content-type´ diferente de ´application/json´: 415.
- Corpo maior que ´limit´ bytes (padrão 1024): 413, sem ler o resto.
- JSON inválido: 400.
- Sucesso: 201 devolvendo ´{ recebido: <o JSON enviado>, bytes: <tamanho do corpo> }´.
- Outras rotas: 404. Erros sempre como ´{ erro: '...' }´.

Os testes mandam corpos com acentos, corpos gigantes e lixo.`,
  starter: c`import { createServer } from 'node:http';

export function createApp({ limit = 1024 } = {}) {
  return createServer(async (req, res) => {
    // seu código aqui
  });
}`,
  tests: c`const $events = await import('node:events');
const $server = createApp({ limit: 1024 }).listen(0, '127.0.0.1');
await $events.once($server, 'listening');
const $url = 'http://127.0.0.1:' + $server.address().port + '/eco';
const $post = (body, type = 'application/json') => fetch($url, { method: 'POST', headers: { 'content-type': type }, body });
test('201 com eco e bytes', async () => {
  const body = JSON.stringify({ nome: 'João', cidade: 'São Leopoldo' });
  const r = await $post(body);
  eq([r.status, await r.json()], [201, { recebido: { nome: 'João', cidade: 'São Leopoldo' }, bytes: Buffer.byteLength(body) }]);
});
test('400 com JSON inválido', async () => eq((await $post('{oops')).status, 400));
test('415 sem JSON', async () => eq((await $post('a=1', 'application/x-www-form-urlencoded')).status, 415));
test('413 acima do limite', async () => {
  const r = await $post(JSON.stringify({ x: 'a'.repeat(5000) })).catch((e) => ({ status: 'conexão encerrada', e }));
  ok(r.status === 413 || r.status === 'conexão encerrada', 'status ' + r.status);
});
test('servidor continua de pé depois do 413', async () => eq((await $post('{"a":1}')).status, 201));
test('404 em outra rota', async () => eq((await fetch($url.replace('/eco', '/x'))).status, 404));
test('fecha o servidor', async () => { $server.closeAllConnections(); $server.close(); ok(true); });`,
  solution: c`import { createServer } from 'node:http';

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(body) });
  res.end(body);
}

async function readJson(req, limit) {
  if (!String(req.headers['content-type'] ?? '').startsWith('application/json')) throw new HttpError(415, 'Envie application/json');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new HttpError(413, 'Corpo acima de ' + limit + ' bytes');
    chunks.push(chunk);
  }
  try {
    return { data: JSON.parse(Buffer.concat(chunks).toString('utf8')), size };
  } catch {
    throw new HttpError(400, 'JSON inválido');
  }
}

export function createApp({ limit = 1024 } = {}) {
  return createServer(async (req, res) => {
    try {
      if (req.method === 'POST' && req.url === '/eco') {
        const { data, size } = await readJson(req, limit);
        return sendJson(res, 201, { recebido: data, bytes: size });
      }
      throw new HttpError(404, 'Rota não encontrada');
    } catch (err) {
      const status = err instanceof HttpError ? err.status : 500;
      if (status === 413) res.setHeader('connection', 'close'); // não vale a pena ler o resto do corpo
      sendJson(res, status, { erro: status === 500 ? 'Erro interno' : err.message });
    }
  });
}`,
  explain: c`No 413 o cliente pode ainda estar enviando dados. Responder com ´connection: close´ evita que o servidor leia megabytes de lixo só para reaproveitar a conexão. Dependendo do momento, o cliente pode ver a conexão sendo encerrada em vez do 413, e por isso o teste aceita os dois.`,
});

// ───────── Módulo 7 · Express 5 de verdade ─────────
add('m07-l2', {
  id: 'm07-l2-n1',
  prompt: c`**Node real, com o Express 5 instalado no projeto.** Implemente ´createApp()´ com ´express´:

- ´POST /tarefas´: valida ´titulo´ (string, 1 a 120 caracteres depois de ´trim´). Inválido: 422 com ´{ erro: 'Dados inválidos', details: [...] }´. Válido: 201 com ´{ id, titulo }´ (´id´ sequencial começando em 1) e header ´location´.
- ´GET /tarefas/:id´: 200 com a tarefa. Se não existir, **lance** um erro com ´status = 404´ dentro de um handler ´async´ (sem ´try/catch´: deixe o Express 5 encaminhar).
- Middleware de erro com 4 parâmetros respondendo ´{ erro: mensagem }´ com o status do erro (500 se não houver, com mensagem genérica).
- 404 em JSON para rotas inexistentes.

Use Zod (também instalado) ou valide à mão.`,
  starter: c`import express from 'express';

export function createApp() {
  const app = express();
  app.use(express.json());

  // seu código aqui

  return app;
}`,
  tests: c`const $events = await import('node:events');
const $server = createApp().listen(0, '127.0.0.1');
await $events.once($server, 'listening');
const $base = 'http://127.0.0.1:' + $server.address().port;
const $post = (b) => fetch($base + '/tarefas', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
test('cria com 201 e location', async () => {
  const r = await $post({ titulo: '  Estudar streams  ' });
  eq([r.status, await r.json(), r.headers.get('location')], [201, { id: 1, titulo: 'Estudar streams' }, '/tarefas/1']);
});
test('422 com details', async () => {
  const r = await $post({ titulo: '   ' });
  const b = await r.json();
  eq(r.status, 422); ok(Array.isArray(b.details) && b.details.length > 0, 'details vazio');
});
test('busca por id', async () => eq(await (await fetch($base + '/tarefas/1')).json(), { id: 1, titulo: 'Estudar streams' }));
test('404 lançado em handler async', async () => { const r = await fetch($base + '/tarefas/999'); eq(r.status, 404); ok((await r.json()).erro); });
test('404 de rota inexistente em JSON', async () => { const r = await fetch($base + '/xyz'); eq(r.status, 404); ok(r.headers.get('content-type').includes('json')); });
test('fecha o servidor', async () => { $server.close(); ok(true); });`,
  solution: c`import express from 'express';
import { z } from 'zod';

const criarTarefa = z.object({ titulo: z.string().trim().min(1).max(120) });

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export function createApp() {
  const app = express();
  app.use(express.json());

  const tarefas = new Map();
  let nextId = 1;

  app.post('/tarefas', (req, res) => {
    const r = criarTarefa.safeParse(req.body ?? {});
    if (!r.success) return res.status(422).json({ erro: 'Dados inválidos', details: r.error.issues });
    const tarefa = { id: nextId++, titulo: r.data.titulo };
    tarefas.set(tarefa.id, tarefa);
    res.status(201).location('/tarefas/' + tarefa.id).json(tarefa);
  });

  app.get('/tarefas/:id', async (req, res) => {
    const tarefa = tarefas.get(Number(req.params.id));
    if (!tarefa) throw new HttpError(404, 'Tarefa não encontrada');
    res.json(tarefa);
  });

  app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada' }));

  app.use((err, req, res, _next) => {
    const status = err.status ?? err.statusCode ?? 500;
    res.status(status).json({ erro: status >= 500 ? 'Erro interno' : err.message });
  });

  return app;
}`,
  explain: c`O ´throw´ dentro do handler ´async´ chega no middleware de erro sem nenhum ´try/catch´: é o Express 5 em ação. Note o ´req.body ?? {}´: no Express 5, sem corpo JSON o ´req.body´ é ´undefined´. E o ´app.listen´ do Express devolve um ´http.Server´ comum, por isso o teste fecha com ´close()´ como nos módulos anteriores.`,
});
