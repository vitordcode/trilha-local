import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { ErroNaTela } from './ui/ErroNaTela.tsx';
import './styles/base.css';
import './styles/layout.css';

// ErroNaTela aqui fora é a última rede (um erro no próprio TrilhaProvider); a de dentro, no App, sabe o arquivo do progresso.
createRoot(document.getElementById('root')!).render(<StrictMode><ErroNaTela><App /></ErroNaTela></StrictMode>);
