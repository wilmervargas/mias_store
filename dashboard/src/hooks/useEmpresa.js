import { useEffect, useState } from 'react';
import { api } from '../services/api';

// Cache compartida de la empresa: una sola peticion para todo el dashboard.
let cache = null;
let inflight = null;
const listeners = new Set();

function notificar() {
  listeners.forEach((fn) => fn(cache));
}

export function getEmpresa(force = false) {
  if (cache && !force) return Promise.resolve(cache);
  if (!inflight) {
    inflight = api.get('empresa')
      .then((r) => {
        cache = r?.success ? (r.datos || {}) : {};
        return cache;
      })
      .catch(() => (cache = cache || {}))
      .finally(() => { inflight = null; });
  }
  return inflight;
}

/** Refresca la empresa y avisa a todos los componentes suscritos. */
export function invalidarEmpresa() {
  cache = null;
  return getEmpresa(true).then((datos) => {
    notificar();
    return datos;
  });
}

export function useEmpresa() {
  const [empresa, setEmpresa] = useState(cache);

  useEffect(() => {
    let vivo = true;
    const aplicar = (datos) => { if (vivo) setEmpresa(datos); };

    getEmpresa().then(aplicar);

    const alActualizar = () => { getEmpresa(true).then(aplicar); };
    window.addEventListener('mias:empresa-actualizada', alActualizar);
    listeners.add(aplicar);

    return () => {
      vivo = false;
      window.removeEventListener('mias:empresa-actualizada', alActualizar);
      listeners.delete(aplicar);
    };
  }, []);

  return empresa;
}
