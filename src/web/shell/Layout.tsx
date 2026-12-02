// Moldura da página: barra lateral (recolhível; menu no celular), topo e a área de conteúdo larga.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { setSettings } from '../../engine/index.ts';
import type { Route } from '../router.ts';
import { useTrilha } from '../store.tsx';
import { Sidebar } from './Sidebar.tsx';
import { Topbar } from './Topbar.tsx';

export function Layout({ route, children }: { route: Route; children: ReactNode }) {
  const { state, apply } = useTrilha();
  const collapsed = state.settings.sidebarCollapsed;
  const [menuOpen, setMenuOpen] = useState(false);
  const main = useRef<HTMLElement>(null);
  const setCollapsed = useCallback((v: boolean) => apply((s) => setSettings(s, { sidebarCollapsed: v })), [apply]);

  // trocar de tela fecha o menu do celular e volta ao topo, como na v1
  useEffect(() => {
    setMenuOpen(false);
    main.current?.scrollTo({ top: 0 });
  }, [route]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <div className={collapsed ? 'app collapsed' : 'app'}>
      <Sidebar route={route} open={menuOpen} onCollapse={() => setCollapsed(true)} />
      <main className="main" ref={main}>
        <Topbar collapsed={collapsed} menuOpen={menuOpen} onMenu={() => setMenuOpen((o) => !o)} onExpand={() => setCollapsed(false)} />
        <div className="content" aria-live="polite">{children}</div>
      </main>
    </div>
  );
}
