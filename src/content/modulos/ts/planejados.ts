// Módulos "em breve" de TypeScript. Para liberar um deles, peça ao Claude para escrever um
// módulo TS nesta pasta com defineModule, no mesmo formato dos módulos já convertidos (m00 a m07).
import { c, definePlanned } from '../../helpers.ts';
import type { PlannedModule } from '../../schema.ts';
const planned: Omit<PlannedModule, 'tecnologia' | 'planned'>[] = [
  {
    id: 'ts-01', num: 1, title: 'Tipos, interfaces e narrowing',
    summary: 'Descrever o formato dos seus dados e deixar o editor apontar o erro antes de rodar.',
    topics: [
      'Tipos básicos, arrays e ´interface´ versus ´type´ para uma ´Tarefa´',
      'Unions (´"aberta" | "feita"´) e propriedades opcionais',
      'Narrowing com ´typeof´, ´in´ e checagem de ´null´',
      'Unions discriminadas para resultados de sucesso e de erro',
      'Inferência: quando anotar e quando deixar o TS deduzir',
      '´as const´ e ´satisfies´ em objetos de configuração',
    ],
    project: { title: 'Tipos do app de tarefas', brief: c`Escreva os tipos do app (´Tarefa´, ´Status´, ´Resultado<T>´ como union discriminada) e converta o código do resumo de tarefas para TS sem ´any´.` },
  },
  {
    id: 'ts-02', num: 2, title: 'Funções, generics e tipos utilitários',
    summary: 'Tipar funções reutilizáveis e transformar tipos que você já tem em vez de reescrevê-los.',
    topics: [
      'Tipar parâmetros, retornos e callbacks, inclusive funções assíncronas',
      'Generics de uso diário: ´function pegarPrimeiro<T>(lista: T[])´',
      '´Partial´, ´Pick´, ´Omit´ e ´Required´ para formulários e atualizações',
      '´Record´ e ´keyof´ para dicionários e acesso seguro por chave',
      '´ReturnType´ e ´Awaited´ para reaproveitar o tipo de uma função',
      'Sobrecargas e quando uma union resolve melhor',
    ],
    project: { title: 'Utilitários tipados de tarefas', brief: c`Escreva funções genéricas (´agruparPor´, ´atualizar´, ´buscarPorId´) e tipos derivados (´NovaTarefa´, ´AtualizacaoDeTarefa´) a partir de ´Tarefa´, sem copiar campos à mão.` },
  },
  {
    id: 'ts-03', num: 3, title: 'Tipando props e eventos',
    summary: 'Os tipos que você mais usa em React: props, estado, eventos e filhos.',
    topics: [
      'Props de componente com ´interface´ e props opcionais com valor padrão',
      '´children´ com ´ReactNode´ e props de função (´onSalvar: (t: Tarefa) => void´)',
      '´useState<Tarefa[]>([])´ e quando o TS infere sozinho',
      'Eventos: ´ChangeEvent´, ´FormEvent´ e ´MouseEvent´ em formulários',
      'Estender props de elementos nativos com ´ComponentProps´',
      'Unions em props para variantes de um botão ou alerta',
    ],
    project: { title: 'Componentes de tarefas tipados', brief: c`Tipe os componentes do app de tarefas em React (´ItemDeTarefa´, ´FormularioDeTarefa´, ´Filtro´) com props e eventos precisos, de modo que passar uma prop errada seja erro no editor.` },
  },
  {
    id: 'ts-04', num: 4, title: 'Generics em hooks',
    summary: 'Tipar custom hooks que servem para qualquer tipo de dado.',
    topics: [
      '´useLocalStorage<T>´ que devolve o valor com o tipo certo',
      '´useFetch<T>´ com estado de carregando, erro e dados tipados',
      'Tipar o retorno do hook como tupla ou como objeto',
      'Constraints com ´extends´ (´T extends { id: string }´)',
      '´useReducer´ com ações em union discriminada',
      'Valores padrão de generics e quando evitar generics demais',
    ],
    project: { title: 'Hooks genéricos do app', brief: c`Tipe o ´useFetch<T>´ e o ´useLocalStorage<T>´ do app de tarefas e o reducer da lista, com ações em union discriminada que o editor completa.` },
  },
  {
    id: 'ts-05', num: 5, title: 'TypeScript e Zod no back-end',
    summary: 'Validar o que chega na API e ter o tipo certo logo depois da validação.',
    topics: [
      'Tipar ´Request´ e ´Response´ no Express e em handlers',
      'Schemas Zod para o corpo e os parâmetros de uma rota',
      '´z.infer´ para tirar o tipo do próprio schema',
      '´safeParse´ e a resposta ´400´ com os erros por campo',
      'Variáveis de ambiente validadas na inicialização',
      'Compartilhar tipos entre front e back-end',
    ],
    project: { title: 'API de tarefas validada', brief: c`Converta a API de tarefas para TS: toda rota valida entrada com Zod, devolve erros por campo e usa os tipos inferidos dos schemas no resto do código.` },
  },
];
export const PLANEJADOS_TS: PlannedModule[] = planned.map((m) =>
  definePlanned({ ...m, summary: c`${m.summary}`, topics: m.topics.map((t) => c`${t}`), tecnologia: 'ts', planned: true }));
