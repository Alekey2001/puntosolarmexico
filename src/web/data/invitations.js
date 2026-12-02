export async function invitationRequest(endpoint, { data, token, signal } = {}) {
  const query = token === undefined ? '' : `?token=${encodeURIComponent(token)}`;
  const response = await fetch(`/api/${endpoint}.php${query}`, {
    method: data === undefined ? 'GET' : 'POST', credentials: 'same-origin', cache: 'no-store', signal,
    ...(data === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
  });
  let result;
  try { result = await response.json(); }
  catch { throw new Error('El servicio no está disponible. Intenta nuevamente más tarde.'); }
  if (!response.ok || result.ok !== true) {
    const error = new Error(result.message || 'No se pudo completar la solicitud.');
    error.status = response.status;
    throw error;
  }
  return result;
}
