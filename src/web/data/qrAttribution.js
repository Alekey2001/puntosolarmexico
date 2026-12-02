const key = 'puntosolar.origen.qr';
export function captureQrAttribution() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has('utm_source') || params.has('utm_medium')) {
      if (params.get('utm_source') === 'qr' && params.get('utm_medium') === 'impreso') sessionStorage.setItem(key, 'impreso');
      else sessionStorage.removeItem(key);
    }
  } catch { /* La captura directa sigue funcionando sin almacenamiento. */ }
}
export function applyQrAttribution(payload) {
  if (typeof window === 'undefined') return;
  captureQrAttribution();
  let fromQr = false;
  try { fromQr = sessionStorage.getItem(key) === 'impreso'; } catch {}
  const params = new URLSearchParams(window.location.search);
  if (fromQr || (params.get('utm_source') === 'qr' && params.get('utm_medium') === 'impreso')) {
    payload.set('utm_source', 'qr'); payload.set('utm_medium', 'impreso');
  }
}
