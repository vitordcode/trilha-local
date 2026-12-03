// Projeto do módulo: enunciado, estrutura sugerida, requisitos, "Se quiser ir além",
// a entrega no editor (gravada com debounce de 600 ms), o prompt de revisão para o Claude com a resposta em
// JSON, "Marcar como feito" quando todos os requisitos estão marcados e o retorno da revisão.
// A partir de 1280px, o enunciado fica à esquerda e a entrega à direita.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { ContentIndex } from '../../content/index.ts';
import type { Project, WrittenModule } from '../../content/schema.ts';
import { isModuleOpen, registerProjectReview, selfCompleteProject, setProjectCheck, setProjectCode, XP } from '../../engine/index.ts';
import type { ReviewFeedback } from '../../engine/index.ts';
import { useAdiado } from '../adiado.ts';
import { useTrilha } from '../store.tsx';
import { CodeBlock } from '../ui/CodeBlock.tsx';
import { EditorLazy } from '../ui/EditorLazy.tsx';
import { Inline, Markdown } from '../ui/Markdown.tsx';
import { PromptModal } from '../ui/PromptModal.tsx';
import { MigalhasModulo, ModuloFechado } from './partes.tsx';

/** O prompt da v1, com o revisor sênior da tecnologia do módulo. */
function promptRevisao(m: WrittenModule, p: Project, code: string, idx: ContentIndex): string {
  const tec = idx.tec.get(m.tecnologia)?.nome ?? m.tecnologia;
  return `Você é um revisor sênior de ${tec} corrigindo o projeto de um desenvolvedor fullstack brasileiro que está aprofundando ${tec}. Seja rigoroso e específico, como num code review de PR. Responda em português do Brasil.

Módulo ${m.num}: ${m.title}
Projeto: ${p.title}

Enunciado:
${p.brief}

Requisitos obrigatórios:
${p.requirements.map((r, i) => `${i + 1}. ${r}`).join('\n')}

Código entregue:
<<<CODIGO
${code.slice(0, 60000)}
CODIGO>>>

Regras:
- Aprove somente se TODOS os requisitos obrigatórios forem atendidos e não houver bug grave.
- Aponte problemas de corretude, tratamento de erros, uso das APIs de ${tec} e legibilidade.
- Não reescreva o projeto. Sugestões curtas, com no máximo 4 linhas de código cada.

Responda SOMENTE com JSON válido neste formato:
{"aprovado": true|false, "nota": número de 0 a 10, "resumo": "2 frases", "pontos_fortes": ["..."], "problemas": [{"gravidade": "alta"|"media"|"baixa", "descricao": "...", "sugestao": "..."}], "proximo_passo": "uma frase"}`;
}

/**
 * Como separar os arquivos colados na entrega, e a linguagem do editor, pela tecnologia do módulo:
 * nos projetos de HTML e CSS, comentários de HTML e de CSS; nos outros, o comentário de JS.
 */
function separadorDe(m: WrittenModule): { lang: 'html' | 'js'; instrucao: ReactNode } {
  // sem quebra no meio: "<!-- arquivo: index.html -->" partido no "-->" confunde
  const linha = (s: string) => <code className="inline-code" style={{ whiteSpace: 'nowrap' }}>{s}</code>;
  if (m.tecnologia === 'css') {
    return { lang: 'html', instrucao: <>Separe cada um com uma linha {linha('<!-- arquivo: index.html -->')} no HTML ou {linha('/* arquivo: estilo.css */')} no CSS</> };
  }
  return { lang: 'js', instrucao: <>Separe cada um com uma linha {linha('// arquivo: caminho/nome.js')}</> };
}

// A resposta vem colada pelo aluno: só `aprovado` foi conferido, o resto pode vir em qualquer formato.
const lista = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const texto = (x: unknown): string => (x == null ? '' : String(x));

/** O retorno da revisão. */
function Retorno({ f }: { f: ReviewFeedback }) {
  const fortes = lista(f.pontos_fortes);
  const problemas = lista(f.problemas).filter((p): p is Record<string, unknown> => typeof p === 'object' && p !== null);
  return (
    <div className="feedback">
      <div className="card-head">
        <span className={`status ${f.aprovado ? 'ok' : 'bad'}`}>{f.aprovado ? 'Aprovado' : 'Ainda não aprovado'}</span>
        <span className="xp-tag">nota {texto(f.nota)}/10</span>
      </div>
      <p><Inline src={texto(f.resumo)} /></p>
      {fortes.length > 0 && (
        <div>
          <span className="label">Pontos fortes</span>
          <div className="theory"><ul>{fortes.map((s, i) => <li key={i}><Inline src={texto(s)} /></li>)}</ul></div>
        </div>
      )}
      {problemas.length > 0 && (
        <div>
          <span className="label">O que corrigir</span>
          <div className="theory">
            <ul>
              {problemas.map((p, i) => (
                <li key={i}>
                  <span className={`sev ${texto(p.gravidade)}`}>{texto(p.gravidade)}</span> <Inline src={texto(p.descricao)} />
                  {texto(p.sugestao) && <><br /><span className="muted small"><Inline src={texto(p.sugestao)} /></span></>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      {texto(f.proximo_passo) && <div className="callout"><Inline src={texto(f.proximo_passo)} /></div>}
    </div>
  );
}

export function Projeto({ moduleId }: { moduleId: string }) {
  const { state, idx } = useTrilha();
  const m = idx.modules.get(moduleId);
  if (!m || m.planned || !m.project) return null;
  if (!isModuleOpen(state, idx, m.id)) return <ModuloFechado module={m} />;
  return <ProjetoAberto m={m} p={m.project} />;
}

function ProjetoAberto({ m, p }: { m: WrittenModule; p: Project }) {
  const { state, idx, apply } = useTrilha();
  const ps = state.projects[p.id] ?? {};
  const checks = ps.checks ?? {};
  const todos = p.requirements.every((_, i) => checks[i]);
  const [codigo, setCodigo] = useState(() => ps.code ?? '');
  const atual = useRef(codigo);
  const mexeu = useRef(false);
  const [aviso, setAviso] = useState('');
  const [revisao, setRevisao] = useState<{ prompt: string; code: string } | null>(null);
  const entrega = useAdiado<string>((code) => apply((s) => setProjectCode(s, p.id, code)));
  const separador = separadorDe(m);

  // A entrega do disco pode chegar depois de montar (a abertura ainda lia o servidor): vale se o aluno não mexeu.
  useEffect(() => {
    if (mexeu.current || ps.code === undefined || ps.code === atual.current) return;
    atual.current = ps.code;
    setCodigo(ps.code);
  }, [ps.code]);

  function mudar(v: string) {
    mexeu.current = true;
    atual.current = v;
    setCodigo(v);
    entrega.mudar(v);
  }

  function pedirRevisao() {
    const code = atual.current;
    if (code.trim().length < 40) { setAviso('Cole o código do projeto antes de pedir a revisão.'); return; }
    setAviso('');
    setRevisao({ prompt: promptRevisao(m, p, code.trim(), idx), code });
  }

  function registrar(code: string, f: ReviewFeedback) {
    entrega.agora();
    const agora = new Date();
    apply((s) => registerProjectReview(s, idx, m.id, code, f, agora));
  }

  function marcarFeito() {
    const code = atual.current;
    entrega.descartar();
    const agora = new Date();
    apply((s) => selfCompleteProject(s, idx, m.id, code, agora));
  }

  return (
    <>
      <MigalhasModulo module={m} fim="Projeto" />
      <div className="head">
        <h1>Projeto: {p.title}</h1>
        <p className="lede">Feito no seu computador{m.tecnologia === 'node' ? ', com Node instalado' : ''}. Quando terminar, cole o código abaixo e peça a revisão.</p>
      </div>
      {ps.done && <div className="card done"><p className="status ok">Projeto entregue{ps.by === 'claude' ? ' e aprovado pelo Claude' : ''}.</p></div>}
      <div className="split page-projeto">
        <div className="coluna">
          <div className="card">
            <div className="card-head"><span className="tag">enunciado</span><span className="xp-tag">+{XP.projectClaude} XP com aprovação</span></div>
            <Markdown src={p.brief} />
          </div>
          {p.starter && <div className="card"><h3>Estrutura sugerida</h3><CodeBlock code={p.starter} lang="text" /></div>}
          <div className="card">
            <h3>Requisitos</h3>
            <div className="checklist">
              {p.requirements.map((r, i) => (
                <label key={i}>
                  <input
                    type="checkbox"
                    checked={!!checks[i]}
                    onChange={(e) => { const v = e.target.checked; apply((s) => setProjectCheck(s, p.id, i, v)); }}
                  />
                  <span><Inline src={r} /></span>
                </label>
              ))}
            </div>
          </div>
          {p.stretch && p.stretch.length > 0 && (
            <div className="card">
              <h3>Se quiser ir além</h3>
              <div className="theory"><ul>{p.stretch.map((s, i) => <li key={i}><Inline src={s} /></li>)}</ul></div>
            </div>
          )}
        </div>
        <div className="coluna">
          <div className="card entrega">
            <h3>Entrega</h3>
            <span className="label">Cole os arquivos principais. {separador.instrucao}</span>
            <EditorLazy value={codigo} onChange={mudar} minRows={16} ariaLabel="Código do projeto" lang={separador.lang} />
            <div className="row">
              <button className="btn primary" onClick={pedirRevisao}>Gerar prompt de revisão para o Claude</button>
              <button className="btn" onClick={marcarFeito} disabled={!todos || !!ps.done} title="Marque todos os requisitos para liberar">
                Marcar como feito (+{XP.projectSelf} XP)
              </button>
            </div>
            <div className="proj-fb" aria-live="polite">
              {aviso && <p className="status bad">{aviso}</p>}
              {ps.feedback && <Retorno f={ps.feedback} />}
            </div>
          </div>
        </div>
      </div>
      {revisao && (
        <PromptModal
          title="Revisão do projeto pelo Claude"
          prompt={revisao.prompt}
          acceptJson={(f) => registrar(revisao.code, f)}
          onClose={() => setRevisao(null)}
        />
      )}
    </>
  );
}
