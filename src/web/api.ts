// Cliente do servidor local. Quando a resposta não é ok, lança ErroHttp com o `erro` que o servidor mandou.
import type { ChallengeResult, ScriptResult } from '../../lib/runner.js';
import type { PedidoBuild, ResultadoBuild } from '../../lib/tela/build.d.ts';
import type { Capability } from '../formats/types.ts';
import type { Progress } from '../engine/index.ts';

export type { ChallengeResult, ScriptResult };

/** A resposta que não foi ok: a mensagem do servidor e o status HTTP. */
export class ErroHttp extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
export interface Health { ok: boolean; node: string; platform: string; dataFile: string; capacidades: Capability[] }

// O navegador recusa `keepalive` com corpo acima de 64 KiB; aí o PUT sai sem ele
// (a cópia do localStorage cobre esse caso na próxima abertura).
const KEEPALIVE_MAX = 60 * 1024;

// Health, leitura do progresso e PUT normal desistem depois disto: um servidor travado não deixa a abertura
// girando para sempre (o tempo esgotado conta como leitura que falhou). O PUT do pagehide (keepalive) e
// /api/run e /api/exec ficam sem limite: o executor já tem o dele.
const LIMITE_MS = 10_000;

async function api<T>(path: string, init: RequestInit = {}, limiteMs?: number): Promise<T> {
  const sinais = [init.signal, limiteMs ? AbortSignal.timeout(limiteMs) : undefined].filter((s) => s instanceof AbortSignal);
  const signal = sinais.length > 1 ? AbortSignal.any(sinais) : sinais[0];
  const res = await fetch(path, { ...init, signal, headers: { 'content-type': 'application/json', 'x-trilha': '1' } });
  // Resposta ok com corpo que não chegou inteiro (o tempo acabou no meio dele) é falha: um `{}` aqui viraria
  // "sem progresso no disco" na abertura. Num erro HTTP, o corpo só serve para a mensagem.
  const data = await res.json().catch((err: unknown) => {
    if (res.ok) throw err;
    return {};
  });
  if (!res.ok) throw new ErroHttp((data as { erro?: string }).erro || 'HTTP ' + res.status, res.status);
  return data as T;
}

export const health = (): Promise<Health> => api('/api/health', {}, LIMITE_MS);

export const getProgress = (): Promise<{ state: unknown }> => api('/api/progress', {}, LIMITE_MS);

export function putProgress(state: Progress, opts: { keepalive?: boolean } = {}): Promise<{ ok: boolean }> {
  const body = JSON.stringify({ state });
  const keepalive = !!opts.keepalive && new TextEncoder().encode(body).length <= KEEPALIVE_MAX;
  return api('/api/progress', { method: 'PUT', body, keepalive }, opts.keepalive ? undefined : LIMITE_MS);
}

/**
 * `files`: os arquivos de apoio do desafio, gravados ao lado do código do aluno. `lang: 'ts'`: o desafio TypeScript
 * (o tsc confere os tipos, e o primeiro resultado é "Tipos (tsc)"); sem ele, JS.
 */
export const runTests = (code: string, tests: string, files?: Record<string, string>, lang?: 'js' | 'ts'): Promise<ChallengeResult> =>
  api('/api/run', { method: 'POST', body: JSON.stringify({ code, tests, files, lang }) });

/**
 * Monta a tela React no servidor (POST /api/tela/build). Sem limite de tempo aqui: o servidor tem os dele (Tailwind e
 * tsc). O 422 é o pedido que o servidor recusou pelo conteúdo (os arquivos passam de 300 KB, por exemplo): vira um erro
 * de montagem, que é do aluno. As outras falhas (rede, HTTP 500) lançam.
 */
export async function buildTela(p: PedidoBuild, signal?: AbortSignal): Promise<ResultadoBuild> {
  try {
    return await api<ResultadoBuild>('/api/tela/build', { method: 'POST', body: JSON.stringify(p), signal });
  } catch (err) {
    if (err instanceof ErroHttp && err.status === 422) return { js: '', css: '', erros: [err.message] };
    throw err;
  }
}

export const exec = (i: {
  code: string;
  lang?: 'mjs' | 'cjs' | 'ts';
  args?: string[];
  env?: Record<string, string>;
  files?: Record<string, string>;
}): Promise<ScriptResult> => api('/api/exec', { method: 'POST', body: JSON.stringify(i) });
