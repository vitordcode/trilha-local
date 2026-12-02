// Gravação com debounce (600 ms, como na v1) para o que se digita num editor: a entrega do projeto e o
// playground. O que ainda não foi gravado sai na hora ao desmontar e no `pagehide` (o store chama `agora`
// antes do PUT final), o mesmo caminho do rascunho do desafio em ExerciseCard.
import { useCallback, useEffect, useRef } from 'react';
import { useTrilha } from './store.tsx';

export const ADIAMENTO_MS = 600;

export function useAdiado<T>(gravar: (v: T) => void): {
  /** Guarda `v` e grava daqui a 600 ms, se nada mudar antes. */
  mudar(v: T): void;
  /** Grava agora o que estiver pendente. */
  agora(): void;
  /** Esquece o pendente sem gravar. */
  descartar(): void;
} {
  const { antesDeSair } = useTrilha();
  const fn = useRef(gravar);
  useEffect(() => { fn.current = gravar; });
  const pendente = useRef<{ v: T; timer: ReturnType<typeof setTimeout> } | null>(null);

  const descartar = useCallback(() => {
    if (pendente.current) clearTimeout(pendente.current.timer);
    pendente.current = null;
  }, []);

  const agora = useCallback(() => {
    const p = pendente.current;
    if (!p) return;
    descartar();
    fn.current(p.v);
  }, [descartar]);

  useEffect(() => {
    const cancelar = antesDeSair(agora);
    return () => {
      cancelar();
      agora();
    };
  }, [antesDeSair, agora]);

  const mudar = useCallback((v: T) => {
    descartar();
    pendente.current = { v, timer: setTimeout(agora, ADIAMENTO_MS) };
  }, [agora, descartar]);

  return { mudar, agora, descartar };
}
