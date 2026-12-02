export interface ReviewFeedback {
  aprovado: boolean;
  nota: number;
  resumo?: string;
  pontos_fortes?: string[];
  problemas?: { gravidade: 'alta' | 'media' | 'baixa'; descricao: string; sugestao?: string }[];
  proximo_passo?: string;
}

export interface ProjectState {
  checks?: Record<number, boolean>;
  code?: string;
  feedback?: ReviewFeedback;
  reviews?: number;
  done?: boolean;
  by?: 'claude' | 'self';
  at?: number;
}

export interface PlaygroundDraft { code: string; lang: 'mjs' | 'cjs'; args: string }

export interface Progress {
  v: 2;
  xp: number;
  done: Record<string, { at: number; firstTry: boolean; revealed: boolean }>;
  attempts: Record<string, number>;
  xpByDay: Record<string, number>;
  achievements: Record<string, number>;
  review: string[];
  reviewCleared: number;
  lessonsDone: Record<string, { at: number; perfect: boolean }>;
  modulesDone: Record<string, number>;
  projects: Record<string, ProjectState>;
  drafts: Record<string, string | PlaygroundDraft>;
  firstTryRun: number;
  bestFirstTryRun: number;
  settings: { freeMode: boolean; dailyGoal: number; sidebarCollapsed: boolean };
  updatedAt: number;
}

export const defaultState = (): Progress => ({
  v: 2, xp: 0, done: {}, attempts: {}, xpByDay: {}, achievements: {}, review: [], reviewCleared: 0,
  lessonsDone: {}, modulesDone: {}, projects: {}, drafts: {}, firstTryRun: 0, bestFirstTryRun: 0,
  settings: { freeMode: false, dailyGoal: 60, sidebarCollapsed: false }, updatedAt: 0,
});

export function migrate(raw: unknown): Progress {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw) || typeof (raw as { xp?: unknown }).xp !== 'number') {
    throw new Error('backup inválido');
  }
  const r = raw as Record<string, unknown>;
  const d = defaultState();
  const s = {
    ...d, ...r, v: 2,
    settings: { ...d.settings, ...((r.settings as object | undefined) ?? {}) },
  } as Progress;
  if (!Array.isArray(s.review)) s.review = [];
  if (typeof s.updatedAt !== 'number' || !Number.isFinite(s.updatedAt)) s.updatedAt = 0;
  return s;
}

function tentar(raw: unknown): Progress | null {
  if (raw == null) return null;
  try { return migrate(raw); } catch { return null; }
}

export function escolherEstadoInicial(i: {
  disco: unknown | null; discoFalhou: boolean; lsV1: unknown | null; lsV2: unknown | null;
}): { state: Progress; gravarNoDisco: boolean } {
  const candidatos: { state: Progress; doDisco: boolean }[] = [];
  const add = (raw: unknown, doDisco: boolean) => { const state = tentar(raw); if (state) candidatos.push({ state, doDisco }); };
  add(i.disco, true); add(i.lsV2, false); add(i.lsV1, false);
  if (!candidatos.length) return { state: defaultState(), gravarNoDisco: false };
  // maior updatedAt; no empate fica o primeiro (o disco vem antes)
  let melhor = candidatos[0];
  for (const c of candidatos) if (c.state.updatedAt > melhor.state.updatedAt) melhor = c;
  const discoTinhaV2 = typeof i.disco === 'object' && i.disco !== null && (i.disco as { v?: unknown }).v === 2;
  // disco presente mas inválido conta como leitura falha: nunca sobrescrever
  const discoInvalido = i.disco != null && !candidatos.some((c) => c.doDisco);
  return { state: melhor.state, gravarNoDisco: !i.discoFalhou && !discoInvalido && (!melhor.doDisco || !discoTinhaV2) };
}
