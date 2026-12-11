import React, { useEffect, useMemo, useState } from 'react';
import { api, imagenProductoUrl, IMAGEN_SIN_FOTO } from '../utils/api';
import { formatearUSD, formatearBs } from '../utils/formato';
import { useCarrito } from '../context/CarritoContext';
import { useTasas } from '../context/TasasContext';
import { useAuth } from '../context/AuthContext';
import { useEmpresa, nombreEmpresa } from '../hooks/useEmpresa';

const inputCls = 'w-full rounded-2xl border border-cream-200 bg-white/90 px-4 py-3 text-sm text-plum-800 outline-none transition placeholder:text-plum-400/70 focus:border-blush-400 focus:ring-4 focus:ring-blush-300/20 dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50';

const TIPOS_ENTREGA = ['Local', 'En Mano', 'En Puerta', 'Delivery Gratis', 'Delivery Pago', 'Encomienda', 'Punto de Encuentro', 'Otro'];
const FORMAS_PAGO = [
  { value: 'transferencia', label: 'Transferencia' },
  { value: 'pago_movil', label: 'Pago móvil' },
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'punto', label: 'Punto' },
  { value: 'zelle', label: 'Zelle' },
  { value: 'paypal', label: 'PayPal' },
  { value: 'binance', label: 'Binance' },
  { value: 'otro', label: 'Otro' },
];

const BANCOS = [
  '0102 - Banco de Venezuela',
  '0134 - Banesco',
  '0105 - Banco Mercantil',
  '0108 - BBVA Provincial',
  '0175 - Banco Bicentenario',
  '0191 - Banco Nacional de Credito (BNC)',
  '0115 - Banco Exterior',
  '0172 - Bancaribe',
  '0163 - Banco del Tesoro',
  '0151 - Banco Fondo Comun (BFC)',
  '0174 - Banplus',
  '0171 - Banco Activo',
  '0138 - Banco Plaza',
  '0128 - Banco Caroni',
  '0104 - Banco Venezolano de Credito',
  '0168 - Bancrecer',
  '0169 - Mi Banco',
  '0146 - Bangente',
  '0137 - Banco Sofitasa',
  '0156 - 100% Banco',
  'Otro',
];


function InfoDato({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-start justify-between gap-3 text-[12px]">
      <span className="text-plum-500 dark:text-cream-200/60">{label}</span>
      <span className="text-right font-semibold text-plum-800 dark:text-cream-50 break-all">{value}</span>
    </div>
  );
}

function DatosPagoEmpresa({ empresa, formaPago }) {
  if (!empresa) return null;
  const fp = String(formaPago || '').toLowerCase();

  const tieneTransferencia = empresa.banco_nombre || empresa.banco_numero_cuenta || empresa.banco_titular || empresa.banco_rif;
  const tienePagoMovil = empresa.pago_movil_banco || empresa.pago_movil_telefono || empresa.pago_movil_cedula;
  const tieneZelle = !!empresa.zelle;
  const tienePaypal = !!empresa.paypal;
  const tieneBinance = !!empresa.binance;

  let titulo = 'Datos para el pago';
  let contenido = null;
  let vacio = false;

  if (fp === 'transferencia') {
    titulo = 'Datos para transferencia';
    vacio = !tieneTransferencia;
    contenido = (
      <div className="space-y-1.5">
        <InfoDato label="Banco" value={empresa.banco_nombre} />
        <InfoDato label="Tipo de cuenta" value={empresa.banco_tipo_cuenta} />
        <InfoDato label="N° de cuenta" value={empresa.banco_numero_cuenta} />
        <InfoDato label="Titular" value={empresa.banco_titular} />
        <InfoDato label="RIF / Cédula" value={empresa.banco_rif} />
      </div>
    );
  } else if (fp === 'pago_movil') {
    titulo = 'Datos para Pago Móvil';
    vacio = !tienePagoMovil;
    contenido = (
      <div className="space-y-1.5">
        <InfoDato label="Banco" value={empresa.pago_movil_banco} />
        <InfoDato label="Teléfono" value={empresa.pago_movil_telefono} />
        <InfoDato label="Cédula / RIF" value={empresa.pago_movil_cedula} />
      </div>
    );
  } else if (fp === 'zelle') {
    titulo = 'Datos para Zelle';
    vacio = !tieneZelle;
    contenido = <div className="space-y-1.5"><InfoDato label="Zelle" value={empresa.zelle} /></div>;
  } else if (fp === 'paypal') {
    titulo = 'Datos para PayPal';
    vacio = !tienePaypal;
    contenido = <div className="space-y-1.5"><InfoDato label="PayPal" value={empresa.paypal} /></div>;
  } else if (fp === 'binance') {
    titulo = 'Datos para Binance';
    vacio = !tieneBinance;
    contenido = <div className="space-y-1.5"><InfoDato label="Binance Pay / ID" value={empresa.binance} /></div>;
  } else if (fp === 'efectivo') {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 dark:border-emerald-500/20 dark:bg-emerald-500/10">
        <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">Pago en efectivo</p>
        <p className="mt-1 text-[12px] text-emerald-800/80 dark:text-emerald-100/80">Pagarás en efectivo al momento de la entrega o en el local.</p>
      </div>
    );
  } else if (fp === 'punto') {
    return (
      <div className="rounded-2xl border border-cream-200 bg-cream-50/70 px-4 py-3 dark:border-plum-700 dark:bg-plum-900/30">
        <p className="text-[11px] font-bold uppercase tracking-wide text-plum-600 dark:text-cream-100">Pago con punto</p>
        <p className="mt-1 text-[12px] text-plum-500 dark:text-cream-200/70">Pagarás con punto de venta al momento de la entrega o en el local.</p>
      </div>
    );
  } else {
    return null;
  }

  return (
    <div className="rounded-2xl border border-blush-200/70 bg-blush-50/50 px-4 py-3 dark:border-blush-500/20 dark:bg-blush-500/10">
      <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-blush-700 dark:text-blush-300">{titulo}</p>
      {vacio ? (
        <p className="text-[12px] text-plum-500 dark:text-cream-200/70">La tienda aún no ha configurado estos datos. Contáctanos para confirmar la cuenta.</p>
      ) : contenido}
    </div>
  );
}

export default function ModalCheckout({ abierto, onCerrar, onVerPedidos, modoVenta = false, clienteVenta = null }) {
  const { carrito, totalPrecio, vaciarCarrito } = useCarrito();
  const { lista: tasasLista, tasaActual } = useTasas();
  const { cliente: clienteSesion } = useAuth();
  const empresa = useEmpresa();
  const cliente = modoVenta ? clienteVenta : clienteSesion;
  const tasaCobroSeleccionada = useMemo(() => {
    const id = String(tasaActual?.id || 'EUR').toUpperCase();
    return tasasLista.find((t) => t.id === id) || tasasLista.find((t) => t.id === 'EUR') || null;
  }, [tasasLista, tasaActual]);
  const [paso, setPaso] = useState(1);
  const [cotizando, setCotizando] = useState(false);
  const [cotizacion, setCotizacion] = useState(null);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState(null);
  const [comprobante, setComprobante] = useState(null);
  const [avisoNuevo, setAvisoNuevo] = useState(null); // { telefonos: string[], enviado: boolean, mensaje?: string }
  const [form, setForm] = useState({
    tipo_entrega: 'Local',
    direccion_envio: '',
    telefono: '',
    notas: '',
    tipo_pago: 'contado',
    num_cuotas: 1,
    forma_pago: 'transferencia',
    banco: '',
    cedula: '',
    titular: '',
    correo: '',
    referencia: '',
    fecha_pago: new Date().toISOString().slice(0, 10),
    notas_pago: '',
    tipo_persona: 'natural',
  });

  useEffect(() => {
    if (!abierto) return;
    const puedeCreditoCliente = modoVenta ? !!cliente?.id : Number(cliente?.credito_aprobado) === 1;
    setPaso(1); setError(''); setExito(null); setComprobante(null); setAvisoNuevo(null);
    setForm({
      tipo_entrega: 'Local',
      direccion_envio: cliente?.direccion || '',
      telefono: cliente?.telefono || '',
      notas: '',
      tipo_pago: puedeCreditoCliente ? 'credito' : 'contado',
      num_cuotas: Math.min(2, Math.max(1, Number(cliente?.max_cuotas_credito || 2))),
      forma_pago: 'transferencia',
      banco: '',
      cedula: '',
      titular: cliente?.nombre || '',
      correo: cliente?.email || '',
      referencia: '',
      fecha_pago: new Date().toISOString().slice(0, 10),
      notas_pago: '',
      tipo_persona: 'natural',
    });
  }, [abierto, cliente, modoVenta]);

  useEffect(() => {
    if (!abierto || !carrito.length) return;
    if (modoVenta && !clienteVenta?.id) {
      setCotizacion(null);
      setError('Selecciona un cliente para continuar con la venta.');
      return;
    }
    let activo = true;
    (async () => {
      setCotizando(true);
      const endpoint = modoVenta ? 'pedidos/cotizar' : 'mis-pedidos/cotizar';
      const res = await api.post(endpoint, { items: carrito.map((i) => ({ producto_id: i.id, cantidad: i.cantidad })) });
      if (!activo) return;
      if (res?.success) setCotizacion(res.datos);
      else setError(res?.error || 'No se pudo validar el carrito.');
      setCotizando(false);
    })();
    return () => { activo = false; };
  }, [abierto, carrito, modoVenta, clienteVenta?.id]);

  const totalBruto = Number(cotizacion?.total ?? totalPrecio ?? 0);
  const giftcardPct = (Number(cliente?.tiene_giftcard) === 1) ? Math.max(0, Math.min(100, Number(cliente?.descuento_giftcard || 0))) : 0;
  const giftcardMonto = giftcardPct > 0 ? Math.round((totalBruto * (giftcardPct / 100)) * 100) / 100 : 0;
  const total = Math.max(0, Math.round((totalBruto - giftcardMonto) * 100) / 100);
  const items = cotizacion?.items?.length ? cotizacion.items : carrito;
  const requiereDireccion = !['Local', 'En Mano'].includes(form.tipo_entrega);
  const requiereReferencia = form.forma_pago !== 'efectivo';
  const puedeCredito = modoVenta ? !!clienteVenta?.id : Number(cliente?.credito_aprobado) === 1;
  const maxCuotas = Math.max(1, Number((modoVenta ? (clienteVenta?.max_cuotas_credito ?? 1) : (cliente?.max_cuotas_credito ?? 1)) || 1));
  const clienteCreditoAprobado = Number(clienteVenta?.credito_aprobado) === 1;
  const esCredito = modoVenta
    ? (clienteCreditoAprobado && !!clienteVenta?.id)
    : (puedeCredito && form.tipo_pago === 'credito');

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const puedeSeguir = () => {
    if (requiereDireccion && !form.direccion_envio.trim()) return 'Indica la direccion o referencia de entrega.';
    if (!form.telefono.trim()) return 'Indica un telefono de contacto.';
    return '';
  };

  const telefonosEmpresa = useMemo(() => {
    const lista = Array.isArray(empresa?.telefonos) ? empresa.telefonos.filter(Boolean) : [];
    if (lista.length) return lista;
    if (empresa?.telefono) return [String(empresa.telefono)];
    return [];
  }, [empresa]);

  const formatearTelefonoVisible = (t) => {
    const d = String(t || '').replace(/\D/g, '');
    if (d.startsWith('58') && d.length === 12) return `+${d.slice(0, 2)} ${d.slice(2, 6)} ${d.slice(6)}`;
    return d ? `+${d}` : '';
  };

  const continuarDesdeEntrega = async () => {
    const err = puedeSeguir();
    if (err) return setError(err);
    if (esCredito && (Number(form.num_cuotas) < 1 || Number(form.num_cuotas) > maxCuotas)) {
      return setError(`El numero de cuotas debe estar entre 1 y ${maxCuotas}.`);
    }
    setError('');

    // Cliente nuevo (solo checkout cliente, no modo vendedor): mostrar aviso y enviar WhatsApp.
    const esClienteNuevo = !modoVenta && Number(cliente?.credito_aprobado) !== 1;
    if (esClienteNuevo) {
      const nombreTienda = nombreEmpresa(empresa);
      const tels = telefonosEmpresa.length ? telefonosEmpresa : ['(no registrados)'];
      // Mostrar el diálogo inmediatamente (no bloquea por fallo de WS)
      setAvisoNuevo({ telefonos: tels, enviado: false, cargando: true, nombreTienda });
      try {
        const res = await api.post('mis-pedidos/aviso-cliente-nuevo', {});
        const telefonosResp = Array.isArray(res?.datos?.telefonos) && res.datos.telefonos.length ? res.datos.telefonos : tels;
        setAvisoNuevo({
          telefonos: telefonosResp,
          enviado: !!res?.datos?.enviado,
          cargando: false,
          nombreTienda,
        });
      } catch {
        setAvisoNuevo({ telefonos: tels, enviado: false, cargando: false, nombreTienda });
      }
      return;
    }

    setPaso(2);
  };

  const confirmar = async (e) => {
    e.preventDefault();
    setError('');
    if (modoVenta && !clienteVenta?.id) {
      setPaso(1);
      return setError('Selecciona un cliente para registrar la venta.');
    }
    const errPaso = puedeSeguir();
    if (errPaso) { setPaso(1); return setError(errPaso); }
    const esDigitalPago = ['zelle','paypal','binance'].includes(form.forma_pago);
    if (!modoVenta && !esCredito && form.forma_pago !== 'efectivo' && !form.referencia.trim()) return setError('Indica la referencia / número de operación del pago.');
    if (!modoVenta && !esCredito && esDigitalPago && form.forma_pago !== 'binance' && !String(form.correo || '').trim()) return setError('Indica el correo de la cuenta (Zelle/PayPal).');
    if (esCredito && (Number(form.num_cuotas) < 1 || Number(form.num_cuotas) > maxCuotas)) return setError(`El numero de cuotas debe estar entre 1 y ${maxCuotas}.`);
    if (!carrito.length) return setError('El carrito esta vacio.');

    setEnviando(true);
    // Tasa de cobro seleccionada por la tienda (configurable por admin/vendedor/operador).
    const tasaCobro = tasaCobroSeleccionada || tasasLista.find((t) => t.id === 'EUR') || null;
    const monedaTasa = String(tasaCobro?.id || 'EUR').toUpperCase();
    const payload = {
      items: carrito.map((i) => ({ producto_id: i.id, cantidad: i.cantidad })),
      tipo_entrega: form.tipo_entrega,
      direccion_envio: form.direccion_envio,
      telefono: form.telefono,
      notas: form.notas,
      tipo_pago: esCredito ? 'credito' : 'contado',
      num_cuotas: esCredito ? Math.min(maxCuotas, Math.max(1, Number(form.num_cuotas || maxCuotas))) : undefined,
      periodo_dias: esCredito ? 15 : undefined,
      forma_pago: esCredito ? undefined : form.forma_pago,
      banco: esCredito ? '' : form.banco,
      cedula: esCredito ? '' : form.cedula,
      titular: esCredito ? '' : form.titular,
      correo: esCredito ? '' : form.correo,
      referencia: esCredito ? '' : form.referencia,
      fecha_pago: esCredito ? '' : form.fecha_pago,
      notas_pago: esCredito ? '' : form.notas_pago,
      moneda: monedaTasa,
      modo_tasa: monedaTasa.toLowerCase(),
      tasa_cambio: Number(tasaCobro?.tasa || 1),
    };
    if (modoVenta && clienteVenta?.id) payload.cliente_id = clienteVenta.id;

    const endpoint = modoVenta ? 'pedidos/checkout' : 'mis-pedidos/checkout';
    let res;
    if (comprobante) {
      const fd = new FormData();
      Object.entries(payload).forEach(([k, v]) => {
        if (k === 'items') fd.append('items', JSON.stringify(v));
        else if (v !== undefined && v !== null) fd.append(k, v);
      });
      fd.append('comprobante', comprobante);
      res = await api.postForm(endpoint, fd);
    } else {
      res = await api.post(endpoint, payload);
    }

    if (!res?.success) {
      setEnviando(false);
      return setError(res?.error || 'No se pudo completar el pedido.');
    }

    const pedidoCreado = res.datos?.pedido || res.datos || null;

    setEnviando(false);
    setExito(pedidoCreado || {});
    vaciarCarrito();
  };

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-plum-900/60 p-4 backdrop-blur-md">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-hidden rounded-[2rem] border border-cream-200/80 bg-cream-50/95 shadow-2xl dark:border-plum-700/70 dark:bg-plum-800/95">
        <div className="flex items-center justify-between border-b border-cream-200/80 px-6 py-5 dark:border-plum-700/70">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-blush-500 dark:text-blush-300">Checkout</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-plum-800 dark:text-cream-50">{exito ? (modoVenta ? 'Pedido enviado' : 'Pedido recibido') : (modoVenta ? 'Enviar pedido' : 'Confirmar pedido')}</h2>
          </div>
          <button onClick={onCerrar} className="grid h-9 w-9 place-items-center rounded-full border border-cream-200 bg-white/80 text-plum-600 dark:border-plum-700 dark:bg-plum-900/60 dark:text-cream-100">X</button>
        </div>

        <div className="max-h-[calc(92vh-88px)] overflow-y-auto px-6 py-5">
          {modoVenta && (
            <div className={`mb-4 rounded-2xl border px-4 py-3 text-sm ${clienteVenta?.id ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200' : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200'}`}>
              <p className="text-[10px] font-bold uppercase tracking-wide opacity-80">Venta por vendedor</p>
              {clienteVenta?.id ? (
                <p className="mt-1 font-semibold">Cliente: {clienteVenta.nombre || 'Cliente'}{clienteVenta.codigo ? ` (${clienteVenta.codigo})` : ''}</p>
              ) : (
                <p className="mt-1 font-semibold">Selecciona un cliente en la tienda antes de confirmar la venta.</p>
              )}
            </div>
          )}
          {exito ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-3xl">OK</div>
              <p className="text-lg font-semibold text-plum-800 dark:text-cream-50">Pedido {exito.numero_pedido || `#${exito.id}`} creado</p>
              <p className="text-sm text-plum-500 dark:text-cream-200/70">
                {modoVenta
                  ? 'Pedido registrado. Ve a Pedidos para procesarlo y luego confirmar la entrega.'
                  : (String(exito.tipo_pago || '').toLowerCase() === 'credito'
                    ? 'Tu pedido a crédito fue registrado. Puedes ver el detalle en Mis pedidos.'
                    : 'Tu pago quedó registrado como pendiente de verificación. La tienda lo confirmará.')}
              </p>
              <div className="rounded-2xl bg-cream-100/80 p-4 text-left text-sm dark:bg-plum-900/40">
                <p><span className="text-plum-500">Total:</span> <b className="text-plum-800 dark:text-cream-50">{formatearUSD(exito.total)}</b></p>
                <p><span className="text-plum-500">Entrega:</span> {exito.tipo_entrega || 'Local'}</p>
                <p><span className="text-plum-500">Tipo:</span> {String(exito.tipo_pago || (esCredito ? 'credito' : 'contado')).toLowerCase() === 'credito' ? 'Crédito' : 'Contado'}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={onCerrar} className="flex-1 rounded-full border border-cream-200 bg-white/80 px-4 py-3 text-xs font-bold uppercase tracking-wide text-plum-700 dark:border-plum-700 dark:bg-plum-900/40 dark:text-cream-100">Seguir viendo</button>
                <button onClick={() => { onCerrar(); onVerPedidos?.(); }} className="flex-1 rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white">{modoVenta ? 'Ir a pedidos' : 'Ver mis pedidos'}</button>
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
                        <p className="text-[11px] text-plum-500 dark:text-cream-200/60">x{item.cantidad} - {formatearUSD(item.precio)}</p>
                      </div>
                      <p className="text-sm font-bold text-plum-800 dark:text-cream-50">{formatearUSD((item.precio || 0) * (item.cantidad || 0))}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-2xl bg-cream-100/80 px-4 py-3 dark:bg-plum-900/40 space-y-1">
                  {giftcardMonto > 0 && (
                    <>
                      <div className="flex items-center justify-between text-sm text-plum-500 dark:text-cream-200/70">
                        <span>Subtotal</span>
                        <span>{formatearUSD(totalBruto)}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm text-emerald-700 dark:text-emerald-300">
                        <span>Descuento GiftCard ({giftcardPct}%)</span>
                        <span>-{formatearUSD(giftcardMonto)}</span>
                      </div>
                    </>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-plum-700 dark:text-cream-100">Total</span>
                    <span className="font-display text-2xl font-semibold text-plum-800 dark:text-cream-50">{formatearUSD(total)}</span>
                  </div>
                  {(() => {
                    const tasa = Number(tasaCobroSeleccionada?.tasa || 0);
                    const moneda = String(tasaCobroSeleccionada?.id || tasaCobroSeleccionada?.moneda || 'EUR').toUpperCase();
                    const montoBs = tasa > 0 ? total * tasa : null;
                    return montoBs !== null ? (
                      <div className="border-t border-cream-200/70 pt-2 dark:border-plum-700/50">
                        <div className="flex items-center justify-between text-sm text-plum-600 dark:text-cream-200/80">
                          <span>Total en Bs</span>
                          <span className="font-semibold">{formatearBs(montoBs)}</span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-plum-400 dark:text-cream-200/55">
                          Tasa {moneda}: {tasa.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs/USD
                        </p>
                      </div>
                    ) : null;
                  })()}
                </div>
                {cotizando && <p className="mt-2 text-xs text-plum-400">Validando precios y stock...</p>}
              </div>

              <form onSubmit={confirmar} className="space-y-3">
                <div className="flex gap-2">
                  {[1, 2].map((n) => (
                    <button key={n} type="button" onClick={() => setPaso(n)} className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${paso === n ? 'bg-blush-100 text-blush-700 dark:bg-plum-700 dark:text-blush-300' : 'text-plum-500 dark:text-cream-200/60'}`}>
                      {n === 1 ? '1. Entrega' : (esCredito ? '2. Confirmar' : '2. Pago')}
                    </button>
                  ))}
                </div>

                {error && <div className="rounded-xl border border-blush-200 bg-blush-50 px-3 py-2 text-xs text-blush-700 dark:border-blush-500/30 dark:bg-blush-500/10 dark:text-blush-200">{error}</div>}

                {paso === 1 ? (
                  <>
                    <select className={inputCls} value={form.tipo_entrega} onChange={(e) => set('tipo_entrega', e.target.value)}>
                      {TIPOS_ENTREGA.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <input className={inputCls} placeholder={requiereDireccion ? 'Direccion / referencia de entrega *' : 'Direccion / referencia (opcional)'} value={form.direccion_envio} onChange={(e) => set('direccion_envio', e.target.value)} />
                    <input className={inputCls} placeholder="Telefono de contacto *" value={form.telefono} onChange={(e) => set('telefono', e.target.value)} />
                    <textarea className={inputCls} rows={3} placeholder="Notas para la tienda (opcional)" value={form.notas} onChange={(e) => set('notas', e.target.value)} />

                    {(puedeCredito && !modoVenta) && (
                      <div className="rounded-2xl border border-cream-200/80 bg-cream-50/70 p-3 space-y-2 dark:border-plum-700 dark:bg-plum-900/30">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-plum-500 dark:text-cream-200/70">Tipo de compra</p>
                        <div className="grid grid-cols-2 gap-2">
                          <button type="button" onClick={() => set('tipo_pago', 'contado')} className={`rounded-xl px-3 py-2 text-xs font-bold border ${!esCredito ? 'bg-blush-100 text-blush-700 border-blush-200' : 'bg-white/70 text-plum-600 border-cream-200 dark:bg-plum-900/40 dark:text-cream-100 dark:border-plum-700'}`}>Contado</button>
                          <button type="button" onClick={() => setForm((f) => ({ ...f, tipo_pago: 'credito', num_cuotas: Math.min(2, maxCuotas) }))} className={`rounded-xl px-3 py-2 text-xs font-bold border ${esCredito ? 'bg-blush-100 text-blush-700 border-blush-200' : 'bg-white/70 text-plum-600 border-cream-200 dark:bg-plum-900/40 dark:text-cream-100 dark:border-plum-700'}`}>Crédito</button>
                        </div>
                        {esCredito && (
                          <p className="text-[11px] text-plum-500 dark:text-cream-200/70">
                            Crédito en hasta {maxCuotas} cuota(s).
                          </p>
                        )}
                      </div>
                    )}


                    <button type="button" onClick={continuarDesdeEntrega} className="w-full rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md">{modoVenta ? 'Continuar' : (esCredito ? 'Continuar' : 'Continuar al pago')}</button>
                  </>
                ) : (
                  esCredito ? (
                    <>
                      <div className="rounded-2xl border border-cream-200/80 bg-cream-50/70 p-4 space-y-3 dark:border-plum-700 dark:bg-plum-900/30">
                        <p className="text-sm font-semibold text-plum-800 dark:text-cream-50">{modoVenta ? 'Enviar pedido a crédito' : 'Compra a crédito'}</p>
                        <p className="text-xs text-plum-500 dark:text-cream-200/70">{modoVenta ? `Se enviará el pedido a crédito para ${clienteVenta?.nombre || 'el cliente'}.` : 'Se creará el pedido a crédito siguiendo las reglas del sistema.'}</p>
                        <label className="block">
                          <span className="mb-1 block text-[11px] font-semibold text-plum-600 dark:text-cream-100">Cantidad de cuotas (máx. {maxCuotas})</span>
                          <input type="number" min={1} max={maxCuotas} className={inputCls} value={form.num_cuotas} onChange={(e) => set('num_cuotas', Math.max(1, Math.min(maxCuotas, Number(e.target.value || 1))))} />
                        </label>
                      </div>
                      <textarea className={inputCls} rows={2} placeholder="Nota (opcional)" value={form.notas_pago} onChange={(e) => set('notas_pago', e.target.value)} />
                      <button disabled={enviando || cotizando} className="w-full rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md disabled:opacity-60">
                        {enviando ? 'Procesando...' : (modoVenta ? `Enviar pedido a crédito - ${formatearUSD(total)}` : `Confirmar pedido a crédito - ${formatearUSD(total)}`)}
                      </button>
                    </>
                  ) : (
                    <>
                      <select className={inputCls} value={form.forma_pago} onChange={(e) => set('forma_pago', e.target.value)}>
                        {FORMAS_PAGO.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                      </select>
                      <DatosPagoEmpresa empresa={empresa} formaPago={form.forma_pago} />

                      {(() => {
                        const fp = form.forma_pago;
                        const esDigital = ['zelle', 'paypal', 'binance'].includes(fp);
                        const esBanco = ['transferencia', 'pago_movil'].includes(fp);
                        const esEfectivo = fp === 'efectivo';
                        const labelCorreo = fp === 'binance' ? 'Correo / ID Binance Pay (opcional)' : (esDigital ? 'Correo de la cuenta *' : 'Correo (opcional)');
                        const labelRef = esDigital ? 'N° de referencia / operación *' : (requiereReferencia ? 'Referencia *' : 'Referencia (opcional)');
                        return (
                          <>
                            {esBanco && (
                              <div className="grid grid-cols-2 gap-2">
                                <select className={inputCls} value={form.banco} onChange={(e) => set('banco', e.target.value)}>
                                  <option value="">Seleccionar banco...</option>
                                  {BANCOS.map((b) => <option key={b} value={b}>{b}</option>)}
                                </select>
                                <input className={inputCls} placeholder={labelRef} value={form.referencia} onChange={(e) => set('referencia', e.target.value)} />
                              </div>
                            )}

                            {esBanco && (
                              <div className="grid grid-cols-2 gap-2">
                                <select className={inputCls} value={form.tipo_persona} onChange={(e) => set('tipo_persona', e.target.value)}>
                                  <option value="natural">Persona natural</option>
                                  <option value="comercio">Comercio / Jurídica</option>
                                </select>
                                <input className={inputCls} placeholder={form.tipo_persona === 'comercio' ? 'J-12345678-9' : 'V-12345678'} value={form.cedula} onChange={(e) => set('cedula', e.target.value)} />
                              </div>
                            )}

                            {esBanco && (
                              <div className="grid grid-cols-2 gap-2">
                                <input className={inputCls} placeholder="Titular (opcional)" value={form.titular} onChange={(e) => set('titular', e.target.value)} />
                                <input className={inputCls} type="date" value={form.fecha_pago} onChange={(e) => set('fecha_pago', e.target.value)} />
                              </div>
                            )}

                            {esDigital && (
                              <div className="grid grid-cols-2 gap-2">
                                <input className={inputCls} type="email" placeholder={labelCorreo} value={form.correo} onChange={(e) => set('correo', e.target.value)} />
                                <input className={inputCls} placeholder={labelRef} value={form.referencia} onChange={(e) => set('referencia', e.target.value)} />
                              </div>
                            )}

                            {esDigital && (
                              <input className={inputCls} type="date" value={form.fecha_pago} onChange={(e) => set('fecha_pago', e.target.value)} />
                            )}

                            {(!esBanco && !esDigital) && (
                              <div className="grid grid-cols-2 gap-2">
                                <input className={inputCls} placeholder={labelRef} value={form.referencia} onChange={(e) => set('referencia', e.target.value)} />
                                <input className={inputCls} type="date" value={form.fecha_pago} onChange={(e) => set('fecha_pago', e.target.value)} />
                              </div>
                            )}

                            {esBanco && (
                              <input className={inputCls} type="email" placeholder="Correo (opcional)" value={form.correo} onChange={(e) => set('correo', e.target.value)} />
                            )}

                            {!esEfectivo && (
                              <div>
                                <label className="mb-1 block text-[11px] font-semibold text-plum-500 dark:text-cream-200/65">Comprobante (opcional)</label>
                                <input type="file" accept="image/*" onChange={(e) => setComprobante(e.target.files?.[0] || null)} className="block w-full text-xs text-plum-500 file:mr-3 file:rounded-full file:border-0 file:bg-blush-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blush-700" />
                              </div>
                            )}

                            <textarea className={inputCls} rows={2} placeholder="Nota del pago (opcional)" value={form.notas_pago} onChange={(e) => set('notas_pago', e.target.value)} />
                            <p className="text-[11px] text-plum-400 dark:text-cream-200/55">El pago quedará pendiente hasta que la tienda lo verifique.</p>
                            <button disabled={enviando || cotizando} className="w-full rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md disabled:opacity-60">
                              {enviando ? 'Procesando...' : `Confirmar pedido - ${formatearUSD(total)}`}
                            </button>
                          </>
                        );
                      })()}
                    </>
                  )
                )}
              </form>
            </div>
          )}
        </div>
      </div>

      {avisoNuevo && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-plum-900/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[1.75rem] border border-cream-200/80 bg-cream-50/98 p-6 shadow-2xl dark:border-plum-700/70 dark:bg-plum-800/98">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-amber-100 text-2xl dark:bg-amber-500/15">!</div>
            <p className="text-center text-[10px] font-bold uppercase tracking-[0.22em] text-blush-500 dark:text-blush-300">Cliente nuevo</p>
            <h3 className="mt-2 text-center font-display text-2xl font-semibold text-plum-800 dark:text-cream-50">Comunícate con la tienda</h3>
            <p className="mt-3 text-center text-sm leading-relaxed text-plum-600 dark:text-cream-100/80">
              Como eres un cliente nuevo, para continuar con tu pedido debes comunicarte con los administradores de <span className="font-semibold text-plum-800 dark:text-cream-50">{avisoNuevo.nombreTienda || nombreEmpresa(empresa)}</span> a través de {avisoNuevo.telefonos.length === 1 ? 'este teléfono' : 'estos teléfonos'}:
            </p>

            <div className="mt-4 space-y-2">
              {avisoNuevo.telefonos.map((t, i) => {
                const limpio = String(t).replace(/\D/g, '');
                const visible = formatearTelefonoVisible(t);
                const esPlaceholder = !limpio || visible === '';
                return esPlaceholder ? (
                  <div key={i} className="rounded-2xl border border-cream-200 bg-white/80 px-4 py-3 text-center text-sm font-semibold text-plum-700 dark:border-plum-700 dark:bg-plum-900/40 dark:text-cream-100">{String(t)}</div>
                ) : (
                  <a
                    key={i}
                    href={`https://wa.me/${limpio}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200 dark:hover:bg-emerald-500/20"
                  >
                    <span>{visible}</span>
                    <span className="text-[11px] font-bold uppercase tracking-wide opacity-80">WhatsApp</span>
                  </a>
                );
              })}
            </div>

            <p className="mt-4 text-center text-[11px] text-plum-400 dark:text-cream-200/55">
              {avisoNuevo.cargando
                ? 'Enviando aviso por WhatsApp...'
                : (avisoNuevo.enviado
                  ? 'También te enviamos este mensaje por WhatsApp.'
                  : 'Si ya te contactaste con la tienda, espera a que aprueben tu cuenta para continuar.')}
            </p>

            <button
              type="button"
              onClick={() => setAvisoNuevo(null)}
              className="mt-5 w-full rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
