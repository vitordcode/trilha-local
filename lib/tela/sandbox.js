// Arquivos servidos em /sandbox/* para o iframe da tela: o harness, a Testing Library num script só e o React local
// (vendor/*, de lib/tela/vendor.js). O servidor (server.js) e o verificador (scripts/tela-playwright.ts) usam esta
// mesma função.
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { arquivoVendor } from './vendor.js';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const HARNESS = path.join(import.meta.dirname, 'harness.js');
const CACHE = path.join(ROOT, '.cache', 'tela-vendor');
const TIPO_JS = 'text/javascript; charset=utf-8';

const ENTRADA_ID = '\0trilha-testing-library';
const ENTRADA = `import { screen, within, fireEvent, waitFor, configure } from '@testing-library/dom';
import userEvent from '@testing-library/user-event';
globalThis.__TL = { screen, within, fireEvent, waitFor, userEvent, configure };
`;
// Entra no nome do arquivo do cache: mudar a ENTRADA gera um pacote novo em vez de servir o antigo.
const ENTRADA_HASH = createHash('sha256').update(ENTRADA).digest('hex').slice(0, 8);

async function versao(pacote) {
  return JSON.parse(await readFile(path.join(ROOT, 'node_modules', pacote, 'package.json'), 'utf8')).version;
}

// Gera o IIFE uma vez por versão das bibliotecas e da entrada e guarda em .cache/tela-vendor/ (as próximas subidas só leem).
async function gerarTestingLibrary() {
  const nome = `testing-library-${await versao('@testing-library/dom')}-${await versao('@testing-library/user-event')}-${ENTRADA_HASH}.js`;
  const arquivo = path.join(CACHE, nome);
  try {
    return await readFile(arquivo, 'utf8');
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  const { build } = await import('rolldown');
  const saida = await build({
    input: ENTRADA_ID,
    cwd: ROOT,
    platform: 'browser',
    write: false,
    logLevel: 'silent',
    plugins: [{
      name: 'trilha-entrada',
      resolveId: (id) => (id === ENTRADA_ID ? ENTRADA_ID : null),
      load: (id) => (id === ENTRADA_ID ? ENTRADA : null),
    }],
    transform: { define: { 'process.env.NODE_ENV': '"production"' } },
    output: { format: 'iife', minify: true },
  });
  const codigo = saida.output[0].code;
  await mkdir(CACHE, { recursive: true });
  const tmp = `${arquivo}.${process.pid}.tmp`; // dois processos gerando ao mesmo tempo não se atropelam
  await writeFile(tmp, codigo);
  await rename(tmp, arquivo);
  return codigo;
}

let testingLibrary; // Promise<string>, em memória durante a vida do processo

export async function arquivoSandbox(nome) {
  if (nome === 'harness.js') return { tipo: TIPO_JS, corpo: await readFile(HARNESS, 'utf8') };
  if (nome === 'testing-library.js') {
    testingLibrary ??= gerarTestingLibrary().catch((err) => {
      testingLibrary = undefined; // tenta de novo no próximo pedido
      throw err;
    });
    return { tipo: TIPO_JS, corpo: await testingLibrary };
  }
  if (nome.startsWith('vendor/')) {
    const corpo = await arquivoVendor(nome.slice('vendor/'.length));
    return corpo === undefined ? null : { tipo: TIPO_JS, corpo };
  }
  return null;
}
