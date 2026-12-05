import { useEffect, useState } from 'react';
import { API_URL } from '../utils/api';

let cache = null;
let inflight = null;

const URL_EMPRESA = `${API_URL}empresa`;

function cargarEmpresa() {
  if (cache) return Promise.resolve(cache);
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
    cargarEmpresa().then((d) => { if (vivo && d) setEmpresa(d); });
    return () => { vivo = false; };
  }, []);

  return empresa;
}

export function nombreEmpresa(empresa) {
  return empresa?.nombre_comercial || empresa?.razon_social || 'Empresa';
}
