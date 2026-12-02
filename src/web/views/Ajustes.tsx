// Ajustes (public/app.js:1110-1127 e as ações 1292-1314): modo livre, meta diária, copiar e restaurar o
// backup, apagar o progresso e o rótulo de sincronização. Restaurar SUBSTITUI o progresso inteiro; um texto
// que não é backup mostra o erro e não muda nada.
import { useEffect, useState } from 'react';
import { migrate, resetProgress, setSettings, UNLOCK_PCT } from '../../engine/index.ts';
import { syncLabel } from '../shell/Sidebar.tsx';
import { useTrilha } from '../store.tsx';
import { Modal } from '../ui/Modal.tsx';
import { toast } from '../ui/Toasts.tsx';

const META_MIN = 10;
const META_MAX = 500;

function Restaurar({ onClose }: { onClose: () => void }) {
  const { apply } = useTrilha();
  const [texto, setTexto] = useState('');
  const [erro, setErro] = useState('');

  function restaurar() {
    let raw: unknown;
    try {
      raw = JSON.parse(texto);
      migrate(raw); // JSON quebrado ou sem `xp` para aqui, antes de mexer no progresso
    } catch {
      setErro('Esse texto não é um backup válido.');
      return;
    }
    apply(() => migrate(raw));
    onClose();
    toast('Progresso restaurado');
  }

  return (
    <Modal onClose={onClose} label="Restaurar backup">
      <h3>Restaurar backup</h3>
      <label className="label" htmlFor="imp">Cole o conteúdo do backup</label>
      <textarea className="plain mono" id="imp" rows={8} value={texto} onChange={(e) => { setTexto(e.target.value); setErro(''); }} />
      <p className="small status bad" aria-live="polite">{erro}</p>
      <div className="row">
        <button className="btn primary" onClick={restaurar}>Restaurar</button>
        <button className="btn" onClick={onClose}>Cancelar</button>
      </div>
    </Modal>
  );
}

function Apagar({ onClose }: { onClose: () => void }) {
  const { apply } = useTrilha();
  return (
    <Modal onClose={onClose} label="Apagar todo o progresso">
      <h3>Apagar todo o progresso?</h3>
      <p className="muted">Isso zera XP, exercícios, conquistas e projetos. Não dá para desfazer, a não ser com um backup.</p>
      <div className="row">
        <button className="btn" onClick={onClose}>Cancelar</button>
        <button className="btn primary danger" onClick={() => { apply((s) => resetProgress(s)); onClose(); }}>Apagar</button>
      </div>
    </Modal>
  );
}

function BackupManual({ texto, onClose }: { texto: string; onClose: () => void }) {
  return (
    <Modal onClose={onClose} label="Backup">
      <h3>Backup</h3>
      <p className="muted small">Copie o texto abaixo.</p>
      <textarea className="plain mono" rows={8} readOnly value={texto} onFocus={(e) => e.target.select()} />
      <div className="row"><button className="btn" onClick={onClose}>Fechar</button></div>
    </Modal>
  );
}

export function Ajustes() {
  const { state, apply, sync, dataFile } = useTrilha();
  const goal = state.settings.dailyGoal;
  const [meta, setMeta] = useState(String(goal));
  const [janela, setJanela] = useState<'restaurar' | 'apagar' | { backup: string } | null>(null);

  // a meta pode mudar por fora (o disco chegou depois, um backup restaurado)
  useEffect(() => { setMeta(String(goal)); }, [goal]);

  function salvarMeta() {
    const v = Math.max(META_MIN, Math.min(META_MAX, Number(meta) || 60));
    apply((s) => setSettings(s, { dailyGoal: v }));
    setMeta(String(v));
    toast(`Meta diária: ${v} XP`);
  }

  async function copiar() {
    const texto = JSON.stringify(state);
    try {
      await navigator.clipboard.writeText(texto);
      toast('Backup copiado. Guarde num arquivo .json.');
    } catch {
      setJanela({ backup: texto });
    }
  }

  const fechar = () => setJanela(null);
  return (
    <>
      <div className="head"><h1>Ajustes</h1></div>
      <div className="grid-ajustes">
        <div className="card">
          <h3>Estudo</h3>
          <div className="checklist">
            <label>
              <input
                type="checkbox"
                id="set-free"
                checked={state.settings.freeMode}
                onChange={(e) => { const v = e.target.checked; apply((s) => setSettings(s, { freeMode: v })); }}
              />
              <span>
                <strong>Modo livre</strong><br />
                <span className="muted small">Libera todas as etapas sem exigir {Math.round(UNLOCK_PCT * 100)}% da anterior.</span>
              </span>
            </label>
          </div>
          {/* noValidate: fora de 10..500 (ou fora do passo de 10) a meta é ajustada, como na v1, em vez de travar o envio */}
          <form className="row" noValidate onSubmit={(e) => { e.preventDefault(); salvarMeta(); }}>
            <label className="label" htmlFor="set-goal">Meta diária de XP</label>
            <input
              id="set-goal" className="campo" type="number" min={META_MIN} max={META_MAX} step={10}
              value={meta} onChange={(e) => setMeta(e.target.value)} style={{ width: 90 }}
            />
            <button className="btn" type="submit">Salvar meta</button>
          </form>
        </div>
        <div className="card">
          <h3>Backup do progresso</h3>
          <p className="muted small" id="sync-ajustes">{syncLabel(sync, dataFile)}</p>
          <div className="row">
            <button className="btn" onClick={copiar}>Copiar backup</button>
            <button className="btn" onClick={() => setJanela('restaurar')}>Restaurar backup</button>
          </div>
        </div>
        <div className="card">
          <h3>Recomeçar do zero</h3>
          <p className="muted small">Apaga XP, exercícios, conquistas e projetos.</p>
          <div className="row"><button className="btn" onClick={() => setJanela('apagar')}>Apagar progresso</button></div>
        </div>
      </div>
      {janela === 'restaurar' && <Restaurar onClose={fechar} />}
      {janela === 'apagar' && <Apagar onClose={fechar} />}
      {janela !== null && typeof janela === 'object' && <BackupManual texto={janela.backup} onClose={fechar} />}
    </>
  );
}
