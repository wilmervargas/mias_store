import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { formatearUSD } from '../utils/formato';
import { useAuth } from '../context/AuthContext';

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

  const cargar = async () => {
    setCargando(true);
    const res = await api.get('mis-pedidos');
    if (res?.success) setPedidos(res.datos || []);
    setCargando(false);
  };

  useEffect(() => { cargar(); }, []);

  const ver = async (id) => {
    setMsg(''); setError('');
    const res = await api.get(`mis-pedidos/${id}`);
    if (res?.success) {
      setSel(res.datos);
      setPago((p) => ({ ...p, monto: String(res.datos?.total || ''), forma_pago: res.datos?.pago?.forma_pago || p.forma_pago || 'transferencia' }));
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
                {(sel.detalles || []).map((d) => (
                  <div key={d.id} className="flex justify-between gap-3 text-sm">
                    <span className="text-plum-700 dark:text-cream-100">{d.producto_nombre || d.descripcion || 'Producto'} x{d.cantidad}</span>
                    <span className="font-medium text-plum-800 dark:text-cream-50">{formatearUSD(d.total_linea || d.importe || 0)}</span>
                  </div>
                ))}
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
