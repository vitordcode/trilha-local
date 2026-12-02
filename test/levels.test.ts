import { test } from 'node:test';
import { deepStrictEqual as eq } from 'node:assert/strict';
import { levelInfo, LEVEL_TITLES } from '../src/engine/levels.ts';
import { streak, bestStreak } from '../src/engine/streak.ts';

test('níveis', () => { eq(levelInfo(275).n, 2); eq(levelInfo(300).n, 3); eq(LEVEL_TITLES.length, 30); eq(levelInfo(43_500).n, 30); eq(levelInfo(99_999).next, null); });
test('sequência', () => { const d = { '2026-11-30': 10, '2026-12-01': 5 }; eq(streak(d, new Date('2026-12-02T10:00')), 2); eq(bestStreak({ ...d, '2026-11-20': 3 }), 2); });
