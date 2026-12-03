// Estado da trilha na interface: liga a persistência (persistencia.ts) ao React e mostra os eventos
// do engine como avisos (toasts) e o modal de subida de Nv. O engine é puro; quem carimba `updatedAt`
// e grava (localStorage na hora, disco com debounce) é a persistência.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { IDX } from '../content/index.ts';
import type { ContentIndex } from '../content/index.ts';
import type { EngineEvent, Progress, Result } from '../engine/index.ts';
import { capacidadesDoServidor } from '../formats/capacidades.ts';
import type { Capability } from '../formats/types.ts';
import { getProgress, health, putProgress } from './api.ts';
import { criarPersistencia, LS_V2 } from './persistencia.ts';
import type { PersistenciaDeps, Sync } from './persistencia.ts';
import { Modal } from './ui/Modal.tsx';
import { Toasts, toast } from './ui/Toasts.tsx';

export type { Sync };

export interface Trilha {
  state: Progress;
  idx: ContentIndex;
  node: string | null;
  /** O que o servidor local sabe fazer; null enquanto o health não respondeu (não bloqueia nada). */
  capacidades: Capability[] | null;
  dataFile: string | null;
  sync: Sync;
  /** `fn` deve ser pura: antes de a abertura terminar, ela roda de novo sobre o estado escolhido. */
  apply(fn: (s: Progress) => Progress | Result): void;
  /** Exercícios refeitos sem XP nesta sessão. */
  practice: Set<string>;
  setPractice(id: string, on: boolean): void;
  /**
   * Quem segura uma alteração com debounce (o rascunho do desafio) registra aqui a função que a grava
   * na hora: o `pagehide` chama todas antes do PUT final, para ela entrar nele. Devolve o cancelamento.
   */
  antesDeSair(fn: () => void): () => void;
}

const depsDoNavegador = (): PersistenciaDeps => ({
  health,
  getProgress,
  putProgress,
  lerLocal(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  salvarLocal(s) {
    try { localStorage.setItem(LS_V2, JSON.stringify(s)); } catch { /* sem storage */ }
  },
  agora: () => Date.now(),
  agendar(fn, ms) {
    const t = setTimeout(fn, ms);
    return () => clearTimeout(t);
  },
  aviso: (msg, err) => console.warn(msg, err),
});

interface Subida { n: number; title: string; next: number | null; xp: number }

const Ctx = createContext<Trilha | null>(null);

export function TrilhaProvider({ children }: { children: ReactNode }) {
  const [p] = useState(() => criarPersistencia(depsDoNavegador()));
  const [state, setState] = useState<Progress>(() => p.estado);
  const [sync, setSync] = useState<Sync>('loading');
  const [node, setNode] = useState<string | null>(null);
  const [capacidades, setCapacidades] = useState<Capability[] | null>(null);
  const [dataFile, setDataFile] = useState<string | null>(null);
  const [practice, setPracticeSet] = useState<Set<string>>(() => new Set());
  const [subida, setSubida] = useState<Subida | null>(null);
  const pendentes = useRef(new Set<() => void>());

  useEffect(() => {
    let vivo = true;
    p.ouvir({
      estado: setState,
      sync: setSync,
      servidor: (h) => { setNode(h.node); setCapacidades(capacidadesDoServidor(h)); setDataFile(h.dataFile); },
      eventos: (events, s) => avisar(events, s.xp, setSubida),
    });
    void p.abrir(() => vivo);
    const sair = () => {
      for (const fn of pendentes.current) fn();
      p.despedida();
    };
    window.addEventListener('pagehide', sair);
    return () => {
      vivo = false;
      window.removeEventListener('pagehide', sair);
    };
  }, [p]);

  const apply = useCallback((fn: (s: Progress) => Progress | Result) => p.apply(fn), [p]);

  const setPractice = useCallback((id: string, on: boolean) => {
    setPracticeSet((prev) => {
      if (prev.has(id) === on) return prev;
      const next = new Set(prev);
      if (on) next.add(id); else next.delete(id);
      return next;
    });
  }, []);

  const antesDeSair = useCallback((fn: () => void) => {
    pendentes.current.add(fn);
    return () => { pendentes.current.delete(fn); };
  }, []);

  const value = useMemo<Trilha>(
    () => ({ state, idx: IDX, node, capacidades, dataFile, sync, apply, practice, setPractice, antesDeSair }),
    [state, node, capacidades, dataFile, sync, apply, practice, setPractice, antesDeSair],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <Toasts />
      {subida && (
        <Modal onClose={() => setSubida(null)} label={`Nv ${subida.n}`}>
          <div className="big">Nv {subida.n}</div>
          <h2>{subida.title}</h2>
          <p className="muted">Você subiu de nível. Próximo nível em {subida.next ? `${subida.next - subida.xp} XP` : '—'}.</p>
          <div className="row"><button className="btn primary" onClick={() => setSubida(null)}>Continuar</button></div>
        </Modal>
      )}
    </Ctx.Provider>
  );
}

function avisar(events: EngineEvent[], xp: number, setSubida: (s: Subida) => void): void {
  for (const e of events) {
    if (e.kind === 'xp') toast(<><b>+{e.amount} XP</b> {e.label}</>);
    else if (e.kind === 'meta') toast('Meta diária batida');
    else if (e.kind === 'conquista') toast(<>Conquista: <b>{e.name}</b></>);
    else if (e.kind === 'info') toast(e.text);
    else setSubida({ n: e.n, title: e.title, next: e.next, xp });
  }
}

export function useTrilha(): Trilha {
  const v = useContext(Ctx);
  if (!v) throw new Error('useTrilha precisa estar dentro de <TrilhaProvider>');
  return v;
}
