// Módulos "em breve" de testes de front. Para liberar um deles, peça ao Claude para escrever um
// módulo TS nesta pasta com defineModule, no mesmo formato dos módulos já convertidos (m00 a m07).
import { c, definePlanned } from '../../helpers.ts';
import type { PlannedModule } from '../../schema.ts';
const planned: Omit<PlannedModule, 'tecnologia' | 'planned'>[] = [
  {
    id: 'testes-01', num: 1, title: 'Vitest e Testing Library',
    summary: 'Testar componentes e hooks do jeito que o usuário usa a tela.',
    topics: [
      '´describe´, ´it´ e ´expect´ no Vitest para funções puras',
      '´render´ e ´screen´ do Testing Library para montar um componente',
      'Buscar por papel e texto (´getByRole´, ´getByLabelText´) em vez de classe',
      '´userEvent´ para digitar no formulário e clicar em botões',
      'Testar ´useDebounce´ e outros hooks com ´renderHook´ e timers falsos',
      'Simular a API com MSW e esperar a tela atualizar com ´findBy*´',
    ],
    project: { title: 'Testes do app de tarefas', brief: c`Cubra o app de tarefas com testes: adicionar e concluir uma tarefa pelo formulário, filtrar a lista, e o ´useDebounce´ e o ´useFetch´ com a API simulada por MSW.` },
  },
  {
    id: 'testes-02', num: 2, title: 'Playwright',
    summary: 'Testar o app inteiro no navegador, do clique até o banco de dados.',
    topics: [
      'Instalar o Playwright e escrever o primeiro teste de ponta a ponta',
      'Localizadores por papel e texto, e esperas automáticas',
      'Fluxo completo: login, criar tarefa, concluir e ver na lista',
      'Preparar e limpar dados de teste a cada execução',
      'Reaproveitar login entre testes com estado de autenticação salvo',
      'Ler relatório, trace e capturas de tela quando um teste falha',
    ],
    project: { title: 'Fluxos principais em ponta a ponta', brief: c`Escreva testes de ponta a ponta do app Next: cadastro, login, criar, editar e concluir uma tarefa, e a página protegida redirecionando quem não está logado.` },
  },
  {
    id: 'testes-03', num: 3, title: 'Estratégia de testes e CI',
    summary: 'Decidir o que testar em cada camada e rodar tudo automaticamente a cada push.',
    topics: [
      'A pirâmide: o que vai em teste de unidade, de componente e de ponta a ponta',
      'Cobertura como pista, não como meta',
      'Testes estáveis: evitar esperas fixas e dados compartilhados',
      'Pipeline no GitHub Actions: instalar, checar tipos, testar e fazer build',
      'Rodar Playwright no CI com navegadores em cache e artefatos de falha',
      'Bloquear o merge quando os testes falham',
    ],
    project: { title: 'Pipeline de testes do app', brief: c`Monte o pipeline do app de tarefas: a cada pull request, checa tipos, roda os testes de unidade e de componente, depois os de ponta a ponta, e guarda o relatório quando algo falha.` },
  },
];
export const PLANEJADOS_TESTES: PlannedModule[] = planned.map((m) =>
  definePlanned({ ...m, summary: c`${m.summary}`, topics: m.topics.map((t) => c`${t}`), tecnologia: 'testes', planned: true }));
