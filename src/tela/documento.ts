// Monta o documento que roda dentro do iframe isolado da tela (função pura: navegador e verificador usam a mesma).
// O aluno escreve o corpo (.html), os estilos (.css) e os scripts (.js); o esqueleto, a CSP e o harness são nossos.

export interface ArquivoTela { nome: string; codigo: string }

export const TELA_LARGURA_TESTE = 1024;
export const TELA_ALTURA = 600;
export const TELA_LIMITE_MS = 8000;
/** O `fatal` de quando a execução inteira passa de TELA_LIMITE_MS. */
export const TELA_ESGOTADO = 'Os testes passaram de 8 s. Tem um laço infinito ou uma espera que nunca termina?';

const extensao = (nome: string) => nome.slice(nome.lastIndexOf('.') + 1).toLowerCase();
/** A linguagem de um arquivo pela extensão, para o editor e o realce: html, css ou (o resto) js. */
export const langDe = (nome: string): 'html' | 'css' | 'js' => {
  const ext = extensao(nome);
  return ext === 'html' || ext === 'css' ? ext : 'js';
};
// `</script` ou `</style` no meio do código fecharia a tag antes da hora; `<\/` vale o mesmo em JS e em CSS.
const escaparScript = (s: string) => s.replace(/<\/(script)/gi, '<\\/$1');
const escaparEstilo = (s: string) => s.replace(/<\/(style)/gi, '<\\/$1');
const atributo = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function montarDocumento(i: { arquivos: ArquivoTela[]; origem: string; token: string; tests?: string }): string {
  const de = (ext: string) => i.arquivos.filter((a) => extensao(a.nome) === ext).map((a) => a.codigo);
  const origem = atributo(i.origem);
  // Scripts de fora só da pasta /sandbox/ da trilha (a CSP casa o caminho), não de qualquer rota da origem.
  const csp = `default-src 'none'; script-src 'unsafe-inline' ${origem}/sandbox/; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'`;
  const modo = i.tests === undefined ? 'previa' : 'teste';
  // Os scripts do aluno e os testes vão no <head>, depois dos estilos: módulo é adiado, então roda depois de o
  // <body> inteiro ser lido, na ordem. No fim do <body>, um <!--, <textarea>, <title> ou <style> que o aluno
  // deixou aberto engoliria os scripts, e os testes nem rodariam.
  const head = [
    `<meta http-equiv="Content-Security-Policy" content="${csp}">`,
    '<meta charset="utf-8">',
    `<script src="${origem}/sandbox/testing-library.js"></script>`,
    `<script src="${origem}/sandbox/harness.js" data-token="${atributo(i.token)}" data-modo="${modo}"></script>`,
    ...de('css').map((c) => `<style>\n${escaparEstilo(c)}\n</style>`),
    ...de('js').map((c) => `<script type="module">\n${escaparScript(c)}\n</script>`),
    ...(i.tests === undefined ? [] : [`<script type="module">__trilha.rodar(async () => {\n${escaparScript(i.tests)}\n});</script>`]),
  ];
  return `<!doctype html>\n<html lang="pt-BR">\n<head>\n${head.join('\n')}\n</head>\n<body>\n${de('html').join('\n')}\n</body>\n</html>\n`;
}
