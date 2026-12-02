import QRCode from 'qrcode';

export const qrStyles = { principal: { label: 'Azul y sol', accent: '#f48020' }, azul: { label: 'Monocromático azul', accent: '#172d5b' }, eco: { label: 'Azul y eco', accent: '#4a8b2c' } };
export function qrDestination(value, campaign = false) {
  let url;
  try { url = new URL(value.trim()); } catch { throw new Error('Escribe una URL completa, por ejemplo https://puntosolarmexico.com.'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Usa una URL HTTP o HTTPS sin credenciales.');
  if (campaign) { url.searchParams.set('utm_source', 'qr'); url.searchParams.set('utm_medium', 'impreso'); }
  if (new TextEncoder().encode(url.href).length > 500) throw new Error('Usa una URL de hasta 500 bytes para facilitar la lectura del QR impreso.');
  return url.href;
}
export function qrSvg(destination, style, logoData) {
  if (!Object.hasOwn(qrStyles, style)) throw new Error('Estilo de QR inválido.');
  if (!/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(logoData)) throw new Error('No se pudo cargar el logotipo corporativo.');
  const qr = QRCode.create(destination, { errorCorrectionLevel: 'H' });
  const size = qr.modules.size, quiet = 4, total = size + quiet * 2;
  const dark = [], accent = [];
  const finders = [[0, 0], [0, size - 7], [size - 7, 0]];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (!qr.modules.get(y, x)) continue;
    const outer = finders.some(([fy, fx]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7 && (x === fx || x === fx + 6 || y === fy || y === fy + 6));
    (outer ? accent : dark).push(`M${x + quiet} ${y + quiet}h1v1h-1z`);
  }
  // Ocupación central pequeña; conservar cuatro módulos blancos de margen exterior.
  const box = Math.max(5, Math.floor(size * .15)), position = (total - box) / 2, inset = .7;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="1200" viewBox="0 0 ${total} ${total}" role="img"><title>Código QR de Punto Solar México</title><rect width="${total}" height="${total}" fill="#fff"/><g shape-rendering="crispEdges"><path fill="#172d5b" d="${dark.join('')}"/><path fill="${qrStyles[style].accent}" d="${accent.join('')}"/></g><rect x="${position}" y="${position}" width="${box}" height="${box}" rx=".8" fill="#fff"/><image x="${position + inset}" y="${position + inset}" width="${box - inset * 2}" height="${box - inset * 2}" preserveAspectRatio="xMidYMid meet" xlink:href="${logoData}"/></svg>`;
}
