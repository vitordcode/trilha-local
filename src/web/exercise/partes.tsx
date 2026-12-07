// Pedaços repetidos entre os formatos e a lição: "Onde consultar", "Executar no Node" (e a saída dele,
// que o playground também usa), console.log, a largura e o console da prévia de uma página e o aviso de resposta revelada.
import { useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { Ref } from '../../content/schema.ts';
import type { ExemploNode } from '../../formats/exemplo/schema.ts';
import type { SaidaEx } from '../../formats/saida/schema.ts';
import { execLang } from '../../formats/types.ts';
import { enquadrar, LARGURAS, type Enquadro, type Largura } from '../../tela/larguras.ts';
import { exec } from '../api.ts';
import type { ChallengeResult, ScriptResult } from '../api.ts';
import { erroDoResultado, textoDoFatal } from './resultado.ts';
import { useTrilha } from '../store.tsx';

/** Referências: título, link e, se houver, o termo para procurar com Ctrl+F na página. */
export function Refs({ refs, label = 'Onde consultar' }: { refs: Ref[] | undefined; label?: string }) {
  if (!refs?.length) return null;
  return (
    <div className="refs">
      <span className="label">{label}</span>
      <ul>
        {refs.map((r, i) => (
          <li key={i}>
            <a href={r.u} target="_blank" rel="noopener">{r.t}</a>
            {r.busca && <> <span className="muted">→ procure por</span> <code className="inline-code">{r.busca}</code></>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Logs({ logs }: { logs: string[] | undefined }) {
  if (!logs?.length) return null;
  return <div><span className="label">console.log</span><div className="logs">{logs.slice(0, 60).join('\n')}</div></div>;
}

/**
 * Resultado de um executor de testes: falha fatal, erros, x/y testes passando, lista e console.log. O erro de um teste
 * fica ao lado do nome; só o de "Tipos (tsc)" vai embaixo dele, um erro do tsc por linha (erroDoResultado). No fatal, o
 * stderr aparece em "Erros" (num desafio TS, ele começa pela seção "Tipos (tsc):"), e o "Seu código não rodou:" só vem
 * quando a falha é do código (textoDoFatal).
 */
export function Resultados({ res }: { res: ChallengeResult }) {
  const resultados = res.results ?? [];
  const certos = resultados.filter((t) => t.pass).length;
  const todos = certos > 0 && certos === resultados.length;
  return (
    <>
      {res.fatal && <p className="status bad">{textoDoFatal(res)}</p>}
      {res.stderr && res.stderr !== res.fatal && <div><span className="label">Erros</span><div className="logs">{res.stderr.slice(0, 4000)}</div></div>}
      {!res.fatal && (
        <>
          <p className={`status ${todos ? 'ok' : 'bad'}`}>{certos}/{resultados.length} testes passando.</p>
          <div className="results">
            {resultados.map((t, i) => {
              const erro = erroDoResultado(t);
              return (
                <div key={i} className={t.pass ? 'pass' : 'fail'}>
                  {t.pass ? '✓' : '✗'} {t.name}{'aoLado' in erro ? erro.aoLado : <div className="erros">{erro.embaixo.map((linha, k) => <div key={k}>{linha}</div>)}</div>}
                </div>
              );
            })}
          </div>
        </>
      )}
      <Logs logs={res.logs} />
    </>
  );
}

export const Revelada = () => <p className="status bad">Resposta revelada. Esse exercício vai para a Revisar.</p>;

export interface LinhaConsole { nivel: 'log' | 'erro'; texto: string }

/** Os botões Ajustar, 390, 768 e 1024 da prévia de uma página (tela e exemplo com prévia). */
export function BotoesLargura({ valor, onEscolher }: { valor: Largura; onEscolher: (l: Largura) => void }) {
  return (
    <div className="tela-larguras" role="group" aria-label="Largura da prévia">
      {LARGURAS.map((l) => (
        <button key={l} type="button" className="tela-largura" aria-pressed={valor === l} onClick={() => onEscolher(l)}>
          {l === 'ajustar' ? 'Ajustar' : l}
        </button>
      ))}
    </div>
  );
}

/**
 * A caixa da prévia (o ref vai no `.tela-palco`) e como uma página de largura `alvo` cabe nela (enquadrar, em
 * tela/larguras.ts): a largura da caixa é acompanhada por um ResizeObserver.
 */
export function usePalcoLargura(alvo: 'ajustar' | number): Enquadro & { caixa: RefObject<HTMLDivElement | null> } {
  const caixa = useRef<HTMLDivElement>(null);
  const [larguraCaixa, setLarguraCaixa] = useState(0);
  useLayoutEffect(() => {
    const el = caixa.current!;
    setLarguraCaixa(el.clientWidth);
    const ro = new ResizeObserver(([e]) => setLarguraCaixa(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { caixa, ...enquadrar(alvo, larguraCaixa) };
}

/** O console da prévia de uma página (tela e exemplo com prévia): as linhas que o harness repassa. */
export function ConsolePrevia({ linhas }: { linhas: LinhaConsole[] }) {
  return (
    <div className="tela-console">
      <span className="label">Console</span>
      {linhas.length ? (
        <div className="logs">{linhas.map((l, i) => <div key={i} className={l.nivel === 'erro' ? 'erro' : undefined}>{l.texto}</div>)}</div>
      ) : (
        <span className="muted small">Nada no console.</span>
      )}
    </div>
  );
}

/**
 * Roda o código do exemplo (ou do prever saída) no Node da máquina, com os argumentos, o ambiente e os arquivos dele.
 * O TS vai com `lang: 'ts'` e roda no Node apagando os tipos (os tipos dele o verificador já conferiu).
 */
export function ExecBox({ ex, label, nota }: { ex: ExemploNode | SaidaEx; label: string; nota?: string }) {
  const { node } = useTrilha();
  const [rodando, setRodando] = useState(false);
  const [saida, setSaida] = useState<ScriptResult | null>(null);
  const [erro, setErro] = useState('');

  async function executar() {
    const code = ex.run || ex.code;
    setRodando(true);
    setSaida(null);
    setErro('');
    try {
      setSaida(await exec({ code, lang: execLang(code, ex.lang), args: ex.argv || [], env: ex.env || {}, files: ex.files || {} }));
    } catch (err) {
      setErro(err instanceof Error ? err.message : String(err));
    } finally {
      setRodando(false);
    }
  }

  return (
    <div className="exec-box">
      <div className="row">
        <button className="btn" onClick={executar} disabled={rodando}>{label}</button>
        {nota && <span className="muted small">{nota}</span>}
      </div>
      <div className="exec-out" aria-live="polite">
        {rodando && <p className="muted small">Executando…</p>}
        {erro && <p className="status bad">Falhou: {erro}</p>}
        {saida && <SaidaExec saida={saida} node={node} />}
      </div>
    </div>
  );
}

/** stdout, stderr, código de saída, tempo e versão do Node de uma execução. */
export function SaidaExec({ saida, node }: { saida: ScriptResult; node: string | null }) {
  return (
    <>
      {saida.stdout && <><span className="label">stdout</span><div className="logs">{saida.stdout.slice(0, 8000)}</div></>}
      {saida.stderr && <><span className="label">stderr</span><div className="logs err">{saida.stderr.slice(0, 8000)}</div></>}
      {!saida.stdout && !saida.stderr && <span className="muted small">Sem saída.</span>}
      <span className="muted small mono">
        {saida.killed ? 'interrompido por tempo (8 s)' : `código de saída ${saida.exitCode}`} · {saida.ms} ms{node ? ` · Node ${node}` : ''}
      </span>
    </>
  );
}
