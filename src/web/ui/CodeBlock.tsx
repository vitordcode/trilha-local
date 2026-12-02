// Bloco de leitura com o realce de sintaxe da v1 (as cores tk-* de base.css).
import { highlight } from './markup.ts';

export function CodeBlock({ code, lang = 'js' }: { code: string; lang?: string }) {
  return <pre className="code" dangerouslySetInnerHTML={{ __html: highlight(code, lang) }} />;
}
