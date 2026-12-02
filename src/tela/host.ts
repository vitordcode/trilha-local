// Lado da página da trilha: põe o documento da tela no iframe isolado e escuta o harness por postMessage.
// Só vale mensagem que vem desse iframe e traz o token desta execução.
//
// Regra para quem chama (a View): cada execução e cada atualização da prévia usam um iframe NOVO, montado como
// irmão com key própria, e um iframe travado (fatal de tempo esgotado, ou onTravou na prévia) sai da página antes
// de o próximo entrar. Motivo (conferido no Chromium 159 com isolamento de sites, como no Chrome de mesa):
//   - o iframe sandbox roda noutro processo, então a página segue respondendo e os timers daqui disparam;
//   - trocar o srcdoc não interrompe um laço infinito que já está rodando;
//   - enquanto um iframe travado estiver na página, nenhum iframe sandbox novo roda;
//   - um iframe criado antes de o travado sair continua morto mesmo depois; só um criado depois volta a rodar.
// No React, remover o velho e montar o novo como irmãos com keys diferentes no mesmo pai cumpre a ordem: o commit
// apaga antes de inserir.
import type { ChallengeResult } from '../../lib/runner.d.ts';
import { montarDocumento, TELA_ESGOTADO, TELA_LIMITE_MS, type ArquivoTela } from './documento.ts';

const CANCELADA = 'Execução cancelada.';
const TRAVOU = 'A prévia travou: a página passou de 8 s sem terminar de carregar. Tem um laço infinito?';

interface Mensagem { __trilha?: unknown; tipo?: unknown }
const deste = (iframe: HTMLIFrameElement, token: string, e: MessageEvent): Mensagem | null => {
  const d = e.data as Mensagem | null;
  return e.source === iframe.contentWindow && d && typeof d === 'object' && d.__trilha === token ? d : null;
};

/**
 * Roda os testes no iframe e devolve o resultado (ou o fatal de tempo esgotado em TELA_LIMITE_MS).
 * Com `signal` abortado, larga o timer e o ouvinte sem mexer em nada e resolve com um fatal que quem chama ignora.
 */
export function rodarTela(iframe: HTMLIFrameElement, i: { arquivos: ArquivoTela[]; tests: string }, opts: { signal?: AbortSignal } = {}): Promise<ChallengeResult> {
  const { signal } = opts;
  if (signal?.aborted) return Promise.resolve({ fatal: CANCELADA, logs: [] });
  const token = crypto.randomUUID();
  const antes = document.activeElement;
  // Sem foco na janela do iframe, o focus() lá dentro é ignorado e o userEvent.type não digita nada.
  const focar = () => iframe.contentWindow?.focus();
  return new Promise((resolve) => {
    const largar = () => {
      clearTimeout(timer);
      removeEventListener('message', ouvir);
      iframe.removeEventListener('load', focar);
      signal?.removeEventListener('abort', cancelar);
    };
    const fim = (r: ChallengeResult) => {
      largar();
      // Devolve o foco só se ele ainda está no iframe: se a pessoa foi para outro lugar no meio, fica lá.
      if (document.activeElement === iframe && antes instanceof HTMLElement) antes.focus();
      resolve(r);
    };
    const cancelar = () => {
      largar();
      resolve({ fatal: CANCELADA, logs: [] });
    };
    const ouvir = (e: MessageEvent) => {
      const d = deste(iframe, token, e);
      if (d?.tipo !== 'resultado') return;
      const { __trilha, tipo, ...resultado } = d;
      fim(resultado as ChallengeResult);
    };
    const timer = setTimeout(() => fim({ fatal: TELA_ESGOTADO, logs: [] }), TELA_LIMITE_MS);
    signal?.addEventListener('abort', cancelar, { once: true });
    addEventListener('message', ouvir);
    iframe.addEventListener('load', focar);
    iframe.srcdoc = montarDocumento({ arquivos: i.arquivos, origem: location.origin, token, tests: i.tests });
    focar();
  });
}

/**
 * Mostra a prévia no iframe e repassa cada linha do console para onLog. Se o harness não avisar 'pronto' em
 * TELA_LIMITE_MS (laço infinito no carregamento), manda um erro para onLog e chama onTravou, para a View tirar o
 * iframe da página. A função devolvida desliga o ouvinte e esse aviso.
 */
export function mostrarPrevia(
  iframe: HTMLIFrameElement,
  arquivos: ArquivoTela[],
  onLog: (l: { nivel: 'log' | 'erro'; texto: string }) => void,
  onTravou?: () => void,
): () => void {
  const token = crypto.randomUUID();
  const timer = setTimeout(() => {
    onLog({ nivel: 'erro', texto: TRAVOU });
    onTravou?.();
  }, TELA_LIMITE_MS);
  const ouvir = (e: MessageEvent) => {
    const d = deste(iframe, token, e) as (Mensagem & { nivel?: unknown; texto?: unknown }) | null;
    if (d?.tipo === 'pronto') return clearTimeout(timer);
    if (d?.tipo !== 'log' || typeof d.texto !== 'string') return;
    onLog({ nivel: d.nivel === 'erro' ? 'erro' : 'log', texto: d.texto });
  };
  addEventListener('message', ouvir);
  iframe.srcdoc = montarDocumento({ arquivos, origem: location.origin, token });
  return () => {
    clearTimeout(timer);
    removeEventListener('message', ouvir);
  };
}
