// Conquistas (public/app.js:1094-1109): a grade de conquistas, "Como o XP funciona" (com os valores de
// FORMAT_DEFS e XP) ao lado a partir de 1280px, e os 30 Nv com o XP de cada um.
import { CONQUISTAS, LEVEL_TITLES, levelInfo, threshold, XP } from '../../engine/index.ts';
import { FORMAT_DEFS } from '../../formats/defs.ts';
import { useTrilha } from '../store.tsx';
import { cls, ConquistaCard } from './partes.tsx';

const maiuscula = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export function Conquistas() {
  const { state } = useTrilha();
  const ganhas = CONQUISTAS.filter((a) => state.achievements[a.id]).length;
  const nv = levelInfo(state.xp).n;
  return (
    <>
      <div className="head">
        <h1>Conquistas</h1>
        <p className="lede">{ganhas} de {CONQUISTAS.length} desbloqueadas.</p>
      </div>
      <div className="colunas">
        <div className="principal">
          <div className="grid two">{CONQUISTAS.map((a) => <ConquistaCard key={a.id} a={a} />)}</div>
        </div>
        <aside className="lateral fixa card" aria-label="Como o XP funciona">
          <h3>Como o XP funciona</h3>
          <div className="theory">
            <ul>
              {Object.values(FORMAT_DEFS).map((d) => (
                <li key={d.type}>{maiuscula(d.label)}: {d.xp.base} XP{d.xp.firstTry > 0 && ` (+${d.xp.firstTry} de primeira)`}.</li>
              ))}
              <li>Lição concluída: +{XP.lessonBonus} XP (+{XP.perfectBonus} se for perfeita). Módulo concluído: +{XP.moduleBonus} XP.</li>
              <li>Projeto aprovado pelo Claude: +{XP.projectClaude} XP. Marcado por você: +{XP.projectSelf} XP.</li>
              <li>Cada acerto na Revisar: +{XP.review} XP.</li>
              <li>Revelar a resposta não dá XP e manda o exercício para a Revisar.</li>
            </ul>
          </div>
        </aside>
      </div>
      <section className="secao">
        <h2>Níveis</h2>
        <div className="grid-niveis">
          {LEVEL_TITLES.map((t, i) => {
            const n = i + 1;
            return (
              <div key={n} className={cls('lesson-row nivel', n === nv && 'atual', n > nv && 'futuro')}>
                <span className="lvl-badge">Nv {n}</span>
                <span className="nivel-titulo">{t}</span>
                <span className="meta">{threshold(n)} XP</span>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
