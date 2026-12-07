import React, { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const POLL_MS = 12000;

export default function NotificacionVendedor() {
  const { esVendedor } = useAuth();
  const [items, setItems] = useState([]);
  const [toast, setToast] = useState(null);
  const conocidosRef = useRef(new Set());
  const primeraRef = useRef(true);

  const cargar = useCallback(async () => {
    if (!esVendedor) return;
    const res = await api.get('notificaciones-panel');
    if (!res?.success) return;
    const lista = Array.isArray(res?.datos?.items) ? res.datos.items : [];
    if (!primeraRef.current) {
      const nuevos = lista.filter((n) => !conocidosRef.current.has(n.id));
      if (nuevos.length > 0) {
        setToast(nuevos[0]);
        window.setTimeout(() => setToast((t) => (t?.id === nuevos[0].id ? null : t)), 9000);
      }
    }
    lista.forEach((n) => conocidosRef.current.add(n.id));
    primeraRef.current = false;
    setItems(lista);
  }, [esVendedor]);

  useEffect(() => {
    if (!esVendedor) return undefined;
    cargar();
    const t = window.setInterval(cargar, POLL_MS);
    return () => window.clearInterval(t);
  }, [cargar, esVendedor]);

  const cerrar = async (id) => {
    try { await api.post(`notificaciones-panel/${id}/leer`, {}); } catch { /* noop */ }
    setItems((prev) => prev.filter((n) => n.id !== id));
    setToast((t) => (t?.id === id ? null : t));
  };

  if (!esVendedor || !toast) return null;

  return (
    <div className="fixed top-20 right-4 z-[80] w-[min(92vw,380px)] rounded-2xl border border-sky-200 bg-white/95 shadow-xl backdrop-blur p-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700 text-lg">👤</span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-black uppercase tracking-[0.18em] text-sky-600">Nuevo cliente</p>
          <p className="mt-1 text-sm font-semibold text-slate-800">{toast.titulo || 'Nuevo cliente registrado'}</p>
          <p className="mt-1 text-xs text-slate-600 whitespace-pre-line">{toast.mensaje}</p>
          <p className="mt-2 text-[10px] text-slate-400">Solo contado hasta aprobar crédito en el panel.</p>
        </div>
        <button type="button" onClick={() => cerrar(toast.id)} className="text-slate-400 hover:text-slate-700" aria-label="Cerrar">✕</button>
      </div>
    </div>
  );
}
