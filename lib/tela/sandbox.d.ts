/**
 * Conteúdo de /sandbox/<nome>: harness.js, testing-library.js ou vendor/<arquivo>.js (os módulos do React local, do
 * IMPORT_MAP de lib/tela/build.js, e os pedaços que eles importam); qualquer outro nome → null.
 */
export function arquivoSandbox(nome: string): Promise<{ tipo: string; corpo: string } | null>;
