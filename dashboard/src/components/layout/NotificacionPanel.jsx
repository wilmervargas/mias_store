import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../../services/api';
import Icono from '../ui/Icono';

const POLL_MS = 12000;

export default function NotificacionPanel() {
  const [abierto, setAbierto] = useState(false);
  const [modo, setModo] = useState('nuevas'); // nuevas | historial
  const [items, setItems] = useState([]);
  const [noLeidas, setNoLeidas] = useState(0);
  const [totalHistorial, setTotalHistorial] = useState(0);
  const [toast, setToast] = useState(null);
  const conocidosRef = useRef(new Set());
  const primeraRef = useRef(true);
  const ref = useRef(null);

  const cargarNuevas = useCallback(async (mostrarToast = true) => {
    const res = await api.get('notificaciones-panel');
    if (!res?.success) return null;
    const lista = Array.isArray(res.datos?.items) ? res.datos.items : [];
    const nuevoTotal = Number(res.datos?.total ?? lista.length) || 0;

    if (mostrarToast && !primeraRef.current) {
      const nuevos = lista.filter((n) => !conocidosRef.current.has(n.id));
      if (nuevos.length > 0) {
        setToast(nuevos[0]);
        window.setTimeout(() => setToast((t) => (t?.id === nuevos[0].id ? null : t)), 8000);
      }
    }
    lista.forEach((n) => conocidosRef.current.add(n.id));
    primeraRef.current = false;

    setNoLeidas(nuevoTotal);
    return { lista, total: nuevoTotal };
  }, []);

  const cargarHistorial = useCallback(async () => {
    const res = await api.get('notificaciones-panel/historial&limite=50');
    if (!res?.success) return;
    const lista = Array.isArray(res.datos?.items) ? res.datos.items : [];
    setItems(lista);
    setTotalHistorial(Number(res.datos?.total ?? lista.length) || 0);
  }, []);

  useEffect(() => {
    let activo = true;
    const tick = async () => {
      const r = await cargarNuevas(true);
      if (!activo || !r) return;
      if (modo === 'nuevas') setItems(r.lista);
    };
    tick();
    const t = window.setInterval(tick, POLL_MS);
    return () => { activo = false; window.clearInterval(t); };
  }, [cargarNuevas, modo]);

  useEffect(() => {
    if (modo === 'historial') cargarHistorial();
  }, [modo, cargarHistorial]);

  useEffect(() => {
    if (!abierto) return undefined;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setAbierto(false); };
    const onKey = (e) => { if (e.key === 'Escape') setAbierto(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [abierto]);

  const marcarLeida = async (id) => {
    try { await api.post(`notificaciones-panel/${id}/leer`, {}); } catch { /* noop */ }
    if (modo === 'historial') {
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, leida: 1 } : n)));
    } else {
      setItems((prev) => prev.filter((n) => n.id !== id));
    }
    setNoLeidas((t) => Math.max(0, t - 1));
  };

  const marcarTodas = async () => {
    try { await api.post('notificaciones-panel/leer-todas', {}); } catch { /* noop */ }
    if (modo === 'historial') {
      setItems((prev) => prev.map((n) => ({ ...n, leida: 1 })));
    } else {
      setItems([]);
    }
    setNoLeidas(0);
  };

  const abrir = () => {
    setAbierto((v) => !v);
    setToast(null);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={abrir}
        className="relative inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        title="Notificaciones"
        aria-label="Notificaciones"
      >
        <Icono nombre="alerta" className="h-4 w-4" />
        {noLeidas > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-[18px] text-center">
            {noLeidas > 9 ? '9+' : noLeidas}
          </span>
        )}
      </button>

      {abierto && (
        <div className="absolute right-0 top-full z-50 mt-2 w-96 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <div>
              <p className="text-xs font-black text-slate-900 dark:text-white">Notificaciones</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                {modo === 'historial' ? `Historial (${totalHistorial})` : (noLeidas > 0 ? `${noLeidas} sin leer` : 'Sin novedades')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {noLeidas > 0 && (
                <button type="button" onClick={marcarTodas} className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-300">
                  Marcar leídas
                </button>
              )}
            </div>
          </div>
          <div className="flex gap-1 border-b border-slate-100 px-3 py-2 dark:border-slate-800">
            <button type="button" onClick={() => setModo('nuevas')} className={`rounded-md px-2 py-1 text-[10px] font-bold ${modo === 'nuevas' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300' : 'text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'}`}>Nuevas</button>
            <button type="button" onClick={() => setModo('historial')} className={`rounded-md px-2 py-1 text-[10px] font-bold ${modo === 'historial' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300' : 'text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'}`}>Historial</button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-6 text-center text-[11px] text-slate-500 dark:text-slate-400">
                {modo === 'historial' ? 'No hay notificaciones en el historial.' : 'No hay notificaciones nuevas.'}
              </p>
            ) : items.map((n) => (
              <div key={n.id} className={`border-b border-slate-100 px-4 py-3 last:border-b-0 dark:border-slate-800 ${modo === 'historial' && Number(n.leida) === 1 ? 'opacity-70' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11px] font-bold text-slate-900 dark:text-white">{n.titulo || 'Notificación'}</p>
                  {!(modo === 'historial' && Number(n.leida) === 1) && (
                    <button type="button" onClick={() => marcarLeida(n.id)} className="shrink-0 text-[10px] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" title="Marcar leída">✓</button>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300 whitespace-pre-line">{n.mensaje}</p>
                <div className="mt-1 flex items-center gap-2">
                  {n.created_at && <p className="text-[9px] text-slate-400">{String(n.created_at)}</p>}
                  {modo === 'historial' && Number(n.leida) === 1 && <span className="text-[9px] text-slate-400">· leída</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {toast && !abierto && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-indigo-200 bg-white p-4 shadow-2xl dark:border-indigo-500/30 dark:bg-slate-900">
          <div className="flex items-start gap-2">
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              <Icono nombre="alerta" className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-black text-slate-900 dark:text-white">{toast.titulo || 'Nueva notificación'}</p>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300 whitespace-pre-line">{toast.mensaje}</p>
            </div>
            <button type="button" onClick={() => setToast(null)} className="text-slate-400 hover:text-slate-700" aria-label="Cerrar">×</button>
          </div>
        </div>
      )}
    </div>
  );
}
