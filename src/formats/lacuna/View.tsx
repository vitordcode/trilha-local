// Lacuna: campos no meio do código, com a largura da maior resposta. Enter verifica; "Ver resposta"
// aparece a partir de 2 erros (public/app.js:724-737, 784-810).
import { useRef, useState } from 'react';
import type { Apoio } from '../../content/schema.ts';
import { Revelada } from '../../web/exercise/partes.tsx';
import type { FormatViewProps } from '../../web/exercise/types.ts';
import { Inline } from '../../web/ui/Markdown.tsx';
import { highlight } from '../../web/ui/markup.ts';
import { normResposta } from '../norm.ts';
import type { LacunaEx } from './schema.ts';

type Fim = 'acerto' | 'revelado' | null;

export function View({ ex, solved, missed, onMiss, onSolve, onReveal }: FormatViewProps<LacunaEx & Apoio>) {
  const partes = ex.code.split(/\{\{(\d+)\}\}/);
  const [valores, setValores] = useState<string[]>(() => ex.answers.map(() => ''));
  const [certas, setCertas] = useState<(boolean | null)[]>(() => ex.answers.map(() => null));
  const [erradas, setErradas] = useState(0);
  const [fim, setFim] = useState<Fim>(null);
  const campos = useRef<(HTMLInputElement | null)[]>([]);
  const fechado = solved || fim !== null;
  // Resolvido antes (ou revelado): mostra a primeira resposta aceita; acertado aqui: o que o aluno escreveu.
  const gabarito = fechado && fim !== 'acerto';

  function verificar() {
    if (fechado) return;
    const ok = ex.answers.map((aceitas, k) => aceitas.some((a) => normResposta(a) === normResposta(valores[k])));
    setCertas(ok);
    if (ok.every(Boolean)) {
      setFim('acerto');
      onSolve();
      return;
    }
    setErradas(ok.filter((x) => !x).length);
    onMiss();
    campos.current[ok.indexOf(false)]?.focus();
  }

  function revelar() {
    setFim('revelado');
    onReveal();
  }

  return (
    <>
      <div className="code-wrap">
        {partes.map((p, i) => {
          if (i % 2 === 0) return <span key={i} dangerouslySetInnerHTML={{ __html: highlight(p, ex.lang) }} />;
          const k = Number(p);
          const aceitas = ex.answers[k] ?? [''];
          const largura = Math.max(4, ...aceitas.map((a) => a.length)) + 1;
          const estado = gabarito || fim === 'acerto' ? 'ok' : certas[k] === true ? 'ok' : certas[k] === false ? 'bad' : '';
          return (
            <input
              key={i}
              ref={(el) => { campos.current[k] = el; }}
              className={`blank${estado ? ' ' + estado : ''}`}
              style={{ width: `${largura}ch` }}
              aria-label={`Lacuna ${k + 1}`}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              disabled={fechado}
              value={gabarito ? aceitas[0] : valores[k] ?? ''}
              onChange={(e) => {
                const v = e.target.value;
                setValores((vs) => vs.map((x, j) => (j === k ? v : x)));
              }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); verificar(); } }}
            />
          );
        })}
      </div>
      {!fechado && (
        <div className="row">
          <button className="btn primary" onClick={verificar}>Verificar</button>
          <span className="muted small">Enter verifica · Tab pula para a próxima lacuna</span>
        </div>
      )}
      <div className="fb" aria-live="polite">
        {fim === 'acerto' && <p className="status ok">Tudo certo.</p>}
        {fim === 'revelado' && <Revelada />}
        {!fechado && erradas > 0 && (
          <>
            <p className="status bad">{erradas === 1 ? '1 lacuna errada' : `${erradas} lacunas erradas`}.</p>
            {ex.hint && <p className="muted small">Dica: <Inline src={ex.hint} /></p>}
            {missed >= 2 && <div className="row"><button className="btn ghost" onClick={revelar}>Ver resposta</button></div>}
          </>
        )}
      </div>
    </>
  );
}
