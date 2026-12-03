// Os botões de largura da prévia de uma página (a tela e o exemplo com prévia) e a conta de como ela cabe na caixa.
// Função pura: o teste do Node confere a conta, e as duas Views usam o mesmo resultado (BotoesLargura e
// usePalcoLargura, em web/exercise/partes.tsx).
import { TELA_ALTURA } from './documento.ts';

export type Largura = 'ajustar' | 390 | 768 | 1024;
export const LARGURAS: readonly Largura[] = ['ajustar', 390, 768, 1024];

export interface Enquadro {
  /** 1, ou menos quando a largura pedida não cabe na caixa e a página encolhe por transform. */
  escala: number;
  /** O style do iframe: a largura pedida (ou a da caixa, em "ajustar") e a altura da tela. */
  frame: { width: number | string; height: number; transform?: string; marginInline?: number | string };
  /** A altura da caixa: a do iframe depois da escala. */
  alturaCaixa: number;
  /** " · 50%" quando a página encolhe; vazio quando não. */
  pct: string;
  /** O que a barra mostra: a largura da caixa em "ajustar", senão a largura pedida (e o pct). */
  medida: string;
}

/**
 * Como a página de largura `alvo` cabe numa caixa de `larguraCaixa` px: se não cabe, encolhe por transform, que não
 * muda a largura que a página vê (as media queries seguem a largura pedida). Com a caixa ainda sem medida (0), escala 1.
 */
export function enquadrar(alvo: 'ajustar' | number, larguraCaixa: number): Enquadro {
  const escala = alvo === 'ajustar' || !larguraCaixa || alvo <= larguraCaixa ? 1 : larguraCaixa / alvo;
  const pct = escala < 1 ? ` · ${Math.round(escala * 100)}%` : '';
  const frame: Enquadro['frame'] = alvo === 'ajustar'
    ? { width: '100%', height: TELA_ALTURA }
    : { width: alvo, height: TELA_ALTURA, transform: escala < 1 ? `scale(${escala})` : undefined, marginInline: escala < 1 ? 0 : 'auto' };
  const medida = alvo === 'ajustar' ? (larguraCaixa ? `${Math.round(larguraCaixa)} px` : '') : `${alvo} px${pct}`;
  return { escala, frame, alturaCaixa: Math.round(TELA_ALTURA * escala), pct, medida };
}
