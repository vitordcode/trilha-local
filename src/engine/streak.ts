const pad = (n: number): string => String(n).padStart(2, '0');

export const dayKey = (d: Date = new Date()): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function streak(xpByDay: Record<string, number>, now: Date): number {
  const d = new Date(now);
  if (!xpByDay[dayKey(d)]) d.setDate(d.getDate() - 1);
  let s = 0;
  while (xpByDay[dayKey(d)]) { s++; d.setDate(d.getDate() - 1); }
  return s;
}

export function bestStreak(xpByDay: Record<string, number>): number {
  const days = Object.keys(xpByDay).filter((k) => xpByDay[k] > 0).sort();
  let best = 0, run = 0;
  let prev: Date | null = null;
  for (const k of days) {
    const d = new Date(k + 'T12:00:00');
    if (prev && (d.getTime() - prev.getTime()) / 86400000 < 1.5) run++; else run = 1;
    best = Math.max(best, run); prev = d;
  }
  return best;
}
