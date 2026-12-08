// Formatos de número das telas da jornada, num lugar só (a barra lateral e as views usam os mesmos).

/**
 * A porcentagem, como "59%", arredondada para baixo: 59,76% não aparece como os 60% que liberam a etapa seguinte. O
 * epsilon segura a conta de ponto flutuante (0,29 * 100 dá 28,999…, e seria 28%).
 */
export const pct = (p: number): string => `${Math.floor(p * 100 + 1e-9)}%`;
