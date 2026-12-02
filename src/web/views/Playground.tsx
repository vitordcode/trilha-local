// Playground (public/app.js:1130-1172): qualquer código no Node da máquina, em ESM ou CommonJS, com
// argumentos. O código, o formato e os argumentos ficam em drafts.__playground (debounce de 600 ms e na
// hora de executar). A partir de 1280px, o editor fica à esquerda e a saída à direita.
import { useEffect, useRef, useState } from 'react';
import { setDraft } from '../../engine/index.ts';
import type { PlaygroundDraft, Progress } from '../../engine/index.ts';
import { useAdiado } from '../adiado.ts';
import { exec } from '../api.ts';
import type { ScriptResult } from '../api.ts';
import { SaidaExec } from '../exercise/partes.tsx';
import { useTrilha } from '../store.tsx';
import { EditorLazy } from '../ui/EditorLazy.tsx';

const CHAVE = '__playground';
const INICIO = `import { readdir } from 'node:fs/promises';
import os from 'node:os';

console.log('Node', process.version, 'em', os.platform(), os.arch());
console.log('Arquivos na pasta de execução:', await readdir('.'));
console.log('argv:', process.argv.slice(2));
`;

const lerSalvo = (s: Progress): PlaygroundDraft | null => {
  const d = s.drafts[CHAVE];
  return d && typeof d === 'object' ? d : null;
};

const semPlayground = (s: Progress): Progress => {
  if (!(CHAVE in s.drafts)) return s;
  const drafts = { ...s.drafts };
  delete drafts[CHAVE];
  return { ...s, drafts };
};

/** `a "b c" 'd'` → ['a', 'b c', 'd'], como na v1. */
const separarArgs = (args: string): string[] =>
  args.match(/"[^"]*"|'[^']*'|\S+/g)?.map((a) => a.replace(/^["']|["']$/g, '')) ?? [];

export function Playground() {
  const { state, node, apply } = useTrilha();
  const salvo = lerSalvo(state);
  const [pg, setPg] = useState<PlaygroundDraft>(() => salvo ?? { code: INICIO, lang: 'mjs', args: '' });
  const atual = useRef(pg);
  const mexeu = useRef(false);
  const rascunho = useAdiado<PlaygroundDraft>((v) => apply((s) => setDraft(s, CHAVE, v)));
  const [rodando, setRodando] = useState(false);
  const ocupado = useRef(false);
  const [saida, setSaida] = useState<ScriptResult | null>(null);
  const [erro, setErro] = useState('');

  // O rascunho do disco pode chegar depois de montar (a abertura ainda lia o servidor): vale se o aluno não mexeu.
  useEffect(() => {
    if (mexeu.current || !salvo) return;
    const a = atual.current;
    if (salvo.code === a.code && salvo.lang === a.lang && salvo.args === a.args) return;
    atual.current = salvo;
    setPg(salvo);
  }, [salvo]);

  function mudar(patch: Partial<PlaygroundDraft>) {
    mexeu.current = true;
    const v = { ...atual.current, ...patch };
    atual.current = v;
    setPg(v);
    rascunho.mudar(v);
  }

  async function executar() {
    if (ocupado.current) return;
    ocupado.current = true;
    const v = atual.current;
    rascunho.descartar();
    apply((s) => setDraft(s, CHAVE, v));
    setRodando(true);
    setSaida(null);
    setErro('');
    try {
      setSaida(await exec({ code: v.code, lang: v.lang, args: separarArgs(v.args) }));
    } catch (err) {
      setErro(err instanceof Error ? err.message : String(err));
    } finally {
      ocupado.current = false;
      setRodando(false);
    }
  }

  function restaurar() {
    mexeu.current = true;
    const v = { ...atual.current, code: INICIO };
    atual.current = v;
    setPg(v);
    rascunho.descartar();
    apply(semPlayground);
  }

  return (
    <>
      <div className="head">
        <h1>Playground</h1>
        <p className="lede">
          Rode qualquer código no Node{node ? ` ${node}` : ''} da sua máquina. Cada execução acontece numa pasta temporária,
          apagada no fim, e pode importar pacotes instalados no projeto (express, zod).
        </p>
      </div>
      <div className="card">
        <div className="row">
          <label className="label" htmlFor="pg-lang">Formato</label>
          <select id="pg-lang" className="campo" value={pg.lang} onChange={(e) => mudar({ lang: e.target.value === 'cjs' ? 'cjs' : 'mjs' })}>
            <option value="mjs">ESM (.mjs)</option>
            <option value="cjs">CommonJS (.cjs)</option>
          </select>
          <label className="label" htmlFor="pg-args">Argumentos</label>
          <input
            id="pg-args" className="campo mono pg-args" value={pg.args} placeholder="--porta 3000 arquivo.txt" spellCheck={false}
            onChange={(e) => mudar({ args: e.target.value })}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void executar(); } }}
          />
        </div>
        <div className="split pg-split">
          <div className="ex-col">
            <EditorLazy value={pg.code} onChange={(code) => mudar({ code })} onRun={() => void executar()} minRows={18} ariaLabel="Código do playground" />
            <div className="row">
              <button className="btn primary" onClick={() => void executar()} disabled={rodando}>Executar</button>
              <button className="btn ghost" onClick={restaurar}>Restaurar exemplo</button>
              <span className="muted small">Ctrl+Enter executa · limite de 8 s por execução</span>
            </div>
          </div>
          <div className="ex-col pg-out" aria-live="polite">
            <span className="label">Saída</span>
            {rodando && <p className="muted small">Executando…</p>}
            {erro && <p className="status bad">Falhou: {erro}</p>}
            {saida && <SaidaExec saida={saida} node={node} />}
            {!rodando && !erro && !saida && <p className="muted small">A saída da execução aparece aqui.</p>}
          </div>
        </div>
      </div>
    </>
  );
}
