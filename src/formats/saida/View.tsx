// Prever a saída: compara linha a linha, sem diferenciar aspas e espaços; "Ver resposta" a partir
// de 2 erros e, depois de resolver, "Executar no Node e conferir" (public/app.js:739-744, 812-832, 902-926).
import { useState } from 'react';
import type { Apoio } from '../../content/schema.ts';
import { ExecBox, Revelada } from '../../web/exercise/partes.tsx';
import type { FormatViewProps } from '../../web/exercise/types.ts';
import { CodeBlock } from '../../web/ui/CodeBlock.tsx';
import { Inline } from '../../web/ui/Markdown.tsx';
import { normLines, normResposta } from '../norm.ts';
import type { SaidaEx } from './schema.ts';

type Fim = 'acerto' | 'revelado' | null;

export function View({ ex, solved, missed, onMiss, onSolve, onReveal }: FormatViewProps<SaidaEx & Apoio>) {
  const [texto, setTexto] = useState('');
  const [onde, setOnde] = useState<string | null>(null);
  const [fim, setFim] = useState<Fim>(null);
  const fechado = solved || fim !== null;
  const esperado = normLines(ex.answer);

  function verificar() {
    if (fechado) return;
    const got = normLines(texto);
    if (got.length === esperado.length && got.every((l, i) => normResposta(l) === normResposta(esperado[i]))) {
      setOnde(null);
      setFim('acerto');
      onSolve();
      return;
    }
    const primeira = esperado.findIndex((l, i) => normResposta(l) !== normResposta(got[i] ?? ''));
    setOnde(got.length !== esperado.length
      ? `São ${esperado.length} linhas de saída; você escreveu ${got.length}.`
      : `A linha ${primeira + 1} não bate.`);
    onMiss();
  }

  function revelar() {
    setOnde(null);
    setFim('revelado');
    onReveal();
  }

  return (
    <>
      <CodeBlock code={ex.code} lang={ex.lang} />
      <label className="label" htmlFor={`out-${ex.id}`}>O que aparece no terminal? Uma saída por linha.</label>
      <textarea
        className="plain mono"
        id={`out-${ex.id}`}
        rows={Math.max(3, esperado.length + 1)}
        spellCheck={false}
        disabled={fechado}
        value={fechado && fim !== 'acerto' ? ex.answer : texto}
        onChange={(e) => setTexto(e.target.value)}
      />
      {!fechado && <div className="row"><button className="btn primary" onClick={verificar}>Verificar</button></div>}
      <div className="fb" aria-live="polite">
        {fim === 'acerto' && <p className="status ok">Exatamente essa saída.</p>}
        {fim === 'revelado' && <Revelada />}
        {!fechado && onde && (
          <>
            <p className="status bad">Não é essa saída. {onde}</p>
            {ex.hint && <p className="muted small">Dica: <Inline src={ex.hint} /></p>}
            {missed >= 2 && <div className="row"><button className="btn ghost" onClick={revelar}>Ver resposta</button></div>}
          </>
        )}
      </div>
      {fechado && !ex.noExec && <ExecBox ex={ex} label="Executar no Node e conferir" />}
    </>
  );
}
