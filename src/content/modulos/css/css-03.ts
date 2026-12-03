// Conferido em 2026-12-03: MDN (meta viewport, conceitos de viewport, design responsivo, usando media queries,
// @media e a sintaxe de intervalo, <length> com rem, em e vw, valores e unidades, font-size, clamp() e a nota de
// acessibilidade dele, calc() com rem e vw, max-width, <img> com srcset e sizes, imagens responsivas, <details>,
// <summary>, ::details-content, o atributo popover e a Popover API, prefers-color-scheme, color-scheme,
// propriedades personalizadas) e web.dev (Learn Responsive Design: intro, media queries, macro layouts, typography,
// responsive images, theming, UI patterns; os artigos prefers-color-scheme, color-scheme e min(), max() e clamp()).
// Suporte (browser-compat-data do MDN): ::details-content no Chrome 131, Safari 18.4 e Firefox 143; popover no
// Chrome 114, Firefox 125 e Safari 17.
// Conferido no Chromium do verificador (playwright-core 1.65.2, Chrome 159):
// - num celular emulado (390 px, isMobile), sem a meta viewport a página tem 980 px e (min-width: 768px) vale; com
//   ela, 390 px e não vale; o iframe da tela segue o tema do navegador, não o color-scheme da página que o hospeda;
// - min-width e max-width incluem o valor: a 768 px (min-width: 768px) e (max-width: 768px) valem as duas, e ganha a
//   última; com (min-width: 1024px) antes de (min-width: 768px), a 1200 px valem as duas e fica a de 768;
//   (width >= 768px) é serializado assim no mediaText; (min-width: 48em) vale a partir de 768 px mesmo com
//   html { font-size: 10px }, e com a fonte padrão do navegador em 20 px passa para 960 px;
// - com a fonte padrão em 20 px, 2rem vale 40 px e 14px continua 14 px;
// - clamp(1rem, 0.5rem + 2vw, 2rem): 16 px a 390 e 32 px a 1920; clamp(1.125rem, 0.75rem + 1.5vw, 2.25rem): 18 px a 390 e a 400,
//   30 a 1200, 36 a 1600 e 1920; clamp(1.75rem, 1.25rem + 1.5vw, 3.5rem): 28 px a 390, 35,36 a 1024 e 56 a 2400;
//   clamp(1.5rem, 1.12rem + 1.57vw, 3rem): 24,04 px a 390 e 48 a 1920; 5vw: 19,5 px a 390
//   e 96 a 1920;
// - <img width="1200" height="600"> num cartão de 300 px: max-width: 100% sozinho dá 300 × 600 (achatada); com
//   height: auto, 300 × 150; width: 100% e height: auto, também 300 × 150;
// - srcset 400w/800w/1600w com sizes "(min-width: 768px) 50vw, 100vw", servido por HTTP: 390 px com densidade 1 baixa o
//   de 400, com densidade 2 o de 800 e com 3 o de 1600; 1440 px com densidade 1, o de 800; com URLs data:, o navegador
//   escolhe sempre o de 1600 (por isso a tela não demonstra o srcset);
// - <details> fechado: o ::details-content tem content-visibility: hidden, os links têm retângulo mas
//   checkVisibility() é false, e display: flex neles não os mostra; com ::details-content { content-visibility:
//   visible } (ou display: contents) eles aparecem fechado; o clique e o Enter no <summary> abrem e fecham;
// - popover: fechado tem display: none, um display: flex do autor numa media query vence, e aberto fica no meio da tela;
//   o segundo clique no botão popovertarget fecha;
// - trocar o media.mediaText de uma CSSMediaRule por (width >= 0px) ou (width < 0px) liga e desliga a regra, e voltar o
//   texto original restaura.
import { c, defineModule } from '../../helpers.ts';
import { css, html, mdn, webdev } from '../../refs.ts';

const R = {
  // Lição 1
  responsivo: mdn('Learn_web_development/Core/CSS_layout/Responsive_Design', 'Design responsivo'),
  mqUsando: css('Guides/Media_queries/Using', 'Usando media queries (inglês)', 'en-US'),
  media: css('Reference/At-rules/@media', '@media (inglês)', 'en-US'),
  viewport: html('Reference/Elements/meta/name/viewport', 'A meta viewport (inglês)', 'en-US'),
  conceitosViewport: css('Guides/CSSOM_view/Viewport_concepts', 'Conceitos de viewport (inglês)', 'en-US'),
  gridColunas: css('Reference/Properties/grid-template-columns', 'grid-template-columns'),
  wdMq: webdev('learn/design/media-queries', 'Media queries (inglês)'),
  wdMacro: webdev('learn/design/macro-layouts', 'Layouts da página (inglês)'),
  // Lição 2
  length: css('Reference/Values/length', '<length>: rem, em, vw (inglês)', 'en-US'),
  unidades: mdn('Learn_web_development/Core/Styling_basics/Values_and_units', 'Valores e unidades (inglês)', 'en-US'),
  fontSize: css('Reference/Properties/font-size', 'font-size'),
  clamp: css('Reference/Values/clamp', 'clamp() (inglês)', 'en-US'),
  maxWidth: css('Reference/Properties/max-width', 'max-width'),
  imagensResp: html('Guides/Responsive_images', 'Imagens responsivas'),
  img: html('Reference/Elements/img', '<img>'),
  wdTipografia: webdev('learn/design/typography', 'Tipografia (inglês)'),
  wdImagens: webdev('learn/design/responsive-images', 'Imagens responsivas (inglês)'),
  wdClamp: webdev('articles/min-max-clamp', 'min(), max() e clamp() (inglês)'),
  // Lição 3
  details: html('Reference/Elements/details', '<details>'),
  summary: html('Reference/Elements/summary', '<summary>'),
  detailsContent: css('Reference/Selectors/::details-content', '::details-content (inglês)', 'en-US'),
  popover: html('Reference/Global_attributes/popover', 'O atributo popover (inglês)', 'en-US'),
  contentVisibility: css('Reference/Properties/content-visibility', 'content-visibility (inglês)', 'en-US'),
  prefersColor: css('Reference/At-rules/@media/prefers-color-scheme', 'prefers-color-scheme'),
  colorScheme: css('Reference/Properties/color-scheme', 'color-scheme'),
  variaveis: css('Guides/Cascading_variables/Using_custom_properties', 'Usando propriedades personalizadas (variáveis)'),
  wdTema: webdev('learn/design/theming', 'Temas (inglês)'),
  wdPrefers: webdev('articles/prefers-color-scheme', 'prefers-color-scheme (inglês)'),
  wdColorScheme: webdev('articles/color-scheme', 'color-scheme (inglês)'),
  wdPadroes: webdev('learn/design/ui-patterns', 'Padrões de interface, com o menu (inglês)'),
};

// Começo de todo base.css das telas (somente leitura): as variáveis do app e o reset do box-sizing.
const BASE = c`:root {
  --roxo: #7a3e8c;
  --texto: #1f2328;
  --suave: #59636e;
  --borda: #d0d7de;
  --fundo: #f6f8fa;
  --espaco: 16px;
  --raio: 8px;
}

*, *::before, *::after { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  color: var(--texto);
}`;

// A "foto" das imagens: um desenho SVG de 1200 × 600 px no próprio src (a tela não acessa a internet). As quebras de
// linha ficam só entre as tags: o parser de URL tira as quebras, e o recuo vira espaço entre as tags do SVG.
const FOTO = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='600'>
      <rect width='1200' height='600' fill='%23f1e6f5'/>
      <circle cx='1010' cy='140' r='70' fill='%23f6c453'/>
      <rect y='430' width='1200' height='170' fill='%23c9a6d4'/>
      <rect x='300' y='290' width='420' height='160' rx='12' fill='%23fff'/>
      <path d='M510 290v160' stroke='%23c9a6d4' stroke-width='6'/>
      <rect x='800' y='320' width='120' height='130' rx='18' fill='%237a3e8c'/>
      <circle cx='935' cy='385' r='30' fill='none' stroke='%237a3e8c' stroke-width='14'/>
      </svg>`;

// Todas as @media das folhas da página, inclusive as que estão dentro de outras regras (trecho dos testes).
const MEDIAS = c`const medias = () => {
  const todas = [];
  const andar = (regras) => { for (const r of regras) { if (r instanceof CSSMediaRule) todas.push(r); if (r.cssRules) andar(r.cssRules); } };
  for (const folha of document.styleSheets) andar(folha.cssRules);
  return todas;
};`;

// Cores lidas num canvas, para qualquer formato de cor virar RGB, e o contraste do WCAG (trecho dos testes).
const CORES = c`const pincel = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
const rgb = (cor) => {
  pincel.clearRect(0, 0, 1, 1);
  pincel.fillStyle = '#000';
  pincel.fillStyle = cor;
  pincel.fillRect(0, 0, 1, 1);
  return [...pincel.getImageData(0, 0, 1, 1).data];
};
const hex = (c) => '#' + c.slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('');
const lum = ([r, g, b]) => {
  const canal = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
};
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const fmt = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
// O fundo de um elemento: o primeiro fundo que não é transparente, dele para cima.
const fundoDe = (el) => {
  for (let e = el; e; e = e.parentElement) { const c = rgb(css(e, 'background-color')); if (c[3] > 0) return c; }
  return [255, 255, 255, 255];
};`;

// ── Lição 1, tela: os cartões de tarefa ──
const cartao = (titulo: string, info: string) => `    <li class="tarefa">
      <h2>${titulo}</h2>
      <p>${info}</p>
    </li>`;
const CARTOES_HTML = `<main class="pagina">
  <h1>Hoje</h1>
  <ul class="tarefas">
${[
    cartao('Pagar a conta de luz', 'Hoje, até as 18h · Casa'),
    cartao('Responder o e-mail da Ana', 'Hoje · Trabalho'),
    cartao('Comprar pão', 'Hoje · Compras'),
    cartao('Marcar o dentista', 'Amanhã · Saúde'),
    cartao('Revisar o contrato de aluguel', 'Sexta · Casa'),
    cartao('Estudar media queries', 'Sábado · Estudos'),
  ].join('\n')}
  </ul>
</main>`;
const CARTOES_BASE = c`${BASE}

.pagina { padding: 20px; }
h1 { margin: 0 0 12px; font-size: 1.4rem; }
.tarefas {
  margin: 0;
  padding: 0;
  list-style: none;
}
.tarefa {
  padding: 12px 14px;
  border: 1px solid var(--borda);
  border-radius: var(--raio);
  background: var(--fundo);
}
.tarefa h2 { margin: 0 0 4px; font-size: 1rem; }
.tarefa p {
  margin: 0;
  font-size: 0.9rem;
  color: var(--suave);
}`;

// ── Lição 2, tela: o cartão com a foto ──
const FOTO_HTML = `<!-- A "foto" é um desenho SVG de 1200 × 600 px, escrito
     no próprio src (a linha comprida no fim da tag):
     a tela não acessa a internet. -->
<article class="cartao">
  <img width="1200" height="600"
    alt="Desenho de uma mesa com um caderno e uma xícara"
    src="${FOTO}">
  <h2>Rotina da manhã</h2>
  <p>5 tarefas, a primeira às 7h.</p>
</article>`;
const FOTO_BASE = c`${BASE}

body { padding: 20px; }
.cartao {
  max-width: 640px;
  padding: 12px;
  border: 1px solid var(--borda);
  border-radius: var(--raio);
  background: var(--fundo);
}
.cartao h2 { margin: 12px 0 4px; font-size: 1.15rem; }
.cartao p { margin: 0; color: var(--suave); }`;

// ── Lição 2, tela: o título da capa ──
const CAPA_HTML = c`<header class="capa">
  <p class="data">Quarta, 3 de dezembro</p>
  <h1>Bom dia! Você tem 5 tarefas hoje</h1>
  <p class="resumo">
    2 de casa, 2 do trabalho e 1 de estudos.
  </p>
</header>`;
const CAPA_BASE = c`${BASE}

.capa {
  padding: 24px 20px;
  border-bottom: 1px solid var(--borda);
  background: var(--fundo);
}
.data {
  margin: 0;
  color: var(--roxo);
  font-size: 0.9rem;
  font-weight: 600;
}
h1 { margin: 0.2em 0; line-height: 1.15; }
.resumo { margin: 0; color: var(--suave); }`;

// ── Lição 3, tela: o menu ──
const MENU_HTML = c`<header class="topo">
  <a class="logo" href="#">Tarefas</a>
  <nav aria-label="Principal">
    <ul class="links">
      <li><a href="#hoje">Hoje</a></li>
      <li><a href="#proximas">Próximas</a></li>
      <li><a href="#listas">Listas</a></li>
      <li><a href="#ajustes">Ajustes</a></li>
    </ul>
  </nav>
</header>

<main>
  <h1>Hoje</h1>
  <p>3 tarefas para hoje.</p>
</main>`;
const MENU_HTML_SOLUCAO = c`<header class="topo">
  <a class="logo" href="#">Tarefas</a>
  <nav aria-label="Principal">
    <details class="menu">
      <summary>Menu</summary>
      <ul class="links">
        <li><a href="#hoje">Hoje</a></li>
        <li><a href="#proximas">Próximas</a></li>
        <li><a href="#listas">Listas</a></li>
        <li><a href="#ajustes">Ajustes</a></li>
      </ul>
    </details>
  </nav>
</header>

<main>
  <h1>Hoje</h1>
  <p>3 tarefas para hoje.</p>
</main>`;
const MENU_BASE = c`${BASE}

.topo {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px 16px;
  padding: 12px 20px;
  background: var(--roxo);
  color: white;
}
.topo a { color: white; }
.logo {
  font-size: 1.3rem;
  font-weight: 700;
  text-decoration: none;
}

/* O botão do menu, seja um <summary> ou um <button> */
.topo summary, .topo button {
  padding: 4px 12px;
  border: 1px solid white;
  border-radius: 6px;
  background: none;
  color: white;
  font: inherit;
  cursor: pointer;
}

main { padding: 16px 20px; }
main h1 { margin: 0 0 4px; font-size: 1.4rem; }
main p { margin: 0; color: var(--suave); }`;

// ── Lição 3, tela: o tema escuro ──
const TEMA_HTML = c`<main class="pagina">
  <h1>Hoje</h1>
  <ul class="tarefas">
    <li class="tarefa">
      <label>
        <input type="checkbox"> Pagar a conta de luz
      </label>
      <p>Hoje, até as 18h</p>
    </li>
    <li class="tarefa">
      <label>
        <input type="checkbox" checked> Comprar pão
      </label>
      <p>Hoje</p>
    </li>
    <li class="tarefa">
      <label>
        <input type="checkbox"> Marcar o dentista
      </label>
      <p>Amanhã</p>
    </li>
  </ul>
  <p><a href="#todas">Ver todas as tarefas</a></p>
</main>`;
// Só o layout: as cores ficam todas no cores.css.
const TEMA_BASE = c`*, *::before, *::after { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, sans-serif;
}
.pagina { padding: 20px; }
h1 { margin: 0 0 12px; font-size: 1.4rem; }
.tarefas {
  display: grid;
  gap: 12px;
  margin: 0 0 16px;
  padding: 0;
  list-style: none;
}
.tarefa { padding: 12px 14px; border-radius: 8px; }
.tarefa label { font-weight: 600; }
.tarefa p { margin: 4px 0 0 26px; font-size: 0.9rem; }`;
const TEMA_CORES = c`/* As cores do app: o resto do CSS lê estas variáveis. */
:root {
  --fundo: #ffffff;
  --texto: #1f2328;
  --suave: #59636e;
  --cartao: #f6f8fa;
  --borda: #d0d7de;
}

body {
  background: var(--fundo);
  color: var(--texto);
}
.tarefa {
  background: var(--cartao);
  border: 1px solid var(--borda);
}
.tarefa p { color: var(--suave); }

a { color: #7a3e8c; }`;

export default defineModule({
  id: 'css-03', num: 3, tecnologia: 'css',
  title: 'Layout responsivo',
  summary: 'Fazer a mesma página funcionar bem do celular ao monitor largo.',
  goals: [
    c`Começar pela coluna única do celular e crescer com ´@media (min-width: …)´, pondo os pontos de quebra onde o conteúdo pede`,
    c`Usar ´rem´ nos textos, ´clamp()´ com ´rem´ e ´vw´ num título fluido e imagens que não vazam (´max-width: 100%´ e ´height: auto´), e saber o que ´srcset´ e ´sizes´ fazem`,
    c`Recolher o menu num botão no celular só com HTML e CSS, com ´<details>´ ou ´popover´`,
    c`Seguir o tema do sistema com ´prefers-color-scheme´ e variáveis, e testar larguras e temas no DevTools`,
  ],
  lessons: [
    // ─────────────────────────────── Lição 1 ───────────────────────────────
    {
      id: 'css-03-l1', title: 'Mobile first e media queries', minutes: 40,
      refs: [R.responsivo(), R.mqUsando(), R.viewport(), R.conceitosViewport(), R.wdMq()],
      theory: c`
O app de tarefas do módulo anterior, Flexbox e grid na prática, foi feito para telas largas e aguenta até uns 600 px. Num celular de 390 px, a lista e o formulário lado a lado ficam espremidos, e o card "Hoje" do painel, que ocupa duas colunas, passa da borda. Layout responsivo é o mesmo HTML com um CSS que se adapta à largura da tela.

### A meta viewport

Sem aviso, o navegador do celular desenha a página como se a tela tivesse 980 px de largura e depois encolhe tudo para caber: o texto fica minúsculo, e as media queries enxergam 980 px. Uma linha no ´<head>´ resolve:

´´´html
<meta name="viewport" content="width=device-width, initial-scale=1">
´´´

´width=device-width´ dá à página a largura da tela do aparelho em pixels de CSS: 390 num celular comum, e não 980. É a primeira coisa a conferir quando um layout responsivo "não funciona no celular". O Vite e o Next já põem essa linha nos projetos que criam.

Aqui na trilha, a tela monta o ´<head>´ por você e roda a página num iframe, e a largura que a página enxerga é a do iframe: é por isso que os botões 390, 768 e 1024 da prévia funcionam. Nas suas páginas, como no projeto deste módulo, a meta viewport fica por sua conta.

### Mobile first: comece pela coluna única

Os blocos de uma página já se empilham sozinhos: sem layout nenhum, tudo vira uma coluna, que é quase o layout do celular pronto. Mobile first é escrever esse caso primeiro, fora de qualquer media query, e acrescentar o que muda quando a tela cresce:

´´´css
/* Base: o celular. Uma coluna, com espaço entre as seções */
.pagina {
  display: grid;
  gap: 16px;
}

/* De 768 px para cima: a lista ao lado do formulário */
@media (min-width: 768px) {
  .pagina {
    grid-template-columns: 2fr 1fr;
  }
}
´´´

- ´@media (min-width: 768px)´ lê-se "quando a janela tiver 768 px ou mais". O 768 entra: a 768 px as duas colunas já valem, e a 767 ainda não.
- Dentro da media query vai só o que muda. O ´display´ e o ´gap´ continuam valendo, porque vêm da regra de fora.
- ´max-width´ é o contrário: ´@media (max-width: 767px)´ vale de 767 px para baixo. Começar pelo desktop e desfazer o layout com ´max-width´ também funciona, mas aí o CSS do celular vira uma lista de desfazeres, e é ele que precisa ser o mais simples.
- Os navegadores atuais também aceitam a forma de intervalo: ´@media (width >= 768px)´ diz o mesmo que ´min-width: 768px´.

Com várias media queries, escreva da menor para a maior. A 1200 px, ´min-width: 768px´ e ´min-width: 1024px´ valem as duas, e na cascata ganha a que vem por último: se a de 768 vier depois, ela desfaz a de 1024.

### Onde pôr o ponto de quebra

Não existe uma lista oficial de larguras: os aparelhos mudam todo ano, e uma janela de desktop pode ter qualquer largura. O jeito prático é abrir a página na coluna única, alargar a janela aos poucos e parar onde o layout começa a sobrar, com linhas de texto compridas demais ou cards enormes para pouco conteúdo. O ponto de quebra vai ali, onde o conteúdo pede. Comece com um ou dois. Nos exercícios, a segunda coluna entra em 768 px.

O ponto também pode ser escrito em ´em´: ´@media (min-width: 48em)´ é 768 px com a fonte padrão de 16 px. Numa media query, o ´em´ vale sempre a fonte padrão do navegador, mesmo que o CSS mude a fonte do ´html´. Se a pessoa aumentar a fonte padrão para 20 px, o ponto passa para 960 px, e as duas colunas esperam até haver espaço para o texto maior.

Na lição 3 você testa larguras e temas no DevTools do Chrome.
`,
      exercises: [
        { id: 'css-03-l1-x1', type: 'exemplo', nivel: 1,
          refs: [R.mqUsando(), R.wdMacro()],
          prompt: c`A página do app em três faixas de largura. Use os botões 390, 768 e 1024 da prévia e acompanhe a faixa no topo: no celular, tudo numa coluna; a partir de 768 px, a lista ao lado do formulário; a partir de 1024 px, os cards das listas numa linha só. Depois leia o CSS de cima para baixo: a base é o celular, e cada media query só acrescenta o que muda.`,
          tela: [
            { nome: 'index.html', codigo: c`<!-- Numa página sua, o <head> leva a meta viewport:
     <meta name="viewport"
       content="width=device-width, initial-scale=1">
     Aqui a trilha monta o <head>, e a página roda num
     iframe com a largura dos botões da prévia. -->
<p class="faixa">Faixa: </p>

<main class="pagina">
  <section class="lista">
    <h2>Hoje</h2>
    <ul>
      <li>Pagar a conta de luz</li>
      <li>Responder o e-mail da Ana</li>
      <li>Comprar pão</li>
      <li>Marcar o dentista</li>
    </ul>
  </section>

  <section class="nova">
    <h2>Nova tarefa</h2>
    <form>
      <label for="titulo">Título</label>
      <input id="titulo" name="titulo">
      <button type="submit">Salvar</button>
    </form>
  </section>

  <section class="listas">
    <h2>Listas</h2>
    <div class="cards">
      <div class="card">Casa</div>
      <div class="card">Trabalho</div>
      <div class="card">Estudos</div>
      <div class="card">Saúde</div>
      <div class="card">Compras</div>
      <div class="card">Leitura</div>
    </div>
  </section>
</main>` },
            { nome: 'estilo.css', codigo: c`:root {
  --roxo: #7a3e8c;
  --borda: #d0d7de;
  --fundo: #f6f8fa;
}
*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  color: #1f2328;
}
h2 { margin: 0 0 8px; font-size: 1.1rem; }
ul { margin: 0; padding-left: 18px; }
.faixa {
  margin: 0;
  padding: 6px 16px;
  background: var(--roxo);
  color: white;
  font-size: 0.9rem;
}

/* ── Base: o celular. Uma coluna ── */
.pagina {
  display: grid;
  gap: 16px;
  padding: 16px;
}
.nova {
  padding: 12px;
  border: 1px solid var(--borda);
  border-radius: 8px;
  background: var(--fundo);
}
.nova form { display: grid; gap: 6px; }
.nova input, .nova button {
  padding: 6px 8px;
  font: inherit;
}
.cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.card {
  padding: 10px;
  border: 1px solid var(--borda);
  border-radius: 8px;
}
.faixa::after { content: "celular, até 767 px"; }

/* ── 768 px ou mais: lista ao lado do formulário ── */
@media (min-width: 768px) {
  .pagina {
    grid-template-columns: 2fr 1fr;
    align-items: start;
  }
  /* da primeira à última linha: a largura toda */
  .listas { grid-column: 1 / -1; }
  .cards { grid-template-columns: repeat(3, 1fr); }
  .faixa::after { content: "768 px ou mais"; }
}

/* ── 1024 px ou mais: os seis cards numa linha ──
   Vem depois da de 768: a 1024 px as duas valem,
   e a última ganha */
@media (min-width: 1024px) {
  .cards { grid-template-columns: repeat(6, 1fr); }
  .faixa::after { content: "1024 px ou mais"; }
}` },
          ],
          explain: c`Nenhuma regra da base fala em largura de tela: a ´.pagina´ já é um grid de uma coluna, com ´gap´, e os cards das listas ficam em duas colunas, que cabem até num celular. A ´@media (min-width: 768px)´ acrescenta as colunas da página (´2fr 1fr´) e manda a seção das listas ocupar a linha toda (´grid-column: 1 / -1´, da primeira à última linha da grade). A de 1024 px vem depois da de 768 de propósito: a 1024 px as duas valem, e a última ganha no ´grid-template-columns´ dos cards. O texto da faixa também é CSS: o ´content´ do ´::after´ muda em cada media query.` },

        { id: 'css-03-l1-q1', type: 'quiz', nivel: 1,
          refs: [R.responsivo('mobile first'), R.wdMq()],
          q: 'No CSS mobile first, o que fica fora de qualquer media query?',
          options: [
            'O layout do desktop, e as media queries com `min-width` adaptam ele para o celular',
            'O layout do celular, e as media queries com `min-width` acrescentam o que muda nas telas maiores',
            'Nada de layout: cada largura, inclusive a do celular, ganha a sua própria media query',
            'Só as cores e as fontes, porque todo o layout precisa ficar dentro das media queries',
          ],
          answer: 1,
          explain: c`Mobile first começa pelo caso mais simples, o celular: os blocos já se empilham, então a base fica quase pronta. Cada ´@media (min-width: …)´ vale da largura escrita para cima e só acrescenta o que muda, como as colunas. Começar pelo desktop obriga o celular a desfazer o layout, e uma media query até para a menor largura repete regras à toa. O layout de base também fica fora das media queries, junto com as cores e as fontes.` },

        { id: 'css-03-l1-q2', type: 'quiz', nivel: 1,
          refs: [R.responsivo('Media Queries'), R.wdMacro()],
          q: 'Como escolher o ponto de quebra em que a lista de tarefas ganha uma segunda coluna?',
          options: [
            'Pela largura do celular mais vendido do ano, para a página ficar perfeita nele',
            'Um ponto a cada 100 px de largura, para nenhuma tela ficar sem o seu layout',
            'Alargando a janela aos poucos e pondo o ponto onde a coluna única começa a sobrar',
            'Sempre em 768 px, que é a largura que o CSS usa para separar celular e tablet',
          ],
          answer: 2,
          explain: c`O ponto de quebra vai onde o conteúdo pede: alargando a janela, você vê a largura em que as linhas ficam compridas demais e a segunda coluna passa a caber. Os aparelhos mudam todo ano, e uma janela de desktop pode ter qualquer largura, então uma lista de aparelhos ou um ponto a cada 100 px não acompanha nada. O CSS não tem largura especial: 768 é só um ponto comum.` },

        { id: 'css-03-l1-q3', type: 'quiz', nivel: 2,
          refs: [R.mqUsando('Targeting media features'), R.media('range syntax')],
          q: 'O CSS tem `@media (min-width: 768px)`, que põe a lista em duas colunas, e depois `@media (max-width: 768px)`, que volta para uma coluna. O que acontece numa janela de exatamente 768 px?',
          options: [
            'As duas valem, pois ambas incluem o 768, e ganha a de `max-width`, a última',
            'Só a de `min-width` vale: com duas condições certas, o navegador usa a primeira',
            'Nenhuma das duas vale: o 768 é o limite de cada uma, e o limite fica de fora',
            'Só a de `max-width` vale, porque `min-width: 768px` quer dizer "acima de 768"',
          ],
          answer: 0,
          explain: c`´min-width´ e ´max-width´ incluem o valor escrito: a 768 px as duas condições são verdadeiras, e na cascata ganha a regra que vem por último, aqui a de ´max-width´, com uma coluna. Por isso quem mistura as duas usa 767 numa delas (´max-width: 767px´). Mobile first evita a dúvida: uma base sem media query e media queries só com ´min-width´.` },

        { id: 'css-03-l1-g1', type: 'lacuna', nivel: 2, lang: 'css',
          refs: [R.mqUsando(), R.gridColunas(), R.wdMq()],
          prompt: 'Mobile first: no celular, as seções da página ficam numa coluna; a partir de 768 px, a lista fica ao lado do formulário, com o dobro da largura dele.',
          contexto: 'A 767 px tudo fica numa coluna. A 768 px e acima, duas colunas, a primeira com o dobro da largura da segunda.',
          dicas: [
            'A regra que pergunta pela largura da tela começa com arroba.',
            'Mobile first cresce a partir de uma largura: a condição é o limite de baixo, "pelo menos 768 px".',
            'O dobro da largura, numa grade, é uma conta de frações: a segunda coluna tem uma, e a primeira, duas.',
          ],
          code: c`.pagina {
  display: grid;
  gap: 16px;
}

{{0}} ({{1}}: 768px) {
  .pagina {
    grid-template-columns: {{2}} 1fr;
  }
}`,
          answers: [['@media'], ['min-width'], ['2fr']],
          explain: c`A base não tem media query: o grid de uma coluna, com ´gap´, é o celular. ´@media (min-width: 768px)´ vale de 768 px para cima e acrescenta só as colunas, ´2fr 1fr´: a primeira fica com dois terços do espaço livre e a segunda com um.` },

        { id: 'css-03-l1-t1', type: 'tela', nivel: 3,
          refs: [R.mqUsando(), R.media('min-width'), R.gridColunas(), R.wdMq()],
          prompt: c`A lista de hoje virou cartões. No celular eles ficam um embaixo do outro; numa tela de tablet para cima, cabem dois por linha. Escreva o layout no ´layout.css´, mobile first:

- fora de qualquer media query, a coluna única do celular, com 16 px entre os cartões (a variável ´--espaco´);
- uma ´@media (min-width: …)´ que, a partir de 768 px, põe os cartões em duas colunas de mesma largura, com grid ou flex;
- até 767 px, um cartão por linha; em qualquer largura, os cartões vão de uma borda à outra da lista.

Os testes mudam a largura da página com ´largura()´. Use os botões 390, 768 e 1024 da prévia para ver o que eles veem.`,
          contexto: c`Os testes medem os cartões a 390, 767, 768 e 1024 px. A 390 e a 767: um cartão por linha, cada um com a largura da lista. A 768 e a 1024: a lista com ´display´ grid ou flex e linhas de dois cartões de mesma largura, que juntos vão de uma borda à outra da lista. Em todas as larguras, pelo menos 12 px entre os cartões. E a media query precisa ser mobile first: uma regra que começa a valer em 768 px, e não uma ´max-width´ que desfaz o layout do desktop.`,
          dicas: [
            'Comece pelo celular: a lista vira um grid (ou um flex em coluna) com o espaço entre os cartões, sem media query. Confira no botão 390 da prévia.',
            'A media query mobile first usa o limite de baixo: as regras de dentro valem da largura escrita para cima. Dentro dela vai só o que muda, as colunas.',
            'Na `@media (min-width: 768px)`, a lista ganha duas colunas de frações iguais. Se usou flex com `flex-wrap`, cada cartão precisa da metade da largura menos metade do espaço entre eles.',
          ],
          arquivos: [
            { nome: 'index.html', somenteLeitura: true, starter: CARTOES_HTML, solucao: CARTOES_HTML },
            { nome: 'base.css', somenteLeitura: true, starter: CARTOES_BASE, solucao: CARTOES_BASE },
            { nome: 'layout.css',
              starter: c`/* O layout da lista: uma coluna no celular e
   duas a partir de 768 px. As cores ficam no
   base.css. */
`,
              solucao: c`/* O layout da lista: uma coluna no celular e
   duas a partir de 768 px. As cores ficam no
   base.css. */

.tarefas {
  display: grid;
  gap: var(--espaco);
}

@media (min-width: 768px) {
  .tarefas {
    grid-template-columns: 1fr 1fr;
  }
}` },
          ],
          tests: c`// Cada teste pede a largura dele com largura() logo no começo. Os cartões são agrupados em linhas pela faixa
// vertical que cruzam, e as medidas comparam posições, sem pixel exato.
const lista = $('.tarefas');
const cards = $$('.tarefas > .tarefa');
const nome = (el) => '"' + el.querySelector('h2').textContent.trim() + '"';
const porLinha = () => {
  const linhas = [];
  for (const el of [...cards].sort((a, b) => rect(a).top - rect(b).top)) {
    const atual = linhas[linhas.length - 1];
    if (atual && rect(el).top < Math.max(...atual.map((x) => rect(x).bottom)) - 1) atual.push(el);
    else linhas.push([el]);
  }
  return linhas.map((l) => l.sort((a, b) => rect(a).left - rect(b).left));
};
// As bordas de dentro da lista (sem o padding e a borda dela).
const dentro = () => {
  const r = lista.getBoundingClientRect();
  const n = (p) => parseFloat(css(lista, p)) || 0;
  return { left: r.left + n('padding-left') + n('border-left-width'), right: r.right - n('padding-right') - n('border-right-width') };
};
const espacoEntre = (linhas, onde) => {
  for (const linha of linhas) {
    for (let i = 1; i < linha.length; i++) {
      const e = rect(linha[i]).left - rect(linha[i - 1]).right;
      ok(e >= 12, ´§{onde}, entre §{nome(linha[i - 1])} e §{nome(linha[i])} há §{e} px: deixe 16 px entre os cartões´);
    }
  }
  for (let i = 1; i < linhas.length; i++) {
    const e = Math.min(...linhas[i].map((el) => rect(el).top)) - Math.max(...linhas[i - 1].map((el) => rect(el).bottom));
    ok(e >= 12, ´§{onde}, entre a linha de §{nome(linhas[i - 1][0])} e a de §{nome(linhas[i][0])} há §{e} px: deixe 16 px entre os cartões, também na vertical´);
  }
};
const umPorLinha = (onde, antes) => {
  const linhas = porLinha();
  const cheia = linhas.find((l) => l.length > 1);
  ok(!cheia, cheia ? ´§{onde}, §{nome(cheia[0])} e §{nome(cheia[1])} estão lado a lado: §{antes ? 'as duas colunas começam em 768 px, nem antes' : 'no celular, um cartão por linha'}´ : '');
  const d = dentro();
  for (const el of cards) {
    const r = el.getBoundingClientRect();
    ok(Math.abs(r.left - d.left) <= 2 && Math.abs(r.right - d.right) <= 2, ´§{onde}, o cartão §{nome(el)} tem §{Math.round(r.width)} px e a lista tem §{Math.round(d.right - d.left)} por dentro: com um cartão por linha, ele ocupa a largura toda (largura fixa em px não acompanha a tela)´);
  }
  ok(document.documentElement.scrollWidth <= innerWidth + 1, ´§{onde}, a página vaza para o lado´);
  espacoEntre(linhas, onde);
};
${MEDIAS}

test('a 390 px, um cartão por linha, na largura da lista', async () => {
  ok(lista && cards.length === 6, 'o index.html precisa continuar como veio: a lista .tarefas com seis cartões .tarefa');
  await largura(390);
  umPorLinha('a 390 px', false);
});

test('a 767 px, ainda um cartão por linha', async () => {
  await largura(767);
  umPorLinha('a 767 px', true);
});

test('a partir de 768 px, dois cartões por linha, com grid ou flex', async () => {
  // As @media que valem a 767 px: se alguma mudou na largura medida, o ponto de quebra está certo, e um cartão
  // sozinho na linha vem da conta das larguras.
  const regras = medias();
  await largura(767);
  const a767 = regras.map((r) => matchMedia(r.media.mediaText).matches);
  for (const w of [768, 1024]) {
    await largura(w);
    const onde = ´a §{w} px´;
    const mudou = regras.some((r, i) => matchMedia(r.media.mediaText).matches !== a767[i]);
    const d = css(lista, 'display');
    const flutua = cards.some((el) => css(el, 'float') !== 'none');
    ok(['grid', 'inline-grid', 'flex', 'inline-flex'].includes(d), ´§{onde}, a lista precisa de display: grid ou flex (agora é "§{d}")§{flutua ? ': float não monta colunas que acompanham a tela' : ''}´);
    for (const el of cards) {
      ok(!['absolute', 'fixed'].includes(css(el, 'position')), ´o cartão §{nome(el)} precisa ficar no fluxo do grid ou do flex: position absolute ou fixed tira ele de lá´);
    }
    const linhas = porLinha();
    const torta = linhas.find((l) => l.length !== 2);
    ok(!torta, !torta ? '' : torta.length > 1
      ? ´§{onde}, há §{torta.length} cartões na mesma linha: são duas colunas´
      : mudou
        ? ´§{onde}, o cartão §{nome(torta[0])} está sozinho na linha, mesmo com a @media valendo: a largura dos cartões mais o espaço entre eles passa de 100% da lista. Com flex-wrap, cada cartão fica com metade da largura menos metade do espaço, calc(50% - 8px); com grid, duas colunas de 1fr já descontam o gap´
        : ´§{onde}, o cartão §{nome(torta[0])} está sozinho na linha: a partir de 768 px são dois cartões por linha (min-width: 768px vale para 768 e acima)´);
    const dd = dentro();
    for (const [a, b] of linhas) {
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const sobra = Math.round(dd.right - rb.right);
      ok(Math.abs(ra.left - dd.left) <= 2 && Math.abs(sobra) <= 2, ´§{onde}, §{nome(a)} e §{nome(b)} não vão de uma borda à outra da lista (§{sobra > 0 ? ´sobram §{sobra} px à direita´ : ´passam §{-sobra} px da borda´}): as colunas dividem a largura, sem largura fixa em px´);
      ok(Math.abs(ra.width - rb.width) <= 2, ´§{onde}, §{nome(a)} tem §{Math.round(ra.width)} px e §{nome(b)} tem §{Math.round(rb.width)}: as duas colunas têm a mesma largura´);
    }
    espacoEntre(linhas, onde);
  }
});

test('mobile first: a media query começa a valer em 768 px', async () => {
  const regras = medias();
  ok(regras.length, 'o layout.css não tem nenhuma @media: as duas colunas entram numa @media (min-width: 768px)');
  await largura(767);
  const antes = regras.map((r) => matchMedia(r.media.mediaText).matches);
  await largura(768);
  const depois = regras.map((r) => matchMedia(r.media.mediaText).matches);
  const liga = regras.filter((r, i) => !antes[i] && depois[i]);
  const desliga = regras.filter((r, i) => antes[i] && !depois[i]);
  ok(liga.length, desliga.length
    ? ´a @media §{desliga[0].media.mediaText} é desktop first: ela desfaz as duas colunas abaixo de 768 px. Mobile first começa pela coluna única, fora de media query, e põe as duas colunas numa @media (min-width: 768px)´
    : 'nenhuma @media começa a valer em 768 px: as duas colunas entram numa @media (min-width: 768px), que vale de 768 px para cima');
});`,
          explain: c`A base tem só o grid de uma coluna com o ´gap´: é o celular, e vale em todas as larguras. A media query acrescenta as duas colunas a partir de 768 px, e o ´gap´ continua valendo entre as colunas e as linhas. ´repeat(2, 1fr)´ dá o mesmo resultado, e ´@media (min-width: 48em)´ também começa em 768 px com a fonte padrão. Com flex, a lista leva ´flex-wrap: wrap´ e o cartão ´flex: 1 1 100%´ na base e ´flex-basis: calc(50% - 8px)´ na media query: funciona, mas a conta do espaço fica por sua conta, e por isso o grid é o mais direto aqui.` },
      ],
    },

    // ─────────────────────────────── Lição 2 ───────────────────────────────
    {
      id: 'css-03-l2', title: 'Unidades fluidas e imagens', minutes: 45,
      refs: [R.length('rem'), R.clamp(), R.imagensResp(), R.wdTipografia()],
      theory: c`
Uma página responsiva não muda só nos pontos de quebra. Entre um ponto e outro, as medidas relativas acompanham a tela e as preferências da pessoa.

### ´rem´ e ´px´

´1rem´ é o tamanho da fonte do elemento raiz, o ´html´. Sem nada no CSS, é a fonte padrão do navegador: 16 px, até a pessoa mudar isso nas configurações (no Chrome, em Aparência, Tamanho da fonte). Quem enxerga pouco aumenta esse padrão, e tudo o que está em ´rem´ cresce junto; o que está em ´px´ fica igual.

´´´css
h1 { font-size: 2rem; }      /* 32 px no padrão; 40 px com a fonte padrão em 20 */
.prazo { font-size: 14px; }  /* 14 px sempre */
´´´

Use ´rem´ no tamanho dos textos, e nos espaços que devem crescer com eles. Use ´px´ no que não deve crescer com a fonte, como a espessura de uma borda.

´em´ é parecido, mas vale a fonte do próprio elemento (no ´font-size´, a do pai), então ele se multiplica em elementos aninhados. Para o tamanho dos textos, o ´rem´ é mais previsível.

### ´%´ e ´vw´

- ´%´ numa largura é uma fração da largura do pai: ´width: 50%´ é metade da caixa onde o elemento está.
- ´1vw´ é 1% da largura da janela: a 390 px, ´1vw´ vale 3,9 px; a 1440, 14,4 px.

Um título em ´vw´ acompanha a tela, mas sem freio: ´font-size: 5vw´ dá 19,5 px a 390 e 96 px a 1920. E ele não cresce com o zoom do navegador, porque o zoom muda a largura da janela em pixels de CSS e o ´vw´ vai junto.

### Título fluido com ´clamp()´

´clamp(MÍNIMO, PREFERIDO, MÁXIMO)´ usa o valor preferido, mas nunca menos que o mínimo nem mais que o máximo:

´´´css
h2 {
  font-size: clamp(1.125rem, 0.75rem + 1.5vw, 2.25rem);
}
´´´

| Janela | ´0.75rem + 1.5vw´ | Resultado |
|---|---|---|
| 390 px | 12 + 5,85 = 17,85 px | 18 px (o mínimo, ´1.125rem´) |
| 1200 px | 12 + 18 = 30 px | 30 px |
| 1920 px | 12 + 28,8 = 40,8 px | 36 px (o máximo, ´2.25rem´) |

- O ´rem´ dentro do valor do meio deixa o texto crescer com o zoom e com a fonte padrão; o ´vw´, com a largura.
- Você vai ver muito a forma do próprio MDN, ´clamp(1rem, 2.5vw, 2rem)´, com ´vw´ sozinho no meio. Ela funciona, mas entre o mínimo e o máximo o texto não cresce com o zoom nem com a fonte padrão. Por isso, nos exercícios daqui, o valor do meio soma ´rem´ e ´vw´.
- Dentro de ´clamp()´ a conta funciona sem ´calc()´.
- O MDN recomenda um máximo de pelo menos o dobro do mínimo, como aqui (18 e 36 px), para o texto conseguir chegar a 200% com o zoom.

Para achar o valor do meio, escolha duas larguras e o tamanho que você quer em cada uma. Exemplo: 18 px a 400 px e 36 px a 1600 px.

1. O texto cresce 18 px em 1200 px de largura: 1,5 px a cada 100 px de janela, ou seja, ´1.5vw´.
2. A 400 px, ´1.5vw´ vale 6 px. Faltam 12 px para os 18: ´0.75rem´.
3. O valor do meio é ´0.75rem + 1.5vw´, e o mínimo e o máximo são os tamanhos das duas pontas: ´clamp(1.125rem, 0.75rem + 1.5vw, 2.25rem)´.

### Imagens que não vazam

Uma imagem aparece no tamanho do arquivo: uma foto de 1200 px de largura passa de qualquer celular. Quase todo projeto tem esta regra:

´´´css
img {
  max-width: 100%;
  height: auto;
}
´´´

- ´max-width: 100%´ põe um teto: a imagem nunca passa da largura do pai, mas também não estica além do tamanho original quando sobra espaço. ´width: 100%´ estica sempre, até uma imagem pequena.
- ´height: auto´ calcula a altura pela proporção. O HTML deve ter ´width´ e ´height´ na imagem (´<img src="foto.jpg" width="1200" height="600" alt="…">´): com eles, o navegador reserva o espaço antes de o arquivo chegar, e a página não pula. Só que, sem ´height: auto´ no CSS, a altura do HTML continua valendo, e a imagem encolhe só na largura: fica achatada.

### ´srcset´ e ´sizes´: o navegador escolhe o arquivo

Mandar uma foto de 1600 px para um celular gasta dados à toa. Com ´srcset´ você lista os tamanhos que tem, e o navegador escolhe:

´´´html
<img
  src="foto-800.jpg"
  srcset="foto-400.jpg 400w, foto-800.jpg 800w, foto-1600.jpg 1600w"
  sizes="(min-width: 768px) 50vw, 100vw"
  width="1600" height="800"
  alt="A mesa de trabalho com o caderno de tarefas">
´´´

- Em ´srcset´, cada arquivo vem com a largura real dele: ´400w´ é um arquivo de 400 px.
- ´sizes´ diz quanto a imagem vai ocupar na página: metade da janela a partir de 768 px, a janela toda abaixo disso. Vale a primeira condição verdadeira.
- O navegador multiplica esse espaço pela densidade da tela e baixa o menor arquivo que chega lá. Num celular de 390 px com tela de densidade 2, a imagem ocupa 390 px e precisa de 780 px reais: ´foto-800.jpg´. Num desktop de 1440 px com densidade 1, ela ocupa 720: também ´foto-800.jpg´.
- A palavra final é do navegador, que pode levar em conta outras coisas, como a conexão. O ´src´ fica para navegadores sem ´srcset´.

A tela da trilha não serve arquivos (as imagens dos exercícios vêm dentro do próprio ´src´), então o ´srcset´ fica para o projeto.
`,
      exercises: [
        { id: 'css-03-l2-x1', type: 'exemplo', nivel: 1,
          refs: [R.clamp(), R.maxWidth(), R.wdTipografia()],
          prompt: c`Um cartão com uma foto de 1200 px e um título fluido. Use os botões 390, 768 e 1024 da prévia e leia a linha roxa embaixo do texto: ela mostra a largura da janela e o tamanho calculado do título. Compare a foto do cartão, com ´max-width: 100%´, com a mesma foto embaixo, sem nada.`,
          tela: [
            { nome: 'index.html', codigo: `<!-- A "foto" é um desenho SVG de 1200 × 600 px, escrito
     no próprio src (a linha comprida no fim da tag):
     a tela não acessa a internet. -->
<article class="cartao">
  <img width="1200" height="600"
    alt="Desenho de uma mesa com um caderno e uma xícara"
    src="${FOTO}">
  <h1>Rotina da manhã</h1>
  <p>5 tarefas, a primeira às 7h (texto em rem).</p>
  <p class="medida"></p>
</article>

<h2>A mesma foto, sem max-width</h2>
<div class="palco">
  <img class="crua" alt="">
</div>` },
            { nome: 'estilo.css', codigo: c`:root {
  --roxo: #7a3e8c;
  --borda: #d0d7de;
}
*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 16px;
  font-family: system-ui, sans-serif;
  color: #1f2328;
}

.cartao {
  max-width: 640px;
  padding: 12px;
  border: 1px solid var(--borda);
  border-radius: 8px;
}

/* A foto nunca passa da largura do cartão,
   e a altura segue a proporção */
.cartao img {
  display: block;
  max-width: 100%;
  height: auto;
}

/* O título: nunca menos que 1.75rem (28 px) nem mais
   que 3.5rem (56 px); no meio, acompanha a janela */
h1 {
  margin: 12px 0 4px;
  font-size: clamp(1.75rem, 1.25rem + 1.5vw, 3.5rem);
  line-height: 1.15;
}
p { margin: 0 0 4px; font-size: 1rem; }
.medida {
  color: var(--roxo);
  font-family: ui-monospace, monospace;
  font-size: 0.85rem;
}

/* Sem max-width, a foto tem os 1200 px do arquivo:
   ela vaza, e a caixa tracejada ganha rolagem */
h2 { margin: 24px 0 8px; font-size: 1rem; }
.palco {
  max-width: 640px;
  overflow: auto;
  border: 2px dashed var(--borda);
}
.crua { display: block; }` },
            { nome: 'medida.js', codigo: c`// A segunda foto usa o mesmo arquivo da primeira.
const foto = document.querySelector('.cartao img');
document.querySelector('.crua').src = foto.src;

// Mostra a largura da janela e o tamanho do título.
const titulo = document.querySelector('h1');
const medida = document.querySelector('.medida');
function mostrar() {
  const tamanho = getComputedStyle(titulo).fontSize;
  medida.textContent =
    ´janela: §{innerWidth} px · título: §{tamanho}´;
}
addEventListener('resize', mostrar);
mostrar();` },
          ],
          explain: c`O ´max-width: 100%´ segura a foto na largura de dentro do cartão em qualquer tela, e o ´height: auto´ recalcula a altura pela proporção; sem ele, o ´height="600"´ do HTML deixaria a foto achatada. A segunda foto não tem nada disso e mostra os 1200 px do arquivo, com rolagem. No título, a linha roxa mostra o tamanho calculado: a 390 px o valor do meio dá 25,85 px, abaixo do mínimo, e vale 28 px; a 1024, ´1.25rem + 1.5vw´ dá 35,36 px; o máximo, 56 px (o dobro do mínimo, como o MDN recomenda), só chega numa janela de 2400 px. O parágrafo em ´rem´ não muda com a largura, mas cresce se você aumentar a fonte padrão do navegador.` },

        { id: 'css-03-l2-q1', type: 'quiz', nivel: 1,
          refs: [R.length('rem'), R.unidades('rem'), R.fontSize()],
          q: 'A página tem `h1 { font-size: 2rem }` e `.prazo { font-size: 14px }`. A pessoa muda a fonte padrão do navegador de 16 para 20 px. O que acontece?',
          options: [
            'Nada muda: o CSS da página vence a configuração do navegador',
            'Os dois crescem 25%: o h1 vai para 40 px e o prazo para 17,5 px',
            'O prazo cresce para 17,5 px, e o h1 continua com 32 px',
            'O h1 passa de 32 para 40 px, e o prazo continua com 14 px',
          ],
          answer: 3,
          explain: c`´rem´ é a fonte do ´html´, que sem CSS é a fonte padrão do navegador: com 20 px, ´2rem´ vale 40. O ´px´ é fixo e não acompanha a configuração. Por isso o tamanho dos textos fica em ´rem´: quem precisa de letra maior aumenta o padrão, e a página cresce junto.` },

        { id: 'css-03-l2-q2', type: 'quiz', nivel: 2,
          refs: [R.clamp(), R.wdClamp()],
          q: 'Com `font-size: clamp(1rem, 0.5rem + 2vw, 2rem)`, qual é o tamanho do texto numa janela de 390 px e numa de 1920 px?',
          options: [
            '15,8 px a 390 e 46,4 px a 1920',
            '16 px a 390 e 32 px a 1920',
            '16 px a 390 e 46,4 px a 1920',
            '8 px a 390 e 32 px a 1920',
          ],
          answer: 1,
          explain: c`A 390 px, ´0.5rem + 2vw´ dá 8 + 7,8 = 15,8 px, abaixo do mínimo: vale 16 px (´1rem´). A 1920 px, dá 8 + 38,4 = 46,4 px, acima do máximo: vale 32 px (´2rem´). 15,8 e 46,4 são o valor do meio sem os limites, e 8 px é só o ´0.5rem´, sem o ´vw´.` },

        { id: 'css-03-l2-q3', type: 'quiz', nivel: 2,
          refs: [R.imagensResp('sizes'), R.img('srcset'), R.wdImagens()],
          q: 'Um celular de 390 px, com tela de densidade 2, abre a página com a imagem abaixo. Que arquivo o navegador baixa, normalmente?',
          code: c`<img
  src="foto-800.jpg"
  srcset="foto-400.jpg 400w, foto-800.jpg 800w, foto-1600.jpg 1600w"
  sizes="(min-width: 768px) 50vw, 100vw"
  alt="A mesa de trabalho">`,
          options: [
            '`foto-400.jpg`, porque a imagem ocupa 390 px e ele é o arquivo mais próximo disso',
            '`foto-1600.jpg`, porque o navegador baixa o maior para garantir a qualidade',
            '`foto-800.jpg`, porque a imagem ocupa 390 px e a densidade 2 pede 780 px reais',
            '`foto-800.jpg`, porque o `src` ganha do `srcset` quando os dois estão no HTML',
          ],
          answer: 2,
          explain: c`Abaixo de 768 px vale o ´100vw´ do ´sizes´: a imagem ocupa a janela toda, 390 px. Com densidade 2, isso pede 780 pixels reais, e o menor arquivo que chega lá é o de 800. O de 400 serviria a uma tela de densidade 1. Com descritores ´w´ no ´srcset´, o ´src´ nem entra na escolha: ele fica para navegadores sem ´srcset´. E baixar sempre o maior jogaria fora o motivo do ´srcset´, que é economizar dados.` },

        { id: 'css-03-l2-g1', type: 'lacuna', nivel: 2, lang: 'css',
          refs: [R.clamp(), R.length('vw'), R.maxWidth(), R.wdImagens()],
          prompt: 'O subtítulo vai de 18 px a 36 px, acompanhando a largura da janela. As imagens nunca passam da largura do pai, sem esticar as pequenas e sem achatar.',
          contexto: 'A 390 px o subtítulo tem 18 px; a 1200, 30; a 1920, 36. Uma foto de 1200 px num cartão de 300 px fica com 300 × 150, e um ícone de 48 px continua com 48.',
          dicas: [
            'A primeira lacuna é a função que recebe o mínimo, o valor preferido e o máximo.',
            'A unidade que acompanha a largura da janela tem duas letras: 1 dela é 1% da janela.',
            'A propriedade da imagem é um teto de largura, não uma largura; e a altura é calculada pela proporção, com o valor automático.',
          ],
          code: c`h2 {
  font-size: {{0}}(1.125rem, 0.75rem + 1.5{{1}}, 2.25rem);
}

img {
  {{2}}: 100%;
  height: {{3}};
}`,
          answers: [['clamp'], ['vw'], ['max-width'], ['auto']],
          explain: c`´clamp(1.125rem, 0.75rem + 1.5vw, 2.25rem)´ usa ´0.75rem + 1.5vw´ enquanto ele fica entre 18 e 36 px. ´max-width: 100%´ é um teto: a imagem grande encolhe até a largura do pai, e a pequena fica no tamanho dela (com ´width: 100%´, ela esticaria). ´height: auto´ faz a altura seguir a proporção, mesmo com ´height´ no HTML.` },

        { id: 'css-03-l2-t1', type: 'tela', nivel: 2,
          refs: [R.maxWidth(), R.imagensResp(), R.wdImagens()],
          prompt: c`O cartão da rotina da manhã tem uma foto de 1200 × 600 px (um desenho SVG, no próprio ´src´), e num celular ela vaza do cartão e da tela. No ´layout.css´, faça a imagem:

- nunca passar da largura do cartão, em nenhuma tela;
- ocupar a largura do cartão (ela é maior que ele);
- manter a proporção, sem achatar. O ´width´ e o ´height´ do HTML continuam lá, como devem.`,
          contexto: c`Os testes medem a 390 e a 1024 px: a imagem começa e termina nas bordas de dentro do cartão, sem passar delas, e a altura é a metade da largura, como no arquivo. A página não pode ganhar rolagem para o lado.`,
          dicas: [
            'A regra vai na imagem do cartão (`.cartao img`), não no cartão: é ela que é maior que o espaço.',
            'Uma largura fixa em px resolve uma tela e quebra outra. A propriedade que põe um teto na largura aceita porcentagem, e 100% é a largura do cartão por dentro.',
            'Se a imagem ficou estreita e alta, achatada, é o `height="600"` do HTML segurando a altura: ela precisa ser calculada pela proporção, com o valor automático.',
          ],
          arquivos: [
            { nome: 'index.html', somenteLeitura: true, starter: FOTO_HTML, solucao: FOTO_HTML },
            { nome: 'base.css', somenteLeitura: true, starter: FOTO_BASE, solucao: FOTO_BASE },
            { nome: 'layout.css',
              starter: c`/* A foto do cartão. As cores estão no base.css. */
`,
              solucao: c`/* A foto do cartão. As cores estão no base.css. */

.cartao img {
  display: block;
  max-width: 100%;
  height: auto;
}` },
          ],
          tests: c`// A foto tem 1200 × 600 px no arquivo. Os testes medem o cartão e a imagem a 390 e a 1024 px.
const cartao = $('.cartao');
const img = $('.cartao img');
// As bordas de dentro do cartão (sem o padding e a borda dele).
const dentro = () => {
  const r = cartao.getBoundingClientRect();
  const n = (p) => parseFloat(css(cartao, p)) || 0;
  return { left: r.left + n('padding-left') + n('border-left-width'), right: r.right - n('padding-right') - n('border-right-width') };
};

test('a foto carregou', async () => {
  ok(cartao && img, 'o index.html precisa continuar como veio: o .cartao com a foto');
  await esperar(() => ok(img.complete && img.naturalWidth === 1200, 'a foto do cartão não carregou'));
});

for (const w of [390, 1024]) {
  test(´a §{w} px, a foto cabe no cartão e ocupa a largura dele´, async () => {
    await largura(w);
    const d = dentro(), r = img.getBoundingClientRect();
    const espaco = Math.round(d.right - d.left);
    ok(r.right <= d.right + 1, ´a §{w} px a foto tem §{Math.round(r.width)} px e o cartão só §{espaco} por dentro: ela vaza. Limite a largura da imagem à do cartão, sem número fixo´);
    ok(Math.abs(r.left - d.left) <= 2 && Math.abs(r.width - espaco) <= 2, ´a §{w} px a foto tem §{Math.round(r.width)} px e o cartão §{espaco} por dentro: ela precisa ocupar a largura do cartão´);
    ok(document.documentElement.scrollWidth <= innerWidth + 1, ´a §{w} px a página vaza para o lado´);
  });
}

test('a foto mantém a proporção, sem achatar', async () => {
  for (const w of [390, 1024]) {
    await largura(w);
    const r = img.getBoundingClientRect();
    const larg = Math.round(r.width), alt = Math.round(r.height);
    ok(Math.abs(r.height / r.width - 0.5) <= 0.02, alt === 600 && larg < 1200
      ? ´a §{w} px a foto ficou com §{larg} × 600 px, achatada: o height="600" do HTML segura a altura. Com height: auto, a altura acompanha a largura´
      : ´a §{w} px a foto tem §{larg} × §{alt} px: ela precisa aparecer inteira, na proporção do arquivo (1200 × 600, a largura é o dobro da altura)´);
  }
});`,
          explain: c`´max-width: 100%´ deixa a foto no tamanho do arquivo até onde cabe e a encolhe até a largura de dentro do cartão quando não cabe; como ela é maior que o cartão nas duas larguras, ocupa a largura toda. ´height: auto´ troca a altura do HTML pela proporção, então 324 px de largura viram 162 de altura. ´width: 100%´ com ´height: auto´ também passa aqui, mas esticaria uma imagem menor que o cartão. O ´display: block´ é opcional: ele só tira o espaço que fica embaixo de uma imagem em linha.` },

        { id: 'css-03-l2-t2', type: 'tela', nivel: 3,
          refs: [R.clamp(), R.length('vw'), R.fontSize(), R.wdTipografia(), R.wdClamp()],
          prompt: c`O título da capa tem o mesmo tamanho em qualquer tela: grande demais no celular, tímido num monitor largo. No ´tipografia.css´, deixe ele fluido com ´clamp()´:

- nunca menos que ´1.5rem´ (24 px) nem mais que ´3rem´ (48 px), em nenhuma largura;
- num celular de 390 px, o mínimo;
- numa tela de 1920 px, o máximo;
- entre um e outro, ele cresce aos poucos com a largura da janela, sem degraus.

Para o valor do meio, use o método da teoria com as duas pontas, e some ´rem´ e ´vw´: com ´vw´ sozinho, o texto não cresce com o zoom.`,
          contexto: c`Os testes leem o tamanho calculado do ´h1´ (o ´font-size´ do ´getComputedStyle´, em px) em várias larguras, com folga de meio pixel: de 320 a 1920 px, sempre entre 24 e 48; 24 a 390 px e 48 a 1920; nunca menor numa largura maior; onde ele está entre os limites, 50 px a mais de janela já aumentam o título; e, numa largura em que ele fica entre 31 e 47 px, os testes passam a fonte do ´html´ de 16 para 20 px, e o título precisa crescer (é a parte em ´rem´ do valor do meio). Por fim, a 1920 px, eles leem o CSS como o navegador guardou (o CSSOM, em ´document.styleSheets´): pegam o ´font-size´ da regra que vale para o ´h1´ e calculam à parte o último valor do ´clamp()´ (ou do ´min()´), que precisa dar 48 px.`,
          dicas: [
            'O `clamp()` vai no `font-size` do `h1` e recebe três valores: o mínimo, o do meio e o máximo, na unidade que o enunciado dá.',
            'O valor do meio precisa dar 24 px ou menos a 390 px e 48 px ou mais a 1920 px. Lembre: 1vw vale 3,9 px a 390 e 19,2 px a 1920.',
            'Com as duas pontas (24 px a 390 e 48 px a 1920), o título cresce 24 px em 1530 px de janela: um pouco mais de 1,5 px a cada 100 px, perto de `1.6vw`. A 390 px, isso dá uns 6 px; o resto até 24 é a parte em `rem`.',
          ],
          arquivos: [
            { nome: 'index.html', somenteLeitura: true, starter: CAPA_HTML, solucao: CAPA_HTML },
            { nome: 'base.css', somenteLeitura: true, starter: CAPA_BASE, solucao: CAPA_BASE },
            { nome: 'tipografia.css',
              starter: c`/* O tamanho do título. Hoje ele é fixo. */
h1 {
  font-size: 2rem;
}`,
              solucao: c`/* O tamanho do título: 24 px a 390 e 48 px a 1920.
   Cresce 24 px em 1530 px de janela (1.57vw); a 390 px,
   1.57vw dá 6,1 px, e o resto até 24 é 1.12rem. */
h1 {
  font-size: clamp(1.5rem, 1.12rem + 1.57vw, 3rem);
}` },
          ],
          tests: c`// O tamanho calculado do título (getComputedStyle, em px) é lido em várias larguras, com folga de 0,5 px.
const h1 = $('h1');
const MIN = 24, MAX = 48;
const tamanho = async (w) => { await largura(w); return parseFloat(css(h1, 'font-size')); };
const fmt = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

test('o título nunca passa dos limites', async () => {
  ok(h1, 'o index.html precisa continuar como veio: o título h1');
  for (const w of [320, 390, 768, 1440, 1920]) {
    const t = await tamanho(w);
    ok(t >= MIN - 0.5, ´a §{w} px o título tem §{fmt(t)} px, menos que o mínimo de 24 px (1.5rem): o primeiro valor do clamp() é o piso´);
    ok(t <= MAX + 0.5, ´a §{w} px o título tem §{fmt(t)} px, mais que o máximo de 48 px (3rem): o último valor do clamp() é o teto´);
  }
});

test('no celular, o mínimo; numa tela larga, o máximo', async () => {
  const t390 = await tamanho(390);
  ok(Math.abs(t390 - MIN) <= 0.5, ´a 390 px o título tem §{fmt(t390)} px: no celular ele fica no mínimo, 24 px. O valor do meio do clamp() ainda está grande nessa largura´);
  const t1920 = await tamanho(1920);
  ok(Math.abs(t1920 - MAX) <= 0.5, ´a 1920 px o título tem §{fmt(t1920)} px: numa tela larga ele chega ao máximo, 48 px. O valor do meio cresce devagar demais: aumente a parte em vw´);
});

test('entre os dois, o título cresce aos poucos, sem degraus', async () => {
  const larguras = [390, 600, 650, 800, 850, 1000, 1050, 1200, 1250, 1440, 1920];
  const t = {};
  for (const w of larguras) t[w] = await tamanho(w);
  for (let i = 1; i < larguras.length; i++) {
    const a = larguras[i - 1], b = larguras[i];
    ok(t[b] >= t[a] - 0.1, ´o título diminuiu de §{fmt(t[a])} px (a §{a} px) para §{fmt(t[b])} px (a §{b} px): ele só cresce com a largura´);
  }
  const valores = larguras.map((w) => t[w]);
  ok(Math.max(...valores) - Math.min(...valores) > 0.5, ´de 390 a 1920 px o título fica sempre com §{fmt(t[390])} px: ele precisa crescer com a largura da janela, pelo clamp() com vw no valor do meio´);
  const meio = [600, 800, 1000, 1200].filter((w) => t[w] > MIN + 0.5 && t[w] < MAX - 0.5);
  ok(meio.length, 'de 600 a 1250 px o título está sempre no mínimo ou no máximo: entre os limites ele precisa crescer aos poucos, com a parte em vw do valor do meio');
  for (const w of meio) {
    ok(t[w + 50] > t[w] + 0.2, ´entre §{w} e §{w + 50} px o título ficou em §{fmt(t[w])} px: ele cresce aos degraus, com media queries. No clamp(), o valor do meio com vw muda a cada pixel de largura´);
  }
});

test('o valor do meio tem uma parte em rem, que cresce com a fonte padrão', async () => {
  // Numa largura em que o título está entre os limites, a fonte do html vai de 16 para 20 px, como quando a
  // pessoa aumenta a fonte padrão do navegador. Com rem no valor do meio, o título cresce junto.
  let w = 0, t16 = 0;
  for (const x of [600, 650, 800, 850, 1000, 1050, 1200, 1250, 1440]) {
    const t = await tamanho(x);
    if (t > 30.5 && t < MAX - 0.5) { w = x; t16 = t; break; }
  }
  ok(w, 'de 600 a 1440 px o título nunca fica entre 31 e 47 px: entre os limites, ele precisa crescer aos poucos com a largura');
  const raiz = document.documentElement;
  const antes = raiz.style.fontSize;
  let t20;
  try {
    raiz.style.fontSize = '20px';
    t20 = parseFloat(css(h1, 'font-size'));
  } finally {
    raiz.style.fontSize = antes;
  }
  ok(t20 > t16 + 0.3, t20 < t16 - 0.3
    ? ´a §{w} px o título tem §{fmt(t16)} px com a fonte do html em 16 px e cai para §{fmt(t20)} com ela em 20 px: a parte em rem do valor do meio é negativa, e o título diminui quando a fonte padrão cresce. Escolha as pontas do enunciado (24 px a 390 e 48 px a 1920), que dão uma parte em rem positiva´
    : ´a §{w} px o título tem §{fmt(t16)} px com a fonte do html em 16 px e continua com §{fmt(t20)} com ela em 20 px: o valor do meio do clamp() não tem parte em rem, e vw e px não crescem com a fonte padrão nem com o zoom. Some uma parte em rem ao vw´);
});

test('o teto do clamp() é 48 px', async () => {
  // O CSS é lido como o navegador guardou (CSSOM): a regra com font-size que vale para o h1 a 1920 px. O último valor
  // do clamp() (ou do min()) é o teto, e ele é calculado à parte, num elemento de teste, porque as larguras dos testes
  // param em 1920 px e não chegam a mostrar se o título continua crescendo depois.
  await largura(1920);
  // Separa uma lista nas vírgulas de cima, sem cortar dentro de parênteses.
  const dividir = (s) => {
    const partes = [];
    let nivel = 0, atual = '';
    for (const ch of s) {
      if (ch === '(') nivel++;
      if (ch === ')') nivel--;
      if (ch === ',' && nivel === 0) { partes.push(atual.trim()); atual = ''; } else atual += ch;
    }
    partes.push(atual.trim());
    return partes;
  };
  // Uma regra aninhada vale junto com a de fora: o & vira :is(seletor de fora), e sem & cada parte da lista fica
  // dentro do seletor de fora. As @media e @layer aninhadas, e as declarações soltas dentro delas, ficam com o de fora.
  const aninhar = (sel, pai) => {
    if (!pai) return sel;
    if (sel.includes('&')) return sel.replaceAll('&', ´:is(§{pai})´);
    return dividir(sel).map((p) => ´:is(§{pai}) §{p}´).join(', ');
  };
  const regras = [];
  const visitar = (lista, pai) => {
    for (const r of lista) {
      if (r.media) { if (r.cssRules && matchMedia(r.media.mediaText).matches) visitar(r.cssRules, pai); continue; }
      const sel = typeof r.selectorText === 'string' ? aninhar(r.selectorText, pai) : pai;
      if (r.style && sel) {
        let vale = false;
        try { vale = h1.matches(sel); } catch { vale = false; }
        if (vale && r.style.getPropertyValue('font-size')) regras.push(r);
      }
      if (r.cssRules) visitar(r.cssRules, sel);
    }
  };
  for (const folha of document.styleSheets) visitar(folha.cssRules, null);
  ok(regras.length, 'não achei no CSS uma regra com font-size para o h1: o clamp() vai no font-size do h1, no tipografia.css');
  // Se houver mais de uma, vale a última (as regras de base.css não mexem no font-size do h1). O CSSOM já abre o
  // atalho font em font-size, então font: 700 clamp(...)/1.2 sans-serif também conta.
  let valor = regras[regras.length - 1].style.getPropertyValue('font-size').trim();
  const vars = getComputedStyle(h1);
  for (let i = 0; i < 5 && valor.includes('var('); i++) {
    valor = valor.replace(/var\(\s*(--[\w-]+)\s*(?:,([^()]*))?\)/g, (_, nomeVar, reserva) => vars.getPropertyValue(nomeVar).trim() || (reserva || '').trim());
  }
  // Separa "nome(a, b, c)" no nome e nos argumentos de cima.
  const funcao = (s) => {
    const m = /^\s*([a-z-]+)\(([\s\S]*)\)\s*$/i.exec(s);
    return m ? { nome: m[1].toLowerCase(), args: dividir(m[2]) } : null;
  };
  const doTeto = (s) => {
    const f = funcao(s);
    if (!f) return null;
    if (f.nome === 'clamp') return f.args.length === 3 ? f.args[2] : null;
    if (f.nome === 'min') return f.args.filter((a) => !/\dv(w|h|i|b|min|max)\b/.test(a)).pop() || f.args[f.args.length - 1];
    if (f.nome === 'max' || f.nome === 'calc') {
      for (const a of f.args) { const t = doTeto(a); if (t) return t; }
    }
    return null;
  };
  const teto = doTeto(valor);
  ok(teto, ´o font-size do título é §{valor}, sem teto: o terceiro valor do clamp(), o máximo, segura o título em 48 px (3rem) nas telas mais largas que 1920 px´);
  const sonda = document.createElement('span');
  sonda.style.fontSize = ´calc(§{teto})´;
  ok(sonda.style.fontSize, ´não consegui ler o último valor do clamp() (§{teto}) como um tamanho´);
  h1.parentElement.appendChild(sonda);
  const px = parseFloat(css(sonda, 'font-size'));
  sonda.remove();
  ok(Math.abs(px - MAX) <= 0.5, ´o último valor do clamp() é §{teto}, que dá §{fmt(px)} px: o teto do título é 48 px (3rem). §{px > MAX ? 'Com ele, o título passa de 48 px nas telas mais largas que 1920 px' : 'Com ele, o título não chega a 48 px'}´);
});`,
          explain: c`Com as pontas 24 px a 390 e 48 px a 1920, o título cresce 24 px em 1530 px de janela, 1,57 px a cada 100 px: ´1.57vw´. A 390 px, ´1.57vw´ vale 6,1 px, e faltam 17,9 px para os 24, perto de ´1.12rem´. Qualquer valor do meio que dê até 24 px a 390 e pelo menos 48 a 1920 também passa: ´1rem + 2vw´ chega ao máximo antes, por volta de 1600 px. Com ´vw´ sozinho no meio (´clamp(1.5rem, 5vw, 3rem)´), o título acompanha a largura, mas não a fonte padrão nem o zoom, e o último teste pega isso. Media queries com tamanhos fixos fazem o título pular de um tamanho para outro, e é isso que o teste dos degraus pega. O teto conta nas telas que os testes não medem: com ´max()´ no lugar do ´clamp()´, ou com o máximo em ´3.5rem´, o título dá 48 px a 1920 e continua crescendo depois, e o último teste lê o CSS para pegar isso.` },
      ],
    },

    // ─────────────────────────────── Lição 3 ───────────────────────────────
    {
      id: 'css-03-l3', title: 'Menu que recolhe e tema do sistema', minutes: 45,
      refs: [R.details(), R.detailsContent(), R.prefersColor(), R.wdTema()],
      theory: c`
Duas peças que quase todo app tem: um menu que no celular vira um botão e um tema escuro que segue o sistema. As duas saem com HTML e CSS, sem JavaScript.

### O menu com ´<details>´

´<details>´ é um bloco que abre e fecha: o ´<summary>´ é o botão, sempre à mostra, e o resto só aparece com ele aberto. O clique abre e fecha, e o teclado também (Tab até o botão e Enter).

´´´html
<nav aria-label="Principal">
  <details class="menu">
    <summary>Menu</summary>
    <ul class="links">
      <li><a href="#hoje">Hoje</a></li>
      <li><a href="#listas">Listas</a></li>
    </ul>
  </details>
</nav>
´´´

No celular, isso já é o menu recolhido. Numa tela larga, o botão some e os links ficam à mostra, numa linha. O detalhe: o ´<details>´ fechado esconde o conteúdo de qualquer jeito, mesmo com ´display: flex´ nos links. Quem esconde é o ´::details-content´, o pseudo-elemento que embrulha o conteúdo: fechado, ele tem ´content-visibility: hidden´. A media query mostra esse pseudo-elemento:

´´´css
.links { margin: 0; padding: 0; list-style: none; }

@media (min-width: 768px) {
  .menu summary { display: none; }
  .menu::details-content { content-visibility: visible; }
  .links { display: flex; gap: 16px; }
}
´´´

O ´::details-content´ funciona do Chrome 131, do Safari 18.4 e do Firefox 143 em diante: todos os navegadores atuais, desde setembro de 2025. Num navegador mais antigo a regra dele é descartada, e no desktop o botão some sem os links aparecerem. Se o seu público usa navegadores velhos, prefira a técnica abaixo.

### A outra técnica: ´popover´

O atributo ´popover´ faz de um elemento um painel que abre por cima da página, e um ´<button popovertarget="id">´ abre e fecha esse painel, sem JavaScript:

´´´html
<nav aria-label="Principal">
  <button type="button" popovertarget="links">Menu</button>
  <ul class="links" id="links" popover>
    <li><a href="#hoje">Hoje</a></li>
    <li><a href="#listas">Listas</a></li>
  </ul>
</nav>
´´´

Fechado, o painel tem ´display: none´; aberto, ele fica por cima de tudo, no meio da tela, até a pessoa clicar fora ou apertar Esc. Na tela larga, a media query esconde o botão e põe a lista na barra: um ´display: flex´ vence o ´display: none´ do navegador, e ´position: static´, ´margin: 0´, ´padding: 0´, ´border: 0´ e ´background: none´ desfazem a aparência de painel. Funciona desde o Chrome 114, o Firefox 125 e o Safari 17, de abril de 2024.

### Tema escuro com ´prefers-color-scheme´

´@media (prefers-color-scheme: dark)´ vale quando a pessoa escolheu o modo escuro no sistema (ou no navegador). Com as cores em variáveis, como no módulo anterior, o tema escuro só redefine as variáveis:

´´´css
:root {
  color-scheme: light dark;
  --fundo: #ffffff;
  --texto: #1f2328;
  --destaque: #7a3e8c;
}

@media (prefers-color-scheme: dark) {
  :root {
    --fundo: #0d1117;
    --texto: #e6edf3;
    --destaque: #d2a8ff;
  }
}

body {
  background: var(--fundo);
  color: var(--texto);
}
´´´

- As regras de fora da media query não mudam: elas leem as variáveis, e as variáveis mudam.
- Uma cor escrita direto, como ´a { color: #7a3e8c }´, fica de fora do tema: no escuro, o roxo escuro some no fundo escuro. Toda cor passa por uma variável.
- ´color-scheme: light dark´ avisa o navegador que a página tem os dois temas: as caixas de marcar, os campos e a barra de rolagem acompanham o tema do sistema.
- No escuro, confira o contraste: texto comum pede pelo menos 4,5 para 1 contra o fundo. O seletor de cor do DevTools mostra esse número.

A prévia da trilha segue o tema do seu sistema, e não o tema da própria trilha.

### Testar no DevTools

No Chrome, com o DevTools aberto:

- **Larguras:** o modo de dispositivo (Cmd+Shift+M no Mac, Ctrl+Shift+M no Windows e no Linux) mostra a página na largura que você digitar, ou num aparelho da lista. Arraste a borda devagar para achar onde o layout pede um ponto de quebra.
- **Tema:** abra o painel Rendering (Cmd+Shift+P ou Ctrl+Shift+P e digite "Rendering") e mude "Emulate CSS media feature prefers-color-scheme" para dark. A página troca de tema sem você mexer no sistema.
- **Regras:** no painel Elements, a aba Styles mostra as regras de dentro de cada ´@media´ que estão valendo, com a condição em cima delas.
`,
      exercises: [
        { id: 'css-03-l3-x1', type: 'exemplo', nivel: 1,
          refs: [R.details(), R.detailsContent(), R.prefersColor()],
          prompt: c`A barra do app com o menu em ´<details>´ e as cores em variáveis. Use os botões 390 e 768 da prévia: no celular, os links ficam atrás do botão Menu (clique para abrir e fechar); a partir de 768 px, eles aparecem numa linha. O tema segue o seu sistema: mude o sistema para o modo escuro, ou para o claro, e veja a página trocar de cores sem nenhuma regra nova.`,
          tela: [
            { nome: 'index.html', codigo: c`<header class="topo">
  <a class="logo" href="#">Tarefas</a>
  <nav aria-label="Principal">
    <details class="menu">
      <summary>Menu</summary>
      <ul class="links">
        <li><a href="#hoje">Hoje</a></li>
        <li><a href="#proximas">Próximas</a></li>
        <li><a href="#listas">Listas</a></li>
      </ul>
    </details>
  </nav>
</header>

<main>
  <h1>Hoje</h1>
  <p class="tema">Tema: </p>
  <ul class="tarefas">
    <li><label>
      <input type="checkbox"> Pagar a conta de luz
    </label></li>
    <li><label>
      <input type="checkbox" checked> Comprar pão
    </label></li>
  </ul>
</main>` },
            { nome: 'estilo.css', codigo: c`:root {
  color-scheme: light dark;
  --fundo: #ffffff;
  --texto: #1f2328;
  --cartao: #f6f8fa;
  --borda: #d0d7de;
  --destaque: #7a3e8c;
  --tema: "claro";
}

/* O tema escuro só troca as variáveis */
@media (prefers-color-scheme: dark) {
  :root {
    --fundo: #0d1117;
    --texto: #e6edf3;
    --cartao: #161b22;
    --borda: #30363d;
    --destaque: #d2a8ff;
    --tema: "escuro";
  }
}

*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 0;
  background: var(--fundo);
  color: var(--texto);
  font-family: system-ui, sans-serif;
}

/* A barra: o logo e o menu */
.topo {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--borda);
  background: var(--cartao);
}
.logo {
  color: var(--destaque);
  font-weight: 700;
  text-decoration: none;
}
.menu summary {
  padding: 4px 10px;
  border: 1px solid var(--borda);
  border-radius: 6px;
  cursor: pointer;
}
.links {
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}
.links a {
  display: block;
  padding: 6px 0;
  color: var(--destaque);
}

/* 768 px ou mais: sem botão, os links numa linha.
   O <details> fechado esconde o conteúdo; aqui
   ele aparece mesmo fechado. */
@media (min-width: 768px) {
  .menu summary { display: none; }
  .menu::details-content {
    content-visibility: visible;
  }
  .links { display: flex; gap: 16px; margin: 0; }
  .links a { padding: 0; }
}

main { padding: 16px; }
h1 { margin: 0 0 8px; font-size: 1.4rem; }
.tema { margin: 0; }
/* o nome do tema também vem de uma variável */
.tema::after { content: var(--tema); font-weight: 600; }
.tarefas {
  display: grid;
  gap: 8px;
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}
.tarefas li {
  padding: 10px 12px;
  border: 1px solid var(--borda);
  border-radius: 8px;
  background: var(--cartao);
}` },
          ],
          explain: c`No celular, o ´<details>´ faz todo o trabalho: fechado, ele esconde a lista, e o ´<summary>´ abre e fecha com o clique ou com o Enter. A partir de 768 px, a media query esconde o ´summary´ e põe ´content-visibility: visible´ no ´::details-content´, que o navegador esconde com o ´<details>´ fechado: os links aparecem sem clique, em fila. No tema, nenhuma regra de fora muda: o ´body´, a barra, os cartões e os links leem as variáveis, e a media query do tema escuro troca só os valores, até o nome do tema que aparece na página (´--tema´, lido pelo ´content´). O ´color-scheme: light dark´ deixa as caixas de marcar no tema do sistema.` },

        { id: 'css-03-l3-q1', type: 'quiz', nivel: 1,
          refs: [R.prefersColor(), R.variaveis(), R.wdTema()],
          q: 'Por que o tema escuro redefine as variáveis em vez de repetir, dentro da media query, as regras de cada elemento?',
          options: [
            'Porque dentro de `@media (prefers-color-scheme: dark)` só se pode escrever variáveis',
            'Porque o navegador troca as variáveis sozinho no modo escuro, mesmo sem a media query',
            'Porque as regras de fora já leem as cores das variáveis: com os valores novos, a página toda muda',
            'Porque as variáveis são mais rápidas para o navegador do que as propriedades comuns',
          ],
          answer: 2,
          explain: c`O ´body´, os cartões e os links já usam ´var(--fundo)´, ´var(--texto)´ e as outras: redefinir as variáveis no tema escuro muda tudo de uma vez, e uma cor nova entra num lugar só. A media query aceita qualquer regra, não só variáveis; nada troca as variáveis sozinho; e a vantagem é de organização, não de velocidade.` },

        { id: 'css-03-l3-q2', type: 'quiz', nivel: 2,
          refs: [R.detailsContent(), R.contentVisibility(), R.details()],
          q: 'O menu é um `<details>` fechado com a lista dentro, e o CSS tem `@media (min-width: 768px) { .menu summary { display: none } .links { display: flex } }`. Numa janela de 1024 px, o que aparece na barra?',
          options: [
            'Nada do menu: o botão some, e o `<details>` fechado continua escondendo os links',
            'Os links numa linha: o `display: flex` vence o `<details>` fechado',
            'Os links um embaixo do outro, porque o `display: flex` não vale dentro de `<details>`',
            'O botão Menu, porque `display: none` não funciona num `<summary>`',
          ],
          answer: 0,
          explain: c`O conteúdo do ´<details>´ fechado fica no pseudo-elemento ´::details-content´, com ´content-visibility: hidden´, e nenhum ´display´ nos links desfaz isso. Com o ´summary´ escondido, sobra uma barra sem menu. A media query precisa também de ´.menu::details-content { content-visibility: visible }´. O ´display: flex´ vale normalmente quando o conteúdo aparece, e o ´summary´ some com ´display: none´ como qualquer elemento.` },

        { id: 'css-03-l3-g1', type: 'lacuna', nivel: 2, lang: 'css',
          refs: [R.detailsContent(), R.contentVisibility(), R.prefersColor()],
          prompt: 'A partir de 768 px, o menu mostra os links mesmo com o `<details>` fechado; e o tema escuro troca o fundo quando o sistema está no modo escuro.',
          contexto: 'A 1024 px, o botão Menu some e os links aparecem sem clique. Com o sistema no modo escuro, o fundo da página fica #0d1117.',
          dicas: [
            'O primeiro nome é o do pseudo-elemento que embrulha o conteúdo do `<details>`: o nome do elemento, um hífen e "conteúdo" em inglês.',
            'Fechado, o navegador põe `content-visibility: hidden` nesse pseudo-elemento; a lacuna é o valor contrário.',
            'A media query do tema pergunta pelo esquema de cores preferido: o nome dela começa com `prefers-`.',
          ],
          code: c`@media (min-width: 768px) {
  .menu summary {
    display: none;
  }
  .menu::{{0}} {
    content-visibility: {{1}};
  }
}

@media ({{2}}: dark) {
  :root {
    --fundo: #0d1117;
  }
}`,
          answers: [['details-content'], ['visible'], ['prefers-color-scheme']],
          explain: c`O ´<details>´ fechado esconde o conteúdo pelo ´::details-content´, com ´content-visibility: hidden´; ´visible´ na media query mostra os links sem abrir o ´<details>´. ´prefers-color-scheme: dark´ vale com o sistema no modo escuro, e a regra dentro dela só troca a variável: o ´body´, que lê ´var(--fundo)´, muda sozinho.` },

        { id: 'css-03-l3-t1', type: 'tela', nivel: 3,
          refs: [R.details(), R.summary(), R.detailsContent(), R.popover(), R.wdPadroes()],
          prompt: c`A barra de topo tem quatro links, que num celular ocupam a tela inteira. Faça o menu recolher, só com HTML e CSS (sem JavaScript), mexendo no ´index.html´ e no ´menu.css´:

- até 767 px, os links ficam escondidos atrás de um botão Menu (com esse texto, ou com ´aria-label="Menu"´ se ele mostrar só um ícone), que os mostra com um clique e os esconde com outro;
- a partir de 768 px, o botão some e os links aparecem numa linha, sem clique nenhum;
- os links continuam dentro do ´<nav aria-label="Principal">´.

Use uma das técnicas da teoria: ´<details>´ com ´<summary>´, ou um ´<button popovertarget>´ com a lista em ´popover´.`,
          contexto: c`Os testes procuram o botão Menu num ´<summary>´ ou num ´<button>´, pelo nome acessível (o ´aria-label´, o ´aria-labelledby´ ou o texto), e conferem se cada link está visível com ´checkVisibility()´, que enxerga o ´<details>´ fechado, o ´display: none´ e o ´visibility: hidden´. A 768 e a 1024 px, sem clique: os quatro links visíveis, lado a lado na mesma linha, e o botão escondido; e a lista na barra de topo: sem ´position: fixed´ ou ´absolute´, cada link dentro da ´.topo´ e sem cobrir o ´.logo´, com contraste de pelo menos 3 para 1 contra o primeiro fundo não transparente atrás dele. A 390 e a 767 px: o botão visível e os links escondidos. A 390 px, depois de um clique no botão (com ´userEvent´), os quatro aparecem dentro da tela, e um segundo clique os esconde de novo.`,
          dicas: [
            'Comece pelo HTML: o botão e a lista precisam estar ligados. Com `<details>`, o `<summary>` com o texto Menu é o botão, e a lista vem logo depois dele, dentro do `<details>`.',
            'No celular você não precisa de CSS para esconder nada: o `<details>` fechado já esconde o conteúdo. O trabalho fica na `@media (min-width: 768px)`: esconder o `<summary>` e pôr os links em fila.',
            'Se a 1024 px os links continuam sumidos mesmo com `display: flex`, é o `<details>` fechado escondendo o conteúdo. Dentro da media query, o pseudo-elemento que embrulha o conteúdo precisa do valor contrário ao que o navegador põe nele quando fecha.',
          ],
          arquivos: [
            { nome: 'index.html', starter: MENU_HTML, solucao: MENU_HTML_SOLUCAO },
            { nome: 'base.css', somenteLeitura: true, starter: MENU_BASE, solucao: MENU_BASE },
            { nome: 'menu.css',
              starter: c`/* O menu: recolhido atrás de um botão no celular,
   em linha a partir de 768 px. */
.links {
  margin: 0;
  padding: 0;
  list-style: none;
}`,
              solucao: c`/* O menu: recolhido atrás de um botão no celular,
   em linha a partir de 768 px. */
.links {
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}
.links a {
  display: block;
  padding: 6px 0;
}

@media (min-width: 768px) {
  .menu summary { display: none; }
  .menu::details-content {
    content-visibility: visible;
  }
  .links {
    display: flex;
    gap: var(--espaco);
    margin: 0;
  }
  .links a { padding: 0; }
}` },
          ],
          tests: c`// O botão Menu pode ser um <summary> ou um <button>. Visível quer dizer checkVisibility() (que enxerga o <details>
// fechado, o display: none e o visibility: hidden), com tamanho e dentro da largura da página.
${CORES}
const nav = $('nav[aria-label="Principal"]');
const links = $$('nav[aria-label="Principal"] a');
// O nome acessível do botão: o aria-label, o texto dos elementos do aria-labelledby ou o próprio texto.
const nomeAcessivel = (el) => {
  const rotulo = (el.getAttribute('aria-label') || '').trim();
  if (rotulo) return rotulo;
  const ids = (el.getAttribute('aria-labelledby') || '').trim();
  if (ids) return ids.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' ');
  return el.textContent;
};
const botao = () => $$('summary, button').find((el) => /menu/i.test(nomeAcessivel(el)));
const visivel = (el) => {
  const r = el.getBoundingClientRect();
  return el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth;
};
const nome = (a) => '"' + a.textContent.trim() + '"';
const dentroDeDetailsFechado = () => $$('details').some((d) => !d.open && links.some((a) => d.contains(a)));
// Alguma regra do CSS fala do ::details-content? (para dizer se falta a regra ou se ela vale na largura errada)
const temDetailsContent = () => {
  let tem = false;
  const andar = (lista) => { for (const r of lista) { if (r.selectorText?.includes('::details-content')) tem = true; if (r.cssRules) andar(r.cssRules); } };
  for (const folha of document.styleSheets) andar(folha.cssRules);
  return tem;
};

test('os quatro links continuam no nav', () => {
  ok(nav, 'o menu precisa continuar num <nav aria-label="Principal">');
  ok(links.length === 4, ´o nav precisa dos quatro links (Hoje, Próximas, Listas e Ajustes); agora tem §{links.length}´);
});

test('a 768 e a 1024 px, os links aparecem numa linha, sem clique', async () => {
  for (const w of [768, 1024]) {
    await largura(w);
    const escondidos = links.filter((a) => !visivel(a));
    ok(!escondidos.length, !escondidos.length ? '' : !dentroDeDetailsFechado()
      ? ´a §{w} px o link §{nome(escondidos[0])} está escondido: a partir de 768 px os links aparecem sem clique´
      : temDetailsContent()
        ? ´a §{w} px os links continuam escondidos no <details> fechado: a regra do ::details-content precisa valer a partir de 768 px´
        : ´a §{w} px os links estão num <details> fechado, que esconde o conteúdo mesmo com display no CSS: na media query, mostre o conteúdo dele pelo ::details-content´);
    for (let i = 1; i < links.length; i++) {
      const a = rect(links[i - 1]), b = rect(links[i]);
      ok(b.top < a.bottom && a.top < b.bottom && a.right <= b.left, ´a §{w} px, §{nome(links[i - 1])} e §{nome(links[i])} precisam ficar lado a lado, na mesma linha´);
    }
    const b = botao();
    ok(!b || !visivel(b), ´a §{w} px o botão Menu precisa sumir: os links já estão à mostra´);
  }
});

test('a 768 e a 1024 px, a lista fica na barra de topo, sem cara de painel', async () => {
  const topo = $('.topo'), logo = $('.logo');
  ok(topo && logo, 'o index.html precisa continuar com a barra de topo (<header class="topo">) e o logo (class="logo")');
  const lista = links[0].closest('ul, ol') || links[0].parentElement;
  // A aparência de painel que o navegador dá ao popover: position: fixed, fundo e borda.
  const painel = () => {
    const partes = [];
    const pos = css(lista, 'position');
    if (pos === 'fixed' || pos === 'absolute') partes.push('position: ' + pos);
    const fundo = rgb(css(lista, 'background-color'));
    if (fundo[3] > 0) partes.push(lum(fundo) > 0.9 ? 'fundo branco' : 'fundo ' + hex(fundo));
    if (parseFloat(css(lista, 'border-top-width')) > 0) partes.push('borda');
    return partes.join(', ');
  };
  const popover = lista.hasAttribute('popover');
  for (const w of [768, 1024]) {
    await largura(w);
    const msgPainel = popover ? ´a §{w} px a lista ainda tem a aparência de painel do popover (§{painel()}): na media query, desfaça com position: static, margin: 0, padding: 0, border: 0 e background: none´ : '';
    const pos = css(lista, 'position');
    ok(pos !== 'fixed' && pos !== 'absolute', popover ? msgPainel : ´a §{w} px a lista dos links está com position: §{pos}, solta da barra de topo: na media query, ela fica no lugar, com position: static´);
    const t = rect(topo), l = rect(logo);
    // Os links escondidos ficam para o teste anterior.
    for (const a of links.filter(visivel)) {
      const r = rect(a);
      const dentro = r.left >= t.left - 1 && r.right <= t.right + 1 && r.top >= t.top - 1 && r.bottom <= t.bottom + 1;
      const sobreOLogo = r.left < l.right - 1 && l.left < r.right - 1 && r.top < l.bottom - 1 && l.top < r.bottom - 1;
      ok(dentro && !sobreOLogo, popover && painel() ? msgPainel : ´a §{w} px o link §{nome(a)} fica §{dentro ? 'por cima do logo' : 'fora da barra de topo'}: os links ficam na barra, ao lado do logo´);
      const cor = rgb(css(a, 'color')), fundo = fundoDe(a);
      const k = contraste(cor, fundo);
      ok(k >= 3, popover && painel() ? msgPainel : ´a §{w} px o link §{nome(a)} (§{hex(cor)}) tem contraste de §{fmt(k)} com o fundo atrás dele (§{hex(fundo)}), e o mínimo é 3: na barra de topo, os links precisam aparecer´);
    }
  }
});

test('a 390 e a 767 px, os links ficam atrás do botão Menu', async () => {
  for (const w of [390, 767]) {
    await largura(w);
    const b = botao();
    ok(b, 'não achei o botão Menu: use um <summary> ou um <button> com o texto Menu (ou com aria-label="Menu", se ele mostrar só um ícone)');
    ok(visivel(b), ´a §{w} px o botão Menu precisa aparecer: até 767 px, os links ficam atrás dele´);
    const aMostra = links.filter(visivel);
    ok(!aMostra.length, aMostra.length ? ´a §{w} px o link §{nome(aMostra[0])} já aparece sem clique: até 767 px, os links ficam escondidos até o clique no Menu´ : '');
  }
});

test('um clique no Menu mostra os links, e outro esconde', async () => {
  await largura(390);
  const b = botao();
  ok(b, 'não achei o botão Menu: use um <summary> ou um <button> com o texto Menu (ou com aria-label="Menu", se ele mostrar só um ícone)');
  await userEvent.click(b);
  await esperar(() => {
    const x = links.filter((a) => !visivel(a));
    ok(!x.length, x.length ? ´depois do clique no Menu, o link §{nome(x[0])} continua escondido (ou fora da tela)´ : '');
  }, 1000);
  await userEvent.click(b);
  await esperar(() => {
    const x = links.filter(visivel);
    ok(!x.length, x.length ? ´depois do segundo clique no Menu, o link §{nome(x[0])} continua à mostra: o botão abre e fecha o menu´ : '');
  }, 1000);
});`,
          explain: c`Com ´<details>´, o celular não precisa de CSS: fechado, ele esconde a lista, e o ´<summary>´ abre e fecha. Na media query, ´display: none´ no ´summary´ tira o botão, ´content-visibility: visible´ no ´::details-content´ mostra a lista com o ´<details>´ fechado, e ´display: flex´ põe os links em fila; ´display: contents´ no ´::details-content´ também funciona. Com ´popover´, a lista fecha sozinha (´display: none´), o botão abre por cima da página, e a media query esconde o botão e devolve a lista à barra com ´display: flex´ e ´position: static´, tirando a margem, o padding, a borda e o fundo de painel.` },

        { id: 'css-03-l3-t2', type: 'tela', nivel: 3,
          refs: [R.prefersColor(), R.colorScheme(), R.variaveis(), R.wdPrefers(), R.wdColorScheme()],
          prompt: c`O app de tarefas vai seguir o tema do sistema. As cores estão todas no ´cores.css´, e o resto do CSS lê as variáveis dele (quase tudo: o link ainda tem a cor escrita direto). No ´cores.css´:

- uma ´@media (prefers-color-scheme: dark)´ que só redefine as variáveis, com cores escuras para o fundo e os cartões e claras para os textos;
- o link também passa a usar uma variável, que o tema escuro troca por uma cor clara;
- ´color-scheme´ avisando o navegador dos dois temas, para as caixas de marcar acompanharem;
- o tema claro continua com as cores de hoje.

A prévia segue o tema do seu sistema: com ele no modo escuro, você já vê o resultado.`,
          contexto: c`A tela não troca a preferência do sistema, então os testes leem o CSS pelo CSSOM (´document.styleSheets´): acham a ´@media (prefers-color-scheme: dark)´, conferem que dentro dela só há variáveis (e, se quiser, o ´color-scheme´) e simulam os dois temas, trocando a condição dessa media query. No tema claro: fundo da página claro, texto escuro, e os cartões, o prazo e o link com as cores de hoje (´#f6f8fa´, ´#59636e´ e ´#7a3e8c´, com folga de 1 em cada canal de cor). No escuro: o fundo da página e os cartões escuros, e o texto, o prazo e o link legíveis, com contraste de pelo menos 4,5 para 1 contra o fundo deles. No tema escuro, o ´color-scheme´ calculado das caixas de marcar inclui ´dark´ (ele é herdado, então vale declarar no ´:root´ ou no ´body´).`,
          dicas: [
            'Comece pelo link: troque a cor escrita direto por uma variável nova, declarada no `:root` com as outras. No tema claro nada muda.',
            'A media query do tema escuro repete o seletor das variáveis (`:root`) com as mesmas variáveis e outros valores. Nada de `body` ou `.tarefa` lá dentro: as regras de fora já leem as variáveis.',
            'Para as caixas de marcar ficarem escuras também, o `:root` precisa da propriedade que diz ao navegador quais temas a página aceita, com os dois valores.',
          ],
          arquivos: [
            { nome: 'index.html', somenteLeitura: true, starter: TEMA_HTML, solucao: TEMA_HTML },
            { nome: 'base.css', somenteLeitura: true, starter: TEMA_BASE, solucao: TEMA_BASE },
            { nome: 'cores.css',
              starter: TEMA_CORES,
              solucao: c`/* As cores do app: o resto do CSS lê estas variáveis. */
:root {
  color-scheme: light dark;
  --fundo: #ffffff;
  --texto: #1f2328;
  --suave: #59636e;
  --cartao: #f6f8fa;
  --borda: #d0d7de;
  --link: #7a3e8c;
}

@media (prefers-color-scheme: dark) {
  :root {
    --fundo: #0d1117;
    --texto: #e6edf3;
    --suave: #9198a1;
    --cartao: #161b22;
    --borda: #30363d;
    --link: #d2a8ff;
  }
}

body {
  background: var(--fundo);
  color: var(--texto);
}
.tarefa {
  background: var(--cartao);
  border: 1px solid var(--borda);
}
.tarefa p { color: var(--suave); }

a { color: var(--link); }` },
          ],
          tests: c`// A tela não troca a preferência do sistema: os testes acham as @media com prefers-color-scheme pelo CSSOM e
// simulam cada tema trocando a condição delas por uma de largura sempre verdadeira ou sempre falsa (e devolvem a
// condição original no fim). As cores são lidas num canvas, para qualquer formato de cor virar RGB.
${MEDIAS}
const temas = medias().filter((r) => r.media.mediaText.includes('prefers-color-scheme'));
const escuras = temas.filter((r) => /prefers-color-scheme:\s*dark/.test(r.media.mediaText));
const comTema = (tema, fn) => {
  const originais = temas.map((r) => r.media.mediaText);
  const sim = '(width >= 0px)', nao = '(width < 0px)';
  temas.forEach((r, i) => {
    r.media.mediaText = originais[i]
      .replace(/\(prefers-color-scheme:\s*dark\)/g, tema === 'escuro' ? sim : nao)
      .replace(/\(prefers-color-scheme:\s*light\)/g, tema === 'escuro' ? nao : sim);
  });
  try { return fn(); } finally { temas.forEach((r, i) => { r.media.mediaText = originais[i]; }); }
};
${CORES}
const tarefa = $('.tarefa');
const medir = () => ({
  fundo: fundoDe(document.body),
  texto: rgb(css(document.body, 'color')),
  cartao: fundoDe(tarefa),
  prazo: rgb(css($('.tarefa p'), 'color')),
  link: rgb(css($('a'), 'color')),
  link_fundo: fundoDe($('a')),
});
// As variáveis que a @media do tema escuro redefine, e as que as regras de fora leem.
const declaracoes = (regras) => {
  const out = [];
  const juntar = (lista) => { for (const r of lista) { if (r.style) for (const p of r.style) out.push({ sel: r.selectorText ?? 'aninhada', p }); if (r.cssRules) juntar(r.cssRules); } };
  juntar(regras);
  return out;
};
const lidas = () => {
  const nomes = new Set();
  const andar = (lista, dentroDoTema) => {
    for (const r of lista) {
      const tema = dentroDoTema || (r instanceof CSSMediaRule && r.media.mediaText.includes('prefers-color-scheme'));
      if (r.style && !tema) for (const m of r.style.cssText.matchAll(/var\(\s*(--[\w-]+)/g)) nomes.add(m[1]);
      if (r.cssRules) andar(r.cssRules, tema);
    }
  };
  for (const folha of document.styleSheets) andar(folha.cssRules, false);
  return nomes;
};

test('há uma @media (prefers-color-scheme: dark)', () => {
  ok(tarefa && $('.tarefa p') && $('a'), 'o index.html precisa continuar como veio: as tarefas e o link');
  ok(escuras.length, 'o cores.css não tem @media (prefers-color-scheme: dark): é ela que guarda as cores do tema escuro');
});

test('a @media do tema escuro só redefine variáveis', () => {
  ok(escuras.length, 'falta a @media (prefers-color-scheme: dark)');
  const decl = escuras.flatMap((r) => declaracoes(r.cssRules));
  const diretas = decl.filter((d) => !d.p.startsWith('--') && d.p !== 'color-scheme');
  if (diretas.length) {
    const sel = diretas[0].sel;
    const props = [...new Set(diretas.filter((d) => d.sel === sel).map((d) => d.p.split('-')[0]))].join(' e ');
    ok(false, ´dentro da @media (prefers-color-scheme: dark), a regra de "§{sel}" troca §{props} direto: redefina só as variáveis (como --fundo e --texto), e as regras de fora, que já leem as variáveis, mudam sozinhas´);
  }
  ok(decl.some((d) => d.p.startsWith('--')), 'a @media (prefers-color-scheme: dark) não redefine nenhuma variável: é nela que --fundo, --texto e as outras ganham os valores escuros');
});

test('no tema claro, as cores de hoje', () => {
  const c = comTema('claro', medir);
  // Igual à cor de hoje, com folga de 1 em cada canal (r, g, b).
  const igual = (cor, hoje) => cor.slice(0, 3).every((v, i) => Math.abs(v - rgb(hoje)[i]) <= 1);
  ok(lum(c.fundo) > 0.7, ´no tema claro o fundo da página é §{hex(c.fundo)}: ele precisa continuar claro, como hoje´);
  ok(contraste(c.texto, c.fundo) >= 4.5, ´no tema claro o texto (§{hex(c.texto)}) tem contraste de §{fmt(contraste(c.texto, c.fundo))} com o fundo: ele precisa continuar escuro, como hoje´);
  ok(igual(c.cartao, '#f6f8fa'), ´no tema claro os cartões ficaram com o fundo §{hex(c.cartao)}: eles continuam com o de hoje, #f6f8fa´);
  ok(igual(c.prazo, '#59636e'), ´no tema claro o prazo das tarefas ficou §{hex(c.prazo)}: ele continua com a cor de hoje, #59636e´);
  ok(igual(c.link, '#7a3e8c'), igual(c.link, hex(c.texto))
    ? ´no tema claro o link ficou §{hex(c.link)}, a cor do texto: a variável dele está sem valor fora do tema escuro. Declare a variável do link no :root também, com a cor de hoje (#7a3e8c)´
    : ´no tema claro o link ficou §{hex(c.link)}: ele continua com a cor de hoje, #7a3e8c, que a variável do link guarda no :root´);
});

test('no tema escuro, o fundo e os cartões escurecem', () => {
  ok(escuras.length, 'falta a @media (prefers-color-scheme: dark)');
  const e = comTema('escuro', medir);
  const redefinidas = [...new Set(escuras.flatMap((r) => declaracoes(r.cssRules)).map((d) => d.p).filter((p) => p.startsWith('--')))];
  const usadas = lidas();
  const soltas = redefinidas.filter((v) => !usadas.has(v));
  ok(lum(e.fundo) < 0.1, soltas.length && soltas.length === redefinidas.length
    ? ´no tema escuro o fundo da página continua §{hex(e.fundo)}: a media query redefine §{soltas.join(', ')}, mas o resto do CSS não lê essas variáveis (ele lê §{[...usadas].join(', ')}). Redefina as mesmas´
    : ´no tema escuro o fundo da página é §{hex(e.fundo)}: ele precisa ficar escuro, pela variável que o body usa no background´);
  ok(lum(e.cartao) < 0.1, ´no tema escuro os cartões continuam §{hex(e.cartao)}: redefina também a variável do fundo deles´);
});

test('no tema escuro, o texto, o prazo e o link continuam legíveis', () => {
  ok(escuras.length, 'falta a @media (prefers-color-scheme: dark)');
  const e = comTema('escuro', medir);
  const pares = [
    ['o texto', e.texto, e.fundo, 'clareie a variável da cor do texto no tema escuro'],
    ['o prazo das tarefas', e.prazo, e.cartao, 'clareie a variável da cor do prazo no tema escuro'],
    ['o link', e.link, e.link_fundo, 'a cor do link ainda está escrita direto? Ela precisa vir de uma variável, que o tema escuro troca por uma cor clara'],
  ];
  for (const [quem, cor, fundo, dica] of pares) {
    const k = contraste(cor, fundo);
    ok(k >= 4.5, ´no tema escuro §{quem} (§{hex(cor)}) tem contraste de §{fmt(k)} com o fundo (§{hex(fundo)}), e o mínimo é 4,5: §{dica}´);
  }
});

test('o color-scheme avisa os dois temas', () => {
  // O color-scheme é herdado: o que conta é o valor calculado nas caixas de marcar.
  const caixa = $('input[type="checkbox"]');
  ok(caixa, 'o index.html precisa continuar como veio: as caixas de marcar das tarefas');
  const cs = comTema('escuro', () => css(caixa, 'color-scheme'));
  ok(cs.includes('dark'), ´no tema escuro o color-scheme das caixas de marcar é "§{cs}": com color-scheme: light dark no :root, elas e a barra de rolagem também ficam escuras´);
});`,
          explain: c`O tema escuro é uma ´@media (prefers-color-scheme: dark)´ com o mesmo ´:root´ e as mesmas variáveis, com outros valores; as regras de fora não mudam, porque já leem as variáveis. O link ganhou a variável ´--link´: escrito direto, o roxo ficaria com contraste de 2,6 para 1 no fundo escuro. Declarar as variáveis no ´body´, nas duas regras, também funciona. O ´color-scheme: light dark´ pode ir no ´:root´ ou, como ´color-scheme: dark´, dentro da media query. No ´body´ ele também chega às caixas de marcar, porque é herdado, mas o MDN recomenda o ´:root´: assim ele vale para a página toda, inclusive a barra de rolagem. Para conferir de verdade, use a emulação de ´prefers-color-scheme´ do painel Rendering do DevTools.` },
      ],
    },
  ],
  project: {
    id: 'css-03-p',
    title: 'App de tarefas responsivo',
    brief: c`Deixe a página do app de tarefas usável no celular, no tablet e no desktop. Parta do ´index.html´ e do ´estilo.css´ do projeto do módulo Flexbox e grid na prática (HTML e CSS 02) e reescreva o layout mobile first: no celular, uma coluna e o menu recolhido num botão; a partir de 768 px, a lista ao lado do formulário e o menu em linha; e, em qualquer largura, o tema escuro seguindo a preferência do sistema.

Teste no modo de dispositivo do DevTools em 390, 768, 1024 e 1440 px, e com a emulação de ´prefers-color-scheme´ do painel Rendering.`,
    starter: c`index.html
├─ <head>: a meta viewport (width=device-width, initial-scale=1)
└─ header: o nav vira <details> com o <summary> Menu (ou um <button popovertarget>)

estilo.css
├─ :root: as variáveis do tema claro e color-scheme: light dark
├─ @media (prefers-color-scheme: dark): só as variáveis, com os valores escuros
├─ base (o celular): uma coluna, o título com clamp(), img { max-width: 100%; height: auto }
├─ @media (min-width: 768px): a lista ao lado do formulário, o menu em linha
└─ @media (min-width: 1024px): o painel de listas com mais colunas`,
    requirements: [
      'A meta viewport (`width=device-width, initial-scale=1`) no `<head>`',
      'Mobile first: o layout do celular fora de media query, numa coluna, e `@media (min-width: …)` em ordem crescente para as telas maiores, sem `max-width` desfazendo o desktop',
      'A partir de 768 px, a lista de hoje ao lado do formulário; abaixo disso, um embaixo do outro, e nada vazando para o lado em 390 px (confira o card "Hoje" do painel, que ocupa duas colunas)',
      'O menu recolhido num botão Menu até 767 px e em linha a partir de 768, só com HTML e CSS: `<details>` com `::details-content`, ou `popover`',
      'O título principal fluido com `clamp()`, com um valor do meio que soma `rem` e `vw`, e os textos em `rem`',
      'Imagens (o logo, uma foto de capa ou um avatar) que nunca vazam, com `max-width: 100%` e `height: auto`, e com `width` e `height` no HTML',
      'Tema escuro com `@media (prefers-color-scheme: dark)` que só redefine as variáveis, `color-scheme: light dark` no `:root` e contraste de pelo menos 4,5 para 1 nos textos',
    ],
    stretch: [
      'Uma foto com `srcset` e `sizes` em três tamanhos: abra a aba Network do DevTools e veja qual arquivo o navegador baixou em 390 e em 1440 px',
      'Os pontos de quebra em `em` (`48em` no lugar de `768px`): aumente a fonte padrão do navegador e veja as colunas esperarem mais espaço',
      'Uma terceira faixa, a partir de 1200 px, com a página numa largura máxima e centralizada (`max-width` e `margin-inline: auto`)',
      'Um botão que troca o tema à mão (com um pouco de JavaScript), guardando a escolha num atributo do `html` que vence a preferência do sistema',
    ],
  },
});
