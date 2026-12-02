// Barra lateral: navegação, a jornada por etapas e os atalhos por tecnologia (spec, "Rotas e tela").
import { Fragment } from 'react';
import type { ContentIndex } from '../../content/index.ts';
import type { Module } from '../../content/schema.ts';
import { etapaStats, isEtapaUnlocked, lessonStats, moduleStats, nextStep, reviewQueue } from '../../engine/index.ts';
import type { Progress } from '../../engine/index.ts';
import { href } from '../router.ts';
import type { Route } from '../router.ts';
import { useTrilha } from '../store.tsx';
import type { Sync } from '../store.tsx';
import { LockIcon } from '../ui/Icons.tsx';
import { TecTag } from '../ui/TecTag.tsx';

const pad = (n: number): string => String(n).padStart(2, '0');
const pct = (p: number): string => `${Math.round(p * 100)}%`;
const cls = (...c: (string | false | undefined)[]): string => c.filter(Boolean).join(' ');

const NAV: { r: Route['kind']; label: string }[] = [
  { r: 'painel', label: 'Painel' },
  { r: 'revisar', label: 'Revisar' },
  { r: 'conquistas', label: 'Conquistas' },
  { r: 'playground', label: 'Playground' },
  { r: 'ajustes', label: 'Ajustes' },
];

function moduloDaRota(route: Route, idx: ContentIndex): string | null {
  if (route.kind === 'modulo') return route.id;
  if (route.kind === 'projeto') return route.moduleId;
  if (route.kind === 'licao') return idx.lessons.get(route.id)?.module.id ?? null;
  return null;
}

// A etapa aberta é a da rota; sem ela, a do próximo passo ("Continuar").
function etapaAberta(route: Route, modulo: string | null, s: Progress, idx: ContentIndex): number | null {
  if (route.kind === 'etapa') return route.num;
  if (modulo) return idx.etapaOf.get(modulo)?.num ?? null;
  const passo = nextStep(s, idx);
  return passo ? idx.etapaOf.get(passo.module.id)?.num ?? null : null;
}

const arquivo = (dataFile: string | null): string => dataFile || 'data/progress.json';

/** O rótulo de sincronização, também mostrado em Ajustes. */
export function syncLabel(sync: Sync, dataFile: string | null): string {
  if (sync === 'loading') return 'Carregando seu progresso…';
  if (sync === 'disk') return `Progresso salvo em ${arquivo(dataFile)}.`;
  return 'Não consegui ler ou gravar o progresso no disco. Ele segue salvo neste navegador: confira o servidor (npm start) e recarregue a página.';
}

/** Na barra lateral, um caminho longo (TRILHA_DATA fora do projeto) é cortado com reticências; o inteiro fica no title. */
function SyncTexto({ sync, dataFile }: { sync: Sync; dataFile: string | null }) {
  if (sync !== 'disk') return <>{syncLabel(sync, dataFile)}</>;
  return <>Progresso salvo em <span className="sync-arquivo" title={arquivo(dataFile)}>{arquivo(dataFile)}</span></>;
}

export function Sidebar({ route, open, onCollapse }: { route: Route; open: boolean; onCollapse: () => void }) {
  const { state, idx, node, dataFile, sync } = useTrilha();
  const revisar = reviewQueue(state, idx).length;
  const modulo = moduloDaRota(route, idx);
  const aberta = etapaAberta(route, modulo, state, idx);
  // Cadeados só depois de a abertura ler o disco: um navegador sem cópia local mostraria todos por um instante.
  const decidido = sync !== 'loading';

  function linhaModulo(m: Module, liberada: boolean) {
    const ativo = modulo === m.id;
    const fechado = !m.planned && !liberada && decidido;
    const fim = m.planned
      ? <span className="mod-pct" title="em breve">·</span>
      : liberada ? <span className="mod-pct">{pct(moduleStats(state, m).pct)}</span> : fechado ? <LockIcon /> : null;
    return (
      <Fragment key={m.id}>
        <a href={`#${m.id}`} className={cls(ativo && 'active', m.planned && 'soon', fechado && 'locked')} title={m.planned ? 'Em breve' : undefined}>
          <TecTag slug={m.tecnologia} />
          <span className="mod-title">{m.tecnologia === 'node' && <span className="mod-n">{pad(m.num)} </span>}{m.title}</span>
          {fim}
        </a>
        {ativo && !m.planned && liberada && (
          <div className="sub">
            {m.lessons.map((l) => {
              const ls = lessonStats(state, l);
              return (
                <a key={l.id} href={`#${l.id}`} className={cls(route.kind === 'licao' && route.id === l.id && 'active')}>
                  <span className={cls('dot', ls.pct === 1 ? 'done' : ls.done > 0 && 'part')} />
                  <span>{l.title}{l.opcional && <span className="muted"> · opcional</span>}</span>
                </a>
              );
            })}
            {m.project && (
              <a href={`#${m.id}-projeto`} className={cls(route.kind === 'projeto' && 'active')}>
                <span className={cls('dot', moduleStats(state, m).projectDone && 'done')} />
                <span>Projeto: {m.project.title}</span>
              </a>
            )}
          </div>
        )}
      </Fragment>
    );
  }

  return (
    <aside className={cls('sidebar', open && 'open')} aria-label="Navegação da trilha">
      <div className="brand">
        <span className="brand-name"><b>$</b> trilha web</span>
        <span className="brand-sub">Versão local{node ? ` · Node ${node}` : ''}</span>
      </div>
      <nav className="nav">
        {NAV.map(({ r, label }) => (
          <a key={r} href={`#${r}`} className={cls(route.kind === r && 'active')}>
            {label}
            {r === 'revisar' && revisar > 0 && <span className="count">{revisar}</span>}
          </a>
        ))}
      </nav>
      <div className="tree">
        <div className="tree-label">Jornada</div>
        {idx.conteudo.etapas.map((e) => {
          const liberada = isEtapaUnlocked(state, idx, e.num);
          const fechada = !liberada && decidido;
          const st = etapaStats(state, idx, e);
          return (
            <Fragment key={e.num}>
              <a href={href({ kind: 'etapa', num: e.num })} className={cls(route.kind === 'etapa' && route.num === e.num && 'active', fechada && 'locked')} title={fechada ? 'Etapa bloqueada' : undefined}>
                <span className="mod-num">{e.num}</span>
                <span className="mod-title">{e.titulo}</span>
                {fechada ? <LockIcon /> : liberada && <span className="mod-pct">{st.emBreve ? 'em breve' : pct(st.pct)}</span>}
              </a>
              {aberta === e.num && (
                <div className="mods">
                  {e.modulos.map((id) => idx.modules.get(id)).filter((m): m is Module => !!m).map((m) => linhaModulo(m, liberada))}
                </div>
              )}
            </Fragment>
          );
        })}
        <div className="tree-label">Tecnologias</div>
        <div className="tecs">
          {idx.conteudo.tecnologias.map((t) => (
            <TecTag key={t.slug} slug={t.slug} href={href({ kind: 'tec', slug: t.slug })} active={route.kind === 'tec' && route.slug === t.slug} />
          ))}
        </div>
      </div>
      <div className={cls('sync', sync === 'error' && 'error')}>
        <span id="sync" aria-live="polite"><SyncTexto sync={sync} dataFile={dataFile} /></span>
        <button className="collapse-btn" onClick={onCollapse} aria-label="Recolher a barra lateral" title="Recolher a barra lateral">«</button>
      </div>
    </aside>
  );
}
