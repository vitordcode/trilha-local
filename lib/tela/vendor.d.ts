/** Especificador → caminho na origem da trilha (o import map do iframe põe a origem na frente). */
export const IMPORT_MAP: Record<string, string>;

/** O código de /sandbox/vendor/<nome> (um módulo do React ou um pedaço compartilhado), ou undefined. */
export function arquivoVendor(nome: string): Promise<string | undefined>;

/**
 * Lê o React local da pasta de cache (por padrão .cache/tela-vendor/), ou gera, grava e tira dela as pastas de outras
 * versões. Devolve nome do arquivo → código.
 */
export function prepararVendor(cache?: string): Promise<Map<string, string>>;
