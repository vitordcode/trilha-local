// Normaliza a saída para comparar: sem \r, linhas aparadas e sem linhas vazias.
export const norm = (s: string): string => s.replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean).join('\n');

// Respostas digitadas pelo aluno (public/app.js:484-485). `normResposta` iguala aspas, espaços e
// o `;` do fim; `normLines` separa a saída prevista em linhas, sem as vazias.
export const normResposta = (s: string | null | undefined): string => String(s ?? '').trim()
  .replace(/[“”"`]/g, "'").replace(/\s+/g, ' ').replace(/\s*([(){}[\],.;:=<>+\-*/!?&|])\s*/g, '$1').replace(/;$/, '');
export const normLines = (s: string | null | undefined): string[] =>
  String(s ?? '').replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean);
