// Persistência do progresso: a abertura (disco × cópias do navegador), as alterações e a gravação no disco.
// Não conhece React nem o DOM: servidor, localStorage, relógio e timers entram por `deps` (testável no Node).
import type { Capability } from '../formats/types.ts';
import { escolherEstadoInicial, migrate } from '../engine/index.ts';
import type { EngineEvent, Progress, Result } from '../engine/index.ts';

export type Sync = 'loading' | 'disk' | 'error';
export type Alteracao = (s: Progress) => Progress | Result;

export const LS_V2 = 'trilha-web:v2';
export const LS_V1 = 'trilha-node:v1';
export const DEBOUNCE_MS = 1200;

export interface PersistenciaDeps {
  health(): Promise<{ node: string; dataFile: string; capacidades?: Capability[] }>;
  getProgress(): Promise<{ state: unknown }>;
  putProgress(s: Progress, opts?: { keepalive?: boolean }): Promise<unknown>;
  /** Valor já convertido de uma chave do localStorage; ausente ou JSON quebrado → null. */
  lerLocal(key: string): unknown | null;
  /** Grava em LS_V2. */
  salvarLocal(s: Progress): void;
  agora(): number;
  /** Como setTimeout; devolve a função que cancela. */
  agendar(fn: () => void, ms: number): () => void;
  aviso(msg: string, err: unknown): void;
}

export interface Ouvintes {
  estado(s: Progress): void;
  sync(s: Sync): void;
  servidor(h: { node: string; dataFile: string; capacidades?: Capability[] }): void;
  eventos(events: EngineEvent[], s: Progress): void;
}

const SEM_OUVINTES: Ouvintes = { estado() {}, sync() {}, servidor() {}, eventos() {} };
const ehResult = (x: Progress | Result): x is Result => 'events' in x;
const legivel = (raw: unknown): boolean => {
  try { migrate(raw); return true; } catch { return false; }
};

export interface Persistencia {
  /** O estado que a tela mostra. */
  readonly estado: Progress;
  ouvir(o: Ouvintes): void;
  /**
   * Antes de a abertura terminar, a alteração entra numa fila: a tela vê uma prévia, mas nada é
   * carimbado nem gravado, e ela é refeita sobre o estado escolhido. Por isso `fn` deve ser pura.
   */
  apply(fn: Alteracao): void;
  /** health → progresso do disco → escolhe entre o disco e as cópias do navegador. */
  abrir(vivo?: () => boolean): Promise<void>;
  /** pagehide: o que o disco ainda não confirmou sai na hora, com keepalive. */
  despedida(): void;
}

export function criarPersistencia(deps: PersistenciaDeps): Persistencia {
  let on = SEM_OUVINTES;
  // Enquanto o servidor não responde, a tela mostra a cópia mais nova do navegador.
  let atual: Progress = escolherEstadoInicial({ disco: null, discoFalhou: true, lsV1: deps.lerLocal(LS_V1), lsV2: deps.lerLocal(LS_V2) }).state;
  let aberto = false;
  let fila: Alteracao[] = [];
  let previa: Progress | null = null;

  // Gravação no disco, como o pushRemote da v1: um PUT por vez; uma mudança durante um PUT gera
  // mais um depois dele. `liberado` só vira true se a leitura do disco na abertura deu certo.
  let liberado = false;
  let versao = 0;  // sobe a cada mudança
  let noDisco = 0; // última versão que o servidor confirmou
  let gravando = false;
  let deNovo = false;
  let cancelarTimer: (() => void) | null = null;

  async function gravar(): Promise<void> {
    cancelarTimer?.();
    cancelarTimer = null;
    if (!liberado) return;
    if (gravando) { deNovo = true; return; }
    gravando = true;
    const v = versao;
    try {
      await deps.putProgress(atual);
      noDisco = Math.max(noDisco, v);
      on.sync('disk');
    } catch (err) {
      deps.aviso('Falha ao gravar o progresso no disco', err);
      on.sync('error');
    } finally {
      gravando = false;
      if (deNovo) { deNovo = false; void gravar(); }
    }
  }

  function aplicar(fn: Alteracao): void {
    const out = fn(atual);
    const { state, events } = ehResult(out) ? out : { state: out, events: [] };
    atual = { ...state, updatedAt: deps.agora() };
    versao++;
    deps.salvarLocal(atual);
    if (liberado) {
      cancelarTimer?.();
      cancelarTimer = deps.agendar(() => { cancelarTimer = null; void gravar(); }, DEBOUNCE_MS);
    }
    on.estado(atual);
    on.eventos(events, atual);
  }

  return {
    get estado() { return previa ?? atual; },

    ouvir(o) { on = o; },

    apply(fn) {
      if (aberto) { aplicar(fn); return; }
      // a prévia primeiro: uma alteração que lança erro não entra na fila (seria refeita, e lançaria, na abertura)
      const out = fn(previa ?? atual);
      fila.push(fn);
      previa = ehResult(out) ? out.state : out;
      on.estado(previa);
    },

    async abrir(vivo = () => true) {
      if (aberto) return;
      let disco: unknown = null;
      let discoFalhou = false;
      try {
        const h = await deps.health();
        if (!vivo()) return;
        on.servidor(h);
        disco = (await deps.getProgress()).state;
      } catch (err) {
        deps.aviso('Servidor local indisponível', err);
        discoFalhou = true;
      }
      if (!vivo() || aberto) return;
      const escolha = escolherEstadoInicial({ disco, discoFalhou, lsV1: deps.lerLocal(LS_V1), lsV2: deps.lerLocal(LS_V2) });
      // disco fora do ar ou ilegível: nada vai para ele nesta sessão (recarregar a página retoma)
      const podeGravar = !discoFalhou && (disco == null || legivel(disco));
      aberto = true;
      atual = escolha.state;
      versao++;
      previa = null;
      deps.salvarLocal(atual);
      if (!podeGravar) on.sync('error');
      else {
        liberado = true;
        if (escolha.gravarNoDisco) void gravar();
        else { noDisco = versao; on.sync('disk'); }
      }
      on.estado(atual);
      // o que foi feito durante a espera é refeito sobre o estado escolhido, pelo caminho normal
      const pendentes = fila;
      fila = [];
      for (const fn of pendentes) aplicar(fn);
    },

    despedida() {
      if (!liberado || noDisco >= versao) return;
      cancelarTimer?.();
      cancelarTimer = null;
      deps.putProgress(atual, { keepalive: true }).catch(() => {});
    },
  };
}
