// Quiz: opções A–F. A errada fica marcada e desativada; a certa resolve (public/app.js:718-722, 763-782).
import { useState } from 'react';
import type { Apoio } from '../../content/schema.ts';
import type { FormatViewProps } from '../../web/exercise/types.ts';
import { CodeBlock } from '../../web/ui/CodeBlock.tsx';
import { Inline } from '../../web/ui/Markdown.tsx';
import type { QuizEx } from './schema.ts';

const LETRAS = 'ABCDEF';

export function View({ ex, solved, onMiss, onSolve }: FormatViewProps<QuizEx & Apoio>) {
  const [erradas, setErradas] = useState<number[]>([]);
  const [acertou, setAcertou] = useState(false);
  const fechado = solved || acertou;

  function escolher(i: number) {
    if (fechado || erradas.includes(i)) return;
    if (i === ex.answer) {
      setAcertou(true);
      onSolve();
    } else {
      setErradas((e) => [...e, i]);
      onMiss();
    }
  }

  const ultimaErrada = !acertou && erradas.length > 0;
  return (
    <>
      <div className="theory"><p><strong><Inline src={ex.q} /></strong></p></div>
      {ex.code && <CodeBlock code={ex.code} lang={ex.lang} />}
      <div className="options">
        {ex.options.map((o, i) => {
          const certa = fechado && i === ex.answer;
          const errada = erradas.includes(i);
          return (
            <button key={i} className={`opt${certa ? ' right' : ''}${errada ? ' wrong' : ''}`} disabled={fechado || errada} onClick={() => escolher(i)}>
              <span className="letter">{LETRAS[i]}</span>
              <Inline src={o} />
            </button>
          );
        })}
      </div>
      <div className="fb" aria-live="polite">
        {acertou && <p className="status ok">Correto.</p>}
        {ultimaErrada && !solved && <p className="status bad">Não é essa. Tente outra.</p>}
      </div>
    </>
  );
}
