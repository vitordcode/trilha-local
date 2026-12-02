// O Editor carregado sob demanda: o CodeMirror fica num pedaço separado do bundle e só desce quando uma
// tela com editor aparece (desafio, tela, projeto, playground). Enquanto isso, o código aparece só para leitura.
// Se o pedaço não descer (servidor fora do ar, build novo com outro nome de arquivo), fica uma caixa de texto
// simples com o mesmo contrato (value, onChange e Ctrl/Cmd+Enter), em vez de a página inteira sumir.
import { Component, lazy, Suspense } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import type { EditorProps } from './Editor.tsx';

const Editor = lazy(() => import('./Editor.tsx').then((m) => ({ default: m.Editor })));

function Carregando({ value, minRows = 8, ariaLabel }: EditorProps) {
  return (
    <pre className="code editor-carregando" aria-busy="true" aria-label={`${ariaLabel} (carregando o editor)`} style={{ minHeight: `calc(${minRows * 1.6}em + 26px)` }}>
      {value}
    </pre>
  );
}

function EditorSimples({ value, onChange, onRun, minRows = 8, ariaLabel, readOnly }: EditorProps) {
  function tecla(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && onRun) {
      e.preventDefault();
      onRun();
    }
  }
  return (
    <>
      <textarea
        className="editor" value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={tecla}
        rows={minRows} aria-label={ariaLabel} readOnly={readOnly} spellCheck={false} autoCapitalize="off" autoCorrect="off"
      />
      <p className="muted small">O editor completo não carregou; esta é uma caixa de texto simples. Recarregue a página para tentar de novo.</p>
    </>
  );
}

/** Se o import do editor falhar, mostra o EditorSimples com as mesmas props. */
class SemEditor extends Component<{ editor: EditorProps; children: ReactNode }, { falhou: boolean }> {
  state = { falhou: false };

  static getDerivedStateFromError(): { falhou: boolean } {
    return { falhou: true };
  }

  componentDidCatch(err: unknown) {
    console.warn('O editor não carregou; usando a caixa de texto simples.', err);
  }

  render() {
    return this.state.falhou ? <EditorSimples {...this.props.editor} /> : this.props.children;
  }
}

export function EditorLazy(props: EditorProps) {
  return (
    <SemEditor editor={props}>
      <Suspense fallback={<Carregando {...props} />}>
        <Editor {...props} />
      </Suspense>
    </SemEditor>
  );
}
