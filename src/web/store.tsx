// Estado da trilha na interface: progresso, sincronização com o disco e os avisos dos eventos do engine.
// O engine é puro; quem carimba `updatedAt` e grava (localStorage na hora, disco com debounce) é este arquivo.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { IDX } from '../content/index.ts';
import type { ContentIndex } from '../content/index.ts';
import { escolherEstadoInicial, migrate } from '../engine/index.ts';
import type { EngineEvent, Progress, Result } from '../engine/index.ts';
import { getProgress, health, putProgress } from './api.ts';
import { Modal } from './ui/Modal.tsx';
import { Toasts, toast } from './ui/Toasts.tsx';

export type Sync = 'loading' | 'disk' | 'error';

export interface Trilha {
  state: Progress;
  idx: ContentIndex;
  node: string | null;
  dataFile: string | null;
  sync: Sync;
  apply(fn: (s: Progress) => Progress | Result): void;
  /** Exercícios refeitos sem XP nesta sessão. */
  practice: Set<string>;
  setPractice(id: string, on: boolean): void;
}

const LS_V2 = 'trilha-web:v2';
const LS_V1 = 'trilha-node:v1';
const DEBOUNCE_MS = 1200;

function lerLocal(key: string): unknown | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function salvarLocal(s: Progress): void {
  try { localStorage.setItem(LS_V2, JSON.stringify(s)); } catch { /* sem storage */ }
}

const legivel = (raw: unknown): boolean => {
  try { migrate(raw); return true; } catch { return false; }
};

const ehResult = (x: Progress | Result): x is Result => 'events' in x;

// Gravação no disco (como o pushRemote da v1): um PUT por vez; uma mudança durante um PUT
// gera mais um depois dele. Só grava se a leitura do disco na abertura deu certo.
function criarGravador(setSync: (s: Sync) => void) {
  let liberado = false;
  let atual: Progress | null = null;
  let versao = 0;   // sobe a cada mudança
  let noDisco = 0;  // última versão que o servidor confirmou
  let timer: ReturnType<typeof setTimeout> | undefined;
  let gravando = false;
  let deNovo = false;

  async function gravar(): Promise<void> {
    clearTimeout(timer);
    timer = undefined;
    if (!liberado || !atual) return;
    if (gravando) { deNovo = true; return; }
    gravando = true;
    const v = versao;
    try {
      await putProgress(atual);
      noDisco = Math.max(noDisco, v);
      setSync('disk');
    } catch (err) {
      console.warn('Falha ao gravar o progresso no disco', err);
      setSync('error');
    } finally {
      gravando = false;
      if (deNovo) { deNovo = false; void gravar(); }
    }
  }

  return {
    /** Fim da abertura: sem `podeGravar`, nenhum PUT sai nesta sessão. */
    inicio(s: Progress, podeGravar: boolean, gravarJa: boolean): void {
      atual = s;
      versao++;
      if (!podeGravar) return;
      liberado = true;
      if (gravarJa) void gravar();
      else { noDisco = versao; setSync('disk'); }
    },
    mudou(s: Progress): void {
      atual = s;
      versao++;
      if (!liberado) return;
      clearTimeout(timer);
      timer = setTimeout(() => void gravar(), DEBOUNCE_MS);
    },
    /** pagehide: o que o disco ainda não confirmou sai na hora, com keepalive. */
    despedida(): void {
      if (!liberado || !atual || noDisco >= versao) return;
      clearTimeout(timer);
      timer = undefined;
      putProgress(atual, { keepalive: true }).catch(() => {});
    },
  };
}

interface Subida { n: number; title: string; next: number | null; xp: number }

const Ctx = createContext<Trilha | null>(null);

export function TrilhaProvider({ children }: { children: ReactNode }) {
  // Enquanto o servidor não responde, a tela mostra a cópia mais nova do navegador.
  const [state, setState] = useState<Progress>(
    () => escolherEstadoInicial({ disco: null, discoFalhou: true, lsV1: lerLocal(LS_V1), lsV2: lerLocal(LS_V2) }).state,
  );
  const atual = useRef(state);
  const [sync, setSync] = useState<Sync>('loading');
  const [node, setNode] = useState<string | null>(null);
  const [dataFile, setDataFile] = useState<string | null>(null);
  const [practice, setPracticeSet] = useState<Set<string>>(() => new Set());
  const [subida, setSubida] = useState<Subida | null>(null);
  const [gravador] = useState(() => criarGravador(setSync));

  // Abertura: health → progresso do disco → escolhe entre disco e as duas cópias do navegador.
  useEffect(() => {
    let vivo = true;
    (async () => {
      let disco: unknown = null;
      let discoFalhou = false;
      try {
        const h = await health();
        if (!vivo) return;
        setNode(h.node);
        setDataFile(h.dataFile);
        disco = (await getProgress()).state;
      } catch (err) {
        console.warn('Servidor local indisponível', err);
        discoFalhou = true;
      }
      if (!vivo) return;
      // as cópias do navegador são lidas agora, para incluir o que mudou durante a espera
      const { state: inicial, gravarNoDisco } = escolherEstadoInicial({ disco, discoFalhou, lsV1: lerLocal(LS_V1), lsV2: lerLocal(LS_V2) });
      // disco fora do ar ou ilegível: nada vai para ele nesta sessão (recarregar retoma)
      const podeGravar = !discoFalhou && (disco == null || legivel(disco));
      atual.current = inicial;
      setState(inicial);
      salvarLocal(inicial);
      if (!podeGravar) setSync('error');
      gravador.inicio(inicial, podeGravar, gravarNoDisco);
    })();
    return () => { vivo = false; };
  }, [gravador]);

  useEffect(() => {
    const sair = () => gravador.despedida();
    window.addEventListener('pagehide', sair);
    return () => window.removeEventListener('pagehide', sair);
  }, [gravador]);

  const apply = useCallback((fn: (s: Progress) => Progress | Result) => {
    const out = fn(atual.current);
    const { state: novo, events }: Result = ehResult(out) ? out : { state: out, events: [] };
    const carimbado: Progress = { ...novo, updatedAt: Date.now() };
    atual.current = carimbado;
    setState(carimbado);
    salvarLocal(carimbado);
    gravador.mudou(carimbado);
    avisar(events, carimbado.xp, setSubida);
  }, [gravador]);

  const setPractice = useCallback((id: string, on: boolean) => {
    setPracticeSet((prev) => {
      if (prev.has(id) === on) return prev;
      const next = new Set(prev);
      if (on) next.add(id); else next.delete(id);
      return next;
    });
  }, []);

  const value = useMemo<Trilha>(
    () => ({ state, idx: IDX, node, dataFile, sync, apply, practice, setPractice }),
    [state, node, dataFile, sync, apply, practice, setPractice],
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
