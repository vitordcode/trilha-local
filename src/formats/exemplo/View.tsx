// Exemplo resolvido: o código, a saída esperada, "Executar no Node" e o botão "Entendi" (public/app.js:693-698, 1254-1259).
import { useState } from 'react';
import type { Apoio } from '../../content/schema.ts';
import { ExecBox } from '../../web/exercise/partes.tsx';
import type { FormatViewProps } from '../../web/exercise/types.ts';
import { CodeBlock } from '../../web/ui/CodeBlock.tsx';
import type { ExemploEx } from './schema.ts';

export function View({ ex, solved, onSolve }: FormatViewProps<ExemploEx & Apoio>) {
  const [entendeu, setEntendeu] = useState(false);

  function entendi() {
    setEntendeu(true);
    onSolve();
  }

  return (
    <>
      <CodeBlock code={ex.code} lang={ex.lang} />
      {ex.output && <div><span className="label">Saída no terminal</span><div className="logs">{ex.output}</div></div>}
      {!ex.noExec && <ExecBox ex={ex} label="Executar no Node" nota="Altere à vontade no Playground." />}
      {!solved && !entendeu && <div className="row"><button className="btn primary" onClick={entendi}>Entendi</button></div>}
      <div className="fb" aria-live="polite">{entendeu && <p className="status ok">Ótimo. Siga para o próximo.</p>}</div>
    </>
  );
}
