import { test } from 'node:test';
import assert from 'node:assert/strict';
import { invitationRequest } from '../src/web/data/invitations.js';

test('validación envía el token codificado y acepta los datos públicos sin sesión', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/activar-cuenta.php?token=a%26b');
    assert.equal(options.method, 'GET');
    assert.equal(options.cache, 'no-store');
    return Response.json({ ok: true, nombre: 'Invitada', correo: 'test@example.com', rol: 'admin' });
  });
  assert.equal((await invitationRequest('activar-cuenta', { token: 'a&b' })).nombre, 'Invitada');
});

test('activación usa JSON por POST y admite respuesta sin usuario', async (t) => {
  const data = { token: 'a'.repeat(64), password: 'contraseña de prueba' };
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/activar-cuenta.php');
    assert.equal(options.method, 'POST');
    assert.deepEqual(JSON.parse(options.body), data);
    return Response.json({ ok: true });
  });
  assert.deepEqual(await invitationRequest('activar-cuenta', { data }), { ok: true });
});

test('distingue enlace inválido de caída del servicio y rechaza errores HTTP', async (t) => {
  const mock = t.mock.method(globalThis, 'fetch', async () => Response.json({ ok: false, message: 'Enlace caducado' }, { status: 400 }));
  await assert.rejects(invitationRequest('activar-cuenta', { token: 'a' }), { status: 400, message: 'Enlace caducado' });
  mock.mock.mockImplementation(async () => new Response('<html>Error del servidor</html>', { status: 502 }));
  await assert.rejects(invitationRequest('activar-cuenta'), /servicio no está disponible/);
  mock.mock.mockImplementation(async () => Response.json({ ok: false, message: 'Sin permisos' }, { status: 403 }));
  await assert.rejects(invitationRequest('invitar-usuario', { data: {} }), { status: 403 });
});
