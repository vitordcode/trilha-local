// Tecnologia (#tec-<slug>): o nome, a barra de tecStats e todos os módulos dela, agrupados por etapa.
import type { Module, TecSlug } from '../../content/schema.ts';
import { isEtapaUnlocked, tecStats } from '../../engine/index.ts';
import { useTrilha } from '../store.tsx';
import { LockIcon } from '../ui/Icons.tsx';
import { TecTag } from '../ui/TecTag.tsx';
import { ModuloCard, pad, pct } from './partes.tsx';

export function Tecnologia({ slug }: { slug: TecSlug }) {
  const { state, idx, sync } = useTrilha();
  const tec = idx.tec.get(slug);
  if (!tec) return null;
  const st = tecStats(state, idx, slug);
  const grupos = idx.conteudo.etapas
    .map((e) => ({ e, mods: e.modulos.map((id) => idx.modules.get(id)).filter((m): m is Module => !!m && m.tecnologia === slug) }))
    .filter((g) => g.mods.length > 0);

  return (
    <>
      <div className="crumbs"><a href="#painel">Painel</a><span>/</span><span>{tec.nome}</span></div>
      <div className="head">
        <h1 className="tec-h1"><TecTag slug={slug} /> {tec.nome}</h1>
        <p className="lede">Todos os módulos de {tec.nome}, em todas as etapas da jornada.</p>
      </div>
      <div className="card">
        <div className="card-head">
          <h3>Progresso em {tec.nome}</h3>
          <span className="xp-tag">{st.emBreve ? 'em breve' : `${st.done}/${st.total} · ${pct(st.pct)}`}</span>
        </div>
        {st.emBreve
          ? <p className="muted small">Os módulos de {tec.nome} ainda estão em preparação. Quando forem escritos, aparecem aqui sem perder seu progresso.</p>
          : <div className="bar"><i style={{ width: pct(st.pct) }} /></div>}
      </div>
      {grupos.map(({ e, mods }) => {
        const liberada = isEtapaUnlocked(state, idx, e.num);
        return (
          <section key={e.num} className="secao" data-etapa={e.num}>
            <h2 className="row">
              <a href={`#etapa-${e.num}`}>Etapa {e.num} · {e.titulo}</a>
              {!liberada && sync !== 'loading' && <span className="muted small etapa-lock"><LockIcon /> fechada</span>}
            </h2>
            <div className="grid-modulos">
              {mods.map((m) => <ModuloCard key={m.id} m={m} n={pad(m.num)} liberada={liberada} />)}
            </div>
          </section>
        );
      })}
    </>
  );
}
