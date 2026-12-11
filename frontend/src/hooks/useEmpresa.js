import { useEffect, useState } from 'react';
import { API_URL } from '../utils/api';

let cache = null;
let inflight = null;

const URL_EMPRESA = `${API_URL}empresa`;

function cargarEmpresa(forzar = false) {
  if (!forzar && cache) return Promise.resolve(cache);
  if (!inflight) {
    inflight = fetch(URL_EMPRESA)
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && d.datos) cache = d.datos;
        return cache;
      })
      .catch(() => null)
      .finally(() => { inflight = null; });
  }
  return inflight;
}

export function useEmpresa() {
  const [empresa, setEmpresa] = useState(cache);

  useEffect(() => {
    let vivo = true;
    const sync = (forzar = false) => {
      cargarEmpresa(forzar).then((d) => { if (vivo && d) setEmpresa(d); });
    };
    sync(false);
    const intervalo = setInterval(() => sync(true), 30000);
    const alVolver = () => { if (document.visibilityState === 'visible') sync(true); };
    window.addEventListener('visibilitychange', alVolver);
    window.addEventListener('focus', alVolver);
    return () => {
      vivo = false;
      clearInterval(intervalo);
      window.removeEventListener('visibilitychange', alVolver);
      window.removeEventListener('focus', alVolver);
    };
  }, []);

  return empresa;
}

export function nombreEmpresa(empresa) {
  return empresa?.nombre_comercial || empresa?.razon_social || 'Empresa';
}
