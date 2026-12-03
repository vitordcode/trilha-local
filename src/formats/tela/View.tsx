// Tela: um editor com uma aba por arquivo (HTML, CSS, JS), a prévia ao vivo num iframe isolado e os testes, que
// rodam nesse mesmo lugar da prévia, a 1024 px. A partir de 1100 px de janela, editor à esquerda e prévia à direita.
// Cada execução e cada atualização da prévia monta um iframe NOVO (key que muda), irmão do anterior no mesmo pai:
// um laço infinito deixa o iframe velho travado, e ele precisa sair da página antes de o próximo entrar (host.ts).
// Rascunho, "intocado", `ocupado`, dica e "Ver resposta" seguem o desafio; a geração e a trava ficam em execucao.ts.
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { IDX } from '../../content/index.ts';
import type { Apoio } from '../../content/schema.ts';
import { langDe, TELA_ALTURA, TELA_ESGOTADO, TELA_LARGURA_TESTE, type ArquivoTela } from '../../tela/documento.ts';
import { mostrarPrevia, rodarTela } from '../../tela/host.ts';
import { health } from '../../web/api.ts';
import type { ChallengeResult } from '../../web/api.ts';
import { ConsolePrevia, Resultados, Revelada, type LinhaConsole } from '../../web/exercise/partes.tsx';
import type { FormatViewProps } from '../../web/exercise/types.ts';
import { CodeBlock } from '../../web/ui/CodeBlock.tsx';
import { EditorLazy } from '../../web/ui/EditorLazy.tsx';
import { LockIcon } from '../../web/ui/Icons.tsx';
import { PromptModal } from '../../web/ui/PromptModal.tsx';
import { criarExecucoes } from './execucao.ts';
import { gravarRascunho, lerRascunho } from './rascunho.ts';
import type { TelaEx } from './schema.ts';

type Ex = TelaEx & Apoio;
type Codigos = Record<string, string>;
type Largura = 'ajustar' | 390 | 768 | 1024;
type PalcoTeste = { id: number; modo: 'teste'; arquivos: ArquivoTela[]; g: number; signal: AbortSignal; intocado: boolean };
type Palco = { id: number; modo: 'previa'; arquivos: ArquivoTela[] } | PalcoTeste;

const LARGURAS: Largura[] = ['ajustar', 390, 768, 1024];
/** A prévia se atualiza este tempo depois da última tecla. */
const ATRASO_PREVIA_MS = 400;
const MAX_LINHAS = 60;

const arquivosDe = (ex: Ex, codigos: Codigos): ArquivoTela[] => ex.arquivos.map((a) => ({ nome: a.nome, codigo: codigos[a.nome] ?? a.starter }));

// O mesmo texto do desafio, com um bloco por arquivo.
function promptDica(ex: Ex, codigos: Codigos): string {
  const hit = IDX.exercises.get(ex.id);
  const tec = hit ? IDX.tec.get(hit.module.tecnologia)?.nome ?? hit.module.tecnologia : 'desenvolvimento web';
  const arquivos = ex.arquivos
    .map((a) => `--- ${a.nome}${a.somenteLeitura ? ' (somente leitura, já vem pronto)' : ''} ---\n${codigos[a.nome] ?? a.starter}`)
    .join('\n\n');
  return `Você é um mentor de desenvolvimento web ajudando um desenvolvedor fullstack brasileiro que está estudando ${tec} a fundo. Responda em português do Brasil.

Lição: ${hit?.lesson.title ?? ''}
Enunciado do desafio:
${ex.prompt}

Testes que o código precisa passar:
${ex.tests}

Código atual do aluno:
${arquivos}

Dê UMA dica curta (no máximo 5 frases) que aponte o próximo passo ou o erro principal. Não escreva a solução completa nem mais que 3 linhas de código. Se o código já parece correto, diga o que conferir.`;
}

export function View({ ex, solved, missed, onMiss, onSolve, onReveal, draft, setDraft }: FormatViewProps<Ex>) {
  const [codigos, setCodigos] = useState(() => lerRascunho(ex, draft));
  const atual = useRef(codigos);
  const mexeu = useRef(false);
  const [aba, setAba] = useState(0);
  const base = useId();

  // O que está no lugar da prévia: a prévia, a página dos testes ou nada (iframe travado tirado da página).
  const [palco, setPalco] = useState<Palco | null>(() => ({ id: 0, modo: 'previa', arquivos: arquivosDe(ex, codigos) }));
  const proximoId = useRef(0);
  const iframe = useRef<HTMLIFrameElement>(null);
  const timerPrevia = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [linhas, setLinhas] = useState<LinhaConsole[]>([]);
  const [largura, setLargura] = useState<Largura>('ajustar');
  const caixa = useRef<HTMLDivElement>(null);
  const [larguraCaixa, setLarguraCaixa] = useState(0);

  const [rodando, setRodando] = useState(false);
  // Geração e trava das execuções: resultado de código velho é descartado, e só a execução dona solta a trava.
  const [execucoes] = useState(criarExecucoes);
  const [res, setRes] = useState<ChallengeResult | null>(null);
  const [cancelada, setCancelada] = useState(false);
  const [revelado, setRevelado] = useState(false);
  const [dica, setDica] = useState<string | null>(null);

  // O rascunho do disco pode chegar depois de montar (a abertura ainda lia o servidor): vale se o aluno não mexeu.
  useEffect(() => {
    if (mexeu.current || draft === undefined) return;
    const c = lerRascunho(ex, draft);
    if (gravarRascunho(c, ex) === gravarRascunho(atual.current, ex)) return;
    // o código mudou: um teste em curso (do código de antes) para
    execucoes.editar();
    setRodando(execucoes.ocupado);
    atual.current = c;
    setCodigos(c);
    agendarPrevia();
  }, [draft]);

  useEffect(() => () => clearTimeout(timerPrevia.current), []);

  useLayoutEffect(() => {
    const el = caixa.current!;
    setLarguraCaixa(el.clientWidth);
    const ro = new ResizeObserver(([e]) => setLarguraCaixa(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Liga o iframe recém-montado: a prévia (com o console) ou os testes. A limpeza solta o ouvinte e cancela a execução.
  // As duas ligações ficam para a próxima tarefa: ao montar, o StrictMode roda o efeito, limpa e roda de novo na hora,
  // e um segundo srcdoc logo depois do primeiro às vezes se perde no Chromium (o iframe fica com o documento do token
  // antigo, as mensagens dele são ignoradas e a prévia "trava" em 8 s). Adiado, só a última rodada mexe no iframe.
  // Os testes seguem a mesma regra, para nenhuma rodada do efeito pôr dois srcdoc no mesmo iframe.
  useEffect(() => {
    if (!palco) return;
    const el = iframe.current;
    if (palco.modo === 'previa') {
      if (!el) return;
      const arquivos = palco.arquivos;
      let desligar: (() => void) | undefined;
      const t = setTimeout(() => {
        desligar = mostrarPrevia(el, arquivos, (l) => setLinhas((ls) => [...ls, l].slice(-MAX_LINHAS)), () => setPalco(null));
      }, 0);
      return () => {
        clearTimeout(t);
        desligar?.();
      };
    }
    const p = palco;
    // Cancela quando o código muda (p.signal, de execucoes.editar) ou quando o React desmonta este iframe.
    const limpeza = new AbortController();
    const signal = AbortSignal.any([p.signal, limpeza.signal]);
    // Limpo antes de começar, não roda nem solta a trava: é a mesma regra da limpeza abaixo (no StrictMode a rodada
    // seguinte do efeito faz a execução e solta; ao desmontar não sobra nada para soltar).
    const t = setTimeout(() => void (async () => {
      try {
        if (!el) return;
        const r = await rodarTela(el, { arquivos: p.arquivos, tests: ex.tests }, { signal });
        if (!signal.aborted && execucoes.valido(p.g)) concluir(p, r);
      } finally {
        // Na limpeza do React a trava fica: no StrictMode o efeito roda de novo e a mesma execução continua, e ao
        // desmontar não sobra nada para soltar. O palco não troca no meio de um teste sem execucoes.editar() antes.
        if (!limpeza.signal.aborted) soltar(p.g);
      }
    })(), 0);
    return () => {
      clearTimeout(t);
      limpeza.abort();
    };
  }, [palco]);

  function soltar(g: number) {
    execucoes.terminar(g);
    setRodando(execucoes.ocupado);
  }

  function atualizarPrevia() {
    clearTimeout(timerPrevia.current);
    setLinhas([]);
    setPalco({ id: ++proximoId.current, modo: 'previa', arquivos: arquivosDe(ex, atual.current) });
  }

  function agendarPrevia() {
    clearTimeout(timerPrevia.current);
    timerPrevia.current = setTimeout(atualizarPrevia, ATRASO_PREVIA_MS);
  }

  function trocar(novos: Codigos) {
    mexeu.current = true;
    // mudar o código no meio dos testes cancela a execução: o resultado seria do código anterior
    if (execucoes.editar()) {
      setCancelada(true);
      setRodando(false);
    }
    atual.current = novos;
    setCodigos(novos);
    setDraft(gravarRascunho(novos, ex));
    agendarPrevia();
  }

  const mudar = (nome: string) => (v: string) => trocar({ ...atual.current, [nome]: v });
  const restaurar = () => trocar(Object.fromEntries(ex.arquivos.map((a) => [a.nome, a.starter])));

  async function rodar() {
    const run = execucoes.iniciar();
    if (!run) return;
    setRodando(true);
    setRes(null);
    setCancelada(false);
    clearTimeout(timerPrevia.current);
    const codigosAgora = atual.current;
    const intocado = ex.arquivos.every((a) => (codigosAgora[a.nome] ?? a.starter).trim() === a.starter.trim());
    // até o iframe dos testes entrar, a trava é solta aqui; depois, pelo efeito dele
    let montou = false;
    try {
      try {
        // sem o servidor, os scripts do iframe (/sandbox/*) não carregam: avisa já, e não conta como erro do aluno
        await health();
      } catch (err) {
        if (execucoes.valido(run.g)) setRes({ fatal: `Não consegui falar com o servidor local (${err instanceof Error ? err.message : String(err)}). Ele está rodando?`, logs: [] });
        return;
      }
      // mudou o código enquanto conferia o servidor: não roda
      if (!execucoes.valido(run.g)) return;
      setLinhas([]);
      setPalco({ id: ++proximoId.current, modo: 'teste', arquivos: arquivosDe(ex, codigosAgora), g: run.g, signal: run.signal, intocado });
      montou = true;
    } finally {
      if (!montou) soltar(run.g);
    }
  }

  function concluir(p: PalcoTeste, r: ChallengeResult) {
    // laço infinito: o iframe travado sai da página; a prévia volta na próxima edição
    if (r.fatal === TELA_ESGOTADO) setPalco((agora) => (agora?.id === p.id ? null : agora));
    setRes(r);
    const total = r.results?.length ?? 0;
    if (!r.fatal && total > 0 && r.results!.every((t) => t.pass)) {
      onSolve();
      return;
    }
    if (p.intocado) return;
    onMiss();
  }

  function escolherLargura(l: Largura) {
    setLargura(l);
    // depois dos testes a página testada fica no palco, a 1024 px; escolher uma largura volta para a prévia
    if (palco?.modo === 'teste' && !execucoes.ocupado) atualizarPrevia();
  }

  function teclaAba(e: KeyboardEvent<HTMLButtonElement>) {
    const n = ex.arquivos.length;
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

  function revelar() {
    setRevelado(true);
    onReveal();
  }

  // Largura do iframe: a escolhida (ou 1024 nos testes); se não cabe, encolhe por transform. Durante os testes, o
  // largura() deles muda o style.width do iframe por fora do React (rodarTela, em host.ts), que o devolve no fim; o
  // transform não muda a largura que a página vê, então as media queries seguem a largura pedida.
  const alvo = palco?.modo === 'teste' ? TELA_LARGURA_TESTE : largura;
  const escala = alvo === 'ajustar' || !larguraCaixa || alvo <= larguraCaixa ? 1 : larguraCaixa / alvo;
  const estiloFrame: CSSProperties = alvo === 'ajustar'
    ? { width: '100%', height: TELA_ALTURA }
    : { width: alvo, height: TELA_ALTURA, transform: escala < 1 ? `scale(${escala})` : undefined, marginInline: escala < 1 ? 0 : 'auto' };
  const pct = escala < 1 ? ` · ${Math.round(escala * 100)}%` : '';
  const medida = palco?.modo === 'teste'
    ? `testes a ${TELA_LARGURA_TESTE} px${pct}`
    : alvo === 'ajustar' ? (larguraCaixa ? `${Math.round(larguraCaixa)} px` : '') : `${alvo} px${pct}`;

  return (
    <>
      <div className="tela-grade">
        <div className="tela-codigo">
          <div className="tela-abas" role="tablist" aria-label="Arquivos">
            {ex.arquivos.map((a, i) => (
              <button
                key={a.nome} type="button" role="tab" id={`${base}-aba-${i}`} className="tela-aba"
                aria-selected={i === aba} aria-controls={`${base}-painel-${i}`} tabIndex={i === aba ? 0 : -1}
                aria-label={a.somenteLeitura ? `${a.nome}, somente leitura` : undefined} title={a.somenteLeitura ? 'Somente leitura' : undefined}
                onClick={() => setAba(i)} onKeyDown={teclaAba}
              >
                {a.nome}{a.somenteLeitura && <LockIcon />}
              </button>
            ))}
          </div>
          {/* Todos os editores ficam montados (cada um guarda o próprio desfazer); só o da aba aparece. */}
          {ex.arquivos.map((a, i) => (
            <div key={a.nome} role="tabpanel" id={`${base}-painel-${i}`} aria-labelledby={`${base}-aba-${i}`} hidden={i !== aba} className="tela-painel">
              {a.somenteLeitura && <p className="muted small">Este arquivo já vem pronto: dá para ler e copiar, não para mudar.</p>}
              <EditorLazy
                value={codigos[a.nome] ?? a.starter} onChange={mudar(a.nome)} onRun={rodar} minRows={16}
                ariaLabel={`Arquivo ${a.nome}`} lang={langDe(a.nome)} readOnly={a.somenteLeitura}
              />
            </div>
          ))}
          <div className="row">
            <button className="btn primary" onClick={rodar} disabled={rodando}>Rodar testes</button>
            <button className="btn" onClick={() => setDica(promptDica(ex, atual.current))}>Pedir dica ao Claude</button>
            <button className="btn ghost" onClick={restaurar}>Restaurar código inicial</button>
            <span className="muted small">Ctrl+Enter roda os testes</span>
          </div>
        </div>

        <div className="tela-lado">
          <div className="tela-barra">
            <span className="label">Prévia</span>
            <div className="tela-larguras" role="group" aria-label="Largura da prévia">
              {LARGURAS.map((l) => (
                <button key={l} type="button" className="tela-largura" aria-pressed={largura === l} onClick={() => escolherLargura(l)}>
                  {l === 'ajustar' ? 'Ajustar' : l}
                </button>
              ))}
            </div>
            <span className="muted small mono tela-medida">{medida}</span>
          </div>
          <div ref={caixa} className="tela-palco" style={{ height: Math.round(TELA_ALTURA * escala) }}>
            {palco ? (
              <iframe
                key={palco.id} ref={iframe} className="tela-frame" style={estiloFrame}
                sandbox="allow-scripts allow-forms" title={palco.modo === 'teste' ? 'Página rodando os testes' : 'Prévia da página'}
              />
            ) : (
              <p className="tela-parada muted small">A prévia parou. Ela volta quando você mudar o código.</p>
            )}
          </div>
          {palco?.modo === 'teste' ? (
            <p className="muted small">Os testes rodam nesta página, a {TELA_LARGURA_TESTE} px ou na largura que pedirem com <code>largura()</code>; o console deles aparece no resultado. Mude o código ou a largura para voltar à prévia.</p>
          ) : (
            <ConsolePrevia linhas={linhas} />
          )}
        </div>
      </div>

      <details>
        <summary className="muted small" style={{ cursor: 'pointer' }}>Ver os testes</summary>
        <CodeBlock code={ex.tests} />
      </details>
      <div className="fb" aria-live="polite">
        {rodando && <p className="muted small">Rodando testes…</p>}
        {cancelada && !rodando && !res && <p className="muted small">Você mudou o código durante os testes, então eles pararam. Rode de novo.</p>}
        {res && <Resultados res={res} />}
        {revelado && <Revelada />}
        {!solved && missed >= 3 && <div className="row"><button className="btn ghost" onClick={revelar}>Ver resposta</button></div>}
      </div>
      {revelado && (
        <div className="explain">
          <span className="label">Solução de referência</span>
          {ex.arquivos.map((a) => (
            <div key={a.nome} className="tela-solucao">
              <span className="small mono">{a.nome}</span>
              <CodeBlock code={a.solucao} lang={langDe(a.nome)} />
            </div>
          ))}
        </div>
      )}
      {dica !== null && <PromptModal title="Pedir dica ao Claude" prompt={dica} onClose={() => setDica(null)} />}
    </>
  );
}
