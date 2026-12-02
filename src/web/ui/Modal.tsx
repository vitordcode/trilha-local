// Janela modal da v1: fundo escuro, fecha com Esc ou clicando fora, foca o primeiro campo ou botão.
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function Modal({ onClose, children, wide = false, label }: {
  onClose: () => void;
  children: ReactNode;
  /** 640px em vez de 440px (o prompt para o Claude, por exemplo). */
  wide?: boolean;
  label?: string;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const fechar = useRef(onClose);
  useEffect(() => { fechar.current = onClose; });

  useEffect(() => {
    caixa.current?.querySelector<HTMLElement>('button, textarea, input')?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') fechar.current(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return createPortal(
    <div className="modal-bg" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={caixa} className="modal" role="dialog" aria-modal="true" aria-label={label} style={wide ? { maxWidth: 640 } : undefined}>
        {children}
      </div>
    </div>,
    document.body,
  );
}
