// Conferido em 2026-12-02: MDN (box-sizing, modelo de caixa, propriedades personalizadas e var(), display,
// flex-direction, justify-content, align-items, align-self, gap, margin-left, flex, flex-grow, flex-shrink,
// flex-basis, flex-wrap, min-width, white-space, overflow, text-overflow, grid-template-columns, repeat(),
// minmax(), unidade fr, grid-column, guias de flexbox e de grid) e web.dev (Learn CSS: box model, custom properties,
// flexbox, grid e layout).
// Conferido no Chromium do verificador (playwright-core, Chrome 159):
// - content-box com width 300, padding 16 e borda 1 ocupa 334 px; border-box, 300;
// - o padrão do flex estica o item até a altura da linha e deixa o texto no topo; vertical-align não age em item flex;
// - em flex-direction: column, justify-content: center centraliza na vertical e align-items: center, na horizontal;
// - três itens com flex: 1 ficam com a mesma largura, seja qual for o texto; com flex: auto, não;
// - item flex com o título longo em nowrap não encolhe sem min-width: 0 (ou overflow diferente de visible nele);
//   com flex-grow: 1 sozinho (base auto) os botões encolhem e o texto deles quebra; com flex: 1, não;
// - repeat(auto-fit, minmax(220px, 1fr)) num painel de 984 px com gap 16 dá 4 colunas de 234 px; com 2 itens,
//   auto-fit estica os 2 (484 px) e auto-fill deixa 234 px e colunas vazias; 1fr cresce até o conteúdo (palavra
//   longa), minmax(0, 1fr) não; o display calculado é "flex" ou "grid", e o column-gap sem gap é "normal".
import { c, defineModule } from '../../helpers.ts';
import { css, mdn, webdev } from '../../refs.ts';

const R = {
  // Lição 1
  caixa: mdn('Learn_web_development/Core/Styling_basics/Box_model', 'O modelo de caixa'),
  boxSizing: css('Reference/Properties/box-sizing', 'box-sizing'),
  variaveis: css('Guides/Cascading_variables/Using_custom_properties', 'Usando propriedades personalizadas (variáveis)'),
  varFn: css('Reference/Values/var', 'var()'),
  flexLearn: mdn('Learn_web_development/Core/CSS_layout/Flexbox', 'Flexbox'),
  flexConceitos: css('Guides/Flexible_box_layout/Basic_concepts', 'Conceitos básicos do flexbox'),
  flexAlinhar: css('Guides/Flexible_box_layout/Aligning_items', 'Alinhando itens num contêiner flex'),
  display: css('Reference/Properties/display', 'display'),
  justify: css('Reference/Properties/justify-content', 'justify-content (inglês)', 'en-US'),
  alignItems: css('Reference/Properties/align-items', 'align-items'),
  flexDirection: css('Reference/Properties/flex-direction', 'flex-direction'),
  gap: css('Reference/Properties/gap', 'gap'),
  marginLeft: css('Reference/Properties/margin-left', 'margin-left (inglês)', 'en-US'),
  wdCaixa: webdev('learn/css/box-model', 'Modelo de caixa (inglês)'),
  wdVariaveis: webdev('learn/css/custom-properties', 'Propriedades personalizadas (inglês)'),
  wdFlex: webdev('learn/css/flexbox', 'Flexbox (inglês)'),
  // Lição 2
  flex: css('Reference/Properties/flex', 'flex'),
  flexBasis: css('Reference/Properties/flex-basis', 'flex-basis (inglês)', 'en-US'),
  flexShrink: css('Reference/Properties/flex-shrink', 'flex-shrink (inglês)', 'en-US'),
  flexWrap: css('Reference/Properties/flex-wrap', 'flex-wrap'),
  proporcoes: css('Guides/Flexible_box_layout/Controlling_flex_item_ratios', 'Proporções dos itens flex (inglês)', 'en-US'),
  quebra: css('Guides/Flexible_box_layout/Wrapping_items', 'Itens flex que descem de linha (inglês)', 'en-US'),
  minWidth: css('Reference/Properties/min-width', 'min-width (inglês)', 'en-US'),
  whiteSpace: css('Reference/Properties/white-space', 'white-space'),
  textOverflow: css('Reference/Properties/text-overflow', 'text-overflow'),
  // Lição 3
  gridLearn: mdn('Learn_web_development/Core/CSS_layout/Grids', 'Grids (inglês)', 'en-US'),
  gridConceitos: css('Guides/Grid_layout/Basic_concepts', 'Conceitos básicos do grid'),
  gridColunas: css('Reference/Properties/grid-template-columns', 'grid-template-columns'),
  repeat: css('Reference/Values/repeat', 'repeat() (inglês)', 'en-US'),
  minmax: css('Reference/Values/minmax', 'minmax() (inglês)', 'en-US'),
  fr: css('Reference/Values/flex_value', 'a unidade fr (inglês)', 'en-US'),
  gridColumn: css('Reference/Properties/grid-column', 'grid-column (inglês)', 'en-US'),
  linhasGrade: css('Guides/Grid_layout/Line-based_placement', 'Posicionar pelas linhas da grade (inglês)', 'en-US'),
  gridEOutros: css('Guides/Grid_layout/Relationship_with_other_layout_methods', 'O grid e os outros métodos de layout'),
  wdGrid: webdev('learn/css/grid', 'Grid (inglês)'),
  wdLayout: webdev('learn/css/layout', 'Layout (inglês)'),
  wdUmaLinha: webdev('articles/one-line-layouts', 'Layouts em uma linha de CSS (inglês)'),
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

// ── Lição 1, tela: a barra de topo ──
const BARRA_HTML = c`<header class="barra">
  <a class="logo" href="#">Tarefas</a>
  <nav class="acoes" aria-label="Principal">
    <a href="#hoje">Hoje</a>
    <a href="#proximas">Próximas</a>
    <a class="nova" href="#nova">+ Nova tarefa</a>
  </nav>
</header>

<main class="conteudo">
  <h1>Hoje</h1>
  <p>3 tarefas para hoje.</p>
</main>`;
const BARRA_BASE = c`${BASE}

.barra {
  padding: 12px 20px;
  background: var(--roxo);
  color: white;
}
.barra a { color: white; text-decoration: none; }
.barra a:hover { text-decoration: underline; }
.logo { font-size: 1.4rem; font-weight: 700; }
.barra .nova {
  padding: 10px 16px;
  border-radius: var(--raio);
  background: white;
  color: var(--roxo);
  font-weight: 600;
}

.conteudo { padding: var(--espaco) 20px; }
.conteudo h1 { margin: 0 0 4px; font-size: 1.3rem; }
.conteudo p { margin: 0; color: var(--suave); }`;

// ── Lição 2, tela: a linha da tarefa ──
const tarefa = (n: number, titulo: string, prazo: string) => `  <li class="tarefa">
    <input type="checkbox" id="t${n}">
    <label class="info" for="t${n}">
      <span class="titulo">${titulo}</span>
      <span class="prazo">${prazo}</span>
    </label>
    <button type="button">Mudar prazo</button>
    <button type="button">Excluir</button>
  </li>`;
const LINHA_HTML = `<h1>Hoje</h1>
<ul class="tarefas">
${tarefa(1, 'Pagar a conta de luz', 'Hoje, até as 18h')}
${tarefa(2, 'Revisar o contrato de aluguel do apartamento novo, conferir o reajuste e mandar as dúvidas para a imobiliária antes de sexta', 'Sexta')}
${tarefa(3, 'Comprar pão', 'Hoje')}
</ul>`;
const LINHA_BASE = c`${BASE}

body { padding: 20px; }
h1 { margin: 0 0 12px; font-size: 1.4rem; }
.tarefas {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--borda);
}
.tarefa {
  padding: 10px 12px;
  border-bottom: 1px solid var(--borda);
}
.tarefa input {
  width: 18px;
  height: 18px;
  margin: 0;
  accent-color: var(--roxo);
}
.titulo { display: block; font-weight: 600; line-height: 1.4; }
.prazo {
  display: block;
  font-size: 0.85rem;
  line-height: 1.4;
  color: var(--suave);
}
.tarefa button {
  font: inherit;
  font-size: 0.9rem;
  padding: 6px 10px;
  border: 1px solid var(--borda);
  border-radius: 6px;
  background: white;
}`;

// ── Lição 3, tela: o painel de cards ──
const card = (titulo: string, n: number) => `  <article class="card">
    <h2>${titulo}</h2>
    <p>${n} ${n === 1 ? 'tarefa' : 'tarefas'}</p>
  </article>`;
const PAINEL_HTML = `<h1>Painel</h1>
<section class="painel" aria-label="Listas">
  <article class="card destaque">
    <h2>Hoje</h2>
    <ul>
      <li>Pagar a conta de luz</li>
      <li>Responder o e-mail da Ana</li>
      <li>Comprar pão</li>
    </ul>
  </article>
${[card('Casa', 4), card('Trabalho', 7), card('Estudos', 2), card('Saúde', 1), card('Compras', 5)].join('\n')}
</section>`;
const PAINEL_BASE = c`${BASE}

body { padding: 20px; }
h1 { margin: 0 0 16px; font-size: 1.4rem; }
.card {
  padding: 14px 16px;
  border: 1px solid var(--borda);
  border-radius: var(--raio);
  background: var(--fundo);
}
.card h2 { margin: 0 0 6px; font-size: 1.05rem; }
.card p { margin: 0; color: var(--suave); }
.destaque { border-color: #c9a6d4; background: #f6eff8; }
.destaque ul { margin: 0; padding-left: 18px; }`;

// ── Lição 3, tela: o formulário ao lado da lista ──
const PAGINA_HTML = c`<main class="pagina">
  <section class="lista" aria-labelledby="t-hoje">
    <h2 id="t-hoje">Hoje</h2>
    <ul>
      <li>Pagar a conta de luz</li>
      <li>Responder o e-mail da Ana</li>
      <li>Comprar pão</li>
      <li>Marcar o dentista</li>
      <li>Renovar o seguro do carro</li>
      <li>Levar o notebook para o conserto</li>
      <li>Separar as roupas para doação</li>
    </ul>
  </section>

  <section class="nova" aria-labelledby="t-nova">
    <h2 id="t-nova">Nova tarefa</h2>
    <form>
      <label for="titulo">Título</label>
      <input id="titulo" name="titulo" required>
      <label for="prazo">Prazo</label>
      <input id="prazo" name="prazo" type="date">
      <button type="submit">Salvar</button>
    </form>
  </section>
</main>`;
const PAGINA_BASE = c`${BASE}

body { padding: 20px; }
h2 { margin: 0 0 10px; font-size: 1.15rem; }
.lista ul {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--borda);
}
.lista li {
  padding: 10px 4px;
  border-bottom: 1px solid var(--borda);
}

.nova {
  padding: var(--espaco);
  border: 1px solid var(--borda);
  border-radius: var(--raio);
  background: var(--fundo);
}
.nova form { display: grid; gap: 6px; margin: 0; }
.nova label { margin-top: 6px; font-weight: 600; }
.nova input, .nova button { font: inherit; padding: 6px 8px; }
.nova button { justify-self: start; margin-top: 10px; }`;

export default defineModule({
  id: 'css-02', num: 2, tecnologia: 'css',
  title: 'Flexbox e grid na prática',
  summary: 'Alinhar, distribuir e organizar elementos com os dois sistemas de layout do CSS.',
  goals: [
    c`Usar ´box-sizing: border-box´ e variáveis CSS (´--roxo´ com ´var()´) para ter medidas e cores previsíveis`,
    c`Alinhar e distribuir itens numa fila com ´display: flex´, ´gap´, ´justify-content´ e ´align-items´`,
    c`Dividir o espaço de uma linha com ´flex: 1´ e ´flex-wrap´, e segurar texto longo com ´min-width: 0´ e reticências`,
    c`Montar grades com ´display: grid´, ´fr´, ´repeat(auto-fit, minmax())´ e ´span´, e saber quando usar flex e quando usar grid`,
  ],
  lessons: [
    // ─────────────────────────────── Lição 1 ───────────────────────────────
    {
      id: 'css-02-l1', title: 'Caixa, variáveis e flex', minutes: 40,
      refs: [R.caixa(), R.variaveis(), R.flexConceitos(), R.wdFlex()],
      theory: c`
O HTML que você escreveu no módulo anterior, HTML semântico e formulários, diz o que cada parte é; o CSS decide onde cada caixa fica. Esta lição traz as três peças que aparecem em quase toda folha de estilo de hoje: o modelo de caixa, as variáveis e o flexbox. Os nomes de classe dos exemplos são os do app de tarefas.

### Toda caixa tem quatro camadas

Cada elemento é uma caixa com **conteúdo**, **padding** (o respiro por dentro), **borda** e **margin** (o espaço por fora). O detalhe que pega: no padrão, ´box-sizing: content-box´, o ´width´ vale só para o conteúdo, e o padding e a borda somam por fora.

´´´css
.card {
  width: 300px;
  padding: 16px;
  border: 1px solid #d0d7de;
}
/* content-box: 300 + 16 + 16 + 1 + 1 = 334 px na tela */
´´´

Com ´box-sizing: border-box´, o ´width´ passa a incluir o padding e a borda: o card ocupa os 300 px que você escreveu, e o conteúdo fica com o que sobra (266 px). Fica muito mais fácil somar larguras, e por isso quase todo projeto começa com:

´´´css
*, *::before, *::after {
  box-sizing: border-box;
}
´´´

### Variáveis CSS

Uma propriedade cujo nome começa com ´--´ guarda um valor, e ´var()´ lê esse valor:

´´´css
:root {
  --roxo: #7a3e8c;
  --espaco: 16px;
}

.barra {
  background: var(--roxo);
  padding: 12px var(--espaco);
}
´´´

- ´:root´ é o elemento ´<html>´. Declarada ali, a variável vale na página toda, porque os filhos herdam o valor.
- Trocar a cor do app vira mudar uma linha, e um tema escuro só redefine as variáveis.
- ´var(--espaco, 16px)´ usa o segundo valor quando a variável não existe.
- O nome diferencia maiúsculas de minúsculas: ´--Roxo´ e ´--roxo´ são duas variáveis.

### Flexbox: uma fila de itens

´display: flex´ vai no **contêiner**, e os filhos diretos dele viram itens que se enfileiram numa linha. Os netos não entram nessa fila: para alinhar o que está dentro de um item, o item vira outro contêiner flex.

´´´css
.barra {
  display: flex;
  justify-content: space-between; /* eixo principal: aqui, na horizontal */
  align-items: center;            /* eixo cruzado: aqui, na vertical */
  gap: 16px;                      /* espaço entre os itens */
}
´´´

O flex tem dois eixos:

- o **principal** segue a fila. No padrão (´flex-direction: row´) ele é horizontal. ´justify-content´ distribui os itens nele: ´flex-start´ (o padrão, todos no começo), ´center´, ´flex-end´ ou ´space-between´ (o primeiro numa ponta, o último na outra e o espaço dividido entre eles);
- o **cruzado** é o outro, na vertical. ´align-items´ alinha os itens nele: ´center´, ´flex-start´, ´flex-end´ ou ´baseline´. O padrão estica cada item até a altura da linha, e o texto de um item mais baixo que os vizinhos fica grudado no topo da caixa esticada.

Com ´flex-direction: column´ a fila fica em pé, e os eixos trocam: ´justify-content´ passa a agir na vertical, e ´align-items´ na horizontal. Por isso vale pensar em "principal" e "cruzado", e não em "horizontal" e "vertical".

´gap´ põe espaço só entre os itens, nunca nas pontas, e dispensa as margens com exceção para o último item.

Outro jeito de mandar itens para a direita é ´margin-left: auto´ num deles: a margem automática fica com todo o espaço livre, e esse item, junto com os que vêm depois dele, vai para o fim da linha. Ele resolve o caso em que só os últimos de vários itens vão para a direita.
`,
      exercises: [
        { id: 'css-02-l1-x1', type: 'exemplo', nivel: 1,
          refs: [R.flexConceitos(), R.boxSizing()],
          prompt: c`O cabeçalho da lista "Hoje" e duas caixas com o mesmo ´width´. Leia o CSS de cima para baixo: as variáveis, o reset do ´box-sizing´ e a fila flex do cabeçalho. Depois compare a largura das duas caixas com a régua roxa, que tem 300 px.`,
          tela: [
            { nome: 'index.html', codigo: c`<section class="lista">
  <div class="cabecalho">
    <h2>Hoje</h2>
    <span class="contador">3 tarefas</span>
    <button type="button">Ordenar</button>
  </div>
  <ul>
    <li>Pagar a conta de luz</li>
    <li>Responder o e-mail da Ana</li>
    <li>Comprar pão</li>
  </ul>
</section>

<h2 class="secao">Mesmo width, box-sizing diferente</h2>
<div class="regua">300 px</div>
<div class="caixa">border-box: 300 px na tela</div>
<div class="caixa antiga">content-box: 334 px na tela</div>` },
            { nome: 'estilo.css', codigo: c`:root {
  --roxo: #7a3e8c;
  --borda: #d0d7de;
  --suave: #59636e;
  --espaco: 16px;
}

*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: var(--espaco);
  font-family: system-ui, sans-serif;
  color: #1f2328;
}

/* Uma fila flex: título, contador e botão lado a lado */
.cabecalho {
  display: flex;
  /* o h2 é mais alto: todos ficam no meio da altura */
  align-items: center;
  gap: 12px;
  padding-bottom: 8px;
  border-bottom: 2px solid var(--roxo);
}
.cabecalho h2 { margin: 0; font-size: 1.3rem; }
.contador { color: var(--suave); }
/* a margem automática empurra o botão para a direita */
.cabecalho button { margin-left: auto; }

/* As caixas: o mesmo width, e só o box-sizing muda */
.secao { margin: 24px 0 8px; font-size: 1rem; }
.regua {
  width: 300px;
  padding: 2px 0;
  background: var(--roxo);
  color: white;
  font-size: 0.8rem;
  text-align: center;
}
.caixa {
  width: 300px;
  margin-top: 8px;
  padding: var(--espaco);
  border: 1px solid var(--borda);
  background: #f6f8fa;
}
.caixa.antiga { box-sizing: content-box; }` },
          ],
          explain: c`O ´align-items: center´ põe o contador e o botão na altura do meio do ´h2´. Sem ele, os dois esticariam até a altura do título: o ´<button>´ continua com o texto no meio da caixa dele, mas o texto do contador fica grudado no topo, acima do meio do título. O ´margin-left: auto´ no botão fica com o espaço livre e o leva para a ponta direita, enquanto o título e o contador continuam juntos, separados pelo ´gap´. Nas caixas, ´border-box´ faz o padding e a borda caberem dentro dos 300 px; a caixa com ´content-box´ soma 32 px de padding e 2 de borda por fora e passa da régua. O roxo, a borda, o cinza do contador e o espaço vêm das variáveis do ´:root´: mude ´--roxo´ ali e a régua e a linha do cabeçalho mudam juntas.` },

        { id: 'css-02-l1-q1', type: 'quiz', nivel: 1,
          refs: [R.alignItems(), R.flexAlinhar()],
          q: 'Uma barra tem `display: flex`. O botão "Nova tarefa" é mais alto que os links, e o texto dos links aparece grudado no topo da barra. Qual declaração, na barra, põe todos os itens no meio da altura?',
          options: [
            '`justify-content: center`',
            '`align-items: center`',
            '`vertical-align: middle`',
            '`text-align: center`',
          ],
          answer: 1,
          explain: c`Na fila padrão (´row´), a vertical é o eixo cruzado, e quem alinha nele é o ´align-items´. O texto grudado no topo vem do padrão, que estica cada item até a altura da linha. ´justify-content: center´ juntaria os itens no meio da largura. ´vertical-align´ vale para elementos em linha e células de tabela, não para itens flex. ´text-align´ centraliza o texto dentro de cada item, na horizontal.` },

        { id: 'css-02-l1-q2', type: 'quiz', nivel: 2,
          refs: [R.flexDirection(), R.justify('main axis'), R.flexConceitos()],
          q: 'O menu lateral do app é uma coluna: `display: flex; flex-direction: column; height: 400px`. Qual declaração põe os links no meio da altura do menu?',
          options: [
            '`align-items: center`',
            '`justify-content: center`',
            '`flex-direction: row`',
            '`vertical-align: middle` nos links',
          ],
          answer: 1,
          explain: c`Com ´flex-direction: column´ o eixo principal fica em pé, e o ´justify-content´ passa a agir na vertical. ´align-items: center´ agora centraliza na horizontal: cada link vai para o meio da largura do menu. Voltar para ´row´ põe os links lado a lado, e ´vertical-align´ não age em item flex.` },

        { id: 'css-02-l1-q3', type: 'quiz', nivel: 2,
          refs: [R.boxSizing(), R.caixa(), R.wdCaixa()],
          q: 'Num projeto sem o reset de `box-sizing`, o card tem `width: 300px; padding: 16px; border: 1px solid`. Quanto ele ocupa de largura na tela?',
          options: ['300 px', '316 px', '332 px', '334 px'],
          answer: 3,
          explain: c`Sem o reset vale ´content-box´: os 300 px são só do conteúdo, e somam 16 de padding e 1 de borda de cada lado: 300 + 32 + 2 = 334. Com ´box-sizing: border-box´ o card ocupa os 300 px, e o conteúdo fica com 266. 316 soma o padding de um lado só e esquece as duas bordas, e 332 esquece as bordas.` },

        { id: 'css-02-l1-g1', type: 'lacuna', nivel: 2, lang: 'css',
          refs: [R.boxSizing(), R.variaveis(), R.varFn(), R.wdVariaveis()],
          prompt: 'Todo elemento usa a largura com padding e borda inclusos, a cor roxa do app vira uma variável no `:root`, e a barra lê essa variável no fundo.',
          contexto: c`Uma caixa com ´width: 300px´ e padding ocupa 300 px na tela. Mudar o roxo no ´:root´ muda a cor da barra, sem mexer na regra da ´.barra´.`,
          dicas: [
            'A primeira lacuna é o valor de `box-sizing` que faz o `width` incluir o padding e a borda.',
            'O nome de uma variável CSS começa com dois hífens, e a barra já diz qual nome ela procura.',
            'Para ler a variável, use a função de três letras da teoria, com o nome dentro dos parênteses.',
          ],
          code: c`*, *::before, *::after {
  box-sizing: {{0}};
}

:root {
  {{1}}: #7a3e8c;
  --espaco: 16px;
}

.barra {
  background: {{2}}(--roxo);
  padding: 12px var(--espaco);
}`,
          answers: [['border-box'], ['--roxo'], ['var']],
          explain: c`Com ´border-box´, ´width´ e ´height´ incluem o padding e a borda: o tamanho que você escreve é o que aparece. ´--roxo´ no ´:root´ vale na página toda, e ´var(--roxo)´ lê o valor: um tema novo só troca as variáveis.` },

        { id: 'css-02-l1-g2', type: 'lacuna', nivel: 2, lang: 'css',
          refs: [R.display(), R.justify(), R.alignItems(), R.gap()],
          prompt: 'A barra de topo: os itens numa fila, o primeiro e o último nas pontas, todos no meio da altura e com 16 px entre eles.',
          contexto: 'O logo encosta na esquerda, as ações encostam na direita, e o texto de todos fica na mesma altura, mesmo com um item mais alto que os outros.',
          dicas: [
            'A primeira lacuna é o valor de `display` que cria a fila.',
            'Distribuir no eixo principal começa com `justify-`; alinhar no eixo cruzado começa com `align-`.',
            'O espaço só entre os itens é uma propriedade de três letras.',
          ],
          code: c`.barra {
  display: {{0}};
  {{1}}: space-between;
  {{2}}: center;
  {{3}}: 16px;
}`,
          answers: [['flex'], ['justify-content'], ['align-items'], ['gap', 'column-gap']],
          explain: c`´justify-content´ age no eixo principal (aqui, a horizontal) e ´align-items´ no cruzado (a vertical). Com ´space-between´ o primeiro item vai para uma ponta, o último para a outra, e o espaço livre fica entre eles. ´gap´ nunca põe espaço nas pontas.` },

        { id: 'css-02-l1-t1', type: 'tela', nivel: 3,
          refs: [R.flexAlinhar(), R.justify(), R.alignItems(), R.marginLeft(), R.wdFlex()],
          prompt: c`A barra de topo do app está com as partes empilhadas, uma embaixo da outra. Escreva o layout no ´layout.css´ (o ´index.html´ e o ´base.css´ já vêm prontos):

- a ´.barra´ vira uma fila flex: o logo colado na esquerda e as ações (´.acoes´) coladas na direita;
- as ações também viram uma fila flex, com pelo menos 12 px entre um item e outro;
- o logo, os links e o botão "Nova tarefa" ficam centralizados na vertical.

Os testes rodam a 1024 px: use o botão 1024 da prévia para ver a página nessa largura.`,
          contexto: c`Os testes conferem o ´display´ da ´.barra´ e da ´.acoes´ (posição absoluta ou ´float´ não valem). Eles medem onde o logo e as ações ficam a 1024 px e de novo com a barra estreitada para 700 px, para pegar larguras fixas e margens calculadas no olho. Também comparam o centro do texto do logo e dos links com o centro do botão. O logo continua do tamanho do texto: ele é um link, e esticado vira uma área clicável do tamanho da barra.`,
          dicas: [
            'São duas filas flex, uma dentro da outra: a `.barra`, com o logo e as ações, e a `.acoes`, com os links e o botão. Cada uma leva o seu `display`.',
            'Para mandar o logo e as ações para as pontas, distribua o espaço no eixo principal da `.barra`. O espaço entre os links é uma propriedade só, escrita no contêiner deles.',
            'O botão é mais alto que o texto, e o padrão do flex estica as caixas e deixa o texto no topo. A propriedade que alinha no eixo cruzado vai nos dois contêineres, com o valor que a teoria usa na barra de exemplo.',
          ],
          arquivos: [
            { nome: 'index.html', somenteLeitura: true, starter: BARRA_HTML, solucao: BARRA_HTML },
            { nome: 'base.css', somenteLeitura: true, starter: BARRA_BASE, solucao: BARRA_BASE },
            { nome: 'layout.css',
              starter: c`/* O layout da barra de topo.
   As cores e as fontes estão no base.css. */

.barra {
}

.acoes {
}`,
              solucao: c`/* O layout da barra de topo.
   As cores e as fontes estão no base.css. */

.barra {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.acoes {
  display: flex;
  align-items: center;
  gap: var(--espaco);
}` },
          ],
          tests: c`// Os testes medem posições e conferem valores calculados (getComputedStyle), sem pixel exato.
// As posições são medidas a 1024 px e de novo com a barra estreitada para 700 px: largura fixa não acompanha.
const barra = $('.barra');
const logo = $('.logo');
const acoes = $('.acoes');
const nova = $('.nova');
const itens = $$('.acoes > a');
const flex = (el) => ['flex', 'inline-flex'].includes(css(el, 'display'));
const centro = (r) => r.top + r.height / 2;
// O retângulo do texto, e não o da caixa: no padrão do flex a caixa estica e o texto fica no topo dela.
const texto = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); };
const naLargura = (largura, fn) => {
  barra.style.width = largura ? largura + 'px' : '';
  try { fn(largura ? ´com a barra a §{largura} px´ : 'a 1024 px'); } finally { barra.style.width = ''; }
};

test('a .barra é um contêiner flex', () => {
  ok(barra && logo && acoes && nova && itens.length === 3, 'o index.html precisa continuar como veio: os testes procuram .barra, .logo, .acoes e .nova');
  ok(flex(barra), ´a .barra precisa de display: flex (agora o display dela é "§{css(barra, 'display')}")´);
});

test('as ações são outra fila flex, com espaço entre os itens', () => {
  ok(flex(acoes), ´as ações (.acoes) também precisam de display: flex (agora o display delas é "§{css(acoes, 'display')}")´);
  for (let i = 1; i < itens.length; i++) {
    const espaco = rect(itens[i]).left - rect(itens[i - 1]).right;
    ok(espaco >= 12, ´entre "§{itens[i - 1].textContent.trim()}" e "§{itens[i].textContent.trim()}" há §{espaco} px: deixe pelo menos 12 px entre as ações´);
  }
});

test('o logo fica na esquerda e as ações na direita, na mesma linha', () => {
  for (const [el, quem] of [[logo, 'o logo (.logo) precisa'], [acoes, 'as ações (.acoes) precisam']]) {
    ok(!['absolute', 'fixed'].includes(css(el, 'position')), ´§{quem} ficar na fila do flex: position absolute ou fixed tira o elemento dela´);
  }
  for (const largura of [null, 700]) naLargura(largura, (onde) => {
    const b = rect(barra), l = rect(logo), a = rect(acoes);
    const inicio = b.left + parseFloat(css(barra, 'padding-left'));
    const fim = b.right - parseFloat(css(barra, 'padding-right'));
    ok(Math.abs(l.left - inicio) <= 2, ´§{onde}, o logo precisa começar colado na esquerda da barra´);
    ok(a.top < l.bottom && l.top < a.bottom && l.right <= a.left, ´§{onde}, o logo e as ações precisam ficar lado a lado, na mesma linha´);
    const folga = Math.round(fim - a.right);
    ok(folga >= -2, ´§{onde}, as ações passam §{-folga} px da borda direita da barra: uma margem ou largura fixa não acompanha a largura da barra´);
    ok(folga <= 2, ´§{onde}, as ações precisam terminar coladas na direita da barra (agora terminam §{folga} px antes)´);
  });
});

test('o logo continua do tamanho do texto', () => {
  const sobra = Math.round(rect(logo).width - texto(logo).width);
  ok(sobra <= 4, ´o logo esticou §{sobra} px além do texto: ele é um link, e esticado vira uma área clicável enorme. Empurre as ações para a direita sem fazer o logo crescer´);
});

test('logo, links e botão ficam centralizados na vertical', () => {
  const meio = centro(rect(nova));
  const fora = (el) => centro(texto(el)) - meio;
  const onde = (d) => ´§{Math.round(Math.abs(d))} px §{d < 0 ? 'acima' : 'abaixo'} do centro do botão "Nova tarefa"´;
  const dLogo = fora(logo);
  ok(Math.abs(dLogo) <= 2, ´o texto do logo está §{onde(dLogo)}: centralize os itens da .barra no eixo cruzado´);
  for (const a of itens) {
    if (a === nova) continue;
    const d = fora(a);
    ok(Math.abs(d) <= 2, ´o texto de "§{a.textContent.trim()}" está §{onde(d)}: centralize também os itens da .acoes no eixo cruzado´);
  }
});`,
          explain: c`São duas filas: a ´.barra´ distribui o logo e as ações com ´space-between´, e a ´.acoes´ enfileira os links e o botão com ´gap´. O ´align-items: center´ precisa estar nas duas, porque cada contêiner só alinha os próprios filhos diretos. Trocar o ´justify-content´ por ´margin-left: auto´ na ´.acoes´ dá o mesmo resultado. Nada aqui depende da largura: estreite a prévia para 768 e as pontas continuam nas pontas.` },
      ],
    },

    // ─────────────────────────────── Lição 2 ───────────────────────────────
    {
      id: 'css-02-l2', title: 'Distribuir espaço com flex', minutes: 40,
      refs: [R.flex(), R.proporcoes(), R.quebra(), R.wdFlex()],
      theory: c`
Numa fila flex, cada item começa do tamanho do conteúdo. Esta lição é sobre o que fazer com o espaço que sobra e com o que falta.

### ´flex: 1´: quem fica com a sobra

´´´css
.busca { display: flex; gap: 8px; }
.busca input { flex: 1; }
´´´

O campo de busca ocupa toda a largura que o botão deixar. ´flex´ é o atalho de três propriedades:

| Propriedade | O que diz | Padrão |
|---|---|---|
| ´flex-grow´ | quanto o item cresce quando sobra espaço | ´0´: não cresce |
| ´flex-shrink´ | quanto ele encolhe quando falta espaço | ´1´: encolhe |
| ´flex-basis´ | o tamanho de partida, antes de dividir a sobra | ´auto´: o ´width´, ou o tamanho do conteúdo |

´flex: 1´ é o mesmo que ´flex: 1 1 0%´: o item parte do zero e cresce. Por isso três itens com ´flex: 1´ ficam com a mesma largura, seja qual for o texto de cada um (enquanto o texto couber). ´flex: auto´ (´1 1 auto´) parte do tamanho do conteúdo e divide só a sobra: o item com mais texto fica mais largo. E ´flex: 1 1 200px´ faz cada item partir de 200 px e dividir o que sobrar.

### ´flex-wrap´: descer de linha

No padrão a fila é uma linha só: se os itens não cabem, eles encolhem, e o que não pode encolher vaza para fora. Com ´flex-wrap: wrap´, o que não cabe desce para a linha de baixo, e o ´gap´ vale entre as linhas também. É assim que se faz uma fila de etiquetas:

´´´css
.etiquetas {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
´´´

### Texto longo e ´min-width: 0´

Um item flex não encolhe abaixo do tamanho mínimo do conteúdo dele. É o ´min-width: auto´, o padrão dos itens flex. Num texto comum, esse mínimo é a palavra mais longa. Num texto que não pode quebrar, como um título de uma linha só com reticências, o mínimo é o texto inteiro, e o item empurra os vizinhos para fora da fila.

Uma mensagem na caixa de entrada, com o assunto cortado em reticências:

´´´html
<div class="mensagem">
  <div class="texto">
    <p class="remetente">Ana</p>
    <p class="assunto">Re: orçamento da reforma da cozinha, com as três propostas</p>
  </div>
  <time>14:32</time>
</div>
´´´

´´´css
.mensagem { display: flex; align-items: center; gap: 12px; }

.mensagem .texto {
  flex: 1;
  min-width: 0;             /* deixa o item encolher abaixo do conteúdo */
}

.mensagem .assunto {
  white-space: nowrap;      /* uma linha só */
  overflow: hidden;         /* esconde o que passar da caixa */
  text-overflow: ellipsis;  /* e mostra … no corte */
}
´´´

O ´min-width: 0´ vai no item da fila (´.texto´), não no assunto: é o item que a fila tenta encolher, e o assunto é só um filho comum dele. Se o próprio item já tiver ´overflow: hidden´, o mínimo dele é zero e o ´min-width´ fica dispensável. As reticências pedem as três linhas juntas no elemento do texto: sem ´nowrap´ o texto quebra em várias linhas, e sem ´overflow: hidden´ ele passa por cima dos vizinhos.

### Os vizinhos não encolhem

Troque a hora da mensagem por um botão "Marcar como lida". Com ´flex: 1´ o ´.texto´ parte do zero e só fica com a sobra, então o botão continua do tamanho do texto dele. Com ´flex-grow: 1´ sozinho a base continua ´auto´: o ´.texto´ parte do tamanho do assunto inteiro, falta espaço, e os dois encolhem juntos, até o texto do botão quebrar em duas linhas. Para impedir que um item encolha, use ´flex-shrink: 0´ nele.
`,
      exercises: [
        { id: 'css-02-l2-x1', type: 'exemplo', nivel: 1,
          refs: [R.flex(), R.flexWrap(), R.minWidth('For flex items and grid items')],
          prompt: c`Três filas flex numa área que você estica e encolhe: arraste o canto de baixo, à direita, da caixa tracejada. Veja o campo de busca crescer e encolher, as etiquetas descerem de linha e as duas mensagens: a de cima não tem ´min-width: 0´ e empurra o botão para fora; a de baixo tem.`,
          tela: [
            { nome: 'index.html', codigo: c`<p class="dica">
  Arraste o canto de baixo, à direita, da caixa tracejada.
</p>
<div class="palco">
  <h2>Busca: o campo fica com a sobra</h2>
  <div class="busca">
    <input type="search" aria-label="Buscar tarefas"
           placeholder="Buscar tarefas">
    <button type="button">Buscar</button>
  </div>

  <h2>Etiquetas: descem de linha</h2>
  <ul class="etiquetas">
    <li>casa</li><li>trabalho</li><li>urgente</li>
    <li>mercado</li><li>banco</li>
    <li>fim de semana</li><li>leitura</li><li>saúde</li>
  </ul>

  <h2>Sem min-width: 0</h2>
  <div class="mensagem">
    <div class="texto">
      <p class="remetente">Ana</p>
      <p class="assunto">
        Re: orçamento da reforma da cozinha, com as três
        propostas e as fotos do armário novo
      </p>
    </div>
    <button type="button">Arquivar</button>
  </div>

  <h2>Com min-width: 0</h2>
  <div class="mensagem certa">
    <div class="texto">
      <p class="remetente">Ana</p>
      <p class="assunto">
        Re: orçamento da reforma da cozinha, com as três
        propostas e as fotos do armário novo
      </p>
    </div>
    <button type="button">Arquivar</button>
  </div>
</div>` },
            { nome: 'estilo.css', codigo: c`:root {
  --roxo: #7a3e8c;
  --borda: #d0d7de;
  --suave: #59636e;
}
*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 16px;
  font-family: system-ui, sans-serif;
  color: #1f2328;
}
h2 { margin: 16px 0 6px; font-size: 0.95rem; }
p { margin: 0; }
.dica {
  margin-bottom: 8px;
  color: var(--suave);
  font-size: 0.9rem;
}

/* A área que você estica e encolhe
   (o resize pede um overflow diferente de visible) */
.palco {
  resize: horizontal;
  overflow: auto;
  max-width: 100%;
  min-width: 220px;
  padding: 0 12px 12px;
  border: 2px dashed var(--borda);
}

/* Busca: o campo cresce. O min-width: 0 deixa o input
   encolher abaixo da largura padrão dele */
.busca { display: flex; gap: 8px; }
.busca input {
  flex: 1;
  min-width: 0;
  padding: 6px 8px;
  font: inherit;
}

/* Etiquetas: o que não cabe desce de linha */
.etiquetas {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.etiquetas li {
  padding: 2px 10px;
  border-radius: 999px;
  background: #f1e6f5;
  color: var(--roxo);
}

/* Mensagem: o texto fica com a sobra,
   e o assunto termina em reticências */
.mensagem {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--borda);
}
.mensagem .texto { flex: 1; }
.mensagem.certa .texto { min-width: 0; }
.remetente { font-weight: 600; }
.assunto {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--suave);
}` },
          ],
          explain: c`Na busca, só o campo tem ´flex: 1´, então só ele cresce; o botão fica do tamanho do texto. Um ´input´ também tem uma largura mínima própria, e o ´min-width: 0´ deixa ele encolher abaixo dela. As etiquetas descem de linha por causa do ´flex-wrap: wrap´, e o ´gap´ separa as linhas também. Nas mensagens, as duas têm o mesmo assunto com reticências, mas só a de baixo tem ´min-width: 0´ no ´.texto´: na de cima, o mínimo do item é o assunto inteiro, e a fila vaza para o lado (a caixa ganha uma barra de rolagem).` },

        { id: 'css-02-l2-q1', type: 'quiz', nivel: 1,
          refs: [R.flex(), R.proporcoes()],
          q: 'Na busca, o campo tem `flex: 1` e o botão "Buscar" não tem nenhum `flex`. A fila tem 300 px sobrando. O que acontece?',
          options: [
            'O campo fica com os 300 px: só ele cresce',
            'Os dois dividem os 300 px, metade para cada',
            'Ninguém cresce sem `flex-wrap: wrap` na fila',
            'O botão fica com a sobra, porque o campo já tem largura',
          ],
          answer: 0,
          explain: c`O padrão do ´flex-grow´ é 0: sem ´flex´, o botão fica do tamanho do texto. ´flex: 1´ dá ao campo ´flex-grow: 1´, e ele é o único a crescer. Se o botão também tivesse ´flex: 1´, os dois dividiriam a largura igualmente, porque ´flex: 1´ parte do zero. O ´flex-wrap´ só decide se a fila desce de linha.` },

        { id: 'css-02-l2-q2', type: 'quiz', nivel: 2,
          refs: [R.minWidth('For flex items and grid items'), R.textOverflow()],
          q: 'Na linha da tarefa, o `.info` (que tem o título e o prazo) já tem `flex: 1`, e o título tem `white-space: nowrap; overflow: hidden; text-overflow: ellipsis`. Mesmo assim, uma tarefa de título longo empurra os botões para fora da tela. O que falta?',
          options: [
            '`min-width: 0` no `.info`, porque o item flex não encolhe abaixo do conteúdo',
            '`flex: 0` no `.info`, porque `flex: 1` deixa o item crescer sem limite',
            '`flex-wrap: wrap` na linha, para o título ganhar espaço e caber inteiro',
            '`min-width: 0` no título, porque é nele que estão as reticências',
          ],
          answer: 0,
          explain: c`O ´.info´ é o item da fila, e o mínimo dele é ´min-width: auto´: o tamanho do conteúdo, que aqui é o título inteiro numa linha. Com ´min-width: 0´ no ´.info´ ele encolhe, e o ´overflow: hidden´ do título corta o texto com as reticências. No título não adianta: ele é um filho comum do ´.info´, não um item da fila. ´flex: 0´ só tira o crescimento, e o mínimo continua o título inteiro; ´flex-wrap´ mandaria os botões para a linha de baixo.` },

        { id: 'css-02-l2-g1', type: 'lacuna', nivel: 2, lang: 'css',
          refs: [R.flex(), R.flexWrap(), R.quebra()],
          prompt: 'Na busca, o campo fica com toda a largura que o botão deixar. As etiquetas de uma tarefa descem para a linha de baixo quando não cabem.',
          contexto: 'O botão "Buscar" fica do tamanho do texto, e o campo vai até ele. Numa tela estreita, as etiquetas formam duas ou três linhas, com 8 px entre elas, sem vazar para o lado.',
          dicas: [
            'A primeira lacuna é a propriedade que diz quanto o item cresce: tanto o atalho quanto a propriedade longa servem.',
            'Na segunda, a fila precisa deixar os itens descerem de linha.',
            'O nome da segunda propriedade começa com `flex-`, e o valor dela já está escrito.',
          ],
          code: c`.busca {
  display: flex;
  gap: 8px;
}

.busca input {
  {{0}}: 1;
}

.etiquetas {
  display: flex;
  {{1}}: wrap;
  gap: 8px;
}`,
          answers: [['flex', 'flex-grow'], ['flex-wrap']],
          explain: c`´flex: 1´ e ´flex-grow: 1´ dão o mesmo resultado aqui, porque só o campo cresce. A diferença aparece quando vários itens crescem: ´flex: 1´ parte do zero e dá larguras iguais, e ´flex-grow: 1´ parte do tamanho do conteúdo. Com ´flex-wrap: wrap´, o ´gap´ vale entre as colunas e entre as linhas.` },

        { id: 'css-02-l2-g2', type: 'lacuna', nivel: 2, lang: 'css',
          refs: [R.minWidth('For flex items and grid items'), R.whiteSpace(), R.textOverflow()],
          prompt: 'Um anexo da tarefa: o texto (com o nome do arquivo e o tamanho) fica com a sobra, o nome longo fica numa linha só e termina em reticências, e o botão "Baixar" nunca sai da linha.',
          contexto: c`O nome ´relatorio-final-da-reforma-da-cozinha-versao-3-revisada.pdf´ aparece cortado com …, numa linha só, e o botão continua na ponta direita, inteiro.`,
          dicas: [
            'A primeira lacuna é o mínimo do item da fila: no padrão ele é o conteúdo inteiro.',
            'A segunda propriedade impede o texto de quebrar em mais de uma linha.',
            'A terceira diz o que aparece no corte: o valor é o nome em inglês das reticências.',
          ],
          code: c`.anexo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.anexo .texto {
  flex: 1;
  {{0}}: 0;
}

.anexo .nome {
  {{1}}: nowrap;
  overflow: hidden;
  text-overflow: {{2}};
}`,
          answers: [['min-width'], ['white-space'], ['ellipsis']],
          explain: c`O ´min-width: 0´ vai no ´.texto´, o item da fila; o ´.nome´ é filho dele. As três linhas do ´.nome´ trabalham juntas: ´nowrap´ segura o texto numa linha, ´overflow: hidden´ esconde o que passa da caixa e ´text-overflow: ellipsis´ mostra o … no corte.` },

        { id: 'css-02-l2-t1', type: 'tela', nivel: 3,
          refs: [R.flex(), R.minWidth('For flex items and grid items'), R.flexShrink(), R.textOverflow(), R.proporcoes()],
          prompt: c`Cada tarefa da lista é uma linha: a caixa de marcar, o texto (título e prazo, dentro do ´.info´) e os botões "Mudar prazo" e "Excluir". Hoje está tudo amontoado, e a segunda tarefa tem um título enorme. Escreva o layout no ´layout.css´:

- cada ´.tarefa´ vira uma fila flex: a caixa, o texto e os botões lado a lado, nessa ordem, centralizados na vertical e com pelo menos 8 px entre eles;
- o texto ocupa todo o espaço que sobra, e os botões ficam colados na direita;
- o título fica numa linha só e, quando não cabe, termina em reticências (…), sem empurrar os botões para fora;
- o texto dos botões não quebra em duas linhas.`,
          contexto: c`Os testes conferem o ´display´ de cada ´.tarefa´ e medem as três linhas a 1024 px e de novo com a lista estreitada para 520 px, para pegar larguras fixas. Em cada linha: os itens lado a lado, no meio da altura e com espaço entre eles; o ´.info´ indo até perto dos botões; o último botão encostado na direita, sem passar dela; o título numa linha só, com ´text-overflow: ellipsis´, e o longo cortado só no fim do espaço do ´.info´; e o texto de cada botão numa linha só.`,
          dicas: [
            'A fila é a `.tarefa`, e os itens dela são os filhos diretos: a caixa, o `.info` e os dois botões. O título e o prazo estão dentro do `.info`.',
            'Quem cresce para ficar com a sobra é o `.info`. As três propriedades das reticências vão no título, não no `.info`.',
            'Se o título longo ainda empurra os botões, lembre do mínimo padrão de um item flex: o `.info` não encolhe abaixo do texto. Se o texto de um botão quebrou, confira se o `.info` cresce a partir do zero (o atalho de um número só) ou impeça os botões de encolher.',
          ],
          arquivos: [
            { nome: 'index.html', somenteLeitura: true, starter: LINHA_HTML, solucao: LINHA_HTML },
            { nome: 'base.css', somenteLeitura: true, starter: LINHA_BASE, solucao: LINHA_BASE },
            { nome: 'layout.css',
              starter: c`/* O layout da linha da tarefa.
   As cores e as fontes estão no base.css. */
`,
              solucao: c`/* O layout da linha da tarefa.
   As cores e as fontes estão no base.css. */

.tarefa {
  display: flex;
  align-items: center;
  gap: 12px;
}

.info {
  flex: 1;
  min-width: 0;
}

.titulo {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}` },
          ],
          tests: c`// As três linhas são medidas a 1024 px e de novo com a lista estreitada para 520 px: largura fixa não acompanha.
const lista = $('.tarefas');
const linhas = $$('.tarefa');
const flex = (el) => ['flex', 'inline-flex'].includes(css(el, 'display'));
const centro = (r) => r.top + r.height / 2;
// Em quantas linhas o texto de um elemento está (pelos retângulos do texto).
const linhasDeTexto = (el) => { const r = document.createRange(); r.selectNodeContents(el); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size; };
// Quanto a caixa ficou mais alta que o texto com o padding e a borda: no padrão do flex, o item estica até a altura da linha.
const esticou = (el) => {
  const r = document.createRange();
  r.selectNodeContents(el);
  const resto = ['padding-top', 'padding-bottom', 'border-top-width', 'border-bottom-width'].reduce((s, p) => s + parseFloat(css(el, p)), 0);
  return el.getBoundingClientRect().height - r.getBoundingClientRect().height - resto;
};
const partes = (li) => ({ caixa: li.querySelector('input'), info: li.querySelector('.info'), titulo: li.querySelector('.titulo'), botoes: [...li.querySelectorAll('button')] });
const nome = (li) => '"' + li.querySelector('.titulo').textContent.trim().slice(0, 20) + '…"';
// Onde termina o espaço de dentro da linha (antes do padding da direita).
const fimDaLinha = (li) => li.getBoundingClientRect().right - parseFloat(css(li, 'padding-right')) - parseFloat(css(li, 'border-right-width'));
const emCadaLinha = (fn) => {
  for (const largura of [null, 520]) {
    lista.style.width = largura ? largura + 'px' : '';
    try {
      for (const li of linhas) fn(li, partes(li), largura ? ´com a lista a §{largura} px´ : 'a 1024 px');
    } finally { lista.style.width = ''; }
  }
};

test('cada .tarefa é uma fila flex', () => {
  ok(lista && linhas.length === 3 && linhas.every((li) => partes(li).info && partes(li).titulo && partes(li).botoes.length === 2), 'o index.html precisa continuar como veio: três .tarefa, cada uma com a caixa, o .info e dois botões');
  for (const li of linhas) ok(flex(li), ´cada .tarefa precisa de display: flex (agora o display é "§{css(li, 'display')}")´);
});

test('caixa, texto e botões lado a lado, com espaço entre eles', () => {
  emCadaLinha((li, p, onde) => {
    const itens = [p.caixa, p.info, ...p.botoes];
    for (let i = 1; i < itens.length; i++) {
      const a = rect(itens[i - 1]), b = rect(itens[i]);
      ok(b.top < a.bottom && a.top < b.bottom && a.right <= b.left, ´§{onde}, na tarefa §{nome(li)}, a caixa, o texto e os dois botões precisam ficar lado a lado, nessa ordem´);
      ok(b.left - a.right >= 8, ´§{onde}, na tarefa §{nome(li)}, há só §{b.left - a.right} px entre um item e o seguinte: deixe pelo menos 8 px´);
    }
  });
});

test('o texto fica com a sobra e os botões ficam na direita', () => {
  emCadaLinha((li, p, onde) => {
    const ultimo = p.botoes[1].getBoundingClientRect();
    const passou = Math.round(ultimo.right - fimDaLinha(li));
    ok(passou <= 1, ´§{onde}, na tarefa §{nome(li)}, o botão Excluir passou §{passou} px da linha: o .info não encolheu. O mínimo padrão de um item flex é o conteúdo dele (aqui, o título inteiro), e uma largura fixa também o segura´);
    ok(passou >= -2, ´§{onde}, na tarefa §{nome(li)}, o botão Excluir precisa encostar na direita da linha´);
    // Entre o texto e os botões cabem só o gap e as margens. Cada margem conta até 48 px: o valor calculado
    // de uma margem auto é o espaço vazio que ela ocupa, e esse espaço devia ser do .info.
    const margem = (el, lado) => Math.min(parseFloat(css(el, 'margin-' + lado)) || 0, 48);
    const previsto = (parseFloat(css(li, 'column-gap')) || 0) + margem(p.info, 'right') + margem(p.botoes[0], 'left');
    const distancia = Math.round(rect(p.botoes[0]).left - rect(p.info).right);
    ok(distancia <= previsto + 2, ´§{onde}, na tarefa §{nome(li)}, há §{distancia} px entre o texto e os botões, mais que o gap e as margens: o .info precisa crescer e ficar com o espaço que sobra´);
  });
});

test('o título fica numa linha só, com reticências', () => {
  emCadaLinha((li, p, onde) => {
    const n = linhasDeTexto(p.titulo);
    ok(n === 1, ´§{onde}, o título §{nome(li)} ocupa §{n} linhas: ele precisa ficar numa linha só´);
    ok(css(p.titulo, 'text-overflow') === 'ellipsis' && css(p.titulo, 'overflow-x') !== 'visible', ´§{onde}, o título §{nome(li)} precisa terminar em reticências: text-overflow: ellipsis, que só aparece com o que passa da caixa escondido´);
  });
  emCadaLinha((li, p, onde) => {
    if (li !== linhas[1]) return;
    ok(p.titulo.scrollWidth > p.titulo.clientWidth, ´§{onde}, o título longo precisa ser cortado, com reticências, antes dos botões´);
    const fimDoInfo = p.info.getBoundingClientRect().right - parseFloat(css(p.info, 'padding-right')) - parseFloat(css(p.info, 'border-right-width'));
    const falta = Math.round(fimDoInfo - p.titulo.getBoundingClientRect().right);
    ok(falta <= 2, ´§{onde}, o título longo termina §{falta} px antes do fim do .info: ele precisa ir até o fim do espaço do texto, sem largura fixa, e ser cortado só ali´);
  });
});

test('o texto dos botões não quebra', () => {
  emCadaLinha((li, p, onde) => {
    for (const b of p.botoes) {
      const n = linhasDeTexto(b);
      ok(n === 1, ´§{onde}, na tarefa §{nome(li)}, o texto de "§{b.textContent.trim()}" quebrou em §{n} linhas: os botões encolheram. Faça o .info crescer a partir do zero, ou impeça os botões de encolher´);
    }
  });
});

test('tudo centralizado na vertical', () => {
  emCadaLinha((li, p, onde) => {
    const info = rect(p.info);
    const aMais = Math.round(esticou(p.botoes[0]));
    ok(aMais <= 2, ´§{onde}, na tarefa §{nome(li)}, os botões esticaram §{aMais} px até a altura da linha (o padrão do flex estica os itens): centralize os itens no eixo cruzado´);
    for (const [el, qual] of [[p.caixa, 'a caixa de marcar'], [p.botoes[0], 'o botão "Mudar prazo"'], [p.botoes[1], 'o botão "Excluir"']]) {
      const d = Math.round(centro(rect(el)) - centro(info));
      ok(Math.abs(d) <= 2, ´§{onde}, na tarefa §{nome(li)}, §{qual} está §{Math.abs(d)} px §{d < 0 ? 'acima' : 'abaixo'} do meio do texto: centralize os itens no eixo cruzado´);
    }
  });
});`,
          explain: c`O ´flex: 1´ dá ao ´.info´ toda a sobra e, partindo do zero, deixa os botões no tamanho deles: por isso o texto dos botões não quebra, sem precisar de ´flex-shrink: 0´. O ´min-width: 0´ tira o mínimo do ´.info´, que era o título inteiro, e o título passa a ser cortado com reticências. Trocar o ´min-width: 0´ por ´overflow: hidden´ no ´.info´ também funciona, porque um item com o overflow escondido já tem mínimo zero. Se você usou ´flex-grow: 1´, os botões precisaram de ´flex-shrink: 0´ (ou de ´white-space: nowrap´) para não quebrar.` },
      ],
    },

    // ─────────────────────────────── Lição 3 ───────────────────────────────
    {
      id: 'css-02-l3', title: 'Grid e quando usar cada um', minutes: 45,
      refs: [R.gridConceitos(), R.gridLearn(), R.wdGrid(), R.gridEOutros()],
      theory: c`
O flex arruma uma fila. O grid arruma uma grade: você define as colunas no contêiner, e os itens se encaixam nelas, alinhados de uma linha para a outra.

### Colunas com ´fr´

´´´css
.painel {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
}
´´´

- ´grid-template-columns´ lista as colunas, uma medida para cada.
- ´fr´ é uma fração do espaço livre: ´2fr 1fr´ dá à primeira coluna o dobro da segunda. O ´fr´ divide o que sobra depois do ´gap´: ´50% 50%´ com ´gap´ passa da largura do contêiner, e ´1fr 1fr´ não.
- Dá para misturar: ´1fr 320px´ é uma coluna fixa de 320 px e outra com o resto.
- ´repeat(3, 1fr)´ repete a medida: é o mesmo que ´1fr 1fr 1fr´.
- Os itens entram na ordem do HTML, um por célula, e passam para a linha seguinte quando as colunas acabam.

### Colunas que se ajustam sozinhas

´´´css
.painel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
´´´

Lê-se: "quantas colunas de pelo menos 220 px couberem, e o que sobrar dividido entre elas". Num painel de 984 px cabem 4 colunas (4 × 220 + 3 × 16 = 928), de 234 px cada; com 700 px, cabem 3; com 500, cabem 2. Tudo sem media query.

´auto-fill´ faz a mesma conta, mas guarda as colunas vazias: com só 2 cards num painel de 984 px, o ´auto-fill´ deixa os 2 cards com 234 px e o resto da linha vazio, e o ´auto-fit´ fecha as colunas vazias e estica os 2 cards até a borda.

### Um item em duas colunas

´´´css
.destaque {
  grid-column: span 2;
}
´´´

´span 2´ faz o item ocupar duas colunas, a partir de onde ele cair. Para fixar o lugar exato, use as linhas da grade: ´grid-column: 1 / 3´ vai da linha 1 até a linha 3, ou seja, as duas primeiras colunas.

### Alinhar dentro da célula

O ´align-items´ também funciona no grid. O padrão estica cada item até a altura da linha da grade (é por isso que os cards de uma mesma linha ficam da mesma altura). Com ´align-items: start´, cada item fica com a altura do próprio conteúdo, no topo da célula; ´align-self´ faz o mesmo num item só.

### O mínimo do ´1fr´

Como no flex, uma coluna ´1fr´ não fica menor que o conteúdo: uma palavra enorme, ou um título com ´white-space: nowrap´, estica a coluna, e a grade vaza do contêiner. ´minmax(0, 1fr)´ tira esse mínimo: é o ´min-width: 0´ do grid.

### Flex ou grid?

| Situação | Escolha | Por quê |
|---|---|---|
| Barra de topo, botões lado a lado, ícone com texto | flex | uma fila só, e cada item tem o tamanho do conteúdo |
| Etiquetas que descem de linha | flex com ´flex-wrap´ | cada linha se ajusta ao que coube nela |
| Painel de cards, galeria de fotos | grid | os cards se alinham em colunas de uma linha para a outra |
| Layout da página: lista ao lado do formulário | grid | as colunas são decididas no contêiner, não pelo conteúdo |

A regra de bolso: se você quer **colunas** que se alinham de uma linha para a outra, use grid; se quer uma **fila** que se ajusta ao conteúdo, use flex. Os dois se misturam à vontade: um card do grid pode ter um cabeçalho em flex.
`,
      exercises: [
        { id: 'css-02-l3-x1', type: 'exemplo', nivel: 1,
          refs: [R.gridConceitos(), R.gridEOutros(), R.repeat('Behaves as auto-fill')],
          prompt: c`Os mesmos sete cards, primeiro com flex e ´flex-wrap´, depois com grid. Arraste o canto de baixo, à direita, de cada caixa tracejada e compare: no flex, a última linha se espalha do jeito dela; no grid, todo card fica numa coluna.`,
          tela: [
            { nome: 'index.html', codigo: c`<p class="dica">
  Arraste o canto de baixo, à direita, de cada caixa
  tracejada.
</p>

<h2>Com flex e flex-wrap</h2>
<div class="palco">
  <div class="fila">
    <div class="card destaque">Hoje</div>
    <div class="card">Casa</div>
    <div class="card">Trabalho</div>
    <div class="card">Estudos</div>
    <div class="card">Saúde</div>
    <div class="card">Compras</div>
    <div class="card">Leitura</div>
  </div>
</div>

<h2>Com grid</h2>
<div class="palco">
  <div class="grade">
    <div class="card destaque">Hoje</div>
    <div class="card">Casa</div>
    <div class="card">Trabalho</div>
    <div class="card">Estudos</div>
    <div class="card">Saúde</div>
    <div class="card">Compras</div>
    <div class="card">Leitura</div>
  </div>
</div>` },
            { nome: 'estilo.css', codigo: c`:root {
  --roxo: #7a3e8c;
  --borda: #d0d7de;
  --suave: #59636e;
}
*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 16px;
  font-family: system-ui, sans-serif;
  color: #1f2328;
}
h2 { margin: 16px 0 6px; font-size: 0.95rem; }
.dica {
  margin: 0;
  color: var(--suave);
  font-size: 0.9rem;
}

.palco {
  resize: horizontal;
  overflow: auto;
  max-width: 100%;
  min-width: 180px;
  padding: 10px;
  border: 2px dashed var(--borda);
}
.card {
  padding: 12px;
  border: 1px solid var(--borda);
  border-radius: 8px;
  background: #f6f8fa;
}
.destaque {
  border-color: #c9a6d4;
  background: #f6eff8;
  font-weight: 600;
}

/* Flex: cada linha divide o espaço
   só entre os itens dela */
.fila { display: flex; flex-wrap: wrap; gap: 12px; }
.fila .card { flex: 1 1 140px; }
/* a largura de "duas colunas": 2 × 140 + 12 */
.fila .destaque { flex-basis: 292px; }

/* Grid: as colunas são da grade toda */
.grade {
  display: grid;
  grid-template-columns:
    repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
}
.grade .destaque { grid-column: span 2; }` },
          ],
          explain: c`No flex, cada linha divide o espaço só entre os itens que couberam nela: os cards da última linha esticam para ocupar a linha toda, e as bordas não batem com as da linha de cima. Imitar "duas colunas" no destaque exige uma conta (292 px), que deixa de valer quando os cards crescem. No grid, as colunas são da grade toda: um card na última linha fica com a mesma largura dos outros, e o ´span 2´ ocupa duas colunas exatas, qualquer que seja a largura delas.` },

        { id: 'css-02-l3-q1', type: 'quiz', nivel: 1,
          refs: [R.gridEOutros(), R.wdLayout()],
          q: 'Qual destas partes do app de tarefas pede grid, e não flex?',
          options: [
            'A barra de topo, com o logo de um lado e os links do outro',
            'As etiquetas de uma tarefa, que descem de linha quando não cabem',
            'O painel de listas, com os cards alinhados em colunas, linha a linha',
            'O botão "Nova tarefa", com um ícone e o texto lado a lado',
          ],
          answer: 2,
          explain: c`O painel quer colunas que se alinham de uma linha para a outra: é o que o grid faz. A barra e o botão são uma fila só, com itens do tamanho do conteúdo, e as etiquetas querem justamente que cada linha se ajuste ao que coube nela, sem colunas: as três são casos de flex.` },

        { id: 'css-02-l3-q2', type: 'quiz', nivel: 2,
          refs: [R.repeat('Behaves as auto-fill'), R.minmax(), R.fr()],
          q: 'O painel tem 984 px de largura, `gap: 16px` e `grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))`, com 8 cards. Quantas colunas aparecem, e de que largura?',
          options: [
            '3 colunas de 317 px',
            '4 colunas de 234 px',
            '4 colunas de 220 px, e sobra espaço à direita',
            '5 colunas de 184 px',
          ],
          answer: 1,
          explain: c`Cabem 4 colunas de pelo menos 220 px: 4 × 220 + 3 × 16 = 928, que cabe em 984; 5 × 220 + 4 × 16 = 1164, que não cabe. O ´1fr´ do ´minmax´ divide a sobra entre as 4: (984 − 48) ÷ 4 = 234. Colunas de 220 px com sobra à direita seriam ´repeat(auto-fit, 220px)´, sem o ´1fr´, e 5 colunas de 184 px ficariam abaixo do mínimo.` },

        { id: 'css-02-l3-g1', type: 'lacuna', nivel: 2, lang: 'css',
          refs: [R.gridColunas(), R.repeat(), R.minmax(), R.gridColumn()],
          prompt: 'O painel de listas: colunas de pelo menos 220 px, quantas couberem, dividindo a sobra; o card de destaque ocupa duas colunas.',
          contexto: 'A 1024 px o painel mostra 4 colunas; estreitando a janela, ele passa para 3 e depois para 2, e o destaque continua com a largura de duas colunas.',
          dicas: [
            'A primeira lacuna é o valor de `display` que cria a grade.',
            'As duas funções do meio: uma repete a coluna, a outra dá uma faixa de tamanho, do mínimo ao máximo.',
            'Para o item ocupar duas colunas a partir de onde cair, a palavra antes do 2 está na teoria, na parte do destaque.',
          ],
          code: c`.painel {
  display: {{0}};
  grid-template-columns: {{1}}(auto-fit, {{2}}(220px, 1fr));
  gap: 16px;
}

.destaque {
  grid-column: {{3}} 2;
}`,
          answers: [['grid'], ['repeat'], ['minmax'], ['span']],
          explain: c`´repeat(auto-fit, …)´ cria quantas colunas couberem, e ´minmax(220px, 1fr)´ diz que cada uma tem pelo menos 220 px e divide a sobra. ´grid-column: span 2´ faz o destaque ocupar duas colunas a partir de onde ele cair na grade.` },

        { id: 'css-02-l3-t1', type: 'tela', nivel: 2,
          refs: [R.gridColunas(), R.repeat('Behaves as auto-fill'), R.minmax(), R.gridColumn(), R.wdGrid()],
          prompt: c`O painel do app mostra as listas em cards, hoje um embaixo do outro. Monte a grade no ´layout.css´:

- o ´.painel´ é um grid com colunas de pelo menos 220 px, quantas couberem na largura, dividindo a sobra entre elas (a 1024 px, isso dá pelo menos 3 cards lado a lado);
- o card "Hoje", com a classe ´.destaque´, ocupa duas colunas;
- 16 px de espaço entre os cards, nas linhas e nas colunas.

Use os botões de largura da prévia (1024, 768 e 390) para ver as colunas mudarem.`,
          contexto: c`Os testes conferem o ´display´ do ´.painel´ e medem os cards a 1024 px e de novo com o painel estreitado para 760 e 500 px. Em todas as larguras: cards comuns da mesma largura, de pelo menos 220 px; a grade indo até a borda direita do painel, sem vazar; e o destaque com a largura de duas colunas. A 1024 px, pelo menos 3 cards lado a lado numa mesma linha, e pelo menos 12 px entre os cards, nas linhas e nas colunas.`,
          dicas: [
            'O contêiner é o `.painel`, e os cards são os filhos diretos dele. Comece pelo `display` e pelo espaço entre os cards.',
            'Um número fixo de colunas, como `repeat(4, 1fr)`, não se ajusta: com o painel a 500 px os cards ficariam estreitos demais. O número de colunas precisa sair da largura disponível.',
            'Dentro do `repeat()`, troque o número de colunas pela palavra que quer dizer "quantas couberem", e a medida por uma faixa que vai de 220 px até uma fração da sobra. No destaque, a propriedade da coluna recebe "ocupar 2".',
          ],
          arquivos: [
            { nome: 'index.html', somenteLeitura: true, starter: PAINEL_HTML, solucao: PAINEL_HTML },
            { nome: 'base.css', somenteLeitura: true, starter: PAINEL_BASE, solucao: PAINEL_BASE },
            { nome: 'layout.css',
              starter: c`/* O layout do painel de listas.
   As cores e as fontes estão no base.css. */
`,
              solucao: c`/* O layout do painel de listas.
   As cores e as fontes estão no base.css. */

.painel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--espaco);
}

.destaque {
  grid-column: span 2;
}` },
          ],
          tests: c`// Os cards são medidos a 1024 px e de novo com o painel estreitado para 760 e 500 px.
const painel = $('.painel');
const cards = $$('.painel > .card');
const destaque = $('.painel > .destaque');
const comuns = cards.filter((el) => el !== destaque);
const grid = (el) => ['grid', 'inline-grid'].includes(css(el, 'display'));
const naLargura = (largura, fn) => {
  painel.style.width = largura ? largura + 'px' : '';
  try { fn(largura ? ´com o painel a §{largura} px´ : 'a 1024 px'); } finally { painel.style.width = ''; }
};
const LARGURAS = [null, 760, 500];
// Os cards agrupados por linha, cada linha da esquerda para a direita. Um card entra na linha cuja faixa na
// vertical ele cruza: com align-items center ou end, os cards de uma linha não começam no mesmo topo.
const porLinha = () => {
  const linhas = [];
  for (const el of [...cards].sort((a, b) => rect(a).top - rect(b).top)) {
    const atual = linhas[linhas.length - 1];
    if (atual && rect(el).top < Math.max(...atual.map((c) => rect(c).bottom)) - 1) atual.push(el);
    else linhas.push([el]);
  }
  return linhas.map((l) => l.sort((a, b) => rect(a).left - rect(b).left));
};

test('o .painel é um grid', () => {
  ok(painel && destaque && cards.length === 6, 'o index.html precisa continuar como veio: o .painel com seis cards, o primeiro com a classe .destaque');
  const d = css(painel, 'display');
  ok(grid(painel), ´o .painel precisa de display: grid (agora o display é "§{d}")§{d.includes('flex') ? '. Com flex-wrap cada linha se divide sozinha, e os cards não se alinham em colunas' : ''}´);
});

test('a 1024 px, pelo menos 3 cards lado a lado', () => {
  const maisCheia = Math.max(...porLinha().map((l) => l.length));
  ok(maisCheia >= 3, ´a 1024 px nenhuma linha tem 3 cards lado a lado (a mais cheia tem §{maisCheia}): com colunas de 220 px, cabem 4´);
});

test('cards comuns da mesma largura, de pelo menos 220 px', () => {
  for (const largura of LARGURAS) naLargura(largura, (onde) => {
    const larguras = comuns.map((el) => rect(el).width);
    const menor = Math.min(...larguras), maior = Math.max(...larguras);
    ok(menor >= 219, ´§{onde}, há card com §{menor} px: cada coluna tem no mínimo 220 px, o número de colunas diminui quando o painel estreita, e a 500 px ainda cabem 2´);
    ok(maior - menor <= 1, ´§{onde}, os cards comuns têm larguras diferentes (de §{menor} a §{maior} px): numa grade, todos seguem a largura das colunas´);
  });
});

test('a grade vai até a borda do painel, sem vazar', () => {
  for (const largura of LARGURAS) naLargura(largura, (onde) => {
    const p = rect(painel);
    const fim = Math.max(...cards.map((el) => rect(el).right));
    ok(fim <= p.right + 1 && painel.scrollWidth <= painel.clientWidth + 1, ´§{onde}, os cards passam da borda direita do painel´);
    ok(p.right - fim <= 2, ´§{onde}, sobram §{p.right - fim} px à direita dos cards: as colunas precisam dividir a sobra entre elas´);
  });
});

test('o destaque ocupa duas colunas', () => {
  for (const largura of LARGURAS) naLargura(largura, (onde) => {
    const w = rect(comuns[0]).width, d = rect(destaque).width;
    ok(d >= 2 * w && d <= 2 * w + 48, ´§{onde}, o destaque tem §{d} px e um card comum tem §{w}: o destaque ocupa duas colunas (a largura de dois cards, mais o espaço entre eles)´);
  });
});

test('espaço entre os cards', () => {
  const linhas = porLinha();
  const nome = (el) => '"' + el.querySelector('h2').textContent.trim() + '"';
  ok(linhas.length > 1, 'os cards precisam formar mais de uma linha');
  for (const linha of linhas) {
    for (let i = 1; i < linha.length; i++) {
      const espaco = rect(linha[i]).left - rect(linha[i - 1]).right;
      ok(espaco >= 12, ´entre §{nome(linha[i - 1])} e §{nome(linha[i])} há §{espaco} px: deixe 16 px entre as colunas´);
    }
  }
  for (let i = 1; i < linhas.length; i++) {
    const espaco = Math.min(...linhas[i].map((el) => rect(el).top)) - Math.max(...linhas[i - 1].map((el) => rect(el).bottom));
    ok(espaco >= 12, ´entre a linha de cards §{i} e a §{i + 1} há §{espaco} px: deixe 16 px entre as linhas também´);
  }
});`,
          explain: c`O ´auto-fit´ com ´minmax(220px, 1fr)´ escolhe o número de colunas pela largura: 4 a 1024 px, 3 a 760 e 2 a 500, sempre dividindo a sobra. Como os cards de uma linha esticam até a altura dela, o destaque, que tem uma lista, puxa a altura dos vizinhos. O ´gap´ separa as colunas e as linhas de uma vez; com ´column-gap´ sozinho as linhas ficariam coladas. ´repeat(auto-fill, …)´ daria o mesmo resultado aqui, porque há cards para encher todas as colunas. Na largura 390 da prévia cabe uma coluna só, e o ´span 2´ obriga o grid a criar uma segunda coluna, estreita, só para o destaque: ele passa um pouco da borda dos outros cards. O módulo Layout responsivo (HTML e CSS 03) resolve isso com uma media query.` },

        { id: 'css-02-l3-t2', type: 'tela', nivel: 3,
          refs: [R.gridColunas(), R.fr(), R.alignItems(), R.gridEOutros(), R.wdUmaLinha()],
          prompt: c`A página tem a lista de hoje e o formulário de nova tarefa, hoje um embaixo do outro. Numa tela larga, o formulário fica melhor ao lado da lista. No ´layout.css´:

- a ´.pagina´ vira um grid de duas colunas: a lista (´.lista´) à esquerda e o formulário (´.nova´) à direita, os dois começando na mesma altura;
- a coluna da lista tem o dobro da largura da coluna do formulário;
- 24 px de espaço entre as colunas;
- o cartão do formulário fica com a altura do próprio conteúdo, sem esticar até o fim da lista.`,
          contexto: c`Os testes conferem o ´display´ da ´.pagina´ e medem a página a 1024 px e de novo com ela estreitada para 700 px, para pegar larguras fixas. Nas duas larguras: as colunas lado a lado, ocupando a largura toda sem vazar, com pelo menos 16 px entre elas, e a lista com o dobro da largura do formulário (com 5% de folga). O fim do cartão do formulário fica logo depois do botão Salvar.`,
          dicas: [
            'O contêiner é a `.pagina`, e os itens da grade são a `.lista` e a `.nova`. As colunas se definem no contêiner, não nos itens.',
            'Uma proporção ("o dobro") pede a unidade de fração, e não px nem %: ela divide o espaço que sobra depois do espaço entre as colunas.',
            'O cartão estica porque o padrão do grid estica cada item até a altura da linha. A mesma propriedade do flex para o eixo cruzado resolve aqui, com o valor que cola os itens no começo da célula.',
          ],
          arquivos: [
            { nome: 'index.html', somenteLeitura: true, starter: PAGINA_HTML, solucao: PAGINA_HTML },
            { nome: 'base.css', somenteLeitura: true, starter: PAGINA_BASE, solucao: PAGINA_BASE },
            { nome: 'layout.css',
              starter: c`/* O layout da página: a lista e o formulário.
   As cores e as fontes estão no base.css. */
`,
              solucao: c`/* O layout da página: a lista e o formulário.
   As cores e as fontes estão no base.css. */

.pagina {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
  align-items: start;
}` },
          ],
          tests: c`// A página é medida a 1024 px e de novo estreitada para 700 px: larguras fixas não acompanham.
const pagina = $('.pagina');
const lista = $('.lista');
const nova = $('.nova');
const grid = (el) => ['grid', 'inline-grid'].includes(css(el, 'display'));
const naLargura = (largura, fn) => {
  pagina.style.width = largura ? largura + 'px' : '';
  try { fn(largura ? ´com a página a §{largura} px´ : 'a 1024 px'); } finally { pagina.style.width = ''; }
};
const LARGURAS = [null, 700];

test('a .pagina é um grid', () => {
  ok(pagina && lista && nova && nova.querySelector('form'), 'o index.html precisa continuar como veio: a .pagina com a .lista e a .nova');
  ok(grid(pagina), ´a .pagina precisa de display: grid (agora o display é "§{css(pagina, 'display')}")´);
});

test('a lista à esquerda e o formulário à direita, lado a lado', () => {
  for (const largura of LARGURAS) naLargura(largura, (onde) => {
    const p = rect(pagina), l = rect(lista), n = rect(nova);
    ok(Math.abs(l.top - n.top) <= 1 && l.right <= n.left, ´§{onde}, a lista e o formulário precisam ficar lado a lado, começando na mesma altura, com a lista à esquerda´);
    ok(n.left - l.right >= 16, ´§{onde}, há só §{n.left - l.right} px entre a lista e o formulário: deixe 24 px entre as colunas´);
    ok(n.right <= p.right + 1 && pagina.scrollWidth <= pagina.clientWidth + 1, ´§{onde}, o formulário passa da borda direita da página´);
    ok(Math.abs(l.left - p.left) <= 1 && p.right - n.right <= 2, ´§{onde}, as duas colunas precisam ocupar a largura toda da página (sobram §{p.right - n.right} px à direita)´);
  });
});

test('a lista tem o dobro da largura do formulário', () => {
  for (const largura of LARGURAS) naLargura(largura, (onde) => {
    const l = rect(lista).width, n = rect(nova).width;
    const razao = l / n;
    ok(razao >= 1.9 && razao <= 2.1, ´§{onde}, a lista tem §{l} px e o formulário §{n} px (§{razao.toFixed(2)} vezes): a lista precisa ter o dobro da largura do formulário´);
  });
});

test('o cartão do formulário fica com a altura do conteúdo', () => {
  const form = nova.querySelector('form');
  const fimDoConteudo = nova.getBoundingClientRect().bottom - parseFloat(css(nova, 'padding-bottom')) - parseFloat(css(nova, 'border-bottom-width'));
  const sobra = Math.round(fimDoConteudo - form.getBoundingClientRect().bottom);
  ok(sobra <= 2, ´o cartão do formulário esticou §{sobra} px abaixo do botão Salvar, até a altura da lista: o padrão do grid estica os itens na altura da linha´);
});`,
          explain: c`´2fr 1fr´ divide a largura que sobra depois do ´gap´ em três partes, duas para a lista e uma para o formulário, em qualquer largura. ´1fr 320px´ também é um layout comum, com a coluna do formulário fixa, mas aí a proporção muda quando a página estreita. O ´align-items: start´ é o mesmo do flex: tira o esticamento padrão, e o cartão fica com a altura do conteúdo; ´align-self: start´ só na ´.nova´ dá o mesmo resultado. Num celular, duas colunas apertam demais: no módulo Layout responsivo (HTML e CSS 03), uma media query empilha as duas.` },
      ],
    },
  ],
  project: {
    id: 'css-02-p',
    title: 'Layout do app de tarefas',
    brief: c`Estilize a página do app de tarefas que você montou no módulo HTML semântico e formulários (HTML e CSS 01): a barra de topo em flex, um painel de listas em cards, num grid que reorganiza as colunas conforme o espaço, as tarefas em filas flex e o formulário ao lado da lista de hoje.

Trabalhe no mesmo ´index.html´, com um ´<link rel="stylesheet" href="estilo.css">´ no ´head´. Acrescente ao HTML só o que o layout pede: uma ´section´ "Listas" no começo do ´main´, com um card por lista (Hoje, Casa, Trabalho, Estudos…), um botão "Excluir" em cada tarefa, se a sua página ainda não tiver, e uma classe ou um elemento em volta de um grupo quando precisar. Abra a página no navegador e estreite a janela aos poucos: nada pode vazar para o lado até uns 600 px.`,
    starter: c`estilo.css
├─ :root com as variáveis (cores, espaços, raio) e o reset do box-sizing
├─ header: fila flex (o logo e o h1 à esquerda, o nav à direita)
├─ main: grid de duas colunas, a da lista com o dobro da largura
│  ├─ section "Listas" (nova): ocupa as duas colunas; dentro, os cards em grid
│  ├─ section "Hoje": cada li é uma fila flex (caixa, rótulo com reticências, botão)
│  └─ section "Nova tarefa": o formulário, na altura do próprio conteúdo
└─ footer`,
    requirements: [
      'Variáveis no `:root` para as cores e os espaços, usadas com `var()` em todo o CSS, e `box-sizing: border-box` em todos os elementos',
      'Barra de topo com `display: flex`: o logo e o nome do app à esquerda, o `nav` à direita, tudo centralizado na vertical, e os links do `nav` numa fila com `gap`',
      'Cada tarefa numa fila flex: a caixa de marcar, o rótulo, que fica com a sobra (`flex: 1` e `min-width: 0`) e termina em reticências quando é longo, e o botão "Excluir" na direita, sem quebrar',
      'Painel de listas em grid com `repeat(auto-fit, minmax(220px, 1fr))`, ocupando as duas colunas da página, com o card "Hoje" ocupando duas colunas do painel',
      'A lista de hoje e o formulário lado a lado, num grid de duas colunas na proporção 2 para 1, com o formulário na altura do próprio conteúdo. Ponha uma tarefa de título bem longo: se a coluna da lista esticar e a página vazar, releia "O mínimo do `1fr`" na lição 3',
      'Nenhuma largura fixa em px nos itens de layout: com a janela em uns 600 px, nada vaza para o lado',
    ],
    stretch: [
      'Etiquetas em cada tarefa (casa, trabalho, urgente) numa fila com `flex-wrap`',
      'Um tema escuro que só redefine as variáveis, numa classe `.escuro` no `body`',
      'Abra o painel Layout do DevTools (Elements → Layout) e ligue as sobreposições de grid e de flex para ver as colunas, as linhas e os espaços',
      'Ponha numa tarefa um título enorme, sem nenhum espaço, e confira que a página continua sem vazar, com as reticências no lugar',
    ],
  },
});
