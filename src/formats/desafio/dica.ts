// O texto do "Pedir dica ao Claude" do desafio: o prompt que a pessoa copia. Fica fora do .tsx para os testes rodarem
// no Node.
import type { ChallengeResult } from '../../../lib/runner.d.ts';
import { TIPOS } from '../../../lib/tipos-tsc.js';
import { IDX } from '../../content/index.ts';
import type { DesafioEx } from './schema.ts';

/** Nome do arquivo do aluno nas abas (o que os arquivos de apoio veem ao lado deles e o que os erros mostram). */
export const arquivoDoAluno = (ex: Pick<DesafioEx, 'lang'>): string => (ex.lang === 'ts' ? 'seu-codigo.ts' : 'seu-codigo.js');

// O que o runner exige de um desafio TS (lib/runner-ts.js): o mentor não sabe, e sugeriria um enum ou um import sem .ts.
const REGRAS_TS = 'O código é TypeScript (seu-codigo.ts), conferido pelo tsc em modo strict e com erasableSyntaxOnly, porque o Node roda o arquivo só apagando os tipos (nada de enum, namespace nem parameter properties); os imports relativos levam a extensão .ts (./arquivo.ts), e o que é só tipo vem com import type.';

/**
 * Os erros do "Tipos (tsc)" de um resultado, um por linha: os do primeiro resultado, quando ele falhou, ou os da seção
 * "Tipos (tsc):" do começo do stderr, num fatal do Node (lib/runner.js junta os dois assim).
 */
function errosDoTsc(res: ChallengeResult | null): string[] {
  if (!res) return [];
  const tipos = res.results?.[0];
  if (tipos?.name === TIPOS && !tipos.pass && tipos.error) return tipos.error.split('\n');
  const cabecalho = `${TIPOS}:\n`;
  if (res.fatal && res.stderr?.startsWith(cabecalho)) return res.stderr.slice(cabecalho.length).split('\n\n')[0].split('\n').filter(Boolean);
  return [];
}

/**
 * O prompt da dica. `ultimo` é o resultado da última execução, só quando ela foi com este mesmo `codigo` (senão, null):
 * num desafio TS, os erros do tsc dele entram no prompt.
 */
export function promptDica(ex: DesafioEx & { files?: Record<string, string> }, codigo: string, ultimo: ChallengeResult | null): string {
  const hit = IDX.exercises.get(ex.id);
  const tec = hit ? IDX.tec.get(hit.module.tecnologia)?.nome ?? hit.module.tecnologia : 'desenvolvimento web';
  const ts = ex.lang === 'ts';
  const apoio = Object.entries(ex.files ?? {})
    .map(([nome, conteudo]) => `\n\nArquivo de apoio ${nome} (somente leitura, na mesma pasta de ${arquivoDoAluno(ex)}):\n${conteudo}`)
    .join('');
  const erros = ts ? errosDoTsc(ultimo) : [];
  const tipos = erros.length ? `\n\nErros de tipo (tsc) da última execução deste código:\n${erros.join('\n')}` : '';
  return `Você é um mentor de desenvolvimento web ajudando um desenvolvedor fullstack brasileiro que está estudando ${tec} a fundo. Responda em português do Brasil.${ts ? '\n' + REGRAS_TS : ''}

Lição: ${hit?.lesson.title ?? ''}
Enunciado do desafio:
${ex.prompt}

Testes que o código precisa passar:
${ex.tests}

Código atual do aluno:
${codigo}${apoio}${tipos}

Dê UMA dica curta (no máximo 5 frases) que aponte o próximo passo ou o erro principal. Não escreva a solução completa nem mais que 3 linhas de código. Se o código já parece correto, diga o que conferir.`;
}
