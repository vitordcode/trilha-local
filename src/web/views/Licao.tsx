// Lição: "Nesta lição" (o índice dos exercícios, o progresso e as referências), a teoria, os exercícios e,
// no fim, o próximo passo. A partir de 1280px o índice fica à direita, só ao lado da teoria, e os cartões
// ocupam a largura toda embaixo; abaixo disso, tudo numa coluna, nesta ordem (layout.css).
import { useState } from 'react';
import type { Lesson, WrittenModule } from '../../content/schema.ts';
import { lessonStats, isModuleOpen } from '../../engine/index.ts';
import { FORMAT_DEFS } from '../../formats/defs.ts';
import { ExerciseCard } from '../exercise/ExerciseCard.tsx';
import { Refs } from '../exercise/partes.tsx';
import { useTrilha } from '../store.tsx';
import { Markdown } from '../ui/Markdown.tsx';
import { TecTag } from '../ui/TecTag.tsx';
import { MigalhasModulo, ModuloFechado } from './partes.tsx';

const cls = (...c: (string | false | undefined)[]): string => c.filter(Boolean).join(' ');

/**
 * Rola até o cartão; com `focar`, como o "Próximo exercício" da v1, põe o foco no primeiro campo dele (a
 * resposta ou o editor, não o botão de dica que vem antes no desafio) e, sem campo (quiz, exemplo), no cartão.
 */
function irPara(exId: string, focar = false): void {
  const card = document.getElementById(`ex-${exId}`);
  if (!card) return;
  const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  card.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' });
  if (!focar) return;
  const campo = card.querySelector<HTMLElement>('textarea:not(:disabled), input:not(:disabled), .cm-content');
  (campo ?? card).focus({ preventScroll: true });
}

export function Licao({ id }: { id: string }) {
  const { state, idx } = useTrilha();
  const hit = idx.lessons.get(id);
  if (!hit) return null;
  const { lesson, module } = hit;
  // como na v1, lição de etapa fechada mostra a tela de módulo bloqueado
  if (!isModuleOpen(state, idx, module.id)) return <ModuloFechado module={module} />;
  return <LicaoAberta lesson={lesson} module={module} />;
}

function LicaoAberta({ lesson, module }: { lesson: Lesson; module: WrittenModule }) {
  const { state, practice } = useTrilha();
  const ls = lessonStats(state, lesson);
  // aberta enquanto nada foi feito; depois o aluno decide (não fecha sozinha ao resolver o primeiro)
  // (acompanha também o clique no <details>: com a teoria recolhida, "Nesta lição" vira uma faixa embaixo dela)
  const [teoriaAberta, setTeoriaAberta] = useState(() => ls.done === 0);
  const i = module.lessons.indexOf(lesson);
  const prox = module.lessons[i + 1];
  const destino = prox ? `#${prox.id}` : module.project ? `#${module.id}-projeto` : `#${module.id}`;
  const rotulo = prox ? `Próxima lição: ${prox.title}` : module.project ? `Projeto do módulo: ${module.project.title}` : 'Voltar ao módulo';
  const pct = `${Math.round(ls.pct * 100)}%`;
  const exs = lesson.exercises;

  return (
    <>
      <MigalhasModulo module={module} fim={`Lição ${i + 1}`} />
      <div className="head">
        <h1>{module.num}.{i + 1} {lesson.title}</h1>
        <div className="row">
          <TecTag slug={module.tecnologia} />
          {lesson.opcional && <span className="tag">Para ir além</span>}
          <span className="muted small">{ls.done}/{ls.total} exercícios · ~{lesson.minutes} min</span>
        </div>
      </div>
      <div className={cls('page-lesson', !teoriaAberta && 'teoria-fechada')}>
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
        <details className="theory-box" open={teoriaAberta} onToggle={(e) => setTeoriaAberta(e.currentTarget.open)}>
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
    </>
  );
}
