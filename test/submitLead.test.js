import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEAD_ENDPOINT, submitLead } from '../src/web/data/submitLead.js';

test('envía FormData intacto al PHP y admite confirmaciones JSON, texto y HTML', async (t) => {
  const payload = new FormData();
  payload.set('nombre', 'Prueba');
  payload.set('recibo', new Blob(['recibo'], { type: 'application/pdf' }), 'recibo.pdf');
  for (const [body, contentType] of [
    ['{"success":true,"message":"Solicitud recibida"}', 'application/json'],
    ['Correo enviado correctamente', 'text/plain'],
    ['<html><body><p>Solicitud enviada</p></body></html>', 'text/html'],
  ]) {
    const mock = t.mock.method(globalThis, 'fetch', async (url, options) => {
      assert.equal(url, '/enviar-correo.php');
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
  for (const [body, status, contentType] of [
    ['{"success":false,"message":"Datos inválidos"}', 200, 'application/json'],
    ['{"success":true}', 500, 'application/json'],
    ['<html>Error de servidor</html>', 500, 'text/html'],
    ['No encontrado', 404, 'text/plain'],
    ['{"success":', 200, 'application/json'],
    ['<html><body><div id="root"></div></body></html>', 200, 'text/html'],
  ]) {
    const mock = t.mock.method(globalThis, 'fetch', async () => new Response(body, {
      status, headers: { 'Content-Type': contentType },
    }));
    assert.equal((await submitLead(new FormData())).success, false);
    mock.mock.restore();
  }
});

test('propaga fallos de red al mensaje de conexión de los formularios', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch'); });
  await assert.rejects(submitLead(new FormData()), /Failed to fetch/);
});
