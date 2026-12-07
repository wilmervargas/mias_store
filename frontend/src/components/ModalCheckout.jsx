import React, { useEffect, useMemo, useState } from 'react';
import { api, imagenProductoUrl, IMAGEN_SIN_FOTO } from '../utils/api';
import { formatearUSD } from '../utils/formato';
import { useCarrito } from '../context/CarritoContext';
import { useTasas } from '../context/TasasContext';
import { useAuth } from '../context/AuthContext';

const inputCls = 'w-full rounded-2xl border border-cream-200 bg-white/90 px-4 py-3 text-sm text-plum-800 outline-none transition placeholder:text-plum-400/70 focus:border-blush-400 focus:ring-4 focus:ring-blush-300/20 dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50';

const TIPOS_ENTREGA = ['Local', 'Delivery Gratis', 'Delivery Pago', 'Encomienda', 'Punto de Encuentro', 'Otro'];
const FORMAS_PAGO = [
  { value: 'transferencia', label: 'Transferencia' },
  { value: 'pago_movil', label: 'Pago móvil' },
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'punto', label: 'Punto' },
  { value: 'zelle', label: 'Zelle' },
  { value: 'paypal', label: 'PayPal' },
  { value: 'otro', label: 'Otro' },
];

export default function ModalCheckout({ abierto, onCerrar, onVerPedidos }) {
  const { carrito, totalPrecio, vaciarCarrito } = useCarrito();
  const { tasaActual } = useTasas();
  const { cliente } = useAuth();
  const [paso, setPaso] = useState(1);
  const [cotizando, setCotizando] = useState(false);
  const [cotizacion, setCotizacion] = useState(null);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState(null);
  const [comprobante, setComprobante] = useState(null);
  const [form, setForm] = useState({
    tipo_entrega: 'Local',
    direccion_envio: '',
    telefono: '',
    notas: '',
    forma_pago: 'transferencia',
    banco: '',
    cedula: '',
    titular: '',
    correo: '',
    referencia: '',
    fecha_pago: new Date().toISOString().slice(0, 10),
    notas_pago: '',
  });

  useEffect(() => {
    if (!abierto) return;
    setPaso(1); setError(''); setExito(null); setComprobante(null);
    setForm((f) => ({
      ...f,
      telefono: cliente?.telefono || f.telefono || '',
      correo: cliente?.email || f.correo || '',
      titular: cliente?.nombre || f.titular || '',
      direccion_envio: cliente?.direccion || f.direccion_envio || '',
      fecha_pago: new Date().toISOString().slice(0, 10),
    }));
  }, [abierto, cliente]);

  useEffect(() => {
    if (!abierto || !carrito.length) return;
    let activo = true;
    (async () => {
      setCotizando(true);
      const res = await api.post('mis-pedidos/cotizar', { items: carrito.map((i) => ({ producto_id: i.id, cantidad: i.cantidad })) });
      if (!activo) return;
      if (res?.success) setCotizacion(res.datos);
      else setError(res?.error || 'No se pudo validar el carrito.');
      setCotizando(false);
    })();
    return () => { activo = false; };
  }, [abierto, carrito]);

  const total = Number(cotizacion?.total ?? totalPrecio ?? 0);
  const items = cotizacion?.items?.length ? cotizacion.items : carrito;
  const requiereDireccion = form.tipo_entrega !== 'Local';
  const requiereReferencia = form.forma_pago !== 'efectivo';

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const puedeSeguir = () => {
    if (requiereDireccion && !form.direccion_envio.trim()) return 'Indica la dirección o referencia de entrega.';
    if (!form.telefono.trim()) return 'Indica un teléfono de contacto.';
    return '';
  };

  const confirmar = async (e) => {
    e.preventDefault();
    setError('');
    const errPaso = puedeSeguir();
    if (errPaso) { setPaso(1); return setError(errPaso); }
    if (requiereReferencia && !form.referencia.trim()) return setError('Indica la referencia del pago (o selecciona efectivo).');
    if (!carrito.length) return setError('El carrito está vacío.');

    setEnviando(true);
    const payload = {
      items: carrito.map((i) => ({ producto_id: i.id, cantidad: i.cantidad })),
      tipo_entrega: form.tipo_entrega,
      direccion_envio: form.direccion_envio,
      telefono: form.telefono,
      notas: form.notas,
      forma_pago: form.forma_pago,
      banco: form.banco,
      cedula: form.cedula,
      titular: form.titular,
      correo: form.correo,
      referencia: form.referencia,
      fecha_pago: form.fecha_pago,
      notas_pago: form.notas_pago,
      moneda: tasaActual?.id || 'USD',
      modo_tasa: (tasaActual?.id === 'EUR' ? 'eur_bcv' : (tasaActual?.id === 'USDT' ? 'usdt' : 'usd_bcv')),
      tasa_cambio: Number(tasaActual?.tasa || 1),
    };

    let res;
    if (comprobante) {
      const fd = new FormData();
      Object.entries(payload).forEach(([k, v]) => {
        if (k === 'items') fd.append('items', JSON.stringify(v));
        else fd.append(k, v ?? '');
      });
      fd.append('comprobante', comprobante);
      res = await api.postForm('mis-pedidos/checkout', fd);
    } else {
      res = await api.post('mis-pedidos/checkout', payload);
    }

    setEnviando(false);
    if (!res?.success) return setError(res?.error || 'No se pudo completar el pedido.');
    setExito(res.datos?.pedido || res.datos);
    vaciarCarrito();
  };

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-plum-900/60 p-4 backdrop-blur-md">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-hidden rounded-[2rem] border border-cream-200/80 bg-cream-50/95 shadow-2xl dark:border-plum-700/70 dark:bg-plum-800/95">
        <div className="flex items-center justify-between border-b border-cream-200/80 px-6 py-5 dark:border-plum-700/70">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-blush-500 dark:text-blush-300">Checkout</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-plum-800 dark:text-cream-50">{exito ? 'Pedido recibido' : 'Confirmar pedido'}</h2>
          </div>
          <button onClick={onCerrar} className="grid h-9 w-9 place-items-center rounded-full border border-cream-200 bg-white/80 text-plum-600 dark:border-plum-700 dark:bg-plum-900/60 dark:text-cream-100">✕</button>
        </div>

        <div className="max-h-[calc(92vh-88px)] overflow-y-auto px-6 py-5">
          {exito ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-3xl">✓</div>
              <p className="text-lg font-semibold text-plum-800 dark:text-cream-50">Pedido {exito.numero_pedido || `#${exito.id}`} creado</p>
              <p className="text-sm text-plum-500 dark:text-cream-200/70">Tu pago quedó registrado como <b>pendiente de verificación</b>. La tienda lo confirmará.</p>
              <div className="rounded-2xl bg-cream-100/80 p-4 text-left text-sm dark:bg-plum-900/40">
                <p><span className="text-plum-500">Total:</span> <b className="text-plum-800 dark:text-cream-50">{formatearUSD(exito.total)}</b></p>
                <p><span className="text-plum-500">Entrega:</span> {exito.tipo_entrega || 'Local'}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={onCerrar} className="flex-1 rounded-full border border-cream-200 bg-white/80 px-4 py-3 text-xs font-bold uppercase tracking-wide text-plum-700 dark:border-plum-700 dark:bg-plum-900/40 dark:text-cream-100">Seguir viendo</button>
                <button onClick={() => { onCerrar(); onVerPedidos?.(); }} className="flex-1 rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white">Ver mis pedidos</button>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
              <div>
                <p className="mb-3 text-xs font-bold uppercase tracking-wide text-plum-500 dark:text-cream-200/60">Resumen</p>
                <div className="space-y-3">
                  {items.map((item, idx) => (
                    <div key={item.id || item.producto_id || idx} className="flex gap-3 rounded-2xl border border-cream-200/80 bg-white/70 p-3 dark:border-plum-700 dark:bg-plum-900/30">
                      <img src={imagenProductoUrl(item.imagen)} alt="" className="h-14 w-14 rounded-xl bg-cream-100 object-contain p-1" onError={(e) => { e.target.onerror = null; e.target.src = IMAGEN_SIN_FOTO; }} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-plum-800 dark:text-cream-50">{item.nombre}</p>
                        <p className="text-[11px] text-plum-500 dark:text-cream-200/60">x{item.cantidad} · {formatearUSD(item.precio)}</p>
                      </div>
                      <p className="text-sm font-bold text-plum-800 dark:text-cream-50">{formatearUSD((item.precio || 0) * (item.cantidad || 0))}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between rounded-2xl bg-cream-100/80 px-4 py-3 dark:bg-plum-900/40">
                  <span className="text-sm font-semibold text-plum-700 dark:text-cream-100">Total</span>
                  <span className="font-display text-2xl font-semibold text-plum-800 dark:text-cream-50">{formatearUSD(total)}</span>
                </div>
                {cotizando && <p className="mt-2 text-xs text-plum-400">Validando precios y stock...</p>}
              </div>

              <form onSubmit={confirmar} className="space-y-3">
                <div className="flex gap-2">
                  {[1, 2].map((n) => (
                    <button key={n} type="button" onClick={() => setPaso(n)} className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${paso === n ? 'bg-blush-100 text-blush-700 dark:bg-plum-700 dark:text-blush-300' : 'text-plum-500 dark:text-cream-200/60'}`}>
                      {n === 1 ? '1. Entrega' : '2. Pago'}
                    </button>
                  ))}
                </div>

                {error && <div className="rounded-xl border border-blush-200 bg-blush-50 px-3 py-2 text-xs text-blush-700 dark:border-blush-500/30 dark:bg-blush-500/10 dark:text-blush-200">{error}</div>}

                {paso === 1 ? (
                  <>
                    <select className={inputCls} value={form.tipo_entrega} onChange={(e) => set('tipo_entrega', e.target.value)}>
                      {TIPOS_ENTREGA.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <input className={inputCls} placeholder={requiereDireccion ? 'Dirección / referencia de entrega *' : 'Dirección / referencia (opcional)'} value={form.direccion_envio} onChange={(e) => set('direccion_envio', e.target.value)} />
                    <input className={inputCls} placeholder="Teléfono de contacto *" value={form.telefono} onChange={(e) => set('telefono', e.target.value)} />
                    <textarea className={inputCls} rows={3} placeholder="Notas para la tienda (opcional)" value={form.notas} onChange={(e) => set('notas', e.target.value)} />
                    <button type="button" onClick={() => { const err = puedeSeguir(); if (err) return setError(err); setError(''); setPaso(2); }} className="w-full rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md">Continuar al pago</button>
                  </>
                ) : (
                  <>
                    <select className={inputCls} value={form.forma_pago} onChange={(e) => set('forma_pago', e.target.value)}>
                      {FORMAS_PAGO.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <input className={inputCls} placeholder="Banco (opcional)" value={form.banco} onChange={(e) => set('banco', e.target.value)} />
                      <input className={inputCls} placeholder={requiereReferencia ? 'Referencia *' : 'Referencia (opcional)'} value={form.referencia} onChange={(e) => set('referencia', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input className={inputCls} placeholder="Titular (opcional)" value={form.titular} onChange={(e) => set('titular', e.target.value)} />
                      <input className={inputCls} placeholder="Cédula/RIF (opcional)" value={form.cedula} onChange={(e) => set('cedula', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input className={inputCls} type="date" value={form.fecha_pago} onChange={(e) => set('fecha_pago', e.target.value)} />
                      <input className={inputCls} placeholder="Correo (opcional)" value={form.correo} onChange={(e) => set('correo', e.target.value)} />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-plum-500 dark:text-cream-200/65">Comprobante (opcional)</label>
                      <input type="file" accept="image/*" onChange={(e) => setComprobante(e.target.files?.[0] || null)} className="block w-full text-xs text-plum-500 file:mr-3 file:rounded-full file:border-0 file:bg-blush-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blush-700" />
                    </div>
                    <textarea className={inputCls} rows={2} placeholder="Nota del pago (opcional)" value={form.notas_pago} onChange={(e) => set('notas_pago', e.target.value)} />
                    <p className="text-[11px] text-plum-400 dark:text-cream-200/55">El pago quedará pendiente hasta que la tienda lo verifique.</p>
                    <button disabled={enviando || cotizando} className="w-full rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md disabled:opacity-60">
                      {enviando ? 'Procesando...' : `Confirmar pedido · ${formatearUSD(total)}`}
                    </button>
                  </>
                )}
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
