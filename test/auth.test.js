import { test } from 'node:test';
import assert from 'node:assert/strict';
import { authRequest, canEditTechnical } from '../src/web/data/auth.js';

test('sesión usa cookies, reconoce roles y no acepta errores como autenticación', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/login.php');
    assert.equal(options.credentials, 'include');
    assert.equal(options.method, 'POST');
    return new Response(JSON.stringify({ok:true, usuario:{id:1, rol:'ti_editor'}}));
  });
  const user = await authRequest('login', {correo:'ti@example.com', password:'synthetic'});
  assert.equal(canEditTechnical(user), true);
  assert.equal(canEditTechnical({rol:'admin'}), false);
  assert.equal(canEditTechnical(null), false);
});

test('sesión expirada, JSON inválido y rol desconocido no abren el panel', async (t) => {
  const mock = t.mock.method(globalThis, 'fetch', async () => new Response('{"ok":false,"authenticated":false}', {status:401}));
  assert.equal(await authRequest('me'), null);
  mock.mock.mockImplementation(async () => new Response('<html>Fallback</html>'));
  await assert.rejects(authRequest('me'), /no está disponible/);
  mock.mock.mockImplementation(async () => new Response('{"ok":true,"usuario":{"rol":"otro"}}'));
  await assert.rejects(authRequest('me'), /rol autorizado/);
  mock.mock.mockImplementation(async () => new Response('{"ok":false,"message":"Credenciales incorrectas"}',{status:401}));
  await assert.rejects(authRequest('login',{}), /Credenciales incorrectas/);
});
