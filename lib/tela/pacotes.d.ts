/** Especificador → [arquivo em /sandbox/vendor/, módulo CommonJS de desenvolvimento que o pacote carrega]. */
export const ENTRADAS: Record<string, [arquivo: string, cjs: string]>;

/** Especificador → caminho na origem da trilha (o import map do iframe põe a origem na frente). */
export const IMPORT_MAP: Record<string, string>;

/** Os pacotes de tipos dos pacotes do registro (@types/react, @types/react-dom): o tsc da tela pode lê-los. */
export const PACOTES_DE_TIPOS: string[];
