export const INTERVALO_CONECTADO_MS = 60000;
export const INTERVALO_QR_MS = 4000;
export const INTERVALO_CONECTANDO_MS = 8000;

export const obtenerEstadoWhatsApp = async (api, { silent = false } = {}) => {
  try {
    const res = await api.get('whatsapp/estado');
    if (!res?.success) return { ok: false, estado: res };
    return { ok: true, estado: res };
  } catch {
    return { ok: false, estado: { success: false, error: 'No se pudo consultar el estado de WhatsApp.' } };
  }
};

export const intervaloSugeridoMs = (estado) => {
  const datos = estado?.datos || {};
  if (datos.needsQr) return INTERVALO_QR_MS;
  if (datos.connected) return INTERVALO_CONECTADO_MS;
  return INTERVALO_CONECTANDO_MS;
};
