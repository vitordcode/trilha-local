// Confere todo o conteúdo da trilha usando o mesmo executor do servidor:
// - estrutura (níveis, refs nas fontes da tecnologia, dicas, ids, etapas)
// - execução por formato (desafios, exemplos, prever saída, lacunas, quiz e telas)
// As telas rodam num Chromium sem cabeça (playwright-core), aberto só quando aparece a primeira e fechado no fim; as
// React montam antes, neste processo (construirTela).
// Uso: npm run verificar                          (tudo)
//      npm run verificar -- m03                   (só um módulo)
//      npm run verificar -- m03 m04               (só esses módulos)
//      npm run verificar -- --sem-navegador       (pula as telas, sem abrir o Chromium)
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { transform } from 'lightningcss';
import { checkTypes, runChallenge, runScript } from '../lib/runner.js';
import { construirTela, erroDeSintaxe } from '../lib/tela/build.js';
import { conferirTsx } from '../lib/tela/tipos.js';
import { CONTEUDO } from '../src/content/index.ts';
import type { VerifyCtx } from '../src/formats/types.ts';
import { idsDoModulo, verificarEstrutura } from '../src/verificador/estrutura.ts';
import { verificarExecucao } from '../src/verificador/execucao.ts';
import { abrirNavegador, type NavegadorTela } from './tela-playwright.ts';

const execFileP = promisify(execFile);

// CSS: o lightningcss sem recuperar erros (com recuperação, uma regra quebrada só some em silêncio).
function checkCSS(code: string): string | null {
  try {
    transform({ filename: 'estilo.css', code: Buffer.from(code), errorRecovery: false });
    return null;
  } catch (err) {
    const { message, loc } = err as { message?: unknown; loc?: { line: number; column: number } };
    return `${String(message ?? err)}${loc ? ` (linha ${loc.line}, coluna ${loc.column})` : ''}`;
  }
}

async function checkSyntax(code: string, lang: Parameters<VerifyCtx['checkSyntax']>[1]): Promise<string | null> {
  if (lang === 'css') return checkCSS(code);
  // o node --check não entende TypeScript: o tsc confere a sintaxe e os tipos
  if (lang === 'ts') return checkTypes({ code });
  // JSX: o parser da montagem (o do rolldown), sem processo novo; TSX: o tsc da tela, com o React e o DOM
  if (lang === 'jsx') return erroDeSintaxe('main.jsx', code);
  if (lang === 'tsx') return conferirTsx(code);
  const dir = await mkdtemp(path.join(tmpdir(), 'trilha-verificar-'));
  try {
    const file = path.join(dir, 'main.' + lang);
    await writeFile(file, code);
    await execFileP(process.execPath, ['--check', file]);
    return null;
  } catch (err) {
    const stderr = String((err as { stderr?: unknown }).stderr ?? err);
    return stderr.split('\n').find((x) => /Error/.test(x)) ?? stderr.split('\n')[0] ?? 'erro de sintaxe';
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const SEM_NAVEGADOR = '--sem-navegador';
const SEM_CHROMIUM = `Chromium não encontrado: rode npx playwright-core install chromium-headless-shell, ou use ${SEM_NAVEGADOR}`;

const args = process.argv.slice(2);
const opcoes = args.filter((a) => a.startsWith('--'));
const errada = opcoes.find((a) => a !== SEM_NAVEGADOR);
if (errada) {
  console.error(`Opção desconhecida: ${errada}. A única opção é ${SEM_NAVEGADOR}.`);
  process.exit(1);
}
const semNavegador = opcoes.includes(SEM_NAVEGADOR);
const ids = args.filter((a) => !a.startsWith('--'));
const only = ids.length ? ids : undefined;

// O Chromium abre no primeiro runTela; sem ele instalado, o verificador para com o aviso.
class SemChromium extends Error {}
let navegador: Promise<NavegadorTela | null> | undefined;
async function runTela(i: Parameters<VerifyCtx['runTela']>[0]) {
  navegador ??= abrirNavegador();
  const nav = await navegador;
  if (!nav) throw new SemChromium(SEM_CHROMIUM);
  return nav.runTela(i);
}

// buildTela: a montagem das telas React direto, sem o servidor (o /api/tela/build chama a mesma função)
const ctx: VerifyCtx = { runChallenge, runScript, checkSyntax, checkTypes: (code, files) => checkTypes({ code, files }), runTela, buildTela: construirTela };

const faltam = ids.filter((id) => !idsDoModulo(CONTEUDO, id));
if (faltam.length) {
  const escritos = CONTEUDO.modulos.filter((m) => !m.planned).map((m) => m.id);
  const quais = faltam.length === 1 ? `O módulo ${faltam[0]} não existe` : `Os módulos ${faltam.join(', ')} não existem`;
  console.error(`${quais}. Use o id de um módulo, como ${escritos[0] ?? 'm00'} (escritos: ${escritos.join(', ')}).`);
  process.exit(1);
}

const estrutura = verificarEstrutura(CONTEUDO, only);
const exec = await verificarExecucao(CONTEUDO, ctx, only, { semNavegador })
  .finally(async () => { await (await navegador)?.fechar(); })
  .catch((err: unknown) => {
    if (!(err instanceof SemChromium)) throw err;
    console.error(err.message);
    process.exit(1);
  });
const todos = [...estrutura, ...exec.problems];
for (const p of todos) console.log(`✗ ${p.id}\n  ${p.msg.replace(/\n/g, '\n  ')}`);
const pulados = exec.pulados > 0 ? ` · ${exec.pulados} pulados (sem navegador)` : '';
console.log(`\n${exec.checked} exercícios conferidos em ${exec.modules} módulos · ${todos.length} problema(s)${pulados}`);
process.exitCode = todos.length ? 1 : 0;
