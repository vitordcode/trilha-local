// Rotas em hash. As da v1 continuam valendo (#painel, #m01, #m01-l1, #m01-projeto, #revisar…),
// e entram #etapa-N e #tec-<slug>. Um id que não existe no conteúdo vira o painel.
import { useMemo, useSyncExternalStore } from 'react';
import { IDX } from '../content/index.ts';
import type { ContentIndex } from '../content/index.ts';
import type { TecSlug } from '../content/schema.ts';

export type Route =
  | { kind: 'painel' | 'revisar' | 'conquistas' | 'ajustes' | 'playground' }
  | { kind: 'etapa'; num: number }
  | { kind: 'tec'; slug: TecSlug }
  | { kind: 'modulo'; id: string }
  | { kind: 'projeto'; moduleId: string }
  | { kind: 'licao'; id: string };

const FIXAS = ['painel', 'revisar', 'conquistas', 'ajustes', 'playground'] as const;
type Fixa = (typeof FIXAS)[number];
const ehFixa = (r: string): r is Fixa => (FIXAS as readonly string[]).includes(r);

export function parseRoute(hash: string, idx: ContentIndex): Route {
  const r = hash.replace(/^#/, '');
  if (ehFixa(r)) return { kind: r };
  const etapa = r.match(/^etapa-(\d+)$/);
  if (etapa) {
    const num = Number(etapa[1]);
    return idx.conteudo.etapas.some((e) => e.num === num) ? { kind: 'etapa', num } : { kind: 'painel' };
  }
  const tec = r.match(/^tec-(.+)$/);
  if (tec) {
    const slug = tec[1] as TecSlug;
    return idx.tec.has(slug) ? { kind: 'tec', slug } : { kind: 'painel' };
  }
  const projeto = r.match(/^(.+)-projeto$/);
  if (projeto) {
    const m = idx.modules.get(projeto[1]);
    return m && !m.planned && m.project ? { kind: 'projeto', moduleId: m.id } : { kind: 'painel' };
  }
  if (idx.lessons.has(r)) return { kind: 'licao', id: r };
  if (idx.modules.has(r)) return { kind: 'modulo', id: r };
  return { kind: 'painel' };
}

export function href(r: Route): string {
  switch (r.kind) {
    case 'etapa': return `#etapa-${r.num}`;
    case 'tec': return `#tec-${r.slug}`;
    case 'modulo': return `#${r.id}`;
    case 'projeto': return `#${r.moduleId}-projeto`;
    case 'licao': return `#${r.id}`;
    default: return `#${r.kind}`;
  }
}

// `window` só é lido dentro das funções: importar este arquivo no Node (testes) não quebra.
function subscribe(cb: () => void): () => void {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}
const lerHash = (): string => window.location.hash;
const hashNoServidor = (): string => '';

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, lerHash, hashNoServidor);
  return useMemo(() => parseRoute(hash, IDX), [hash]);
}
