// Etapa (#etapa-N): o foco, os objetivos, a barra de etapaStats e os módulos na ordem recomendada.
// Fechada, mostra quanto falta na etapa que a libera, com o link para ela e o lembrete do modo livre.
// Fecha com o projeto da etapa, ainda "em breve". A partir de 1280px os objetivos ficam fixos à direita.
import type { Module } from '../../content/schema.ts';
import { etapaStats, isEtapaUnlocked } from '../../engine/index.ts';
import { useTrilha } from '../store.tsx';
import { Inline, Markdown } from '../ui/Markdown.tsx';
import { AvisoFechada, ModuloCard, pct } from './partes.tsx';

export function Etapa({ num }: { num: number }) {
  const { state, idx, sync } = useTrilha();
  const etapa = idx.conteudo.etapas.find((e) => e.num === num);
  if (!etapa) return null;
  const liberada = isEtapaUnlocked(state, idx, num);
  const st = etapaStats(state, idx, etapa);
  const mods = etapa.modulos.map((id) => idx.modules.get(id)).filter((m): m is Module => !!m);

  return (
    <>
      <div className="crumbs"><a href="#painel">Painel</a><span>/</span><span>Etapa {num}</span></div>
      <div className="head">
        <h1>Etapa {num} · {etapa.titulo}</h1>
        <p className="lede">Foco: {etapa.foco}.</p>
      </div>
      {!liberada && sync !== 'loading' && (
        <div className="card aviso-fechada">
          <h3>Etapa fechada</h3>
          <AvisoFechada num={num} />
        </div>
      )}
      <div className="colunas">
        <aside className="lateral fixa card" aria-label="Objetivos da etapa">
          <h3>Ao final desta etapa você consegue</h3>
          <div className="theory"><ul>{etapa.objetivos.map((o, i) => <li key={i}><Inline src={o} /></li>)}</ul></div>
          {st.emBreve ? (
            <p className="muted small">Os módulos desta etapa estão em preparação (em breve).</p>
          ) : (
            <>
              <div className="row">
                <div className="bar" style={{ flex: 1 }}><i style={{ width: pct(st.pct) }} /></div>
                <span className="mono small">{pct(st.pct)}</span>
              </div>
              <span className="muted small">{st.done}/{st.total} dos exercícios e projetos obrigatórios</span>
            </>
          )}
        </aside>
        <div className="principal">
          <div className="grid-modulos">
            {mods.map((m, i) => <ModuloCard key={m.id} m={m} n={String(i + 1)} liberada={liberada} />)}
          </div>
          {etapa.projeto && (
            <div className="card">
              <div className="card-head">
                <span className="tag">projeto da etapa</span>
                <h3>{etapa.projeto.title}</h3>
                <span className="xp-tag">em breve</span>
              </div>
              <Markdown src={etapa.projeto.brief} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
