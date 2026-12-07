// Compila o CSS de uma tela com o Tailwind num processo à parte: lib/tela/build.js abre um por montagem, manda
// { dir, css } e espera a resposta, com tempo limite. Tudo o que o @tailwindcss/postcss guarda (compiladores em
// memória, o cache do sistema de arquivos) some quando o processo termina, e um processo preso é morto. O console.error
// que o plugin faz antes de lançar um erro fica neste processo, sem chegar ao log do servidor.
import path from 'node:path';
import postcss from 'postcss';
import tailwindcss from '@tailwindcss/postcss';

// O que o Tailwind leu ou procurou (as mensagens dependency e dir-dependency do postcss): o build.js confere que
// ficou na pasta da montagem e no pacote tailwindcss.
const lidos = (mensagens) => mensagens.flatMap((m) => (m.type === 'dependency' ? [m.file] : m.type === 'dir-dependency' ? [m.dir] : []));

process.once('message', async ({ dir, css }) => {
  const resposta = { saida: [] };
  for (const { nome, codigo } of css) {
    try {
      // optimize: false — o mesmo CSS legível com qualquer NODE_ENV (o padrão minifica em produção)
      const r = await postcss([tailwindcss({ base: dir, optimize: false })]).process(codigo, { from: path.join(dir, nome), map: false });
      resposta.saida.push({ nome, css: r.css, lidos: lidos(r.messages) });
    } catch (err) {
      resposta.erro = err?.name === 'CssSyntaxError'
        ? { nome, reason: err.reason, line: err.line, column: err.column }
        : { nome, inesperado: String(err?.stack ?? err) };
      break;
    }
  }
  process.send(resposta, () => process.exit(0));
});
