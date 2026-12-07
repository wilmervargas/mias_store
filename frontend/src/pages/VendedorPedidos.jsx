import React, { useCallback, useEffect, useState } from 'react';
import { api } from '../utils/api';
import { formatearUSD } from '../utils/formato';
import { useAuth } from '../context/AuthContext';

const estadoCls = (p) => {
  const est = String(p?.estado || '').toLowerCase();
  const pago = String(p?.pago?.pago_estado || p?.pago_estado || p?.pago?.estado_pago || '').toLowerCase();
  if (est === 'anulada') return 'bg-rose-100 text-rose-700';
  if (est === 'borrador') return 'bg-slate-100 text-slate-700';
  if (pago === 'pagado') return 'bg-emerald-100 text-emerald-700';
  return 'bg-amber-100 text-amber-700';
};
const estadoTxt = (p) => {
  const est = String(p?.estado || '').toLowerCase();
  const pago = String(p?.pago?.pago_estado || p?.pago_estado || p?.pago?.estado_pago || '').toLowerCase();
  if (est === 'anulada') return 'Anulada';
  if (est === 'borrador') return 'Borrador';
  if (pago === 'pagado') return 'Pagada';
  return 'Pendiente de pago';
};

export default function VendedorPedidos() {
  const { usuario } = useAuth();
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [sel, setSel] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [q, setQ] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    const res = await api.get('pedidos', q ? `q=${encodeURIComponent(q)}` : '');
    if (res?.success) setPedidos(res.datos || []);
    else setError(res?.error || 'No se pudieron cargar pedidos.');
    setCargando(false);
  }, [q]);

  useEffect(() => { cargar(); }, [cargar]);

  const ver = async (id) => {
    setMsg(''); setError('');
    const res = await api.get(`pedidos/${id}`);
    if (res?.success) setSel(res.datos);
    else setError(res?.error || 'No se pudo cargar el pedido.');
  };

  const accion = async (fn, okMsg) => {
    setMsg(''); setError('');
    const res = await fn();
    if (!res?.success) return setError(res?.error || 'Operación no completada.');
    setMsg(okMsg);
    await cargar();
    if (sel?.id) await ver(sel.id);
  };

  const procesar = () => sel && accion(() => api.post(`pedidos/${sel.id}/procesar`, {}), 'Pedido procesado.');
  const entregar = () => sel && accion(() => api.post(`pedidos/${sel.id}/entregar`, { tipo_entrega: sel.tipo_entrega || 'Local' }), 'Pedido marcado como entregado.');
  const registrarPago = () => {
    if (!sel) return;
    const monto = window.prompt('Monto a registrar (USD):', String(sel.total || ''));
    if (monto === null) return;
    accion(() => api.post(`pedidos/${sel.id}/pago`, { monto_pagado: Number(monto), forma_pago: 'transferencia', referencia: 'Registro web', estado: 'pagado' }), 'Pago registrado.');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-blush-500 dark:text-blush-300">Portal vendedor</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-plum-800 dark:text-cream-50">Pedidos</h1>
        <p className="mt-1 text-sm text-plum-500 dark:text-cream-200/70">{usuario?.full_name || usuario?.email} · gestión por teléfono/web</p>
      </div>

      {msg && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{msg}</div>}
      {error && <div className="rounded-2xl border border-blush-200 bg-blush-50 px-4 py-3 text-sm text-blush-700">{error}</div>}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="card-soft p-5">
          <div className="mb-4 flex items-center gap-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar pedido o cliente..." className="w-full rounded-2xl border border-cream-200 bg-white/90 px-4 py-3 text-sm dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50" />
            <button onClick={cargar} className="rounded-full border border-cream-200 bg-white/80 px-4 py-3 text-xs font-bold uppercase text-plum-700 dark:border-plum-700 dark:bg-plum-900/40 dark:text-cream-100">Buscar</button>
          </div>
          {cargando ? <p className="text-sm text-plum-500">Cargando...</p> : (
            <div className="space-y-3">
              {pedidos.map((p) => (
                <button key={p.id} onClick={() => ver(p.id)} className={`w-full rounded-2xl border p-4 text-left transition ${sel?.id === p.id ? 'border-blush-300 bg-blush-50/50 dark:border-blush-400/40 dark:bg-plum-900/40' : 'border-cream-200 bg-white/70 hover:border-blush-200 dark:border-plum-700 dark:bg-plum-900/20'}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-plum-800 dark:text-cream-50">{p.numero_pedido || `Pedido #${p.id}`}</p>
                      <p className="mt-1 text-xs text-plum-500 dark:text-cream-200/60">{p.cliente_nombre || 'Cliente'} · {String(p.fecha_pedido || '').slice(0, 10)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-plum-800 dark:text-cream-50">{formatearUSD(p.total)}</p>
                      <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${estadoCls(p)}`}>{estadoTxt(p)}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="card-soft p-5">
          <h2 className="mb-4 font-display text-lg font-semibold text-plum-800 dark:text-cream-50">Detalle / acciones</h2>
          {!sel ? <p className="text-sm text-plum-500">Selecciona un pedido.</p> : (
            <div className="space-y-4">
              <div className="rounded-2xl bg-cream-50/80 p-4 dark:bg-plum-900/30">
                <p className="font-semibold text-plum-800 dark:text-cream-50">{sel.numero_pedido || `Pedido #${sel.id}`}</p>
                <p className="mt-1 text-xs text-plum-500 dark:text-cream-200/60">{sel.cliente_nombre || ''} · {sel.cliente_telefono || ''}</p>
                <p className="mt-1 text-xs text-plum-500 dark:text-cream-200/60">Estado: {estadoTxt(sel)} · Total: {formatearUSD(sel.total)}</p>
                <p className="mt-1 text-xs text-plum-500 dark:text-cream-200/60">Entrega: {sel.tipo_entrega || 'Local'}{sel.direccion_envio ? ` · ${sel.direccion_envio}` : ''}</p>
              </div>
              <div className="space-y-2">
                {(sel.detalles || sel.detalle || []).map((d) => (
                  <div key={d.id} className="flex justify-between gap-3 text-sm">
                    <span className="text-plum-700 dark:text-cream-100">{d.producto_nombre || d.descripcion || 'Producto'} x{d.cantidad}</span>
                    <span className="font-medium text-plum-800 dark:text-cream-50">{formatearUSD(d.total_linea || d.importe || 0)}</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 border-t border-cream-200/80 pt-4 dark:border-plum-700/70">
                {String(sel.estado) === 'borrador' && <button onClick={procesar} className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold uppercase text-white">Procesar</button>}
                {String(sel.estado) === 'procesada' && String(sel?.pago?.pago_estado || sel?.pago_estado || '') !== 'pagado' && <button onClick={registrarPago} className="rounded-full bg-blush-500 px-4 py-2 text-xs font-bold uppercase text-white">Registrar pago</button>}
                {String(sel.estado) === 'procesada' && !sel.entregado_at && <button onClick={entregar} className="rounded-full border border-cream-200 bg-white px-4 py-2 text-xs font-bold uppercase text-plum-700 dark:border-plum-700 dark:bg-plum-900/40 dark:text-cream-100">Marcar entregado</button>}
              </div>
              <p className="text-[11px] text-plum-400">Para crear pedidos completos con catálogo/líneas, usa el módulo del dashboard. Este portal permite gestión rápida por teléfono (consultar, procesar, cobrar, entregar).</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
