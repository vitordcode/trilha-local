// Exemplo resolvido, e o botão "Entendi". De Node: o código, a saída esperada e "Executar no Node". De página:
// os arquivos (.html, .css, .js; no React, também .jsx e .tsx) e a prévia deles, só de leitura, com o console embaixo.
import { useEffect, useRef, useState } from 'react';
import type { Apoio } from '../../content/schema.ts';
import { langDe } from '../../tela/documento.ts';
import { mostrarPrevia } from '../../tela/host.ts';
import type { Largura } from '../../tela/larguras.ts';
import { IMPORT_MAP_TELA, linhasDaFalha, montar } from '../../tela/montagem.ts';
import { buildTela } from '../../web/api.ts';
import { BotoesLargura, ConsolePrevia, ExecBox, usePalcoLargura, type LinhaConsole } from '../../web/exercise/partes.tsx';
import type { FormatViewProps } from '../../web/exercise/types.ts';
import { CodeBlock } from '../../web/ui/CodeBlock.tsx';
import { montada } from '../tela/schema.ts';
import type { ExemploEx, ExemploNode, ExemploTela } from './schema.ts';

const MAX_LINHAS = 60;

export function View({ ex, solved, onSolve }: FormatViewProps<ExemploEx & Apoio>) {
  const [entendeu, setEntendeu] = useState(false);

  function entendi() {
    setEntendeu(true);
    onSolve();
  }

  return (
    <>
      {ex.tela ? <Pagina ex={ex} /> : <Node ex={ex} />}
      {!solved && !entendeu && <div className="row"><button className="btn primary" onClick={entendi}>Entendi</button></div>}
      <div className="fb" aria-live="polite">{entendeu && <p className="status ok">Ótimo. Siga para o próximo.</p>}</div>
    </>
  );
}

function Node({ ex }: { ex: ExemploNode }) {
  return (
    <>
      <CodeBlock code={ex.code} lang={ex.lang} />
      {ex.output && <div><span className="label">Saída no terminal</span><div className="logs">{ex.output}</div></div>}
      {/* o Playground roda só JavaScript (ESM ou CommonJS): o convite fica de fora no exemplo TS */}
      {!ex.noExec && <ExecBox ex={ex} label="Executar no Node" nota={ex.lang === 'ts' ? undefined : 'Altere à vontade no Playground.'} />}
    </>
  );
}

// A prévia segue a da tela (src/formats/tela/View.tsx), sem editor e sem testes: carrega na largura do cartão
// ("Ajustar"), os mesmos botões de largura da tela mudam a largura do iframe (sem recarregar a página), e ela só
// recarrega no botão. Cada carga monta um iframe NOVO (key); se a página travar, o iframe sai antes de o próximo
// entrar (regra do host.ts). O de React monta no servidor a cada carga, como a prévia da tela; com erro na montagem,
// a prévia fica com o corpo da página e o erro vai para o console.
function Pagina({ ex }: { ex: ExemploTela }) {
  const arquivos = ex.tela;
  // key do iframe; null quando a prévia travou e o iframe saiu da página
  const [previa, setPrevia] = useState<number | null>(0);
  const proximoId = useRef(0);
  const iframe = useRef<HTMLIFrameElement>(null);
  const [linhas, setLinhas] = useState<LinhaConsole[]>([]);
  const [largura, setLargura] = useState<Largura>('ajustar');
  const enquadro = usePalcoLargura(largura);

  // Liga o iframe recém-montado à prévia. A chamada fica para a próxima tarefa: no StrictMode o efeito roda, limpa
  // e roda de novo na hora, e um segundo srcdoc logo depois do primeiro às vezes se perde no Chromium (o iframe
  // fica com o documento do token antigo, as mensagens dele são ignoradas e a prévia "trava" em 8 s).
  useEffect(() => {
    const el = iframe.current;
    if (previa === null || !el) return;
    const travou = () => setPrevia((agora) => (agora === previa ? null : agora));
    const onLog = (l: LinhaConsole) => setLinhas((ls) => [...ls, l].slice(-MAX_LINHAS));
    const ac = new AbortController();
    let desligar: (() => void) | undefined;
    const t = setTimeout(async () => {
      if (!montada(ex)) {
        desligar = mostrarPrevia(el, arquivos, onLog, travou);
        return;
      }
      const m = await montar(arquivos, { entrada: ex.entrada, tailwind: ex.tailwind }, buildTela, ac.signal).catch(() => null);
      if (!m || ac.signal.aborted) return;
      if ('falha' in m) setLinhas(linhasDaFalha(m.falha));
      const doc = 'falha' in m ? arquivos.filter((a) => a.nome.endsWith('.html')) : m.arquivos;
      desligar = mostrarPrevia(el, doc, onLog, travou, IMPORT_MAP_TELA);
    }, 0);
    return () => {
      clearTimeout(t);
      ac.abort();
      desligar?.();
    };
  }, [previa]);

  function recarregar() {
    setLinhas([]);
    setPrevia(++proximoId.current);
  }

  return (
    <div className="tela-grade">
      <div className="tela-codigo">
        {arquivos.map((a) => (
          <div key={a.nome} className="tela-solucao">
            <span className="small mono">{a.nome}</span>
            <CodeBlock code={a.codigo} lang={langDe(a.nome)} />
          </div>
        ))}
      </div>
      <div className="tela-lado">
        <div className="tela-barra">
          <span className="label">Prévia</span>
          <BotoesLargura valor={largura} onEscolher={setLargura} />
          <button type="button" className="btn" onClick={recarregar}>Recarregar</button>
          <span className="muted small mono tela-medida">{enquadro.medida}</span>
        </div>
        <div ref={enquadro.caixa} className="tela-palco" style={{ height: enquadro.alturaCaixa }}>
          {previa !== null ? (
            <iframe
              key={previa} ref={iframe} className="tela-frame" style={enquadro.frame}
              sandbox="allow-scripts allow-forms" title="Prévia da página"
            />
          ) : (
            <p className="tela-parada muted small">A prévia parou. Use Recarregar para tentar de novo.</p>
          )}
        </div>
        <ConsolePrevia linhas={linhas} />
      </div>
    </div>
  );
}
