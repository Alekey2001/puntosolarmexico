export const stages = { nuevo: 'Nuevo', contactado: 'Contactado', cotizado: 'Cotizado', negociacion: 'Negociación', ganado: 'Ganado', descartado: 'Descartado' };
export const projectTypes = { residencial: 'Residencial', comercial: 'Comercial', industrial: 'Industrial', otro: 'Otro' };
export const quoteStates = { borrador: 'Borrador', enviada: 'Enviada', aceptada: 'Aceptada', rechazada: 'Rechazada', vencida: 'Vencida' };
export const money = (value) => Number(value || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
// MySQL entrega la hora local del servidor sin zona: no reinterpretarla como UTC.
export const dateLabel = (value) => value ? String(value).replace('T', ' ').slice(0, 16) : 'Sin registrar';
export const inputClass = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-primary focus:outline-accent';
export const orangeClass = 'rounded-lg bg-accent px-4 py-2.5 font-bold text-primary transition-colors hover:bg-accent/90 disabled:opacity-50';
export async function crmRequest(endpoint, { method = 'GET', data, params = {}, signal } = {}) {
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== undefined && value !== '')).toString();
  const response = await fetch(`/api/crm-${endpoint}.php${query ? `?${query}` : ''}`, {
    method, credentials: 'same-origin', cache: 'no-store', signal,
    ...(data === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
  });
  let result;
  try { result = await response.json(); } catch { throw new Error('El servicio del CRM no está disponible. Intenta nuevamente.'); }
  if (!response.ok || result.ok !== true) {
    const error = new Error(response.status === 401 ? 'Tu sesión venció. Inicia sesión nuevamente.' : result.message || 'No se pudo completar la operación.');
    error.status = response.status; throw error;
  }
  return result;
}
export function prospectCsv(rows) {
  const columns = { folio: 'Folio', nombre: 'Nombre', empresa: 'Empresa', correo: 'Correo', telefono: 'Teléfono', tipo_proyecto: 'Tipo', ciudad_estado: 'Ciudad y estado', origen: 'Origen', etapa: 'Etapa', motivo_descarte: 'Motivo de descarte', creado_en: 'Fecha' };
  const escape = (value) => { let text = String(value ?? ''); if (/^\s*[=+@-]/.test(text)) text = `'${text}`; return `"${text.replaceAll('"', '""')}"`; };
  return '\uFEFF' + [Object.values(columns), ...rows.map((row) => Object.keys(columns).map((key) => row[key]))].map((row) => row.map(escape).join(',')).join('\r\n');
}
