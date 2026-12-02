// Rede de segurança da interface: um erro ao desenhar a página mostra esta mensagem em vez de uma tela
// branca, com o caminho do progresso e das cópias de segurança. Ela só lê: não grava nada, nem no disco
// nem no navegador. (O React já registra o erro no console.)
import { Component } from 'react';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** O arquivo do progresso, como o servidor informou (/api/health); null enquanto não se sabe. */
  dataFile?: string | null;
}

export class ErroNaTela extends Component<Props, { erro: Error | null }> {
  state = { erro: null as Error | null };

  static getDerivedStateFromError(erro: unknown): { erro: Error } {
    return { erro: erro instanceof Error ? erro : new Error(String(erro)) };
  }

  render() {
    const { erro } = this.state;
    if (!erro) return this.props.children;
    const { dataFile } = this.props;
    return (
      <div className="erro-tela">
        <div className="card" role="alert">
          <h1>Algo deu errado ao mostrar a página</h1>
          <p>
            O seu progresso está em{' '}
            {dataFile ? <code className="inline-code">{dataFile}</code> : <><code className="inline-code">data/progress.json</code> (ou no caminho de <code className="inline-code">TRILHA_DATA</code>)</>}.
            As cópias de segurança ficam na mesma pasta: <code className="inline-code">progress.v1.bak.json</code> e{' '}
            <code className="inline-code">progress.antes-*.json</code>.
          </p>
          <p className="muted small mono">{erro.message}</p>
          <div className="row"><button className="btn primary" onClick={() => window.location.reload()}>Recarregar</button></div>
        </div>
      </div>
    );
  }
}
