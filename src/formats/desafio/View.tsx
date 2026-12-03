// Desafio: editor com o rascunho, testes no Node, dica do Claude (prompt para copiar), restaurar o
// código inicial e ver os testes. Rodar o código inicial sem mudança não conta como erro; a solução de
// referência aparece a partir de 3 erros. Com arquivos de apoio, o editor vira a aba seu-codigo.js (seu-codigo.ts
// no desafio TypeScript) e cada arquivo ganha uma aba só de leitura, no visual das abas da tela. No desafio TS, o
// editor e os blocos de código ficam em modo TypeScript, e o primeiro resultado é "Tipos (tsc)".
import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { IDX } from '../../content/index.ts';
import type { Apoio } from '../../content/schema.ts';
import { runTests } from '../../web/api.ts';
import type { ChallengeResult } from '../../web/api.ts';
import { Resultados, Revelada } from '../../web/exercise/partes.tsx';
import type { FormatViewProps } from '../../web/exercise/types.ts';
import { CodeBlock } from '../../web/ui/CodeBlock.tsx';
import { EditorLazy } from '../../web/ui/EditorLazy.tsx';
import { LockIcon } from '../../web/ui/Icons.tsx';
import { PromptModal } from '../../web/ui/PromptModal.tsx';
import type { DesafioEx } from './schema.ts';

type Ex = DesafioEx & Apoio;

/** Nome do arquivo do aluno nas abas (o que os arquivos de apoio veem ao lado deles e o que os erros mostram). */
const arquivoDoAluno = (ex: Ex): string => (ex.lang === 'ts' ? 'seu-codigo.ts' : 'seu-codigo.js');
/** Realce de um arquivo de apoio, pela extensão: `tarefas.ts` em TypeScript, o resto em JavaScript. */
const langDoArquivo = (nome: string): 'ts' | 'js' => (/\.ts$/.test(nome) ? 'ts' : 'js');

function promptDica(ex: Ex, codigo: string): string {
  const hit = IDX.exercises.get(ex.id);
  const tec = hit ? IDX.tec.get(hit.module.tecnologia)?.nome ?? hit.module.tecnologia : 'desenvolvimento web';
  const apoio = Object.entries(ex.files ?? {})
    .map(([nome, conteudo]) => `\n\nArquivo de apoio ${nome} (somente leitura, na mesma pasta de ${arquivoDoAluno(ex)}):\n${conteudo}`)
    .join('');
  return `Você é um mentor de desenvolvimento web ajudando um desenvolvedor fullstack brasileiro que está estudando ${tec} a fundo. Responda em português do Brasil.

Lição: ${hit?.lesson.title ?? ''}
Enunciado do desafio:
${ex.prompt}

Testes que o código precisa passar:
${ex.tests}

Código atual do aluno:
${codigo}${apoio}

Dê UMA dica curta (no máximo 5 frases) que aponte o próximo passo ou o erro principal. Não escreva a solução completa nem mais que 3 linhas de código. Se o código já parece correto, diga o que conferir.`;
}

// Uma aba para o código do aluno e uma, só de leitura, para cada arquivo de apoio. As setas, Home e End trocam de aba.
function AbasDeApoio({ aluno, files, editor, onRun }: { aluno: string; files: Record<string, string>; editor: ReactNode; onRun(): void }) {
  const [aba, setAba] = useState(0);
  const base = useId();
  const apoio = Object.entries(files);
  const nomes = [aluno, ...apoio.map(([nome]) => nome)];

  function tecla(e: KeyboardEvent<HTMLButtonElement>) {
    const n = nomes.length;
    const destino = e.key === 'ArrowRight' ? (aba + 1) % n
      : e.key === 'ArrowLeft' ? (aba - 1 + n) % n
      : e.key === 'Home' ? 0
      : e.key === 'End' ? n - 1
      : null;
    if (destino === null) return;
    e.preventDefault();
    setAba(destino);
    document.getElementById(`${base}-aba-${destino}`)?.focus();
  }

  const painel = (i: number, filhos: ReactNode) => (
    <div key={nomes[i]} role="tabpanel" id={`${base}-painel-${i}`} aria-labelledby={`${base}-aba-${i}`} hidden={i !== aba} className="tela-painel">
      {filhos}
    </div>
  );

  return (
    <>
      <div className="tela-abas" role="tablist" aria-label="Arquivos">
        {nomes.map((nome, i) => (
          <button
            key={nome} type="button" role="tab" id={`${base}-aba-${i}`} className="tela-aba"
            aria-selected={i === aba} aria-controls={`${base}-painel-${i}`} tabIndex={i === aba ? 0 : -1}
            aria-label={i > 0 ? `${nome}, somente leitura` : undefined} title={i > 0 ? 'Somente leitura' : undefined}
            onClick={() => setAba(i)} onKeyDown={tecla}
          >
            {nome}{i > 0 && <LockIcon />}
          </button>
        ))}
      </div>
      {/* Todos os editores ficam montados (o do aluno guarda o próprio desfazer); só o da aba aparece. */}
      {painel(0, editor)}
      {apoio.map(([nome, conteudo], i) => painel(i + 1, (
        <>
          <p className="muted small">Arquivo de apoio, na mesma pasta do seu código: dá para ler e importar (<code>'./{nome}'</code>), não para mudar.</p>
          <EditorLazy value={conteudo} onChange={() => {}} onRun={onRun} minRows={10} ariaLabel={`Arquivo ${nome}`} lang={langDoArquivo(nome)} readOnly />
        </>
      )))}
    </>
  );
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
  const ts = ex.lang === 'ts';
  const lang = ts ? 'ts' : 'js';
  const aluno = arquivoDoAluno(ex);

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
      r = await runTests(code, ex.tests, ex.files, ts ? 'ts' : undefined);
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

  return (
    <>
      {ex.files && Object.keys(ex.files).length ? (
        <AbasDeApoio
          aluno={aluno} files={ex.files} onRun={rodar}
          editor={<EditorLazy value={codigo} onChange={mudar} onRun={rodar} minRows={10} ariaLabel={`Arquivo ${aluno}`} lang={lang} />}
        />
      ) : (
        <>
          <span className="label">Seu código</span>
          <EditorLazy value={codigo} onChange={mudar} onRun={rodar} minRows={10} ariaLabel="Seu código" lang={lang} />
        </>
      )}
      <div className="row">
        <button className="btn primary" onClick={rodar} disabled={rodando}>Rodar testes no Node</button>
        <button className="btn" onClick={() => setDica(promptDica(ex, atual.current))}>Pedir dica ao Claude</button>
        <button className="btn ghost" onClick={restaurar}>Restaurar código inicial</button>
        <span className="muted small">Ctrl+Enter roda os testes</span>
      </div>
      <details>
        <summary className="muted small" style={{ cursor: 'pointer' }}>Ver os testes</summary>
        {/* numerado: os erros citam testes.mjs:N / testes.ts:N */}
        <CodeBlock code={ex.tests} lang={lang} numeros />
      </details>
      <div className="fb" aria-live="polite">
        {rodando && <p className="muted small">Rodando testes…</p>}
        {res && <Resultados res={res} />}
        {revelado && <Revelada />}
        {!solved && missed >= 3 && ex.solution && <div className="row"><button className="btn ghost" onClick={revelar}>Ver resposta</button></div>}
      </div>
      {revelado && <div className="explain"><span className="label">Solução de referência</span><CodeBlock code={ex.solution} lang={lang} /></div>}
      {dica !== null && <PromptModal title="Pedir dica ao Claude" prompt={dica} onClose={() => setDica(null)} />}
    </>
  );
}
