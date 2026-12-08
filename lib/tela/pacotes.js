// Os pacotes que uma tela React pode importar, num lugar só: o servidor (a montagem, as regras dos imports, o React de
// /sandbox/vendor/ e as pastas que o tsc pode ler) e a página (o import map do iframe) usam este registro. Sem import
// do Node: a página também o carrega.

/**
 * Especificador → [arquivo em /sandbox/vendor/, módulo CommonJS de desenvolvimento que o pacote carrega]. Os nomes
 * exportados vêm desse módulo (vendor.js).
 */
export const ENTRADAS = {
  react: ['react.js', 'react/cjs/react.development.js'],
  'react-dom': ['react-dom.js', 'react-dom/cjs/react-dom.development.js'],
  'react-dom/client': ['react-dom-client.js', 'react-dom/cjs/react-dom-client.development.js'],
  'react/jsx-runtime': ['react-jsx-runtime.js', 'react/cjs/react-jsx-runtime.development.js'],
  'react/jsx-dev-runtime': ['react-jsx-dev-runtime.js', 'react/cjs/react-jsx-dev-runtime.development.js'],
};

/** Especificador → caminho na origem da trilha (o import map do iframe põe a origem na frente). */
export const IMPORT_MAP = Object.fromEntries(Object.entries(ENTRADAS).map(([especificador, [arquivo]]) => [especificador, `/sandbox/vendor/${arquivo}`]));

/** Os pacotes de tipos dos pacotes do registro (@types/react, @types/react-dom): o tsc da tela pode lê-los. */
export const PACOTES_DE_TIPOS = [...new Set(Object.keys(ENTRADAS).map((especificador) => `@types/${especificador.split('/')[0]}`))];
