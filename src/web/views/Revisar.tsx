// Revisar (public/app.js:1077-1089): um item da fila por vez, no modo revisão (+3 XP por acerto).
// O item em tela fica fixo até "Próximo item" ou "Pular por agora", mesmo depois de sair da fila ao ser
// resolvido. A posição na fila vale para a sessão da aba.
import { useEffect, useState } from 'react';
import { reviewQueue, XP } from '../../engine/index.ts';
import { ExerciseCard } from '../exercise/ExerciseCard.tsx';
import { useTrilha } from '../store.tsx';

const POS = 'trilha-web:revisar-pos';
const lerPos = (): number => {
  try { return Number(sessionStorage.getItem(POS)) || 0; } catch { return 0; }
};
const gravarPos = (n: number): void => {
  try { sessionStorage.setItem(POS, String(n)); } catch { /* sem storage */ }
};

/** O item em tela: o id, a posição dele e o tamanho da fila quando ele entrou. `vez` remonta o cartão. */
interface Atual { id: string | null; pos: number; total: number; vez: number }

function escolher(fila: string[], pos: number, vez: number): Atual {
  const p = pos >= 0 && pos < fila.length ? pos : 0;
  return { id: fila[p] ?? null, pos: p, total: fila.length, vez };
}

export function Revisar() {
  const { state, idx, sync } = useTrilha();
  const fila = reviewQueue(state, idx);
  const pronto = sync !== 'loading';
  const [atual, setAtual] = useState<Atual | null>(null);

  // espera a abertura (disco × navegador) antes de escolher o item
  useEffect(() => {
    if (pronto && atual === null) setAtual(escolher(fila, lerPos(), 0));
  }, [pronto, atual, fila]);
  useEffect(() => { if (atual) gravarPos(atual.pos); }, [atual]);

  if (!atual) return <div className="head"><h1>Revisar</h1><p className="lede">Carregando a fila…</p></div>;

  // Resolvido: saiu da fila e o seguinte já está na mesma posição. Revelado: foi para o fim da fila;
  // se era o último, a mesma posição o mostraria de novo, então volta ao começo.
  function proximo() {
    const vez = atual!.vez + 1;
    let p = atual!.pos >= fila.length ? 0 : atual!.pos;
    if (fila.length > 1 && fila[p] === atual!.id) p = (p + 1) % fila.length;
    setAtual(escolher(fila, p, vez));
  }

  function pular() {
    if (atual!.id && !fila.includes(atual!.id)) { proximo(); return; }
    setAtual(escolher(fila, atual!.pos + 1, atual!.vez + 1));
  }

  const hit = atual.id ? idx.exercises.get(atual.id) : undefined;
  if (!hit) {
    return (
      <>
        <div className="head">
          <h1>Revisar</h1>
          <p className="lede">Aqui voltam os exercícios que você errou ou cuja resposta você revelou. Cada acerto na revisão vale +{XP.review} XP e tira o item da fila.</p>
        </div>
        <div className="card">
          <p>
            Fila vazia.{' '}
            {state.reviewCleared > 0 && `Você já resolveu ${state.reviewCleared} ${state.reviewCleared === 1 ? 'item' : 'itens'} da revisão.`}
          </p>
        </div>
      </>
    );
  }

  const { ex, lesson, module } = hit;
  return (
    <>
      <div className="head">
        <h1>Revisar</h1>
        <p className="lede">
          {atual.total} {atual.total === 1 ? 'item' : 'itens'} na fila. Item {atual.pos + 1}: lição {module.num}.{module.lessons.indexOf(lesson) + 1}, {lesson.title}.
        </p>
      </div>
      <ExerciseCard key={`${ex.id}:${atual.vez}`} ex={ex} n={null} mode="review" onNext={proximo} />
      <div className="row">
        <button className="btn ghost" onClick={pular}>Pular por agora</button>
        <a className="btn ghost" href={`#${lesson.id}`}>Reler a teoria da lição</a>
      </div>
    </>
  );
}
