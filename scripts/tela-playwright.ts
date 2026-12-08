// Roda telas num Chromium sem cabeça (playwright-core), do mesmo jeito que a página da trilha:
// iframe isolado com o documento de montarDocumento e os scripts de /sandbox/* servidos por arquivoSandbox,
// numa origem falsa interceptada (sem servidor de pé).
// A origem é um *.localhost: como o 127.0.0.1 do app, o Chromium a trata como contexto seguro (isSecureContext, e com
// ele crypto.randomUUID e as outras APIs que pedem um), no topo e no iframe sandbox. Um http://trilha.local não era.
import { randomUUID } from 'node:crypto';
import { chromium, type Browser } from 'playwright-core';
import { arquivoSandbox } from '../lib/tela/sandbox.js';
import type { ChallengeResult } from '../lib/runner.d.ts';
import {
  montarDocumento, TELA_ALTURA, TELA_ESGOTADO, TELA_LARGURA_MAX, TELA_LARGURA_MIN, TELA_LARGURA_TESTE, TELA_LIMITE_MS, type ArquivoTela,
} from '../src/tela/documento.ts';

const ORIGEM = 'http://trilha.localhost';
const PAGINA = '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><body></body></html>';

export interface NavegadorTela {
  /**
   * Com `importMap`, a tela React já montada (src/tela/montagem.ts), com o React local de /sandbox/vendor/. `fontes`: os
   * arquivos do aluno como ele os escreveu, para o fonte(nome) dos testes.
   */
  runTela(i: { arquivos: ArquivoTela[]; tests: string; importMap?: Record<string, string>; fontes?: ArquivoTela[] }): Promise<ChallengeResult>;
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

  async function runTela({ arquivos, tests, importMap, fontes }: Parameters<NavegadorTela['runTela']>[0]): Promise<ChallengeResult> {
    const page = await context.newPage();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await page.goto(`${ORIGEM}/`);
      const token = randomUUID();
      const doc = montarDocumento({ arquivos, origem: ORIGEM, token, tests, importMap, fontes });
      // Como o rodarTela de src/tela/host.ts: atende o largura(px) dos testes e devolve a largura no fim. No tempo
      // esgotado a página inteira fecha, então não sobra largura para devolver. Aqui o iframe está sempre à vista
      // (no topo da página), então não precisa rolar até ele como lá.
      const resultado = page.evaluate(({ doc, token, largura, altura, min, max }) => new Promise<ChallengeResult>((resolve) => {
        const iframe = document.createElement('iframe');
        iframe.setAttribute('sandbox', 'allow-scripts allow-forms');
        iframe.style.cssText = `width:${largura}px;height:${altura}px;border:0`;
        addEventListener('message', (e) => {
          const d = e.data;
          if (e.source !== iframe.contentWindow || !d || d.__trilha !== token) return;
          if (d.tipo === 'largura') {
            if (Number.isInteger(d.px) && d.px >= min && d.px <= max) iframe.style.width = `${d.px}px`;
            return;
          }
          if (d.tipo !== 'resultado') return;
          iframe.style.width = `${largura}px`;
          const { __trilha, tipo, ...r } = d;
          resolve(r);
        });
        // sem foco na janela do iframe, o focus() lá dentro é ignorado e o userEvent.type não digita nada
        iframe.addEventListener('load', () => iframe.contentWindow?.focus());
        iframe.srcdoc = doc;
        document.body.append(iframe);
        iframe.contentWindow?.focus();
      }), { doc, token, largura: TELA_LARGURA_TESTE, altura: TELA_ALTURA, min: TELA_LARGURA_MIN, max: TELA_LARGURA_MAX });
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
