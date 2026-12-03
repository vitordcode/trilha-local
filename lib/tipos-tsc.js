// O nome do resultado da conferência de tipos no desafio TS. O runner (runner-ts.js) põe esse resultado primeiro, e a
// página (src/web/exercise/resultado.ts) o reconhece pelo nome: só nele cada erro do tsc ganha uma linha.
// Sem nada do Node: a página importa este arquivo.
export const TIPOS = 'Tipos (tsc)';
