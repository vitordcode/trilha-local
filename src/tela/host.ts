// Lado da página da trilha: põe o documento da tela no iframe isolado e escuta o harness por postMessage.
// Só vale mensagem que vem desse iframe e traz o token desta execução.
import type { ChallengeResult } from '../../lib/runner.d.ts';
import { montarDocumento, TELA_ESGOTADO, TELA_LIMITE_MS, type ArquivoTela } from './documento.ts';

const DOCUMENTO_VAZIO = '<!doctype html><html lang="pt-BR"><meta charset="utf-8"></html>';

interface Mensagem { __trilha?: unknown; tipo?: unknown }
const deste = (iframe: HTMLIFrameElement, token: string, e: MessageEvent): Mensagem | null => {
  const d = e.data as Mensagem | null;
  return e.source === iframe.contentWindow && d && typeof d === 'object' && d.__trilha === token ? d : null;
};

export function rodarTela(iframe: HTMLIFrameElement, i: { arquivos: ArquivoTela[]; tests: string }): Promise<ChallengeResult> {
  const token = crypto.randomUUID();
  const antes = document.activeElement;
  // Sem foco na janela do iframe, o focus() lá dentro é ignorado e o userEvent.type não digita nada.
  const focar = () => iframe.contentWindow?.focus();
  return new Promise((resolve) => {
    const fim = (r: ChallengeResult) => {
      clearTimeout(timer);
      removeEventListener('message', ouvir);
      iframe.removeEventListener('load', focar);
      if (antes instanceof HTMLElement) antes.focus();
      resolve(r);
    };
    const ouvir = (e: MessageEvent) => {
      const d = deste(iframe, token, e);
      if (d?.tipo !== 'resultado') return;
      const { __trilha, tipo, ...resultado } = d;
      fim(resultado as ChallengeResult);
    };
    // Com o isolamento de sites do Chrome, o iframe sandbox roda noutro processo e este timer dispara mesmo com
    // um laço infinito lá dentro. Trocar o srcdoc não interrompe um laço que já está rodando (conferido no Chromium 159).
    const timer = setTimeout(() => {
      iframe.srcdoc = DOCUMENTO_VAZIO;
      fim({ fatal: TELA_ESGOTADO, logs: [] });
    }, TELA_LIMITE_MS);
    addEventListener('message', ouvir);
    iframe.addEventListener('load', focar);
    iframe.srcdoc = montarDocumento({ arquivos: i.arquivos, origem: location.origin, token, tests: i.tests });
    focar();
  });
}

export function mostrarPrevia(iframe: HTMLIFrameElement, arquivos: ArquivoTela[], onLog: (l: { nivel: 'log' | 'erro'; texto: string }) => void): () => void {
  const token = crypto.randomUUID();
  const ouvir = (e: MessageEvent) => {
    const d = deste(iframe, token, e) as (Mensagem & { nivel?: unknown; texto?: unknown }) | null;
    if (d?.tipo !== 'log' || typeof d.texto !== 'string') return;
    onLog({ nivel: d.nivel === 'erro' ? 'erro' : 'log', texto: d.texto });
  };
  addEventListener('message', ouvir);
  iframe.srcdoc = montarDocumento({ arquivos, origem: location.origin, token });
  return () => removeEventListener('message', ouvir);
}
