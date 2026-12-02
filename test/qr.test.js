import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { qrDestination, qrSvg } from '../src/web/data/qr.js';
import { applyQrAttribution, captureQrAttribution } from '../src/web/data/qrAttribution.js';

test('QR conserva parámetros y fragmento, reemplaza UTM y valida URL', () => {
  assert.equal(qrDestination('https://puntosolarmexico.com/residencial?x=1&utm_source=old#cotizador', true), 'https://puntosolarmexico.com/residencial?x=1&utm_source=qr&utm_medium=impreso#cotizador');
  for (const url of ['javascript:alert(1)', 'data:text/html,test', 'https://user:pass@example.com', 'incorrecto']) assert.throws(() => qrDestination(url));
  assert.throws(() => qrDestination('https://example.com/' + 'a'.repeat(500)));
});
test('SVG exporta QR vectorial autónomo, dimensiones y logo sin recursos externos', () => {
  const logo = 'data:image/webp;base64,' + readFileSync('public/brand/punto-solar-mexico.webp').toString('base64');
  for (const style of ['principal', 'azul', 'eco']) {
    const svg = qrSvg(qrDestination('https://puntosolarmexico.com', true), style, logo);
    assert.match(svg, /width="1200" height="1200"/); assert.ok(svg.includes(logo)); assert.match(svg, /<path/);
    assert.doesNotMatch(svg, /href="https:/);
  }
});
test('la atribución QR persiste al navegar y cambia ante otra campaña explícita', (t) => {
  const data = new Map();
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'window', { configurable: true, writable: true, value: undefined });
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, writable: true, value: undefined });
  t.after(() => { if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow); else delete globalThis.window; if (originalStorage) Object.defineProperty(globalThis, 'sessionStorage', originalStorage); else delete globalThis.sessionStorage; });
  t.mock.property(globalThis, 'window', { location: { search: '?utm_source=qr&utm_medium=impreso' } });
  t.mock.property(globalThis, 'sessionStorage', { getItem: (key) => data.get(key), setItem: (key, value) => data.set(key, value), removeItem: (key) => data.delete(key) });
  captureQrAttribution(); window.location.search = '';
  const payload = new FormData(); applyQrAttribution(payload);
  assert.equal(payload.get('utm_source'), 'qr'); assert.equal(payload.get('utm_medium'), 'impreso');
  window.location.search = '?utm_source=otra'; const other = new FormData(); applyQrAttribution(other); assert.equal(other.get('utm_source'), null);
});
