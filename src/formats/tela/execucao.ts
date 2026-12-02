// Controle das execuções de teste da tela, sem React nem DOM (coberto por test/tela-execucao.test.ts).
// Cada execução recebe um número de geração; editar o código (ou começar outra) muda a geração, e um resultado
// com número velho é descartado. A trava (`ocupado`) evita duas execuções juntas e só a execução dona dela a solta.

export interface Execucoes {
  /** Começa uma execução: o número dela e o sinal que a cancela. null se já tem uma em curso. */
  iniciar(): { g: number; signal: AbortSignal } | null;
  /** O código mudou: invalida o resultado pendente, cancela a execução em curso e solta a trava. true se havia uma. */
  editar(): boolean;
  /** O resultado da execução `g` ainda vale (nada mudou desde que ela começou). */
  valido(g: number): boolean;
  /** A execução `g` acabou (do jeito que for): solta a trava se ela ainda for dessa execução. */
  terminar(g: number): void;
  readonly ocupado: boolean;
}

export function criarExecucoes(): Execucoes {
  let geracao = 0;
  let atual: { g: number; ac: AbortController } | null = null;
  return {
    iniciar() {
      if (atual) return null;
      const ac = new AbortController();
      atual = { g: ++geracao, ac };
      return { g: atual.g, signal: ac.signal };
    },
    editar() {
      geracao++;
      const havia = atual;
      atual = null;
      havia?.ac.abort();
      return havia !== null;
    },
    valido: (g) => g === geracao,
    terminar(g) {
      if (atual?.g === g) atual = null;
    },
    get ocupado() {
      return atual !== null;
    },
  };
}
