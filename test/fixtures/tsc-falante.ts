// Um "tsc" que escreve mais de 200 KB de erros, para o teste do limite de leitura da saída (test/tela-tipos.test.ts,
// com TRILHA_TSC apontando para cá): a lista do que o tsc leu, que vem depois dos erros, ficaria cortada.
process.stdout.write("App.tsx(1,1): error TS2304: Cannot find name 'x'.\n".repeat(5000));
process.exitCode = 2;
