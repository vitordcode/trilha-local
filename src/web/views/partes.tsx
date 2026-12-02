// Pedaços repetidos entre as telas da jornada: o rótulo do módulo, o cartão de módulo (etapa e tecnologia),
// o aviso de etapa fechada, a tela de módulo bloqueado (módulo, lição e projeto) e o cartão de conquista.
import type { ContentIndex } from '../../content/index.ts';
import type { Etapa, Module } from '../../content/schema.ts';
import { etapaStats, moduleStats, UNLOCK_PCT } from '../../engine/index.ts';
import type { Conquista, Progress } from '../../engine/index.ts';
import { useTrilha } from '../store.tsx';
import { LockIcon } from '../ui/Icons.tsx';
import { Inline } from '../ui/Markdown.tsx';
import { TecTag } from '../ui/TecTag.tsx';

export const pad = (n: number): string => String(n).padStart(2, '0');
export const pct = (p: number): string => `${Math.round(p * 100)}%`;
export const cls = (...c: (string | false | null | undefined)[]): string => c.filter(Boolean).join(' ');

/** "Node.js 02": a tecnologia e o número do módulo. */
export function rotuloCurto(m: Module, idx: ContentIndex): string {
  return `${idx.tec.get(m.tecnologia)?.nome ?? m.tecnologia} ${pad(m.num)}`;
}

/** "Node.js 02 · Assincronia sem mistério". */
export const rotuloModulo = (m: Module, idx: ContentIndex): string => `${rotuloCurto(m, idx)} · ${m.title}`;

/**
 * A etapa cujos 60% liberam a etapa `num`: a anterior mais próxima com módulos obrigatórios escritos.
 * Etapas só com módulos "em breve" não travam a seguinte, então não são elas que liberam.
 */
export function etapaQueLibera(s: Progress, idx: ContentIndex, num: number): { etapa: Etapa; pct: number } | null {
  const anteriores = idx.conteudo.etapas.filter((e) => e.num < num).sort((a, b) => b.num - a.num);
  for (const etapa of anteriores) {
    const st = etapaStats(s, idx, etapa);
    if (!st.emBreve) return { etapa, pct: st.pct };
  }
  return null;
}

/** "Conclua 60% da Etapa N para liberar. Você está em X%.", o modo livre e o link para a etapa. */
export function AvisoFechada({ num }: { num: number }) {
  const { state, idx } = useTrilha();
  const antes = etapaQueLibera(state, idx, num);
  return (
    <>
      <p className="muted">
        {antes && <>Conclua {Math.round(UNLOCK_PCT * 100)}% da Etapa {antes.etapa.num} para liberar. Você está em {pct(antes.pct)}. </>}
        Se preferir estudar fora de ordem, ative o modo livre em <a href="#ajustes">Ajustes</a>.
      </p>
      {antes && <div className="row"><a className="btn primary" href={`#etapa-${antes.etapa.num}`}>Ir para a Etapa {antes.etapa.num}</a></div>}
    </>
  );
}

export function MigalhasModulo({ module, fim }: { module: Module; fim?: string }) {
  const { idx } = useTrilha();
  const etapa = idx.etapaOf.get(module.id);
  return (
    <div className="crumbs">
      <a href="#painel">Painel</a><span>/</span>
      {etapa && <><a href={`#etapa-${etapa.num}`}>Etapa {etapa.num}</a><span>/</span></>}
      {fim ? <><a href={`#${module.id}`}>{rotuloCurto(module, idx)}</a><span>/</span><span>{fim}</span></> : <span>{rotuloCurto(module, idx)}</span>}
    </div>
  );
}

/**
 * Módulo de uma etapa fechada (public/app.js:630-636, agora com o bloqueio da etapa). Vale para o módulo,
 * as lições e o projeto. Enquanto a abertura lê o disco, não decide: um navegador sem cópia local
 * mostraria "bloqueado" por um instante antes de o progresso chegar.
 */
export function ModuloFechado({ module }: { module: Module }) {
  const { idx, sync } = useTrilha();
  const etapa = idx.etapaOf.get(module.id);
  return (
    <>
      <MigalhasModulo module={module} />
      <div className="head"><h1>{rotuloModulo(module, idx)}</h1><p className="lede">{module.summary}</p></div>
      {sync === 'loading' ? (
        <p className="muted">Carregando seu progresso…</p>
      ) : (
        <div className="card">
          <h3>Módulo bloqueado</h3>
          {etapa ? <AvisoFechada num={etapa.num} /> : <p className="muted">Este módulo ainda não está aberto.</p>}
        </div>
      )}
    </>
  );
}

/**
 * Cartão de módulo na etapa e na tecnologia: etiqueta, rótulo, "Para ir além", resumo e a porcentagem.
 * O cadeado espera a abertura ler o disco, como o ModuloFechado.
 */
export function ModuloCard({ m, n, liberada }: { m: Module; n: string; liberada: boolean }) {
  const { state, idx, sync } = useTrilha();
  const st = moduleStats(state, m);
  const esperando = !m.planned && !liberada && sync === 'loading';
  const fechado = !m.planned && !liberada && !esperando;
  return (
    <a className={cls('mod-card', fechado && 'locked', m.planned && 'soon')} href={`#${m.id}`} data-mod={m.id}>
      <span className="n">{n}</span>
      <span className="t">
        <span className="mod-card-title">
          <TecTag slug={m.tecnologia} />
          <strong>{rotuloModulo(m, idx)}</strong>
          {m.opcional && <span className="tag">Para ir além</span>}
        </span>
        <span className="muted small">{m.summary}</span>
        {!m.planned && <span className="bar"><i style={{ width: pct(st.pct) }} /></span>}
      </span>
      <span className="p">{m.planned ? 'em breve' : fechado ? <span title="Etapa fechada"><LockIcon /></span> : esperando ? null : pct(st.pct)}</span>
    </a>
  );
}

/** Conquista (public/app.js:1090-1093): o código, o nome e, se ganha, a data. */
export function ConquistaCard({ a }: { a: Conquista }) {
  const { state } = useTrilha();
  const got = state.achievements[a.id];
  return (
    <div className={cls('ach', !!got && 'got')}>
      <span className="ic">{a.code}</span>
      <span>
        <strong className="name"><Inline src={a.name} /></strong><br />
        <span className="muted small">{a.desc}{got ? ` · ${new Date(got).toLocaleDateString('pt-BR')}` : ''}</span>
      </span>
    </div>
  );
}
