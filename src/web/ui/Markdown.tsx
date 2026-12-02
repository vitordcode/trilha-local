// Texto do conteúdo em markdown mínimo (o HTML sai de markup.ts, que escapa tudo antes de marcar).
import { inline, md } from './markup.ts';

export function Markdown({ src, className = 'theory' }: { src: string | null | undefined; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: md(src) }} />;
}

/** Uma linha só: código, negrito e links, sem parágrafos. */
export function Inline({ src, className }: { src: string; className?: string }) {
  return <span className={className} dangerouslySetInnerHTML={{ __html: inline(src) }} />;
}
