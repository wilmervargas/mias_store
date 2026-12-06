import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../../services/api';
import { obtenerEstadoWhatsApp } from '../../services/whatsappEstado';
import Icono from '../ui/Icono';

const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
const HOST_API = host.includes(':') ? `[${host}]` : host;
const PUERTO_ACTUAL = typeof window !== 'undefined' ? Number(window.location.port || 0) : 0;
const PUERTO_BACKEND = 8000;
const PUERTO_WHATSAPP = 3001;

// Puertos donde puede vivir la tienda (frontend). El dashboard usa 5173,
// por eso se prueba primero 5174 (puerto fijo de la tienda).
const PUERTOS_FRONTEND = [5174, 5173, 4174, 4173];

// Revision automatica del panel superior: cada 30 minutos o al hacer clic.
const INTERVALO_COMPROBACION_MS = 30 * 60 * 1000;

const SERVICIOS = [
  { id: 'backend', short: 'BK', label: 'Backend', icono: 'servidor', puerto: PUERTO_BACKEND },
  { id: 'dashboard', short: 'DH', label: 'Dashboard', icono: 'panel', puerto: PUERTO_ACTUAL || 5173 },
  { id: 'frontend', short: 'FR', label: 'Frontend', icono: 'tienda', puerto: 5174 },
  { id: 'whatsapp', short: 'WS', label: 'WhatsApp', icono: 'whatsapp', puerto: PUERTO_WHATSAPP },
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
  const [puertos, setPuertos] = useState(() =>
    Object.fromEntries(SERVICIOS.map((s) => [s.id, s.puerto]))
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
        if (puerto === PUERTO_ACTUAL) continue;
        const url = `http://${HOST_API}:${puerto}`;
        const html = await leerPagina(url);
        if (html !== null) {
          if (pareceDashboard(html)) continue;
          return puerto;
        }
        if (await ping(url, { mode: 'no-cors', acceptOpaque: true, timeout: 2500 })) return puerto;
      }
      return null;
    };

    const [backend, waRes, frontendPuerto] = await Promise.all([
      // El landing del backend responde sin tocar la base de datos.
      ping(`http://${HOST_API}:${PUERTO_BACKEND}/`, { mode: 'no-cors', acceptOpaque: true, timeout: 4000 }),
      obtenerEstadoWhatsApp(api, { silent: true }),
      detectarFrontend(),
    ]);
    const whatsapp = Boolean(waRes?.estado?.success && waRes?.estado?.datos?.connected);

    setEstado({
      backend: backend ? 'up' : 'down',
      dashboard: 'up',
      frontend: frontendPuerto ? 'up' : 'down',
      whatsapp: whatsapp ? 'up' : 'down',
    });
    setPuertos((prev) => ({ ...prev, frontend: frontendPuerto || prev.frontend }));
    setComprobando(false);
  }, []);

  useEffect(() => {
    comprobar();
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') comprobar();
    }, INTERVALO_COMPROBACION_MS);
    return () => clearInterval(t);
  }, [comprobar]);

  const color = (s) => {
    if (s === 'up') return 'bg-emerald-500';
    if (s === 'down') return 'bg-rose-500';
    return 'bg-amber-400 animate-pulse';
  };

  const texto = (s) => {
    if (s === 'up') return 'Activo';
    if (s === 'down') return 'Caido';
    return '...';
  };

  return (
    <div className="relative" ref={ref}>
      <div className="flex items-center gap-1.5">
        {SERVICIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => { setAbierto((v) => !v); comprobar(); }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[10px] font-black tracking-wide transition shadow-sm ${
              estado[s.id] === 'up'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                : estado[s.id] === 'down'
                  ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300'
                  : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
            }`}
            title={`${s.label}: ${texto(estado[s.id])} (puerto ${puertos[s.id]})`}
            aria-label={`${s.label}: ${texto(estado[s.id])}`}
          >
            <span className={`h-2 w-2 rounded-full ${color(estado[s.id])}`} />
            <span>{s.short}</span>
            <span className="font-semibold opacity-75">:{puertos[s.id]}</span>
          </button>
        ))}
      </div>

      {abierto ? (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between px-2 py-1.5">
            <div>
              <p className="text-[11px] font-black text-slate-900 dark:text-white">Estado de servicios</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Servidores y puertos</p>
            </div>
            <button
              type="button"
              onClick={() => comprobar()}
              disabled={comprobando}
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
              title="Volver a verificar"
            >
              <Icono nombre="refrescar" className={`h-3.5 w-3.5 ${comprobando ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <div className="space-y-1">
            {SERVICIOS.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl px-2 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/60">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-[10px] font-black text-slate-700 dark:bg-slate-800 dark:text-slate-200">{s.short}</span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">{s.label}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Puerto <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">{puertos[s.id]}</span></p>
                  </div>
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
