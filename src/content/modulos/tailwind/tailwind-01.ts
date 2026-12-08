// Conferido em 2026-12-07: Tailwind CSS 4.3 (o 4.3.5 do projeto) na documentação do tailwindcss.com pelo Context7
// (/tailwindlabs/tailwindcss.com; o Context7 serve a documentação atual, sem uma 4.3 separada): Styling with utility
// classes, Detecting classes in source files (classe montada em pedaços não gera CSS; mapear a prop para classes
// inteiras), Preflight, padding e margin (--spacing: 0.25rem; space-y e as limitações dele com flex-wrap e grid), gap,
// max-width (a escala de containers), Responsive design (sm 40rem, md 48rem, lg 64rem, xl 80rem, 2xl 96rem; mobile
// first; max-*), Hover, focus, and other states (group-hover, focus-visible, disabled), Upgrade guide (o hover dentro
// de @media (hover: hover); o tailwind.config.js não é mais lido sozinho), Adding custom styles (valores arbitrários,
// o _ no lugar do espaço, o atalho bg-(--var)) e Installing with Vite (npm install tailwindcss @tailwindcss/vite, o
// plugin tailwindcss() e o @import "tailwindcss"). O vite.config.js do template react do Vite 8 conferido no
// create-vite (plugins: [react()]). Os valores do tema conferidos no tailwindcss/theme.css e o reset no
// tailwindcss/preflight.css do node_modules.
// Conferido no Chromium do verificador (playwright-core 1.65.2), pela montagem da tela, com o Tailwind 4.3.5:
// - p-4 dá 16 px, p-13 dá 52, p-2.5 dá 10 e mt-0.5 dá 2; text-lg dá 18 px com linha de 28, text-xs 12 com 16;
//   font-semibold 600; rounded 4 px, rounded-lg 8; max-w-3xl 768 px e max-w-md 448, centralizados com mx-auto;
//   w-3xl é 768 px fixos (a 390 px a página vaza); w-64 é 256 px;
// - p-2 p-4 e p-4 p-2 dão 16 px; p-4 px-2 e px-2 p-4 dão 16 em cima e 8 dos lados (a ordem do CSS gerado decide);
// - space-y-4 põe 16 px de margin-bottom em todos os filhos menos o último;
// - border sem cor fica na cor do texto; só border-slate-200 deixa a borda com 0 px (o reset é border: 0 solid);
// - o reset: h1 com 16 px, peso 400 e margem 0; body sem margem, preto (rgb(0, 0, 0)), linha de 24 px; botão sem
//   fundo, sem borda, sem padding e com cursor default; list-disc pl-5 devolve os marcadores;
// - bg-§{cor}-100 com cor = 'emerald' só pinta se bg-emerald-100 aparece inteira em outro lugar do código;
// - as cores calculadas vêm em oklch() (a tabela PALETA abaixo); bg-teal-600/50 vira oklab(… / 0.5);
// - hidden md:block: none a 390 e block a 800; flex-col sm:flex-row: column a 639 e row a 640;
// - grid-cols-[12rem 1fr] (com espaço) não gera nada; grid-cols-[12rem_1fr] dá 192px e o resto; w-[420px] vaza a
//   390; bg-(--minha-cor) usa a variável;
// - flex sem items-center estica os itens: o texto de um h1 text-xl fica 4 px acima do texto de um botão py-2 text-sm;
// - flex-1 truncate num item de flex corta com reticências; dentro de um div flex-1 sem min-w-0, o texto empurra o
//   botão para fora da linha;
// - uma regra comum depois do @import (h1 { color: … } ou .x { padding: 0 }) vence o utilitário no mesmo elemento,
//   porque os utilitários ficam em @layer utilities;
// - matchMedia('(hover: hover)') é true no Chromium sem cabeça; o userEvent.hover dispara os eventos, mas não liga o
//   :hover do CSS; o CSS gerado tem .hover\:bg-teal-800:hover dentro de @media (hover: hover) e o group-hover como
//   :is(:where(.group):hover .group-hover\:…); trocar ':hover' por ':is(:hover, [data-trilha-hover])' no selectorText
//   das regras (e marcar o elemento e os de fora dele) aplica o hover, o group-hover e o :hover do CSS comum, e voltar o
//   texto original desfaz;
// - focus() aplica focus: e focus-visible: (num campo de texto e num botão, também depois de um userEvent.click); um
//   campo sem classe com foco mostra outline auto 1px; disabled:opacity-50 disabled:cursor-not-allowed num botão
//   disabled dão 0.5 e not-allowed;
// - max-md:grid-cols-1 gera @media (width < 48rem), que vale a 390 e deixa de valer a 1280;
// - grid gap-3 sem grid-cols-*: a coluna automática cresce até caber um título com truncate (a 390 px, o <li> vai até
//   737 px); grid-cols-1 (minmax(0, 1fr)) prende a coluna na largura da lista;
// - um cartão w-80 num <main>: flex items-center justify-center sem altura o deixa no topo; flex min-h-screen flex-col
//   justify-center o deixa encostado à esquerda; flex min-h-screen items-center justify-center o centraliza (min-h-screen
//   dá 100vh);
// - class no lugar de className: o Tailwind acha a classe no texto e a tela pinta, e o React avisa no console
//   "Invalid DOM property `class`. Did you mean `className`?".
import { c, defineModule } from '../../helpers.ts';
import { twdoc } from '../../refs.ts';

const R = {
  // Lição 1
  utilitarios: twdoc('styling-with-utility-classes', 'Styling with utility classes'),
  deteccao: twdoc('detecting-classes-in-source-files', 'Detecting classes in source files'),
  preflight: twdoc('preflight', 'Preflight'),
  padding: twdoc('padding', 'padding'),
  margin: twdoc('margin', 'margin'),
  fontSize: twdoc('font-size', 'font-size'),
  fontWeight: twdoc('font-weight', 'font-weight'),
  cor: twdoc('color', 'color'),
  fundo: twdoc('background-color', 'background-color'),
  cores: twdoc('colors', 'Colors'),
  bordaLargura: twdoc('border-width', 'border-width'),
  bordaCor: twdoc('border-color', 'border-color'),
  raio: twdoc('border-radius', 'border-radius'),
  sombra: twdoc('box-shadow', 'box-shadow'),
  marcadores: twdoc('list-style-type', 'list-style-type'),
  // Lição 2
  display: twdoc('display', 'display'),
  flex: twdoc('flex', 'flex'),
  direcao: twdoc('flex-direction', 'flex-direction'),
  alinhar: twdoc('align-items', 'align-items'),
  justificar: twdoc('justify-content', 'justify-content'),
  gap: twdoc('gap', 'gap'),
  colunas: twdoc('grid-template-columns', 'grid-template-columns'),
  coluna: twdoc('grid-column', 'grid-column'),
  larguraMax: twdoc('max-width', 'max-width'),
  largura: twdoc('width', 'width'),
  larguraMin: twdoc('min-width', 'min-width'),
  encolher: twdoc('flex-shrink', 'flex-shrink'),
  cortar: twdoc('text-overflow', 'text-overflow (truncate)'),
  // Lição 3
  responsivo: twdoc('responsive-design', 'Responsive design'),
  estados: twdoc('hover-focus-and-other-states', 'Hover, focus, and other states'),
  opacidade: twdoc('opacity', 'opacity'),
  cursor: twdoc('cursor', 'cursor'),
  contorno: twdoc('outline-width', 'outline-width'),
  contornoCor: twdoc('outline-color', 'outline-color'),
  contornoAfastado: twdoc('outline-offset', 'outline-offset'),
  riscado: twdoc('text-decoration-line', 'text-decoration-line'),
  // Lição 4
  vite: twdoc('installation/using-vite', 'Installing Tailwind CSS with Vite'),
  editor: twdoc('editor-setup', 'Editor setup'),
  custom: twdoc('adding-custom-styles', 'Adding custom styles'),
  atualizar: twdoc('upgrade-guide', 'Upgrade guide'),
  tema: twdoc('theme', 'Theme variables'),
};

// ─────────────────────────── Arquivos das telas ───────────────────────────

// O main.jsx do template do Vite, sem tirar nem pôr (somente leitura em toda tela).
const MAIN = `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
`;
const INDEX_HTML = '<div id="root"></div>\n';
// O index.css das telas: só o Tailwind (somente leitura). O estilo vem todo das classes.
const INDEX_CSS = c`/* O Tailwind inteiro: o reset e os utilitários das classes que os
   componentes usam. O estilo da tela vem todo das classes. */
@import "tailwindcss";
`;

type Arquivo = { nome: string; starter: string; solucao: string; somenteLeitura?: boolean };
const pronto = (nome: string, codigo: string): Arquivo => ({ nome, starter: codigo, solucao: codigo, somenteLeitura: true });
// Os arquivos que o aluno edita primeiro (a primeira aba é a que abre), depois os prontos do projeto do Vite.
const projeto = (...doAluno: Arquivo[]): Arquivo[] => [
  ...doAluno,
  pronto('index.css', INDEX_CSS),
  pronto('main.jsx', MAIN),
  pronto('index.html', INDEX_HTML),
];

// As cores calculadas da paleta do Tailwind 4.3.5 (getComputedStyle no Chromium), as que as telas usam e as vizinhas:
// os testes comparam com elas e dizem o nome da cor que acharam.
const PALETA: Record<string, string> = {
  'slate-50': 'oklch(0.984 0.003 247.858)', 'slate-100': 'oklch(0.968 0.007 247.896)',
  'slate-200': 'oklch(0.929 0.013 255.508)', 'slate-300': 'oklch(0.869 0.022 252.894)',
  'slate-400': 'oklch(0.704 0.04 256.788)', 'slate-500': 'oklch(0.554 0.046 257.417)',
  'slate-600': 'oklch(0.446 0.043 257.281)', 'slate-700': 'oklch(0.372 0.044 257.287)',
  'slate-800': 'oklch(0.279 0.041 260.031)', 'slate-900': 'oklch(0.208 0.042 265.755)',
  'gray-100': 'oklch(0.967 0.003 264.542)', 'gray-200': 'oklch(0.928 0.006 264.531)',
  'gray-300': 'oklch(0.872 0.01 258.338)', 'gray-400': 'oklch(0.707 0.022 261.325)',
  'gray-500': 'oklch(0.551 0.027 264.364)', 'gray-600': 'oklch(0.446 0.03 256.802)',
  'gray-700': 'oklch(0.373 0.034 259.733)', 'gray-900': 'oklch(0.21 0.034 264.665)',
  'teal-50': 'oklch(0.984 0.014 180.72)', 'teal-100': 'oklch(0.953 0.051 180.801)',
  'teal-200': 'oklch(0.91 0.096 180.426)', 'teal-500': 'oklch(0.704 0.14 182.503)',
  'teal-600': 'oklch(0.6 0.118 184.704)', 'teal-700': 'oklch(0.511 0.096 186.391)',
  'teal-800': 'oklch(0.437 0.078 188.216)', 'teal-900': 'oklch(0.386 0.063 188.416)',
  'emerald-50': 'oklch(0.979 0.021 166.113)', 'emerald-100': 'oklch(0.95 0.052 163.051)',
  'emerald-200': 'oklch(0.905 0.093 164.15)', 'emerald-700': 'oklch(0.508 0.118 165.612)',
  'emerald-800': 'oklch(0.432 0.095 166.913)', 'emerald-900': 'oklch(0.378 0.077 168.94)',
  'sky-50': 'oklch(0.977 0.013 236.62)', 'sky-100': 'oklch(0.951 0.026 236.824)',
  'sky-200': 'oklch(0.901 0.058 230.902)', 'sky-700': 'oklch(0.5 0.134 242.749)',
  'sky-800': 'oklch(0.443 0.11 240.79)', 'sky-900': 'oklch(0.391 0.09 240.876)',
  'violet-50': 'oklch(0.969 0.016 293.756)', 'violet-100': 'oklch(0.943 0.029 294.588)',
  'violet-200': 'oklch(0.894 0.057 293.283)', 'violet-700': 'oklch(0.491 0.27 292.581)',
  'violet-800': 'oklch(0.432 0.232 292.759)', 'violet-900': 'oklch(0.38 0.189 293.745)',
};

// Trecho dos testes de toda tela: o texto, as medidas, o nome das cores e as classes que ficaram sem CSS.
const BASE = c`const texto = (el) => el.textContent.replace(/\s+/g, ' ').trim();
const px = (el, prop) => parseFloat(css(el, prop)) || 0;
// O nome de uma cor calculada, para a mensagem: o Tailwind 4 define as cores em oklch().
const PALETA = ${JSON.stringify(PALETA)};
const nomeDaCor = (v) => {
  if (v === 'rgba(0, 0, 0, 0)') return 'transparente (sem cor)';
  if (v === 'rgb(255, 255, 255)') return 'white';
  if (v === 'rgb(0, 0, 0)') return 'preto (a cor padrão)';
  return Object.keys(PALETA).find((k) => PALETA[k] === v) ?? v;
};
// As classes do elemento que nenhuma regra do CSS gerado cita: o Tailwind não achou o nome inteiro no código (uma
// classe montada em pedaços, como bg-§{cor}-100) ou o nome não existe.
const semCss = (el) => {
  const seletores = [];
  const andar = (lista) => {
    for (const r of lista) {
      if (r.selectorText) seletores.push(r.selectorText);
      if (r.cssRules) andar(r.cssRules);
    }
  };
  for (const folha of document.styleSheets) andar(folha.cssRules);
  return [...el.classList].filter((classe) => {
    const nome = '.' + CSS.escape(classe);
    return !seletores.some((s) => s.split(nome).slice(1).some((resto) => !/^[\w-]/.test(resto)));
  });
};`;

// Trecho dos testes: o estilo vem dos utilitários. Um style={{…}}, uma tag <style> ou um valor entre colchetes
// desenham igual, e o estilo calculado não os separa dos utilitários; a página desenhada, sim.
const SO_UTILITARIOS = c`// Só utilitários: um style={{…}}, uma tag <style> ou um valor entre colchetes (p-[16px]) desenham igual, mas pulam
// a escala do Tailwind, que é o assunto aqui. A página mostra os três: o atributo style, o elemento <style> e a classe
// com colchetes (ou com parênteses, como bg-(--cor)).
const atalho = () => {
  const tag = (el) => '<' + el.tagName.toLowerCase() + '>';
  const comStyle = $('#root [style]');
  if (comStyle) return 'o ' + tag(comStyle) + ' tem um atributo style (o style={{…}} do JSX): o estilo inline até desenha igual, mas o exercício é fazer com os utilitários do Tailwind, no className';
  if ($('#root style')) return 'a página tem uma tag <style>: aqui, o estilo vem só dos utilitários do Tailwind, no className';
  for (const el of $$('#root *')) {
    const arb = [...el.classList].find((k) => /[[(]/.test(k));
    if (arb) return 'o ' + tag(el) + ' tem a classe ' + arb + ', um valor (ou uma variante) arbitrário, entre colchetes ou parênteses: nestas telas, as medidas, as cores e os estados vêm da escala e dos prefixos do Tailwind (as tabelas da teoria). O valor arbitrário fica para quando a escala não tem a medida, assunto da lição opcional';
  }
  return '';
};
// Um class (o nome do HTML) no lugar de className também pinta a tela, porque o Tailwind acha a classe no texto, mas o
// React avisa no console. errosDoConsole() devolve as linhas de "Erros" até agora: a página certa não deixa nenhuma.
const avisoNoConsole = () => {
  const linha = errosDoConsole()[0];
  if (!linha) return '';
  const m = /Invalid DOM property ´(\w+)´\. Did you mean ´(\w+)´\?/.exec(linha);
  if (m) return 'o React avisou no console: "' + m[0] + '". No JSX, o atributo é ' + m[2] + ', e não ' + m[1] + ' como no HTML';
  return 'o console tem um erro: "' + linha.slice(0, 160) + '". A página certa não deixa nada em Erros';
};`;

// Trecho dos testes: o hover. O emHover e o semHover do harness simulam o :hover do CSS (o mouse dos testes não o
// liga); o hover: do Tailwind 4 fica dentro de @media (hover: hover), que nem eles ligam num aparelho sem mouse.
const HOVER = c`const semMouse = 'este navegador diz que não tem mouse (a media query hover: hover não vale), e o hover: do Tailwind 4 só vale onde há mouse: rode os testes num computador com mouse';
// As transições que acabaram de começar (um transition-colors, um transition-opacity) pulam para o fim: o teste lê o
// valor final, e não o do meio do caminho.
const parado = (el) => {
  for (const a of el.getAnimations()) if (a instanceof CSSTransition) a.finish();
  return el;
};`;

// Trecho dos testes: mobile first, pelo CSS gerado.
const MOBILE_FIRST = c`// Mobile first: as @media do CSS gerado que valem na largura estreita e deixam de valer na larga são de um max-*:
// (max-md:, max-lg:), o desktop first. Uma @media dentro de outra (md:max-lg: gera as duas) só vale quando a de fora
// também vale: cada uma leva as condições das que estão em volta dela. Devolve as classes delas, sem o escape do CSS.
const desligamAoAlargar = async (estreita, larga) => {
  const medias = [];
  const andar = (lista, conds) => {
    for (const r of lista) {
      const aqui = r instanceof CSSMediaRule ? [...conds, r.media.mediaText] : conds;
      if (r instanceof CSSMediaRule) medias.push([r, aqui]);
      if (r.cssRules) andar(r.cssRules, aqui);
    }
  };
  for (const folha of document.styleSheets) andar(folha.cssRules, []);
  const vale = (conds) => conds.every((m) => matchMedia(m).matches);
  await largura(estreita);
  const antes = medias.map(([, conds]) => vale(conds));
  await largura(larga);
  const seletores = (r) => (r.selectorText ? [r.selectorText] : [...(r.cssRules ?? [])].flatMap(seletores));
  return medias
    .filter(([, conds], i) => antes[i] && !vale(conds))
    .flatMap(([m]) => seletores(m).map((s) => s.replace(/^\./, '').replace(/\\(.)/g, '$1')));
};`;

// Trecho dos testes: os elementos agrupados em linhas pela faixa vertical que cruzam.
const LINHAS = c`const porLinha = (els) => {
  const linhas = [];
  for (const el of [...els].sort((a, b) => rect(a).top - rect(b).top)) {
    const atual = linhas[linhas.length - 1];
    if (atual && rect(el).top < Math.max(...atual.map((x) => rect(x).bottom)) - 1) atual.push(el);
    else linhas.push([el]);
  }
  return linhas.map((l) => l.sort((a, b) => rect(a).left - rect(b).left));
};
// As bordas de dentro de um elemento (sem o padding e a borda dele).
const dentro = (el) => {
  const r = el.getBoundingClientRect();
  return { left: r.left + px(el, 'padding-left') + px(el, 'border-left-width'), right: r.right - px(el, 'padding-right') - px(el, 'border-right-width') };
};`;

// O centro vertical do texto de um elemento (a caixa das letras, e não a do elemento esticado).
const CENTRO = c`const centroDoTexto = (el) => {
  const r = document.createRange();
  r.selectNodeContents(el);
  const b = r.getBoundingClientRect();
  return b.top + b.height / 2;
};
// Por que o texto dos itens não ficou na mesma altura: o alinhamento de cada item do flex (ou do grid) pai, que vem do
// align-self do item ou do align-items do pai.
const semCentro = (pai, els) => {
  const al = els.map((el) => {
    let item = el;
    while (item.parentElement && item.parentElement !== pai) item = item.parentElement;
    const s = css(item, 'align-self');
    return s === 'auto' ? css(pai, 'align-items') : s;
  });
  const v = al.find((x) => x !== 'center') ?? 'center';
  if (v.includes('baseline')) return 'com items-baseline, o flex alinha o pé das letras (a linha de base) dos itens, e não o centro: com textos de tamanhos diferentes, o centro de cada um fica numa altura. items-center alinha o centro';
  if (v.includes('start')) return 'com items-start, os itens ficam encostados no topo da linha, e o mais baixo não desce até o meio. items-center centraliza os dois na vertical';
  if (v.includes('end')) return 'com items-end, os itens ficam encostados embaixo, e o mais baixo não sobe até o meio. items-center centraliza os dois na vertical';
  if (v === 'normal' || v === 'stretch') return 'sem items-center, o flex estica os itens até a altura da linha, e o texto de cada um encosta no topo da caixa dele. items-center centraliza os dois na vertical';
  return 'items-center centraliza os dois na vertical';
};`;

// ── Lição 1, tela: o cartão de tarefa ──
const CARTAO_APP = c`import CartaoDeTarefa from './CartaoDeTarefa';

export default function App() {
  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <h1 className="mb-4 text-2xl font-bold text-slate-900">Hoje</h1>
      <ul className="space-y-3">
        <CartaoDeTarefa titulo="Pagar a conta de luz" lista="Casa" prazo="hoje" />
        <CartaoDeTarefa titulo="Responder o e-mail da Ana" lista="Trabalho" prazo="amanhã" />
        <CartaoDeTarefa titulo="Estudar os utilitários" lista="Estudos" prazo="sexta" />
      </ul>
    </main>
  );
}
`;

// ── Lição 1, tela: a etiqueta com a cor da lista ──
const ETIQUETA_APP = c`import Etiqueta from './Etiqueta';

export default function App() {
  return (
    <main className="p-6">
      <h1 className="mb-4 text-2xl font-bold text-slate-900">Tarefas por lista</h1>
      <ul className="space-y-3 text-slate-700">
        <li>Pagar a conta de luz <Etiqueta cor="verde">Casa</Etiqueta></li>
        <li>Responder o e-mail da Ana <Etiqueta cor="azul">Trabalho</Etiqueta></li>
        <li>Estudar os utilitários <Etiqueta cor="roxo">Estudos</Etiqueta></li>
        <li>Comprar pão <Etiqueta>Mercado</Etiqueta></li>
      </ul>
    </main>
  );
}
`;

// ── Lição 2, tela: a barra de topo ──
const TOPO_APP = c`import Topo from './Topo';

export default function App() {
  return (
    <>
      <Topo />
      <main className="p-4 text-slate-700">
        <p>Nenhuma tarefa por enquanto.</p>
      </main>
    </>
  );
}
`;

// ── Lição 2, tela: a coluna central e as linhas ──
const LINHAS_DADOS = c`// As tarefas do app: por enquanto, uma lista fixa.
export const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', prazo: 'hoje' },
  { id: 2, titulo: 'Responder o e-mail da Ana sobre a reunião de planejamento do trimestre', prazo: 'amanhã' },
  { id: 3, titulo: 'Comprar pão', prazo: 'sexta' },
  { id: 4, titulo: 'Estudar flex e grid', prazo: 'sábado' },
];
`;

// ── Lição 3, tela: o painel responsivo ──
const PAINEL_DADOS = c`// As listas do app: por enquanto, uma lista fixa.
export const listas = [
  { id: 'casa', nome: 'Casa', abertas: 4 },
  { id: 'trabalho', nome: 'Trabalho', abertas: 7 },
  { id: 'estudos', nome: 'Estudos', abertas: 2 },
  { id: 'mercado', nome: 'Mercado', abertas: 5 },
  { id: 'saude', nome: 'Saúde', abertas: 1 },
  { id: 'viagem', nome: 'Viagem', abertas: 3 },
];
`;
const PAINEL_APP = c`import Painel from './Painel';
import { listas } from './dados';

export default function App() {
  return (
    <main className="min-h-screen bg-slate-100 p-4">
      <Painel listas={listas} />
    </main>
  );
}
`;

// ── Lição 3, tela: o app de tarefas ──
const APP_DADOS = c`// As tarefas do app: por enquanto, uma lista fixa.
export const tarefas = [
  { id: 1, titulo: 'Pagar a conta de luz', lista: 'Casa', feita: false },
  { id: 2, titulo: 'Comprar pão', lista: 'Mercado', feita: true },
  { id: 3, titulo: 'Responder o e-mail da Ana', lista: 'Trabalho', feita: false },
  { id: 4, titulo: 'Estudar os estados do Tailwind', lista: 'Estudos', feita: true },
];
`;
const APP_APP = c`import FormNovaTarefa from './FormNovaTarefa';
import CartaoDeTarefa from './CartaoDeTarefa';
import { tarefas } from './dados';

export default function App() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4">
      <h1 className="text-2xl font-bold text-slate-900">Tarefas</h1>
      <FormNovaTarefa />
      <ul className="grid gap-3 md:grid-cols-2">
        {tarefas.map((t) => (
          <CartaoDeTarefa key={t.id} titulo={t.titulo} lista={t.lista} feita={t.feita} />
        ))}
      </ul>
    </main>
  );
}
`;

export default defineModule({
  id: 'tailwind-01', num: 1, tecnologia: 'tailwind',
  title: 'Utilitários, layout e responsivo',
  summary: 'Estilizar direto no JSX com classes utilitárias, inclusive em telas diferentes e em hover e foco.',
  goals: [
    c`Estilizar componentes com os utilitários de espaçamento, tipografia, cor, borda e cantos, lendo cada classe como o CSS que ela gera (´p-4´ é 16 px de padding) e escrevendo sempre a classe inteira`,
    c`Montar layouts com ´flex´, ´grid´, ´gap-*´, ´max-w-*´ e ´mx-auto´, e cortar com ´truncate´ o texto que não cabe numa linha`,
    c`Adaptar a tela do celular ao desktop com ´sm:´, ´md:´ e ´lg:´, a partir do mobile first, e marcar estados com ´hover:´, ´focus:´, ´focus-visible:´, ´disabled:´ e ´group-hover:´`,
    c`Escolher classes por prop com um objeto de classes inteiras, e saber quando um valor arbitrário (´w-[420px]´) ou o CSS comum resolvem melhor`,
  ],
  lessons: [
    // ─────────────────────────────── Lição 1 ───────────────────────────────
    {
      id: 'tailwind-01-l1', title: 'Utilitários: espaçamento, tipografia e cores', minutes: 40,
      refs: [R.utilitarios(), R.preflight(), R.padding(), R.cores(), R.deteccao('Dynamic class names')],
      theory: c`
Até aqui, o estilo morava num arquivo CSS, em classes que você mesmo inventava (´.cartao´, ´.topo´), e o JSX só citava os nomes. Com o Tailwind, ele fica no próprio JSX: cada classe é um **utilitário** pronto, que faz uma coisa só, e você combina vários no ´className´.

´´´jsx
export default function Resumo() {
  return (
    <p className="rounded-lg bg-slate-100 p-4 text-sm text-slate-700">
      Você tem 3 tarefas para hoje.
    </p>
  );
}
´´´

Da esquerda para a direita: cantos arredondados de 8 px, fundo cinza-claro, 16 px de espaço por dentro, texto de 14 px num cinza-escuro. Nenhuma linha de CSS escrita à mão.

### De onde vem o CSS

- O ´index.css´ tem uma linha só: ´@import "tailwindcss";´.
- Na montagem, o Tailwind lê os seus arquivos **como texto**, acha os nomes de classe que conhece e gera o CSS só deles. Aqui, a montagem é no servidor da trilha; no seu projeto, é o plugin do Vite (a lição opcional mostra como instalar).
- Nas telas deste módulo, o ´index.css´ é só essa linha, e fica somente leitura: o estilo todo vem das classes.
- No DevTools, a aba Styles mostra a regra gerada, ´.p-4 { padding: calc(var(--spacing) * 4) }´, e a Computed mostra o valor final, ´padding-top: 16px´. É esse valor calculado que os testes leem.

### O reset: tudo começa do zero

O ´@import "tailwindcss"´ traz também o Preflight, um reset que tira o que o navegador põe por conta própria:

- a margem de tudo: do ´<body>´, dos títulos, dos parágrafos e das listas;
- o tamanho e o negrito dos títulos: um ´<h1>´ fica do tamanho do texto em volta;
- os marcadores das listas;
- o fundo e a borda de botões e campos, que herdam a fonte e a cor da página.

Então um ´<h1>´ sem classe parece um parágrafo comum. Tudo o que aparece vem de uma classe sua: ´text-2xl font-bold´ no título, ´list-disc pl-5´ para os marcadores voltarem (com o recuo que o reset tirou).

### Espaçamento: a escala de 4 em 4 px

| Classe | Gera | Com a fonte padrão |
|---|---|---|
| ´p-4´ | ´padding´ nos quatro lados | 16 px |
| ´px-6´ | ´padding-inline´: esquerda e direita | 24 px |
| ´py-2´ | ´padding-block´: em cima e embaixo | 8 px |
| ´pt-1´, ´pr-1´, ´pb-1´, ´pl-1´ | um lado só (top, right, bottom, left) | 4 px |
| ´m-4´, ´mx-2´, ´mt-1´… | ´margin´, com os mesmos sufixos | |
| ´mx-auto´ | margem automática dos dois lados | centraliza um bloco mais estreito que o pai |

- O número multiplica ´--spacing´, que vale ´0.25rem´: ´p-4´ é ´calc(var(--spacing) * 4)´, ou 1rem, 16 px com a fonte padrão do navegador. Qualquer número inteiro serve (´p-13´ dá 52 px), e os meios também (´p-2.5´ dá 10 px).
- Duas classes que mexem na mesma propriedade não se resolvem pela ordem do ´className´: vale a que vem depois **no CSS gerado**, e o Tailwind ordena esse CSS sozinho. ´p-4 px-2´ e ´px-2 p-4´ dão o mesmo, 16 px em cima e embaixo e 8 dos lados, porque a regra do ´px-2´ vem depois da do ´p-4´. Já ´p-2 p-4´ é um engano: fique com uma.

### Tipografia

| Classe | Tamanho | Altura da linha |
|---|---|---|
| ´text-xs´ | 12 px | 16 px |
| ´text-sm´ | 14 px | 20 px |
| ´text-base´ | 16 px | 24 px |
| ´text-lg´ | 18 px | 28 px |
| ´text-xl´ | 20 px | 28 px |
| ´text-2xl´ | 24 px | 32 px |
| ´text-3xl´ | 30 px | 36 px |

- O peso: ´font-medium´ (500), ´font-semibold´ (600) e ´font-bold´ (700).
- E mais: ´text-center´, ´uppercase´, ´line-through´ (riscado).

### Cores

- O prefixo diz onde: ´text-´ é a cor do texto, ´bg-´ é o fundo e ´border-´ é a cor da borda. Depois vêm a cor e o tom: ´bg-teal-600´, ´text-slate-500´.
- A paleta tem cinzas (´slate´, ´gray´, ´zinc´, ´neutral´, ´stone´, ´mauve´, ´olive´, ´mist´ e ´taupe´, cada um puxando de leve para um tom) e cores (de ´red´ e ´orange´ a ´violet´ e ´rose´), com tons de 50 (quase branco) a 950 (quase preto). Também há ´white´, ´black´ e ´transparent´.
- Uma barra muda a opacidade da cor: ´bg-teal-600/50´ é o mesmo verde-azulado com 50% de opacidade.
- As cores do Tailwind 4 são definidas em ´oklch()´, e é assim que o DevTools e os testes as mostram: o ´bg-teal-600´ calculado é ´oklch(0.6 0.118 184.704)´.

### Borda, cantos e sombra

- ´border´ desenha 1 px, sólida. Sem uma classe de cor, ela fica na cor do texto; a cor vem de ´border-slate-200´. A cor sozinha não desenha nada: sem ´border´, a borda tem 0 px. Há também ´border-2´ (2 px) e um lado só, como ´border-t´ ou ´border-l-4´.
- Os cantos: ´rounded-sm´ (4 px), ´rounded-md´ (6), ´rounded-lg´ (8), ´rounded-xl´ (12) e ´rounded-full´, uma pílula.
- A sombra, da menor para a maior: ´shadow-2xs´, ´shadow-xs´, ´shadow-sm´, ´shadow-md´, ´shadow-lg´, ´shadow-xl´ e ´shadow-2xl´.

### A classe precisa aparecer inteira

O Tailwind lê o código sem rodar, como texto: ele só gera a classe que aparece **inteira** em algum arquivo. Uma classe montada em pedaços não existe para ele, mesmo que o JavaScript a monte certinho:

´´´jsx
// ✗ com <Botao cor="red">, bg-red-600 só existe quando o JavaScript roda:
// o Tailwind não acha a classe em lugar nenhum, e o botão fica sem fundo
function Botao({ cor, children }) {
  return <button className={´px-4 py-2 text-white bg-§{cor}-600´}>{children}</button>;
}
´´´

O jeito é escrever as classes inteiras e deixar a prop só escolher entre elas:

´´´jsx
// ✓ cada variante com as classes inteiras; a prop escolhe a entrada
const VARIANTES = {
  primario: 'bg-indigo-600 text-white',
  perigo: 'bg-red-600 text-white',
};

function Botao({ variante = 'primario', children }) {
  return <button className={´px-4 py-2 §{VARIANTES[variante]}´}>{children}</button>;
}
´´´

- Juntar classes inteiras numa string (´px-4 py-2 §{VARIANTES[variante]}´) não tem problema: o que não pode é cortar o **nome** de uma classe.
- Um ternário com as duas classes inteiras também serve: ´className={ativo ? 'bg-indigo-600' : 'bg-white'}´.
- A classe em pedaços às vezes parece funcionar: se ´bg-red-600´ aparece inteira em outro arquivo, o CSS dela existe, e o botão fica vermelho por acaso. No dia em que esse outro lugar mudar, a cor some.
`,
      exercises: [
        { id: 'tailwind-01-l1-x1', type: 'exemplo', nivel: 1, stack: 'react', tailwind: true,
          refs: [R.utilitarios(), R.padding(), R.fontSize(), R.raio()],
          prompt: c`Um cartão de perfil feito só com utilitários. Leia as classes do ´Perfil.jsx´ com as tabelas da teoria e confira na prévia: ´p-6´ são 24 px por dentro, ´mt-2´ são 8 px acima, ´text-xl´ tem 20 px. O último título do cartão só tem uma margem, e por isso fica com o tamanho e o peso do texto.`,
          tela: [
            { nome: 'Perfil.jsx', codigo: c`// Cada classe faz uma coisa só. Com as tabelas da teoria:
// p-6 = 24 px por dentro, mt-2 = 8 px acima, text-xl = 20 px, rounded-xl = 12 px
export default function Perfil({ nome, cargo, tarefas }) {
  return (
    <article className="mb-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900">{nome}</h2>
      <p className="mt-2 text-slate-600">{cargo}</p>
      <p className="mt-4 rounded-lg bg-teal-50 px-4 py-2 text-teal-800">
        <strong className="font-semibold">{tarefas}</strong> tarefas abertas
      </p>
      <h3 className="mt-4">Este h3 só tem margem: o reset deixa o tamanho e o peso do texto</h3>
    </article>
  );
}
` },
            { nome: 'App.jsx', codigo: c`import Perfil from './Perfil';

export default function App() {
  return (
    <main className="min-h-screen bg-slate-100 p-8">
      {/* Sem as classes, este h1 teria o tamanho do texto: o reset tira o tamanho dos títulos */}
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Equipe</h1>
      <Perfil nome="Ana Souza" cargo="Desenvolvedora front-end" tarefas={4} />
      <Perfil nome="Bruno Lima" cargo="Designer" tarefas={0} />
    </main>
  );
}
` },
            { nome: 'index.css', codigo: '@import "tailwindcss";\n' },
            { nome: 'main.jsx', codigo: MAIN },
            { nome: 'index.html', codigo: INDEX_HTML },
          ],
          explain: c`O ´index.css´ só traz o Tailwind; o resto vem das classes. No cartão, ´border border-slate-200´ são duas classes: a largura (1 px) e a cor. ´px-4 py-2´ dá 16 px dos lados e 8 em cima e embaixo; ´mt-2´ e ´mt-4´ são as margens de 8 e 16 px que separam as linhas. O ´<h1>´ do ´App´ e o ´<h2>´ do cartão só são grandes e em negrito por causa de ´text-2xl font-bold´ e ´text-xl font-bold´; o ´<h3>´ do fim, sem essas classes, fica igual ao texto: é o reset.` },

        { id: 'tailwind-01-l1-q1', type: 'quiz', nivel: 1, lang: 'jsx',
          refs: [R.padding()],
          q: 'Que espaço o botão tem por dentro?',
          code: c`<button className="rounded-md bg-teal-600 px-6 py-2 text-white">
  Salvar
</button>`,
          options: [
            '24 px em cima e embaixo, e 8 px à esquerda e à direita',
            '6 px à esquerda e à direita, e 2 px em cima e embaixo',
            '24 px à esquerda e à direita, 8 px em cima e embaixo',
            '24 px nos quatro lados: o px-6 toma o lugar do py-2',
          ],
          answer: 2,
          explain: c`´px´ é o padding dos lados (´padding-inline´), e ´py´, o de cima e de baixo (´padding-block´). O número multiplica 4 px: ´px-6´ dá 24 px, e ´py-2´ dá 8. As duas classes mexem em lados diferentes, então uma não ocupa o lugar da outra. E o número não é a medida em px: é quantas vezes o ´--spacing´, de 0.25rem.` },

        { id: 'tailwind-01-l1-q2', type: 'quiz', nivel: 2, lang: 'jsx',
          refs: [R.preflight(), R.marcadores()],
          q: 'Com o `@import "tailwindcss"` no `index.css`, como aparecem o título e a lista deste componente?',
          code: c`export default function Compras() {
  return (
    <section>
      <h1>Mercado</h1>
      <ul>
        <li>Pão</li>
        <li>Leite</li>
      </ul>
    </section>
  );
}`,
          options: [
            'Como num navegador sem Tailwind: o título grande e em negrito, e a lista com marcadores',
            'O título do tamanho do texto, sem negrito, e a lista sem marcadores e sem recuo',
            'Nada aparece: sem nenhuma classe do Tailwind, o React não desenha o componente',
            'O título grande, porque o h1 é do HTML, e a lista sem marcadores, porque é estilo',
          ],
          answer: 1,
          explain: c`O ´@import "tailwindcss"´ traz o Preflight, o reset: os títulos ficam com ´font-size: inherit´ e ´font-weight: inherit´, as listas com ´list-style: none´, e margem e padding saem de tudo. O componente aparece, só que sem o estilo que o navegador punha. Para o título, ´text-2xl font-bold´; para os marcadores, ´list-disc´, com um ´pl-5´ para o recuo que o reset tirou.` },

        { id: 'tailwind-01-l1-g1', type: 'lacuna', nivel: 2, lang: 'jsx',
          refs: [R.raio(), R.padding(), R.fontSize(), R.fontWeight()],
          prompt: 'Complete as classes do aviso, com as medidas do "o que se espera".',
          contexto: c`O aviso tem cantos de 8 px; por dentro, 16 px à esquerda e à direita (os 12 px de cima e de baixo já estão lá, no ´py-3´); o texto tem 14 px e peso 500. Cada lacuna é uma classe inteira do Tailwind, e o código preenchido monta sem erro.`,
          dicas: [
            'Use as tabelas da teoria: a do espaçamento (o número vezes 4 px), a da tipografia e a lista dos cantos. O `py-3` ao lado serve de modelo.',
            'Para a esquerda e a direita, o prefixo do padding é o que gera `padding-inline`; o número é a medida dividida por 4.',
            'O peso 500 é o mais leve dos três da teoria, antes do seminegrito. Os cantos de 8 px são um `rounded-` com um sufixo de tamanho.',
          ],
          code: c`export default function Aviso({ children }) {
  return (
    <p className="{{0}} border border-amber-300 bg-amber-50 {{1}} py-3 {{2}} {{3}} text-amber-900">
      {children}
    </p>
  );
}`,
          answers: [['rounded-lg'], ['px-4'], ['text-sm'], ['font-medium']],
          explain: c`´rounded-lg´ arredonda os cantos com 8 px. ´px-4´ é o padding dos lados: 4 × 4 = 16 px, ao lado do ´py-3´ (12 px em cima e embaixo). ´text-sm´ dá 14 px, com a linha de 20, e ´font-medium´ é o peso 500.` },

        { id: 'tailwind-01-l1-t1', type: 'tela', nivel: 2, stack: 'react', tailwind: true,
          refs: [R.padding(), R.bordaLargura(), R.bordaCor(), R.raio(), R.sombra(), R.fontSize(), R.cor()],
          prompt: c`O cartão de tarefa já mostra os dados, mas sem estilo nenhum. Estilize o ´CartaoDeTarefa.jsx´ com os utilitários do Tailwind, no ´className´ de cada parte, seguindo o desenho:

- o cartão (o ´<li>´): fundo branco, borda de 1 px na cor ´slate-200´, cantos de 8 px, 16 px de padding nos quatro lados e uma sombra pequena (´shadow-sm´);
- o título (o ´<h2>´): 18 px, seminegrito (peso 600), na cor ´slate-900´;
- a linha de baixo (o ´<p>´): 14 px, na cor ´slate-500´, com 4 px entre ela e o título.

As medidas estão em px: a classe de cada uma sai das tabelas da teoria.`,
          contexto: c`Os testes leem o estilo calculado de cada parte, o mesmo da aba Computed do DevTools: o fundo, a borda (largura, estilo e cor), os cantos, o padding e a sombra do cartão (a da ´shadow-sm´, e não outra da escala); o tamanho, o peso e a cor do título e da linha de baixo; e os 4 px entre o texto dos dois. As cores conferem com a paleta: o ´slate-200´ calculado, por exemplo, é ´oklch(0.929 0.013 255.508)´. E, na página, conferem que o estilo vem dos utilitários: nenhum atributo ´style´ (o ´style={{…}}´), nenhuma tag ´<style>´ e nenhuma classe com colchetes. Por fim, que o console da página fica sem avisos do React.`,
          dicas: [
            'Uma classe para cada coisa: no `<li>`, o fundo, a borda, a cor da borda, os cantos, o padding e a sombra são seis classes lado a lado no `className`.',
            'Divida cada medida por 4 para achar o número da classe de espaço. Os tamanhos de texto e os cantos estão nas tabelas da teoria, pela medida em px.',
            'A borda precisa de duas classes, uma para a largura e outra para a cor. Os 4 px entre o título e a linha de baixo são uma margem em cima da linha de baixo (ou embaixo do título).',
          ],
          arquivos: projeto(
            { nome: 'CartaoDeTarefa.jsx',
              starter: c`// O cartão de uma tarefa. Ele já mostra os dados: falta o estilo, com os
// utilitários do Tailwind no className de cada parte.
export default function CartaoDeTarefa({ titulo, lista, prazo }) {
  return (
    <li>
      <h2>{titulo}</h2>
      <p>
        {lista} · vence {prazo}
      </p>
    </li>
  );
}
`,
              solucao: c`export default function CartaoDeTarefa({ titulo, lista, prazo }) {
  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">{titulo}</h2>
      <p className="mt-1 text-sm text-slate-500">
        {lista} · vence {prazo}
      </p>
    </li>
  );
}
` },
            pronto('App.jsx', CARTAO_APP),
          ),
          tests: c`${BASE}
${SO_UTILITARIOS}
const cartoes = () => $$('#root li');
const partes = () => {
  const li = cartoes()[0];
  return { li, h2: li?.querySelector('h2'), p: li?.querySelector('p') };
};
const estrutura = 'não achei o cartão: o CartaoDeTarefa devolve um <li> com o título num <h2> e a linha de baixo num <p>, como no código inicial';
// As sombras da escala, como o navegador as calcula: o Tailwind 4 põe antes quatro camadas transparentes (as do ring e
// do inset), que a função sombra() tira.
const SOMBRAS = {
  'shadow-2xs': 'rgba(0, 0, 0, 0.05) 0px 1px 0px 0px',
  'shadow-xs': 'rgba(0, 0, 0, 0.05) 0px 1px 2px 0px',
  'shadow-sm': 'rgba(0, 0, 0, 0.1) 0px 1px 3px 0px, rgba(0, 0, 0, 0.1) 0px 1px 2px -1px',
  'shadow-md': 'rgba(0, 0, 0, 0.1) 0px 4px 6px -1px, rgba(0, 0, 0, 0.1) 0px 2px 4px -2px',
  'shadow-lg': 'rgba(0, 0, 0, 0.1) 0px 10px 15px -3px, rgba(0, 0, 0, 0.1) 0px 4px 6px -4px',
  'shadow-xl': 'rgba(0, 0, 0, 0.1) 0px 20px 25px -5px, rgba(0, 0, 0, 0.1) 0px 8px 10px -6px',
  'shadow-2xl': 'rgba(0, 0, 0, 0.25) 0px 25px 50px -12px',
};
const sombra = (el) => css(el, 'box-shadow').split(/,\s*(?![^(]*\))/).filter((camada) => !camada.startsWith('rgba(0, 0, 0, 0) ')).join(', ');

test('o cartão: fundo branco e borda de 1 px em slate-200', () => {
  const { li, h2, p } = partes();
  ok(li && h2 && p && cartoes().length === 3, estrutura);
  const fundo = css(li, 'background-color');
  ok(fundo === 'rgb(255, 255, 255)', 'o fundo do cartão está ' + nomeDaCor(fundo) + ': ele é branco, bg-white');
  const larguras = ['top', 'right', 'bottom', 'left'].map((l) => css(li, 'border-' + l + '-width'));
  ok(larguras.some((w) => w !== '0px'), 'o cartão está sem borda (0 px): a cor sozinha, border-slate-200, não desenha a borda; a largura de 1 px vem da classe border');
  ok(larguras.every((w) => w === '1px') && css(li, 'border-top-style') === 'solid', 'a borda do cartão tem ' + larguras.join(' / ') + ' (em cima, à direita, embaixo, à esquerda): é 1 px nos quatro lados, a classe border');
  const cor = css(li, 'border-top-color');
  ok(cor === PALETA['slate-200'], cor === css(li, 'color')
    ? 'a borda está na cor do texto (' + nomeDaCor(cor) + '): sem uma classe de cor, a borda usa a cor do texto. A cor vem de border-slate-200'
    : 'a borda está em ' + nomeDaCor(cor) + ', e o desenho pede slate-200: border-slate-200');
});

test('cantos de 8 px, 16 px de padding e uma sombra', () => {
  const { li } = partes();
  ok(li, estrutura);
  const cantos = ['top-left', 'top-right', 'bottom-right', 'bottom-left'].map((k) => css(li, 'border-' + k + '-radius'));
  ok(cantos.every((r) => r === '8px'), 'os cantos do cartão têm ' + [...new Set(cantos)].join(' / ') + ': 8 px é rounded-lg (rounded-md tem 6, e rounded-xl, 12)');
  const pad = ['top', 'right', 'bottom', 'left'].map((l) => css(li, 'padding-' + l));
  ok(pad.every((v) => v === '16px'), 'o padding do cartão é ' + pad.join(' / ') + ' (em cima, à direita, embaixo, à esquerda): são 16 px nos quatro lados, 4 × 4 px');
  const s = sombra(li);
  ok(s !== 'none', 'o cartão está sem sombra: shadow-sm');
  const qual = Object.keys(SOMBRAS).find((k) => SOMBRAS[k] === s);
  ok(qual === 'shadow-sm', qual
    ? 'o cartão está com a sombra da ' + qual + ', e o desenho pede a pequena, shadow-sm (na escala, shadow-2xs e shadow-xs são menores; shadow-md, shadow-lg, shadow-xl e shadow-2xl, maiores)'
    : 'o cartão está com uma sombra (' + s + ') que não é a da shadow-sm: o desenho pede a sombra pequena da escala, shadow-sm');
});

test('o título: 18 px, seminegrito, em slate-900', () => {
  const { h2 } = partes();
  ok(h2, estrutura);
  const tam = css(h2, 'font-size');
  ok(tam === '18px', 'o título tem ' + tam + (tam === '16px' ? ', o tamanho do texto (o reset tira o tamanho dos títulos)' : '') + ': 18 px é text-lg');
  const peso = css(h2, 'font-weight');
  ok(peso === '600', 'o título tem peso ' + peso + ': seminegrito é 600, font-semibold' + (peso === '700' ? ' (font-bold é 700)' : ''));
  const cor = css(h2, 'color');
  ok(cor === PALETA['slate-900'], 'o título está em ' + nomeDaCor(cor) + ': o desenho pede slate-900, text-slate-900');
});

test('a linha de baixo: 14 px, em slate-500, 4 px abaixo do título', () => {
  const { h2, p } = partes();
  ok(h2 && p, estrutura);
  const tam = css(p, 'font-size');
  ok(tam === '14px', 'a linha de baixo tem ' + tam + ': 14 px é text-sm');
  const cor = css(p, 'color');
  ok(cor === PALETA['slate-500'], 'a linha de baixo está em ' + nomeDaCor(cor) + ': o desenho pede slate-500, text-slate-500');
  // Do fim do texto do título ao começo do texto da linha de baixo: vale margem ou padding, de qualquer um dos dois.
  const fim = h2.getBoundingClientRect().bottom - px(h2, 'padding-bottom') - px(h2, 'border-bottom-width');
  const comeco = p.getBoundingClientRect().top + px(p, 'padding-top') + px(p, 'border-top-width');
  const espaco = Math.round((comeco - fim) * 10) / 10;
  ok(Math.abs(espaco - 4) < 0.5, 'entre o título e a linha de baixo há ' + espaco + ' px: são 4 px, mt-1 na linha de baixo (ou mb-1 no título)');
});

test('só utilitários, no className, e nenhum aviso no console', () => {
  const a = atalho();
  ok(!a, a);
  const e = avisoNoConsole();
  ok(!e, e);
});`,
          explain: c`O ´<li>´ leva seis classes, uma por coisa: ´bg-white´, ´border´ (1 px), ´border-slate-200´ (a cor), ´rounded-lg´ (8 px), ´p-4´ (16 px) e ´shadow-sm´. O título soma o tamanho, o peso e a cor, ´text-lg font-semibold text-slate-900´, e a linha de baixo, ´mt-1 text-sm text-slate-500´. A ordem das classes não muda nada. ´mb-1´ no título no lugar do ´mt-1´ também passa, assim como ´px-4 py-4´ no lugar do ´p-4´. Uma sombra maior, como ´shadow-md´, não passa: o teste compara com a da ´shadow-sm´. Com ´style={{ padding: 16 }}´ ou ´p-[16px]´, o cartão fica igual, mas sem a escala, e o teste vê isso na página: o atributo ´style´ e a classe com colchetes.` },

        { id: 'tailwind-01-l1-t2', type: 'tela', nivel: 3, stack: 'react', tailwind: true,
          refs: [R.deteccao('Dynamic class names'), R.fundo(), R.cor(), R.cores()],
          prompt: c`Cada tarefa mostra a etiqueta da lista dela, e a cor da etiqueta vem da prop ´cor´. O ´Etiqueta.jsx´ monta as classes da cor juntando pedaços, e nenhuma cor aparece: rode os testes e veja. Conserte a etiqueta:

| ´cor´ | Fundo | Texto |
|---|---|---|
| ´"verde"´ | ´emerald-100´ | ´emerald-800´ |
| ´"azul"´ | ´sky-100´ | ´sky-800´ |
| ´"roxo"´ | ´violet-100´ | ´violet-800´ |
| sem ´cor´ (ou uma que não está aqui) | ´slate-100´ | ´slate-700´ |

- as classes ficam **inteiras** no código, num objeto que leva cada cor às classes dela, e a prop só escolhe a entrada;
- a forma da etiqueta (cantos, padding, tamanho e peso do texto) continua como está.

O ´App.jsx´ é somente leitura: ele já usa a etiqueta do jeito certo.`,
          contexto: c`Os testes acham cada etiqueta pelo texto (Casa, Trabalho, Estudos e Mercado) e leem o fundo e a cor do texto calculados. Quando a etiqueta tem uma classe de cor no elemento, mas o Tailwind não gerou o CSS dela, a mensagem diz qual. Eles também conferem que a etiqueta do Mercado, que vem sem ´cor´, fica cinza, e não com uma classe "undefined"; no código, que nenhuma classe é montada em pedaços (´bg-§{tom}-100´ ou ´'bg-' + tom´); na página, que o estilo vem dos utilitários, sem atributo ´style´, tag ´<style>´ ou classe com colchetes; e que o console fica sem avisos do React.`,
          dicas: [
            'Abra o DevTools da prévia, ou leia a mensagem do teste: a classe `bg-emerald-100` está no elemento, mas nenhuma regra do CSS a cita. O Tailwind não roda o seu código; ele só lê o texto dos arquivos.',
            'Troque o objeto `TONS`, que guarda pedaços de nome, por um que guarda as classes inteiras de cada cor: o fundo e o texto juntos, numa string por cor.',
            'Na etiqueta, junte a forma (as classes que já estão lá) com a entrada do objeto que a prop escolhe. Quando a cor não está no objeto, a entrada é `undefined`: o `??` troca por uma string com as classes cinza.',
          ],
          arquivos: projeto(
            { nome: 'Etiqueta.jsx',
              starter: c`// A etiqueta de uma lista. A prop cor escolhe o tom, e as classes da cor
// são montadas com ele... mas nenhuma cor aparece na tela.
const TONS = { verde: 'emerald', azul: 'sky', roxo: 'violet' };

export default function Etiqueta({ cor, children }) {
  const tom = TONS[cor];
  return (
    <span className={´rounded-full px-3 py-1 text-sm font-medium bg-§{tom}-100 text-§{tom}-800´}>
      {children}
    </span>
  );
}
`,
              solucao: c`// As classes de cada cor, inteiras: é assim que o Tailwind as acha no código.
const CORES = {
  verde: 'bg-emerald-100 text-emerald-800',
  azul: 'bg-sky-100 text-sky-800',
  roxo: 'bg-violet-100 text-violet-800',
};
const CINZA = 'bg-slate-100 text-slate-700';

export default function Etiqueta({ cor, children }) {
  return (
    <span className={´rounded-full px-3 py-1 text-sm font-medium §{CORES[cor] ?? CINZA}´}>
      {children}
    </span>
  );
}
` },
            pronto('App.jsx', ETIQUETA_APP),
          ),
          tests: c`${BASE}
${SO_UTILITARIOS}
const ETIQUETAS = [['Casa', 'emerald'], ['Trabalho', 'sky'], ['Estudos', 'violet']];
const etiqueta = (nome) => screen.queryByText(nome);
// Por que a cor não veio: a classe está no elemento, mas não tem CSS (foi montada em pedaços).
const semGerar = (el, nome, prefixo) => {
  const sem = semCss(el).filter((k) => k.startsWith(prefixo));
  if (!sem.length) return '';
  return 'a etiqueta ' + nome + ' tem a classe ' + sem[0] + ', mas o Tailwind não gerou o CSS dela: ele lê os arquivos como texto, e ' + sem[0] + ' só existe depois que o JavaScript junta os pedaços. Escreva as classes inteiras num objeto, uma entrada por cor, e deixe a prop só escolher a entrada';
};

test('cada etiqueta tem o fundo claro da cor dela', () => {
  for (const [nome, tom] of ETIQUETAS) {
    const el = etiqueta(nome);
    ok(el, 'não achei a etiqueta ' + nome + ': o Etiqueta devolve um <span> com o children dentro, como no código inicial');
    const fundo = css(el, 'background-color');
    ok(fundo === PALETA[tom + '-100'], semGerar(el, nome, 'bg-') || 'a etiqueta ' + nome + ' está com o fundo ' + nomeDaCor(fundo) + ': o fundo dela é ' + tom + '-100, bg-' + tom + '-100');
  }
});

test('e o texto no tom escuro da mesma cor', () => {
  for (const [nome, tom] of ETIQUETAS) {
    const el = etiqueta(nome);
    ok(el, 'não achei a etiqueta ' + nome);
    const cor = css(el, 'color');
    ok(cor === PALETA[tom + '-800'], semGerar(el, nome, 'text-') || 'o texto da etiqueta ' + nome + ' está em ' + nomeDaCor(cor) + ': ele é ' + tom + '-800, text-' + tom + '-800');
  }
});

test('sem a prop cor, a etiqueta fica cinza', () => {
  const el = etiqueta('Mercado');
  ok(el, 'não achei a etiqueta Mercado');
  const indefinida = [...el.classList].find((k) => k.includes('undefined'));
  ok(!indefinida, 'a etiqueta Mercado chega sem a prop cor, e a classe saiu ' + indefinida + ': dê um padrão para quando a cor não vem (o ?? depois do objeto, ou um valor padrão na prop) que leva às classes cinza');
  const fundo = css(el, 'background-color'), cor = css(el, 'color');
  ok(fundo === PALETA['slate-100'], semGerar(el, 'Mercado', 'bg-') || 'a etiqueta Mercado, sem cor, está com o fundo ' + nomeDaCor(fundo) + ': o padrão é bg-slate-100');
  ok(cor === PALETA['slate-700'], semGerar(el, 'Mercado', 'text-') || 'o texto da etiqueta Mercado, sem cor, está em ' + nomeDaCor(cor) + ': o padrão é text-slate-700');
});

test('as classes ficam inteiras no código', () => {
  const f = fonte('Etiqueta.jsx');
  const pedaco = /[\w:-]*-\$\{[^}]*\}[\w-]*/.exec(f) || /['"][\w:-]*-['"]\s*\+[^;\n]*/.exec(f);
  ok(!pedaco, 'o Etiqueta.jsx ainda monta uma classe em pedaços (' + (pedaco && pedaco[0]) + '): o Tailwind não junta pedaços. Se a cor aparece, é porque a classe inteira está escrita em outro lugar (até num comentário): tire esse lugar e a cor some. Escreva as classes inteiras no objeto');
});

test('só utilitários, no className, e nenhum aviso no console', () => {
  const a = atalho();
  ok(!a, a);
  const e = avisoNoConsole();
  ok(!e, e);
});`,
          explain: c`O objeto ´CORES´ tem as classes inteiras de cada cor, e o Tailwind as acha no texto do arquivo. A template string junta a forma da etiqueta com a entrada escolhida, e o ´??´ cobre a etiqueta sem ´cor´: ´CORES[undefined]´ é ´undefined´, e entra o ´CINZA´. Um objeto de objetos (´{ fundo: 'bg-emerald-100', texto: 'text-emerald-800' }´), um ´switch´ que devolve as classes inteiras ou um valor padrão na prop (´cor = 'cinza'´, com a entrada ´cinza´ no objeto) também passam. Escrever as classes inteiras num comentário e manter os pedaços até pinta a etiqueta, porque o Tailwind lê os comentários também, mas o teste lê o código sem os comentários e acha os pedaços.` },
      ],
    },

    // ─────────────────────────────── Lição 2 ───────────────────────────────
    {
      id: 'tailwind-01-l2', title: 'Layout: flex, grid, gap e largura máxima', minutes: 40,
      refs: [R.flex(), R.justificar(), R.gap(), R.colunas(), R.larguraMax(), R.margin('Adding space between children')],
      theory: c`
O flex e o grid são os mesmos dos módulos de CSS; muda o jeito de escrever. Cada propriedade vira uma classe, e o layout fica no JSX, ao lado do conteúdo:

´´´jsx
<footer className="flex flex-col items-center gap-2 border-t border-slate-200 py-6 text-sm text-slate-500">
  <p>Trilha Tarefas</p>
  <nav className="flex gap-4">
    <a href="#sobre">Sobre</a>
    <a href="#ajuda">Ajuda</a>
  </nav>
</footer>
´´´

O rodapé empilha o nome e os links, centralizados, com 8 px entre eles; dentro dele, os links ficam lado a lado, com 16 px entre um e outro.

### Flex

| Classe | Gera |
|---|---|
| ´flex´ | ´display: flex´ |
| ´flex-col´ | ´flex-direction: column´: um embaixo do outro (´flex-row´, lado a lado, é o padrão) |
| ´items-center´ | ´align-items: center´: centraliza no eixo cruzado (na vertical, numa linha) |
| ´justify-center´ | ´justify-content: center´: junta os itens no meio do eixo principal |
| ´justify-between´ | ´justify-content: space-between´: o primeiro numa ponta, o último na outra |
| ´gap-4´ | ´gap´: 16 px entre os itens, na mesma escala do padding |
| ´flex-1´ | ´flex: 1´: o item cresce e fica com o espaço que sobra |
| ´shrink-0´ | ´flex-shrink: 0´: o item não encolhe |
| ´flex-wrap´ | ´flex-wrap: wrap´: os itens que não cabem descem |

- Com ´flex-col´, os eixos trocam: ´justify-´ passa a valer na vertical, e ´items-center´ centraliza na horizontal, como no rodapé acima.
- Sem ´items-center´, o padrão do flex é ´stretch´: os itens ficam da altura da linha, e o texto de um título encosta no topo da caixa dele, um pouco acima do texto de um botão mais alto.
- ´items-center´ centraliza dentro da altura do pai. Num pai sem altura definida, a linha tem a altura do maior item, e não sobra nada para centralizar; ´min-h-screen´ (´min-height: 100vh´) dá ao pai pelo menos a altura da tela.
- Para mandar um item só para a ponta direita, sem ´justify-between´: ´ml-auto´ nele, a margem automática de sempre.

### Grid

| Classe | Gera |
|---|---|
| ´grid´ | ´display: grid´ (uma coluna, até você dizer outra coisa) |
| ´grid-cols-3´ | ´grid-template-columns: repeat(3, minmax(0, 1fr))´: três colunas iguais |
| ´col-span-2´ | ´grid-column: span 2 / span 2´: o item ocupa duas colunas |
| ´gap-4´, ´gap-x-6´, ´gap-y-2´ | o espaço entre as células, nos dois sentidos ou num só |

### Espaço entre itens: ´gap´ ou ´space-y´

Uma lista de cartões, um embaixo do outro, com 16 px entre eles, sai de três jeitos:

´´´jsx
<ul className="flex flex-col gap-4">…</ul>
<ul className="grid gap-4">…</ul>
<ul className="space-y-4">…</ul>
´´´

- ´gap´ é do flex e do grid: o espaço fica entre as células, e o pai precisa ser ´flex´ ou ´grid´.
- ´space-y-4´ põe 16 px de margem embaixo de cada filho, menos do último, e funciona num bloco comum. Numa lista que quebra linha (´flex-wrap´) ou num grid, use ´gap´.

### Largura: ´w-´, ´max-w-´ e a coluna central

- ´w-full´ é ´width: 100%´. ´w-64´ usa a escala do espaçamento: 64 × 4 = 256 px.
- ´max-w-´ usa uma escala própria, de larguras de conteúdo:

| Classe | Largura máxima |
|---|---|
| ´max-w-sm´ | 24rem, 384 px |
| ´max-w-md´ | 28rem, 448 px |
| ´max-w-lg´ | 32rem, 512 px |
| ´max-w-2xl´ | 42rem, 672 px |
| ´max-w-3xl´ | 48rem, 768 px |
| ´max-w-5xl´ | 64rem, 1024 px |

A coluna central de quase todo app é um ´<main>´ com ´mx-auto´, uma largura máxima e um padding dos lados, como ´<main className="mx-auto max-w-2xl px-6">´. Numa tela de até 672 px, ela ocupa a largura toda; numa maior, ela para em 672 px, e o ´mx-auto´ divide a sobra entre os dois lados. O ´px-6´ não deixa o texto encostar na borda do celular. Com ´w-2xl´ (a mesma medida, mas fixa) no lugar de ´max-w-2xl´, a página vaza para o lado numa tela mais estreita que 672 px.

### Texto longo numa linha de flex

- ´truncate´ deixa o texto numa linha só e corta o que não cabe com reticências: é ´overflow: hidden´, ´text-overflow: ellipsis´ e ´white-space: nowrap´ juntos.
- Num item de flex, ele funciona direto: ´<span className="flex-1 truncate">´ fica com a sobra e corta o resto.
- Se o texto estiver dentro de outro elemento, e esse elemento for o item que cresce (´<div className="flex-1">´), ele precisa de ´min-w-0´. Sem isso, o item não encolhe abaixo da largura do texto inteiro, e empurra os vizinhos para fora da linha.
- O mesmo vale para a lista em volta: num ´grid´ sem ´grid-cols-*´, a coluna automática cresce até caber o texto que não quebra, e uma linha com ´truncate´ alarga a lista inteira. ´grid-cols-1´ (uma coluna de ´minmax(0, 1fr)´) prende a coluna na largura da lista; com ´flex flex-col´ ou ´space-y´, isso não acontece.
`,
      exercises: [
        { id: 'tailwind-01-l2-x1', type: 'exemplo', nivel: 1, stack: 'react', tailwind: true,
          refs: [R.flex(), R.encolher(), R.colunas(), R.larguraMax(), R.cortar()],
          prompt: c`Um painel de estudos com os três layouts da lição: a barra de cima em ´flex´, os números num ´grid´ de três colunas e a lista com ´space-y´, tudo numa coluna central de até 672 px. Use o botão "ajustar" e o 1024 da prévia: a coluna para de crescer, e os nomes longos da lista se cortam com reticências.`,
          tela: [
            { nome: 'App.jsx', codigo: c`import CartaoDeNumero from './CartaoDeNumero';

const modulos = ['HTML e CSS', 'JavaScript', 'TypeScript', 'React'];

export default function App() {
  return (
    <>
      {/* flex em coluna: um embaixo do outro, e o items-center centraliza na horizontal */}
      <header className="flex flex-col items-center gap-1 bg-sky-800 px-4 py-6 text-white">
        <strong className="text-2xl">Estudos</strong>
        <span className="text-sm text-sky-100">Semana 12 · meta de 8 horas</span>
      </header>
      {/* a coluna central: no máximo 672 px, e o mx-auto divide a sobra */}
      <main className="mx-auto max-w-2xl px-6 py-8">
        {/* grid de três colunas iguais, com 16 px entre elas */}
        <section className="grid grid-cols-3 gap-4">
          <CartaoDeNumero rotulo="Horas na semana" valor="6" />
          <CartaoDeNumero rotulo="Módulos feitos" valor="12" />
          <CartaoDeNumero rotulo="Dias seguidos" valor="4" />
        </section>
        <h2 className="mt-8 mb-3 text-lg font-semibold">Próximos módulos</h2>
        {/* space-y-2: 8 px embaixo de cada item, menos do último */}
        <ol className="space-y-2">
          {modulos.map((m, i) => (
            <li key={m} className="flex items-center gap-4 rounded-lg border border-slate-200 px-4 py-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-100 font-semibold text-sky-800">
                {i + 1}
              </span>
              {/* o bloco do meio fica com a sobra (flex-1) e pode encolher (min-w-0); o nome, dentro dele, se corta */}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{m}: os exercícios, a teoria e o projeto do módulo inteiro</p>
                <p className="text-sm text-slate-500">4 lições e um projeto</p>
              </div>
              <span className="text-sm text-slate-500">20 min</span>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
` },
            { nome: 'CartaoDeNumero.jsx', codigo: c`export default function CartaoDeNumero({ rotulo, valor }) {
  return (
    <div className="rounded-lg bg-sky-50 p-4">
      <p className="text-3xl font-bold text-sky-900">{valor}</p>
      <p className="text-sm text-slate-600">{rotulo}</p>
    </div>
  );
}
` },
            { nome: 'index.css', codigo: '@import "tailwindcss";\n' },
            { nome: 'main.jsx', codigo: MAIN },
            { nome: 'index.html', codigo: INDEX_HTML },
          ],
          explain: c`A barra é um flex em coluna: o título e a linha de baixo ficam um embaixo do outro, com ´gap-1´ (4 px) entre eles, e, com os eixos trocados, ´items-center´ centraliza os dois na horizontal. O ´<main>´ para em 672 px (´max-w-2xl´) e fica no meio (´mx-auto´). Os números são um grid de três colunas de ´1fr´, com ´gap-4´ entre elas. Na lista, ´space-y-2´ separa os itens, e cada item é um flex: o círculo não encolhe (´shrink-0´), o bloco do meio fica com a sobra (´flex-1´) e pode encolher abaixo da largura do nome (´min-w-0´), o nome se corta (´truncate´) e o tempo vai para a direita. Sem o ´min-w-0´, o nome inteiro empurra o tempo para fora do item. No botão 390 da prévia, as três colunas espremem os números: a lição 3 resolve isso com os prefixos de tela.` },

        { id: 'tailwind-01-l2-q1', type: 'quiz', nivel: 1, lang: 'jsx',
          refs: [R.justificar(), R.alinhar()],
          q: 'Qual `className` no `<main>` deixa o cartão de login no meio da tela, na horizontal e na vertical?',
          code: c`<main className="???">
  <section className="w-80 rounded-lg border border-slate-200 p-6">
    <h1 className="text-xl font-bold">Entrar</h1>
  </section>
</main>`,
          options: [
            '`flex items-center justify-center`',
            '`flex min-h-screen flex-col justify-center text-center`',
            '`min-h-screen mx-auto my-auto text-center align-middle`',
            '`flex min-h-screen items-center justify-center`',
          ],
          answer: 3,
          explain: c`´justify-center´ junta o cartão no meio da linha, na horizontal, e ´items-center´ o centraliza na vertical, dentro da altura do ´<main>´; ´min-h-screen´ dá a ele a altura da tela. Sem o ´min-h-screen´, o ´<main>´ tem a altura do cartão, e não sobra nada para centralizar na vertical. Com ´flex-col´, os eixos trocam: o ´justify-center´ centraliza na vertical, mas o cartão fica encostado à esquerda (o ´text-center´ só move o texto de dentro). E ´mx-auto´ e ´my-auto´ no próprio ´<main>´, ´text-center´ e ´align-middle´ não movem o cartão de 320 px para o meio da tela.` },

        { id: 'tailwind-01-l2-q2', type: 'quiz', nivel: 2, lang: 'jsx',
          refs: [R.larguraMax(), R.margin()],
          q: 'Numa página de 1024 px e numa de 390 px, que largura tem o `<main>`?',
          code: c`export default function App() {
  return (
    <main className="mx-auto max-w-md px-4">
      <h1 className="text-2xl font-bold">Agenda</h1>
    </main>
  );
}`,
          options: [
            '448 px no meio da página a 1024 px, e a largura toda a 390 px',
            '448 px nas duas larguras: no celular, a página rola para o lado',
            '448 px a 1024, colado à esquerda: o mx-auto só centraliza texto',
            'A largura toda nas duas: o max-w-md só limita o texto',
          ],
          answer: 0,
          explain: c`´max-w-md´ é ´max-width: 28rem´, 448 px: um limite, e não uma largura fixa. A 1024, o ´<main>´ para em 448 px, e o ´mx-auto´ divide os 576 px que sobram entre os dois lados. A 390, o limite não chega a valer, e o bloco ocupa a largura toda, como qualquer bloco. A página só rolaria para o lado com uma largura fixa, ´w-md´.` },

        { id: 'tailwind-01-l2-g1', type: 'lacuna', nivel: 2, lang: 'jsx',
          refs: [R.larguraMax(), R.colunas(), R.coluna(), R.gap()],
          prompt: 'Complete a galeria de fotos: a largura máxima, o grid e a foto em destaque.',
          contexto: c`A galeria tem no máximo 672 px de largura, no meio da página. As fotos ficam num grid de três colunas iguais, com 16 px entre as células, e a foto da semana, a primeira, ocupa duas colunas. Cada lacuna é uma classe inteira do Tailwind, e o código preenchido monta sem erro.`,
          dicas: [
            'Uma lacuna é a largura máxima da galeria, duas são da lista em grid, e a última é da foto que ocupa mais de uma coluna.',
            'Os 672 px estão na tabela do `max-w-`. O espaço de 16 px entre as células usa a escala do padding: o número vezes 4.',
            'O `grid-cols-3` já está na lista, mas não faz nada sem a classe que liga o `display: grid`. A foto em destaque usa um `col-span-` com o número de colunas que ela ocupa.',
          ],
          code: c`export default function Galeria({ fotos }) {
  return (
    <section className="mx-auto {{0}} px-4">
      <ul className="{{1}} grid-cols-3 {{2}}">
        <li className="{{3}} rounded-lg bg-amber-100 p-4">Foto da semana</li>
        {fotos.map((foto) => (
          <li key={foto.id} className="rounded-lg bg-slate-100 p-4">
            {foto.legenda}
          </li>
        ))}
      </ul>
    </section>
  );
}`,
          answers: [['max-w-2xl'], ['grid'], ['gap-4'], ['col-span-2']],
          explain: c`´max-w-2xl´ é ´max-width: 42rem´, 672 px, e o ´mx-auto´ ao lado põe a galeria no meio. ´grid´ liga o ´display: grid´, e só então o ´grid-cols-3´ divide a lista em três colunas iguais; ´gap-4´ deixa 16 px entre as células, nos dois sentidos. ´col-span-2´ faz a foto da semana ocupar duas colunas, e as outras seguem nas células que sobram.` },

        { id: 'tailwind-01-l2-t1', type: 'tela', nivel: 2, stack: 'react', tailwind: true,
          refs: [R.display(), R.alinhar(), R.justificar(), R.padding()],
          prompt: c`A barra de topo do app já tem as cores e as fontes, mas o título e o botão Nova tarefa estão empilhados, encostados na borda. Faça o layout dela no ´Topo.jsx´:

- o título à esquerda e o botão à direita, na mesma linha, com flex;
- a barra continua de uma borda à outra da página, como agora;
- os dois centralizados na vertical;
- 16 px de padding à esquerda e à direita, e 12 px em cima e embaixo.`,
          contexto: c`Os testes leem a barra desenhada: o ´display´ dela (flex ou grid) e a largura, que é a da página; o título e o botão no fluxo (sem ´position´ absoluta nem ´float´), o título encostado na borda de dentro, à esquerda, e o botão na de dentro, à direita, os dois na mesma linha; o centro do texto do título na mesma altura do centro do texto do botão; e o padding da barra. E, na página, conferem que o layout vem dos utilitários, sem atributo ´style´, tag ´<style>´ ou classe com colchetes, e que o console fica sem avisos do React.`,
          dicas: [
            'O layout é da barra, o `<header>`: é nele que as classes de flex entram. O título e o botão não precisam de classe nova.',
            'Uma classe põe os dois lado a lado, outra manda cada um para uma ponta, e uma terceira os alinha na vertical. A tabela do flex, na teoria, tem as três.',
            'O padding dos lados e o de cima e de baixo são duas classes, com os prefixos de horizontal e de vertical: divida as medidas por 4.',
          ],
          arquivos: projeto(
            { nome: 'Topo.jsx',
              starter: c`// A barra de topo do app. As cores e as fontes já estão aqui: falta o layout.
export default function Topo() {
  return (
    <header className="bg-teal-700 text-white">
      <h1 className="text-xl font-bold">Tarefas</h1>
      <button type="button" className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-teal-800">
        Nova tarefa
      </button>
    </header>
  );
}
`,
              solucao: c`export default function Topo() {
  return (
    <header className="flex items-center justify-between bg-teal-700 px-4 py-3 text-white">
      <h1 className="text-xl font-bold">Tarefas</h1>
      <button type="button" className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-teal-800">
        Nova tarefa
      </button>
    </header>
  );
}
` },
            pronto('App.jsx', TOPO_APP),
          ),
          tests: c`${BASE}
${SO_UTILITARIOS}
${CENTRO}
const partes = () => {
  const h = $('#root header');
  return { h, h1: h?.querySelector('h1'), b: h ? within(h).queryByRole('button', { name: 'Nova tarefa' }) : null };
};
const estrutura = 'não achei o <header> com o <h1> Tarefas e o botão Nova tarefa: eles continuam como no código inicial';

test('a barra é flex, na largura da página, com o título e o botão no fluxo', () => {
  const { h, h1, b } = partes();
  ok(h && h1 && b, estrutura);
  for (const [el, nome] of [[h1, 'o título'], [b, 'o botão']]) {
    ok(!['absolute', 'fixed'].includes(css(el, 'position')), nome + ' está com position ' + css(el, 'position') + ': assim ele sai do fluxo, e a barra não o alinha mais. O layout vem do flex da barra');
    ok(css(el, 'float') === 'none', nome + ' está com float: o float não alinha na vertical. O layout vem do flex da barra');
  }
  const d = css(h, 'display');
  ok(['flex', 'grid', 'inline-flex', 'inline-grid'].includes(d), 'a barra está com display: ' + d + ': com flex, o título e o botão ficam lado a lado');
  const lb = Math.round(h.getBoundingClientRect().width), lp = Math.round(h.parentElement.getBoundingClientRect().width);
  ok(Math.abs(lb - lp) <= 1, 'a barra tem ' + lb + ' px, e a página tem ' + lp + ': ela vai de uma borda à outra. ' + (d.startsWith('inline')
    ? 'Com ' + d + ', ela encolhe até o conteúdo, como uma palavra no meio do texto; com flex, ela fica na largura toda'
    : 'Uma largura como w-fit encolhe a barra até o conteúdo; sem ela, o flex fica na largura toda'));
});

test('o título na esquerda e o botão na direita, na mesma linha', () => {
  const { h, h1, b } = partes();
  ok(h && h1 && b, estrutura);
  const r = h.getBoundingClientRect(), t = h1.getBoundingClientRect(), bt = b.getBoundingClientRect();
  ok(t.bottom > bt.top && bt.bottom > t.top, 'o botão está embaixo do título: os dois ficam na mesma linha, com flex na barra (o flex-col empilha)');
  const esq = r.left + px(h, 'padding-left'), dir = r.right - px(h, 'padding-right');
  ok(Math.abs(t.left - esq) <= 1, 'o título não começa na borda de dentro da barra, à esquerda: ele é o primeiro item do flex');
  ok(Math.abs(bt.right - dir) <= 1, 'o botão não encosta na direita da barra (sobram ' + Math.round(dir - bt.right) + ' px): justify-between manda o último item para a outra ponta (ou ml-auto, só no botão)');
});

test('o título e o botão centralizados na vertical', () => {
  const { h1, b } = partes();
  ok(h1 && b, estrutura);
  const dif = Math.round((centroDoTexto(h1) - centroDoTexto(b)) * 10) / 10;
  ok(Math.abs(dif) <= 1, 'o texto do título está ' + Math.abs(dif) + ' px ' + (dif < 0 ? 'acima' : 'abaixo') + ' do texto do botão: ' + semCentro($('#root header'), [h1, b]));
});

test('16 px dos lados e 12 px em cima e embaixo', () => {
  const { h } = partes();
  ok(h, estrutura);
  const lados = [css(h, 'padding-left'), css(h, 'padding-right')], cima = [css(h, 'padding-top'), css(h, 'padding-bottom')];
  ok(lados.every((v) => v === '16px'), 'a barra tem ' + lados.join(' / ') + ' de padding à esquerda e à direita: são 16 px, px-4');
  ok(cima.every((v) => v === '12px'), 'a barra tem ' + cima.join(' / ') + ' de padding em cima e embaixo: são 12 px, py-3');
});

test('só utilitários, no className, e nenhum aviso no console', () => {
  const a = atalho();
  ok(!a, a);
  const e = avisoNoConsole();
  ok(!e, e);
});`,
          explain: c`O ´<header>´ vira um flex: os dois filhos ficam numa linha, ´justify-between´ põe o primeiro numa ponta e o último na outra, e ´items-center´ centraliza o título e o botão na vertical. ´px-4 py-3´ dão os 16 e os 12 px. ´flex items-center´ com ´ml-auto´ no botão também passa, assim como um ´grid grid-cols-2 items-center´ com ´justify-self-end´ no botão. Sem o ´items-center´, o flex estica os dois itens até a altura do botão, e o texto do título fica 4 px acima do texto do botão; com ´items-baseline´, o pé das letras se alinha, e não o centro. Com ´inline-flex´ ou ´w-fit´, a barra encolhe até o conteúdo e deixa de ir de uma borda à outra.` },

        { id: 'tailwind-01-l2-t2', type: 'tela', nivel: 3, stack: 'react', tailwind: true,
          refs: [R.larguraMax(), R.largura(), R.margin('Adding space between children'), R.gap(), R.flex(), R.cortar(), R.larguraMin()],
          prompt: c`A lista de tarefas ocupa a página inteira, sem espaço entre as linhas, e o título longo da segunda tarefa empurra o botão para baixo. Faça o layout nos três arquivos, só com utilitários:

- no ´App.jsx´, o ´<main>´ é a coluna central: no máximo 768 px de largura, no meio da página, com 16 px de padding à esquerda e à direita e 24 px em cima e embaixo;
- no ´ListaDeTarefas.jsx´, as linhas ficam uma embaixo da outra, com 12 px entre elas;
- no ´LinhaDeTarefa.jsx´, cada linha mostra numa linha só o título à esquerda, ocupando o espaço que sobra, e o prazo e o botão Concluir à direita, tudo centralizado na vertical, com 12 px entre os itens e 12 px de padding na linha;
- o título que não cabe fica numa linha só, cortado com reticências, e o botão nunca sai da linha, nem no celular.

As tarefas vêm do ´dados.js´, pronto.`,
          contexto: c`Os testes medem a página a 1024 px e a 390 px. A 1024, o ´<main>´ com 768 px, centralizado (a mesma sobra dos dois lados), e o padding dele; a 390, o ´<main>´ na largura da página, sem nada vazando para o lado. As quatro linhas, alinhadas uma embaixo da outra, com 12 px entre elas (com ´gap´ ou ´space-y´, tanto faz). Em cada linha: o título começa na borda de dentro, o botão termina na outra, o prazo fica 12 px antes do botão, e o texto do título fica na mesma altura do texto do botão. O título longo numa linha só, com ´text-overflow: ellipsis´, e o botão dentro da linha nas duas larguras. E, na página, conferem que o layout vem dos utilitários, sem atributo ´style´, tag ´<style>´ ou classe com colchetes, e que o console fica sem avisos do React.`,
          dicas: [
            'Comece pela coluna: no `<main>`, uma largura máxima da escala de containers, a margem automática dos lados e o padding. Confira nos botões 1024 e 390 da prévia.',
            'O espaço entre as linhas é da lista, a `<ul>`: um `gap` precisa que ela seja um flex em coluna (ou um grid de uma coluna, `grid-cols-1`); o `space-y` funciona sem isso. A linha, o `<li>`, é um flex com o espaço entre os itens e o alinhamento vertical.',
            'O título que fica com a sobra leva a classe do `flex: 1`, e a que mantém numa linha só com reticências, as duas no mesmo `<span>`. Com o título direto no `<li>`, ele encolhe sozinho; se você o puser dentro de outro elemento, esse elemento precisa de `min-w-0`.',
          ],
          arquivos: projeto(
            { nome: 'App.jsx',
              starter: c`import ListaDeTarefas from './ListaDeTarefas';
import { tarefas } from './dados';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-100">
      <main>
        <h1 className="mb-4 text-2xl font-bold text-slate-900">Tarefas</h1>
        <ListaDeTarefas tarefas={tarefas} />
      </main>
    </div>
  );
}
`,
              solucao: c`import ListaDeTarefas from './ListaDeTarefas';
import { tarefas } from './dados';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-100">
      <main className="mx-auto max-w-3xl px-4 py-6">
        <h1 className="mb-4 text-2xl font-bold text-slate-900">Tarefas</h1>
        <ListaDeTarefas tarefas={tarefas} />
      </main>
    </div>
  );
}
` },
            { nome: 'ListaDeTarefas.jsx',
              starter: c`import LinhaDeTarefa from './LinhaDeTarefa';

export default function ListaDeTarefas({ tarefas }) {
  return (
    <ul>
      {tarefas.map((t) => (
        <LinhaDeTarefa key={t.id} titulo={t.titulo} prazo={t.prazo} />
      ))}
    </ul>
  );
}
`,
              solucao: c`import LinhaDeTarefa from './LinhaDeTarefa';

export default function ListaDeTarefas({ tarefas }) {
  return (
    <ul className="flex flex-col gap-3">
      {tarefas.map((t) => (
        <LinhaDeTarefa key={t.id} titulo={t.titulo} prazo={t.prazo} />
      ))}
    </ul>
  );
}
` },
            { nome: 'LinhaDeTarefa.jsx',
              starter: c`export default function LinhaDeTarefa({ titulo, prazo }) {
  return (
    <li className="rounded-lg border border-slate-200 bg-white">
      <span className="font-medium text-slate-900">{titulo}</span>
      <span className="text-sm text-slate-500">{prazo}</span>
      <button type="button" className="rounded-md bg-teal-600 px-3 py-1 text-sm font-semibold text-white">
        Concluir
      </button>
    </li>
  );
}
`,
              solucao: c`export default function LinhaDeTarefa({ titulo, prazo }) {
  return (
    <li className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3">
      <span className="flex-1 truncate font-medium text-slate-900">{titulo}</span>
      <span className="text-sm text-slate-500">{prazo}</span>
      <button type="button" className="rounded-md bg-teal-600 px-3 py-1 text-sm font-semibold text-white">
        Concluir
      </button>
    </li>
  );
}
` },
            pronto('dados.js', LINHAS_DADOS),
          ),
          tests: c`${BASE}
${SO_UTILITARIOS}
${CENTRO}
const TAREFAS = [['Pagar a conta de luz', 'hoje'], ['Responder o e-mail da Ana sobre a reunião de planejamento do trimestre', 'amanhã'], ['Comprar pão', 'sexta'], ['Estudar flex e grid', 'sábado']];
const LONGA = TAREFAS[1][0];
const coluna = () => $('#root main');
const linhas = () => $$('#root li');
// O elemento mais de dentro com esse texto: o <span> do título ou do prazo, onde quer que ele esteja.
const comTexto = (raiz, t) => [...raiz.querySelectorAll('*')].reverse().find((e) => texto(e) === t) ?? null;
const partesDa = (li) => {
  const [titulo, prazo] = TAREFAS.find(([t]) => texto(li).startsWith(t)) ?? [];
  return { titulo: titulo && comTexto(li, titulo), prazo: prazo && comTexto(li, prazo), botao: within(li).queryByRole('button', { name: 'Concluir' }) };
};
const borda = (li) => {
  const r = li.getBoundingClientRect();
  return { left: r.left + px(li, 'padding-left') + px(li, 'border-left-width'), right: r.right - px(li, 'padding-right') - px(li, 'border-right-width') };
};
const estrutura = 'não achei as quatro linhas da lista, cada uma com o título, o prazo e o botão Concluir: a ListaDeTarefas desenha um LinhaDeTarefa por tarefa, e cada linha é um <li>';

test('a coluna central: no máximo 768 px, no meio da página', async () => {
  await largura(1024);
  const m = coluna();
  ok(m, 'não achei o <main> do App');
  const r = m.getBoundingClientRect();
  ok(Math.round(r.width) <= 768, 'o <main> tem ' + Math.round(r.width) + ' px numa página de 1024: a coluna vai até 768 px, max-w-3xl');
  ok(Math.round(r.width) >= 767, 'o <main> tem ' + Math.round(r.width) + ' px numa página de 1024: a coluna vai até 768 px, e não menos (max-w-3xl)');
  const esq = Math.round(r.left), dir = Math.round(innerWidth - r.right);
  ok(Math.abs(esq - dir) <= 1, 'o <main> não está no meio: sobram ' + esq + ' px à esquerda e ' + dir + ' à direita. O mx-auto divide a sobra entre os dois lados');
  const lados = [css(m, 'padding-left'), css(m, 'padding-right')], cima = [css(m, 'padding-top'), css(m, 'padding-bottom')];
  ok(lados.every((v) => v === '16px'), 'o <main> tem ' + lados.join(' / ') + ' de padding à esquerda e à direita: são 16 px, px-4');
  ok(cima.every((v) => v === '24px'), 'o <main> tem ' + cima.join(' / ') + ' de padding em cima e embaixo: são 24 px, py-6');
});

test('no celular, a coluna ocupa a largura da página, sem vazar', async () => {
  await largura(390);
  const m = coluna();
  ok(m, 'não achei o <main> do App');
  const r = m.getBoundingClientRect();
  ok(r.width <= innerWidth + 1, 'a 390 px, o <main> tem ' + Math.round(r.width) + ' px, mais que a página: a coluna tem uma largura máxima (max-w-3xl), e não uma fixa (w-3xl)');
  ok(Math.abs(r.width - innerWidth) <= 1, 'a 390 px, o <main> tem ' + Math.round(r.width) + ' px: no celular, a coluna ocupa a largura toda');
  // O primeiro elemento (de fora para dentro) que passa da borda direita da página, e por quê.
  const fora = [...m.querySelectorAll('*')].find((e) => e.getBoundingClientRect().right > innerWidth + 1);
  if (fora) {
    const li = fora.closest('li'), ul = fora.closest('ul');
    const qual = '<' + fora.tagName.toLowerCase() + '>' + (li ? ' da linha "' + texto(partesDa(li).titulo ?? li).slice(0, 24) + '…"' : '');
    const porque = fora === li && ul && css(ul, 'display') === 'grid'
      ? 'a lista é um grid sem colunas, e a coluna automática cresce até caber o título inteiro, que o truncate deixa numa linha só. grid-cols-1 (uma coluna de minmax(0, 1fr)) prende a coluna na largura da lista; flex flex-col também'
      : 'o título não encolhe e empurra o resto para fora. Com flex-1 e truncate no próprio título, ele encolhe; se o título estiver dentro de outro elemento com flex-1, esse elemento precisa de min-w-0';
    ok(false, 'a 390 px, o ' + qual + ' passa da página (vai até ' + Math.round(fora.getBoundingClientRect().right) + ' px, e a página tem ' + innerWidth + '): ' + porque);
  }
  const vaza = document.documentElement.scrollWidth;
  ok(vaza <= innerWidth + 1, 'a 390 px, a página vaza para o lado (tem ' + vaza + ' px): nada dentro da coluna pode ser mais largo que a tela');
});

test('as linhas, uma embaixo da outra, com 12 px entre elas', async () => {
  await largura(1024);
  const li = linhas();
  ok(li.length === 4, estrutura);
  for (let i = 1; i < li.length; i++) {
    const a = li[i - 1].getBoundingClientRect(), b = li[i].getBoundingClientRect();
    const e = Math.round((b.top - a.bottom) * 10) / 10;
    ok(Math.abs(e - 12) < 0.5, 'entre a linha ' + i + ' e a ' + (i + 1) + ' há ' + e + ' px: são 12 px, gap-3 numa lista flex-col ou grid (ou space-y-3)');
    ok(Math.abs(b.left - a.left) <= 1 && Math.abs(b.width - a.width) <= 1, 'as linhas ' + i + ' e ' + (i + 1) + ' não estão alinhadas uma embaixo da outra, com a mesma largura');
  }
});

test('em cada linha, o título à esquerda e o prazo e o botão à direita', async () => {
  await largura(1024);
  const li = linhas();
  ok(li.length === 4, estrutura);
  for (const l of li) {
    const { titulo, prazo, botao } = partesDa(l);
    ok(titulo && prazo && botao, estrutura);
    const nome = '"' + texto(titulo).slice(0, 24) + '"';
    const t = titulo.getBoundingClientRect(), p = prazo.getBoundingClientRect(), b = botao.getBoundingClientRect(), d = borda(l);
    ok(p.top < b.bottom && b.top < p.bottom && t.top < b.bottom && b.top < t.bottom, 'na linha ' + nome + ', o título, o prazo e o botão não estão na mesma linha: o <li> é um flex');
    ok(Math.abs(t.left - d.left) <= 1, 'na linha ' + nome + ', o título não começa na borda de dentro, à esquerda');
    ok(Math.abs(b.right - d.right) <= 1, 'na linha ' + nome + ', o botão não termina na borda de dentro, à direita (sobram ' + Math.round(d.right - b.right) + ' px): o título fica com a sobra da linha, flex-1');
    const e = Math.round((b.left - p.right) * 10) / 10;
    if (Math.abs(e - 12) >= 0.5) {
      const margem = px(prazo, 'margin-right') + px(botao, 'margin-left');
      const porque = css(l, 'justify-content').startsWith('space-')
        ? 'o justify-between (' + css(l, 'justify-content') + ') espalha a sobra da linha entre os itens'
        : margem > 0.5 ? 'entre eles há ' + Math.round(margem) + ' px de margem (um ml-auto no botão leva a sobra toda para antes dele)' : 'a sobra da linha ficou entre os dois';
      ok(false, css(l, 'column-gap') === '12px'
        ? 'na linha ' + nome + ', entre o prazo e o botão há ' + e + ' px, e o gap-3 do <li> dá 12: ' + porque + '. Quem fica com a sobra é o título, com flex-1 (ou o prazo, com ml-auto, vai para a direita junto com o botão)'
        : 'na linha ' + nome + ', entre o prazo e o botão há ' + e + ' px: são 12 px, gap-3 no <li>');
    }
    const pad = ['top', 'right', 'bottom', 'left'].map((k) => css(l, 'padding-' + k));
    ok(pad.every((v) => v === '12px'), 'a linha ' + nome + ' tem ' + pad.join(' / ') + ' de padding: são 12 px nos quatro lados, p-3');
  }
});

test('o texto do título na altura do texto do botão', async () => {
  await largura(1024);
  for (const l of linhas()) {
    const { titulo, botao } = partesDa(l);
    ok(titulo && botao, estrutura);
    const dif = Math.round((centroDoTexto(titulo) - centroDoTexto(botao)) * 10) / 10;
    ok(Math.abs(dif) <= 1, 'na linha "' + texto(titulo).slice(0, 24) + '", o texto do título está ' + Math.abs(dif) + ' px ' + (dif < 0 ? 'acima' : 'abaixo') + ' do texto do botão: ' + semCentro(l, [titulo, botao]));
  }
});

test('o título longo numa linha só, com reticências, e o botão dentro da linha', async () => {
  for (const w of [1024, 390]) {
    await largura(w);
    const l = linhas().find((li) => texto(li).startsWith(LONGA.slice(0, 20)));
    ok(l, estrutura);
    const { titulo, botao } = partesDa(l);
    ok(titulo && botao, estrutura);
    const altura = titulo.getBoundingClientRect().height, linha = px(titulo, 'line-height');
    ok(altura <= linha + 1, 'a ' + w + ' px, o título longo ocupa ' + Math.round(altura / linha) + ' linhas: truncate o mantém numa linha só');
    let corta = false;
    for (let e = titulo; e && e !== l; e = e.parentElement) if (css(e, 'text-overflow') === 'ellipsis' && css(e, 'overflow-x') !== 'visible') corta = true;
    ok(corta, 'a ' + w + ' px, o título longo não se corta com reticências: truncate junta overflow: hidden, text-overflow: ellipsis e white-space: nowrap');
    const d = borda(l), b = botao.getBoundingClientRect();
    ok(b.right <= d.right + 1, 'a ' + w + ' px, o botão Concluir passa ' + Math.round(b.right - d.right) + ' px da linha: o título não encolhe. Com flex-1 e truncate no próprio título, ele encolhe; se o título estiver dentro de outro elemento com flex-1, esse elemento precisa de min-w-0');
  }
});

test('só utilitários, no className, e nenhum aviso no console', () => {
  const a = atalho();
  ok(!a, a);
  const e = avisoNoConsole();
  ok(!e, e);
});`,
          explain: c`O ´<main>´ é a coluna central de sempre: ´mx-auto max-w-3xl px-4 py-6´. A ´<ul>´ vira um flex em coluna com ´gap-3´; ´grid grid-cols-1 gap-3´ e ´space-y-3´ dão os mesmos 12 px e também passam. Um ´grid gap-3´ sem o ´grid-cols-1´ deixa a coluna crescer até o título longo caber, e a página vaza no celular. Cada ´<li>´ é um flex com ´items-center gap-3 p-3´, e o título, com ´flex-1 truncate´, fica com a sobra e corta o que não cabe; ´ml-auto´ no prazo, no lugar do ´flex-1´ no título, também deixa o prazo e o botão na direita. Com ´w-3xl´, a coluna fica com 768 px também no celular, e a página vaza; com o título dentro de um ´<div className="flex-1">´ sem ´min-w-0´, o botão sai da linha a 390 px.` },
      ],
    },

    // ─────────────────────────────── Lição 3 ───────────────────────────────
    {
      id: 'tailwind-01-l3', title: 'Responsivo e estados', minutes: 50,
      refs: [R.responsivo('Working mobile-first'), R.estados(), R.estados('Styling based on parent state'), R.atualizar('Hover styles on mobile')],
      theory: c`
### Mobile first com prefixos

Os prefixos de tela são as media queries do módulo de CSS responsivo, escritas dentro da classe. A classe sem prefixo vale em qualquer largura; com prefixo, ela vale **a partir** daquela largura, para cima:

| Prefixo | A partir de | A media query |
|---|---|---|
| ´sm:´ | 40rem, 640 px | ´@media (width >= 40rem)´ |
| ´md:´ | 48rem, 768 px | ´@media (width >= 48rem)´ |
| ´lg:´ | 64rem, 1024 px | ´@media (width >= 64rem)´ |
| ´xl:´ | 80rem, 1280 px | ´@media (width >= 80rem)´ |
| ´2xl:´ | 96rem, 1536 px | ´@media (width >= 96rem)´ |

´´´jsx
<ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
´´´

- No celular, duas colunas: a base do ´grid´, sem prefixo. De 640 px para cima, três; de 1024 px para cima, seis. O ´gap-2´ vale em todas as larguras.
- Escreva o celular primeiro, sem prefixo, e acrescente com prefixo só o que muda numa tela maior. É o mobile first, igual ao do CSS.
- O engano clássico é ler ´md:´ como "no celular médio": ´grid-cols-3 md:grid-cols-1´ dá três colunas no celular e uma no desktop. Um prefixo nunca vale para baixo.
- Os pontos de quebra são em rem: com a fonte padrão do navegador maior, eles chegam mais tarde, como as media queries em rem do módulo de CSS.
- Outros comuns: ´hidden md:block´ esconde no celular e mostra de 768 px para cima, e ´md:hidden´ faz o contrário; ´text-xl md:text-2xl´ aumenta o título numa tela maior.
- Para um intervalo, existem os ´max-´: ´max-md:´ vale abaixo de 768 px, e ´md:max-lg:´ só de 768 a 1023. Eles servem a um caso pontual; o layout começa pela base do celular.
- Os botões 390, 768 e 1024 da prévia mostram cada faixa (a 1024, o ´lg:´ já vale).

### Estados: ´hover:´, ´focus:´ e ´disabled:´

O prefixo de estado aplica a classe só quando o elemento está naquele estado, como as pseudoclasses do CSS:

´´´jsx
<button
  type="button"
  disabled={esgotado}
  className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
>
  Comprar
</button>
´´´

- ´hover:´ vale com o mouse em cima. No Tailwind 4, ele fica dentro de ´@media (hover: hover)´: só vale onde o aparelho tem um ponteiro que passa por cima das coisas, como o mouse. Num celular, com o dedo, o hover não acontece; por isso, nada importante pode depender dele.
- ´focus:´ vale com o elemento focado, por um clique ou pelo Tab. ´focus-visible:´ vale quando o navegador decide mostrar o foco: num campo de texto, também no clique; num botão, quando o foco veio do teclado, e não do mouse. No contorno de um botão, o ´focus-visible:´ é o mais comum; num campo, o ´focus:´.
- ´outline-3´ dá um contorno sólido de 3 px (o número é a largura em px: ´outline-2´ dá 2), ´outline-offset-1´ o afasta 1 px da borda, e ´outline-indigo-500´ é a cor dele.
- ´disabled:´ vale com o atributo ´disabled´ no elemento: ´<button disabled={esgotado}>´. O React põe o atributo quando a prop é ´true´ e o tira quando é ´false´. O estilo segue o atributo, e não a prop: o botão desligado por qualquer motivo (um envio em andamento, um campo vazio) fica igual.
- O reset não dá ´cursor: pointer´ aos botões: eles ficam com o cursor padrão. Ponha ´cursor-pointer´ se quiser a mãozinha.
- Prefixos se combinam: ´md:hover:bg-indigo-700´ só vale de 768 px para cima e com o mouse em cima.

### ´group´: o filho reage ao pai

Para um filho mudar quando o mouse passa no pai, marque o pai com ´group´ e use ´group-hover:´ no filho:

´´´jsx
<a href="#oficina" className="group block rounded-lg border border-slate-200 p-4 hover:bg-slate-50">
  <h3 className="font-semibold text-slate-900 group-hover:underline">Oficina de React</h3>
  <p className="text-sm text-slate-500">Sábado, 14h</p>
</a>
´´´

Com o mouse em qualquer parte do link, até no parágrafo, o fundo clareia e o título ganha o sublinhado. Um ´hover:´ no título só valeria com o mouse no próprio título.

### Classes que dependem de uma prop

Sem estado ainda, o que muda vem das props, e a regra da lição 1 continua valendo: as duas classes inteiras.

´´´jsx
<span className={esgotado ? 'bg-slate-200 text-slate-600' : 'bg-indigo-100 text-indigo-800'}>{esgotado ? 'Esgotado' : 'Vagas abertas'}</span>
´´´
`,
      exercises: [
        { id: 'tailwind-01-l3-x1', type: 'exemplo', nivel: 1, stack: 'react', tailwind: true,
          refs: [R.responsivo(), R.estados(), R.estados('Styling based on parent state')],
          prompt: c`Os cursos da semana, com responsivo e estados. Troque a largura nos botões 390, 768 e 1024 da prévia: uma coluna, duas, quatro. Passe o mouse num cartão: a sombra cresce e o título ganha um sublinhado, juntos, pelo ´group´. Use o Tab para ver o contorno dos botões, e repare no curso esgotado, com o botão desligado.`,
          tela: [
            { nome: 'App.jsx', codigo: c`import CartaoDeCurso from './CartaoDeCurso';

const cursos = [
  { id: 1, nome: 'Oficina de React', quando: 'Sábado, 14h', vagas: 8 },
  { id: 2, nome: 'Tailwind na prática', quando: 'Domingo, 10h', vagas: 0 },
  { id: 3, nome: 'TypeScript para quem já usa JS', quando: 'Terça, 19h', vagas: 3 },
  { id: 4, nome: 'Acessibilidade em formulários', quando: 'Quinta, 19h', vagas: 12 },
];

export default function App() {
  return (
    <main className="mx-auto max-w-5xl p-4">
      {/* 20 px no celular, 24 px de 640 px para cima */}
      <h1 className="mb-4 text-xl font-bold text-slate-900 sm:text-2xl">Cursos da semana</h1>
      {/* uma coluna no celular; duas de 640 px para cima; quatro de 1024 px para cima */}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cursos.map((c) => (
          <CartaoDeCurso key={c.id} nome={c.nome} quando={c.quando} vagas={c.vagas} />
        ))}
      </ul>
    </main>
  );
}
` },
            { nome: 'CartaoDeCurso.jsx', codigo: c`export default function CartaoDeCurso({ nome, quando, vagas }) {
  const esgotado = vagas === 0;
  return (
    // group: os filhos reagem ao mouse em cima do cartão inteiro
    <li className="group rounded-lg border border-slate-200 bg-white p-4 hover:shadow-md">
      <h2 className="font-semibold text-slate-900 group-hover:underline">{nome}</h2>
      <p className="text-sm text-slate-500">{quando}</p>
      {/* as duas classes inteiras, escolhidas pela prop */}
      <p className={esgotado ? 'mt-2 text-sm text-red-700' : 'mt-2 text-sm text-slate-700'}>
        {esgotado ? 'Esgotado' : vagas + ' vagas'}
      </p>
      <button
        type="button"
        disabled={esgotado}
        className="mt-3 w-full rounded-md bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        Inscrever-se
      </button>
    </li>
  );
}
` },
            { nome: 'index.css', codigo: '@import "tailwindcss";\n' },
            { nome: 'main.jsx', codigo: MAIN },
            { nome: 'index.html', codigo: INDEX_HTML },
          ],
          explain: c`A lista é um grid de uma coluna no celular, e os prefixos acrescentam colunas: ´sm:grid-cols-2´ a partir de 640 px e ´lg:grid-cols-4´ a partir de 1024, e o título passa de 20 para 24 px com ´sm:text-2xl´. O botão ocupa a largura toda no celular (´w-full´) e, a partir de 640 px, fica do tamanho do texto (´sm:w-auto´). O ´<li>´ é o ´group´: com o mouse em qualquer parte dele, o ´group-hover:underline´ sublinha o título, e o ´hover:shadow-md´ aumenta a sombra do cartão. O ´focus-visible:´ mostra o contorno quando o foco vem do Tab, e não num clique. No curso esgotado, ´disabled={esgotado}´ põe o atributo, e o ´disabled:´ apaga o botão e troca o cursor.` },

        { id: 'tailwind-01-l3-q1', type: 'quiz', nivel: 1, lang: 'jsx',
          refs: [R.responsivo('Working mobile-first'), R.colunas()],
          q: 'Quantas colunas tem a lista numa tela de 390 px, numa de 800 px e numa de 1100 px?',
          code: c`<ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
  {/* … */}
</ul>`,
          options: [
            '5, 3 e 2: cada prefixo vale da largura dele para baixo',
            '2, 3 e 3: o xl: só começa a valer a partir de 1280 px',
            '2, 3 e 5: cada prefixo vale da largura dele para cima',
            '1, 3 e 5: sem prefixo, o grid começa com uma coluna',
          ],
          answer: 1,
          explain: c`A classe sem prefixo, ´grid-cols-2´, vale em qualquer largura: a 390 px, duas colunas. O ´sm:´ vale de 640 px para cima, então a 800 são três. O ´xl:´ só começa em 1280 px: a 1100 ainda valem as três do ´sm:´. Cada prefixo vale da largura dele para cima, e nenhum vale para baixo; o ´grid-cols-2´ escrito na base ganha do padrão de uma coluna do ´grid´.` },

        { id: 'tailwind-01-l3-q2', type: 'quiz', nivel: 2, lang: 'jsx',
          refs: [R.responsivo('Targeting mobile screens'), R.display()],
          q: 'Quem escreveu este menu lateral queria escondê-lo no celular e mostrá-lo no desktop. O que acontece?',
          code: c`<aside className="block w-64 border-r border-slate-200 p-4 md:hidden">
  <h2 className="font-semibold">Minhas listas</h2>
  {/* … */}
</aside>`,
          options: [
            'Escondido no celular e visível no desktop, como queria',
            'Sempre escondido: o md:hidden vem depois no className',
            'Sempre visível: das duas classes, vale a primeira',
            'Visível até 767 px, e escondido de 768 px para cima',
          ],
          answer: 3,
          explain: c`A classe sem prefixo vale em qualquer largura, e o ´md:´ só de 768 px para cima: o menu aparece no celular e some no desktop, o contrário do que se queria. Mobile first, o celular vai sem prefixo: ´hidden md:block´, o menu escondido na base e mostrado a partir de 768 px. A ordem no ´className´ não decide nada: o ´md:hidden´ ganha a partir de 768 px porque a regra dele está numa media query que vem depois, no CSS gerado.` },

        { id: 'tailwind-01-l3-g1', type: 'lacuna', nivel: 2, lang: 'jsx',
          refs: [R.estados(), R.responsivo(), R.opacidade()],
          prompt: 'Complete os prefixos do botão da newsletter: estados e largura.',
          contexto: c`Com o mouse em cima, o fundo escurece. O contorno de 2 px só aparece quando o foco vem do teclado. Durante o envio, com o atributo ´disabled´, o botão fica meio apagado. No celular, ele ocupa a largura toda; a partir de 640 px, fica do tamanho do texto. Cada lacuna é um prefixo, sem os dois-pontos, e o código preenchido monta sem erro.`,
          dicas: [
            'Três lacunas são prefixos de estado, e uma é um prefixo de tela. O nome de cada um diz quando a classe vale.',
            'O foco que aparece só pelo teclado tem um prefixo próprio, diferente do que vale em qualquer foco. O de 640 px é o menor ponto de quebra.',
            'O `outline-offset-2` e o `outline-rose-600` podem ficar sem prefixo: sem o `outline-2` do foco, nenhum contorno é desenhado.',
          ],
          code: c`export default function BotaoDeAssinar({ enviando }) {
  return (
    <button
      type="submit"
      disabled={enviando}
      className="w-full rounded-md bg-rose-600 px-4 py-2 font-semibold text-white {{0}}:bg-rose-700 {{1}}:outline-2 outline-offset-2 outline-rose-600 {{2}}:opacity-50 {{3}}:w-auto"
    >
      {enviando ? 'Enviando…' : 'Assinar'}
    </button>
  );
}`,
          answers: [['hover'], ['focus-visible'], ['disabled'], ['sm']],
          explain: c`´hover:bg-rose-700´ escurece com o mouse em cima. ´focus-visible:outline-2´ desenha o contorno só quando o navegador mostra o foco, e num botão isso é o foco do teclado; o afastamento e a cor, sem prefixo, só aparecem junto com ele. ´disabled:opacity-50´ vale enquanto ´enviando´ é ´true´, porque o React põe o atributo. E ´sm:w-auto´ troca o ´w-full´ do celular a partir de 640 px.` },

        { id: 'tailwind-01-l3-q3', type: 'quiz', nivel: 2, lang: 'jsx',
          refs: [R.atualizar('Hover styles on mobile'), R.estados('Styling based on parent state')],
          q: 'O botão Excluir de cada cartão só aparece com o mouse em cima do cartão. Num celular, sem mouse, o que acontece?',
          code: c`<li className="group flex items-center justify-between p-3">
  <span>Comprar pão</span>
  <button type="button" className="opacity-0 group-hover:opacity-100">
    Excluir
  </button>
</li>`,
          options: [
            'Ele nunca aparece: no Tailwind 4, o hover só vale com um mouse',
            'Ele aparece no primeiro toque no cartão, como se fosse um hover',
            'Ele aparece sempre: sem mouse, o Tailwind ignora o opacity-0',
            'Ele aparece com um toque longo, que o celular trata como hover',
          ],
          answer: 0,
          explain: c`O ´hover:´ e o ´group-hover:´ do Tailwind 4 ficam dentro de ´@media (hover: hover)´, que só vale quando o aparelho principal tem um ponteiro que passa por cima das coisas, como o mouse. No celular, a media query não vale, e o botão fica com ´opacity-0´: invisível, mas ainda no lugar, e um toque ali exclui a tarefa sem a pessoa ver o botão. O hover é um extra: deixe o botão sempre visível e use o hover só para realçar.` },

        { id: 'tailwind-01-l3-t1', type: 'tela', nivel: 2, stack: 'react', tailwind: true,
          refs: [R.responsivo(), R.colunas(), R.gap(), R.fontSize()],
          prompt: c`O painel mostra as listas do app, uma embaixo da outra em qualquer largura, coladas e com o título do tamanho do texto. Deixe o ´Painel.jsx´ responsivo, mobile first:

- a lista de cartões é um grid com 16 px entre os cartões: uma coluna no celular, duas a partir de 768 px e três a partir de 1024 px;
- o título (o ´<h1>´) tem 24 px no celular e 30 px a partir de 768 px;
- a base, sem prefixo, é o celular, e os prefixos só acrescentam o que muda numa tela maior: nada do celular se desfaz numa tela maior, como faria um ´max-md:´.

Use os botões 390, 768 e 1024 da prévia para ver cada faixa.`,
          contexto: c`Os testes mudam a largura da página com ´largura()´ e agrupam os cartões em linhas pela faixa vertical. A 390 e a 767 px: um cartão por linha, na largura da lista. A 768 e a 1023: dois por linha; a 1024 e a 1280: três por linha; nas linhas cheias, os cartões vão de uma borda à outra da lista, com a mesma largura. Em todas: 16 px entre os cartões, na horizontal e na vertical. O título com 24 px a 390 e a 767, e 30 px a 768 e a 1024. E, no CSS gerado, nenhuma media query que vale no celular e deixa de valer numa tela maior (a de um ´max-md:´). Na página, nada de atributo ´style´, tag ´<style>´ ou classe com colchetes, e o console fica sem avisos do React.`,
          dicas: [
            'Comece pelo celular: a `<ul>` vira um grid, com o espaço entre os cartões, e sem prefixo nenhum. Confira no botão 390 da prévia.',
            'Depois, acrescente as colunas com os prefixos da tabela da teoria: o de 768 px e o de 1024 px, cada um com o seu número de colunas.',
            'O título tem uma classe de tamanho sem prefixo, para o celular, e outra com o prefixo de 768 px, para dali em diante. Os tamanhos estão na tabela de tipografia da lição 1.',
          ],
          arquivos: projeto(
            { nome: 'Painel.jsx',
              starter: c`// O painel das listas. Os cartões já têm o estilo deles: falta o layout
// responsivo da lista e o tamanho do título.
export default function Painel({ listas }) {
  return (
    <section>
      <h1 className="mb-4 font-bold text-slate-900">Minhas listas</h1>
      <ul>
        {listas.map((lista) => (
          <li key={lista.id} className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="font-semibold text-slate-900">{lista.nome}</h2>
            <p className="text-sm text-slate-500">{lista.abertas} tarefas abertas</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
`,
              solucao: c`export default function Painel({ listas }) {
  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold text-slate-900 md:text-3xl">Minhas listas</h1>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {listas.map((lista) => (
          <li key={lista.id} className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="font-semibold text-slate-900">{lista.nome}</h2>
            <p className="text-sm text-slate-500">{lista.abertas} tarefas abertas</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
` },
            pronto('App.jsx', PAINEL_APP),
            pronto('dados.js', PAINEL_DADOS),
          ),
          tests: c`// Cada teste pede a largura dele com largura() logo no começo. Os cartões são agrupados em linhas pela faixa
// vertical que cruzam, e as medidas comparam posições, sem pixel exato.
${BASE}
${SO_UTILITARIOS}
${LINHAS}
${MOBILE_FIRST}
const lista = () => $('#root ul');
const cards = () => $$('#root ul > li');
const nome = (el) => '"' + texto(el.querySelector('h2') ?? el) + '"';
const estrutura = 'não achei a lista com os seis cartões: o Painel desenha um <li> por lista dentro da <ul>, como no código inicial';
// Os cartões em linhas de "porLinha" cartões, na largura w; cada linha cheia vai de uma borda à outra da lista.
const colunas = async (w, porLinhaEsperado) => {
  await largura(w);
  ok(lista() && cards().length === 6, estrutura);
  const linhas = porLinha(cards());
  const torta = linhas.find((l, i) => l.length !== porLinhaEsperado && !(i === linhas.length - 1 && l.length < porLinhaEsperado));
  if (torta) {
    const visto = torta.length;
    if (porLinhaEsperado === 1) ok(false, 'a ' + w + ' px há ' + visto + ' cartões na mesma linha, e no celular é um só: a base, sem prefixo, vale em todas as larguras, e md: e lg: só valem dali para cima. Comece pelo grid de uma coluna e acrescente as colunas com md: e lg:');
    ok(false, 'a ' + w + ' px há ' + visto + ' cartão(ões) por linha, e o esperado é ' + porLinhaEsperado + (porLinhaEsperado === 2 ? ': as duas colunas começam em 768 px, md:grid-cols-2' : ': as três colunas começam em 1024 px, lg:grid-cols-3'));
  }
  const d = dentro(lista());
  for (const l of linhas) {
    if (l.length !== porLinhaEsperado) continue;
    const a = rect(l[0]), z = rect(l[l.length - 1]);
    ok(Math.abs(a.left - d.left) <= 2 && Math.abs(z.right - d.right) <= 2, 'a ' + w + ' px, a linha de ' + nome(l[0]) + ' não vai de uma borda à outra da lista: as colunas dividem a largura (o grid com colunas de 1fr)');
    const larguras = l.map((el) => rect(el).width);
    ok(Math.max(...larguras) - Math.min(...larguras) <= 2, 'a ' + w + ' px, os cartões da linha de ' + nome(l[0]) + ' têm larguras diferentes: as colunas têm a mesma largura');
  }
  return linhas;
};
const espaco = (linhas, w) => {
  for (const l of linhas) for (let i = 1; i < l.length; i++) {
    const e = rect(l[i]).left - rect(l[i - 1]).right;
    ok(Math.abs(e - 16) <= 1, 'a ' + w + ' px, entre ' + nome(l[i - 1]) + ' e ' + nome(l[i]) + ' há ' + e + ' px: são 16 px, gap-4');
  }
  for (let i = 1; i < linhas.length; i++) {
    const e = Math.min(...linhas[i].map((el) => rect(el).top)) - Math.max(...linhas[i - 1].map((el) => rect(el).bottom));
    ok(Math.abs(e - 16) <= 1, 'a ' + w + ' px, entre a linha de ' + nome(linhas[i - 1][0]) + ' e a de ' + nome(linhas[i][0]) + ' há ' + e + ' px: são 16 px também na vertical, gap-4');
  }
};

test('no celular (390 e 767 px), um cartão por linha', async () => {
  for (const w of [390, 767]) espaco(await colunas(w, 1), w);
});

test('de 768 a 1023 px, dois cartões por linha', async () => {
  for (const w of [768, 1023]) espaco(await colunas(w, 2), w);
});

test('a partir de 1024 px, três cartões por linha', async () => {
  for (const w of [1024, 1280]) espaco(await colunas(w, 3), w);
});

test('o título: 24 px no celular e 30 px a partir de 768 px', async () => {
  for (const [w, esperado] of [[390, '24px'], [767, '24px'], [768, '30px'], [1024, '30px']]) {
    await largura(w);
    const h1 = $('#root h1');
    ok(h1, 'não achei o <h1> do painel');
    const tam = css(h1, 'font-size');
    ok(tam === esperado, 'a ' + w + ' px, o título tem ' + tam + ', e o esperado é ' + esperado + (esperado === '24px' ? ': no celular, text-2xl, sem prefixo' : ': a partir de 768 px, md:text-3xl'));
  }
});

test('mobile first: nada do celular se desfaz numa tela maior', async () => {
  const desfaz = await desligamAoAlargar(390, 1280);
  ok(!desfaz.length, 'a classe ' + desfaz[0] + ' vale no celular e deixa de valer numa tela maior: é desktop first. Mobile first, a base sem prefixo é o celular, e md: e lg: acrescentam o que muda para cima');
});

test('só utilitários, no className, e nenhum aviso no console', () => {
  const a = atalho();
  ok(!a, a);
  const e = avisoNoConsole();
  ok(!e, e);
});`,
          explain: c`A ´<ul>´ é um grid de uma coluna em qualquer largura, com ´gap-4´, e os prefixos acrescentam colunas: ´md:grid-cols-2´ de 768 px para cima e ´lg:grid-cols-3´ de 1024 para cima. O título é ´text-2xl´ na base e ´md:text-3xl´ dali em diante. ´grid-cols-1´ escrito na base também passa, assim como ´gap-x-4 gap-y-4´ no lugar do ´gap-4´. Com ´grid-cols-3 md:grid-cols-2 lg:grid-cols-1´ (o ´md:´ lido como "no celular médio"), o celular fica com três colunas; e com ´grid-cols-3 max-lg:grid-cols-2 max-md:grid-cols-1´, as colunas ficam certas, mas o layout parte do desktop e desfaz para baixo, e o teste aponta o ´max-md:´. Já um intervalo como ´md:max-lg:grid-cols-2 lg:grid-cols-3´ passa: ele só vale de 768 a 1023 px, e nada do celular se desfaz.` },

        { id: 'tailwind-01-l3-t2', type: 'tela', nivel: 3, stack: 'react', tailwind: true,
          refs: [R.estados(), R.estados('Styling based on parent state'), R.responsivo(), R.direcao(), R.contorno(), R.contornoCor(), R.contornoAfastado(), R.opacidade(), R.cursor(), R.riscado()],
          prompt: c`O app de tarefas, com a lista fixa do ´dados.js´. O ´App.jsx´ (somente leitura) já monta a página: o título, o formulário e o grid de cartões. Falta o responsivo do formulário e os estados, no ´FormNovaTarefa.jsx´ e no ´CartaoDeTarefa.jsx´:

**O formulário**
- no celular, o campo e o botão Adicionar ficam um embaixo do outro, cada um na largura do formulário, com 8 px entre eles; a partir de 640 px, lado a lado: o campo fica com o espaço que sobra, e o botão, do tamanho do texto;
- o campo com foco ganha um contorno (o ´outline´) de 2 px em ´teal-600´; sem foco, nenhum;
- o botão fica ´teal-700´ com o mouse em cima, e, com o foco do teclado, ganha um contorno de 2 px em ´teal-600´, afastado 2 px.

**O cartão**
- com o mouse em qualquer parte do cartão, a borda fica ´teal-500´ e o título fica ´teal-700´;
- a tarefa feita tem o título riscado, em ´slate-400´; a aberta, em ´slate-900´, sem risco (as duas classes inteiras, escolhidas com ´feita´);
- o botão já vem com ´disabled´ nas tarefas feitas: todo botão desligado, por esse ou por outro motivo, fica com metade da opacidade e o cursor de proibido (´not-allowed´).

Mobile first, como na tela anterior.`,
          contexto: c`Os testes medem o formulário a 390 e 639 px (o campo em cima, o botão 8 px abaixo, os dois da borda à borda de dentro do formulário) e a 640 e 1024 px (na mesma linha, o campo começando na borda esquerda, o botão terminando na direita, 8 px entre eles, e o botão com menos de um terço da largura). Focam o campo e conferem o contorno, o ´outline´ (um ´ring´ é outra coisa, uma sombra); do campo, vão com o Tab até o botão e conferem o contorno dele. O hover, eles simulam no CSS gerado (o mouse dos testes não liga o ´:hover´): o botão Adicionar, e o cartão de Pagar a conta de luz, com a borda e o título. Leem o risco, a cor do título, a opacidade e o cursor do botão de Comprar pão (feita) e de Pagar a conta de luz (aberta); depois, desligam o botão da aberta e religam o da feita, e leem de novo: o estilo acompanha o atributo ´disabled´. Por fim, conferem que nada do celular se desfaz numa tela maior (nenhum ´max-sm:´ ou ´max-md:´) e, na página, que não há atributo ´style´, tag ´<style>´ ou classe com colchetes, e que o console fica sem avisos do React.`,
          dicas: [
            'Vá por partes, com o botão 390 da prévia aberto: primeiro o formulário (o responsivo, depois o foco e o hover), depois o cartão (o hover, a tarefa feita e o botão desligado). Cada estado é um prefixo na frente de uma classe comum.',
            'No formulário, a `<div>` em volta do campo e do botão vira um flex em coluna, com o espaço entre eles, e um prefixo de 640 px muda a direção; o campo só fica com a sobra a partir de 640 px. O contorno é `outline-2` com uma cor de `outline-` (e, no botão, um `outline-offset-2`): no campo, com o prefixo de qualquer foco; no botão, com o do foco do teclado.',
            'No cartão, o `<li>` leva `group` e a sua própria borda de hover; o título usa o prefixo que olha o mouse no pai. Para a feita, um ternário escolhe entre duas strings de classes inteiras do título, e o botão desligado leva o prefixo `disabled:` na opacidade e no cursor.',
          ],
          arquivos: projeto(
            { nome: 'FormNovaTarefa.jsx',
              starter: c`// O formulário de nova tarefa. Falta o responsivo e os estados de foco e de hover.
export default function FormNovaTarefa() {
  return (
    <form>
      <label htmlFor="titulo" className="block text-sm font-medium text-slate-700">
        Nova tarefa
      </label>
      <div className="mt-1">
        <input
          id="titulo"
          name="titulo"
          placeholder="O que precisa ser feito?"
          className="rounded-md border border-slate-300 px-3 py-2"
        />
        <button className="rounded-md bg-teal-600 px-4 py-2 font-semibold text-white">
          Adicionar
        </button>
      </div>
    </form>
  );
}
`,
              solucao: c`export default function FormNovaTarefa() {
  return (
    <form>
      <label htmlFor="titulo" className="block text-sm font-medium text-slate-700">
        Nova tarefa
      </label>
      <div className="mt-1 flex flex-col gap-2 sm:flex-row">
        <input
          id="titulo"
          name="titulo"
          placeholder="O que precisa ser feito?"
          className="rounded-md border border-slate-300 px-3 py-2 focus:outline-2 focus:outline-teal-600 sm:flex-1"
        />
        <button className="rounded-md bg-teal-600 px-4 py-2 font-semibold text-white hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600">
          Adicionar
        </button>
      </div>
    </form>
  );
}
` },
            { nome: 'CartaoDeTarefa.jsx',
              starter: c`// O cartão de uma tarefa. Falta o hover do cartão, a tarefa feita e o botão desligado.
export default function CartaoDeTarefa({ titulo, lista, feita }) {
  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium text-slate-500 uppercase">{lista}</p>
      <h2 className="font-semibold text-slate-900">{titulo}</h2>
      <button
        type="button"
        disabled={feita}
        className="mt-3 rounded-md bg-teal-600 px-3 py-1 text-sm font-semibold text-white"
      >
        {feita ? 'Concluída' : 'Concluir'}
      </button>
    </li>
  );
}
`,
              solucao: c`export default function CartaoDeTarefa({ titulo, lista, feita }) {
  return (
    <li className="group rounded-lg border border-slate-200 bg-white p-4 hover:border-teal-500">
      <p className="text-xs font-medium text-slate-500 uppercase">{lista}</p>
      <h2
        className={
          feita
            ? 'font-semibold text-slate-400 line-through'
            : 'font-semibold text-slate-900 group-hover:text-teal-700'
        }
      >
        {titulo}
      </h2>
      <button
        type="button"
        disabled={feita}
        className="mt-3 rounded-md bg-teal-600 px-3 py-1 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {feita ? 'Concluída' : 'Concluir'}
      </button>
    </li>
  );
}
` },
            pronto('App.jsx', APP_APP),
            pronto('dados.js', APP_DADOS),
          ),
          tests: c`${BASE}
${SO_UTILITARIOS}
${HOVER}
${MOBILE_FIRST}
const partes = () => ({ form: $('#root form'), campo: screen.queryByLabelText('Nova tarefa'), botao: screen.queryByRole('button', { name: 'Adicionar' }) });
const estrutura = 'não achei o formulário com o campo Nova tarefa e o botão Adicionar: eles continuam como no código inicial, com o <label> ligado ao campo';
const conteudo = (el) => {
  const r = el.getBoundingClientRect();
  return { left: r.left + px(el, 'padding-left') + px(el, 'border-left-width'), right: r.right - px(el, 'padding-right') - px(el, 'border-right-width') };
};
const cartao = (titulo) => $$('#root ul > li').find((li) => texto(li).includes(titulo)) ?? null;
const ABERTA = 'Pagar a conta de luz', FEITA = 'Comprar pão';
// Por que o título não ficou como devia: uma classe dele não tem CSS (montada em pedaços, como text-§{…}).
const classeSemCss = (el) => {
  const sem = semCss(el).filter((k) => /^(text|line|bg|border|no)-|^line-through$/.test(k));
  return sem.length ? 'a classe ' + sem[0] + ' do título não tem CSS: o Tailwind só gera a classe que aparece inteira no código. Escreva as duas strings de classes inteiras no ternário' : '';
};

test('no celular, o campo e o botão um embaixo do outro, na largura do formulário', async () => {
  for (const w of [390, 639]) {
    await largura(w);
    const { form, campo, botao } = partes();
    ok(form && campo && botao, estrutura);
    const f = conteudo(form), c = campo.getBoundingClientRect(), b = botao.getBoundingClientRect();
    ok(b.top >= c.bottom - 1, 'a ' + w + ' px, o botão Adicionar está ao lado do campo: no celular, um embaixo do outro (um flex em coluna), e a linha só a partir de 640 px, com sm:');
    const e = Math.round((b.top - c.bottom) * 10) / 10;
    ok(Math.abs(e - 8) < 0.5, 'a ' + w + ' px, entre o campo e o botão há ' + e + ' px: são 8 px, gap-2');
    for (const [r, nome] of [[c, 'o campo'], [b, 'o botão']]) {
      ok(Math.abs(r.left - f.left) <= 1 && Math.abs(r.right - f.right) <= 1, 'a ' + w + ' px, ' + nome + ' tem ' + Math.round(r.width) + ' px, e o formulário tem ' + Math.round(f.right - f.left) + ' por dentro: no celular, os dois ocupam a largura toda (num flex em coluna, os itens esticam)');
    }
  }
});

test('a partir de 640 px, lado a lado, com o campo na sobra', async () => {
  for (const w of [640, 1024]) {
    await largura(w);
    const { form, campo, botao } = partes();
    ok(form && campo && botao, estrutura);
    const f = conteudo(form), c = campo.getBoundingClientRect(), b = botao.getBoundingClientRect();
    ok(b.top < c.bottom && c.top < b.bottom, 'a ' + w + ' px, o botão Adicionar está embaixo do campo: a partir de 640 px, os dois ficam na mesma linha (sm:flex-row)');
    ok(Math.abs(c.left - f.left) <= 1, 'a ' + w + ' px, o campo não começa na borda esquerda do formulário');
    ok(Math.abs(b.right - f.right) <= 1, 'a ' + w + ' px, o botão não termina na borda direita do formulário (sobram ' + Math.round(f.right - b.right) + ' px): o campo fica com a sobra da linha, sm:flex-1');
    const e = Math.round((b.left - c.right) * 10) / 10;
    ok(Math.abs(e - 8) < 0.5, 'a ' + w + ' px, entre o campo e o botão há ' + e + ' px: são 8 px, gap-2');
    ok(b.width < (f.right - f.left) / 3, 'a ' + w + ' px, o botão tem ' + Math.round(b.width) + ' px: ele fica do tamanho do texto, e o campo, com a sobra');
  }
});

test('o campo com foco ganha um contorno teal de 2 px', () => {
  const { campo } = partes();
  ok(campo, estrutura);
  const sombraSemFoco = css(campo, 'box-shadow');
  campo.focus();
  let estilo, largura2, cor, sombraComFoco;
  try {
    parado(campo);
    estilo = css(campo, 'outline-style');
    largura2 = css(campo, 'outline-width');
    cor = css(campo, 'outline-color');
    sombraComFoco = css(campo, 'box-shadow');
  } finally {
    campo.blur();
    parado(campo);
  }
  ok(estilo !== 'auto', 'com foco, o campo mostra o contorno padrão do navegador: o contorno de 2 px vem de focus:outline-2, e a cor, de focus:outline-teal-600');
  ok(estilo === 'solid' || sombraComFoco === sombraSemFoco, 'com foco, o campo ganhou um anel (o ring, que é uma box-shadow), e não um contorno: o pedido é o outline, focus:outline-2 e focus:outline-teal-600. O ring desenha o foco com uma sombra; aqui, o exercício é o outline');
  ok(estilo === 'solid' && largura2 === '2px', 'com foco, o contorno do campo é ' + estilo + ' de ' + largura2 + ': são 2 px, focus:outline-2');
  ok(cor === PALETA['teal-600'], 'com foco, o contorno do campo está em ' + nomeDaCor(cor) + ': focus:outline-teal-600');
  ok(css(campo, 'outline-style') === 'none', 'sem foco, o campo continua com um contorno ' + css(campo, 'outline-style') + ': ele só aparece com o prefixo focus:');
});

test('o botão Adicionar: mais escuro com o mouse e com contorno no foco do teclado', async () => {
  const { campo, botao } = partes();
  ok(campo && botao, estrutura);
  // semHover: o estado de antes não depende de onde o cursor de verdade parou.
  const antes = await semHover(() => css(botao, 'background-color'));
  ok(antes === PALETA['teal-600'], 'o botão Adicionar perdeu o fundo teal-600 do código inicial (agora está ' + nomeDaCor(antes) + ')');
  ok(matchMedia('(hover: hover)').matches, semMouse);
  const com = await emHover(botao, () => css(botao, 'background-color'));
  ok(com === PALETA['teal-700'], com === antes ? 'com o mouse em cima, o botão continua ' + nomeDaCor(com) + ': hover:bg-teal-700' : 'com o mouse em cima, o botão fica ' + nomeDaCor(com) + ': o pedido é teal-700, hover:bg-teal-700');
  // Do campo, o Tab leva ao botão: o foco que veio do teclado.
  campo.focus();
  await userEvent.tab();
  ok(document.activeElement === botao, 'do campo, o Tab não chegou ao botão Adicionar: ele vem logo depois do campo');
  let estilo, larg, cor, afasta, sombraComFoco;
  try {
    parado(botao);
    estilo = css(botao, 'outline-style');
    larg = css(botao, 'outline-width');
    cor = css(botao, 'outline-color');
    afasta = css(botao, 'outline-offset');
    sombraComFoco = css(botao, 'box-shadow');
  } finally {
    botao.blur();
    parado(botao);
  }
  ok(estilo === 'solid' || sombraComFoco === css(botao, 'box-shadow'), 'com o foco do teclado, o botão ganhou um anel (o ring, que é uma box-shadow), e não um contorno: o pedido é o outline, focus-visible:outline-2, com a cor e o afastamento dele');
  ok(estilo === 'solid' && larg === '2px', 'com o foco do teclado, o contorno do botão é ' + estilo + ' de ' + larg + ': são 2 px, focus-visible:outline-2');
  ok(cor === PALETA['teal-600'], 'com o foco do teclado, o contorno do botão está em ' + nomeDaCor(cor) + ': focus-visible:outline-teal-600');
  ok(afasta === '2px', 'com o foco do teclado, o contorno do botão está afastado ' + afasta + ': são 2 px, focus-visible:outline-offset-2');
});

test('o cartão reage ao mouse: a borda e o título', async () => {
  const li = cartao(ABERTA);
  ok(li, 'não achei o cartão de ' + ABERTA + ': o CartaoDeTarefa devolve um <li>, como no código inicial');
  const h2 = li.querySelector('h2');
  ok(h2, 'o cartão de ' + ABERTA + ' perdeu o <h2> do título');
  const [borda, cor] = await semHover(() => [css(li, 'border-top-color'), css(h2, 'color')]);
  ok(borda === PALETA['slate-200'], 'o cartão perdeu a borda slate-200 do código inicial (agora está ' + nomeDaCor(borda) + ')');
  ok(matchMedia('(hover: hover)').matches, semMouse);
  const [b, t] = await emHover(li, () => [css(li, 'border-top-color'), css(h2, 'color')]);
  ok(b === PALETA['teal-500'], b === borda ? 'com o mouse em cima do cartão, a borda não muda: hover:border-teal-500 no <li>' : 'com o mouse em cima do cartão, a borda fica ' + nomeDaCor(b) + ': o pedido é teal-500');
  ok(t === PALETA['teal-700'], t === cor ? 'com o mouse no cartão, fora do título, o título não muda de cor: o <li> leva a classe group, e o título, group-hover:text-teal-700 (um hover: no título só vale com o mouse no próprio título)' : 'com o mouse no cartão, o título fica ' + nomeDaCor(t) + ': o pedido é teal-700');
});

test('a tarefa feita: riscada e em slate-400; a aberta, não', async () => {
  for (const [titulo, feita] of [[FEITA, true], [ABERTA, false]]) {
    const li = cartao(titulo);
    ok(li && li.querySelector('h2'), 'não achei o cartão de ' + titulo + ' com o <h2> do título');
    const h2 = li.querySelector('h2');
    const [risco, cor] = await semHover(() => [css(h2, 'text-decoration-line').includes('line-through'), css(h2, 'color')]);
    if (feita) {
      ok(risco, classeSemCss(h2) || 'a tarefa feita ' + titulo + ' não está riscada: line-through, numa das strings do ternário com feita');
      ok(cor === PALETA['slate-400'], classeSemCss(h2) || 'o título da tarefa feita ' + titulo + ' está em ' + nomeDaCor(cor) + ': text-slate-400');
    } else {
      ok(!risco, 'a tarefa aberta ' + titulo + ' está riscada: o risco é só da feita, escolhido com feita');
      ok(cor === PALETA['slate-900'], classeSemCss(h2) || 'o título da tarefa aberta ' + titulo + ' está em ' + nomeDaCor(cor) + ': text-slate-900');
    }
  }
});

test('o botão desligado: metade da opacidade e o cursor de proibido', () => {
  const feita = cartao(FEITA), aberta = cartao(ABERTA);
  ok(feita && aberta, 'não achei os cartões de ' + FEITA + ' e de ' + ABERTA);
  const bf = within(feita).queryByRole('button'), ba = within(aberta).queryByRole('button');
  ok(bf && ba, 'os cartões perderam o botão Concluir');
  ok(bf.disabled && !ba.disabled, 'o botão continua com disabled={feita}, como no código inicial');
  const estado = (b) => [css(parado(b), 'opacity'), css(b, 'cursor')];
  const [op, cursor] = estado(bf);
  ok(op === '0.5', 'o botão desligado de ' + FEITA + ' está com opacidade ' + op + ': disabled:opacity-50');
  ok(cursor === 'not-allowed', 'o botão desligado de ' + FEITA + ' está com o cursor ' + cursor + ': disabled:cursor-not-allowed');
  ok(estado(ba)[0] === '1', 'o botão de ' + ABERTA + ', que não está desligado, está com opacidade ' + estado(ba)[0] + ': ela só cai com o disabled, pelo prefixo disabled:');
  // O estilo segue o atributo, e não a tarefa: o teste troca o disabled dos dois botões, lê de novo e devolve.
  let desligado, religado;
  ba.disabled = true;
  bf.disabled = false;
  try {
    desligado = estado(ba);
    religado = estado(bf);
  } finally {
    ba.disabled = false;
    bf.disabled = true;
    parado(ba);
    parado(bf);
  }
  const peloAtributo = 'o estilo do botão desligado vem do prefixo disabled:, que olha o atributo disabled do botão, e não de uma condição com feita no className';
  ok(desligado[0] === '0.5' && desligado[1] === 'not-allowed', 'o teste desligou o botão de ' + ABERTA + ' (com o atributo disabled), e ele ficou com opacidade ' + desligado[0] + ' e cursor ' + desligado[1] + ': ' + peloAtributo);
  ok(religado[0] === '1' && religado[1] !== 'not-allowed', 'o teste religou o botão de ' + FEITA + ' (sem o atributo disabled), e ele ficou com opacidade ' + religado[0] + ' e cursor ' + religado[1] + ': ' + peloAtributo);
});

test('mobile first: nada do celular se desfaz numa tela maior', async () => {
  const desfaz = await desligamAoAlargar(390, 1024);
  ok(!desfaz.length, 'a classe ' + desfaz[0] + ' vale no celular e deixa de valer numa tela maior: é desktop first. Mobile first, a base sem prefixo é o celular, e o sm: acrescenta o que muda a partir de 640 px');
});

test('só utilitários, no className, e nenhum aviso no console', () => {
  const a = atalho();
  ok(!a, a);
  const e = avisoNoConsole();
  ok(!e, e);
});`,
          explain: c`No formulário, a ´<div>´ é um flex em coluna com ´gap-2´ (os itens esticam e ocupam a largura toda) e ´sm:flex-row´ a partir de 640 px, quando o ´sm:flex-1´ dá a sobra ao campo. O campo tem ´focus:outline-2 focus:outline-teal-600´, e o botão, ´hover:bg-teal-700´ e o contorno com ´focus-visible:´. No cartão, o ´<li>´ é o ´group´ e tem o próprio ´hover:border-teal-500´; o título da aberta tem ´group-hover:text-teal-700´, e o ternário escolhe entre as duas strings inteiras. O botão desligado usa ´disabled:opacity-50 disabled:cursor-not-allowed´. ´focus:´ no lugar de ´focus-visible:´ no contorno do botão também passa, porque o teste chega ao botão pelo Tab, e ´enabled:hover:´ ou ´md:hover:´ no lugar do ´hover:´ também. Um ´ring´ no campo (´focus:ring-2´) desenha o foco com uma sombra, e não com o ´outline´ pedido: sozinho, ele deixa o contorno padrão do navegador aparecer, e o teste aponta esse contorno; com ´focus:outline-none´ junto, o teste diz que o foco virou um anel. A opacidade escolhida com ´feita´ no ´className´ (´feita ? 'opacity-50' : ''´) não passa: o teste desliga e religa os botões, e o estilo tem de seguir o atributo. Uma classe montada, como ´text-§{feita ? 'slate-400' : 'slate-900'}´, não gera CSS, e o teste aponta qual.` },
      ],
    },

    // ─────────────────────────────── Lição 4 (opcional) ───────────────────────────────
    {
      id: 'tailwind-01-l4', opcional: true, title: 'O Tailwind no seu projeto e os valores arbitrários', minutes: 15,
      refs: [R.vite(), R.editor(), R.custom('Using arbitrary values'), R.tema()],
      theory: c`
As telas daqui montam o Tailwind no servidor da trilha. No seu projeto do Vite, quem monta é o plugin oficial.

### Instalar no projeto do Vite

No projeto criado com ´npm create vite@latest … -- --template react´ (a lição opcional do módulo Componentes, props e eventos):

´´´sh
npm install tailwindcss @tailwindcss/vite
´´´

No ´vite.config.js´, o plugin entra ao lado do plugin do React:

´´´js
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
´´´

E o ´src/index.css´, que o ´main.jsx´ já importa, fica só com:

´´´css
@import "tailwindcss";
´´´

- Rode ´npm run dev´: as classes que você escreve nos ´.jsx´ ganham CSS na hora, sem reiniciar.
- O template traz estilos de exemplo no ´index.css´ e no ´App.css´: apague-os, para eles não brigarem com os utilitários.
- O Tailwind 4 não procura um ´tailwind.config.js´, que tutoriais antigos mandam criar: as cores e medidas da marca vão no próprio CSS, com ´@theme´, assunto do módulo Componentes reaproveitáveis e tema escuro.
- A extensão Tailwind CSS IntelliSense, do VS Code, completa os nomes das classes e mostra o CSS de cada uma quando você para o mouse em cima.

### Valores arbitrários

Quando a escala não tem a medida, os colchetes aceitam um valor qualquer:

´´´jsx
<aside className="w-[420px] max-w-full">…</aside>
<div className="grid grid-cols-[12rem_1fr] gap-4">…</div>
<p className="text-[#1f7a8c]">…</p>
´´´

- O que vai entre os colchetes é CSS: ´w-[420px]´ gera ´width: 420px´.
- Espaço não pode, porque separaria duas classes: no lugar dele vai ´_´. ´grid-cols-[12rem 1fr]´ vira duas classes que não existem, e nada é gerado; ´grid-cols-[12rem_1fr]´ gera ´grid-template-columns: 12rem 1fr´.
- Os prefixos funcionam igual: ´md:w-[420px]´, ´hover:bg-[#16606e]´.
- Com uma variável do CSS, há um atalho com parênteses: ´bg-(--cor-da-marca)´ é o mesmo que ´bg-[var(--cor-da-marca)]´.

### Quando preferir o CSS comum

- Se o mesmo valor arbitrário aparece em vários lugares, ele é parte do seu design: vira uma variável do tema (no próximo módulo de Tailwind) ou um componente, e não um ´[#1f7a8c]´ copiado.
- O que nenhum utilitário alcança fica no CSS comum, no ´index.css´, depois do ´@import "tailwindcss";´: um ´@keyframes´ próprio, o estilo de um HTML que você não escreve (o texto que vem de um editor ou de um markdown), o de uma biblioteca de fora.
- Cuidado com a força dele: os utilitários ficam numa camada do CSS (´@layer utilities´), e uma regra comum, fora de camada, vence qualquer regra de dentro de uma, seja qual for a especificidade. Um ´h1 { color: … }´ seu ganha do ´text-teal-700´ do título. Use o CSS comum onde os utilitários não estão.
`,
      exercises: [
        { id: 'tailwind-01-l4-x1', type: 'exemplo', nivel: 1, stack: 'react', tailwind: true,
          refs: [R.custom('Using arbitrary values'), R.custom('Using custom CSS')],
          prompt: c`Valores arbitrários e CSS comum no mesmo projeto. A barra lateral tem 12rem, de um ´grid-cols-[12rem_1fr]´; o aviso tem 420 px, sem passar da coluna numa tela estreita; a cor da barra é um hexadecimal. E a nota do fim, que chega sem classes (como o HTML de um markdown), ganha estilo pelo CSS comum do ´index.css´, depois do ´@import´.`,
          tela: [
            { nome: 'App.jsx', codigo: c`import Nota from './Nota';

export default function App() {
  return (
    // grid-cols-[12rem_1fr]: a barra com 12rem e o conteúdo com o resto (o _ é o espaço)
    <div className="grid min-h-screen grid-cols-[12rem_1fr]">
      <nav className="bg-[#1f7a8c] p-4 text-white">
        <strong>Trilha Tarefas</strong>
      </nav>
      <main className="p-6">
        <h1 className="text-2xl font-bold">Notas</h1>
        {/* 420 px, mas nunca mais largo que a coluna: max-w-full */}
        <aside className="mt-4 w-[420px] max-w-full rounded-lg bg-amber-50 p-4 text-amber-900">
          A nota abaixo chega pronta, sem classes, e o index.css cuida dela.
        </aside>
        <div className="nota mt-4">
          <Nota />
        </div>
      </main>
    </div>
  );
}
` },
            { nome: 'Nota.jsx', codigo: c`// Faz o papel de um HTML que você não escreve (o que um markdown gera):
// as tags vêm sem classe nenhuma.
export default function Nota() {
  return (
    <>
      <h2>Lista de compras</h2>
      <ul>
        <li>Pão</li>
        <li>Leite</li>
        <li>Café</li>
      </ul>
    </>
  );
}
` },
            { nome: 'index.css', codigo: c`@import "tailwindcss";

/* CSS comum, depois do @import: o estilo de um HTML que chega sem classes. */
.nota h2 {
  font-size: 1.125rem;
  font-weight: 600;
}
.nota ul {
  margin-top: 0.5rem;
  padding-left: 1.25rem;
  list-style: disc;
}
` },
            { nome: 'main.jsx', codigo: MAIN },
            { nome: 'index.html', codigo: INDEX_HTML },
          ],
          explain: c`´grid-cols-[12rem_1fr]´ gera ´grid-template-columns: 12rem 1fr´: o ´_´ vira espaço. ´w-[420px] max-w-full´ dá 420 px, mas nunca mais do que a coluna; troque para 390 na prévia e veja o aviso encolher. ´bg-[#1f7a8c]´ é uma cor fora da paleta. A nota não tem classes, como um HTML que vem de fora, e por isso o estilo dela fica no CSS comum, com seletores que descem a partir de ´.nota´. Essas regras vencem qualquer utilitário nos mesmos elementos, porque estão fora da camada dos utilitários.` },

        { id: 'tailwind-01-l4-q1', type: 'quiz', nivel: 1,
          refs: [R.vite()],
          q: 'Depois do `npm install tailwindcss @tailwindcss/vite`, o que falta para as classes ganharem CSS no projeto do Vite?',
          options: [
            'Rodar `npx tailwindcss init`, que cria o `tailwind.config.js` com as classes do projeto',
            'Um `<link>` no `index.html` para o CSS do Tailwind que veio no `node_modules`',
            'O plugin `tailwindcss()` no `vite.config.js` e o `@import "tailwindcss"` no CSS',
            'Nada: o Vite acha o pacote no `node_modules` e gera o CSS das classes sozinho',
          ],
          answer: 2,
          explain: c`O plugin ´tailwindcss()´, nos ´plugins´ do ´vite.config.js´, é quem lê os arquivos e gera o CSS, e o ´@import "tailwindcss"´ no CSS que o ´main.jsx´ importa diz onde ele entra. O ´npx tailwindcss init´ e o ´tailwind.config.js´ são do Tailwind 3. Um ´<link>´ para o pacote traria um CSS sem as suas classes, e o Vite não gera nada só por o pacote estar instalado.` },

        { id: 'tailwind-01-l4-q2', type: 'quiz', nivel: 2,
          refs: [R.custom('Handling whitespace')],
          q: 'Qual classe dá à grade uma coluna de 12rem e outra com o resto da largura?',
          options: [
            '`grid-cols-[12rem 1fr]`',
            '`grid-cols-[12rem_1fr]`',
            '`grid-cols-12rem-1fr`',
            '`grid-cols-(12rem, 1fr)`',
          ],
          answer: 1,
          explain: c`Entre os colchetes vai CSS, e o ´_´ ocupa o lugar do espaço: ´grid-cols-[12rem_1fr]´ gera ´grid-template-columns: 12rem 1fr´. Com o espaço, o ´className´ tem duas classes, ´grid-cols-[12rem´ e ´1fr]´, e nenhuma existe. Sem colchetes, o Tailwind procura ´12rem-1fr´ na escala e não acha. E os parênteses são o atalho de variável do CSS, ´bg-(--cor)´, não uma lista de valores.` },

        { id: 'tailwind-01-l4-q3', type: 'quiz', nivel: 2, lang: 'css',
          refs: [R.custom('Using custom CSS'), R.tema()],
          q: 'O título tem `className="text-2xl text-teal-700"`, e o `index.css` tem a regra abaixo. De que cor o título aparece?',
          code: c`@import "tailwindcss";

h1 {
  color: #1f2328;
}`,
          options: [
            'teal-700: uma classe vence um seletor de tag, que é menos específico',
            'teal-700: o utilitário está no próprio elemento, e o CSS comum, longe',
            'Depende da ordem das classes no className do título',
            '#1f2328: o CSS comum, fora de camada, vence os utilitários',
          ],
          answer: 3,
          explain: c`O Tailwind 4 põe os utilitários numa camada do CSS, ´@layer utilities´. Uma regra fora de qualquer camada vence as regras de dentro de uma camada, seja qual for a especificidade: o seletor de tag ´h1´ ganha da classe ´.text-teal-700´. A ordem das classes no ´className´ não muda isso. O CSS comum serve para o que os utilitários não alcançam, e não para um elemento que já tem utilitários.` },
      ],
    },
  ],
  project: {
    id: 'tailwind-01-p',
    title: 'App de tarefas com Tailwind',
    brief: c`Estilize o app de tarefas em React só com utilitários: barra de topo, cards de tarefa, formulário e botões com estados de hover e foco, adaptando para o celular e o desktop. Parta do projeto do módulo Componentes, props e eventos (ou de um projeto novo do Vite) e instale o Tailwind nele, como na lição opcional. Ainda não há estado: a lista é fixa, e as ações só avisam.

Trabalhe com o DevTools aberto no modo responsivo: confira a tela em 390, 768 e 1280 px, e leia na aba Computed o que cada classe gerou. Quando terminar, cole os arquivos de ´src/´ na entrega desta página, um depois do outro, cada um com o nome dele num comentário.`,
    starter: c`tarefas-react/             o projeto do módulo Componentes, props e eventos
  vite.config.js           plugins: [react(), tailwindcss()]
  src/
    index.css              só @import "tailwindcss";
    main.jsx               como o Vite criou
    App.jsx                a coluna central e o grid de cartões
    dados.js               a lista fixa de tarefas
    components/
      Topo.jsx             título e o botão Nova tarefa, em flex
      FormNovaTarefa.jsx   rótulo, campo e botão: em coluna no celular, em linha numa tela maior
      CartaoDeTarefa.jsx   group, hover, feita riscada e o botão desligado
      Etiqueta.jsx         a cor da lista, de um objeto de classes inteiras

// src/components/Etiqueta.jsx: o começo
const CORES = {
  verde: 'bg-emerald-100 text-emerald-800',
  // …
};`,
    requirements: [
      'O Tailwind instalado no projeto do Vite com `@tailwindcss/vite`: o plugin no `vite.config.js`, o `src/index.css` só com `@import "tailwindcss";`, o `App.css` do template apagado, e nenhum `style={{…}}` nos componentes',
      'Uma barra de topo em flex, com o título à esquerda e o botão Nova tarefa à direita, centralizados na vertical; o conteúdo numa coluna central (`mx-auto` com um `max-w-*` e padding dos lados)',
      'O formulário com o rótulo ligado ao campo, e o campo e o botão Adicionar um embaixo do outro no celular, numa linha a partir de `sm:` ou `md:`, com o campo ocupando a sobra; o campo com um contorno de foco visível (`focus:`) e o botão com `hover:` e `focus-visible:`',
      'Os cartões num grid com `gap`: uma coluna no celular, duas a partir de `md:` e três a partir de `lg:`; cada cartão com padding, borda, cantos e sombra da escala, e o `group` com um `group-hover:` no título',
      'A tarefa feita riscada e mais clara, com as duas strings de classes inteiras num ternário; o botão Concluir com `disabled` nas feitas, e `disabled:opacity-50 disabled:cursor-not-allowed`',
      'Uma etiqueta da lista em cada cartão, com a cor vinda de uma prop por um objeto de classes inteiras, e uma cor padrão quando a lista não tem cor; nenhuma classe montada em pedaços em lugar nenhum',
      'Mobile first, sem `max-*:`; nenhuma rolagem para o lado em 390, 768 e 1280 px, e o texto longo de uma tarefa cortado com `truncate` onde ele dividir a linha com um botão',
    ],
    stretch: [
      'Um valor arbitrário onde a escala não tem a medida, com um comentário dizendo por quê (por exemplo, `grid-cols-[1fr_auto]` no formulário)',
      'Rode `npm run build` e abra o CSS de `dist/assets/`: só as classes que você usou estão lá',
      'Instale a extensão Tailwind CSS IntelliSense e use o autocompletar e o CSS que ela mostra ao parar o mouse em cima de uma classe',
      'O formulário inteiro com um contorno quando o campo tem foco: `focus-within:` no `<form>`',
    ],
  },
});
