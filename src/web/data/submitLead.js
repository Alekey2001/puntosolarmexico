// .htaccess resuelve esta URL al PHP existente en public_html/api/.
export const LEAD_ENDPOINT = '/enviar-correo.php';

export async function submitLead(payload) {
  const response = await fetch(LEAD_ENDPOINT, { method: 'POST', body: payload });
  const body = await response.text();
  let result;
  try {
    result = JSON.parse(body);
  } catch {
    // Hostinger también puede confirmar el envío mediante texto o HTML.
    // Una respuesta JSON incompleta o el shell de React no confirman un envío.
    if (response.headers.get('content-type')?.includes('application/json')
      || /<div\b[^>]*\bid\s*=\s*["']root["']/i.test(body)) {
      return { success: false, message: 'El servidor no confirmó el envío. Intenta nuevamente más tarde.' };
    }
  }

  if (!response.ok || (result !== undefined && result?.success !== true)) {
    return {
      success: false,
      message: typeof result?.message === 'string' && result.message.trim()
        ? result.message : 'No se pudo enviar la solicitud. Intenta nuevamente.',
    };
  }

  return {
    success: true,
    message: typeof result?.message === 'string' && result.message.trim()
      ? result.message : 'Tu solicitud fue enviada. Pronto nos pondremos en contacto contigo.',
  };
}
