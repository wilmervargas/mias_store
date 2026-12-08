export const API_HOST = typeof window !== 'undefined' && window.location?.hostname ? window.location.hostname : 'localhost';
export const API_BASE = `http://${API_HOST.includes(':') ? `[${API_HOST}]` : API_HOST}:8000`;
export const API_URL = `${API_BASE}/index.php?url=`;

// Placeholder local (sin internet) para productos sin foto.
export const IMAGEN_SIN_FOTO = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750"><rect width="100%" height="100%" fill="%23f5f2f4"/><rect x="20" y="20" width="560" height="710" fill="none" stroke="%23d6cdd2" stroke-width="4"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2396878e" font-size="30" font-family="Segoe UI, Arial">Sin foto</text></svg>';

/**
 * Convierte el valor de imagen que entrega la API (nombre de archivo, ruta o
 * URL completa) en una URL lista para <img>.
 */
export const imagenProductoUrl = (imagen) => {
  if (!imagen) return '';
  const valor = String(imagen).trim();
  if (!valor) return '';
  if (/^(?:https?:|data:)/i.test(valor)) return valor;
  return `${API_BASE}/imagenes/${valor.replace(/^\/+/, '').replace(/^imagenes\//i, '')}`;
};

// Identifica las peticiones de la tienda. El backend usa este encabezado para
// asignar una cookie de sesión propia y distinta a la del dashboard, de modo
// que iniciar/cerrar sesión aquí no afecte al panel administrativo.
const CABECERAS_APP = { 'X-App': 'tienda' };

const leerRespuesta = async (res) => {
  const texto = await res.text();
  try { return JSON.parse(texto); } catch { return { success: false, error: `Respuesta inválida (HTTP ${res.status})` }; }
};

export const api = {
  get: async (recurso, params = '') => {
    try {
      const res = await fetch(`${API_URL}${recurso}${params ? '&' + params : ''}`, { credentials: 'include', headers: CABECERAS_APP });
      return await leerRespuesta(res);
    } catch { return { success: false, error: 'No se pudo conectar con el servidor.' }; }
  },
  post: async (recurso, datos) => {
    try {
      const res = await fetch(`${API_URL}${recurso}`, {
        method: 'POST',
        credentials: 'include',
        headers: { ...CABECERAS_APP, 'Content-Type': 'application/json' },
        body: JSON.stringify(datos ?? {}),
      });
      return await leerRespuesta(res);
    } catch { return { success: false, error: 'No se pudo conectar con el servidor.' }; }
  },
  postForm: async (recurso, formData) => {
    try {
      const res = await fetch(`${API_URL}${recurso}`, {
        method: 'POST',
        credentials: 'include',
        headers: CABECERAS_APP,
        body: formData,
      });
      return await leerRespuesta(res);
    } catch { return { success: false, error: 'No se pudo conectar con el servidor.' }; }
  },
  put: async (recurso, idOrDatos, datos) => {
    try {
      let url = `${API_URL}${recurso}`;
      let payload = idOrDatos;
      if (datos !== undefined && (typeof idOrDatos === 'number' || typeof idOrDatos === 'string')) {
        url = `${API_URL}${recurso}/${idOrDatos}`;
        payload = datos;
      }
      const res = await fetch(url, {
        method: 'PUT',
        credentials: 'include',
        headers: { ...CABECERAS_APP, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload ?? {}),
      });
      return await leerRespuesta(res);
    } catch { return { success: false, error: 'No se pudo conectar con el servidor.' }; }
  },
  delete: async (recurso, id) => {
    try {
      const sufijo = id !== undefined && id !== null ? `/${id}` : '';
      const res = await fetch(`${API_URL}${recurso}${sufijo}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: CABECERAS_APP,
      });
      return await leerRespuesta(res);
    } catch { return { success: false, error: 'No se pudo conectar con el servidor.' }; }
  },
};
