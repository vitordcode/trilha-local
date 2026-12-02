import type { ContentIndex } from '../../content/index.ts';
import type { Conquista } from '../achievements.ts';
import type { EngineEvent } from '../progress.ts';
import type { Progress } from '../state.ts';

// INTERNO: muta `s` (e `events`). Não é reexportado por engine/index.ts;
// só chame com uma cópia que a função exportada acabou de criar.
export function aplicarConquistas(lista: readonly Conquista[], s: Progress, idx: ContentIndex, now: Date, events: EngineEvent[]): void {
  for (const a of lista) {
    if (!s.achievements[a.id] && a.test(s, idx)) {
      s.achievements[a.id] = now.getTime();
      events.push({ kind: 'conquista', name: a.name.replace(/`/g, '') });
    }
  }
}
