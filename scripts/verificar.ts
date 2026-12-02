// Confere todo o conteúdo da trilha usando o mesmo executor do servidor:
// - estrutura (níveis, refs nas fontes da tecnologia, dicas, ids, etapas)
// - execução por formato (desafios, exemplos, prever saída, lacunas, quiz)
// Uso: npm run verificar            (tudo)
//      npm run verificar -- m03     (só um módulo)
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { runChallenge, runScript } from '../lib/runner.js';
import { CONTEUDO } from '../src/content/index.ts';
import type { VerifyCtx } from '../src/formats/types.ts';
import { idsDoModulo, verificarEstrutura } from '../src/verificador/estrutura.ts';
import { verificarExecucao } from '../src/verificador/execucao.ts';

const execFileP = promisify(execFile);

async function checkSyntax(code: string, lang: 'mjs' | 'cjs'): Promise<string | null> {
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

const ctx: VerifyCtx = { runChallenge, runScript, checkSyntax };
const only = process.argv[2];

if (only !== undefined && !idsDoModulo(CONTEUDO, only)) {
  const escritos = CONTEUDO.modulos.filter((m) => !m.planned).map((m) => m.id);
  console.error(`O módulo ${only} não existe. Use o id de um módulo, como ${escritos[0] ?? 'm00'} (escritos: ${escritos.join(', ')}).`);
  process.exit(1);
}

const estrutura = verificarEstrutura(CONTEUDO, only);
const exec = await verificarExecucao(CONTEUDO, ctx, only);
const todos = [...estrutura, ...exec.problems];
for (const p of todos) console.log(`✗ ${p.id}\n  ${p.msg.replace(/\n/g, '\n  ')}`);
console.log(`\n${exec.checked} exercícios conferidos em ${exec.modules} módulos · ${todos.length} problema(s)`);
process.exitCode = todos.length ? 1 : 0;
