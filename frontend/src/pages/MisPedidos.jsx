import React, { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../utils/api';
import { formatearUSD } from '../utils/formato';
import { useAuth } from '../context/AuthContext';
import NotaWhatsApp from '../components/NotaWhatsApp';

const estadoCls = (p) => {
  const est = String(p?.estado || '').toLowerCase();
  const pago = String(p?.pago?.pago_estado || p?.pago?.estado_pago || '').toLowerCase();
  if (est === 'anulada') return 'bg-rose-100 text-rose-700';
  if (est === 'borrador') return 'bg-slate-100 text-slate-700';
  if (pago === 'pagado') return 'bg-emerald-100 text-emerald-700';
  return 'bg-amber-100 text-amber-700';
};
const estadoTxt = (p) => {
  const est = String(p?.estado || '').toLowerCase();
  const pago = String(p?.pago?.pago_estado || p?.pago?.estado_pago || '').toLowerCase();
  if (est === 'anulada') return 'Anulada';
  if (est === 'borrador') return 'Borrador';
  if (pago === 'pagado') return 'Pagada';
  return 'Pendiente de pago';
};

const fmtFechaHora = (v) => {
  if (!v) return '';
  const d = new Date(String(v).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleString('es-VE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export default function MisPedidos() {
  const { cliente } = useAuth();
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [sel, setSel] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [pago, setPago] = useState({ forma_pago: 'transferencia', referencia: '', banco: '', monto: '', cedula: '', titular: '', correo: '', fecha_pago: new Date().toISOString().slice(0,10), notas: '' });
  const [comprobante, setComprobante] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [msgAbierto, setMsgAbierto] = useState(null);
  const selIdRef = useRef(null);

  useEffect(() => { selIdRef.current = sel?.id || null; }, [sel?.id]);

  const cargar = useCallback(async (silencioso = false) => {
    if (!silencioso) setCargando(true);
    const res = await api.get('mis-pedidos');
    if (res?.success) {
      setPedidos(res.datos || []);
      // Mantiene el detalle abierto sincronizado cuando el dashboard confirma el pago.
      if (silencioso && selIdRef.current) {
        const det = await api.get(`mis-pedidos/${selIdRef.current}`);
        if (det?.success) setSel(det.datos);
      }
    }
    if (!silencioso) setCargando(false);
  }, []);

  useEffect(() => {
    cargar();
    const timer = window.setInterval(() => cargar(true), 12000);
    const alNotificar = () => cargar(true);
    const alVolver = () => { if (!document.hidden) cargar(true); };
    window.addEventListener('mias:notificacion', alNotificar);
    window.addEventListener('focus', alVolver);
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('mias:notificacion', alNotificar);
      window.removeEventListener('focus', alVolver);
      document.removeEventListener('visibilitychange', alVolver);
    };
  }, [cargar]);

  const ver = async (id) => {
    setMsg(''); setError('');
    const res = await api.get(`mis-pedidos/${id}`);
    if (res?.success) {
      setSel(res.datos);
      setMsgAbierto(null);
      setPago((p) => ({ ...p, monto: String(res.datos?.total || ''), forma_pago: res.datos?.pago?.forma_pago || p.forma_pago || 'transferencia' }));
    } else {
      setError(res?.error || 'No se pudo cargar el detalle del pedido.');
    }
  };

  const confirmarPago = async (e) => {
    e.preventDefault();
    if (!sel) return;
    setEnviando(true); setMsg(''); setError('');
    const fd = new FormData();
    fd.append('pedido_id', String(sel.id));
    fd.append('forma_pago', pago.forma_pago);
    fd.append('referencia', pago.referencia);
    fd.append('banco', pago.banco);
    fd.append('cedula', pago.cedula);
    fd.append('titular', pago.titular);
    fd.append('correo', pago.correo);
    fd.append('fecha_pago', pago.fecha_pago || '');
    fd.append('notas', pago.notas || 'Confirmación web del cliente');
    fd.append('monto', String(Number(pago.monto || sel.total || 0)));
    if (comprobante) fd.append('comprobante', comprobante);
    const res = await api.postForm('mis-pedidos/pago', fd);
    setEnviando(false);
    if (!res?.success) return setError(res?.error || 'No se pudo registrar el pago.');
    setMsg('Pago/confirmación enviado. La tienda lo verificará.');
    setComprobante(null);
    await ver(sel.id);
    await cargar();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-blush-500 dark:text-blush-300">Mi cuenta</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-plum-800 dark:text-cream-50">Mis pedidos</h1>
        <p className="mt-1 text-sm text-plum-500 dark:text-cream-200/70">{cliente?.nombre} · {cliente?.email}</p>
      </div>

      {msg && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">{msg}</div>}
      {error && <div className="rounded-2xl border border-blush-200 bg-blush-50 px-4 py-3 text-sm text-blush-700 dark:border-blush-500/30 dark:bg-blush-500/10 dark:text-blush-200">{error}</div>}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="card-soft p-5">
          <h2 className="mb-4 font-display text-lg font-semibold text-plum-800 dark:text-cream-50">Historial</h2>
          {cargando ? <p className="text-sm text-plum-500">Cargando...</p> : pedidos.length === 0 ? (
            <p className="text-sm text-plum-500">Aún no tienes pedidos.</p>
          ) : (
            <div className="space-y-3">
              {pedidos.map((p) => (
                <button key={p.id} onClick={() => ver(p.id)} className={`w-full rounded-2xl border p-4 text-left transition ${sel?.id === p.id ? 'border-blush-300 bg-blush-50/50 dark:border-blush-400/40 dark:bg-plum-900/40' : 'border-cream-200 bg-white/70 hover:border-blush-200 dark:border-plum-700 dark:bg-plum-900/20'}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-plum-800 dark:text-cream-50">{p.numero_pedido || `Pedido #${p.id}`}</p>
                      <p className="mt-1 text-xs text-plum-500 dark:text-cream-200/60">{String(p.fecha_pedido || '').slice(0, 10)} · {p.total_items || 0} ítems</p>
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
          <h2 className="mb-4 font-display text-lg font-semibold text-plum-800 dark:text-cream-50">Detalle y confirmación</h2>
          {!sel ? <p className="text-sm text-plum-500">Selecciona un pedido para ver el detalle.</p> : (
            <div className="space-y-4">
              <div className="rounded-2xl bg-cream-50/80 p-4 dark:bg-plum-900/30">
                <p className="font-semibold text-plum-800 dark:text-cream-50">{sel.numero_pedido || `Pedido #${sel.id}`}</p>
                <p className="mt-1 text-xs text-plum-500 dark:text-cream-200/60">Estado: {estadoTxt(sel)} · Total: {formatearUSD(sel.total)}</p>
                <p className="mt-1 text-xs text-plum-500 dark:text-cream-200/60">Entrega: {sel.tipo_entrega || 'Local'}</p>
                {sel.direccion_envio && <p className="mt-1 text-xs text-plum-500 dark:text-cream-200/60">Dirección: {sel.direccion_envio}</p>}
              </div>
              <div className="space-y-2">
                {(sel.detalles || []).map((d) => {
                  const tieneColor = d.color && d.color !== 'Sin color';
                  const tieneTalla = d.talla && d.talla !== 'Sin talla';
                  return (
                    <div key={d.id} className="flex justify-between gap-3 border-b border-cream-100 pb-2 text-sm last:border-0 dark:border-plum-700/50">
                      <div className="min-w-0">
                        <p className="text-plum-700 dark:text-cream-100">{d.producto_nombre || d.descripcion || 'Producto'} <span className="text-plum-400">x{d.cantidad}</span></p>
                        {(tieneColor || tieneTalla) && (
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-plum-400 dark:text-cream-200/55">
                            {tieneColor && (
                              <span className="inline-flex items-center gap-1.5">
                                <span
                                  className="inline-block h-3.5 w-3.5 rounded-full border border-cream-300 shadow-sm dark:border-plum-600"
                                  style={{ backgroundColor: d.color_hex || '#d8cfcf' }}
                                  title={d.color}
                                />
                                <span>{d.color}</span>
                              </span>
                            )}
                            {tieneTalla && <span>Talla {d.talla}</span>}
                          </div>
                        )}
                        {d.sku && <p className="text-[10px] text-plum-400 dark:text-cream-200/45">SKU: {d.sku}</p>}
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-plum-800 dark:text-cream-50">{formatearUSD(d.total_linea || d.importe || 0)}</p>
                        <p className="text-[11px] text-plum-400">{formatearUSD(d.precio || 0)} c/u</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {String(sel.estado) === 'procesada' && String(sel?.pago?.pago_estado || sel?.pago?.estado_pago || '') !== 'pagado' && (
                <form onSubmit={confirmarPago} className="space-y-3 border-t border-cream-200/80 pt-4 dark:border-plum-700/70">
                  <p className="text-sm font-semibold text-plum-800 dark:text-cream-50">Confirmar / actualizar pago</p>
                  <p className="text-xs text-plum-500 dark:text-cream-200/60">Si ya reportaste el pago, puedes enviar una nueva referencia o comprobante. La tienda lo verificará.</p>
                  <select value={pago.forma_pago} onChange={(e) => setPago({ ...pago, forma_pago: e.target.value })} className="w-full rounded-2xl border border-cream-200 bg-white/90 px-4 py-3 text-sm dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50">
                    <option value="transferencia">Transferencia</option>
                    <option value="pago_movil">Pago móvil</option>
                    <option value="efectivo">Efectivo</option>
                    <option value="punto">Punto</option>
                    <option value="zelle">Zelle</option>
                    <option value="paypal">PayPal</option>
                    <option value="otro">Otro</option>
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={pago.banco} onChange={(e) => setPago({ ...pago, banco: e.target.value })} placeholder="Banco" className="w-full rounded-2xl border border-cream-200 bg-white/90 px-4 py-3 text-sm dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50" />
                    <input value={pago.referencia} onChange={(e) => setPago({ ...pago, referencia: e.target.value })} placeholder="Referencia" className="w-full rounded-2xl border border-cream-200 bg-white/90 px-4 py-3 text-sm dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={pago.titular} onChange={(e) => setPago({ ...pago, titular: e.target.value })} placeholder="Titular" className="w-full rounded-2xl border border-cream-200 bg-white/90 px-4 py-3 text-sm dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50" />
                    <input value={pago.cedula} onChange={(e) => setPago({ ...pago, cedula: e.target.value })} placeholder="Cédula/RIF" className="w-full rounded-2xl border border-cream-200 bg-white/90 px-4 py-3 text-sm dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50" />
                  </div>
                  <input type="file" accept="image/*" onChange={(e) => setComprobante(e.target.files?.[0] || null)} className="block w-full text-xs text-plum-500 file:mr-3 file:rounded-full file:border-0 file:bg-blush-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blush-700" />
                  <input value={pago.monto} onChange={(e) => setPago({ ...pago, monto: e.target.value })} placeholder="Monto" className="w-full rounded-2xl border border-cream-200 bg-white/90 px-4 py-3 text-sm dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50" />
                  <button disabled={enviando} className="w-full rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md disabled:opacity-60">{enviando ? 'Enviando...' : 'Enviar confirmación de pago'}</button>
                </form>
              )}
              {String(sel?.pago?.pago_estado || sel?.pago?.estado_pago || '') === 'pagado' && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">Pago verificado por la tienda.</div>
              )}

              <div className="border-t border-cream-200/80 pt-4 dark:border-plum-700/70">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blush-100 text-blush-600 dark:bg-blush-500/15 dark:text-blush-300">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-plum-800 dark:text-cream-50">Historial de mensajes</p>
                      <p className="text-[11px] text-plum-400 dark:text-cream-200/55">Avisos de la tienda sobre este pedido</p>
                    </div>
                  </div>
                  {Array.isArray(sel.mensajes) && sel.mensajes.length > 0 && (
                    <span className="rounded-full bg-blush-100 px-2.5 py-1 text-[10px] font-bold text-blush-600 dark:bg-blush-500/15 dark:text-blush-300">
                      {sel.mensajes.length}
                    </span>
                  )}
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
                            onClick={async () => {
                              const nuevo = abierto ? null : m.id;
                              setMsgAbierto(nuevo);
                              if (nuevo && !m.leida) {
                                setSel((prev) => prev ? { ...prev, mensajes: (prev.mensajes || []).map((x) => x.id === m.id ? { ...x, leida: 1 } : x) } : prev);
                                try { await api.post(`notificaciones-cliente/${m.id}/leer`, {}); } catch { /* noop */ }
                              }
                            }}
                            className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-blush-50/50 dark:hover:bg-plum-800/40"
                          >
                            <span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${m.leida ? 'bg-cream-300 dark:bg-plum-600' : 'bg-blush-500'}`} title={m.leida ? 'Leído' : 'Nuevo'} />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-plum-800 dark:text-cream-50">{m.titulo || 'Mensaje de la tienda'}</p>
                              <p className="mt-0.5 text-[11px] text-plum-400 dark:text-cream-200/55">{fmtFechaHora(m.created_at)}</p>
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
    </div>
  );
}
