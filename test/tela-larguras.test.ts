// A conta dos botões de largura da prévia (tela e exemplo com prévia): a largura do iframe e quanto ele encolhe.
import { test } from 'node:test';
import { deepStrictEqual as eq } from 'node:assert/strict';
import { TELA_ALTURA } from '../src/tela/documento.ts';
import { enquadrar, LARGURAS } from '../src/tela/larguras.ts';

test('os botões: Ajustar, 390, 768 e 1024', () => eq([...LARGURAS], ['ajustar', 390, 768, 1024]));

test('Ajustar: o iframe ocupa a caixa, sem escala, e a medida é a largura da caixa', () => {
  eq(enquadrar('ajustar', 612.4), { escala: 1, frame: { width: '100%', height: TELA_ALTURA }, alturaCaixa: TELA_ALTURA, pct: '', medida: '612 px' });
  // a caixa ainda sem medida: nada para mostrar
  eq(enquadrar('ajustar', 0).medida, '');
});

test('largura que cabe: tamanho real, centralizada', () => {
  eq(enquadrar(390, 700), {
    escala: 1, frame: { width: 390, height: TELA_ALTURA, transform: undefined, marginInline: 'auto' }, alturaCaixa: TELA_ALTURA, pct: '', medida: '390 px',
  });
});

test('largura que não cabe: encolhe por transform, e a caixa acompanha a altura', () => {
  eq(enquadrar(1024, 512), {
    escala: 0.5, frame: { width: 1024, height: TELA_ALTURA, transform: 'scale(0.5)', marginInline: 0 }, alturaCaixa: TELA_ALTURA / 2, pct: ' · 50%', medida: '1024 px · 50%',
  });
});

test('caixa ainda sem medida: sem escala', () => eq(enquadrar(768, 0).escala, 1));
