// Bloco de leitura com o realce de sintaxe da v1 (as cores tk-* de base.css).
// `numeros`: uma coluna com o número de cada linha, só nos testes do desafio, que os erros citam como testes.mjs:N ou
// testes.ts:N (a linha N do texto). A coluna fica de fora da seleção e da cópia, e o código rola sozinho para o lado.
import { highlight, linhasDoBloco } from './markup.ts';

export function CodeBlock({ code, lang = 'js', numeros = false }: { code: string; lang?: string; numeros?: boolean }) {
  const html = { __html: highlight(code, lang) };
  if (!numeros) return <pre className="code" dangerouslySetInnerHTML={html} />;
  return (
    <div className="code-numerado">
      <span className="code-numeros" aria-hidden="true">{Array.from({ length: linhasDoBloco(code) }, (_, i) => i + 1).join('\n')}</span>
      <pre dangerouslySetInnerHTML={html} />
    </div>
  );
}
