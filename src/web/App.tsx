// Raiz da interface: estado, moldura e a tela de cada rota. A `key` remonta a tela ao trocar de etapa,
// tecnologia, módulo, projeto ou lição, para o estado local (rascunho, revisão aberta) não vazar entre elas.
// Um erro ao desenhar a moldura ou a tela mostra ErroNaTela (com o arquivo do progresso) em vez de uma tela branca.
import type { ReactNode } from 'react';
import { useRoute } from './router.ts';
import type { Route } from './router.ts';
import { Layout } from './shell/Layout.tsx';
import { TrilhaProvider, useTrilha } from './store.tsx';
import { ErroNaTela } from './ui/ErroNaTela.tsx';
import { Ajustes } from './views/Ajustes.tsx';
import { Conquistas } from './views/Conquistas.tsx';
import { Etapa } from './views/Etapa.tsx';
import { Licao } from './views/Licao.tsx';
import { Modulo } from './views/Modulo.tsx';
import { Painel } from './views/Painel.tsx';
import { Playground } from './views/Playground.tsx';
import { Projeto } from './views/Projeto.tsx';
import { Revisar } from './views/Revisar.tsx';
import { Tecnologia } from './views/Tecnologia.tsx';

function Tela({ route }: { route: Route }) {
  switch (route.kind) {
    case 'painel': return <Painel />;
    case 'revisar': return <Revisar />;
    case 'conquistas': return <Conquistas />;
    case 'ajustes': return <Ajustes />;
    case 'playground': return <Playground />;
    case 'etapa': return <Etapa key={route.num} num={route.num} />;
    case 'tec': return <Tecnologia key={route.slug} slug={route.slug} />;
    case 'modulo': return <Modulo key={route.id} id={route.id} />;
    case 'projeto': return <Projeto key={route.moduleId} moduleId={route.moduleId} />;
    case 'licao': return <Licao key={route.id} id={route.id} />;
  }
}

function Rotas() {
  const route = useRoute();
  return <Layout route={route}><Tela route={route} /></Layout>;
}

function Protegido({ children }: { children: ReactNode }) {
  const { dataFile } = useTrilha();
  return <ErroNaTela dataFile={dataFile}>{children}</ErroNaTela>;
}

export function App() {
  return <TrilhaProvider><Protegido><Rotas /></Protegido></TrilhaProvider>;
}
