// Rascunho da tela: um JSON { nome do arquivo: código } só com os arquivos editáveis.
// O conteúdo muda entre versões (arquivo renomeado ou removido, rascunho do formato antigo): o que não bate
// cai no código inicial daquele arquivo, sem quebrar o cartão.
import type { TelaEx } from './schema.ts';

export function lerRascunho(ex: TelaEx, draft: string | undefined): Record<string, string> {
  let salvo: unknown = null;
  if (draft !== undefined) {
    try {
      salvo = JSON.parse(draft);
    } catch {
      // rascunho que não é JSON: tudo volta ao inicial
    }
  }
  const obj = salvo !== null && typeof salvo === 'object' && !Array.isArray(salvo) ? (salvo as Record<string, unknown>) : {};
  const out: Record<string, string> = {};
  for (const a of ex.arquivos) {
    const v = Object.hasOwn(obj, a.nome) ? obj[a.nome] : undefined;
    out[a.nome] = !a.somenteLeitura && typeof v === 'string' ? v : a.starter;
  }
  return out;
}

export function gravarRascunho(codigos: Record<string, string>, ex: TelaEx): string {
  const out: Record<string, string> = {};
  for (const a of ex.arquivos) if (!a.somenteLeitura) out[a.nome] = codigos[a.nome] ?? a.starter;
  return JSON.stringify(out);
}
