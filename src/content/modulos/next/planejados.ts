// Módulos "em breve" de Next.js. Para liberar um deles, peça ao Claude para escrever um
// módulo TS nesta pasta com defineModule, no mesmo formato dos módulos já convertidos (m00 a m07).
import { c, definePlanned } from '../../helpers.ts';
import type { PlannedModule } from '../../schema.ts';
const planned: Omit<PlannedModule, 'tecnologia' | 'planned'>[] = [
  {
    id: 'next-01', num: 1, title: 'Rotas e layouts do App Router',
    summary: 'Criar páginas pelas pastas e compartilhar layout, carregamento e erro entre elas.',
    topics: [
      'Páginas por pasta com ´page.tsx´ e navegação com ´Link´',
      'Rotas dinâmicas (´app/tarefas/[id]/page.tsx´) e leitura dos ´params´',
      '´layout.tsx´ aninhado para cabeçalho e menu comuns',
      '´loading.tsx´, ´error.tsx´ e ´not-found.tsx´ por rota',
      'Grupos de rotas para separar a área pública da logada',
      '´metadata´ com título e descrição por página',
    ],
    project: { title: 'Esqueleto do app de tarefas em Next', brief: c`Crie o app de tarefas em Next.js: lista, detalhe por ´[id]´, layout com menu, páginas de carregando e de erro, e uma área logada separada da pública.` },
  },
  {
    id: 'next-02', num: 2, title: 'Server e Client Components',
    summary: 'Decidir o que roda no servidor e o que precisa de interatividade no navegador.',
    topics: [
      'Componentes de servidor por padrão e ´async´ direto no componente',
      'Quando e como usar ´"use client"´ (estado, eventos e hooks)',
      'Manter o Client Component pequeno e as folhas da árvore no cliente',
      'Passar dados do servidor para o cliente por props',
      'Mover o ´useFetch´ do React para uma busca no servidor',
      'Erros comuns: importar código de servidor no cliente',
    ],
    project: { title: 'Lista de tarefas no servidor', brief: c`Renderize a lista de tarefas no servidor e deixe só o botão de concluir e o filtro como Client Components, comparando o que mudou em relação à versão em React puro.` },
  },
  {
    id: 'next-03', num: 3, title: 'Dados, cache e Server Actions',
    summary: 'Buscar dados no servidor, gravar por formulários e atualizar a tela sem escrever uma API.',
    topics: [
      '´fetch´ no servidor e as opções de cache e revalidação',
      'Server Actions para criar e concluir tarefas direto do formulário',
      '´revalidatePath´ e ´revalidateTag´ para atualizar a lista depois de gravar',
      '´useFormStatus´ e ´useActionState´ para pendente e erros do formulário',
      'Validar a entrada da action com Zod',
      'Atualização otimista com ´useOptimistic´',
    ],
    project: { title: 'Tarefas com Server Actions', brief: c`Crie, edite e conclua tarefas por Server Actions com validação em Zod, estado de envio no botão e a lista atualizada logo depois de gravar.` },
  },
  {
    id: 'next-04', num: 4, title: 'Route Handlers e middleware',
    summary: 'Expor uma API dentro do Next e interceptar requisições antes de chegar na página.',
    topics: [
      '´route.ts´ com ´GET´ e ´POST´ para uma API de tarefas',
      'Ler corpo, parâmetros e cabeçalhos com ´NextRequest´ e responder com ´NextResponse´',
      'Rotas dinâmicas de API (´/api/tarefas/[id]´)',
      'Middleware para proteger rotas e redirecionar quem não está logado',
      'Cookies de sessão com ´cookies()´',
      'Quando usar Route Handler e quando basta uma Server Action',
    ],
    project: { title: 'API e proteção de rotas', brief: c`Exponha a API de tarefas por Route Handlers para clientes externos e proteja a área logada com middleware que lê o cookie de sessão.` },
  },
  {
    id: 'next-05', num: 5, title: 'SEO, imagens e deploy',
    summary: 'Deixar o app encontrável, leve e publicado.',
    topics: [
      '´generateMetadata´, Open Graph e ´sitemap.ts´ para as páginas públicas',
      '´next/image´ para imagens otimizadas e ´next/font´ para fontes',
      'Variáveis de ambiente no Next: ´NEXT_PUBLIC_´ versus segredos do servidor',
      'Build de produção (´next build´) e como ler o relatório',
      'Deploy na Vercel e previews por branch',
      'Conferir Core Web Vitals depois de publicar',
    ],
    project: { title: 'App de tarefas publicado', brief: c`Publique o app de tarefas com variáveis de ambiente configuradas, metadados e imagem de compartilhamento nas páginas públicas e um deploy de preview por branch.` },
  },
];
export const PLANEJADOS_NEXT: PlannedModule[] = planned.map((m) =>
  definePlanned({ ...m, summary: c`${m.summary}`, topics: m.topics.map((t) => c`${t}`), tecnologia: 'next', planned: true }));
