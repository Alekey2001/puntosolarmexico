export async function authRequest(endpoint, data) {
  const response = await fetch(`/api/${endpoint}.php`, {
    method: data === undefined ? 'GET' : 'POST', credentials: 'include', cache: 'no-store',
    ...(data === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
  });
  let result;
  try { result = await response.json(); }
  catch { throw new Error('El servicio de autenticación no está disponible.'); }
  if (endpoint === 'me' && response.status === 401) return null;
  if (!response.ok || result.ok !== true) throw new Error(result.message || 'No se pudo completar la solicitud.');
  if (endpoint !== 'logout' && !['ti_editor', 'admin'].includes(result.usuario?.rol)) throw new Error('La sesión no tiene un rol autorizado.');
  return result.usuario ?? null;
}

export const canEditTechnical = (usuario) => usuario?.rol === 'ti_editor';
