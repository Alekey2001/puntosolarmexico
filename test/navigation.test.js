import assert from 'node:assert/strict';
import { test } from 'node:test';
import { navigateLink, scrollToLocation } from '../src/web/navigation.js';

test('enlaces desde páginas legales cambian de ruta y desplazan al destino después del render', () => {
  const previousWindow = globalThis.window;
  const previousDocument = globalThis.document;
  const previousEvent = globalThis.PopStateEvent;
  let url;
  let eventType;
  let scrolled;
  let prevented = false;
  globalThis.PopStateEvent = class { constructor(type) { this.type = type; } };
  globalThis.window = {
    history: { pushState: (_state, _title, href) => { url = href; } },
    dispatchEvent: (event) => { eventType = event.type; },
    location: { hash: '#cotizador' },
    matchMedia: () => ({ matches: false }),
    scrollTo: (options) => { scrolled = options; },
  };
  globalThis.document = { getElementById: (id) => id === 'cotizador' ? { scrollIntoView: (options) => { scrolled = options; } } : null };
  try {
    const event = { button: 0, currentTarget: { getAttribute: () => '/#cotizador' }, preventDefault: () => { prevented = true; } };
    navigateLink(event);
    assert.equal(url, '/#cotizador');
    assert.equal(eventType, 'popstate');
    assert.equal(prevented, true);
    assert.equal(scrolled, undefined);
    scrollToLocation();
    assert.deepEqual(scrolled, { behavior: 'smooth', block: 'start' });
    url = undefined;
    navigateLink({ ...event, ctrlKey: true });
    assert.equal(url, undefined);
    window.matchMedia = () => ({ matches: true });
    scrollToLocation();
    assert.equal(scrolled.behavior, 'instant');
    window.location.hash = '';
    scrollToLocation();
    assert.deepEqual(scrolled, { top: 0, behavior: 'instant' });
  } finally {
    if (previousWindow === undefined) delete globalThis.window; else globalThis.window = previousWindow;
    if (previousDocument === undefined) delete globalThis.document; else globalThis.document = previousDocument;
    if (previousEvent === undefined) delete globalThis.PopStateEvent; else globalThis.PopStateEvent = previousEvent;
  }
});
