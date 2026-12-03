import type { Etapa, LegacyModule, Module, PlannedModule, TecSlug } from './schema.ts';

// Convenção do conteúdo: ´ vira crase e §{ vira ${ no texto final.
export const crase = (s: string): string => s.replace(/´/g, '`').replace(/§\{/g, '${');

// c`...` é String.raw com a convenção acima.
export const c = (s: TemplateStringsArray, ...v: unknown[]): string => crase(String.raw(s, ...v));

/** Aplica `crase` em todo texto de `x`, em qualquer profundidade (troca no lugar e devolve `x`). */
export function craseEmTudo<T>(x: T): T {
  if (Array.isArray(x)) {
    x.forEach((v, i) => { x[i] = typeof v === 'string' ? crase(v) : craseEmTudo(v); });
  } else if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>;
    for (const [k, v] of Object.entries(o)) o[k] = typeof v === 'string' ? crase(v) : craseEmTudo(v);
  }
  return x;
}

/**
 * Trecho dos testes de um desafio TS que confere no código do aluno um construto que o comportamento não prova (o
 * `never` no default, um tipo derivado, o `satisfies`): declara `$fonte()`, o código dele sem os comentários. Os
 * testes que usam o trecho importam `* as $fs from 'node:fs'`. O seu-codigo.ts é a cópia do código do aluno que o
 * runner grava na pasta da execução (lib/runner.js), ao lado do desafio.ts.
 *
 * A leitura anda caractere a caractere: o que está entre aspas ou crases fica inteiro (um `//` numa URL não corta a
 * linha), e uma barra invertida fora deles leva o caractere seguinte junto (o `\/\/` de uma regex). Um comentário de
 * linha sai até o fim da linha; um de bloco vira um espaço, como o JavaScript o lê.
 */
export const FONTE_DO_ALUNO = c`// O seu código, sem os comentários: um // dentro de aspas ou crases (uma URL, por exemplo) continua lá.
const $fonte = (): string => {
  const s = $fs.readFileSync(new URL('./seu-codigo.ts', import.meta.url), 'utf8');
  let codigo = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '/' && s[i + 1] === '/') {
      const fim = s.indexOf('\n', i);
      i = (fim === -1 ? s.length : fim) - 1;
    } else if (ch === '/' && s[i + 1] === '*') {
      const fim = s.indexOf('*/', i + 2);
      i = fim === -1 ? s.length : fim + 1;
      codigo += ' ';
    } else if (ch === "'" || ch === '"' || ch === '´') {
      // até a aspa que fecha, pulando as escapadas; aspas simples e duplas não passam do fim da linha
      let j = i + 1;
      while (j < s.length && s[j] !== ch && (ch === '´' || s[j] !== '\n')) j += s[j] === '\\' ? 2 : 1;
      codigo += s.slice(i, j + 1);
      i = j;
    } else if (ch === '\\') {
      codigo += s.slice(i, i + 2);
      i++;
    } else codigo += ch;
  }
  return codigo;
};`;

export const defineModule = <M extends Module>(m: M): M => m;
export const defineLegacyModule = (m: LegacyModule): LegacyModule => m;
export const definePlanned = (m: PlannedModule): PlannedModule => m;

// Monta os módulos "em breve" de uma tecnologia: converte ´ e §{ em summary, topics e project.brief.
export const planejados = (
  tecnologia: TecSlug,
  lista: Omit<PlannedModule, 'tecnologia' | 'planned'>[],
  opcionais: string[] = [],
): PlannedModule[] =>
  lista.map((m) => definePlanned({
    ...m,
    summary: crase(m.summary),
    topics: m.topics.map(crase),
    ...(m.project ? { project: { title: m.project.title, brief: crase(m.project.brief) } } : {}),
    tecnologia,
    planned: true,
    ...(opcionais.includes(m.id) ? { opcional: true } : {}),
  }));

export const defineEtapa = (e: Etapa): Etapa => e;
