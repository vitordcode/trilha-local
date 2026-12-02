(() => {
const c = (s, ...v) => String.raw(s, ...v).replace(/´/g, '`').replace(/§\{/g, '${');

registerModule({
  id: 'm03', num: 3,
  title: 'Módulos do core: path, fs e events',
  summary: 'Caminhos de arquivo sem armadilhas, sistema de arquivos com Promises e o EventEmitter que está por trás de quase tudo no Node.',
  goals: [
    'Montar caminhos portáveis com ´node:path´ e saber a diferença entre ´join´ e ´resolve´',
    'Ler, escrever, listar e criar pastas com ´node:fs/promises´, tratando ´ENOENT´ e afins',
    'Escrever código que depende de ´fs´ e continua testável, por injeção de dependência',
    'Usar e implementar um ´EventEmitter´, incluindo o comportamento especial do evento ´error´',
  ],
  lessons: [
    {
      id: 'm03-l1', title: 'path e URLs de arquivo', minutes: 20,
      theory: c`
Nunca monte caminhos concatenando strings com ´'/'´. No Windows o separador é ´\´, e barras duplicadas ou ´..´ viram bugs sutis.

´´´js
import path from 'node:path';

path.join('src', 'rotas', '..', 'app.js');   // 'src/app.js'
path.resolve('src', 'app.js');               // '/home/vitor/projeto/src/app.js'
path.basename('/a/b/foto.png', '.png');      // 'foto'
path.extname('relatorio.final.pdf');         // '.pdf'
path.parse('/a/b/foto.png');                 // { root, dir, base, ext, name }
´´´

- ´join´ só junta e normaliza. O resultado pode continuar relativo.
- ´resolve´ sempre devolve um caminho **absoluto**: processa da direita para a esquerda até achar um absoluto e, se não achar, usa ´process.cwd()´.

> ´process.cwd()´ é a pasta de onde o comando foi rodado, não a pasta do arquivo. Para achar arquivos "ao lado do código", use ´import.meta.dirname´ em ESM ou ´__dirname´ em CommonJS.
`,
      exercises: [
        { id: 'm03-l1-e1', type: 'saida', prompt: 'Rodando no Linux, o que aparece?',
          code: c`import path from 'node:path';

console.log(path.join('/srv', 'app', '../logs', 'hoje.log'));
console.log(path.extname('backup.tar.gz'));
console.log(path.basename('/fotos/ferias.jpeg', '.jpeg'));
console.log(path.resolve('/etc', '/var', 'www'));`,
          answer: '/srv/logs/hoje.log\n.gz\nferias\n/var/www',
          explain: c`´extname´ pega só a última extensão. Em ´resolve´, o ´'/var'´ é absoluto, então tudo à esquerda dele é descartado.` },
        { id: 'm03-l1-e2', type: 'quiz', q: 'Você roda `node scripts/seed.js` a partir da raiz do projeto. Dentro de `seed.js`, `readFile("dados.json")` procura o arquivo onde?',
          options: ['Na pasta ´scripts/´', 'Na raiz do projeto, que é o ´process.cwd()´', 'Na pasta home do usuário', 'Na pasta do executável do Node'], answer: 1,
          explain: c`Caminhos relativos em ´fs´ são resolvidos a partir de ´process.cwd()´. Se alguém rodar o script de outra pasta, quebra. Use ´path.join(import.meta.dirname, 'dados.json')´.` },
        { id: 'm03-l1-e3', type: 'lacuna', prompt: 'Monte o caminho de `templates/email.html` relativo ao arquivo atual, em ESM.',
          code: c`import { readFile } from 'node:fs/promises';
import path from 'node:path';

const file = path.{{0}}(import.meta.{{1}}, 'templates', 'email.html');
const html = await readFile(file, '{{2}}');`,
          answers: [['join', 'resolve'], ['dirname'], ['utf8', 'utf-8']],
          explain: c`Sem o encoding, ´readFile´ devolve um ´Buffer´ com os bytes. Com ´'utf8'´, devolve uma string.` },
        { id: 'm03-l1-e4', type: 'lacuna', prompt: 'Antes do Node 20.11 não existia `import.meta.dirname`. Como se fazia, e ainda se faz em código legado:',
          code: c`import { {{0}} } from 'node:url';
import path from 'node:path';

const __filename = fileURLToPath(import.meta.{{1}});
const __dirname = path.{{2}}(__filename);`,
          answers: [['fileURLToPath'], ['url'], ['dirname']],
          explain: c`´import.meta.url´ é uma URL ´file:///...´, não um caminho. ´fileURLToPath´ converte corretamente, inclusive acentos e espaços (que na URL viram ´%C3%A3´ e ´%20´).` },
        { id: 'm03-l1-e5', type: 'desafio',
          prompt: c`Implemente ´joinPosix(...partes)´, uma versão simplificada de ´path.posix.join´:

- Junta as partes com ´/´ e remove barras repetidas.
- Resolve ´.´ (ignora) e ´..´ (sobe um nível).
- Caminho absoluto (começando com ´/´) nunca sobe acima da raiz.
- Caminho relativo mantém os ´..´ que sobrarem no início.
- Resultado vazio vira ´'.'´. Preserve a barra final se a última parte terminar com ´/´.`,
          starter: c`function joinPosix(...parts) {
  // seu código aqui
}`,
          tests: c`test('junta simples', () => eq(joinPosix('a', 'b', 'c.js'), 'a/b/c.js'));
test('remove barras duplicadas', () => eq(joinPosix('a//', '/b'), 'a/b'));
test('resolve ..', () => eq(joinPosix('src', 'rotas', '..', 'app.js'), 'src/app.js'));
test('ignora .', () => eq(joinPosix('./a', '.', 'b'), 'a/b'));
test('absoluto não sobe da raiz', () => eq(joinPosix('/', '..', '..', 'etc'), '/etc'));
test('relativo mantém .. sobrando', () => eq(joinPosix('a', '..', '..', 'b'), '../b'));
test('vazio vira .', () => eq(joinPosix('a', '..'), '.'));
test('barra final', () => eq(joinPosix('a', 'b/'), 'a/b/'));`,
          solution: c`function joinPosix(...parts) {
  const raw = parts.filter((p) => p !== '').join('/');
  const absolute = raw.startsWith('/');
  const trailing = raw.endsWith('/') && raw.length > 1;
  const out = [];
  for (const seg of raw.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') {
      if (out.length && out[out.length - 1] !== '..') out.pop();
      else if (!absolute) out.push('..');
      continue;
    }
    out.push(seg);
  }
  let result = (absolute ? '/' : '') + out.join('/');
  if (!result) result = '.';
  if (trailing && result !== '/' && result !== '.') result += '/';
  return result;
}`,
          explain: c`É exatamente a lógica de ´normalize´ dentro do ´path´ do Node: uma pilha de segmentos. Saber isso ajuda a entender ataques de *path traversal* (´../../etc/passwd´), que você vai bloquear no módulo de segurança.` },
      ],
    },
    {
      id: 'm03-l2', title: 'fs/promises no dia a dia', minutes: 30,
      theory: c`
Use ´node:fs/promises´ por padrão. As versões ´*Sync´ (´readFileSync´) bloqueiam o event loop e só fazem sentido em scripts de inicialização ou CLIs curtas.

´´´js
import { readFile, writeFile, mkdir, readdir, stat, rm, rename } from 'node:fs/promises';

await mkdir('saida/relatorios', { recursive: true });     // não falha se já existir
await writeFile('saida/a.json', JSON.stringify(dados, null, 2));
const itens = await readdir('saida', { withFileTypes: true });
for (const it of itens) console.log(it.name, it.isDirectory());
await rm('tmp', { recursive: true, force: true });       // como rm -rf
´´´

Erros mais comuns e o ´err.code´ de cada um:

| code | significado |
|---|---|
| ´ENOENT´ | arquivo ou pasta não existe |
| ´EEXIST´ | já existe (ao criar sem ´recursive´) |
| ´EACCES´ / ´EPERM´ | sem permissão |
| ´EISDIR´ | esperava um arquivo, recebeu uma pasta |

> Evite "checar se existe e depois abrir" (´access´ + ´readFile´). Entre as duas chamadas o arquivo pode sumir. Tente abrir direto e trate o ´ENOENT´.
`,
      exercises: [
        { id: 'm03-l2-e1', type: 'lacuna', prompt: 'Leia um JSON opcional: se não existir, use o padrão. Qualquer outro erro deve subir.',
          code: c`async function lerConfig(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (err) {
    if (err.{{0}} === '{{1}}') return { tema: 'escuro' };
    {{2}} err;
  }
}`,
          answers: [['code'], ['ENOENT'], ['throw']],
          explain: c`Note que um JSON malformado lança ´SyntaxError´, que não tem ´code´, e por isso sobe. É o comportamento certo: arquivo corrompido não deve virar configuração padrão em silêncio.` },
        { id: 'm03-l2-e2', type: 'lacuna', prompt: 'Liste só os arquivos `.md` de uma pasta, ignorando subpastas.',
          code: c`const entries = await readdir(dir, { {{0}}: true });
const markdowns = entries
  .filter((e) => e.{{1}}() && e.name.endsWith('.md'))
  .map((e) => path.join(dir, e.name));`,
          answers: [['withFileTypes'], ['isFile']],
          explain: c`Sem ´withFileTypes´ você recebe só nomes e precisaria de um ´stat´ por arquivo. Com ele, o tipo vem junto, numa chamada só. Para descer em subpastas existe ´readdir(dir, { recursive: true })´ (Node 20+).` },
        { id: 'm03-l2-e3', type: 'quiz', q: 'Você precisa gravar um arquivo de estado que nunca pode ficar pela metade, mesmo se o processo morrer no meio da escrita. Qual estratégia?',
          options: ['´writeFile´ direto no arquivo final', 'Escrever num arquivo temporário na mesma pasta e depois usar ´rename´ para o nome final', '´appendFile´ linha por linha', 'Usar ´writeFileSync´, porque é síncrono'], answer: 1,
          explain: c`´rename´ dentro do mesmo sistema de arquivos é **atômico**: quem ler vê o arquivo antigo inteiro ou o novo inteiro. ´writeFile´ trunca o arquivo antes de escrever, e uma queda no meio deixa lixo.` },
        { id: 'm03-l2-e4', type: 'desafio',
          prompt: c`Implemente um repositório de dados em arquivo JSON, recebendo o ´fs´ por parâmetro para que seja testável sem disco.

´createJsonStore(fs, file)´ devolve ´{ read, write, update }´:

- ´read()´: devolve o conteúdo parseado. Se o arquivo não existir (´ENOENT´), devolve ´{}´.
- ´write(data)´: grava de forma **atômica**: escreve em ´file + '.tmp'´ e depois chama ´fs.rename´.
- ´update(fn)´: lê, aplica ´fn(dados)´ (que pode ser async), grava e devolve o novo valor.
- Chamadas concorrentes de ´update´ não podem perder escritas: execute uma de cada vez.

O ´fs´ falso dos testes tem ´readFile(path, enc)´, ´writeFile(path, data)´ e ´rename(de, para)´, todos async.`,
          starter: c`function createJsonStore(fs, file) {
  async function read() {}
  async function write(data) {}
  async function update(fn) {}
  return { read, write, update };
}`,
          tests: c`function fakeFs(initial = {}) {
  const files = new Map(Object.entries(initial));
  return {
    files,
    async readFile(p) { await sleep(1); if (!files.has(p)) { const e = new Error('nope'); e.code = 'ENOENT'; throw e; } return files.get(p); },
    async writeFile(p, d) { await sleep(1); files.set(p, d); },
    async rename(a, b) { files.set(b, files.get(a)); files.delete(a); },
  };
}
test('read sem arquivo devolve {}', async () => eq(await createJsonStore(fakeFs(), 'db.json').read(), {}));
test('read parseia', async () => eq(await createJsonStore(fakeFs({ 'db.json': '{"a":1}' }), 'db.json').read(), { a: 1 }));
test('write é atômico (usa .tmp + rename)', async () => {
  const fs = fakeFs(); const s = createJsonStore(fs, 'db.json');
  await s.write({ b: 2 });
  eq(JSON.parse(fs.files.get('db.json')), { b: 2 });
  ok(!fs.files.has('db.json.tmp'), 'o .tmp deveria ter sido renomeado');
});
test('update devolve o novo valor', async () => {
  const s = createJsonStore(fakeFs(), 'db.json');
  eq(await s.update((d) => ({ ...d, n: 1 })), { n: 1 });
});
test('updates concorrentes não perdem escrita', async () => {
  const s = createJsonStore(fakeFs({ 'db.json': '{"n":0}' }), 'db.json');
  await Promise.all(Array.from({ length: 20 }, () => s.update(async (d) => { await sleep(1); return { n: d.n + 1 }; })));
  eq((await s.read()).n, 20);
});
test('erro diferente de ENOENT sobe', async () => {
  const fs = fakeFs(); fs.readFile = async () => { const e = new Error('perm'); e.code = 'EACCES'; throw e; };
  await throws(() => createJsonStore(fs, 'x').read());
});`,
          solution: c`function createJsonStore(fs, file) {
  let chain = Promise.resolve();

  async function read() {
    try {
      return JSON.parse(await fs.readFile(file, 'utf8'));
    } catch (err) {
      if (err.code === 'ENOENT') return {};
      throw err;
    }
  }

  async function write(data) {
    const tmp = file + '.tmp';
    await fs.writeFile(tmp, JSON.stringify(data, null, 2));
    await fs.rename(tmp, file);
  }

  function update(fn) {
    const run = chain.then(async () => {
      const next = await fn(await read());
      await write(next);
      return next;
    });
    chain = run.catch(() => {}); // um erro não quebra a fila
    return run;
  }

  return { read, write, update };
}`,
          explain: c`A "fila" é uma Promise encadeada: cada ´update´ só começa depois da anterior. É um mutex de uma linha. Sem ela, duas atualizações leem o mesmo valor antigo e uma escrita some (*lost update*). Você vai reencontrar esse problema em banco de dados, resolvido com transações.` },
      ],
    },
    {
      id: 'm03-l3', title: 'EventEmitter', minutes: 30,
      theory: c`
´EventEmitter´ é a base de ´http.Server´, streams, ´process´ e sockets. A ideia é simples: quem emite não conhece quem escuta.

´´´js
import { EventEmitter, once } from 'node:events';

class Fila extends EventEmitter {
  add(job) { this.emit('job', job); }
}
const fila = new Fila();
fila.on('job', (j) => console.log('processando', j.id));
fila.once('job', () => console.log('primeiro job!'));
fila.add({ id: 1 });

const [valor] = await once(fila, 'pronto'); // espera um evento como Promise
´´´

Três fatos que derrubam muita gente:

- ´emit()´ é **síncrono**: chama cada listener na hora, na ordem em que foram registrados.
- Emitir ´'error'´ **sem** nenhum listener de ´error´ lança a exceção e pode derrubar o processo.
- Mais de 10 listeners no mesmo evento gera o aviso ´MaxListenersExceededWarning´, quase sempre sinal de vazamento (listener registrado a cada requisição e nunca removido).
`,
      exercises: [
        { id: 'm03-l3-e1', type: 'saida', prompt: 'Qual a ordem?',
          code: c`import { EventEmitter } from 'node:events';

const ee = new EventEmitter();
ee.on('x', (n) => console.log('a', n));
ee.once('x', (n) => console.log('b', n));
console.log('antes');
ee.emit('x', 1);
ee.emit('x', 2);
console.log('depois', ee.listenerCount('x'));`,
          answer: 'antes\na 1\nb 1\na 2\ndepois 1',
          explain: c`´emit´ executa os listeners imediatamente, então "depois" só aparece no fim. O listener de ´once´ se remove antes de ser chamado e não vê o segundo evento.` },
        { id: 'm03-l3-e2', type: 'quiz', q: 'O que acontece aqui?',
          code: c`const ee = new EventEmitter();
ee.emit('error', new Error('conexão caiu'));
console.log('continua');`,
          options: ['Nada, o evento é ignorado', 'Imprime "continua"', 'Lança o erro: sem listener de ´error´, ´emit´ joga a exceção', 'Imprime um aviso e continua'], answer: 2,
          explain: c`É uma regra especial do ´EventEmitter´. Por isso todo stream e todo socket que você criar precisa de ´.on('error', ...)´, ou de ´pipeline()´, que trata os erros por você.` },
        { id: 'm03-l3-e3', type: 'lacuna', prompt: 'Espere o servidor começar a escutar, transformando o evento em Promise.',
          code: c`import { createServer } from 'node:http';
import { {{0}} } from 'node:events';

const server = createServer(handler);
server.listen(0);
await once(server, '{{1}}');
const { port } = server.{{2}}();
console.log('ouvindo na porta', port);`,
          answers: [['once'], ['listening'], ['address']],
          explain: c`´listen(0)´ pede ao sistema uma porta livre qualquer. É o truque que você vai usar nos testes de API do módulo 6, para rodar vários servidores em paralelo sem conflito.` },
        { id: 'm03-l3-e4', type: 'lacuna', prompt: 'Remova o listener quando não precisar mais dele, para evitar vazamento.',
          code: c`function aguardarResposta(socket, id) {
  return new Promise((resolve) => {
    function onMessage(msg) {
      if (msg.id !== id) return;
      socket.{{0}}('message', {{1}});
      resolve(msg);
    }
    socket.on('message', onMessage);
  });
}`,
          answers: [['off', 'removeListener'], ['onMessage']],
          explain: c`Para remover você precisa da **mesma referência** de função. Por isso o listener tem nome. Uma arrow function anônima passada a ´on´ nunca mais pode ser removida individualmente.` },
        { id: 'm03-l3-e5', type: 'desafio',
          prompt: c`Implemente ´MiniEmitter´ com o comportamento do ´EventEmitter´ real:

- ´on(evento, fn)´ e ´once(evento, fn)´ devolvem ´this´ (para encadear).
- ´off(evento, fn)´ remove **uma** ocorrência daquele listener, inclusive um registrado com ´once´.
- ´emit(evento, ...args)´ chama os listeners na ordem, de forma síncrona, e devolve ´true´ se havia algum listener.
- Um listener que remove outro durante o ´emit´ não pode afetar a emissão atual.
- ´emit('error', err)´ sem listener de ´error´ lança ´err´.
- ´listenerCount(evento)´.`,
          starter: c`class MiniEmitter {
  constructor() {
    this.events = new Map();
  }
  on(event, fn) {}
  once(event, fn) {}
  off(event, fn) {}
  emit(event, ...args) {}
  listenerCount(event) {}
}`,
          tests: c`test('on + emit com argumentos', () => { const e = new MiniEmitter(); let got; e.on('a', (x, y) => { got = x + y; }); e.emit('a', 2, 3); eq(got, 5); });
test('emit devolve se havia listener', () => { const e = new MiniEmitter(); eq(e.emit('nada'), false); e.on('a', () => {}); eq(e.emit('a'), true); });
test('ordem de registro', () => { const e = new MiniEmitter(); const out = []; e.on('a', () => out.push(1)).on('a', () => out.push(2)); e.emit('a'); eq(out, [1, 2]); });
test('once dispara uma vez', () => { const e = new MiniEmitter(); let n = 0; e.once('a', () => n++); e.emit('a'); e.emit('a'); eq(n, 1); eq(e.listenerCount('a'), 0); });
test('off remove, inclusive once', () => {
  const e = new MiniEmitter(); let n = 0; const f = () => n++;
  e.on('a', f); e.off('a', f); e.once('b', f); e.off('b', f); e.emit('a'); e.emit('b'); eq(n, 0);
});
test('remover durante emit não afeta a emissão atual', () => {
  const e = new MiniEmitter(); const out = [];
  const b = () => out.push('b');
  e.on('a', () => { out.push('a'); e.off('a', b); }); e.on('a', b);
  e.emit('a'); e.emit('a'); eq(out, ['a', 'b', 'a']);
});
test('error sem listener lança', () => { const e = new MiniEmitter(); try { e.emit('error', new Error('x')); ok(false); } catch (err) { eq(err.message, 'x'); } });
test('error com listener não lança', () => { const e = new MiniEmitter(); let m; e.on('error', (err) => { m = err.message; }); e.emit('error', new Error('y')); eq(m, 'y'); });`,
          solution: c`class MiniEmitter {
  constructor() {
    this.events = new Map();
  }
  on(event, fn) {
    if (!this.events.has(event)) this.events.set(event, []);
    this.events.get(event).push({ fn, once: false });
    return this;
  }
  once(event, fn) {
    this.on(event, fn);
    const list = this.events.get(event);
    list[list.length - 1].once = true;
    return this;
  }
  off(event, fn) {
    const list = this.events.get(event);
    if (!list) return this;
    const i = list.findIndex((l) => l.fn === fn);
    if (i !== -1) list.splice(i, 1);
    return this;
  }
  emit(event, ...args) {
    const list = this.events.get(event);
    if (!list || list.length === 0) {
      if (event === 'error') throw args[0] instanceof Error ? args[0] : new Error('Unhandled error');
      return false;
    }
    for (const l of [...list]) { // cópia: mudanças durante o emit não afetam esta volta
      if (l.once) this.off(event, l.fn);
      l.fn.apply(this, args);
    }
    return true;
  }
  listenerCount(event) {
    return this.events.get(event)?.length ?? 0;
  }
}`,
          explain: c`O ´[...list]´ antes do ´for´ é o detalhe que o Node real também usa (ele copia o array de listeners). E o listener de ´once´ é removido **antes** de ser chamado: assim, se ele emitir o mesmo evento de novo, não entra em recursão.` },
      ],
    },
  ],
  project: {
    id: 'm03-p', title: 'Organizador de pastas',
    brief: c`
Construa ´organizar.js´: arruma uma pasta bagunçada (tipo Downloads) movendo cada arquivo para uma subpasta pela categoria.

´´´sh
node organizar.js ~/Downloads --dry-run
node organizar.js ~/Downloads --regras=regras.json
´´´

Categorias padrão: ´imagens´ (jpg, png, webp, gif, svg), ´documentos´ (pdf, docx, xlsx, txt, md), ´compactados´ (zip, rar, 7z, tar, gz), ´codigo´ (js, ts, json, html, css) e ´outros´.

O núcleo deve ser uma classe ´Organizador extends EventEmitter´ que emite ´'movido'´, ´'ignorado'´, ´'conflito'´ e ´'fim'´. A CLI só escuta esses eventos e imprime.
`,
    starter: c`organizar/
  organizar.js        # CLI: argv, listeners de eventos, saída
  src/
    organizador.js    # class Organizador extends EventEmitter
    categorias.js     # extensão -> categoria (e merge com regras.json)
    nomes.js          # resolve conflitos: foto.png -> foto (1).png`,
    requirements: [
      'Usa apenas ´node:fs/promises´, ´node:path´ e ´node:events´',
      'Move só arquivos do primeiro nível; subpastas existentes são ignoradas (evento ´ignorado´)',
      '´--dry-run´ mostra o que faria sem mover nada',
      'Conflito de nome não sobrescreve: gera ´nome (1).ext´, ´nome (2).ext´ e emite ´conflito´',
      'Extensão comparada sem diferenciar maiúsculas (´FOTO.JPG´ é imagem)',
      '´--regras=arquivo.json´ permite acrescentar ou trocar categorias',
      'Evento ´fim´ traz um resumo ´{ movidos, ignorados, conflitos, porCategoria }´ que a CLI imprime',
      'Erros por arquivo (permissão, por exemplo) não interrompem o resto: são contados e listados no fim',
    ],
    stretch: [
      'Adicione ´--desfazer´: grave um log ´.organizar-log.json´ com cada movimento e implemente a reversão',
      'Adicione ´--watch´ com ´fs.watch´ para organizar arquivos novos assim que aparecerem',
      'Escreva testes do ´Organizador´ usando uma pasta temporária de ´fs.mkdtemp(os.tmpdir())´',
    ],
  },
});
})();
