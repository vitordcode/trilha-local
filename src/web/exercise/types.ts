// Contrato entre o cartão do exercício (ExerciseCard) e a tela de cada formato (src/formats/<tipo>/View.tsx).
// O cartão cuida do XP, das dicas e do rascunho; a View cuida só do corpo do formato e da sua resposta.
import type { Exercise } from '../../content/schema.ts';
import type { Mode } from '../../engine/index.ts';

export interface FormatViewProps<E extends Exercise> {
  ex: E;
  mode: Mode;
  /** Já resolvido (ou revelado): no progresso, no modo normal, ou neste cartão. Os controles param de responder. */
  solved: boolean;
  /** Tentativas erradas neste cartão. */
  missed: number;
  /** Pediu alguma dica da escada neste cartão. */
  hinted: boolean;
  onMiss(): void;
  onSolve(): void;
  onReveal(): void;
  /** Rascunho guardado (desafio); `undefined` se não houver. */
  draft: string | undefined;
  /** Guarda o rascunho com debounce; o cartão força a gravação ao sair da página. */
  setDraft(v: string): void;
}
