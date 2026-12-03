/** O que o fetch simulado recebeu. `url` vem resolvida (`/tarefas` → `http://api.local/tarefas`); os nomes dos cabeçalhos, em minúsculas. */
export interface Pedido {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: string | null;
}

/** Resposta de uma rota. `status` padrão 200; `json` vira o corpo com `content-type: application/json`. */
export interface Resposta {
  status?: number;
  json?: unknown;
  texto?: string;
  headers?: Record<string, string>;
  /** Espera em ms antes de responder (tem preferência sobre o `atraso` das opções). */
  atraso?: number;
  /** Recusa com `TypeError('fetch failed')`, como o fetch do Node sem rede. */
  falhaDeRede?: boolean;
}

export type Rota = Resposta | ((req: Pedido) => Resposta | Promise<Resposta>);

export type FetchFalso = ((input: string | URL | Request, init?: RequestInit) => Promise<Response>) & { chamadas: Pedido[] };

/**
 * Um fetch que responde pelas `rotas`, sem rede. A chave é `'MÉTODO /caminho'` ou só `'/caminho'` (qualquer método);
 * o caminho é comparado primeiro com `pathname + search` e depois só com `pathname`, os dois lados em percent-encoding
 * (a rota '/busca?q=a b' casa com fetch('/busca?q=a b') e com fetch('/busca?q=a%20b')). Sem rota: 404 com
 * `{ erro: 'rota não encontrada: <MÉTODO> <caminho>' }`. O `init.signal` cancela como no fetch real.
 */
export function simularFetch(rotas: Record<string, Rota>, opcoes?: { atraso?: number }): FetchFalso;
