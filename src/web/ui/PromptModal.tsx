// O prompt para colar numa conversa com o Claude (public/app.js:1175-1185 e as ações copy-prompt e accept-answer).
// Com `acceptJson`, há um segundo campo para colar a resposta em JSON e registrar a revisão.
import { useRef, useState } from 'react';
import type { ReviewFeedback } from '../../engine/index.ts';
import { Modal } from './Modal.tsx';

export function PromptModal({ title, prompt, acceptJson, onClose }: {
  title: string;
  prompt: string;
  acceptJson?: (f: ReviewFeedback) => void;
  onClose: () => void;
}) {
  const [copia, setCopia] = useState('');
  const [resposta, setResposta] = useState('');
  const [erro, setErro] = useState('');
  const texto = useRef<HTMLTextAreaElement>(null);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopia('Copiado.');
    } catch {
      texto.current?.select();
      setCopia('Selecionei o texto: use Ctrl+C.');
    }
  }

  function registrar() {
    const json = resposta.slice(resposta.indexOf('{'), resposta.lastIndexOf('}') + 1);
    try {
      const f = JSON.parse(json) as ReviewFeedback;
      if (typeof f.aprovado !== 'boolean') throw new Error();
      onClose();
      acceptJson?.(f);
    } catch {
      setErro('Não achei um JSON válido com o campo "aprovado". Cole a resposta inteira do Claude.');
    }
  }

  return (
    <Modal onClose={onClose} wide label={title}>
      <h3>{title}</h3>
      <p className="muted small">
        Copie o prompt abaixo e cole numa conversa com o Claude{acceptJson ? '. Depois cole a resposta dele no segundo campo para registrar a revisão' : ''}.
      </p>
      <textarea ref={texto} className="plain mono" id="prompt-text" rows={8} readOnly value={prompt} />
      <div className="row">
        <button className="btn primary" onClick={copiar}>Copiar prompt</button>
        <span className="small muted" aria-live="polite">{copia}</span>
      </div>
      {acceptJson && (
        <>
          <label className="label" htmlFor="prompt-answer">Resposta do Claude (o JSON)</label>
          <textarea className="plain mono" id="prompt-answer" rows={6} placeholder='{"aprovado": true, ...}' value={resposta} onChange={(e) => setResposta(e.target.value)} />
          <p className="small" aria-live="polite">{erro}</p>
        </>
      )}
      <div className="row">
        {acceptJson && <button className="btn primary" onClick={registrar}>Registrar revisão</button>}
        <button className="btn" onClick={onClose}>Fechar</button>
      </div>
    </Modal>
  );
}
