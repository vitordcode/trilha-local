// Raiz da interface: estado, moldura e a tela de cada rota.
// As telas ainda não construídas mostram só um título provisório.
import { IDX } from '../content/index.ts';
import { useRoute } from './router.ts';
import type { Route } from './router.ts';
import { Layout } from './shell/Layout.tsx';
import { TrilhaProvider } from './store.tsx';
import { Licao } from './views/Licao.tsx';
import { Revisar } from './views/Revisar.tsx';

function titulo(route: Route): string {
  switch (route.kind) {
    case 'painel': return 'Painel';
    case 'revisar': return 'Revisar';
    case 'conquistas': return 'Conquistas';
    case 'ajustes': return 'Ajustes';
    case 'playground': return 'Playground';
    case 'etapa': return `Etapa ${route.num}`;
    case 'tec': return IDX.tec.get(route.slug)?.nome ?? route.slug;
    case 'modulo': return `Módulo ${route.id}`;
    case 'projeto': return `Projeto ${route.moduleId}`;
    case 'licao': return `Lição ${route.id}`;
  }
}

function Tela({ route }: { route: Route }) {
  if (route.kind === 'licao') return <Licao key={route.id} id={route.id} />;
  if (route.kind === 'revisar') return <Revisar />;
  return <div className="head"><h1>{titulo(route)}</h1></div>;
}

function Rotas() {
  const route = useRoute();
  return <Layout route={route}><Tela route={route} /></Layout>;
}

export function App() {
  return <TrilhaProvider><Rotas /></TrilhaProvider>;
}
