// Roda telas num Chromium sem cabeça (playwright-core), do mesmo jeito que a página da trilha:
// iframe isolado com o documento de montarDocumento e os scripts de /sandbox/* servidos por arquivoSandbox,
// numa origem falsa interceptada (sem servidor de pé).
import { randomUUID } from 'node:crypto';
import { chromium, type Browser } from 'playwright-core';
import { arquivoSandbox } from '../lib/tela/sandbox.js';
import type { ChallengeResult } from '../lib/runner.d.ts';
import { montarDocumento, TELA_ALTURA, TELA_ESGOTADO, TELA_LARGURA_TESTE, TELA_LIMITE_MS, type ArquivoTela } from '../src/tela/documento.ts';

const ORIGEM = 'http://trilha.local';
const PAGINA = '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><body></body></html>';

export interface NavegadorTela {
  runTela(i: { arquivos: ArquivoTela[]; tests: string }): Promise<ChallengeResult>;
  fechar(): Promise<void>;
}

/** Abre o Chromium; null quando ele não está instalado (npx playwright-core install chromium-headless-shell). */
export async function abrirNavegador(): Promise<NavegadorTela | null> {
  let browser: Browser;
  try {
    browser = await chromium.launch();
  } catch (err) {
    if (err instanceof Error && err.message.includes("Executable doesn't exist")) return null;
    throw err;
  }
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await context.route(`${ORIGEM}/**`, async (route) => {
    const { pathname } = new URL(route.request().url());
    if (!pathname.startsWith('/sandbox/')) return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: PAGINA });
    const arquivo = await arquivoSandbox(pathname.slice('/sandbox/'.length));
    if (!arquivo) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ status: 200, contentType: arquivo.tipo, headers: { 'access-control-allow-origin': '*', 'cache-control': 'no-store' }, body: arquivo.corpo });
  });

  async function runTela({ arquivos, tests }: { arquivos: ArquivoTela[]; tests: string }): Promise<ChallengeResult> {
    const page = await context.newPage();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await page.goto(`${ORIGEM}/`);
      const token = randomUUID();
      const doc = montarDocumento({ arquivos, origem: ORIGEM, token, tests });
      const resultado = page.evaluate(({ doc, token, largura, altura }) => new Promise<ChallengeResult>((resolve) => {
        const iframe = document.createElement('iframe');
        iframe.setAttribute('sandbox', 'allow-scripts allow-forms');
        iframe.style.cssText = `width:${largura}px;height:${altura}px;border:0`;
        addEventListener('message', (e) => {
          const d = e.data;
          if (e.source !== iframe.contentWindow || !d || d.__trilha !== token || d.tipo !== 'resultado') return;
          const { __trilha, tipo, ...r } = d;
          resolve(r);
        });
        // sem foco na janela do iframe, o focus() lá dentro é ignorado e o userEvent.type não digita nada
        iframe.addEventListener('load', () => iframe.contentWindow?.focus());
        iframe.srcdoc = doc;
        document.body.append(iframe);
        iframe.contentWindow?.focus();
      }), { doc, token, largura: TELA_LARGURA_TESTE, altura: TELA_ALTURA });
      // o limite fica do lado do Node: um laço infinito pode travar a página inteira
      const esgotou = new Promise<ChallengeResult>((resolve) => {
        timer = setTimeout(() => resolve({ fatal: TELA_ESGOTADO, logs: [] }), TELA_LIMITE_MS);
      });
      return await Promise.race([resultado, esgotou]);
    } finally {
      clearTimeout(timer);
      await page.close();
    }
  }

  return { runTela, fechar: () => browser.close() };
}
