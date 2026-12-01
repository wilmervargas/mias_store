import { useCallback, useEffect, useRef, useState } from 'react';
import Icono from '../ui/Icono';
import { api } from '../../services/api';

const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
const PUERTO_ACTUAL = typeof window !== 'undefined' ? Number(window.location.port || 0) : 0;

// Puertos donde puede vivir la tienda (frontend). El dashboard usa 5173,
// por eso se prueba primero 5174 (puerto fijo de la tienda).
const PUERTOS_FRONTEND = [5174, 5173, 4174, 4173];

const SERVICIOS = [
  { id: 'backend', short: 'BK', label: 'Backend', icono: 'servidor' },
  { id: 'dashboard', short: 'DH', label: 'Dashboard', icono: 'panel' },
  { id: 'frontend', short: 'FR', label: 'Frontend', icono: 'tienda' },
  { id: 'whatsapp', short: 'WS', label: 'WhatsApp', icono: 'whatsapp' },
];

async function ping(url, opciones = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opciones.timeout || 4000);
  try {
    const res = await fetch(url, {
      method: opciones.method || 'GET',
      mode: opciones.mode || 'cors',
      credentials: opciones.credentials || 'omit',
      signal: ctrl.signal,
      cache: 'no-store',
    });
    return opciones.acceptOpaque ? true : res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Intenta leer el HTML de una URL. Devuelve el texto o null si el puerto
 * no responde o el navegador bloquea la lectura por CORS.
 */
async function leerPagina(url, timeout = 2500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, { mode: 'cors', cache: 'no-store', signal: ctrl.signal });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

const pareceDashboard = (html) => /Admin Dashboard|Panel administrativo/i.test(html);

export default function EstadoServicios() {
  const [estado, setEstado] = useState(() =>
    Object.fromEntries(SERVICIOS.map((s) => [s.id, 'checking']))
  );
  const [abierto, setAbierto] = useState(false);
  const [comprobando, setComprobando] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => { if (ref.current && !ref.current.contains(e.target)) setAbierto(false); };
    const esc = (e) => { if (e.key === 'Escape') setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', esc); };
  }, [abierto]);

  const comprobar = useCallback(async () => {
    setComprobando(true);
    setEstado({
      backend: 'checking',
      dashboard: 'up',
      frontend: 'checking',
      whatsapp: 'checking',
    });

    const detectarFrontend = async () => {
      for (const puerto of PUERTOS_FRONTEND) {
        // El propio dashboard nunca debe contarse como frontend.
        if (puerto === PUERTO_ACTUAL) continue;
        const url = `http://${host}:${puerto}`;

        const html = await leerPagina(url);
        if (html !== null) {
          // Si en ese puerto está el dashboard, seguimos buscando.
          if (pareceDashboard(html)) continue;
          // Cualquier otra página Vite en un puerto de tienda es el frontend.
          return true;
        }

        // Algunos servidores Vite no exponen el HTML por CORS: si el puerto
        // responde (aunque sea "opaque"), lo damos por activo.
        if (await ping(url, { mode: 'no-cors', acceptOpaque: true, timeout: 2500 })) return true;
      }
      return false;
    };

    const [backend, whatsapp, frontend] = await Promise.all([
      api.get('empresa').then((r) => r.success === true).catch(() => false),
      api.get('whatsapp/estado').then((r) => Boolean(r?.success && r?.datos?.connected)).catch(() => false),
      detectarFrontend(),
    ]);

    setEstado({
      backend: backend ? 'up' : 'down',
      dashboard: 'up',
      frontend: frontend ? 'up' : 'down',
      whatsapp: whatsapp ? 'up' : 'down',
    });
    setComprobando(false);
  }, []);

  useEffect(() => {
    comprobar();
    const t = setInterval(() => comprobar(), 60000);
    return () => clearInterval(t);
  }, [comprobar]);

  const color = (s) => {
    if (s === 'up') return 'bg-emerald-500';
    if (s === 'down') return 'bg-rose-500';
    return 'bg-amber-400 animate-pulse';
  };

  const texto = (s) => {
    if (s === 'up') return 'Activo';
    if (s === 'down') return 'Caído';
    return '...';
  };

  return (
    <div className="relative" ref={ref}>
      <div className="flex items-center gap-1">
        {SERVICIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => { setAbierto((v) => !v); comprobar(); }}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[10px] font-black tracking-wide transition ${
              estado[s.id] === 'up'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                : estado[s.id] === 'down'
                  ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300'
                  : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
            }`}
            title={`${s.label}: ${texto(estado[s.id])}`}
            aria-label={`${s.label}: ${texto(estado[s.id])}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${color(estado[s.id])}`} />
            {s.short}
          </button>
        ))}
      </div>

      {abierto ? (
        <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-2xl border border-gray-200 bg-white p-2 shadow-2xl dark:border-gray-700 dark:bg-gray-900">
          <div className="flex items-center justify-between px-2 py-1.5">
            <p className="text-[11px] font-black text-gray-900 dark:text-white">Servicios (BK/ DH/ FR/ WS)</p>
            <button
              type="button"
              onClick={() => comprobar()}
              disabled={comprobando}
              className="rounded-lg p-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50"
              title="Volver a verificar"
            >
              <Icono nombre="refrescar" className={`h-3.5 w-3.5 ${comprobando ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <div className="space-y-1">
            {SERVICIOS.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl px-2 py-2 hover:bg-gray-50 dark:hover:bg-gray-800/60">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-gray-100 text-[10px] font-black text-gray-700 dark:bg-gray-800 dark:text-gray-200">{s.short}</span>
                  <span className="text-[11px] font-semibold text-gray-700 dark:text-gray-200">{s.label}</span>
                </div>
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  estado[s.id] === 'up'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : estado[s.id] === 'down'
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${color(estado[s.id])}`} />
                  {texto(estado[s.id])}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
