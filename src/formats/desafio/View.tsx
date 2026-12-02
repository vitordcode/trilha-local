// Desafio: editor com o rascunho, testes no Node, dica do Claude (prompt para copiar), restaurar o
// código inicial e ver os testes. Rodar o código inicial sem mudança não conta como erro; a solução de
// referência aparece a partir de 3 erros (public/app.js:746-757, 834-876, 878-900, 944-956).
import { useEffect, useRef, useState } from 'react';
import { IDX } from '../../content/index.ts';
import type { Apoio } from '../../content/schema.ts';
import { runTests } from '../../web/api.ts';
import type { ChallengeResult } from '../../web/api.ts';
import { Logs, Revelada } from '../../web/exercise/partes.tsx';
import type { FormatViewProps } from '../../web/exercise/types.ts';
import { CodeBlock } from '../../web/ui/CodeBlock.tsx';
import { EditorLazy } from '../../web/ui/EditorLazy.tsx';
import { PromptModal } from '../../web/ui/PromptModal.tsx';
import type { DesafioEx } from './schema.ts';

type Ex = DesafioEx & Apoio;

function promptDica(ex: Ex, codigo: string): string {
  const hit = IDX.exercises.get(ex.id);
  const tec = hit ? IDX.tec.get(hit.module.tecnologia)?.nome ?? hit.module.tecnologia : 'desenvolvimento web';
  return `Você é um mentor de desenvolvimento web ajudando um desenvolvedor fullstack brasileiro que está estudando ${tec} a fundo. Responda em português do Brasil.

Lição: ${hit?.lesson.title ?? ''}
Enunciado do desafio:
${ex.prompt}

Testes que o código precisa passar:
${ex.tests}

Código atual do aluno:
${codigo}

Dê UMA dica curta (no máximo 5 frases) que aponte o próximo passo ou o erro principal. Não escreva a solução completa nem mais que 3 linhas de código. Se o código já parece correto, diga o que conferir.`;
}

export function View({ ex, solved, missed, onMiss, onSolve, onReveal, draft, setDraft }: FormatViewProps<Ex>) {
  const [codigo, setCodigo] = useState(() => draft ?? ex.starter);
  const atual = useRef(codigo);
  const mexeu = useRef(false);
  const [rodando, setRodando] = useState(false);
  const ocupado = useRef(false);
  const [res, setRes] = useState<ChallengeResult | null>(null);
  const [revelado, setRevelado] = useState(false);
  const [dica, setDica] = useState<string | null>(null);

  // O rascunho do disco pode chegar depois de montar (a abertura ainda lia o servidor): vale se o aluno não mexeu.
  useEffect(() => {
    if (mexeu.current || draft === undefined || draft === atual.current) return;
    atual.current = draft;
    setCodigo(draft);
  }, [draft]);

  function mudar(v: string) {
    mexeu.current = true;
    atual.current = v;
    setCodigo(v);
    setDraft(v);
  }

  function restaurar() {
    mudar(ex.starter);
  }

  async function rodar() {
    if (ocupado.current) return;
    ocupado.current = true;
    setRodando(true);
    setRes(null);
    const code = atual.current;
    const intocado = code.trim() === ex.starter.trim();
    let r: ChallengeResult;
    let semServidor = false;
    try {
      r = await runTests(code, ex.tests);
    } catch (err) {
      // falha ao falar com o servidor não é erro do aluno
      r = { fatal: `Não consegui falar com o servidor local (${err instanceof Error ? err.message : String(err)}). Ele está rodando?`, logs: [] };
      semServidor = true;
    } finally {
      ocupado.current = false;
      setRodando(false);
    }
    setRes(r);
    const total = r.results?.length ?? 0;
    if (!r.fatal && total > 0 && r.results!.every((t) => t.pass)) {
      onSolve();
      return;
    }
    if (intocado || semServidor) return;
    onMiss();
  }

  function revelar() {
    setRevelado(true);
    onReveal();
  }

  const resultados = res?.results ?? [];
  const certos = resultados.filter((t) => t.pass).length;
  const todos = certos > 0 && certos === resultados.length;
  return (
    <>
      <span className="label">Seu código</span>
      <EditorLazy value={codigo} onChange={mudar} onRun={rodar} minRows={10} ariaLabel="Seu código" />
      <div className="row">
        <button className="btn primary" onClick={rodar} disabled={rodando}>Rodar testes no Node</button>
        <button className="btn" onClick={() => setDica(promptDica(ex, atual.current))}>Pedir dica ao Claude</button>
        <button className="btn ghost" onClick={restaurar}>Restaurar código inicial</button>
        <span className="muted small">Ctrl+Enter roda os testes</span>
      </div>
      <details>
        <summary className="muted small" style={{ cursor: 'pointer' }}>Ver os testes</summary>
        <CodeBlock code={ex.tests} />
      </details>
      <div className="fb" aria-live="polite">
        {rodando && <p className="muted small">Rodando testes…</p>}
        {res?.fatal && (
          <>
            <p className="status bad">Seu código não rodou: {res.fatal}</p>
            {res.stderr && res.stderr !== res.fatal && <div><span className="label">stderr</span><div className="logs">{res.stderr.slice(0, 4000)}</div></div>}
          </>
        )}
        {res && !res.fatal && (
          <>
            <p className={`status ${todos ? 'ok' : 'bad'}`}>{certos}/{resultados.length} testes passando.</p>
            <div className="results">
              {resultados.map((t, i) => (
                <div key={i} className={t.pass ? 'pass' : 'fail'}>{t.pass ? '✓' : '✗'} {t.name}{t.pass ? '' : ` — ${t.error ?? ''}`}</div>
              ))}
            </div>
          </>
        )}
        {res && <Logs logs={res.logs} />}
        {revelado && <Revelada />}
        {!solved && missed >= 3 && ex.solution && <div className="row"><button className="btn ghost" onClick={revelar}>Ver resposta</button></div>}
      </div>
      {revelado && <div className="explain"><span className="label">Solução de referência</span><CodeBlock code={ex.solution} /></div>}
      {dica !== null && <PromptModal title="Pedir dica ao Claude" prompt={dica} onClose={() => setDica(null)} />}
    </>
  );
}
