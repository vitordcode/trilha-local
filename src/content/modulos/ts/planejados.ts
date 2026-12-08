// Módulos "em breve" de TypeScript. Para liberar um deles, peça ao Claude para escrever um
// módulo TS nesta pasta com defineModule, no mesmo formato do ts-01.ts.
import { planejados } from '../../helpers.ts';
import type { PlannedModule } from '../../schema.ts';
const planned: Omit<PlannedModule, 'tecnologia' | 'planned'>[] = [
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
    project: { title: 'Hooks genéricos do app', brief: 'Tipe o ´useFetch<T>´ e o ´useLocalStorage<T>´ do app de tarefas e o reducer da lista, com ações em union discriminada que o editor completa.' },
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
    project: { title: 'API de tarefas validada', brief: 'Converta a API de tarefas para TS: toda rota valida entrada com Zod, devolve erros por campo e usa os tipos inferidos dos schemas no resto do código.' },
  },
];
export const PLANEJADOS_TS: PlannedModule[] = planejados('ts', planned);
