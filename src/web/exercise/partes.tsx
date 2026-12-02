// Pedaços repetidos entre os formatos e a lição: "Onde consultar", "Executar no Node" (e a saída dele,
// que o playground também usa), console.log e o aviso de resposta revelada (public/app.js:686-689, 858-861, 902-926).
import { useState } from 'react';
import type { Ref } from '../../content/schema.ts';
import type { ExemploEx } from '../../formats/exemplo/schema.ts';
import type { SaidaEx } from '../../formats/saida/schema.ts';
import { execLang } from '../../formats/types.ts';
import { exec } from '../api.ts';
import type { ScriptResult } from '../api.ts';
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

export const Revelada = () => <p className="status bad">Resposta revelada. Esse exercício vai para a Revisar.</p>;

/** Roda o código do exemplo (ou do prever saída) no Node da máquina, com os argumentos, o ambiente e os arquivos dele. */
export function ExecBox({ ex, label, nota }: { ex: ExemploEx | SaidaEx; label: string; nota?: string }) {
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

/** stdout, stderr, código de saída, tempo e versão do Node de uma execução (public/app.js:906-913). */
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
