// Lição (public/app.js:658-673): a teoria e os exercícios numa coluna, e "Nesta lição" fixo à direita
// (a partir de 1280px) com o índice dos exercícios, o progresso e as referências. No fim, o próximo passo.
import { useState } from 'react';
import type { Lesson, WrittenModule } from '../../content/schema.ts';
import { lessonStats, isModuleOpen } from '../../engine/index.ts';
import { FORMAT_DEFS } from '../../formats/defs.ts';
import { ExerciseCard } from '../exercise/ExerciseCard.tsx';
import { Refs } from '../exercise/partes.tsx';
import { useTrilha } from '../store.tsx';
import { Markdown } from '../ui/Markdown.tsx';
import { TecTag } from '../ui/TecTag.tsx';

const cls = (...c: (string | false | undefined)[]): string => c.filter(Boolean).join(' ');

/** Rola até o cartão; com `focar`, como o "Próximo exercício" da v1, põe o foco no primeiro campo dele. */
function irPara(exId: string, focar = false): void {
  const card = document.getElementById(`ex-${exId}`);
  if (!card) return;
  const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  card.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' });
  if (focar) card.querySelector<HTMLElement>('input:not(:disabled), textarea:not(:disabled), .cm-content, button:not(:disabled)')?.focus({ preventScroll: true });
}

function Migalhas({ module, lesson }: { module: WrittenModule; lesson?: Lesson }) {
  const { idx } = useTrilha();
  const etapa = idx.etapaOf.get(module.id);
  const tec = idx.tec.get(module.tecnologia)?.nome ?? module.tecnologia;
  return (
    <div className="crumbs">
      <a href="#painel">Painel</a><span>/</span>
      {etapa && <><a href={`#etapa-${etapa.num}`}>Etapa {etapa.num}</a><span>/</span></>}
      <a href={`#${module.id}`}>{tec} · Módulo {module.num}</a>
      {lesson && <><span>/</span><span>Lição {module.lessons.indexOf(lesson) + 1}</span></>}
    </div>
  );
}

export function Licao({ id }: { id: string }) {
  const { state, idx } = useTrilha();
  const hit = idx.lessons.get(id);
  if (!hit) return null;
  const { lesson, module } = hit;
  if (!isModuleOpen(state, idx, module.id)) {
    const etapa = idx.etapaOf.get(module.id);
    return (
      <>
        <Migalhas module={module} />
        <div className="head"><h1>{lesson.title}</h1></div>
        <div className="card">
          <h3>Módulo bloqueado</h3>
          <p className="muted">
            Esta lição é do módulo {module.title}{etapa ? `, na Etapa ${etapa.num}, que ainda está fechada` : ''}. Avance na etapa anterior
            para liberar ou, se preferir estudar fora de ordem, ative o modo livre em Ajustes.
          </p>
        </div>
      </>
    );
  }
  return <LicaoAberta lesson={lesson} module={module} />;
}

function LicaoAberta({ lesson, module }: { lesson: Lesson; module: WrittenModule }) {
  const { state, practice } = useTrilha();
  const ls = lessonStats(state, lesson);
  // aberta enquanto nada foi feito; depois o aluno decide (não fecha sozinha ao resolver o primeiro)
  const [teoriaAberta] = useState(() => ls.done === 0);
  const i = module.lessons.indexOf(lesson);
  const prox = module.lessons[i + 1];
  const destino = prox ? `#${prox.id}` : module.project ? `#${module.id}-projeto` : `#${module.id}`;
  const rotulo = prox ? `Próxima lição: ${prox.title}` : module.project ? `Projeto do módulo: ${module.project.title}` : 'Voltar ao módulo';
  const pct = `${Math.round(ls.pct * 100)}%`;
  const exs = lesson.exercises;

  return (
    <>
      <Migalhas module={module} lesson={lesson} />
      <div className="head">
        <h1>{module.num}.{i + 1} {lesson.title}</h1>
        <div className="row">
          <TecTag slug={module.tecnologia} />
          {lesson.opcional && <span className="tag">Para ir além</span>}
          <span className="muted small">{ls.done}/{ls.total} exercícios · ~{lesson.minutes} min</span>
        </div>
      </div>
      <div className="page-lesson">
        <div className="lesson-col">
          <details className="theory-box" open={teoriaAberta}>
            <summary><span className="tag">teoria</span>O mínimo para começar</summary>
            <Markdown src={lesson.theory} />
          </details>
          {exs.map((ex, k) => {
            const mode = practice.has(ex.id) ? 'practice' : 'normal';
            const seguinte = exs[k + 1];
            return (
              <ExerciseCard
                key={`${ex.id}:${mode}`}
                ex={ex}
                n={k + 1}
                mode={mode}
                onNext={seguinte ? () => irPara(seguinte.id, true) : undefined}
              />
            );
          })}
          <div className="row"><a className={cls('btn', ls.pct === 1 && 'primary')} href={destino}>{rotulo}</a></div>
        </div>
        <aside className="side card lesson-index" aria-label="Nesta lição">
          <h3>Nesta lição</h3>
          <ol>
            {exs.map((ex, k) => {
              const feito = state.done[ex.id];
              return (
                <li key={ex.id}>
                  <button type="button" onClick={() => irPara(ex.id)} title={feito ? (feito.revealed ? 'Resposta revelada' : 'Feito') : 'A fazer'}>
                    <span className={cls('dot', feito && (feito.revealed ? 'part' : 'done'))} />
                    <span className="muted small mono">#{k + 1}</span>
                    <span className={`tag ${ex.type}`}>{FORMAT_DEFS[ex.type].label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="row">
            <div className="bar" style={{ flex: 1 }}><i style={{ width: pct }} /></div>
            <span className="muted small mono">{ls.done}/{ls.total}</span>
          </div>
          <Refs refs={lesson.refs} />
        </aside>
      </div>
    </>
  );
}
