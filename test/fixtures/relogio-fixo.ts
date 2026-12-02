// Pré-carregado no servidor dos testes (node --import, em test/server.test.ts): `new Date()` sem argumentos e
// `Date.now()` devolvem sempre o mesmo instante. Assim toda cópia progress.antes-<data>.json disputa o mesmo
// nome e o caminho EEXIST → sufixo -1, -2… do server.js é exercitado sempre, não só quando duas caem no mesmo ms.
const FIXO = Date.parse('2026-12-02T12:00:00.000Z');
const Real = Date;

globalThis.Date = new Proxy(Real, {
  construct: (alvo, args, novoAlvo) => Reflect.construct(alvo, args.length ? args : [FIXO], novoAlvo),
  get: (alvo, chave, receptor) => (chave === 'now' ? () => FIXO : Reflect.get(alvo, chave, receptor)),
});
