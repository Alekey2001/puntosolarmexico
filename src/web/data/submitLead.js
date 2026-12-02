import { applyQrAttribution } from './qrAttribution.js';

export const LEAD_ENDPOINT = '/api/enviar-correo.php';

export async function submitLead(payload) {
  applyQrAttribution(payload);
  const response = await fetch(LEAD_ENDPOINT, { method: 'POST', body: payload });
  const failure = { success: false, message: 'No se pudo confirmar el envío. Intenta nuevamente más tarde.' };
  if (response.status !== 200) {
    console.error('Error al enviar solicitud: HTTP', response.status);
    return failure;
  }
  let result;
  try {
    result = await response.json();
  } catch {
    console.error('Respuesta JSON inválida al enviar solicitud: HTTP', response.status);
    return failure;
  }

  if (result?.success !== true) {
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
