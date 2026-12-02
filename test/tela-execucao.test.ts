// Controle das execuções de teste da tela: resultado de código velho é descartado e a trava (`ocupado`) sempre solta.
import { test } from 'node:test';
import { deepStrictEqual as eq, ok } from 'node:assert/strict';
import { criarExecucoes } from '../src/formats/tela/execucao.ts';

test('editar no meio da execução cancela, descarta o resultado e solta a trava', () => {
  const e = criarExecucoes();
  const run = e.iniciar()!;
  ok(run && e.ocupado);
  eq(e.editar(), true);
  ok(run.signal.aborted, 'a execução é cancelada');
  eq(e.valido(run.g), false);
  eq(e.ocupado, false);
  e.terminar(run.g); // o finally da execução cancelada
  eq(e.ocupado, false);
  ok(e.iniciar(), 'dá para rodar de novo');
});

test('editar durante a conferência do servidor descarta e solta', async () => {
  const e = criarExecucoes();
  let servidorRespondeu!: () => void;
  const conferindo = new Promise<void>((r) => { servidorRespondeu = r; });
  // o caminho de rodar(): inicia, espera o servidor e só monta o iframe se o resultado ainda vale
  const rodar = (async () => {
    const run = e.iniciar()!;
    try {
      await conferindo;
      return e.valido(run.g) ? 'montou o iframe' : 'descartou';
    } finally {
      e.terminar(run.g);
    }
  })();
  eq(e.editar(), true);
  servidorRespondeu();
  eq(await rodar, 'descartou');
  eq(e.ocupado, false);
  ok(e.iniciar());
});

test('iniciar com uma execução em curso devolve null e não invalida a que está rodando', () => {
  const e = criarExecucoes();
  const run = e.iniciar()!;
  eq(e.iniciar(), null);
  ok(e.valido(run.g));
  ok(e.ocupado);
  ok(!run.signal.aborted);
});

test('execução que termina normal: o resultado vale e a próxima começa', () => {
  const e = criarExecucoes();
  const run = e.iniciar()!;
  ok(e.valido(run.g));
  e.terminar(run.g);
  eq(e.ocupado, false);
  ok(e.valido(run.g), 'nada mudou: o resultado ainda vale');
  const prox = e.iniciar()!;
  ok(prox && prox.g !== run.g);
  eq(e.valido(run.g), false, 'outra execução começou: o resultado velho não vale mais');
  ok(e.valido(prox.g));
});

test('terminar de uma execução velha não solta a trava da nova', () => {
  const e = criarExecucoes();
  const velha = e.iniciar()!;
  e.editar();
  const nova = e.iniciar()!;
  e.terminar(velha.g); // o finally da velha chega depois de a nova começar
  ok(e.ocupado, 'a nova continua com a trava');
  ok(e.valido(nova.g));
  ok(!nova.signal.aborted);
  e.terminar(nova.g);
  eq(e.ocupado, false);
});

test('editar sem execução em curso só invalida o resultado anterior', () => {
  const e = criarExecucoes();
  const run = e.iniciar()!;
  e.terminar(run.g);
  eq(e.editar(), false);
  eq(e.valido(run.g), false);
  eq(e.ocupado, false);
});
