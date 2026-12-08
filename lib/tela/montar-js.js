// Monta o JS de uma tela num processo à parte: lib/tela/build.js abre um por montagem (montarNoFilho), manda
// { arquivos, entrada, tipos } e espera a resposta, com tempo limite. Aqui roda tudo o que o rolldown faz com o código
// do aluno: a montagem (montarJs) e, com `tipos`, o que o tsc vai precisar do parser (analisarParaOTsc). O rolldown é
// código nativo, e um código aninhado demais estoura a pilha dele sem exceção que dê para pegar: cai este processo, e
// o servidor responde com a falha da trilha.
import { montarJs } from './build.js';
import { analisarParaOTsc } from './tipos.js';

process.once('message', async ({ arquivos, entrada, tipos }) => {
  const js = await montarJs(new Map(arquivos.map((a) => [a.nome, a.codigo])), entrada);
  // a análise só serve aos tipos, e eles só rodam depois de uma montagem sem erro
  const resposta = tipos && !js.erros.length ? { ...js, ...await analisarParaOTsc(arquivos) } : js;
  process.send(resposta, () => process.exit(0));
});
