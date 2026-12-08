import type { Conteudo, ExerciseType, WrittenModule } from '../content/schema.ts';

export interface Problema { id: string; msg: string }

/** Os módulos de Node da v1: ficam fora das cotas por módulo (m06 tem 14 exercícios e m07 tem 13). */
const MODULOS_V1 = new Set(['m00', 'm01', 'm02', 'm03', 'm04', 'm05', 'm06', 'm07']);
/** Exercícios práticos: pedem ≥3 dicas, e cada módulo novo precisa de pelo menos 2. */
const PRATICOS = new Set<ExerciseType>(['desafio', 'tela']);
/**
 * Onde o lang 'jsx' e 'tsx' vale: na lacuna, o verificador confere o trecho com o React; no quiz, o lang só colore o
 * código. O desafio, a saída e o exemplo rodariam o código como JS, e a tela não usa o lang.
 */
const COM_REACT = new Set<ExerciseType>(['lacuna', 'quiz']);

/** Os ids de um módulo: ele, as lições, os exercícios e o projeto. Módulo que não existe: null. */
export function idsDoModulo(c: Conteudo, id: string): Set<string> | null {
  const m = c.modulos.find((x) => x.id === id);
  if (!m) return null;
  const ids = new Set([m.id]);
  if (!m.planned) {
    if (m.project) ids.add(m.project.id);
    for (const l of m.lessons) {
      ids.add(l.id);
      for (const ex of l.exercises) ids.add(ex.id);
    }
  }
  return ids;
}

/**
 * Regras de estrutura do conteúdo inteiro. Com `only` (npm run verificar -- m03, ou -- m03 m04), ficam só os
 * problemas com ids desses módulos; as regras continuam olhando o conjunto todo (um id repetido em outro módulo aparece).
 */
export function verificarEstrutura(c: Conteudo, only?: string | string[]): Problema[] {
  const out: Problema[] = [];
  const fail = (id: string, msg: string) => out.push({ id, msg });
  const tecs = new Map(c.tecnologias.map((t) => [t.slug, t]));
  const escritos = c.modulos.filter((m): m is WrittenModule => !m.planned);

  const vistos = new Set<string>();
  const registra = (id: string) => { if (vistos.has(id)) fail(id, 'id repetido'); vistos.add(id); };
  for (const m of c.modulos) registra(m.id);

  for (const m of escritos) {
    const tec = tecs.get(m.tecnologia);
    if (m.project) registra(m.project.id);
    if (!MODULOS_V1.has(m.id)) {
      // as cotas valem para as lições obrigatórias: uma lição opcional não completa um módulo curto
      const exs = m.lessons.filter((l) => !l.opcional).flatMap((l) => l.exercises);
      if (exs.length < 15) fail(m.id, `módulo com menos de 15 exercícios (${exs.length})`);
      if (exs.filter((ex) => PRATICOS.has(ex.type)).length < 2) fail(m.id, 'módulo com menos de 2 exercícios práticos (desafio ou tela)');
    }
    for (const l of m.lessons) {
      registra(l.id);
      if (!l.refs || !l.refs.length) fail(l.id, 'lição sem referências');
      for (const ex of l.exercises) {
        registra(ex.id);
        if (![1, 2, 3].includes(ex.nivel)) fail(ex.id, 'sem nível (1, 2 ou 3)');
        if (!ex.refs || !ex.refs.length) fail(ex.id, 'sem referência de documentação');
        const guiado = ex.type === 'desafio' || ex.type === 'lacuna' || ex.type === 'tela';
        if (guiado && !ex.contexto && !(ex.type === 'desafio' && ex.prompt.includes('`node '))) fail(ex.id, 'sem "o que se espera"');
        if (guiado && !(ex.dicas && ex.dicas.length)) fail(ex.id, 'sem dicas');
        if (PRATICOS.has(ex.type) && ex.dicas && ex.dicas.length < 3) fail(ex.id, `${ex.type} com menos de 3 dicas`);
        if ((ex.lang === 'jsx' || ex.lang === 'tsx') && !COM_REACT.has(ex.type)) {
          const porque = ex.type === 'tela' ? 'numa tela, cada arquivo vale pela extensão (.jsx, .tsx)' : `num exercício ${ex.type}, o código rodaria como JS`;
          fail(ex.id, `lang '${ex.lang}' só vale numa lacuna ou num quiz: ${porque}`);
        }
        for (const r of ex.refs || []) {
          let host: string | null = null;
          try { const u = new URL(r.u); if (u.protocol === 'https:') host = u.hostname; } catch { /* url inválida */ }
          if (host === null || !tec?.fontes.includes(host)) fail(ex.id, `referência fora das fontes de ${tec?.nome ?? m.tecnologia}: ${r.u}`);
        }
      }
    }
  }

  const ids = new Set(c.modulos.map((m) => m.id));
  const contagem = new Map<string, number>();
  for (const e of c.etapas) {
    for (const id of e.modulos) {
      contagem.set(id, (contagem.get(id) ?? 0) + 1);
      if (!ids.has(id)) fail(`etapa ${e.num}`, `etapa cita o módulo inexistente ${id}`);
    }
  }
  for (const m of c.modulos) {
    const n = contagem.get(m.id) ?? 0;
    if (n === 0) fail(m.id, 'módulo fora de todas as etapas');
    if (n > 1) fail(m.id, `módulo em mais de uma etapa (${n})`);
  }
  if (only === undefined) return out;
  const dosModulos = new Set([only].flat().flatMap((id) => [...(idsDoModulo(c, id) ?? [])]));
  return out.filter((p) => dosModulos.has(p.id));
}
