import { craseEmTudo } from '../../helpers.ts';
import type { LegacyModule, Module, WrittenModule } from '../../schema.ts';
import m00 from './m00.ts';
import m01 from './m01.ts';
import m02 from './m02.ts';
import m03 from './m03.ts';
import m04 from './m04.ts';
import m05 from './m05.ts';
import m06 from './m06.ts';
import m07 from './m07.ts';
import m15 from './m15.ts';
import { NODE_REAL } from './node-real.ts';
import { EX, LICOES } from './apoio.ts';
import { PLANEJADOS_NODE } from './planejados.ts';

const ESCRITOS: LegacyModule[] = [m00, m01, m02, m03, m04, m05, m06, m07];

// Mesmo encadeamento que o index.html e o apoio.js faziam na v1.
// 1. Desafios de Node real entram no fim da lição indicada.
for (const { lesson, ex } of NODE_REAL) {
  const l = ESCRITOS.flatMap((m) => m.lessons).find((x) => x.id === lesson);
  if (!l) throw new Error('lição não encontrada: ' + lesson);
  l.exercises.push(ex);
}
// 2. Referências por lição e 3. apoio por exercício (nível, contexto, dicas, refs).
for (const m of ESCRITOS) {
  for (const l of m.lessons) {
    if (LICOES[l.id]) l.refs = LICOES[l.id];
    for (const ex of l.exercises) {
      const a = EX[ex.id];
      if (!a) continue;
      Object.assign(ex, a, { nivel: ex.nivel || a.nivel });
    }
  }
}
// 4. Os textos escritos fora do c`` (objetivos, opções de quiz, requisitos e "ir além" do projeto) seguem a
//    mesma convenção: ´ vira crase e §{ vira ${. Na v1 eles apareciam com o ´ na tela.
for (const m of ESCRITOS) craseEmTudo(m);

// Confere em tempo de execução o que o tipo promete: todo exercício com nivel e refs.
function asWritten(m: LegacyModule): WrittenModule {
  for (const l of m.lessons) {
    for (const ex of l.exercises) {
      if (!ex.nivel || !ex.refs?.length) throw new Error(`exercício sem apoio: ${ex.id}`);
    }
  }
  return m as WrittenModule;
}

// Os módulos novos (defineModule) entram depois dos escritos na v1 e antes dos planejados.
export const MODULOS_NODE: Module[] = [...ESCRITOS.map(asWritten), m15, ...PLANEJADOS_NODE];
