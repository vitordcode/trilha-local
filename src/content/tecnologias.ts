import type { Tecnologia } from './schema.ts';

export const TECNOLOGIAS: Tecnologia[] = [
  { slug: 'node', nome: 'Node.js', cor: '#2C7A3D', fontes: ['nodejs.org', 'developer.mozilla.org', 'expressjs.com', 'zod.dev', 'www.typescriptlang.org'] },
  { slug: 'js', nome: 'JavaScript', cor: '#A86E12', fontes: ['developer.mozilla.org'] },
  { slug: 'ts', nome: 'TypeScript', cor: '#3A5BA0', fontes: ['www.typescriptlang.org', 'zod.dev', 'react.dev'] },
  { slug: 'css', nome: 'HTML e CSS', cor: '#7A3E8C', fontes: ['developer.mozilla.org', 'web.dev'] },
  { slug: 'react', nome: 'React', cor: '#1F7A8C', fontes: ['react.dev', 'reactrouter.com'] },
  { slug: 'tailwind', nome: 'Tailwind', cor: '#0E7490', fontes: ['tailwindcss.com'] },
  { slug: 'testes', nome: 'Testes de front', cor: '#B3372E', fontes: ['vitest.dev', 'testing-library.com', 'playwright.dev', 'mswjs.io'] },
  { slug: 'next', nome: 'Next.js', cor: '#1B211D', fontes: ['nextjs.org', 'react.dev'] },
];
