// O que a tela pode importar: os arquivos do exercício e os pacotes do React (os do import map). A montagem (build.js)
// confere cada import que o rolldown resolve. Com `tipos`, tipos.js confere antes do tsc o que só ele seguiria: o
// rolldown apaga o import type sem resolver, e o tsc leria o arquivo de fora para tirar os tipos dele. As duas usam
// as regras e as mensagens daqui.
// Formas do AST conferidas em 2026-12-07 no parseSync do rolldown 1.3.4 (oxc): Literal em `source` (import, export …
// from, import() nos tipos, que é TSImportType), em `moduleReference.expression` (import x = require()) e em `id`
// (declare module '…'); os comentários vêm à parte, com `value` sem o // ou o /*.
import { isBuiltin } from 'node:module';
import path from 'node:path';
import { IMPORT_MAP } from './pacotes.js';

export const PACOTES = new Set(Object.keys(IMPORT_MAP));
// O que o import sem extensão tenta, na ordem do Vite (sem as extensões que a tela não aceita)
const EXTENSOES = ['.js', '.ts', '.jsx', '.tsx'];
const SO_REACT = 'só dá para importar os seus arquivos e o react';

export const relativo = (especificador) => especificador === '.' || especificador === '..' || /^\.\.?\//.test(especificador);

/**
 * O arquivo que um import relativo de `de` pede, como no Vite: o nome exato, sem extensão (.js, .ts, .jsx e .tsx,
 * nessa ordem) ou uma pasta com index. Devolve { nome } quando acha; senão { fora } (o caminho sai da pasta do
 * exercício), { html } (pede o HTML, que não entra no JS) ou { parecido } (o nome que só muda nas maiúsculas).
 */
export function resolver(mapa, de, especificador) {
  const alvo = path.posix.join(path.posix.dirname(de), especificador).replace(/\/$/, '');
  if (alvo === '..' || alvo.startsWith('../')) return { fora: true };
  if (alvo.endsWith('.html') && mapa.has(alvo)) return { html: true };
  const candidatos = [alvo, ...EXTENSOES.map((e) => alvo + e), ...EXTENSOES.map((e) => `${alvo}/index${e}`)].filter((c) => !c.endsWith('.html'));
  const nome = candidatos.find((c) => mapa.has(c));
  if (nome) return { nome };
  const minusculas = candidatos.map((c) => c.toLowerCase());
  return { parecido: [...mapa.keys()].find((n) => minusculas.includes(n.toLowerCase())) };
}

/** Por que o import não vale, em português. `oQue` é como a frase começa (o import, a /// <reference>…). */
export function explicarImport(especificador, de, achado, oQue = `o import de '${especificador}'`) {
  if (!relativo(especificador)) {
    if (isBuiltin(especificador)) return `'${especificador}' é um módulo do Node, que não existe no navegador: ${SO_REACT}`;
    return `${oQue} não é permitido: ${SO_REACT}`;
  }
  if (achado.fora) return `${oQue} sai da pasta do exercício: ${SO_REACT}`;
  if (achado.html) return `${oQue} pede um HTML: o HTML já é a página, e o JS só importa .js, .jsx, .ts, .tsx e .css`;
  if (achado.parecido) return `${oQue} não achou o arquivo: ele se chama ${achado.parecido}, e maiúsculas e minúsculas contam`;
  return `${oQue} não achou o arquivo: confira o nome e a pasta, contando a partir da pasta de ${de}`;
}

/** Linha e coluna (contadas de 1) da posição `i` do texto. */
export function linhaColuna(texto, i) {
  const antes = texto.slice(0, i);
  return [antes.split('\n').length, i - antes.lastIndexOf('\n')];
}

/** O primeiro caminho que não está em nenhuma das pastas (nem é uma delas), ou undefined. */
export function foraDasPastas(caminhos, pastas) {
  return caminhos.find((c) => !pastas.some((p) => c === p || c.startsWith(p + path.sep)));
}

// ── O que só o tsc segue ──

// O texto fixo de uma referência: { start, value }. Vale a string e o template sem ${} (`../x.js`), que o tsc segue
// como uma string no import(); com ${}, o caminho só existe quando o código roda, e o tsc não o segue.
const literal = (no) => {
  if (no?.type === 'Literal' && typeof no.value === 'string') return { start: no.start, value: no.value };
  if (no?.type === 'TemplateLiteral' && no.expressions.length === 0 && no.quasis.length === 1 && typeof no.quasis[0].value.cooked === 'string') {
    return { start: no.start, value: no.quasis[0].value.cooked };
  }
  return undefined;
};
const COM_SOURCE = new Set(['ImportDeclaration', 'ExportNamedDeclaration', 'ExportAllDeclaration', 'ImportExpression', 'TSImportType']);
// /// <reference path="…" /> e <reference types="…" />, em qualquer mistura de maiúsculas, como o tsc lê. O
// <reference lib="…" /> fica de fora: ele só escolhe um dos lib.*.d.ts do próprio TypeScript.
const REFERENCIA = /^\/\s*<reference\s/i;
const ATRIBUTO = /\s(path|types)\s*=\s*(?:'([^']*)'|"([^"]*)")/gi;
const JSX_IMPORT_SOURCE = /@jsximportsource(?:\s+|:)(\S+)/gi;

// Cada referência de um arquivo que o tsc seguiria: { inicio (a aspa ou a crase do texto, ou o começo do nome no pragma),
// especificador, oQue }. O especificador de cada import e export … from (de valor ou de tipo), import() (no código e
// nos tipos), import x = require() e declare module '…' (sem *, que é só um molde de nomes). Nos comentários, o
// /// <reference path> (que conta a partir da pasta do arquivo, com ou sem ./), o <reference types> e o
// @jsxImportSource (o tsc importa <pacote>/jsx-runtime).
function referencias(parseSync, nome, codigo) {
  const { program, comments } = parseSync(nome, codigo);
  const achadas = [];
  const visitar = (no) => {
    if (Array.isArray(no)) return no.forEach(visitar);
    if (no === null || typeof no !== 'object') return;
    let alvo;
    if (COM_SOURCE.has(no.type)) alvo = literal(no.source);
    else if (no.type === 'TSImportEqualsDeclaration' && no.moduleReference?.type === 'TSExternalModuleReference') alvo = literal(no.moduleReference.expression);
    else if (no.type === 'TSModuleDeclaration' && !literal(no.id)?.value.includes('*')) alvo = literal(no.id);
    if (alvo) achadas.push({ inicio: alvo.start, especificador: alvo.value });
    for (const filho of Object.values(no)) if (filho !== null && typeof filho === 'object') visitar(filho);
  };
  visitar(program);
  for (const c of comments) {
    const base = c.start + 2; // o value vem sem o // ou o /*
    if (c.type === 'Line' && REFERENCIA.test(c.value)) {
      for (const m of c.value.matchAll(ATRIBUTO)) {
        const tipo = m[1].toLowerCase();
        const valor = m[2] ?? m[3];
        const especificador = tipo === 'path' && !relativo(valor) && !path.isAbsolute(valor) ? `./${valor}` : valor;
        achadas.push({ inicio: base + m.index + m[0].length - valor.length - 2, especificador, oQue: `o /// <reference ${tipo}="${valor}" />` });
      }
    }
    for (const m of c.value.matchAll(JSX_IMPORT_SOURCE)) {
      achadas.push({ inicio: base + m.index + m[0].length - m[1].length, especificador: `${m[1]}/jsx-runtime`, oQue: `o @jsxImportSource ${m[1]}` });
    }
  }
  return achadas.sort((a, b) => a.inicio - b.inicio);
}

/**
 * As referências dos .ts e .tsx (`nomes`, entre os arquivos do `mapa`) que saem do que a tela pode importar, como os
 * erros da montagem: "App.tsx:1:37 — o import de '../x' sai da pasta do exercício: … (Could not resolve '../x' in
 * App.tsx)", na ordem dos arquivos e das posições. [] quando todas valem. Os imports de valor já passaram pela
 * montagem; os que só o tsc segue (import type, import() nos tipos, /// <reference>…) só são conferidos aqui.
 */
export async function referenciasRecusadas(mapa, nomes) {
  const { parseSync } = await import('rolldown/utils');
  const erros = [];
  for (const de of nomes) {
    const codigo = mapa.get(de);
    for (const { inicio, especificador, oQue } of referencias(parseSync, de, codigo)) {
      if (PACOTES.has(especificador)) continue;
      const achado = relativo(especificador) ? resolver(mapa, de, especificador) : {};
      if (achado.nome) continue;
      const [linha, coluna] = linhaColuna(codigo, inicio);
      erros.push(`${de}:${linha}:${coluna} — ${explicarImport(especificador, de, achado, oQue)} (Could not resolve '${especificador}' in ${de})`);
    }
  }
  return [...new Set(erros)];
}
