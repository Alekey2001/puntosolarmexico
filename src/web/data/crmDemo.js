export const SESSION_KEY = 'puntosolar.crm.demo.session.v1';
export const LEADS_KEY = 'puntosolar.crm.demo.leads.v1';
export const DEMO_EMAIL = 'administracion@puntosolarmexico.com';
export const DEMO_PASSWORD = 'PuntoSolar2026!';
export const clientTypes = ['Residencial DAC', 'Comercial PDBT', 'Industrial GDMTO'];
export const leadStates = ['Nuevo', 'Contactado', 'Cotizando', 'Cerrado'];

export function seedLeads(now = new Date()) {
  return [
    ['Arq. Rodrigo Silva', 'Guadalajara, Jalisco', 0, 'Hogar Sin CFE', 'Respondió', 'Cotizando', 0],
    ['Dra. Patricia Mendoza', 'Colima, Colima', 0, 'Hogar Sin CFE', 'Enviado', 'Contactado', 0],
    ['Ferretería El Sol S.A.', 'Zapopan, Jalisco', 1, 'PyMEs Solares', 'Abierto', 'Contactado', 2],
    ['Ing. Fernando Morales', 'Manzanillo, Colima', 2, 'Industria Limpia', 'Respondió', 'Cerrado', 5],
    ['Restaurante Las Palmas', 'Puerto Vallarta, Jalisco', 1, 'PyMEs Solares', 'Pendiente', 'Nuevo', 12],
  ].map(([name, location, type, campaign, mailStatus, status, days], index) => {
    const date = new Date(now);
    date.setDate(date.getDate() - days);
    return { id: `demo-${index}`, name, location, type: clientTypes[type], campaign, mailStatus, status, createdAt: date.toISOString(), email: `prospecto${index + 1}@example.com`, phone: '', notes: 'Registro de demostración; sin envío real de correos.' };
  });
}

export function filterLeads(leads, period, type, now = new Date()) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (period === 'week') start.setDate(start.getDate() - (start.getDay() + 6) % 7);
  if (period === 'month') start.setDate(start.getDate() - 29);
  return leads.filter((lead) => new Date(lead.createdAt) >= start && new Date(lead.createdAt) <= now && (type === 'all' || lead.type === type));
}

export function leadsCsv(leads) {
  const columns = [['Prospecto', 'name'], ['Ubicación', 'location'], ['Correo', 'email'], ['Teléfono', 'phone'], ['Tipo de cliente', 'type'], ['Campaña Meta Ads', 'campaign'], ['Estado correo IA', 'mailStatus'], ['Estado', 'status'], ['Fecha', 'createdAt']];
  const escape = (value) => {
    let text = String(value ?? '');
    if (/^[\s]*[=+@-]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  };
  return '\uFEFF' + [columns.map(([label]) => label), ...leads.map((lead) => columns.map(([, key]) => lead[key]))].map((row) => row.map(escape).join(',')).join('\r\n');
}

export function readStored(key, fallback, persistent = true) {
  try { return JSON.parse((persistent ? localStorage : sessionStorage).getItem(key)) ?? fallback; }
  catch { return fallback; }
}

export function hasSession() {
  return [readStored(SESSION_KEY, null), readStored(SESSION_KEY, null, false)].some((session) => session?.email === DEMO_EMAIL && session.expires > Date.now());
}
