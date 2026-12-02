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

const objeto = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

// O valor tem o tipo do padrão: mapa com objeto, lista com array, contador com número finito, ajuste com o mesmo typeof.
function mesmoTipo(v: unknown, padrao: unknown): boolean {
  if (Array.isArray(padrao)) return Array.isArray(v);
  if (objeto(padrao)) return objeto(v);
  if (typeof padrao === 'number') return typeof v === 'number' && Number.isFinite(v);
  return typeof v === typeof padrao;
}

// Os campos de `base` com o tipo errado em `s` voltam ao valor de `base` (menos as chaves em `fora`).
function corrigirTipos(s: Record<string, unknown>, base: object, fora: string[] = []): void {
  for (const [k, padrao] of Object.entries(base)) if (!fora.includes(k) && !mesmoTipo(s[k], padrao)) s[k] = padrao;
}

/**
 * Backup da v1 ou da v2 → progresso v2. Sem `xp` numérico, lança erro (não é backup). Um campo com o tipo
 * errado (`done: null`, `review: 5`, `settings.dailyGoal: 'muito'`) volta ao padrão, para a tela não quebrar;
 * os campos válidos e as chaves que a v2 não conhece passam como vieram.
 */
export function migrate(raw: unknown): Progress {
  if (!objeto(raw) || typeof raw.xp !== 'number') throw new Error('backup inválido');
  const d = defaultState();
  const s: Record<string, unknown> = { ...d, ...raw, v: 2 };
  corrigirTipos(s, d, ['xp', 'settings']);
  const settings: Record<string, unknown> = { ...d.settings, ...(objeto(raw.settings) ? raw.settings : {}) };
  corrigirTipos(settings, d.settings);
  s.settings = settings;
  return s as unknown as Progress;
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
