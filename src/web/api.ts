// Cliente do servidor local. Quando a resposta não é ok, lança Error com o `erro` que o servidor mandou.
import type { ChallengeResult, ScriptResult } from '../../lib/runner.js';
import type { Progress } from '../engine/index.ts';

export type { ChallengeResult, ScriptResult };
export interface Health { ok: boolean; node: string; platform: string; dataFile: string }

// O navegador recusa `keepalive` com corpo acima de 64 KiB; aí o PUT sai sem ele
// (a cópia do localStorage cobre esse caso na próxima abertura).
const KEEPALIVE_MAX = 60 * 1024;

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path, { ...init, headers: { 'content-type': 'application/json' } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { erro?: string }).erro || 'HTTP ' + res.status);
  return data as T;
}

export const health = (): Promise<Health> => api('/api/health');

export const getProgress = (): Promise<{ state: unknown }> => api('/api/progress');

export function putProgress(state: Progress, opts: { keepalive?: boolean } = {}): Promise<{ ok: boolean }> {
  const body = JSON.stringify({ state });
  const keepalive = !!opts.keepalive && new TextEncoder().encode(body).length <= KEEPALIVE_MAX;
  return api('/api/progress', { method: 'PUT', body, keepalive });
}

export const runTests = (code: string, tests: string): Promise<ChallengeResult> =>
  api('/api/run', { method: 'POST', body: JSON.stringify({ code, tests }) });

export const exec = (i: {
  code: string;
  lang?: 'mjs' | 'cjs';
  args?: string[];
  env?: Record<string, string>;
  files?: Record<string, string>;
}): Promise<ScriptResult> => api('/api/exec', { method: 'POST', body: JSON.stringify(i) });
