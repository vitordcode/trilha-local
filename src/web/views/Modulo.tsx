// Módulo (public/app.js:618-656): "em breve" (conteúdo em preparação, tópicos e projeto), bloqueado (pela
// etapa, em partes.tsx) e o normal, com objetivos, lições e o projeto. A partir de 1280px os objetivos e
// o progresso ficam fixos à direita das lições.
import type { ExerciseType, Lesson, PlannedModule, WrittenModule } from '../../content/schema.ts';
import { isModuleOpen, lessonStats, moduleStats, XP } from '../../engine/index.ts';
import { FORMAT_DEFS } from '../../formats/defs.ts';
import { useTrilha } from '../store.tsx';
import { Inline, Markdown } from '../ui/Markdown.tsx';
import { TecTag } from '../ui/TecTag.tsx';
import { cls, MigalhasModulo, ModuloFechado, pct, rotuloModulo } from './partes.tsx';

/** "2 quiz · 1 lacunas · 1 desafios", como o countTypes da v1 (public/app.js:651-656). */
function tipos(l: Lesson): string {
  const c = new Map<ExerciseType, number>();
  for (const e of l.exercises) c.set(e.type, (c.get(e.type) ?? 0) + 1);
  return [...c].map(([t, n]) => `${n} ${FORMAT_DEFS[t].plural}`).join(' · ');
}

export function Modulo({ id }: { id: string }) {
  const { state, idx } = useTrilha();
  const m = idx.modules.get(id);
  if (!m) return null;
  if (m.planned) return <ModuloEmBreve m={m} />;
  if (!isModuleOpen(state, idx, m.id)) return <ModuloFechado module={m} />;
  return <ModuloAberto m={m} />;
}

function ModuloEmBreve({ m }: { m: PlannedModule }) {
  const { idx } = useTrilha();
  return (
    <>
      <MigalhasModulo module={m} />
      <div className="head">
        <h1>{rotuloModulo(m, idx)}</h1>
        <div className="row">
          <TecTag slug={m.tecnologia} />
          <span className="tag">em breve</span>
          {m.opcional && <span className="tag">Para ir além</span>}
        </div>
        <p className="lede">{m.summary}</p>
      </div>
      <div className="colunas">
        <div className="principal">
          <div className="card">
            <h3>Conteúdo em preparação</h3>
            <p className="muted">Este módulo já está no mapa da trilha. Quando chegar perto dele, peça ao Claude para escrever as lições. Elas aparecem aqui sem perder seu progresso.</p>
          </div>
          <div className="card">
            <h3>O que você vai praticar</h3>
            <div className="theory"><ul>{m.topics.map((t, i) => <li key={i}><Inline src={t} /></li>)}</ul></div>
          </div>
        </div>
        {m.project && (
          <aside className="lateral card" aria-label="Projeto do módulo">
            <div className="card-head"><span className="tag">projeto</span><h3>{m.project.title}</h3></div>
            <Markdown src={m.project.brief} />
          </aside>
        )}
      </div>
    </>
  );
}

function ModuloAberto({ m }: { m: WrittenModule }) {
  const { state, idx } = useTrilha();
  const st = moduleStats(state, m);
  return (
    <>
      <MigalhasModulo module={m} />
      <div className="head">
        <h1>{rotuloModulo(m, idx)}</h1>
        <div className="row">
          <TecTag slug={m.tecnologia} />
          {m.opcional && <span className="tag">Para ir além</span>}
        </div>
        <p className="lede">{m.summary}</p>
      </div>
      <div className="colunas">
        <aside className="lateral fixa card" aria-label="Objetivos do módulo">
          <div className="card-head"><h3>Ao final deste módulo você consegue</h3><span className="xp-tag">{st.done}/{st.total} concluídos</span></div>
          <div className="theory"><ul>{m.goals.map((g, i) => <li key={i}><Inline src={g} /></li>)}</ul></div>
          <div className="bar"><i style={{ width: pct(st.pct) }} /></div>
        </aside>
        <div className="principal">
          <div className="list">
            {m.lessons.map((l, i) => {
              const ls = lessonStats(state, l);
              return (
                <a key={l.id} className="lesson-row" href={`#${l.id}`} data-licao={l.id}>
                  <span className={cls('dot', ls.pct === 1 ? 'done' : ls.done > 0 && 'part')} />
                  <span>
                    <strong>{m.num}.{i + 1} {l.title}</strong>
                    {l.opcional && <> <span className="tag">Para ir além</span></>}
                    <br />
                    <span className="muted small">{tipos(l)}</span>
                  </span>
                  <span className="meta">{ls.done}/{ls.total} · ~{l.minutes} min</span>
                </a>
              );
            })}
            {m.project && (
              <a className="lesson-row" href={`#${m.id}-projeto`}>
                <span className={cls('dot', st.projectDone && 'done')} />
                <span>
                  <strong>Projeto: {m.project.title}</strong><br />
                  <span className="muted small">Projeto prático no seu computador, com revisão do Claude</span>
                </span>
                <span className="meta">{st.projectDone ? 'entregue' : `+${XP.projectClaude} XP`}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
