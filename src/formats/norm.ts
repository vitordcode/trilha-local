// Normaliza a saída para comparar: sem \r, linhas aparadas e sem linhas vazias.
export const norm = (s: string): string => s.replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
