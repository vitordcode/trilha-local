// Editor de código: CodeMirror 6 com JavaScript, Tab indenta e Ctrl/Cmd+Enter executa (`onRun`).
// Sempre escuro, com as cores de realce da v1 (as .tk-* de base.css). Linhas longas rolam dentro do editor.
// O documento é do CodeMirror: `value` só entra quando muda por fora (restaurar o código inicial, por exemplo).
import { useEffect, useRef } from 'react';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { bracketMatching, HighlightStyle, indentOnInput, syntaxHighlighting } from '@codemirror/language';
import { Annotation, EditorState, Prec } from '@codemirror/state';
import { drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from '@codemirror/view';
import { tags as t } from '@lezer/highlight';

const realce = HighlightStyle.define([
  { tag: [t.keyword, t.bool, t.null, t.self], color: '#E6A2F0' },
  { tag: [t.string, t.regexp], color: '#A8DB8F' },
  { tag: t.comment, color: '#7C8B80', fontStyle: 'italic' },
  { tag: t.number, color: '#F2B66D' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#8FC3F5' },
]);

const tema = EditorView.theme({
  '&': { backgroundColor: 'var(--code-bg)', color: 'var(--code-ink)', border: '1px solid var(--code-line)', borderRadius: '8px', fontSize: '13.5px' },
  '&.cm-focused': { outline: '2px solid var(--accent)', outlineOffset: '2px' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.6' },
  '.cm-content': { padding: '12px 0', caretColor: '#E3EBE4' },
  '.cm-line': { padding: '0 14px 0 6px' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#E3EBE4' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': { backgroundColor: '#2F4A3A' },
  '.cm-gutters': { backgroundColor: 'var(--code-bg)', color: '#5F6E64', border: 'none', borderRight: '1px solid var(--code-line)', borderRadius: '8px 0 0 8px' },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 8px 0 12px' },
  '.cm-activeLine': { backgroundColor: 'rgba(255, 255, 255, 0.035)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: '#A9B7AD' },
  '&.cm-focused .cm-matchingBracket': { backgroundColor: 'rgba(143, 195, 245, 0.2)' },
}, { dark: true });

/** Marca as mudanças que vieram de `value`, para não voltarem como `onChange`. */
const deFora = Annotation.define<boolean>();

export function Editor({ value, onChange, onRun, minRows = 8, ariaLabel }: {
  value: string;
  onChange(v: string): void;
  /** Ctrl+Enter (ou Cmd+Enter). */
  onRun?(): void;
  minRows?: number;
  ariaLabel: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const cb = useRef({ onChange, onRun });
  useEffect(() => { cb.current = { onChange, onRun }; });

  // Cria o editor uma vez; `value`, `minRows` e `ariaLabel` valem do jeito que estavam ao montar.
  useEffect(() => {
    const rodar = (): boolean => {
      if (!cb.current.onRun) return false;
      cb.current.onRun();
      return true;
    };
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          highlightActiveLine(),
          javascript(),
          syntaxHighlighting(realce),
          tema,
          EditorView.theme({ '.cm-content, .cm-gutter': { minHeight: `${minRows * 1.6}em` } }),
          EditorState.tabSize.of(2),
          Prec.highest(keymap.of([{ key: 'Mod-Enter', run: rodar }, { key: 'Ctrl-Enter', run: rodar }])),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
          EditorView.contentAttributes.of({ 'aria-label': ariaLabel }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged && !u.transactions.some((tr) => tr.annotation(deFora))) cb.current.onChange(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = v;
    return () => { v.destroy(); view.current = null; };
  }, []);

  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const atual = v.state.doc.toString();
    if (value !== atual) v.dispatch({ changes: { from: 0, to: atual.length, insert: value }, annotations: deFora.of(true) });
  }, [value]);

  return <div ref={host} className="cm-host" />;
}
