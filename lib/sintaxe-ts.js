// O Node aceita o código TS do aluno? Roda num processo separado (lib/runner.js, nos desafios TS):
//   node --experimental-vm-modules lib/sintaxe-ts.js <pasta da execução>/seu-codigo.ts
// Apaga os tipos como o Node faz ao rodar um .ts e compila o resultado como módulo, sem executar nada.
// Sai com 0 quando o Node aceita o código, e também quando o problema é só a sintaxe TS que o Node não apaga (enum,
// namespace, parameter property): essa a execução mostra, com o resumo em português. Sai com 1 e o erro no stderr
// quando o Node recusa: um erro de sintaxe ou um erro do JavaScript, como um nome declarado duas vezes.
// O `node --check` não serve aqui: num .ts, ele deixa passar uma chave que falta.
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { pathToFileURL } from 'node:url';
import { SourceTextModule } from 'node:vm';

const arquivo = process.argv[2];
let js;
try {
  js = stripTypeScriptTypes(readFileSync(arquivo, 'utf8'), { mode: 'strip' });
} catch (err) {
  if (err.code === 'ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX') process.exit(0);
  process.stderr.write(`SyntaxError: ${err.message}\n`);
  process.exit(1);
}
// Os tipos viram espaços: as linhas e as colunas são as do .ts. Um erro aqui sai como o do Node ao carregar o arquivo
// (arquivo:linha, a linha, o ^ e o SyntaxError).
new SourceTextModule(js, { identifier: pathToFileURL(arquivo).href });
