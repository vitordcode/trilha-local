// Cartão do exercício (public/app.js:700-711): cabeçalho, enunciado, "o que se espera", "Onde consultar",
// dicas em escada, a tela do formato, a explicação depois de resolver, "Praticar de novo (sem XP)" e
// "Próximo exercício" / "Próximo item". Aqui moram o XP, `missed`/`hinted` e o rascunho do desafio.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ComponentType } from 'react';
import type { Exercise } from '../../content/schema.ts';
import { FORMAT_DEFS } from '../../formats/defs.ts';
import { FORMAT_VIEWS } from '../../formats/registry.ts';
import { recordAttempt, revealInReview, setDraft, solve, XP } from '../../engine/index.ts';
import type { Mode, Progress } from '../../engine/index.ts';
import { useTrilha } from '../store.tsx';
import { Inline, Markdown } from '../ui/Markdown.tsx';
import { Refs } from './partes.tsx';
import type { FormatViewProps } from './types.ts';

const NIVEL = { 1: 'fácil', 2: 'médio', 3: 'desafiador' } as const;
const RASCUNHO_MS = 600;

const semRascunho = (s: Progress, id: string): Progress => {
  if (!(id in s.drafts)) return s;
  const drafts = { ...s.drafts };
  delete drafts[id];
  return { ...s, drafts };
};

/**
 * Rascunho com debounce de 600 ms. O que ainda não foi gravado sai na hora ao desmontar e no `pagehide`:
 * o store chama `gravar` antes do PUT final (com keepalive), e `apply` já grava no localStorage na hora.
 */
function useRascunho(id: string): { mudar(v: string): void; descartar(): void } {
  const { apply, antesDeSair } = useTrilha();
  const pendente = useRef<{ v: string; timer: ReturnType<typeof setTimeout> } | null>(null);

  const descartar = useCallback(() => {
    if (pendente.current) clearTimeout(pendente.current.timer);
    pendente.current = null;
  }, []);

  const gravar = useCallback(() => {
    const p = pendente.current;
    if (!p) return;
    descartar();
    apply((s) => setDraft(s, id, p.v));
  }, [apply, id, descartar]);

  useEffect(() => {
    const cancelar = antesDeSair(gravar);
    return () => {
      cancelar();
      gravar();
    };
  }, [antesDeSair, gravar]);

  const mudar = useCallback((v: string) => {
    descartar();
    pendente.current = { v, timer: setTimeout(gravar, RASCUNHO_MS) };
  }, [gravar, descartar]);

  return { mudar, descartar };
}

export function ExerciseCard({ ex, n, mode, onNext }: {
  ex: Exercise;
  /** Número na lição; sem número na revisão. */
  n?: number | null;
  mode: Mode;
  /** "Próximo exercício" (lição) ou "Próximo item" (revisão), depois de resolver. */
  onNext?: () => void;
}) {
  const { state, idx, apply, setPractice } = useTrilha();
  const [missed, setMissed] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [dicas, setDicas] = useState(0);
  // Resolvido ou revelado neste cartão. `fechado` impede um segundo onSolve (a revisão daria +3 de novo).
  const [fim, setFim] = useState<'solved' | 'revealed' | null>(null);
  // Cópia síncrona de missed/hinted: um teste que termina depois de pedir uma dica não lê valor velho.
  const tentativa = useRef({ missed: 0, hinted: false, fechado: false });
  const rascunho = useRascunho(ex.id);

  const salvo = mode === 'normal' && !!state.done[ex.id];
  const solved = salvo || fim !== null;
  const def = FORMAT_DEFS[ex.type];
  // o TS não liga FORMAT_VIEWS[ex.type] ao tipo de `ex`; o registro garante que cada View recebe o seu formato
  const { View, layout } = FORMAT_VIEWS[ex.type] as unknown as { View: ComponentType<FormatViewProps<Exercise>>; layout: 'split' | 'stack' };
  const draft = state.drafts[ex.id];

  function onMiss() {
    const t = tentativa.current;
    if (t.fechado) return;
    t.missed++;
    setMissed(t.missed);
    if (mode === 'normal') apply((s) => recordAttempt(s, ex.id));
  }

  function onSolve() {
    const t = tentativa.current;
    if (t.fechado) return;
    t.fechado = true;
    setFim('solved');
    const o = { firstTry: !t.missed && !t.hinted, revealed: false, missed: t.missed > 0 };
    const agora = new Date();
    apply((s) => solve(s, idx, ex.id, mode, o, agora));
  }

  function onReveal() {
    const t = tentativa.current;
    if (t.fechado) return;
    t.fechado = true;
    setFim('revealed');
    const agora = new Date();
    if (mode === 'review') apply((s) => revealInReview(s, ex.id));
    else apply((s) => solve(s, idx, ex.id, mode, { firstTry: false, revealed: true }, agora));
  }

  function proximaDica() {
    setDicas((d) => Math.min(d + 1, ex.dicas?.length ?? 0));
    tentativa.current.hinted = true;
    setHinted(true);
  }

  function praticar() {
    rascunho.descartar();
    apply((s) => semRascunho(s, ex.id));
    setPractice(ex.id, true);
  }

  const xpTag = mode === 'review' ? `+${XP.review} XP` : salvo || mode === 'practice' ? 'prática' : `até +${def.xp.base + def.xp.firstTry} XP`;
  const totalDicas = ex.dicas?.length ?? 0;

  const apoio = (
    <>
      {ex.prompt && <Markdown src={ex.prompt} />}
      {ex.contexto && <div className="context"><span className="label">O que se espera</span><Markdown src={ex.contexto} /></div>}
      <Refs refs={ex.refs} />
    </>
  );
  // O botão some ao resolver; as dicas que já apareceram ficam. Exercício que chegou resolvido: nada.
  const maisDicas = !solved && dicas < totalDicas;
  const escada = (dicas > 0 || maisDicas) && (
    <div className="hints">
      {dicas > 0 && (
        <div className="hint-list">
          {ex.dicas!.slice(0, dicas).map((d, i) => <div key={i} className="hint"><strong>Dica {i + 1}:</strong> <Inline src={d} /></div>)}
        </div>
      )}
      {maisDicas && (
        <div className="row">
          <button className="btn ghost" onClick={proximaDica}>{dicas === 0 ? 'Preciso de uma dica' : 'Preciso de outra dica'} ({dicas}/{totalDicas})</button>
          <span className="muted small">Usar dica tira só o bônus de primeira tentativa.</span>
        </div>
      )}
    </div>
  );
  const tela = (
    <View
      ex={ex} mode={mode} solved={solved} missed={missed} hinted={hinted}
      onMiss={onMiss} onSolve={onSolve} onReveal={onReveal}
      draft={typeof draft === 'string' ? draft : undefined} setDraft={rascunho.mudar}
    />
  );
  const depois = (
    <>
      {(fim !== null || salvo) && ex.explain && <div className="explain"><Markdown src={ex.explain} /></div>}
      {fim === null && salvo && ex.type !== 'exemplo' && (
        <div className="row"><button className="btn ghost" onClick={praticar}>Praticar de novo (sem XP)</button></div>
      )}
      {fim !== null && onNext && (
        <div className="row">
          <button className={mode === 'review' ? 'btn primary' : 'btn'} onClick={onNext}>{mode === 'review' ? 'Próximo item' : 'Próximo exercício'}</button>
        </div>
      )}
    </>
  );

  return (
    <section className={`card ex-card${salvo ? ' done' : ''}`} id={`ex-${ex.id}`} data-ex={ex.id} data-mode={mode}>
      <div className="card-head">
        <span className={`tag ${ex.type}`}>{def.label}</span>
        {ex.nivel && <span className={`lvl-pill n${ex.nivel}`}>{NIVEL[ex.nivel]}</span>}
        {n != null && <span className="muted small mono">#{n}</span>}
        {salvo && <span className="status ok">Concluído</span>}
        <span className="xp-tag">{xpTag}</span>
      </div>
      {layout === 'split' ? (
        <div className="split">
          <div className="ex-col">{apoio}{escada}</div>
          <div className="ex-col">{tela}{depois}</div>
        </div>
      ) : (
        <>{apoio}{tela}{escada}{depois}</>
      )}
    </section>
  );
}
