import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEAD_ENDPOINT, submitLead } from '../src/web/data/submitLead.js';

test('envía FormData intacto al PHP y acepta HTTP 200 con confirmación JSON', async (t) => {
  const payload = new FormData();
  payload.set('nombre', 'Prueba');
  payload.set('recibo', new Blob(['recibo'], { type: 'application/pdf' }), 'recibo.pdf');
  for (const [body, contentType] of [
    ['{"success":true,"message":"Solicitud recibida"}', 'application/json'],
  ]) {
    const mock = t.mock.method(globalThis, 'fetch', async (url, options) => {
      assert.equal(url, '/api/enviar-correo.php');
      assert.equal(url, LEAD_ENDPOINT);
      assert.equal(options.method, 'POST');
      assert.equal(options.body, payload);
      assert.equal(options.headers, undefined); // El navegador define el boundary.
      return new Response(body, { headers: { 'Content-Type': contentType } });
    });
    const result = await submitLead(payload);
    assert.equal(result.success, true);
    assert.ok(result.message);
    assert.ok(!result.message.includes('<html>'));
    mock.mock.restore();
  }
});

test('no confirma errores HTTP, rechazos JSON, JSON truncado ni fallback de React', async (t) => {
  const errors = t.mock.method(console, 'error', () => {});
  for (const [body, status, contentType] of [
    ['{"success":false,"message":"Datos inválidos"}', 200, 'application/json'],
    ['{"success":true}', 500, 'application/json'],
    ['{"success":true}', 201, 'application/json'],
    [null, 204, 'application/json'],
    ['Correo enviado correctamente', 200, 'text/plain'],
    ['<html><p>Solicitud enviada</p></html>', 200, 'text/html'],
    ['<html>Error de servidor</html>', 500, 'text/html'],
    ['No encontrado', 404, 'text/plain'],
    ['{"success":', 200, 'application/json'],
    ['<html><body><div id="root"></div></body></html>', 200, 'text/html'],
  ]) {
    const mock = t.mock.method(globalThis, 'fetch', async () => new Response(body, {
      status, headers: { 'Content-Type': contentType },
    }));
    const before = errors.mock.callCount();
    const result = await submitLead(new FormData());
    assert.equal(result.success, false);
    assert.ok(result.message);
    if (body !== '{"success":false,"message":"Datos inválidos"}') {
      assert.equal(errors.mock.callCount(), before + 1);
      assert.equal(errors.mock.calls.at(-1).arguments[1], status);
    }
    mock.mock.restore();
  }
});

test('propaga fallos de red al mensaje de conexión de los formularios', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch'); });
  await assert.rejects(submitLead(new FormData()), /Failed to fetch/);
});
