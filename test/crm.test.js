import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterLeads, leadsCsv, seedLeads, hasSession, SESSION_KEY, DEMO_EMAIL } from '../src/web/data/crmDemo.js';

test('periodo y tipo filtran los prospectos sin incluir fechas futuras', () => {
  const now = new Date(2026, 10, 28, 12);
  const leads = seedLeads(now);
  assert.equal(filterLeads(leads, 'today', 'all', now).length, 2);
  assert.equal(filterLeads(leads, 'week', 'all', now).length, 4);
  assert.equal(filterLeads(leads, 'month', 'all', now).length, 5);
  assert.equal(filterLeads(leads, 'month', 'Comercial PDBT', now).length, 2);
  assert.equal(filterLeads(leads, 'today', 'Industrial GDMTO', now).length, 0);
  const future = { ...leads[0], createdAt: new Date(now.getTime() + 86400000).toISOString() };
  assert.equal(filterLeads([future], 'month', 'all', now).length, 0);
});

test('CSV exporta solo la selección y escapa comillas y fórmulas', () => {
  const now = new Date(2026, 10, 28, 12);
  const leads = seedLeads(now);
  const csv = leadsCsv(filterLeads(leads, 'today', 'all', now));
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('Arq. Rodrigo Silva'));
  assert.ok(!csv.includes('Ferretería El Sol'));
  const escaped = leadsCsv([{ ...leads[0], name: '=1+1', location: 'Colima, "Centro"' }]);
  assert.ok(escaped.includes('"\'=1+1"'));
  assert.ok(escaped.includes('"Colima, ""Centro"""'));
  assert.equal(leadsCsv([]).split('\r\n').length, 1);
});

test('sesión demo requiere correo y vigencia y tolera almacenamiento no disponible', () => {
  const originalLocal = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const originalSession = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  let value = null;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (key) => key === SESSION_KEY ? value : null } });
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: { getItem: () => null } });
  try {
    assert.equal(hasSession(), false);
    value = JSON.stringify({ email: DEMO_EMAIL, expires: Date.now() + 60000 });
    assert.equal(hasSession(), true);
    value = JSON.stringify({ email: DEMO_EMAIL, expires: Date.now() - 1 });
    assert.equal(hasSession(), false);
    value = 'invalid JSON';
    assert.equal(hasSession(), false);
  } finally {
    if (originalLocal) Object.defineProperty(globalThis, 'localStorage', originalLocal); else delete globalThis.localStorage;
    if (originalSession) Object.defineProperty(globalThis, 'sessionStorage', originalSession); else delete globalThis.sessionStorage;
  }
});
