// Etiqueta da tecnologia, na cor dela (TECNOLOGIAS[].cor). Com `href`, vira link.
import type { CSSProperties } from 'react';
import { IDX } from '../../content/index.ts';
import type { TecSlug } from '../../content/schema.ts';

export function TecTag({ slug, href, active = false }: { slug: TecSlug; href?: string; active?: boolean }) {
  const tec = IDX.tec.get(slug);
  const style = { '--tec': tec?.cor ?? 'var(--muted)' } as CSSProperties;
  const cls = `tec-tag${active ? ' active' : ''}`;
  if (href) return <a className={cls} style={style} href={href} title={tec?.nome}>{slug}</a>;
  return <span className={cls} style={style} title={tec?.nome}>{slug}</span>;
}
