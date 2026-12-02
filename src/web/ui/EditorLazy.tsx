// O Editor carregado sob demanda: o CodeMirror fica num pedaço separado do bundle e só desce quando uma
// tela com editor aparece (desafio, projeto, playground). Enquanto isso, o código aparece só para leitura.
import { lazy, Suspense } from 'react';
import type { EditorProps } from './Editor.tsx';

const Editor = lazy(() => import('./Editor.tsx').then((m) => ({ default: m.Editor })));

function Carregando({ value, minRows = 8, ariaLabel }: EditorProps) {
  return (
    <pre className="code editor-carregando" aria-busy="true" aria-label={`${ariaLabel} (carregando o editor)`} style={{ minHeight: `calc(${minRows * 1.6}em + 26px)` }}>
      {value}
    </pre>
  );
}

export function EditorLazy(props: EditorProps) {
  return (
    <Suspense fallback={<Carregando {...props} />}>
      <Editor {...props} />
    </Suspense>
  );
}
