/** Conteúdo de /sandbox/<nome> (harness.js ou testing-library.js); qualquer outro nome → null. */
export function arquivoSandbox(nome: string): Promise<{ tipo: string; corpo: string } | null>;
