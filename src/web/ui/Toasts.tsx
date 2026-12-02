// Avisos curtos no canto da tela, como na v1: no máximo 3 ao mesmo tempo, cada um some em 3,2 s.
// `toast()` pode ser chamado de qualquer lugar; `<Toasts />` fica montado uma vez só.
import { useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';

interface Toast { id: number; content: ReactNode }

const MAX = 3;
const DURACAO = 3200;
let lista: Toast[] = [];
let seq = 0;
const ouvintes = new Set<() => void>();
const avisar = () => { for (const fn of ouvintes) fn(); };

export function toast(content: ReactNode): void {
  const id = ++seq;
  lista = [...lista, { id, content }].slice(-MAX);
  avisar();
  setTimeout(() => { lista = lista.filter((t) => t.id !== id); avisar(); }, DURACAO);
}

function subscribe(fn: () => void): () => void {
  ouvintes.add(fn);
  return () => { ouvintes.delete(fn); };
}
const ler = (): Toast[] => lista;

export function Toasts() {
  const atuais = useSyncExternalStore(subscribe, ler, ler);
  return (
    <div className="toasts" aria-live="polite">
      {atuais.map((t) => <div key={t.id} className="toast">{t.content}</div>)}
    </div>
  );
}
