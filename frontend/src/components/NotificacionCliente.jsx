import React, { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import NotaWhatsApp from './NotaWhatsApp';

export default function NotificacionCliente({ onVerPedidos }) {
  const { esCliente, cliente } = useAuth();
  const [items, setItems] = useState([]);
  const [indice, setIndice] = useState(0);
  const [cerrada, setCerrada] = useState(false);
  const vistos = useRef(new Set());

  const cargar = useCallback(async () => {
    if (!esCliente) return;
    const res = await api.get('notificaciones-cliente');
    if (!res?.success) return;

    const nuevos = Array.isArray(res.datos?.items) ? res.datos.items : [];
    let hayNueva = false;
    nuevos.forEach((n) => {
      if (!vistos.current.has(n.id)) {
        vistos.current.add(n.id);
        hayNueva = true;
      }
    });

    setItems(nuevos);
    setIndice((i) => Math.min(i, Math.max(0, nuevos.length - 1)));
    if (nuevos.length > 0) setCerrada((c) => (hayNueva ? false : c));

    if (hayNueva && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('mias:notificacion', { detail: nuevos[0] }));
    }
  }, [esCliente]);

  useEffect(() => {
    if (!esCliente) {
      setItems([]);
      setIndice(0);
      setCerrada(false);
      vistos.current = new Set();
      return undefined;
    }

    cargar();
    const timer = window.setInterval(cargar, 10000);
    const alVolver = () => { if (!document.hidden) cargar(); };
    window.addEventListener('focus', alVolver);
    document.addEventListener('visibilitychange', alVolver);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', alVolver);
      document.removeEventListener('visibilitychange', alVolver);
    };
  }, [cargar, esCliente]);

  const descartar = async (item) => {
    if (!item) return;
    setItems((prev) => prev.filter((x) => x.id !== item.id));
    setIndice(0);
    try { await api.post(`notificaciones-cliente/${item.id}/leer`, {}); } catch { /* silencioso */ }
  };

  const verPedidos = async () => {
    onVerPedidos?.();
  };

  if (!esCliente || cerrada || items.length === 0) return null;

  const actual = items[Math.min(indice, items.length - 1)];
  if (!actual) return null;

  const irAPedidos = async () => {
    await descartar(actual);
    setCerrada(true);
    verPedidos();
  };

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-3 z-[90] flex justify-end sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[410px]">
      <div
        role="dialog"
        aria-live="polite"
        aria-label={actual.titulo || 'Notificación de la tienda'}
        className="pointer-events-auto relative w-full overflow-hidden rounded-[26px] border border-blush-200/80 bg-white/95 shadow-2xl shadow-plum-900/25 backdrop-blur-xl dark:border-blush-400/25 dark:bg-plum-950/95"
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-blush-400 via-blush-500 to-lavender-400" />

        <div className="flex items-start gap-3 px-5 pt-4">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-400 to-blush-600 text-white shadow-md shadow-blush-500/30">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
            </svg>
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blush-500 dark:text-blush-300">Notificación de la tienda</p>
            <p className="mt-0.5 font-display text-base font-semibold text-plum-800 dark:text-cream-50">{actual.titulo || 'Novedad'}</p>
          </div>

          <button
            type="button"
            onClick={() => descartar(actual)}
            className="rounded-full p-1.5 text-plum-400 transition hover:bg-blush-50 hover:text-plum-700 dark:text-cream-200/60 dark:hover:bg-plum-800 dark:hover:text-cream-50"
            aria-label="Cerrar notificación"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="max-h-[48vh] overflow-y-auto px-5 py-3 text-[12.5px] leading-relaxed text-plum-600 dark:text-cream-200/80">
          <NotaWhatsApp mensaje={actual.mensaje} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cream-200/80 bg-cream-50/60 px-5 py-3 dark:border-plum-800 dark:bg-plum-900/40">
          <div className="flex items-center gap-2">
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setIndice((i) => Math.max(0, i - 1))}
                  disabled={indice === 0}
                  className="rounded-full border border-cream-200 p-1.5 text-plum-500 transition hover:border-blush-300 hover:text-blush-600 disabled:opacity-40 dark:border-plum-700 dark:text-cream-200/70"
                  aria-label="Notificación anterior"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                </button>
                <span className="text-[11px] font-semibold text-plum-400 dark:text-cream-200/50">{indice + 1} de {items.length}</span>
                <button
                  type="button"
                  onClick={() => setIndice((i) => Math.min(items.length - 1, i + 1))}
                  disabled={indice >= items.length - 1}
                  className="rounded-full border border-cream-200 p-1.5 text-plum-500 transition hover:border-blush-300 hover:text-blush-600 disabled:opacity-40 dark:border-plum-700 dark:text-cream-200/70"
                  aria-label="Notificación siguiente"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => descartar(actual)}
              className="rounded-full px-3 py-2 text-[11px] font-semibold text-plum-500 transition hover:bg-cream-100 dark:text-cream-200/70 dark:hover:bg-plum-800"
            >
              Entendido
            </button>
            <button
              type="button"
              onClick={irAPedidos}
              className="rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-white shadow-md shadow-blush-500/25 transition hover:shadow-lg"
            >
              Ver mis pedidos
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
