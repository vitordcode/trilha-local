// Painel (public/app.js:559-607): "Continuar", as etapas em grade de cartões, a linha "Por tecnologia" e as
// conquistas recentes. Ao lado, a partir de 1280px, Nv, XP, sequência, exercícios e o mapa de calor de 16 semanas;
// abaixo disso, esses blocos vêm logo depois do "Continuar".
import type { ReactNode } from 'react';
import type { Etapa, Module } from '../../content/schema.ts';
import {
  bestStreak, CONQUISTAS, dayKey, doneCount, etapaStats, isEtapaUnlocked, levelInfo, nextStep, streak, tecStats, UNLOCK_PCT,
} from '../../engine/index.ts';
import type { NextStep } from '../../engine/index.ts';
import { useTrilha } from '../store.tsx';
import { LockIcon } from '../ui/Icons.tsx';
import { TecTag } from '../ui/TecTag.tsx';
import { cls, ConquistaCard, etapaQueLibera, pct, rotuloModulo } from './partes.tsx';

function Continuar({ passo }: { passo: NextStep | null }) {
  const { idx } = useTrilha();
  if (!passo) return <span className="muted">Tudo o que está liberado foi concluído. Peça ao Claude os próximos módulos.</span>;
  const etapa = idx.etapaOf.get(passo.module.id);
  const onde = <span className="muted small">{etapa ? `Etapa ${etapa.num} · ` : ''}{rotuloModulo(passo.module, idx)}</span>;
  if (passo.kind === 'licao') return <><a className="btn primary" href={`#${passo.lesson.id}`}>Continuar: {passo.lesson.title}</a>{onde}</>;
  return <><a className="btn primary" href={`#${passo.module.id}-projeto`}>Fazer o projeto: {passo.module.project?.title}</a>{onde}</>;
}

function EtapaCard({ e, atual }: { e: Etapa; atual: boolean }) {
  const { state, idx, sync } = useTrilha();
  const liberada = isEtapaUnlocked(state, idx, e.num);
  // Enquanto a abertura lê o disco, não decide: um navegador sem cópia local mostraria cadeados por um instante.
  const fechada = !liberada && sync !== 'loading';
  const st = etapaStats(state, idx, e);
  const mods = e.modulos.map((id) => idx.modules.get(id)).filter((m): m is Module => !!m);
  const breve = mods.filter((m) => m.planned).length;
  const tecs = [...new Set(mods.map((m) => m.tecnologia))];
  const libera = fechada ? etapaQueLibera(state, idx, e.num) : null;
  let status: ReactNode;
  if (fechada) status = <span className="etapa-lock"><LockIcon /> abre com {Math.round(UNLOCK_PCT * 100)}% da Etapa {libera?.etapa.num ?? e.num - 1}</span>;
  else if (!liberada) status = <span className="muted small">Carregando seu progresso…</span>;
  else if (st.emBreve) status = <span className="tag">em breve</span>;
  else status = <><div className="bar"><i style={{ width: pct(st.pct) }} /></div><span className="mono small">{pct(st.pct)}</span></>;
  return (
    <a className={cls('card etapa-card', fechada && 'locked', atual && 'atual')} href={`#etapa-${e.num}`} data-etapa={e.num}>
      <div className="etapa-top">
        <span className="etapa-num">{e.num}</span>
        <h3>{e.titulo}</h3>
      </div>
      <p className="muted small">{e.foco}</p>
      <div className="etapa-tecs">{tecs.map((t) => <TecTag key={t} slug={t} />)}</div>
      <div className="etapa-status">{status}</div>
      <span className="muted small">
        {mods.length} {mods.length === 1 ? 'módulo' : 'módulos'}
        {breve > 0 && (breve === mods.length ? ', todos em breve' : ` · ${breve} em breve`)}
      </span>
    </a>
  );
}

/** Mapa de calor das últimas 16 semanas (public/app.js:584-599), uma coluna por semana. */
function MapaDeCalor() {
  const { state } = useTrilha();
  const semanas = 16;
  const fim = new Date();
  const d = new Date(fim);
  d.setDate(fim.getDate() - fim.getDay() - (semanas - 1) * 7);
  const hoje = dayKey(fim);
  const dias: { k: string; v: number }[] = [];
  while (d <= fim) {
    const k = dayKey(d);
    dias.push({ k, v: state.xpByDay[k] || 0 });
    d.setDate(d.getDate() + 1);
  }
  const nivel = (v: number): string => (v === 0 ? '' : v < 20 ? 'l1' : v < 50 ? 'l2' : v < 100 ? 'l3' : 'l4');
  return (
    <div className="heat" role="img" aria-label="Mapa de atividade diária">
      {dias.map(({ k, v }) => <i key={k} className={cls(nivel(v), k === hoje && 'today')} title={`${k}: ${v} XP`} />)}
    </div>
  );
}

function Ritmo() {
  const { state, idx } = useTrilha();
  const li = levelInfo(state.xp);
  const s = streak(state.xpByDay, new Date());
  const recorde = bestStreak(state.xpByDay);
  const escritos = [...idx.modules.values()].filter((m) => !m.planned);
  const concluidos = escritos.filter((m) => state.modulesDone[m.id]).length;
  const hoje = state.xpByDay[dayKey()] || 0;
  const meta = state.settings.dailyGoal;
  return (
    <aside className="painel-side" aria-label="Seu ritmo">
      <div className="grid tiles">
        <div className="tile"><span className="k">Nível</span><span className="v">{li.n}</span><span className="s">{li.title}</span></div>
        <div className="tile"><span className="k">XP total</span><span className="v">{state.xp}</span><span className="s">{li.next ? `faltam ${li.next - state.xp} para o Nv ${li.n + 1}` : 'nível máximo'}</span></div>
        <div className="tile"><span className="k">Sequência</span><span className="v">{s}</span><span className="s">recorde: {recorde} {recorde === 1 ? 'dia' : 'dias'}</span></div>
        <div className="tile">
          <span className="k">Exercícios</span>
          <span className="v">{doneCount(state, idx)}<span className="muted" style={{ fontSize: 16 }}>/{idx.exercises.size}</span></span>
          <span className="s">{concluidos} de {escritos.length} módulos concluídos</span>
        </div>
      </div>
      <div className="card">
        <div className="card-head">
          <h3>Atividade das últimas 16 semanas</h3>
          <span className="muted small">Hoje: {hoje} de {meta} XP</span>
        </div>
        <div className="bar xp"><i style={{ width: `${Math.min(100, Math.round((hoje / meta) * 100))}%` }} /></div>
        <MapaDeCalor />
      </div>
    </aside>
  );
}

export function Painel() {
  const { state, idx } = useTrilha();
  const passo = nextStep(state, idx);
  const etapaAtual = passo ? idx.etapaOf.get(passo.module.id)?.num : undefined;
  const recentes = CONQUISTAS.filter((a) => state.achievements[a.id])
    .sort((a, b) => state.achievements[b.id] - state.achievements[a.id])
    .slice(0, 3);
  return (
    <>
      <div className="head">
        <h1>Painel</h1>
        <p className="lede">Cada exercício vale XP. Acertar de primeira vale mais. O que você errar volta na Revisar até fixar.</p>
      </div>
      <div className="page-painel">
        <div className="card painel-cont"><div className="row"><Continuar passo={passo} /></div></div>
        <Ritmo />
        <div className="painel-main">
          <section className="secao">
            <h2>Jornada</h2>
            <div className="grid-etapas">
              {idx.conteudo.etapas.map((e) => <EtapaCard key={e.num} e={e} atual={e.num === etapaAtual} />)}
            </div>
          </section>
          <section className="card">
            <h3>Por tecnologia</h3>
            <div className="tec-linha">
              {idx.conteudo.tecnologias.map((t) => {
                const st = tecStats(state, idx, t.slug);
                return (
                  <a key={t.slug} className="tec-item" href={`#tec-${t.slug}`} title={t.nome} data-tec={t.slug}>
                    <TecTag slug={t.slug} />
                    <span className="mono small">{st.emBreve ? 'em breve' : pct(st.pct)}</span>
                  </a>
                );
              })}
            </div>
          </section>
          {recentes.length > 0 && (
            <section className="secao">
              <h2>Conquistas recentes</h2>
              <div className="grid two">{recentes.map((a) => <ConquistaCard key={a.id} a={a} />)}</div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
