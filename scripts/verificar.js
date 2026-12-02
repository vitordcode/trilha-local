// Confere todo o conteúdo da trilha usando o mesmo executor do servidor:
// - desafios: a solução de referência passa em todos os testes e o código inicial não
// - prever saída: a saída real do Node bate com a resposta esperada
// - lacunas: o código preenchido com a primeira resposta compila
// Uso: npm run verificar            (tudo)
//      npm run verificar -- m03     (só um módulo)
import { readFile, readdir, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { tmpdir } from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { runChallenge, runScript } from '../lib/runner.js';

const execFileP = promisify(execFile);
const CONTENT = path.join(import.meta.dirname, '..', 'public', 'content');
const only = process.argv[2];

// Carrega os arquivos de conteúdo na mesma ordem do index.html
const html = await readFile(path.join(CONTENT, '..', 'index.html'), 'utf8');
const files = [...html.matchAll(/src="content\/([^"]+)"/g)].map((m) => m[1]);
const ctx = vm.createContext({ window: {}, console });
ctx.window.__TRILHA_MODULES = [];
ctx.registerModule = (m) => ctx.window.__TRILHA_MODULES.push(m);
for (const f of files) vm.runInContext(await readFile(path.join(CONTENT, f), 'utf8'), ctx, { filename: f });
const modules = ctx.window.__TRILHA_MODULES.filter((m) => !m.planned && (!only || m.id === only));

const tmp = await mkdtemp(path.join(tmpdir(), 'trilha-verificar-'));
const norm = (s) => s.replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
let problems = 0, checked = 0;
const fail = (id, msg) => { problems++; console.log(`✗ ${id}\n  ${msg.replace(/\n/g, '\n  ')}`); };

for (const m of modules) {
  for (const l of m.lessons) {
    for (const ex of l.exercises) {
      checked++;
      if (ex.type === 'desafio') {
        const sol = await runChallenge({ code: ex.solution, tests: ex.tests });
        if (sol.fatal) fail(ex.id, 'solução não roda: ' + sol.fatal + (sol.stderr ? '\n' + sol.stderr.slice(0, 600) : ''));
        else {
          const bad = sol.results.filter((r) => !r.pass);
          if (bad.length) fail(ex.id, 'solução falha: ' + bad.map((b) => `${b.name} → ${b.error}`).join(' | '));
          if (!sol.results.length) fail(ex.id, 'nenhum teste registrado');
        }
        const st = await runChallenge({ code: ex.starter, tests: ex.tests });
        if (!st.fatal && st.results.length && st.results.every((r) => r.pass)) fail(ex.id, 'o código inicial já passa em todos os testes');
      }
      // apoio ao aluno: nível sempre; contexto e dicas em lacunas e desafios; referências em todos
      if (![1, 2, 3].includes(ex.nivel)) fail(ex.id, 'sem nível (1, 2 ou 3)');
      if (!ex.refs || !ex.refs.length) fail(ex.id, 'sem referência de documentação');
      if ((ex.type === 'desafio' || ex.type === 'lacuna') && !ex.contexto && !ex.prompt?.includes('`node ')) fail(ex.id, 'sem "o que se espera"');
      if ((ex.type === 'desafio' || ex.type === 'lacuna') && !(ex.dicas && ex.dicas.length)) fail(ex.id, 'sem dicas');
      if (ex.type === 'desafio' && ex.dicas && ex.dicas.length < 3) fail(ex.id, 'desafio com menos de 3 dicas');
      for (const r of ex.refs || []) if (!/^https:\/\/(nodejs\.org|developer\.mozilla\.org|expressjs\.com|zod\.dev)(\/|$)/.test(r.u)) fail(ex.id, 'referência fora das fontes oficiais: ' + r.u);
      if (ex.type === 'exemplo' && ex.output && !ex.outputVaries && !ex.noExec) {
        const code = ex.run || ex.code;
        const lang = ex.lang === 'cjs' ? 'cjs' : 'mjs';
        const r = await runScript({ code, lang, args: ex.argv || [], env: ex.env || {}, files: ex.files || {} });
        if (norm(r.stdout) !== norm(ex.output)) fail(ex.id, `exemplo: saída real:\n${r.stdout}${r.stderr ? '\nstderr: ' + r.stderr.slice(0, 400) : ''}\nmostrada:\n${ex.output}`);
      }
      if (ex.type === 'saida' && !ex.noRun) {
        const code = ex.run || ex.code;
        const lang = ex.lang === 'cjs' || (/\brequire\(/.test(code) && !/\bimport\s/.test(code)) ? 'cjs' : 'mjs';
        const r = await runScript({ code, lang, args: ex.argv || [], env: ex.env || {}, files: ex.files || {} });
        if (norm(r.stdout) !== norm(ex.answer)) fail(ex.id, `saída real:\n${r.stdout}${r.stderr ? '\nstderr: ' + r.stderr.slice(0, 400) : ''}\nesperada:\n${ex.answer}`);
      }
      if (ex.type === 'lacuna' && !ex.noParse) {
        const blanks = [...ex.code.matchAll(/\{\{(\d+)\}\}/g)].length;
        if (blanks !== ex.answers.length) fail(ex.id, `${blanks} lacunas e ${ex.answers.length} respostas`);
        const filled = ex.code.replace(/\{\{(\d+)\}\}/g, (_, k) => ex.answers[k][0]);
        const file = path.join(tmp, ex.id + (ex.lang === 'cjs' ? '.cjs' : '.mjs'));
        await writeFile(file, filled);
        try { await execFileP(process.execPath, ['--check', file]); }
        catch (err) { fail(ex.id, 'não compila preenchida: ' + String(err.stderr).split('\n').find((x) => /Error/.test(x))); }
      }
      if (ex.type === 'quiz' && !(ex.answer >= 0 && ex.answer < ex.options.length)) fail(ex.id, 'resposta fora das opções');
    }
  }
}
const apoio = ctx.window.__TRILHA_APOIO;
if (apoio && apoio.missing.length) fail('apoio', 'exercícios sem apoio: ' + apoio.missing.join(', '));
for (const m of modules) for (const l of m.lessons) if (!l.refs || !l.refs.length) fail(l.id, 'lição sem referências');
await rm(tmp, { recursive: true, force: true });
console.log(`\n${checked} exercícios conferidos em ${modules.length} módulos · ${problems} problema(s)`);
process.exitCode = problems ? 1 : 0;
