import React, { useCallback, useEffect, useState } from 'react';
import { api, imagenProductoUrl, IMAGEN_SIN_FOTO } from '../utils/api';
import { formatearUSD } from '../utils/formato';
import { useAuth } from '../context/AuthContext';
import NotaWhatsApp from '../components/NotaWhatsApp';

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

const fmtFecha = (v) => {
  if (!v) return '—';
  const s = String(v).slice(0, 10);
  const [y, m, d] = s.split('-');
  return y && m && d ? `${d}/${m}/${y}` : s;
};

const TIPOS_ENTREGA = ['Local', 'En Mano', 'En Puerta', 'Delivery Gratis', 'Delivery Pago', 'Encomienda', 'Punto de Encuentro', 'Otro'];

const inputCls = 'w-full rounded-2xl border border-cream-200 bg-white/90 px-4 py-3 text-sm text-plum-800 outline-none transition focus:border-blush-400 focus:ring-4 focus:ring-blush-300/20 dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50';

const pagoEstadoBadge = (estado) => {
  const e = String(estado || '').toLowerCase();
  if (e === 'pagado') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300';
  if (e === 'parcial') return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
  if (e === 'anulado') return 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300';
  return 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300';
};

export default function VendedorPedidos({ onTomarPedido }) {
  const { usuario } = useAuth();
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [sel, setSel] = useState(null);
  const [cuotas, setCuotas] = useState([]);
  const [cargandoCuotas, setCargandoCuotas] = useState(false);
  const [msgAbierto, setMsgAbierto] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [entregando, setEntregando] = useState(false);
  const [entregaModal, setEntregaModal] = useState(false);
  const [entregaTipo, setEntregaTipo] = useState('Local');
  const [confirmProcesar, setConfirmProcesar] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    const res = await api.get('pedidos', q ? `q=${encodeURIComponent(q)}` : '');
    if (res?.success) setPedidos(res.datos || []);
    else setError(res?.error || 'No se pudieron cargar pedidos.');
    setCargando(false);
  }, [q]);

  useEffect(() => { cargar(); }, [cargar]);

  const cargarCuotas = async (pedidoId) => {
    setCargandoCuotas(true);
    const res = await api.get(`pedidos/${pedidoId}/cuotas`);
    if (res?.success) {
      const datos = res.datos;
      setCuotas(Array.isArray(datos) ? datos : (Array.isArray(datos?.items) ? datos.items : (Array.isArray(datos?.cuotas) ? datos.cuotas : [])));
    } else {
      setCuotas([]);
    }
    setCargandoCuotas(false);
  };

  const ver = async (id) => {
    setMsg(''); setError('');
    const res = await api.get(`pedidos/${id}`);
    if (res?.success) {
      setSel(res.datos);
      setMsgAbierto(null);
      cargarCuotas(id);
    } else {
      setError(res?.error || 'No se pudo cargar el pedido.');
    }
  };

  const abrirProcesar = () => {
    if (!sel || procesando) return;
    setMsg(''); setError('');
    setConfirmProcesar(true);
  };

  const confirmarProcesar = async () => {
    if (!sel || procesando) return;
    setConfirmProcesar(false);
    setMsg(''); setError(''); setProcesando(true);
    const res = await api.post(`pedidos/${sel.id}/procesar`, {});
    setProcesando(false);
    if (!res?.success) { setError(res?.error || 'No se pudo procesar el pedido.'); return; }
    setMsg(res?.datos?.mensaje || res?.mensaje || 'Pedido procesado.');
    await cargar();
    await ver(sel.id);
  };

  const abrirEntrega = () => {
    if (!sel) return;
    setEntregaTipo(sel.tipo_entrega || (Number(sel.es_delivery) ? 'Delivery Pago' : 'Local'));
    setMsg(''); setError('');
    setEntregaModal(true);
  };

  const confirmarEntrega = async () => {
    if (!sel || entregando) return;
    setEntregando(true); setMsg(''); setError('');
    const res = await api.post(`pedidos/${sel.id}/entregar`, { tipo_entrega: entregaTipo });
    setEntregando(false);
    if (!res?.success) { setError(res?.error || 'No se pudo registrar la entrega.'); return; }
    setMsg(res?.datos?.mensaje || res?.mensaje || 'Pedido marcado como entregado.');
    setEntregaModal(false);
    await cargar();
    await ver(sel.id);
  };

  const estadoSel = String(sel?.estado || '').toLowerCase();
  const estaEntregado = Boolean(sel?.entregado_at);
  const puedeProcesar = Boolean(sel) && estadoSel === 'borrador';
  const pagoAlDia = String(sel?.pago_estado || '').toLowerCase() === 'pagado'
    || String(sel?.tipo_pago || 'contado').toLowerCase() === 'credito';
  const puedeEntregar = Boolean(sel) && estadoSel === 'procesada' && !estaEntregado && pagoAlDia;
  const entregaPendientePago = Boolean(sel) && estadoSel === 'procesada' && !estaEntregado && !pagoAlDia;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-blush-500 dark:text-blush-300">Portal vendedor</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-plum-800 dark:text-cream-50">Pedidos</h1>
          <p className="mt-1 text-sm text-plum-500 dark:text-cream-200/70">{usuario?.full_name || usuario?.email} / gestión por teléfono/web</p>
        </div>
        {onTomarPedido && (
          <button onClick={onTomarPedido} className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-5 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md hover:from-blush-600 hover:to-blush-500">
            + Tomar pedido
          </button>
        )}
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
                      <p className="mt-1 text-xs text-plum-500 dark:text-cream-200/60">{p.cliente_nombre || 'Cliente'} / {fmtFecha(p.fecha_pedido)}</p>
                      {p.cliente_email && <p className="mt-0.5 text-[11px] text-plum-400 dark:text-cream-200/55">{p.cliente_email}</p>}
                      <p className="mt-1 text-[11px] font-semibold text-plum-400 dark:text-cream-200/55">{String(p.tipo_pago || 'contado').toLowerCase() === 'credito' ? 'Crédito' : 'Contado'}</p>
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
          <h2 className="mb-4 font-display text-lg font-semibold text-plum-800 dark:text-cream-50">Detalle del pedido</h2>
          {!sel ? <p className="text-sm text-plum-500">Selecciona un pedido.</p> : (
            <div className="space-y-4">
              <div className="rounded-2xl bg-cream-50/80 p-4 dark:bg-plum-900/30">
                <p className="font-semibold text-plum-800 dark:text-cream-50">{sel.numero_pedido || `Pedido #${sel.id}`}</p>
                <p className="mt-1 text-xs text-plum-500 dark:text-cream-200/60">{sel.cliente_nombre || ''}{sel.cliente_telefono ? ` / ${sel.cliente_telefono}` : ''}{sel.cliente_email ? ` / ${sel.cliente_email}` : ''}</p>
                <p className="mt-1 text-xs text-plum-500 dark:text-cream-200/60">Estado: {estadoTxt(sel)} / Total: {formatearUSD(sel.total)}</p>
                <p className="mt-1 text-xs text-plum-500 dark:text-cream-200/60">Tipo: {String(sel.tipo_pago || 'contado').toLowerCase() === 'credito' ? 'Crédito' : 'Contado'} / Entrega: {sel.tipo_entrega || 'Local'}{sel.direccion_envio ? ` / ${sel.direccion_envio}` : ''}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {puedeProcesar && (
                  <button type="button" onClick={abrirProcesar} disabled={procesando} className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white shadow-md disabled:opacity-60">
                    {procesando ? 'Procesando...' : 'Procesar pedido'}
                  </button>
                )}
                {puedeEntregar && (
                  <button type="button" onClick={abrirEntrega} className="inline-flex items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                    Procesar entrega
                  </button>
                )}
                {estaEntregado && (
                  <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    Entregado {fmtFecha(sel.entregado_at)}
                  </span>
                )}
                {entregaPendientePago && (
                  <span className="text-[11px] text-amber-600 dark:text-amber-400">El pago del pedido está pendiente. Regístralo para poder marcar la entrega.</span>
                )}
              </div>

              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-plum-400 dark:text-cream-200/55">Productos</p>
                {(sel.detalles || sel.detalle || []).map((d) => {
                  const img = imagenProductoUrl(d.producto_imagen || d.imagen);
                  const nombre = d.producto_nombre || d.descripcion || d.combo_nombre || 'Producto';
                  const color = d.color && d.color !== 'Sin color' ? d.color : null;
                  const talla = d.talla && d.talla !== 'Sin talla' ? d.talla : null;
                  return (
                    <div key={d.id} className="flex items-center gap-3 rounded-2xl border border-cream-200/80 bg-white/70 p-3 dark:border-plum-700 dark:bg-plum-900/20">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream-100 dark:bg-plum-900/40">
                        <img
                          src={img || IMAGEN_SIN_FOTO}
                          alt={nombre}
                          className="h-full w-full object-contain p-1.5"
                          onError={(e) => { e.target.onerror = null; e.target.src = IMAGEN_SIN_FOTO; }}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-plum-800 dark:text-cream-50">{nombre}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-plum-500 dark:text-cream-200/60">
                          {color && (
                            <span className="inline-flex items-center gap-1.5">
                              <span className="inline-block h-3 w-3 rounded-full border border-cream-300 dark:border-plum-600" style={{ backgroundColor: d.color_hex || '#d8cfcf' }} />
                              {color}
                            </span>
                          )}
                          {talla && <span>Talla {talla}</span>}
                          {d.sku && <span>SKU: {d.sku}</span>}
                        </div>
                        <p className="mt-1 text-[11px] text-plum-400 dark:text-cream-200/50">{formatearUSD(d.precio || 0)} c/u / Cant: {d.cantidad}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-plum-800 dark:text-cream-50">{formatearUSD(d.total_linea || d.importe || 0)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>



              <div className="border-t border-cream-200/80 pt-4 dark:border-plum-700/70">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-plum-800 dark:text-cream-50">Historial de pagos</p>
                    <p className="text-[11px] text-plum-400 dark:text-cream-200/55">Cuotas y pagos registrados para este pedido</p>
                  </div>
                  <span className="rounded-full bg-blush-100 px-2.5 py-1 text-[10px] font-bold text-blush-600 dark:bg-blush-500/15 dark:text-blush-300">
                    {cuotas.length}
                  </span>
                </div>

                {cargandoCuotas ? (
                  <p className="text-sm text-plum-500">Cargando pagos...</p>
                ) : cuotas.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-cream-200 bg-cream-50/60 px-4 py-4 text-center text-xs text-plum-400 dark:border-plum-700 dark:bg-plum-900/20 dark:text-cream-200/50">
                    No hay pagos/cuotas registrados para este pedido.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-cream-200/80 dark:border-plum-700">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="bg-cream-50/80 text-left text-[10px] font-bold uppercase tracking-wide text-plum-400 dark:bg-plum-900/40 dark:text-cream-200/55">
                          <th className="px-3 py-2">Cuota</th>
                          <th className="px-3 py-2">Vencimiento</th>
                          <th className="px-3 py-2">Monto</th>
                          <th className="px-3 py-2">Estado</th>
                          <th className="px-3 py-2">Pago</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...cuotas].sort((a,b) => Number(a.numero_cuota||0)-Number(b.numero_cuota||0) || String(a.fecha_vencimiento||'').localeCompare(String(b.fecha_vencimiento||''))).map((c) => {
                          const estado = String(c.estado || 'pendiente').toLowerCase();
                          return (
                            <tr key={c.id || `${c.numero_cuota}-${c.fecha_vencimiento}-${c.estado}`} className="border-t border-cream-100 align-top dark:border-plum-700/50">
                              <td className="px-3 py-2 font-semibold text-plum-800 dark:text-cream-50">{c.numero_cuota ? `#${c.numero_cuota}` : '—'}</td>
                              <td className="px-3 py-2 text-plum-600 dark:text-cream-200/75">{fmtFecha(c.fecha_vencimiento)}</td>
                              <td className="px-3 py-2 font-semibold text-plum-800 dark:text-cream-50">{formatearUSD(c.monto)}</td>
                              <td className="px-3 py-2"><span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${pagoEstadoBadge(estado)}`}>{estado}</span></td>
                              <td className="px-3 py-2 text-[11px] text-plum-500 dark:text-cream-200/65">
                                <div>{c.fecha_pago ? fmtFecha(c.fecha_pago) : '—'}</div>
                                {(c.forma_pago || c.referencia) && <div className="mt-0.5 text-plum-400">{[c.forma_pago, c.referencia ? `Ref: ${c.referencia}` : null].filter(Boolean).join(' / ')}</div>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              <div className="border-t border-cream-200/80 pt-4 dark:border-plum-700/70">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-plum-800 dark:text-cream-50">Historial de mensajes</p>
                    <p className="text-[11px] text-plum-400 dark:text-cream-200/55">Avisos enviados al cliente sobre este pedido</p>
                  </div>
                  <span className="rounded-full bg-blush-100 px-2.5 py-1 text-[10px] font-bold text-blush-600 dark:bg-blush-500/15 dark:text-blush-300">
                    {(sel.mensajes || []).length}
                  </span>
                </div>

                {!Array.isArray(sel.mensajes) || sel.mensajes.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-cream-200 bg-cream-50/60 px-4 py-4 text-center text-xs text-plum-400 dark:border-plum-700 dark:bg-plum-900/20 dark:text-cream-200/50">
                    Aún no hay mensajes para este pedido.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sel.mensajes.map((m) => {
                      const abierto = msgAbierto === m.id;
                      return (
                        <div key={m.id} className="overflow-hidden rounded-2xl border border-blush-100 bg-white/80 dark:border-plum-700 dark:bg-plum-900/30">
                          <button
                            type="button"
                            onClick={() => setMsgAbierto(abierto ? null : m.id)}
                            className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-blush-50/50 dark:hover:bg-plum-800/40"
                          >
                            <span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${m.leida ? 'bg-cream-300 dark:bg-plum-600' : 'bg-blush-500'}`} />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-plum-800 dark:text-cream-50">{m.titulo || 'Mensaje de la tienda'}</p>
                              <p className="mt-0.5 text-[11px] text-plum-400 dark:text-cream-200/55">{fmtFecha(m.created_at)}{m.created_at && String(m.created_at).length > 10 ? `, ${String(m.created_at).slice(11, 16)}` : ''}</p>
                            </div>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`h-4 w-4 shrink-0 text-plum-400 transition-transform ${abierto ? 'rotate-180' : ''}`} aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m19 9-7 7-7-7" />
                            </svg>
                          </button>
                          {abierto && (
                            <div className="border-t border-blush-100/80 bg-cream-50/40 px-4 py-3 text-[12.5px] leading-relaxed text-plum-600 dark:border-plum-700 dark:bg-plum-950/20 dark:text-cream-200/80">
                              <NotaWhatsApp mensaje={m.mensaje} compacto />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {confirmProcesar && sel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-plum-900/60 p-4 backdrop-blur-md">
          <div className="w-full max-w-md overflow-hidden rounded-[2rem] border border-cream-200/80 bg-cream-50/95 shadow-2xl dark:border-plum-700/70 dark:bg-plum-800/95">
            <div className="border-b border-cream-200/80 px-6 py-5 dark:border-plum-700/70">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-blush-500 dark:text-blush-300">Procesar pedido</p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-plum-800 dark:text-cream-50">Confirmar procesamiento</h2>
              <p className="mt-2 text-sm text-plum-500 dark:text-cream-200/70">
                ¿Procesar el pedido <span className="font-semibold text-plum-700 dark:text-cream-100">{sel.numero_pedido || `#${sel.id}`}</span>? Esta acción descontará el inventario y no se podrá editar.
              </p>
            </div>
            <div className="flex justify-end gap-2 px-6 py-4">
              <button
                type="button"
                onClick={() => { if (!procesando) setConfirmProcesar(false); }}
                className="rounded-full border border-cream-200 bg-white/80 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-plum-600 dark:border-plum-700 dark:bg-plum-900/40 dark:text-cream-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarProcesar}
                disabled={procesando}
                className="rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white shadow-md disabled:opacity-60"
              >
                {procesando ? 'Procesando...' : 'Sí, procesar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {entregaModal && sel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-plum-900/60 p-4 backdrop-blur-md">
          <div className="w-full max-w-lg overflow-hidden rounded-[2rem] border border-cream-200/80 bg-cream-50/95 shadow-2xl dark:border-plum-700/70 dark:bg-plum-800/95">
            <div className="flex items-center justify-between border-b border-cream-200/80 px-6 py-5 dark:border-plum-700/70">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-blush-500 dark:text-blush-300">Entrega</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-plum-800 dark:text-cream-50">Marcar como entregado</h2>
              </div>
              <button
                type="button"
                onClick={() => { if (!entregando) setEntregaModal(false); }}
                className="grid h-9 w-9 place-items-center rounded-full border border-cream-200 bg-white/80 text-plum-600 dark:border-plum-700 dark:bg-plum-900/60 dark:text-cream-100"
              >
                X
              </button>
            </div>

            <div className="space-y-4 px-6 py-5">
              <div className="rounded-2xl bg-cream-100/80 p-4 text-sm dark:bg-plum-900/40">
                <div className="flex justify-between gap-3">
                  <span className="text-plum-500 dark:text-cream-200/60">Cliente</span>
                  <span className="text-right font-semibold text-plum-800 dark:text-cream-50">{sel.cliente_nombre || '—'}</span>
                </div>
                <div className="mt-1 flex justify-between gap-3">
                  <span className="text-plum-500 dark:text-cream-200/60">Pedido</span>
                  <span className="font-semibold text-plum-800 dark:text-cream-50">{sel.numero_pedido || `#${sel.id}`}</span>
                </div>
              </div>

              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-plum-600 dark:text-cream-100">Tipo de entrega</span>
                <select value={entregaTipo} onChange={(e) => setEntregaTipo(e.target.value)} className={inputCls}>
                  {TIPOS_ENTREGA.map((tipo) => (
                    <option key={tipo} value={tipo}>{tipo}</option>
                  ))}
                </select>
              </label>

              {entregaTipo !== 'Local' && (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                  {entregaTipo === 'En Mano'
                    ? 'La entrega se registrará en mano al cliente.'
                    : `Se registrará como entrega por ${entregaTipo.toLowerCase()}.`}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-cream-200/80 px-6 py-4 dark:border-plum-700/70">
              <button
                type="button"
                onClick={() => { if (!entregando) setEntregaModal(false); }}
                className="rounded-full border border-cream-200 bg-white/80 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-plum-600 dark:border-plum-700 dark:bg-plum-900/40 dark:text-cream-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarEntrega}
                disabled={entregando}
                className="rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white shadow-md disabled:opacity-60"
              >
                {entregando ? 'Guardando...' : 'Confirmar entrega'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
