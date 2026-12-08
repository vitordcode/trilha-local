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
import { larguraValida, montarDocumento, TELA_ESGOTADO, TELA_LIMITE_MS, type ArquivoTela } from './documento.ts';

const CANCELADA = 'Execução cancelada.';
const TRAVOU = 'A prévia travou: a página passou de 8 s sem terminar de carregar. Tem um laço infinito?';

interface Mensagem { __trilha?: unknown; tipo?: unknown; px?: unknown }
const deste = (iframe: HTMLIFrameElement, token: string, e: MessageEvent): Mensagem | null => {
  const d = e.data as Mensagem | null;
  return e.source === iframe.contentWindow && d && typeof d === 'object' && d.__trilha === token ? d : null;
};
// Nem um pixel na janela (basta um para o Chromium entregar a largura nova ao iframe).
const foraDaTela = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth;
};

/**
 * Roda os testes no iframe e devolve o resultado (ou o fatal de tempo esgotado em TELA_LIMITE_MS).
 * Atende o `largura(px)` dos testes mudando a largura do iframe (a altura fica), e no fim devolve a que ele tinha.
 * Com `signal` abortado, larga o timer e o ouvinte, devolve a largura e resolve com um fatal que quem chama ignora;
 * o foco fica onde está.
 */
export function rodarTela(
  iframe: HTMLIFrameElement,
  i: { arquivos: ArquivoTela[]; tests: string; importMap?: Record<string, string>; fontes?: ArquivoTela[] },
  opts: { signal?: AbortSignal } = {},
): Promise<ChallengeResult> {
  const { signal } = opts;
  if (signal?.aborted) return Promise.resolve({ fatal: CANCELADA, logs: [] });
  const token = crypto.randomUUID();
  const antes = document.activeElement;
  // A View controla o style do iframe pelo React; mudar a largura direto aqui vale porque cada execução tem um iframe
  // novo e a largura volta no fim. Um transform (a View encolhe a página que não cabe) não muda o que o iframe vê.
  const larguraAntes = iframe.style.width;
  // Sem foco na janela do iframe, o focus() lá dentro é ignorado e o userEvent.type não digita nada.
  const focar = () => iframe.contentWindow?.focus();
  return new Promise((resolve) => {
    const largar = () => {
      clearTimeout(timer);
      removeEventListener('message', ouvir);
      iframe.removeEventListener('load', focar);
      signal?.removeEventListener('abort', cancelar);
      iframe.style.width = larguraAntes;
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
      if (d?.tipo === 'largura') {
        // o token está no DOM do iframe: o pedido pode vir do JS da página, então o valor é conferido aqui também
        if (!larguraValida(d.px)) return;
        iframe.style.width = `${d.px}px`;
        // O Chromium não entrega a largura nova a um iframe de outra origem que está todo fora da área visível (numa
        // janela estreita a prévia fica embaixo do editor): a largura só muda quando ele aparece, então ele vem à vista.
        if (foraDaTela(iframe)) iframe.scrollIntoView({ block: 'nearest' });
        return;
      }
      if (d?.tipo !== 'resultado') return;
      const { __trilha, tipo, ...resultado } = d;
      fim(resultado as ChallengeResult);
    };
    const timer = setTimeout(() => fim({ fatal: TELA_ESGOTADO, logs: [] }), TELA_LIMITE_MS);
    signal?.addEventListener('abort', cancelar, { once: true });
    addEventListener('message', ouvir);
    iframe.addEventListener('load', focar);
    iframe.srcdoc = montarDocumento({ arquivos: i.arquivos, origem: location.origin, token, tests: i.tests, importMap: i.importMap, fontes: i.fontes });
    focar();
  });
}

/**
 * Mostra a prévia no iframe e repassa cada linha do console para onLog. Se o harness não avisar 'pronto' em
 * TELA_LIMITE_MS (laço infinito no carregamento), manda um erro para onLog e chama onTravou, para a View tirar o
 * iframe da página. A função devolvida desliga o ouvinte e esse aviso. `importMap`: a tela React já montada.
 */
export function mostrarPrevia(
  iframe: HTMLIFrameElement,
  arquivos: ArquivoTela[],
  onLog: (l: { nivel: 'log' | 'erro'; texto: string }) => void,
  onTravou?: () => void,
  importMap?: Record<string, string>,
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
  iframe.srcdoc = montarDocumento({ arquivos, origem: location.origin, token, importMap });
  return () => {
    clearTimeout(timer);
    removeEventListener('message', ouvir);
  };
}
