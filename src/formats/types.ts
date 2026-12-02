export type Capability = 'node' | 'tela' | 'tsc' | 'oficina';

export interface ExBase {
  id: string;
  prompt?: string;
  explain?: string;
  lang?: 'cjs';
  runtime?: 'node';
}

export interface FormatDef<T extends string> {
  type: T;
  label: string;
  plural: string;
  xp: { base: number; firstTry: number };
  requires?: Capability[];
}

// Regra herdada da v1 (public/app.js): CommonJS explícito, ou `require(` sem `import`.
export function execLang(code: string, lang?: string): 'cjs' | 'mjs' {
  return lang === 'cjs' || (/\brequire\(/.test(code) && !/\bimport\s/.test(code)) ? 'cjs' : 'mjs';
}
