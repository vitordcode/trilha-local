// O React local das telas: os módulos ESM do react e do react-dom em modo desenvolvimento (com os avisos, como o de
// `key`), servidos em /sandbox/vendor/ para o import map do iframe. Tudo offline: gerados uma vez com o rolldown, a
// partir do node_modules, e guardados em .cache/tela-vendor/.
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const CACHE = path.join(ROOT, '.cache', 'tela-vendor');
const PREFIXO = '\0trilha-vendor:';

// Especificador → [arquivo em /sandbox/vendor/, módulo CommonJS de desenvolvimento que o pacote carrega]. Os nomes
// exportados vêm desse módulo.
const ENTRADAS = {
  react: ['react.js', 'react/cjs/react.development.js'],
  'react-dom': ['react-dom.js', 'react-dom/cjs/react-dom.development.js'],
  'react-dom/client': ['react-dom-client.js', 'react-dom/cjs/react-dom-client.development.js'],
  'react/jsx-runtime': ['react-jsx-runtime.js', 'react/cjs/react-jsx-runtime.development.js'],
  'react/jsx-dev-runtime': ['react-jsx-dev-runtime.js', 'react/cjs/react-jsx-dev-runtime.development.js'],
};

/** Especificador → caminho na origem da trilha (o import map do iframe põe a origem na frente). */
export const IMPORT_MAP = Object.fromEntries(Object.entries(ENTRADAS).map(([especificador, [arquivo]]) => [especificador, `/sandbox/vendor/${arquivo}`]));

// O React é CommonJS: empacotado, ele só teria o export default (o module.exports). Cada entrada reexporta as chaves
// do module.exports como exports nomeados de verdade, e `import { useState } from 'react'` funciona no navegador.
function moduloDeEntrada(especificador, nomes) {
  return `import m from ${JSON.stringify(especificador)};\nexport default m;\nexport const { ${nomes.join(', ')} } = m;\n`;
}

// Os nomes exportados por um módulo de desenvolvimento, carregando-o no Node (só acontece ao gerar o cache).
function nomesExportados(cjs) {
  const modulo = createRequire(import.meta.url)(path.join(ROOT, 'node_modules', cjs));
  return Object.keys(modulo).filter((nome) => nome !== 'default' && /^[A-Za-z_$][\w$]*$/.test(nome));
}

// Um build só, com as cinco entradas: o que elas têm em comum (o próprio React, o react-dom) vai para pedaços
// compartilhados, importados com caminho relativo (./chunk-….js). Todas usam a mesma instância do React.
async function gerar() {
  const { build } = await import('rolldown');
  const saida = await build({
    input: Object.fromEntries(Object.entries(ENTRADAS).map(([especificador, [arquivo]]) => [arquivo.slice(0, -'.js'.length), PREFIXO + especificador])),
    cwd: ROOT,
    platform: 'browser',
    tsconfig: false,
    write: false,
    logLevel: 'silent',
    plugins: [{
      name: 'trilha-vendor',
      resolveId: (id) => (id.startsWith(PREFIXO) ? id : null),
      load: (id) => {
        if (!id.startsWith(PREFIXO)) return null;
        const especificador = id.slice(PREFIXO.length);
        return moduloDeEntrada(especificador, nomesExportados(ENTRADAS[especificador][1]));
      },
    }],
    transform: { define: { 'process.env.NODE_ENV': '"development"' } },
    output: { format: 'esm', entryFileNames: '[name].js', chunkFileNames: 'chunk-[hash].js' },
  });
  return new Map(saida.output.map((o) => [o.fileName, o.code]));
}

async function versao(pacote, de = ROOT) {
  const arquivo = createRequire(path.join(de, 'package.json')).resolve(`${pacote}/package.json`);
  return JSON.parse(await readFile(arquivo, 'utf8')).version;
}

// A pasta do cache: as versões do react, do react-dom e do scheduler que ele usa, e um resumo deste arquivo e do
// rolldown (mudar o gerador gera um pacote novo em vez de servir o antigo).
async function pastaDoCache(cache) {
  const reactDom = path.join(ROOT, 'node_modules', 'react-dom');
  const resumo = createHash('sha256').update(await readFile(import.meta.filename)).update(await versao('rolldown')).digest('hex').slice(0, 8);
  return path.join(cache, `react-${await versao('react')}-${await versao('react-dom')}-${await versao('scheduler', reactDom)}-${resumo}`);
}

async function lerPasta(pasta) {
  const nomes = await readdir(pasta);
  return new Map(await Promise.all(nomes.map(async (nome) => [nome, await readFile(path.join(pasta, nome), 'utf8')])));
}

// Depois de gerar, as pastas de outras versões do React ou do gerador saem do cache (as .tmp são de quem ainda está
// gravando). Erros são ignorados: outro processo, como um servidor de antes da atualização, pode estar usando uma delas.
async function podarAntigas(cache, atual) {
  const nomes = await readdir(cache).catch(() => []);
  const antigas = nomes.filter((nome) => nome.startsWith('react-') && !nome.endsWith('.tmp') && nome !== atual);
  await Promise.all(antigas.map((nome) => rm(path.join(cache, nome), { recursive: true, force: true }).catch(() => {})));
}

/**
 * Lê o React local da pasta de cache (por padrão .cache/tela-vendor/), ou gera e grava. Grava numa pasta temporária e
 * renomeia: quem lê nunca vê uma pasta pela metade, e dois processos gerando ao mesmo tempo não se atropelam (o
 * segundo rename falha e fica a pasta do primeiro, igual). Devolve nome do arquivo → código.
 */
export async function prepararVendor(cache = CACHE) {
  const pasta = await pastaDoCache(cache);
  try {
    return await lerPasta(pasta);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  const arquivos = await gerar();
  const tmp = `${pasta}.${process.pid}.tmp`;
  await rm(tmp, { recursive: true, force: true });
  await mkdir(tmp, { recursive: true });
  for (const [nome, codigo] of arquivos) await writeFile(path.join(tmp, nome), codigo);
  try {
    await rename(tmp, pasta);
  } catch (err) {
    await rm(tmp, { recursive: true, force: true });
    if (err.code !== 'ENOTEMPTY' && err.code !== 'EEXIST') throw err;
    return arquivos;
  }
  await podarAntigas(cache, path.basename(pasta));
  return arquivos;
}

let vendor; // Promise<Map<nome, código>>, em memória durante a vida do processo

/** O código de /sandbox/vendor/<nome> (um módulo do React ou um pedaço compartilhado), ou undefined. */
export async function arquivoVendor(nome) {
  vendor ??= prepararVendor().catch((err) => {
    vendor = undefined; // tenta de novo no próximo pedido
    throw err;
  });
  return (await vendor).get(nome);
}
