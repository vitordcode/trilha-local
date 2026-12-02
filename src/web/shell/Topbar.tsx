// Topo da v1 (public/app.js:520-536): Nv com a barra de XP, meta do dia e sequência.
// Com a barra lateral recolhida, aparece o botão para mostrá-la de novo.
import { dayKey, levelInfo, streak } from '../../engine/index.ts';
import { useTrilha } from '../store.tsx';
import { FlameIcon, TargetIcon } from '../ui/Icons.tsx';

export function Topbar({ collapsed, menuOpen, onMenu, onExpand }: {
  collapsed: boolean;
  menuOpen: boolean;
  onMenu: () => void;
  onExpand: () => void;
}) {
  const { state } = useTrilha();
  const li = levelInfo(state.xp);
  const pct = Math.round(li.pct * 100);
  const s = streak(state.xpByDay, new Date());
  const goal = state.settings.dailyGoal;
  const hoje = state.xpByDay[dayKey()] || 0;
  return (
    <div className="topbar">
      <button className="menu-btn" onClick={onMenu} aria-label="Abrir menu" aria-expanded={menuOpen}>Menu</button>
      {collapsed && (
        <button className="expand-btn" onClick={onExpand} aria-label="Mostrar a barra lateral" title="Mostrar a barra lateral">»</button>
      )}
      <div className="lvl">
        <span className="lvl-badge">Nv {li.n}</span>
        <div className="lvl-info">
          <span className="lvl-title">{li.title} <span className="muted num">· {state.xp}{li.next ? ` / ${li.next}` : ''} XP</span></span>
          <div className="bar xp" role="progressbar" aria-label="Progresso de nível" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <i style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>
      <span className="chip" title="XP de hoje / meta diária"><TargetIcon /><span className="num">{hoje}/{goal}</span></span>
      <span className="chip streak" title="Dias seguidos estudando"><FlameIcon /><span className="num">{s} {s === 1 ? 'dia' : 'dias'}</span></span>
    </div>
  );
}
