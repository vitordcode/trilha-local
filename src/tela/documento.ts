// Monta o documento que roda dentro do iframe isolado da tela (função pura: navegador e verificador usam a mesma).
// O aluno escreve o corpo (.html), os estilos (.css) e os scripts (.js); o esqueleto, a CSP e o harness são nossos.
// Numa tela React, o .css e o .js que chegam aqui já são os da montagem no servidor (montagem.ts).

export interface ArquivoTela { nome: string; codigo: string }

export const TELA_LARGURA_TESTE = 1024;
/** Os limites de `largura(px)` nos testes (o harness confere os mesmos). */
export const TELA_LARGURA_MIN = 240;
export const TELA_LARGURA_MAX = 1920;
export const TELA_ALTURA = 600;
export const TELA_LIMITE_MS = 8000;
/** O `fatal` de quando a execução inteira passa de TELA_LIMITE_MS. */
export const TELA_ESGOTADO = 'Os testes passaram de 8 s. Tem um laço infinito ou uma espera que nunca termina?';

const extensao = (nome: string) => nome.slice(nome.lastIndexOf('.') + 1).toLowerCase();
/** A linguagem de um arquivo pela extensão, para o editor e o realce: html, css, jsx, ts, tsx ou (o resto) js. */
export const langDe = (nome: string): 'html' | 'css' | 'js' | 'jsx' | 'ts' | 'tsx' => {
  const ext = extensao(nome);
  return ext === 'html' || ext === 'css' || ext === 'jsx' || ext === 'ts' || ext === 'tsx' ? ext : 'js';
};
/** O pedido `{ tipo: 'largura', px }` do harness vale com px inteiro de TELA_LARGURA_MIN a TELA_LARGURA_MAX. */
export const larguraValida = (px: unknown): px is number =>
  typeof px === 'number' && Number.isInteger(px) && px >= TELA_LARGURA_MIN && px <= TELA_LARGURA_MAX;

// `</script` ou `</style` no meio do código fecharia a tag antes da hora; `<\/` vale o mesmo em JS e em CSS.
// No JS, um `<!--` seguido de `<script` (num texto, por exemplo) põe o leitor de HTML no estado "double-escaped": o
// `</script>` seguinte não fecha nada, e o resto da página vira script. `<\x21--` vale o mesmo num texto, num template,
// num comentário e numa regex, inclusive com /u ou /v (onde `<\!--` seria erro de sintaxe).
const escaparScript = (s: string) => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\x21--');
const escaparEstilo = (s: string) => s.replace(/<\/(style)/gi, '<\\/$1');
const atributo = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * `importMap` (tela React): especificador → caminho na origem da trilha (o IMPORT_MAP de lib/tela/build.js). Com ele,
 * o documento ganha o <script type="importmap"> antes de qualquer módulo e o harness entra no modo React.
 * `fontes`: os arquivos do aluno como ele os escreveu (numa tela React, os de antes da montagem), para o `fonte(nome)`
 * dos testes. Só entram com testes, num bloco JSON que o navegador não executa (`<script type="application/json">`
 * é um bloco de dados: a CSP nem o considera); o harness o lê e o tira da página antes do código do aluno rodar.
 */
export function montarDocumento(i: {
  arquivos: ArquivoTela[]; origem: string; token: string; tests?: string; importMap?: Record<string, string>; fontes?: ArquivoTela[];
}): string {
  const de = (ext: string) => i.arquivos.filter((a) => extensao(a.nome) === ext).map((a) => a.codigo);
  const origem = atributo(i.origem);
  // Scripts de fora só da pasta /sandbox/ da trilha (a CSP casa o caminho), não de qualquer rota da origem.
  const csp = `default-src 'none'; script-src 'unsafe-inline' ${origem}/sandbox/; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'`;
  const modo = i.tests === undefined ? 'previa' : 'teste';
  const react = i.importMap !== undefined;
  // JSON num <script>: com `<` escapado, nenhum `</script` ou `<!--` sai do lugar.
  const mapa = react
    ? JSON.stringify({ imports: Object.fromEntries(Object.entries(i.importMap!).map(([nome, caminho]) => [nome, i.origem + caminho])) }).replace(/</g, '\\u003c')
    : '';
  const fontes = i.tests !== undefined && i.fontes
    ? JSON.stringify(i.fontes.map(({ nome, codigo }) => ({ nome, codigo }))).replace(/</g, '\\u003c')
    : undefined;
  // Os scripts do aluno e os testes vão no <head>, depois dos estilos: módulo é adiado, então roda depois de o
  // <body> inteiro ser lido, na ordem. No fim do <body>, um <!--, <textarea>, <title> ou <style> que o aluno
  // deixou aberto engoliria os scripts, e os testes nem rodariam.
  // No React, o import map vem antes de qualquer script (o harness importa o react também). Nos testes, um módulo
  // nosso roda antes do código do aluno e entrega o `act` ao harness: a primeira renderização já acontece dentro dele.
  const head = [
    `<meta http-equiv="Content-Security-Policy" content="${csp}">`,
    '<meta charset="utf-8">',
    ...(react ? [`<script type="importmap">${mapa}</script>`] : []),
    ...(fontes === undefined ? [] : [`<script type="application/json" id="trilha-fontes">${fontes}</script>`]),
    `<script src="${origem}/sandbox/testing-library.js"></script>`,
    `<script src="${origem}/sandbox/harness.js" data-token="${atributo(i.token)}" data-modo="${modo}"${react ? ' data-react' : ''}></script>`,
    ...de('css').map((c) => `<style>\n${escaparEstilo(c)}\n</style>`),
    ...(react && i.tests !== undefined ? ["<script type=\"module\">import { act } from 'react';\n__trilha.comecarReact(act);</script>"] : []),
    ...de('js').map((c) => `<script type="module">\n${escaparScript(c)}\n</script>`),
    ...(i.tests === undefined ? [] : [`<script type="module">__trilha.rodar(async () => {\n${escaparScript(i.tests)}\n});</script>`]),
  ];
  return `<!doctype html>\n<html lang="pt-BR">\n<head>\n${head.join('\n')}\n</head>\n<body>\n${de('html').join('\n')}\n</body>\n</html>\n`;
}
