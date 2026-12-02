import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crmRequest, prospectCsv, stages, quoteStates } from '../src/web/data/crm.js';

test('CRM consulta filtros codificados, no usa caché y conserva sesión', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/crm-prospectos.php?etapa=nuevo&q=Solar+%26+M%C3%A9xico&pagina=2');
    assert.equal(options.credentials, 'same-origin'); assert.equal(options.cache, 'no-store');
    return Response.json({ ok: true, prospectos: [], total: 0 });
  });
  assert.deepEqual((await crmRequest('prospectos', { params: { etapa: 'nuevo', q: 'Solar & México', pagina: 2 } })).prospectos, []);
});

test('CRM envía cambios por PATCH y propaga errores para mantener abierto el formulario', async (t) => {
  const data = { id: 12, etapa: 'descartado', motivo_descarte: 'Presupuesto' };
  const mock = t.mock.method(globalThis, 'fetch', async (_url, options) => {
    assert.equal(options.method, 'PATCH'); assert.deepEqual(JSON.parse(options.body), data);
    return Response.json({ ok: true });
  });
  await crmRequest('prospectos', { method: 'PATCH', data });
  mock.mock.mockImplementation(async () => Response.json({ ok: false, message: 'Requiere motivo' }, { status: 422 }));
  await assert.rejects(crmRequest('prospectos'), { status: 422, message: 'Requiere motivo' });
  mock.mock.mockImplementation(async () => Response.json({ ok: false }, { status: 401 }));
  await assert.rejects(crmRequest('resumen'), { status: 401, message: 'Tu sesión venció. Inicia sesión nuevamente.' });
  mock.mock.mockImplementation(async () => new Response('<html>Fallback</html>'));
  await assert.rejects(crmRequest('resumen'), /servicio del CRM no está disponible/);
});

test('CSV utiliza los campos reales y neutraliza fórmulas, comillas y saltos de línea', () => {
  const csv = prospectCsv([{ folio: 'PSM-2026-0001', nombre: '=1+1', empresa: 'Solar, "Centro"', correo: 'test@example.test', etapa: 'nuevo' }]);
  assert.ok(csv.startsWith('\uFEFF')); assert.ok(csv.includes('"\'=1+1"')); assert.ok(csv.includes('"Solar, ""Centro"""'));
  assert.ok(csv.includes('PSM-2026-0001')); assert.equal(prospectCsv([]).split('\r\n').length, 1);
  assert.equal(Object.keys(stages).length, 6); assert.equal(Object.keys(quoteStates).length, 5);
});
