export const threshold = (n: number): number => 50 * (n - 1) * n;

export const LEVEL_TITLES: readonly string[] = [
  'Recém-chegado ao console', 'Leitor de documentação', 'Domador de arrays', 'Mestre das Promises', 'Caçador de bugs',
  'Artesão de layouts', 'Tipador de primeira viagem', 'Domador do TypeScript', 'Criador de componentes', 'Mestre dos hooks',
  'Arquiteto de rotas', 'Estilista do Tailwind', 'Guardião dos testes', 'Encanador de streams', 'Artesão de HTTP',
  'Arquiteto de APIs', 'Validador de contratos', 'Guardião do banco', 'Full-stack em formação', 'Piloto do App Router',
  'Mestre das Server Actions', 'Engenheiro de performance', 'Defensor da acessibilidade', 'Guardião da produção', 'Full-stack pleno',
  'Referência do time', 'Sênior da web', 'Arquiteto de produto', 'Mentor', 'Core contributor',
];

export function levelInfo(xp: number): { n: number; title: string; cur: number; next: number | null; pct: number } {
  let n = 1;
  while (n < LEVEL_TITLES.length && xp >= threshold(n + 1)) n++;
  const cur = threshold(n);
  const next = n < LEVEL_TITLES.length ? threshold(n + 1) : null;
  return { n, title: LEVEL_TITLES[n - 1], cur, next, pct: next ? (xp - cur) / (next - cur) : 1 };
}
