// Conferido em 2026-12-02: MDN (header, nav, main, section, footer, h1–h6, ul, img, label, input date/email/checkbox/radio,
// select, option, fieldset, legend, button, a; atributos lang, required, minlength, maxlength, pattern, tabindex;
// :invalid, :user-invalid, :focus-visible; ValidityState, requestSubmit(), checkValidity(); papel banner; guias de
// estrutura de documentos e de formulários) e web.dev (Learn HTML, Learn Forms, Learn Accessibility).
// Conferido no Chromium do verificador (playwright-core, Chrome 159):
// - a Testing Library (aria-query) dá banner e contentinfo também a header e footer dentro de main, section ou
//   article, e aceita div com role no lugar do elemento: os testes conferem a tag e onde o header e o footer estão;
// - pattern inválido com a flag v (como \- fora dos colchetes) é ignorado pelo navegador, com erro só no console;
// - minlength não marca tooShort com valor posto por script, nem pelo userEvent: o teste confere o atributo;
// - requestSubmit() com campo inválido não envia e não escreve no console; pattern vale para o valor inteiro;
// - fieldset com legend tem o papel group com o nome da legenda; o userEvent digita em input type="date".
import { c, defineModule } from '../../helpers.ts';
import { css, html, mdn, webdev } from '../../refs.ts';

const R = {
  // Lição 1
  estrutura: mdn('Learn_web_development/Core/Structuring_content/Structuring_documents', 'Estrutura de documentos e sites'),
  metadados: mdn('Learn_web_development/Core/Structuring_content/Webpage_metadata', 'O que vai no head'),
  doctype: mdn('Glossary/Doctype', 'Doctype'),
  lang: html('Reference/Global_attributes/lang', 'atributo lang'),
  meta: html('Reference/Elements/meta', '<meta>'),
  header: html('Reference/Elements/header', '<header>'),
  nav: html('Reference/Elements/nav', '<nav>'),
  menu: html('Reference/Elements/menu', '<menu> (inglês)', 'en-US'),
  main: html('Reference/Elements/main', '<main>'),
  footer: html('Reference/Elements/footer', '<footer>'),
  titulos: html('Reference/Elements/Heading_Elements', '<h1> a <h6>'),
  ul: html('Reference/Elements/ul', '<ul>'),
  img: html('Reference/Elements/img', '<img>'),
  listStyle: css('Reference/Properties/list-style', 'list-style e o Safari (inglês)', 'en-US'),
  banner: mdn('Web/Accessibility/ARIA/Reference/Roles/banner_role', 'papel banner (inglês)', 'en-US'),
  wdSemantico: webdev('learn/html/semantic-html', 'HTML semântico (inglês)'),
  wdTitulos: webdev('learn/html/headings-and-sections', 'Títulos e seções (inglês)'),
  wdImagens: webdev('learn/accessibility/images', 'Imagens acessíveis (inglês)'),
  // Lição 2
  primeiroForm: mdn('Learn_web_development/Extensions/Forms/Your_first_form', 'Seu primeiro formulário'),
  estruturaForm: mdn('Learn_web_development/Extensions/Forms/How_to_structure_a_web_form', 'Como estruturar um formulário'),
  envioForm: mdn('Learn_web_development/Extensions/Forms/Sending_and_retrieving_form_data', 'Enviando os dados do formulário'),
  label: html('Reference/Elements/label', '<label>'),
  input: html('Reference/Elements/input', '<input>'),
  date: html('Reference/Elements/input/date', '<input type="date">'),
  email: html('Reference/Elements/input/email', '<input type="email"> (inglês)', 'en-US'),
  radio: html('Reference/Elements/input/radio', '<input type="radio"> (inglês)', 'en-US'),
  select: html('Reference/Elements/select', '<select>'),
  option: html('Reference/Elements/option', '<option>'),
  fieldset: html('Reference/Elements/fieldset', '<fieldset>'),
  legend: html('Reference/Elements/legend', '<legend>'),
  button: html('Reference/Elements/button', '<button>'),
  a: html('Reference/Elements/a', '<a>'),
  wdForms: webdev('learn/html/forms', 'Formulários (inglês)'),
  wdFormsA11y: webdev('learn/forms/accessibility', 'Formulários acessíveis (inglês)'),
  // Lição 3
  validacao: mdn('Learn_web_development/Extensions/Forms/Form_validation', 'Validação de formulários'),
  restricoes: mdn('Web/HTML/Guides/Constraint_validation', 'Constraint validation (inglês)', 'en-US'),
  required: html('Reference/Attributes/required', 'atributo required (inglês)', 'en-US'),
  minlength: html('Reference/Attributes/minlength', 'atributo minlength (inglês)', 'en-US'),
  pattern: html('Reference/Attributes/pattern', 'atributo pattern (inglês)', 'en-US'),
  invalid: css('Reference/Selectors/:invalid', ':invalid'),
  userInvalid: css('Reference/Selectors/:user-invalid', ':user-invalid (inglês)', 'en-US'),
  focusVisible: css('Reference/Selectors/:focus-visible', ':focus-visible (inglês)', 'en-US'),
  validity: mdn('Web/API/ValidityState', 'ValidityState'),
  patternMismatch: mdn('Web/API/ValidityState/patternMismatch', 'ValidityState.patternMismatch (inglês)', 'en-US'),
  requestSubmit: mdn('Web/API/HTMLFormElement/requestSubmit', 'requestSubmit() (inglês)', 'en-US'),
  form: html('Reference/Elements/form', '<form> e o novalidate (inglês)', 'en-US'),
  tabindex: html('Reference/Global_attributes/tabindex', 'atributo tabindex'),
  wdValidacao: webdev('learn/forms/validation', 'Validação (inglês)'),
  wdFoco: webdev('learn/html/focus', 'Foco (inglês)'),
};

// O CSS das telas de formulário (somente leitura): deixa a prévia legível; layout é assunto do css-02.
const CSS_FORM = c`body { font-family: system-ui, sans-serif; margin: 20px; color: #1f2328; }
form { display: grid; gap: 6px; max-width: 340px; }
form p, label, legend { margin: 8px 0 0; font-weight: 600; }
form p.dica { margin: 0; font-weight: 400; font-size: 0.9rem; color: #59636e; }
fieldset { border: 1px solid #d0d7de; border-radius: 6px; padding: 4px 12px 10px; }
fieldset label { display: block; font-weight: 400; }
input, select, button { font: inherit; padding: 6px 8px; }
input:user-invalid { border: 2px solid crimson; }
button, form a { justify-self: start; margin-top: 12px; }`;

export default defineModule({
  id: 'css-01', num: 1, tecnologia: 'css',
  title: 'HTML semântico e formulários',
  summary: 'Marcar a página com os elementos certos e montar um formulário que funciona e é acessível.',
  goals: [
    c`Estruturar uma página com ´header´, ´nav´, ´main´, ´section´ e ´footer´, títulos em ordem, listas e imagens com ´alt´`,
    c`Montar um formulário com um ´label´ ligado a cada campo, o tipo certo de campo e o ´name´ que vai no envio`,
    c`Escolher entre ´button´ e ´a´, e agrupar opções com ´fieldset´ e ´legend´`,
    c`Validar o formulário só com atributos do HTML (´required´, ´minlength´, ´type="email"´, ´pattern´) e usar a página inteira pelo teclado`,
  ],
  lessons: [
    // ─────────────────────────────── Lição 1 ───────────────────────────────
    {
      id: 'css-01-l1', title: 'Estrutura de uma página', minutes: 35,
      refs: [R.estrutura(), R.wdSemantico(), R.wdTitulos()],
      theory: c`
Você escreve JSX todo dia, mas o que chega ao navegador é HTML, e o navegador não enxerga a sua página: ele lê as tags. Um ´<div>´ não diz nada sobre o que tem dentro; um ´<nav>´ diz "aqui estão os links principais". Quem usa essa informação:

- o **leitor de tela**, que anuncia "navegação", "principal", "lista, 3 itens" e deixa a pessoa pular direto para cada parte;
- os **buscadores** e o modo de leitura do navegador, que usam os títulos e as regiões para entender a página;
- os **testes**: a Testing Library acha elementos pelo papel (´getByRole('navigation')´), o mesmo que o leitor de tela usa. Os testes das telas desta trilha usam essa biblioteca, e HTML certo deixa qualquer teste mais simples.

### O esqueleto do documento

´´´html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <title>Tarefas</title>
  </head>
  <body>
    <!-- o que aparece na página -->
  </body>
</html>
´´´

- ´<!doctype html>´ põe o navegador no modo padrão. Sem ele, a página cai no modo de compatibilidade, que imita erros de navegadores antigos.
- ´lang="pt-BR"´ diz a língua da página: o leitor de tela escolhe a pronúncia, e o tradutor do navegador sabe de onde partir.
- ´<meta charset="utf-8">´ faz os acentos aparecerem certos.
- ´<title>´ é o nome que aparece na aba e nos favoritos.

Nos exercícios de tela você escreve só o conteúdo do ´<body>´: a plataforma já monta o resto do esqueleto.

### As regiões da página

| Elemento | Quando usar | Papel |
|---|---|---|
| ´header´ | o topo do site: nome, logo e, muitas vezes, o menu | ´banner´ |
| ´nav´ | um grupo de links de navegação | ´navigation´ |
| ´main´ | o conteúdo principal; um só por página | ´main´ |
| ´section´ | uma parte do conteúdo, com título próprio | ´region´, se ganhar um nome; o comum é ´aria-labelledby´ apontando para o ´id´ do seu ´h2´ |
| ´article´ | algo que faz sentido sozinho: um post, um comentário | ´article´ |
| ´footer´ | o rodapé: créditos e links secundários | ´contentinfo´ |

O papel é o que o leitor de tela anuncia e o que o ´getByRole´ procura. Um detalhe: ´header´ e ´footer´ só viram ´banner´ e ´contentinfo´ quando são o topo e o rodapé da página. Dentro de ´main´, ´article´, ´section´, ´aside´ ou ´nav´, são só o cabeçalho e o rodapé daquele pedaço. Por isso o ´header´ e o ´footer´ da página ficam fora do ´main´.

´div´ e ´span´ continuam úteis: são caixas sem significado, para agrupar coisas por causa do visual.

### Títulos em ordem

´h1´ a ´h6´ formam o sumário da página. Use um ´h1´ com o assunto da página, um ´h2´ para cada seção e ´h3´ dentro delas, sem pular nível. Muita gente que usa leitor de tela navega pulando de título em título, e um ´h4´ logo depois de um ´h2´ dá a impressão de que alguma parte sumiu. O tamanho da letra é trabalho do CSS: não escolha o nível pelo tamanho.

### Listas

Itens do mesmo tipo formam uma lista: ´ul´ quando a ordem não importa (as tarefas do dia), ´ol´ quando importa (os passos de uma receita), e um ´li´ para cada item. O leitor de tela anuncia "lista, 3 itens", e a pessoa sabe quanto tem pela frente antes de começar.

Um porém do Safari: quando o CSS tira os marcadores (´list-style: none´), o WebKit deixa de expor como lista um ´ul´ que está fora de um ´nav´, e o VoiceOver não anuncia mais "lista". Se o anúncio importa ali, ´<ul role="list">´ devolve o papel.

### Imagens e ´alt´

O ´alt´ é o texto que substitui a imagem para quem não a vê, e também quando ela não carrega. Ele diz o que a imagem **informa**, não descreve cada detalhe. Imagem só de enfeite leva ´alt=""´ (vazio), e o leitor de tela pula. Sem nenhum ´alt´, o leitor pode ler o nome do arquivo, algo como "logo-final-2 ponto svg".

´´´html
<header>
  <img src="logo.svg" alt="">
  <h1>Tarefas</h1>
  <nav>
    <ul>
      <li><a href="/hoje">Hoje</a></li>
      <li><a href="/proximas">Próximas</a></li>
    </ul>
  </nav>
</header>
´´´
`,
      exercises: [
        { id: 'css-01-l1-x1', type: 'exemplo', nivel: 1,
          refs: [R.estrutura('HTML para estruturar conteúdo'), R.wdSemantico()],
          prompt: c`A página do app de tarefas marcada só com HTML semântico. Compare as tags com a prévia: cada parte da tela tem um elemento que diz o que ela é. O ´estilo.css´ só deixa a prévia legível; CSS é assunto do próximo módulo.`,
          tela: [
            { nome: 'index.html', codigo: c`<header>
  <h1>Tarefas</h1>
  <nav>
    <ul>
      <li><a href="#hoje">Hoje</a></li>
      <li><a href="#proximas">Próximas</a></li>
      <li><a href="#concluidas">Concluídas</a></li>
    </ul>
  </nav>
</header>

<main>
  <section id="hoje">
    <h2>Hoje</h2>
    <ul>
      <li>Pagar a conta de luz</li>
      <li>Responder o e-mail da Ana</li>
      <li>Comprar pão</li>
    </ul>
  </section>

  <section id="proximas">
    <h2>Próximas</h2>
    <ul>
      <li>Marcar o dentista (sexta)</li>
      <li>Renovar o seguro do carro (dia 15)</li>
    </ul>
  </section>
</main>

<footer>
  <p>Tarefas · feito para estudar HTML</p>
</footer>` },
            { nome: 'estilo.css', codigo: c`body { font-family: system-ui, sans-serif; margin: 0; color: #1f2328; }
header { background: #7a3e8c; color: white; padding: 12px 20px; }
header h1 { margin: 0 0 8px; font-size: 1.4rem; }
nav ul { list-style: none; margin: 0; padding: 0; display: flex; gap: 16px; }
nav a { color: white; }
main { padding: 0 20px; }
h2 { font-size: 1.1rem; margin: 16px 0 4px; }
footer { padding: 12px 20px; color: #59636e; border-top: 1px solid #d0d7de; }` },
          ],
          explain: c`Nada aqui depende de classes ou de JavaScript: ´header´, ´nav´, ´main´, ´section´ e ´footer´ já dizem o papel de cada parte, e o CSS consegue selecionar pelas próprias tags (´nav a´, ´header h1´). Cada ´section´ tem o seu ´h2´, um nível abaixo do ´h1´ do app. As listas de tarefas são ´ul´ porque a ordem não muda o sentido, e o menu também é uma lista, de links: o leitor de tela anuncia quantos são.` },

        { id: 'css-01-l1-q1', type: 'quiz', nivel: 1,
          refs: [R.nav(), R.menu(), R.wdSemantico()],
          q: 'Qual destes trechos marca o menu do app de um jeito que o leitor de tela anuncia como "navegação"?',
          options: [
            '`<div class="menu">…os links…</div>`',
            '`<nav>…os links…</nav>`',
            '`<section class="nav">…os links…</section>`',
            '`<menu>…os links…</menu>`',
          ],
          answer: 1,
          explain: c`Só o ´nav´ tem o papel ´navigation´. A classe é um nome para o CSS e o JS: o navegador não lê ´class="menu"´ nem ´class="nav"´ como menu, e a ´section´ continua sendo uma seção. O ´<menu>´ existe, mas o navegador o trata igual a um ´ul´: é uma lista, não uma região de navegação.` },

        { id: 'css-01-l1-q2', type: 'quiz', nivel: 1,
          refs: [R.titulos(), R.wdTitulos()],
          q: 'A seção "Hoje" usa `h3` porque o `h2` ficou grande demais. O que está errado?',
          lang: 'html',
          code: c`<h1>Tarefas</h1>
<section>
  <h3>Hoje</h3>
  <ul>…</ul>
</section>`,
          options: [
            'Nada: o nível do título é escolha visual, e o `h3` tem o tamanho que a seção pede',
            'O `h3` só vale dentro de `article`; numa `section`, o título tem que ser `h2`',
            '"Hoje" fica logo abaixo de "Tarefas", então é `h2`; a letra menor vem do CSS',
            'Falta um `h2` antes, nem que fique vazio, para a sequência de níveis não pular',
          ],
          answer: 2,
          explain: c`Quem navega pelos títulos ouve "título nível 1, Tarefas" e logo depois "título nível 3, Hoje", e fica procurando o nível 2 que não existe. O nível vem da hierarquia, não do elemento em volta: ´section´ e ´article´ aceitam qualquer nível. Um ´h2´ vazio só cria um título mudo na lista de títulos. Diminuir a letra é uma linha de CSS (´h2 { font-size: 1.1rem }´); o HTML conta a estrutura.` },

        { id: 'css-01-l1-q3', type: 'quiz', nivel: 2,
          refs: [R.img('Utilizando textos alternativos relevantes'), R.wdImagens()],
          q: 'O logo ao lado do nome do app é só enfeite: o `h1` logo depois já diz "Tarefas". Qual `img` está certa?',
          options: [
            '`<img src="logo.svg">`',
            '`<img src="logo.svg" alt="logo">`',
            '`<img src="logo.svg" alt="Tarefas">`',
            '`<img src="logo.svg" alt="">`',
          ],
          answer: 3,
          explain: c`Com ´alt=""´ o leitor de tela pula a imagem. ´alt="Tarefas"´ faria ele ler "Tarefas, Tarefas"; ´alt="logo"´ não informa nada; e sem ´alt´ ele pode ler o nome do arquivo. Se o logo fosse a **única** indicação do nome, sem o ´h1´ ao lado, aí o ´alt´ seria "Tarefas".` },

        { id: 'css-01-l1-g1', type: 'lacuna', nivel: 2, lang: 'html',
          refs: [R.doctype(), R.lang(), R.meta('charset'), R.metadados()],
          prompt: 'Complete o esqueleto da página do app: modo padrão do navegador, língua português do Brasil, acentos certos e o logo (que é só enfeite) ignorado pelo leitor de tela.',
          contexto: c`O documento abre no modo padrão, avisa que está em ´pt-BR´, mostra acentos (como o de "Próximas") sem caracteres estranhos, e o leitor de tela vai direto do topo para o título "Tarefas".`,
          dicas: [
            'As quatro palavras estão na teoria: três no esqueleto do documento, logo no começo, e a última na parte de imagens.',
            'Cada lacuna é uma das funções da lista abaixo do esqueleto: a primeira diz o tipo do documento, a segunda diz a língua e a terceira diz o conjunto de caracteres.',
            'O esqueleto da teoria tem as três primeiras linhas desta lacuna, na mesma ordem: compare uma com a outra. A última é o atributo que a teoria manda deixar vazio na imagem de enfeite.',
          ],
          code: c`<!{{0}} html>
<html {{1}}="pt-BR">
  <head>
    <meta {{2}}="utf-8">
    <title>Tarefas</title>
  </head>
  <body>
    <header>
      <img src="logo.svg" {{3}}="">
      <h1>Tarefas</h1>
    </header>
  </body>
</html>`,
          answers: [['doctype', 'DOCTYPE', 'Doctype'], ['lang'], ['charset'], ['alt']],
          explain: c`´<!doctype html>´ não diferencia maiúsculas de minúsculas: ´<!DOCTYPE html>´ vale o mesmo. Nos exercícios de tela, a plataforma escreve essas linhas por você; num arquivo seu, elas são as primeiras que você digita.` },

        { id: 'css-01-l1-t1', type: 'tela', nivel: 3,
          refs: [R.header(), R.nav(), R.main(), R.ul(), R.footer(), R.banner(), R.listStyle('Safari does not recognize')],
          prompt: c`A primeira versão da página foi feita só com ´div´. Na prévia ela parece certa, mas para o leitor de tela (e para os testes) é um bloco de texto sem partes. Troque cada ´div´ pelo elemento que diz o que ela é:

- o topo, com o nome do app e os links, é o cabeçalho da página;
- "Tarefas" é o título principal;
- os três links são a navegação;
- "Hoje" e as tarefas são o conteúdo principal: "Hoje" é o título dessa parte, e as tarefas formam uma lista;
- a última linha é o rodapé.

Mantenha as classes: o ´estilo.css´ (somente leitura) usa elas, e a prévia deve continuar com a mesma cara.`,
          contexto: c`Os testes procuram as partes pelo papel, como um leitor de tela: um ´banner´ com o título de nível 1 "Tarefas" e uma ´navigation´ com os três links; um ´main´ com o título de nível 2 "Hoje" e uma lista com as 3 tarefas; e um ´contentinfo´ no fim. Também conferem que cada parte é o elemento nativo: um ´div´ com ´role´ imita o papel, mas não vale aqui. A aparência não muda.`,
          dicas: [
            'A tabela "As regiões da página", na teoria, diz qual elemento cumpre cada papel. Desça do topo ao fim e, para cada `div`, pergunte o que ela é.',
            'Títulos são `h1` a `h6`, e o número é o nível: o nome do app vem antes de "Hoje" na hierarquia. Uma lista tem um item para cada tarefa, e `div` dentro dela não conta como item.',
            'O topo vira o cabeçalho, com o menu dentro dele; "Hoje" e a lista ficam na região principal; a última linha é o rodapé. Cabeçalho e rodapé ficam fora da região principal, direto no corpo da página. Troque as duas pontas de cada tag: o fechamento também muda.',
          ],
          arquivos: [
            { nome: 'index.html',
              starter: c`<!-- Troque cada div pela tag que diz o que ela é. Mantenha as classes. -->
<div class="topo">
  <div class="titulo">Tarefas</div>
  <div class="menu">
    <a href="#hoje">Hoje</a>
    <a href="#proximas">Próximas</a>
    <a href="#concluidas">Concluídas</a>
  </div>
</div>

<div class="conteudo">
  <div class="subtitulo">Hoje</div>
  <div class="tarefas">
    <div class="tarefa">Pagar a conta de luz</div>
    <div class="tarefa">Responder o e-mail da Ana</div>
    <div class="tarefa">Comprar pão</div>
  </div>
</div>

<div class="rodape">Tarefas · feito para estudar HTML</div>`,
              solucao: c`<header class="topo">
  <h1 class="titulo">Tarefas</h1>
  <nav class="menu">
    <a href="#hoje">Hoje</a>
    <a href="#proximas">Próximas</a>
    <a href="#concluidas">Concluídas</a>
  </nav>
</header>

<main class="conteudo">
  <h2 class="subtitulo">Hoje</h2>
  <ul class="tarefas">
    <li class="tarefa">Pagar a conta de luz</li>
    <li class="tarefa">Responder o e-mail da Ana</li>
    <li class="tarefa">Comprar pão</li>
  </ul>
</main>

<footer class="rodape">Tarefas · feito para estudar HTML</footer>` },
            { nome: 'estilo.css', somenteLeitura: true,
              starter: c`body { font-family: system-ui, sans-serif; margin: 0; color: #1f2328; }
.topo { background: #7a3e8c; color: white; padding: 12px 20px; }
.titulo { margin: 0 0 8px; font-size: 1.4rem; font-weight: 700; }
.menu { display: flex; gap: 16px; }
.menu a { color: white; }
.conteudo { display: block; padding: 0 20px; }
.subtitulo { margin: 16px 0 4px; font-size: 1.1rem; font-weight: 700; }
.tarefas { margin: 0; padding: 0; list-style: none; }
.tarefa { padding: 8px 0; border-bottom: 1px solid #d0d7de; }
.rodape { padding: 12px 20px; color: #59636e; }`,
              solucao: c`body { font-family: system-ui, sans-serif; margin: 0; color: #1f2328; }
.topo { background: #7a3e8c; color: white; padding: 12px 20px; }
.titulo { margin: 0 0 8px; font-size: 1.4rem; font-weight: 700; }
.menu { display: flex; gap: 16px; }
.menu a { color: white; }
.conteudo { display: block; padding: 0 20px; }
.subtitulo { margin: 16px 0 4px; font-size: 1.1rem; font-weight: 700; }
.tarefas { margin: 0; padding: 0; list-style: none; }
.tarefa { padding: 8px 0; border-bottom: 1px solid #d0d7de; }
.rodape { padding: 12px 20px; color: #59636e; }` },
          ],
          tests: c`// Cada parte é procurada pelo papel (role), como um leitor de tela faria, e depois a tag é conferida:
// um div com role imita o papel, mas a lição pede o elemento nativo.
// A Testing Library chama de banner/contentinfo até um header/footer dentro do main ou de uma section, onde eles
// são só o cabeçalho e o rodapé daquele pedaço; por isso o topo e o rodapé são os que ficam fora desses pedaços.
const PEDACOS = 'main, section, article, aside, nav';
const daPagina = (tag) => $$(tag).find((el) => !el.parentElement.closest(PEDACOS));
const principal = () => screen.queryAllByRole('main')[0];

test('o topo é um <header>, fora do <main>', () => {
  const imitacao = $('[role="banner"]:not(header)');
  ok(!imitacao, 'o topo precisa ser a tag <header>: role="banner" num div imita o papel, mas a lição pede o elemento');
  ok($$('header').length > 0, 'o topo (nome do app e links) precisa ser um <header>');
  ok(daPagina('header'), 'o <header> do topo fica fora do <main> (e de section ou article): lá dentro ele é só o cabeçalho daquele pedaço, não o da página');
});

test('"Tarefas" é o título de nível 1, dentro do topo', () => {
  const h1 = screen.queryAllByRole('heading', { level: 1 })[0];
  ok(h1, 'falta um título de nível 1: troque a div "Tarefas" por um <h1>');
  eq(h1.tagName, 'H1', 'o título principal precisa ser a tag <h1>, não um div com role="heading"');
  eq(h1.textContent.trim(), 'Tarefas', 'o <h1> é o nome do app');
  ok(daPagina('header')?.contains(h1), 'o <h1> fica dentro do <header> do topo da página');
});

test('os três links estão num <nav> dentro do topo', () => {
  const nav = screen.queryAllByRole('navigation')[0];
  ok(nav, 'os links Hoje, Próximas e Concluídas precisam ficar dentro de um <nav>');
  eq(nav.tagName, 'NAV', 'os links ficam na tag <nav>, não num div com role="navigation"');
  eq(within(nav).queryAllByRole('link').length, 3, 'o <nav> precisa ter os três links');
  ok(daPagina('header')?.contains(nav), 'o <nav> fica dentro do <header> do topo, junto do nome do app');
});

test('o conteúdo fica num <main>, com o título "Hoje"', () => {
  const main = principal();
  ok(main, 'o conteúdo principal ("Hoje" e as tarefas) precisa ficar dentro de um <main>');
  eq(main.tagName, 'MAIN', 'o conteúdo principal fica na tag <main>, não num div com role="main"');
  const h2 = within(main).queryAllByRole('heading', { level: 2 })[0];
  ok(h2 && h2.textContent.trim() === 'Hoje', '"Hoje" fica um nível abaixo de "Tarefas": precisa ser um <h2> dentro do <main>');
  eq(h2.tagName, 'H2', '"Hoje" precisa ser a tag <h2>, não um div com role="heading"');
});

test('as tarefas formam uma lista dentro do <main>', () => {
  const lista = screen.queryAllByRole('list').find((l) => l.textContent.includes('Pagar a conta de luz'));
  ok(lista, 'as tarefas precisam ficar num <ul>');
  ok(lista.tagName === 'UL' || lista.tagName === 'OL', 'as tarefas ficam na tag <ul>, não num div com role="list"');
  const itens = within(lista).queryAllByRole('listitem');
  eq(itens.map((li) => li.textContent.trim()), ['Pagar a conta de luz', 'Responder o e-mail da Ana', 'Comprar pão'], 'cada tarefa precisa ser um <li> do <ul>');
  ok(itens.every((li) => li.tagName === 'LI'), 'cada tarefa fica na tag <li>, não num div com role="listitem"');
  ok(principal()?.contains(lista), 'a lista de tarefas fica dentro do <main>');
});

test('a última linha é um <footer>, fora do <main>', () => {
  const imitacao = $('[role="contentinfo"]:not(footer)');
  ok(!imitacao, 'o rodapé precisa ser a tag <footer>: role="contentinfo" num div imita o papel, mas a lição pede o elemento');
  ok($$('footer').length > 0, 'a linha do fim precisa ser um <footer>');
  ok(daPagina('footer'), 'o <footer> da página fica fora do <main> (e de section ou article): lá dentro ele é só o rodapé daquele pedaço');
});`,
          explain: c`O visual não mudou porque o CSS seleciona pelas classes, mas agora a página tem partes: o leitor de tela lista as regiões (o topo, a navegação, o conteúdo principal e o rodapé) e deixa a pessoa pular direto para cada uma, lê "Tarefas" como título de nível 1 e anuncia a lista de tarefas com o número de itens. No Safari, o ´list-style: none´ do ´.tarefas´ faz o VoiceOver deixar de anunciar essa lista; se isso importar, ´role="list"´ no ´ul´ resolve. Se a página tivesse também "Próximas", cada parte viraria uma ´section´ com o seu ´h2´ dentro do ´main´, e cada ´section´ poderia ter o seu próprio ´header´.` },
      ],
    },

    // ─────────────────────────────── Lição 2 ───────────────────────────────
    {
      id: 'css-01-l2', title: 'Formulários que funcionam', minutes: 40,
      refs: [R.primeiroForm(), R.estruturaForm(), R.wdForms()],
      theory: c`
Formulário é onde a página conversa com quem usa, e o HTML sozinho já faz muito: liga cada rótulo ao seu campo, abre o teclado certo no celular, valida e monta os dados do envio. No React você vai tratar o ´onSubmit´, mas o formulário por baixo é este mesmo.

### ´form´, ´label´ e ´name´

´´´html
<form>
  <label for="titulo">Título</label>
  <input id="titulo" name="titulo">

  <button type="submit">Salvar</button>
</form>
´´´

- O ´for´ do ´label´ aponta para o ´id´ do campo. Com isso, clicar no rótulo põe o foco no campo (um alvo maior, bom no celular), o leitor de tela anuncia "Título, campo de edição" e o teste acha o campo com ´getByLabelText('Título')´. Outra forma de ligar é pôr o campo dentro do rótulo: ´<label>Título <input name="titulo"></label>´.
- O ´name´ é a chave do dado no envio. Campo sem ´name´ não vai junto. O ´id´ serve ao ´label´ (e ao CSS e ao JS); o ´name´ serve ao envio. Os dois podem ter o mesmo valor.
- ´placeholder´ não substitui o rótulo: ele some quando a pessoa começa a digitar.

Ao enviar, o navegador junta os pares ´name=valor´ e vai para o endereço do ´action´ (sem ´action´, a própria página), com os pares depois do ´?´: ´?titulo=Comprar+p%C3%A3o´. Nos exercícios o envio não sai da tela: o console mostra ´Formulário enviado: {"titulo":"Comprar pão"}´.

### Tipos de campo

| Campo | Para quê | O que vai no envio |
|---|---|---|
| ´<input type="text">´ | texto curto (é o tipo padrão) | o texto |
| ´<input type="email">´ | e-mail: o celular mostra o teclado com @ e o navegador confere o formato | o texto |
| ´<input type="date">´ | data, com calendário | sempre ´AAAA-MM-DD´, como ´2026-12-10´ |
| ´<input type="checkbox">´ | sim ou não | ´on´ (ou o ´value´), e só se estiver marcado |
| ´<select>´ com ´<option>´ | uma escolha numa lista | o ´value´ da opção escolhida |

´´´html
<label for="lista">Lista</label>
<select id="lista" name="lista">
  <option value="casa">Casa</option>
  <option value="trabalho" selected>Trabalho</option>
  <option value="estudos">Estudos</option>
</select>
´´´

O texto da opção ("Trabalho") é para a pessoa; o ´value´ (´trabalho´) é o que vai no envio. O ´selected´ marca a escolha inicial.

### ´fieldset´ e ´legend´

Campos que respondem à mesma pergunta ficam num ´fieldset´, e a ´legend´ é a pergunta. Rádios (´type="radio"´) com o mesmo ´name´ formam um grupo em que só um fica marcado:

´´´html
<fieldset>
  <legend>Repetir</legend>
  <label><input type="radio" name="repetir" value="nunca" checked> Nunca</label>
  <label><input type="radio" name="repetir" value="semanal"> Toda semana</label>
  <label><input type="radio" name="repetir" value="mensal"> Todo mês</label>
</fieldset>
´´´

Ao entrar no grupo, o leitor de tela anuncia "Repetir, grupo". Sem a ´legend´, ele diria só "Toda semana, botão de opção", e a pessoa ficaria sem saber o que se repete.

### ´button´ ou ´a´?

- ´a href´ **leva a outro endereço**: abre noutra aba, entra no histórico, dá para copiar o link. "Ver concluídas" é um link.
- ´button´ **faz uma ação** na página: salvar, excluir, abrir um painel. "Excluir tarefa" é um botão.

Os dois já vêm prontos para o teclado: recebem foco com Tab, e Enter (ou Espaço, no botão) aciona. Um ´div´ com ´onclick´ não recebe foco e não responde ao teclado.

Dentro de um ´form´, um ´button´ sem ´type´ é ´type="submit"´: ele envia. Um botão que só faz uma ação, como "Sugerir título", precisa de ´type="button"´.
`,
      exercises: [
        { id: 'css-01-l2-x1', type: 'exemplo', nivel: 1,
          refs: [R.primeiroForm(), R.envioForm()],
          prompt: c`O formulário de nova tarefa, só com HTML. Preencha na prévia e clique em **Salvar** (ou aperte Enter num campo de texto): o console embaixo mostra o que seria enviado. Envie com a caixa "Marcar como importante" marcada e depois desmarcada, e clique no texto de um rótulo para ver o foco ir para o campo.`,
          tela: [
            { nome: 'index.html', codigo: c`<h1>Nova tarefa</h1>
<form>
  <label for="titulo">Título</label>
  <input id="titulo" name="titulo">

  <label for="prazo">Prazo</label>
  <input id="prazo" name="prazo" type="date">

  <label for="lista">Lista</label>
  <select id="lista" name="lista">
    <option value="casa">Casa</option>
    <option value="trabalho" selected>Trabalho</option>
    <option value="estudos">Estudos</option>
  </select>

  <label for="aviso">Avisar por e-mail</label>
  <input id="aviso" name="aviso" type="email">

  <label>
    <input type="checkbox" name="importante">
    Marcar como importante
  </label>

  <button type="submit">Salvar</button>
</form>` },
            { nome: 'estilo.css', codigo: CSS_FORM },
          ],
          explain: c`Cada chave do envio é um ´name´. O prazo chega como ´2026-12-10´, seja qual for o formato que a prévia mostra; a lista chega como ´trabalho´, o ´value´, e não "Trabalho"; e ´importante´ só aparece quando a caixa está marcada, com o valor ´on´. O aviso aceita ficar vazio, mas recusa um texto sem @: é a validação nativa, assunto da lição 3.` },

        { id: 'css-01-l2-q1', type: 'quiz', nivel: 1,
          refs: [R.button(), R.a()],
          q: 'Na lista de tarefas há duas ações: **Ver concluídas** leva para a página `/concluidas`; **Excluir** apaga a tarefa sem sair da página. Qual marcação está certa?',
          options: [
            '`<a href="/concluidas">Ver concluídas</a>` e `<button type="button">Excluir</button>`',
            '`<button>Ver concluídas</button>` e `<a href="#">Excluir</a>`',
            '`<a href="/concluidas">Ver concluídas</a>` e `<div onclick="excluir()">Excluir</div>`',
            'Os dois como `<a>`: link e botão funcionam igual',
          ],
          answer: 0,
          explain: c`Link navega: tem endereço, abre noutra aba e entra no histórico. Botão age na página. O ´div´ com ´onclick´ não recebe foco pelo Tab nem responde ao Enter, e ´<a href="#">´ para uma ação leva a página para o topo e é anunciado como "link", prometendo uma navegação que não acontece.` },

        { id: 'css-01-l2-q2', type: 'quiz', nivel: 2,
          refs: [R.button('type')],
          q: 'O botão **Sugerir título** só preenche o campo com uma ideia, via JS. Mas, ao clicar nele, o formulário é enviado. Por quê?',
          lang: 'html',
          code: c`<form>
  <label for="titulo">Título</label>
  <input id="titulo" name="titulo">
  <button>Sugerir título</button>
  <button>Salvar</button>
</form>`,
          options: [
            'Todo `button` num `form` envia; uma ação que não envia precisa ser `<a>` ou `div`',
            'O primeiro `button` do `form` é sempre o de envio; trocar a ordem dos dois resolve',
            'Dentro de um `form`, `button` sem `type` é `type="submit"`, então os dois enviam',
            'Todo clique dentro de um `form` envia, a menos que o JS chame `preventDefault()`',
          ],
          answer: 2,
          explain: c`O tipo padrão do ´button´ é ´submit´. O "Sugerir título" precisa de ´type="button"´ (não de um ´a´ ou de um ´div´, que perdem o teclado ou prometem navegação), e o "Salvar" fica mais claro com ´type="submit"´ escrito. A ordem só decide qual botão o Enter num campo aciona: clicar em qualquer botão de envio envia. E clicar num campo ou num texto não envia nada. Em React é o mesmo HTML: ´<button type="button" onClick={…}>´.` },

        { id: 'css-01-l2-g1', type: 'lacuna', nivel: 2, lang: 'html',
          refs: [R.label(), R.input('name'), R.date()],
          prompt: c`Ligue cada rótulo ao seu campo e escolha os tipos. O envio deve trazer ´titulo´, ´prazo´ (uma data, com calendário) e ´aviso´ (um endereço de e-mail).`,
          contexto: c`Clicar em "Título" põe o foco no campo de título, e o envio sai como ´titulo=…&prazo=2026-12-10&aviso=ana@exemplo.com´.`,
          dicas: [
            'No `label`, o atributo que aponta para o campo tem três letras; no campo, o atributo apontado tem duas.',
            'A chave do dado no envio vem de um atributo do campo que não é o `id`.',
            'Os dois tipos que faltam estão na tabela da teoria: um para datas, outro para e-mails.',
          ],
          code: c`<form>
  <label {{0}}="titulo">Título</label>
  <input {{1}}="titulo" name="titulo">

  <label for="prazo">Prazo</label>
  <input id="prazo" {{2}}="prazo" type="{{3}}">

  <label for="aviso">Avisar por e-mail</label>
  <input id="aviso" name="aviso" type="{{4}}">
</form>`,
          answers: [['for'], ['id'], ['name'], ['date'], ['email']],
          explain: c`´for´ e ´id´ ligam rótulo e campo; ´name´ dá a chave do envio. Com ´type="date"´ o navegador mostra um calendário e envia sempre no formato ´AAAA-MM-DD´; com ´type="email"´, o celular abre o teclado com @.` },

        { id: 'css-01-l2-g2', type: 'lacuna', nivel: 2, lang: 'html',
          refs: [R.select(), R.option('selected'), R.button('type')],
          prompt: c`A prioridade começa em Média e vai no envio como ´prioridade´. **Sugerir título** só preenche o campo de título (o JS cuida disso) e não pode enviar; **Salvar** envia o formulário.`,
          contexto: c`Sem mexer em nada e clicando em Salvar, o envio traz ´prioridade=media´. Clicar em Sugerir título não envia nada.`,
          dicas: [
            'O `name` é a chave que aparece no envio: `prioridade=media`.',
            'O atributo que deixa uma `option` escolhida desde o começo aparece na teoria, na opção "Trabalho" do exemplo.',
            'Um botão envia o formulário, o outro só dispara uma ação: são os dois valores de `type` que a teoria mostra no fim.',
          ],
          code: c`<label for="prioridade">Prioridade</label>
<select id="prioridade" name="{{0}}">
  <option value="baixa">Baixa</option>
  <option value="media" {{1}}>Média</option>
  <option value="alta">Alta</option>
</select>

<button type="{{2}}">Sugerir título</button>
<button type="{{3}}">Salvar</button>`,
          answers: [['prioridade'], ['selected'], ['button'], ['submit']],
          explain: c`´selected´ define a opção inicial, e o envio leva o ´value´ (´media´), não o texto. Sem ´type´, o "Sugerir título" seria ´submit´ e enviaria o formulário a cada clique, mesmo com o clique tratado no JS.` },

        { id: 'css-01-l2-t1', type: 'tela', nivel: 2,
          refs: [R.label(), R.select(), R.button(), R.wdFormsA11y()],
          prompt: c`O formulário de nova tarefa chegou com a cara quase certa e o HTML errado: os nomes dos campos são parágrafos soltos, nenhum campo tem ´name´, e "Salvar" é um link que não envia nada. Conserte para que ele funcione:

- **Título**: campo de texto com o rótulo "Título", enviado como ´titulo´;
- **Prazo**: campo de data com o rótulo "Prazo", enviado como ´prazo´;
- **Prioridade**: um ´select´ com o rótulo "Prioridade" e as opções Baixa, Média e Alta (valores ´baixa´, ´media´ e ´alta´), enviado como ´prioridade´;
- **Salvar**: um botão que envia o formulário.

Teste na prévia: clique nos rótulos, preencha e salve. O console mostra o envio.`,
          contexto: c`Os testes acham cada campo pelo texto do rótulo (´getByLabelText('Título')´, como um leitor de tela), conferem que esse rótulo é um ´label´ de verdade (um ´aria-label´ dá nome, mas não fica clicável), conferem o tipo de cada campo, preenchem o formulário e enviam. O envio esperado é ´{"titulo":"Comprar pão","prazo":"2026-12-10","prioridade":"alta"}´.`,
          dicas: [
            'Um `<p>` com "Título" fica perto do campo só no visual: nada liga os dois. A primeira parte da teoria mostra o elemento que faz essa ligação, e duas formas de usar.',
            'A ligação do rótulo usa o `id` do campo; o `name` é outra coisa, a chave do envio, e cada campo precisa do seu. O Prazo também muda de tipo: veja a tabela da teoria.',
            'Na Prioridade, o `input` vira um `select` com três `option`, cada uma com o `value` pedido, e o rótulo se liga ao `select` como a um `input`. O link "Salvar" vira um `button`, com o `type` que envia.',
          ],
          arquivos: [
            { nome: 'index.html',
              starter: c`<h1>Nova tarefa</h1>
<form>
  <p>Título</p>
  <input>

  <p>Prazo</p>
  <input>

  <p>Prioridade</p>
  <input placeholder="baixa, media ou alta">

  <a href="#">Salvar</a>
</form>`,
              solucao: c`<h1>Nova tarefa</h1>
<form>
  <label for="titulo">Título</label>
  <input id="titulo" name="titulo">

  <label for="prazo">Prazo</label>
  <input id="prazo" name="prazo" type="date">

  <label for="prioridade">Prioridade</label>
  <select id="prioridade" name="prioridade">
    <option value="baixa">Baixa</option>
    <option value="media">Média</option>
    <option value="alta">Alta</option>
  </select>

  <button type="submit">Salvar</button>
</form>` },
            { nome: 'estilo.css', somenteLeitura: true, starter: CSS_FORM, solucao: CSS_FORM },
          ],
          tests: c`const user = userEvent.setup();
// Acha o campo pelo texto do rótulo, como um leitor de tela; aceita "Título:" com dois-pontos no fim.
const campo = (rotulo) => screen.queryByLabelText(new RegExp('^' + rotulo + ':?$'));

test('cada campo tem um <label> ligado a ele', () => {
  for (const rotulo of ['Título', 'Prazo', 'Prioridade']) {
    const el = campo(rotulo);
    ok(el, ´não achei o campo pelo rótulo "§{rotulo}": use um <label> com esse texto e o for igual ao id do campo (ou ponha o campo dentro do <label>)´);
    // aria-label e aria-labelledby dão nome ao campo, mas não deixam o rótulo clicável: só o <label> faz isso
    ok(el.labels?.length > 0, ´o campo §{rotulo} tem nome por ARIA (aria-label ou aria-labelledby), mas precisa de um <label> de verdade: é ele que deixa o rótulo clicável´);
  }
});

test('Prazo é um campo de data', () => {
  const prazo = campo('Prazo');
  ok(prazo, 'falta o rótulo do Prazo');
  eq(prazo.type, 'date', 'o Prazo precisa de type="date"');
});

test('Prioridade é um <select> com Baixa, Média e Alta', () => {
  const prioridade = campo('Prioridade');
  ok(prioridade && prioridade.tagName === 'SELECT', 'a Prioridade precisa ser um <select> ligado ao rótulo "Prioridade"');
  eq([...prioridade.options].map((o) => o.textContent.trim()), ['Baixa', 'Média', 'Alta'], 'os textos das opções, na ordem');
  eq([...prioridade.options].map((o) => o.value), ['baixa', 'media', 'alta'], 'o value de cada opção');
});

test('Salvar é um botão que envia', () => {
  const salvar = screen.queryByRole('button', { name: 'Salvar' });
  ok(salvar, '"Salvar" precisa ser um <button>: link leva a outro endereço, não envia formulário');
  eq(salvar.type, 'submit', 'o botão Salvar precisa enviar o formulário (type="submit")');
});

test('o envio traz titulo, prazo e prioridade', async () => {
  const [titulo, prazo, prioridade] = ['Título', 'Prazo', 'Prioridade'].map(campo);
  ok(titulo && prazo && prioridade, 'os três campos precisam de rótulo para este teste preencher');
  await user.type(titulo, 'Comprar pão');
  await user.type(prazo, '2026-12-10');
  const temAlta = prioridade.tagName === 'SELECT' && [...prioridade.options].some((o) => o.value === 'alta');
  if (temAlta) await user.selectOptions(prioridade, 'alta');
  $('form').requestSubmit();
  const enviado = envios().at(-1) ?? {};
  eq(enviado.titulo, 'Comprar pão', 'o Título vai no envio com name="titulo"');
  eq(enviado.prazo, '2026-12-10', 'o Prazo vai no envio com name="prazo"');
  eq(enviado.prioridade, 'alta', 'a Prioridade vai no envio com name="prioridade"');
});`,
          explain: c`Agora o rótulo é clicável, o leitor de tela diz o nome de cada campo, o celular abre um calendário no Prazo e o Enter num campo de texto envia, porque há um botão de envio. O ´placeholder´ do campo antigo também saiu: com um ´select´, as opções já dizem o que vale.` },

        { id: 'css-01-l2-t2', type: 'tela', nivel: 3,
          refs: [R.fieldset(), R.legend(), R.radio(), R.estruturaForm('Os elementos <fieldset> e <legend>')],
          prompt: c`Com só três prioridades, o ´select´ esconde as opções atrás de um clique. Rádios deixam as três à vista e trocam com um clique só. Troque o ´select´ da Prioridade por um grupo de rádios:

- um ´fieldset´ com a ´legend´ "Prioridade";
- três rádios com os rótulos Baixa, Média e Alta, e os valores ´baixa´, ´media´ e ´alta´;
- Média começa marcada;
- marcar um rádio desmarca os outros, e o envio continua trazendo ´prioridade´.`,
          contexto: c`Os testes procuram um grupo chamado "Prioridade" (o que o leitor de tela anuncia ao entrar no ´fieldset´) e os três rádios pelo rótulo, conferem que Média começa marcada, clicam em Alta e enviam: o envio deve trazer ´prioridade: "alta"´. O ´select´ antigo sai.`,
          dicas: [
            'O `fieldset` ocupa o lugar do `label` e do `select` da Prioridade; a `legend`, primeira coisa dentro dele, faz o papel de rótulo do grupo.',
            'Cada opção é um `<input type="radio">` com o seu próprio rótulo. O jeito mais curto de ligar os dois é pôr o rádio dentro do `label`, junto do texto, como no exemplo "Repetir" da teoria.',
            'É o `name` igual nos três que faz deles um grupo (só um marcado) e dá a chave do envio; o `value` de cada um é o que vai no envio. Para começar marcado, o rádio leva o atributo `checked`.',
          ],
          arquivos: [
            { nome: 'index.html',
              starter: c`<h1>Nova tarefa</h1>
<form>
  <label for="titulo">Título</label>
  <input id="titulo" name="titulo">

  <label for="prioridade">Prioridade</label>
  <select id="prioridade" name="prioridade">
    <option value="baixa">Baixa</option>
    <option value="media" selected>Média</option>
    <option value="alta">Alta</option>
  </select>

  <button type="submit">Salvar</button>
</form>`,
              solucao: c`<h1>Nova tarefa</h1>
<form>
  <label for="titulo">Título</label>
  <input id="titulo" name="titulo">

  <fieldset>
    <legend>Prioridade</legend>
    <label><input type="radio" name="prioridade" value="baixa"> Baixa</label>
    <label><input type="radio" name="prioridade" value="media" checked> Média</label>
    <label><input type="radio" name="prioridade" value="alta"> Alta</label>
  </fieldset>

  <button type="submit">Salvar</button>
</form>` },
            { nome: 'estilo.css', somenteLeitura: true, starter: CSS_FORM, solucao: CSS_FORM },
          ],
          tests: c`const user = userEvent.setup();
const grupo = () => screen.queryAllByRole('group', { name: /^Prioridade:?$/ })[0];
const radio = (nome) => screen.queryByRole('radio', { name: nome });

test('as opções ficam num <fieldset> com a <legend> "Prioridade"', () => {
  const g = grupo();
  ok(g, 'agrupe as opções num <fieldset> com <legend>Prioridade</legend>');
  // role="group" com aria-label num div também vira grupo, mas sem o fieldset e a legend que a lição pede
  eq(g.tagName, 'FIELDSET', 'o grupo precisa ser a tag <fieldset>: role="group" num div imita o papel, mas a lição pede o elemento');
  const legenda = g.querySelector(':scope > legend');
  ok(legenda && /^Prioridade:?$/.test(legenda.textContent.trim()), 'o nome do grupo vem de uma <legend>Prioridade</legend>, a primeira coisa dentro do <fieldset>');
});

test('o <select> antigo saiu', () => {
  eq($$('select').length, 0, 'tire o <select>: a Prioridade agora são os rádios');
});

test('três rádios com rótulo, dentro do grupo', () => {
  const g = grupo();
  ok(g, 'falta o <fieldset> com a legenda "Prioridade"');
  for (const nome of ['Baixa', 'Média', 'Alta']) {
    const r = radio(nome);
    ok(r, ´falta o rádio "§{nome}": um <input type="radio"> com o rótulo "§{nome}"´);
    ok(g.contains(r), ´o rádio "§{nome}" fica dentro do <fieldset>´);
  }
});

test('Média começa marcada', () => {
  ok(radio('Média')?.checked, 'a Média começa marcada: falta o atributo checked nela');
});

test('marcar Alta desmarca Média', async () => {
  const alta = radio('Alta');
  const media = radio('Média');
  ok(alta && media, 'faltam os rádios Alta e Média');
  await user.click(alta);
  ok(alta.checked, 'clicar em Alta precisa marcar Alta');
  ok(!media.checked, 'Alta e Média ficaram marcadas juntas: os três rádios precisam do mesmo name');
});

test('o envio traz a prioridade escolhida', async () => {
  const alta = radio('Alta');
  ok(alta, 'falta o rádio Alta');
  await user.click(alta);
  $('form').requestSubmit();
  eq((envios().at(-1) ?? {}).prioridade, 'alta', 'o envio precisa trazer prioridade: "alta" (name="prioridade" e value="alta" no rádio)');
});`,
          explain: c`O ´fieldset´ dá nome ao grupo, e o ´name´ compartilhado faz o resto: só um marcado e uma chave só no envio. Com o teclado, o Tab entra no grupo pelo rádio marcado e as setas trocam a opção. Para escolher entre muitas opções, como 20 projetos, o ´select´ volta a ser a melhor escolha.` },
      ],
    },

    // ─────────────────────────────── Lição 3 ───────────────────────────────
    {
      id: 'css-01-l3', title: 'Validação nativa e teclado', minutes: 40,
      refs: [R.validacao(), R.restricoes(), R.wdValidacao(), R.wdFoco()],
      theory: c`
O navegador valida o formulário antes de enviar, sem uma linha de JS. Se algum campo está inválido, o envio não acontece: o navegador põe o foco no primeiro campo com problema e mostra uma mensagem, na língua dele.

### Os atributos de validação

| Atributo | O que exige |
|---|---|
| ´required´ | não pode ficar vazio |
| ´minlength´ e ´maxlength´ | tamanho mínimo e máximo do texto, em caracteres (espaço conta) |
| ´type="email"´ | formato de e-mail, quando preenchido |
| ´pattern´ | o valor casa com uma expressão regular |

´´´html
<label for="titulo">Título</label>
<input id="titulo" name="titulo" required minlength="3" maxlength="80">

<label for="cep">CEP</label>
<input id="cep" name="cep" pattern="[0-9]{5}-[0-9]{3}" title="Cinco números, hífen e três números">
<p>Formato: 01310-100</p>
´´´

Detalhes que pegam:

- Campo vazio só é recusado com ´required´. ´type="email"´, ´minlength´ e ´pattern´ deixam passar o vazio: assim dá para ter um campo opcional que, se preenchido, precisa estar certo.
- ´maxlength´ não deixa digitar além do limite. ´minlength´ só reclama do que a pessoa digitou: um valor posto pelo JS não é conferido.
- ´pattern´ vale para o valor **inteiro**, sem você escrever ´^´ e ´$´: ´[0-9]{5}-[0-9]{3}´ recusa ´01310-1000´. Explique o formato num texto visível perto do campo; o ´title´ complementa, porque o navegador o mostra junto da mensagem de erro.
- O navegador lê o ´pattern´ com as regras mais rígidas de expressão regular (a flag ´v´ do JS). Escapes que o JS antigo tolerava, como ´\-´ fora dos colchetes, viram erro, e um ´pattern´ com erro é ignorado: o campo aceita qualquer coisa, e o aviso aparece só no console.

### Validação no CSS e no JS

´´´css
/* vale desde o começo: um campo obrigatório vazio já nasce vermelho */
input:invalid { border-color: crimson; }

/* só depois que a pessoa mexeu no campo ou tentou enviar */
input:user-invalid { border-color: crimson; }
´´´

Prefira ´:user-invalid´: ninguém gosta de ver erro antes de começar a digitar.

No JS, cada campo tem ´validity´, com um sinal para cada regra (´valueMissing´, ´tooShort´, ´typeMismatch´, ´patternMismatch´), e ´form.checkValidity()´ diz se o formulário todo está válido. ´form.requestSubmit()´ envia como o botão faria, passando pela validação. Os testes das telas usam essas APIs.

### Teclado e foco

Muita gente usa a página só com o teclado: Tab vai para o próximo link, campo ou botão; Shift+Tab volta; Enter segue um link ou envia o formulário; Espaço marca uma caixa ou aciona um botão; as setas trocam o rádio marcado dentro de um grupo.

- A ordem do Tab é a ordem do HTML. Escreva o HTML na ordem em que a página deve ser lida; mudar a posição só pelo CSS deixa o foco pulando pela tela.
- ´tabindex="0"´ põe na ordem do Tab um elemento que normalmente não recebe foco; ´tabindex="-1"´ tira da ordem, mas deixa o JS focar. Com ´button´, ´a´ e campos você quase nunca precisa deles.
- Não use ´tabindex´ positivo (´1´, ´2´…): esses elementos passam na frente de todo o resto da página, e qualquer elemento novo fica fora da sequência que você planejou.
- Não tire o contorno do foco (´outline: none´) sem pôr outro no lugar: é por ele que quem usa teclado sabe onde está. ´:focus-visible´ estiliza o foco só quando o navegador acha que ele precisa aparecer: sempre que o foco vem do teclado, e também no clique em campos de texto, onde a pessoa vai digitar; num clique de mouse em botão ou link, não.

### Texto alternativo em botões

Botão só com ícone precisa de um nome, e o ´alt´ da imagem vira o nome do botão:

´´´html
<button type="button">
  <img src="lixeira.svg" alt="Excluir tarefa">
</button>
´´´
`,
      exercises: [
        { id: 'css-01-l3-q1', type: 'quiz', nivel: 1,
          refs: [R.required(), R.validacao('O atributo obrigatório')],
          q: 'O campo Título tem `required`. O que acontece quando a pessoa clica em Salvar com ele vazio?',
          options: [
            'O formulário é enviado, e cabe ao servidor recusar o título vazio',
            'O navegador envia o título como `undefined`',
            'Nada acontece sem um JS que trate o evento `submit`',
            'Nada é enviado: o navegador põe o foco no Título e mostra uma mensagem',
          ],
          answer: 3,
          explain: c`A validação nativa roda antes do envio e para tudo no primeiro campo inválido, sem JS. Ainda assim, o servidor precisa validar de novo: o HTML pode ser alterado no DevTools, e um envio pode chegar sem passar pela página.` },

        { id: 'css-01-l3-q2', type: 'quiz', nivel: 2,
          refs: [R.minlength(), R.validacao('Restringindo o comprimento de suas entradas')],
          q: 'O título pode ficar vazio, mas, se preenchido, precisa ter pelo menos 3 caracteres. Qual campo faz isso?',
          options: [
            '`<input name="titulo" required>`',
            '`<input name="titulo" minlength="3">`',
            '`<input name="titulo" required minlength="3">`',
            '`<input name="titulo" maxlength="3">`',
          ],
          answer: 1,
          explain: c`´minlength´ deixa passar o vazio e recusa 1 ou 2 caracteres (espaço conta). Com ´required´ junto, o vazio também seria recusado; ´maxlength="3"´ faria o contrário, no máximo 3 caracteres.` },

        { id: 'css-01-l3-q3', type: 'quiz', nivel: 2,
          refs: [R.tabindex('Evite usar valores'), R.wdFoco()],
          q: 'Para o campo Título receber o foco primeiro, alguém pôs `tabindex="1"` nele. O que acontece?',
          options: [
            'O Título recebe o foco antes de tudo, até do menu; depois o Tab volta ao topo da página',
            'O Título vira o primeiro da fila, mas só dentro do `form`; fora dele, vale a ordem do HTML',
            'O Título sai da ordem do Tab e passa a receber foco só pelo clique ou pelo JS',
            'Nada muda: o navegador ignora `tabindex` em campos, que já recebem foco sozinhos',
          ],
          answer: 0,
          explain: c`Valores positivos formam uma fila à parte, que vale para a página inteira e vem antes da ordem do HTML. Basta um para o foco começar no Título, no meio da página, depois voltar para o menu, no topo, e descer de novo. A ordem certa vem de escrever o HTML na ordem de leitura. Quem tira um elemento da ordem do Tab é o ´tabindex="-1"´, e em campos o ´tabindex´ vale como em qualquer elemento.` },

        { id: 'css-01-l3-g1', type: 'lacuna', nivel: 2, lang: 'html',
          refs: [R.required(), R.minlength(), R.email()],
          prompt: 'O título é obrigatório e tem de 3 a 80 caracteres. O aviso por e-mail é opcional, mas, se preenchido, precisa ser um e-mail.',
          contexto: c`Título vazio ou com 2 caracteres: envio recusado. O 81º caractere nem entra no campo. Aviso vazio: aceito; ´ana´: recusado; ´ana@exemplo.com´: aceito.`,
          dicas: [
            'Um atributo sem valor resolve o "obrigatório".',
            'Tamanho mínimo e máximo são um par de atributos que terminam igual, em `length`.',
            'O formato de e-mail vem do tipo do campo, não de um atributo de validação.',
          ],
          code: c`<label for="titulo">Título</label>
<input id="titulo" name="titulo" {{0}} {{1}}="3" {{2}}="80">

<label for="aviso">Avisar por e-mail</label>
<input id="aviso" name="aviso" type="{{3}}">`,
          answers: [['required'], ['minlength'], ['maxlength'], ['email']],
          explain: c`O ´required´ cuida do vazio; ´minlength´ e ´maxlength´, do tamanho. O aviso não tem ´required´, então o vazio passa, e o ´type="email"´ só confere o formato quando há algo escrito.` },

        { id: 'css-01-l3-g2', type: 'lacuna', nivel: 2, lang: 'css',
          refs: [R.userInvalid(), R.invalid(), R.focusVisible()],
          prompt: c`No CSS do app, a borda vermelha aparece só depois que a pessoa mexeu no campo (nunca na página recém-aberta), e o campo em foco ganha um contorno azul nas situações em que o navegador decide que o foco precisa aparecer.`,
          contexto: c`Abrir a página não pinta nada de vermelho. Digitar ´ana´ no e-mail e sair do campo pinta a borda. Chegar ao campo com Tab mostra o contorno azul.`,
          dicas: [
            'As duas lacunas são pseudo-classes: o nome que vem depois dos dois-pontos.',
            'A primeira é a prima de `:invalid` que espera a pessoa interagir; o nome começa com `user-`.',
            'A segunda é a versão de `:focus` que vale quando o foco precisa aparecer, como no Tab; o nome termina em `-visible`.',
          ],
          code: c`input:{{0}} {
  border-color: crimson;
}

input:{{1}} {
  outline: 3px solid royalblue;
  outline-offset: 2px;
}`,
          answers: [['user-invalid'], ['focus-visible']],
          explain: c`´:invalid´ pintaria o campo obrigatório de vermelho assim que a página abre. ´:user-invalid´ espera a pessoa interagir ou tentar enviar. ´:focus-visible´ mostra o contorno quando o foco vem do teclado; num clique de mouse em botão, por exemplo, o navegador não mostra. Em campo de texto ele vale também no clique, porque ali a pessoa vai digitar e precisa ver onde está.` },

        { id: 'css-01-l3-t1', type: 'tela', nivel: 2,
          refs: [R.required(), R.minlength(), R.email(), R.requestSubmit(), R.form('be validated when submitted')],
          prompt: c`Hoje o formulário de nova tarefa aceita qualquer coisa, até vazio. Use só atributos do HTML para que o navegador barre o envio errado:

- **Título**: obrigatório, de 3 a 80 caracteres;
- **Prazo**: obrigatório;
- **Avisar por e-mail**: opcional, mas, se preenchido, precisa ser um e-mail.

Teste na prévia: clique em Salvar com tudo vazio, depois com "ana" no e-mail. O ´estilo.css´ já pinta de vermelho, com ´:user-invalid´, o campo que o navegador recusar.`,
          contexto: c`Os testes preenchem o formulário e chamam ´form.requestSubmit()´, que passa pela validação como o botão. Título vazio, Prazo vazio ou ´ana´ no e-mail: nada é enviado. Título e Prazo preenchidos, com o e-mail vazio ou certo: o envio acontece. Os limites de tamanho do Título são conferidos nos atributos, porque ´minlength´ só vale para o que a pessoa digita.`,
          dicas: [
            'Cada regra é um atributo no campo certo, todos na tabela da teoria. Nenhuma precisa de JS.',
            'Título e Prazo levam o atributo de obrigatório; o Título também leva o par de atributos de tamanho.',
            'O aviso não leva `required` (é opcional): só o tipo do campo muda, de texto para e-mail.',
          ],
          arquivos: [
            { nome: 'index.html',
              starter: c`<h1>Nova tarefa</h1>
<form>
  <label for="titulo">Título</label>
  <input id="titulo" name="titulo">

  <label for="prazo">Prazo</label>
  <input id="prazo" name="prazo" type="date">

  <label for="aviso">Avisar por e-mail</label>
  <input id="aviso" name="aviso">
  <p class="dica">Opcional.</p>

  <button type="submit">Salvar</button>
</form>`,
              solucao: c`<h1>Nova tarefa</h1>
<form>
  <label for="titulo">Título</label>
  <input id="titulo" name="titulo" required minlength="3" maxlength="80">

  <label for="prazo">Prazo</label>
  <input id="prazo" name="prazo" type="date" required>

  <label for="aviso">Avisar por e-mail</label>
  <input id="aviso" name="aviso" type="email">
  <p class="dica">Opcional.</p>

  <button type="submit">Salvar</button>
</form>` },
            { nome: 'estilo.css', somenteLeitura: true, starter: CSS_FORM, solucao: CSS_FORM },
          ],
          tests: c`const campos = () => {
  const c = { titulo: screen.queryByLabelText('Título'), prazo: screen.queryByLabelText('Prazo'), aviso: screen.queryByLabelText('Avisar por e-mail') };
  ok(c.titulo && c.prazo && c.aviso, 'os campos Título, Prazo e Avisar por e-mail precisam continuar com os seus rótulos');
  return c;
};
// Preenche os três campos e tenta enviar; devolve true se o envio aconteceu.
const enviou = (titulo, prazo, aviso) => {
  ok(!$('form').noValidate, 'tire o novalidate do <form>: com ele o navegador envia sem validar nada');
  const c = campos();
  c.titulo.value = titulo;
  c.prazo.value = prazo;
  c.aviso.value = aviso;
  const antes = envios().length;
  $('form').requestSubmit();
  return envios().length > antes;
};

test('Título vazio não envia', () => {
  ok(!enviou('', '2026-12-10', ''), 'com o Título vazio o formulário foi enviado: falta required no Título');
});

test('Prazo vazio não envia', () => {
  ok(!enviou('Comprar pão', '', ''), 'com o Prazo vazio o formulário foi enviado: falta required no Prazo');
});

test('o Título tem de 3 a 80 caracteres', () => {
  // minlength só confere o que a pessoa digita (valor posto por script passa), por isso este teste olha os atributos
  eq(campos().titulo.minLength, 3, 'o Título precisa de minlength="3"');
  eq(campos().titulo.maxLength, 80, 'o Título precisa de maxlength="80"');
});

test('e-mail inválido não envia', () => {
  ok(!enviou('Comprar pão', '2026-12-10', 'ana'), 'com "ana" no aviso o formulário foi enviado: o campo precisa de type="email"');
});

test('com tudo certo, envia', () => {
  ok(enviou('Comprar pão', '2026-12-10', ''), 'com Título e Prazo preenchidos e o aviso vazio, o formulário precisa ser enviado: o aviso é opcional (sem required)');
  ok(enviou('Comprar pão', '2026-12-10', 'ana@exemplo.com'), 'com um e-mail certo no aviso, o formulário precisa ser enviado');
});`,
          explain: c`Três atributos e um tipo, e o navegador cuida do resto: barra o envio, foca o primeiro campo com problema e mostra a mensagem na língua de quem usa. No React, o mesmo HTML funciona; quando você quiser mensagens próprias, o ´noValidate´ no ´form´ desliga a validação no envio (o navegador para de barrar e de mostrar mensagens), e aí você confere com ´checkValidity()´ no ´onSubmit´: ´validity´ continua dizendo qual regra falhou.` },

        { id: 'css-01-l3-t2', type: 'tela', nivel: 3,
          refs: [R.pattern('Usability and accessibility considerations'), R.patternMismatch(), R.validacao('Validando com uma expressão regular')],
          prompt: c`As tarefas que vêm do sistema da empresa têm um código: três letras maiúsculas do projeto, um hífen e três números, como ´APP-042´. O campo **Código** é opcional (tarefa pessoal não tem código), mas, se preenchido, precisa seguir esse formato.

- Faça o navegador recusar qualquer código fora do formato, com ´pattern´.
- Ponha no campo um ´title´ que explique o formato: o navegador o mostra junto da mensagem de erro.
- O campo continua opcional.`,
          contexto: c`Aceitos: ´APP-042´, ´CAS-100´, ´TRB-999´ e o campo vazio. Recusados (´validity.patternMismatch´): ´app-042´, ´APP42´, ´APP-42´, ´APPS-042´, ´APP-0423´, ´AP-042´, ´APP-04A´. O formulário não envia com código errado e envia com ´APP-042´.`,
          dicas: [
            'O `pattern` recebe uma expressão regular sem as barras `/…/` e vale para o valor inteiro: não precisa de `^` nem `$`.',
            'Colchetes aceitam um caractere de uma faixa (`[a-z]` é uma letra minúscula), e chaves dizem quantas vezes repetir o que vem logo antes. Fora dos colchetes, o hífen é ele mesmo, sem barra invertida.',
            'O `pattern` do CEP, na teoria, tem o mesmo desenho: um bloco, o hífen, outro bloco. Mude o que cada bloco aceita e quantas vezes ele se repete. Sem `required` (o vazio já passa), e com um `title` que explique o formato para uma pessoa.',
          ],
          arquivos: [
            { nome: 'index.html',
              starter: c`<h1>Nova tarefa</h1>
<form>
  <label for="titulo">Título</label>
  <input id="titulo" name="titulo" required>

  <label for="codigo">Código</label>
  <input id="codigo" name="codigo">
  <p class="dica">Opcional. Três letras maiúsculas, hífen e três números, como APP-042.</p>

  <button type="submit">Salvar</button>
</form>`,
              solucao: c`<h1>Nova tarefa</h1>
<form>
  <label for="titulo">Título</label>
  <input id="titulo" name="titulo" required>

  <label for="codigo">Código</label>
  <input id="codigo" name="codigo" pattern="[A-Z]{3}-[0-9]{3}" title="Três letras maiúsculas, hífen e três números, como APP-042">
  <p class="dica">Opcional. Três letras maiúsculas, hífen e três números, como APP-042.</p>

  <button type="submit">Salvar</button>
</form>` },
            { nome: 'estilo.css', somenteLeitura: true, starter: CSS_FORM, solucao: CSS_FORM },
          ],
          tests: c`const codigo = () => {
  const campo = screen.queryByLabelText('Código');
  ok(campo, 'o campo Código precisa continuar com o rótulo "Código"');
  return campo;
};

test('o pattern é uma expressão válida', () => {
  const p = codigo().getAttribute('pattern');
  ok(p, 'falta o atributo pattern no campo Código');
  ok(!/^\/.*\/$/.test(p), 'tire as barras /…/ do pattern: no HTML a expressão vai sem elas');
  // O navegador compila o pattern assim, com a flag v; se der erro, ele ignora o pattern e aceita qualquer valor.
  let valida = true;
  try { new RegExp('^(?:' + p + ')$', 'v'); } catch { valida = false; }
  ok(valida, ´o pattern "§{p}" não é uma expressão válida, e o navegador o ignora (o erro aparece no console). O caso mais comum é \\- fora dos colchetes: ali o hífen vai sem barra, só -´);
});

test('códigos no formato são aceitos', () => {
  for (const v of ['APP-042', 'CAS-100', 'TRB-999']) {
    codigo().value = v;
    ok(!codigo().validity.patternMismatch, ´"§{v}" segue o formato e precisa ser aceito´);
  }
});

test('códigos fora do formato são recusados', () => {
  for (const v of ['app-042', 'APP42', 'APP-42', 'APPS-042', 'APP-0423', 'AP-042', 'APP-04A']) {
    codigo().value = v;
    ok(codigo().validity.patternMismatch, ´"§{v}" está fora do formato e precisa ser recusado pelo pattern´);
  }
});

test('o código continua opcional', () => {
  codigo().value = '';
  ok(codigo().checkValidity(), 'com o Código vazio o campo precisa ser válido: tarefa pessoal não tem código (sem required)');
});

test('o title explica o formato', () => {
  const title = codigo().title.trim();
  ok(title, 'falta um title no campo Código explicando o formato, como no texto abaixo dele');
  ok(title !== codigo().getAttribute('pattern'), 'o title é para pessoas: explique o formato em palavras ou com um exemplo, em vez de repetir a expressão');
});

test('o formulário barra o código errado e envia o certo', () => {
  const titulo = screen.queryByLabelText('Título');
  ok(titulo, 'o campo Título precisa continuar com o rótulo "Título"');
  titulo.value = 'Revisar o PR';
  codigo().value = 'app-42';
  const antes = envios().length;
  $('form').requestSubmit();
  eq(envios().length, antes, 'com o código "app-42" o formulário não pode ser enviado');
  codigo().value = 'APP-042';
  $('form').requestSubmit();
  eq((envios().at(-1) ?? {}).codigo, 'APP-042', 'com "APP-042" o formulário precisa ser enviado, levando o código');
});`,
          explain: c`O navegador monta o ´pattern´ como ´^(?:[A-Z]{3}-[0-9]{3})$´: por isso ´APPS-042´ e ´APP-0423´ são recusados sem você escrever ´^´ e ´$´. Ele também não muda maiúsculas sozinho, e ´app-042´ é recusado; para aceitar minúsculas, o padrão teria que ser ´[A-Za-z]{3}´. ´\d{3}´ funciona igual a ´[0-9]{3}´.` },
      ],
    },
  ],
  project: {
    id: 'css-01-p',
    title: 'Página do app de tarefas',
    brief: c`Monte em HTML puro a página do app de tarefas: cabeçalho, lista e um formulário de nova tarefa com título, prazo e prioridade, validado só com atributos nativos e navegável pelo teclado.

Faça num arquivo ´index.html´ no seu computador, abra no navegador e use a página só com o teclado (Tab, Shift+Tab, Enter, Espaço e as setas). Sem JavaScript: tudo o que este módulo mostrou funciona só com HTML. Um ´<style>´ curto é bem-vindo, mas o layout de verdade vem no próximo módulo.`,
    starter: c`index.html
└─ body
   ├─ header: logo decorativo, h1 "Tarefas" e nav (Hoje, Próximas, Concluídas)
   ├─ main
   │  ├─ section "Hoje": h2 e ul com as tarefas (cada uma com checkbox e rótulo)
   │  └─ section "Nova tarefa": h2 e o form
   └─ footer`,
    requirements: [
      'Documento completo: `<!doctype html>`, `<html lang="pt-BR">`, `<meta charset="utf-8">` e um `<title>`',
      '`header` com o nome do app num `h1` e um `nav` com os links Hoje, Próximas e Concluídas; `main` com uma `section` por parte, cada uma com o seu `h2`; `footer` no fim',
      'As tarefas numa lista (`ul` e `li`), cada uma com um `checkbox` e um `label` ligado a ele, para marcar como feita',
      'Formulário "Nova tarefa" com Título (texto obrigatório, de 3 a 80 caracteres), Prazo (`date`), Prioridade (rádios num `fieldset` com `legend`, Média marcada) e Código opcional com `pattern` e `title`',
      'Todo campo com `label` ligado e `name`; o Salvar é um `button type="submit"`, e o envio com campo obrigatório vazio é barrado pelo navegador',
      'Dá para usar a página inteira só com o teclado, na ordem da leitura e com o foco sempre visível, sem nenhum `tabindex` positivo',
      'Toda imagem tem `alt`: vazio nas decorativas, descritivo nas que informam',
    ],
    stretch: [
      'Um botão "Excluir" só com ícone em cada tarefa, com o nome vindo do `alt` da imagem',
      'Borda vermelha com `input:user-invalid` e contorno de foco próprio com `:focus-visible`',
      'Ligue o VoiceOver (Cmd+F5 no Mac) e percorra a página pelos títulos e pelas regiões no rotor (Ctrl+Option+U)',
      'Rode o Lighthouse (aba Lighthouse do DevTools, categoria Acessibilidade) e corrija o que ele apontar',
    ],
  },
});
