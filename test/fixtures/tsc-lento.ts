// Um "tsc" que nunca termina, para o teste do limite de 10 s (test/runner.test.ts, com TRILHA_TSC apontando para cá).
setTimeout(() => {}, 60_000);
