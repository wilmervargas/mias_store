import { useCallback, useEffect, useState } from 'react';
import { api, imagenUrl } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../ui/ToastProvider';
import Boton from '../ui/Boton';
import PageHeader from '../ui/PageHeader';
import { BarraFiltros, Buscador } from '../ui/BarraFiltros';
import { Campo, Input, Select, TextArea } from '../ui/Campo';
import { Acciones, Tabla, Td, Th } from '../ui/Tabla';
import Modal from '../ui/Modal';
import BurbujaNotificaciones, { usePendientesNotificaciones } from './NotificacionesPedido';
import { exportarExcel, exportarPDF } from '../../utils/reportes';
import { usePaginacion } from '../../hooks/usePaginacion';
import Paginacion from '../ui/Paginacion';

const fmtUSD = (v) => { const n = Number(v); return Number.isFinite(n) ? `USD ${new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}` : '-'; };
const fmtBs = (v) => { const n = Number(v); return Number.isFinite(n) ? `Bs ${new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}` : '-'; };
const fmtFecha = (v) => { if (!v) return '—'; const s = String(v).slice(0, 10); const [y, m, d] = s.split('-'); return y && m && d ? `${d}/${m}/${y}` : s; };
const hoyISO = () => new Date().toISOString().slice(0, 10);

const BANCOS_VE = [
  { codigo: '0102', nombre: 'Banco de Venezuela' },
  { codigo: '0104', nombre: 'Venezolano de Crédito' },
  { codigo: '0105', nombre: 'Banco Mercantil' },
  { codigo: '0108', nombre: 'BBVA Provincial' },
  { codigo: '0114', nombre: 'Bancaribe' },
  { codigo: '0115', nombre: 'Banco Exterior' },
  { codigo: '0128', nombre: 'Banco Caroní' },
  { codigo: '0134', nombre: 'Banesco' },
  { codigo: '0137', nombre: 'Banco Sofitasa' },
  { codigo: '0138', nombre: 'Banco Plaza' },
  { codigo: '0146', nombre: 'Bangente' },
  { codigo: '0151', nombre: 'BFC Banco Fondo Común' },
  { codigo: '0156', nombre: '100% Banco' },
  { codigo: '0157', nombre: 'DelSur Banco Universal' },
  { codigo: '0163', nombre: 'Banco del Tesoro' },
  { codigo: '0166', nombre: 'Banco Agrícola de Venezuela' },
  { codigo: '0168', nombre: 'Bancrecer' },
  { codigo: '0169', nombre: 'Mi Banco' },
  { codigo: '0171', nombre: 'Banco Activo' },
  { codigo: '0172', nombre: 'Bancamiga' },
  { codigo: '0174', nombre: 'Banplus' },
  { codigo: '0175', nombre: 'Banco Bicentenario' },
  { codigo: '0177', nombre: 'BANFANB' },
  { codigo: '0191', nombre: 'Banco Nacional de Crédito (BNC)' },
];

const FORMAS_PAGO = ['Efectivo', 'Pago Móvil', 'Transferencia', 'Zelle', 'PayPal', 'Binance', 'Otra forma de pago'];

const normalizarTelefonoWa = (tel) => {
  let d = String(tel || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('0')) d = `58${d.slice(1)}`;
  if (!d.startsWith('58') && d.length === 10 && d.startsWith('4')) d = `58${d}`;
  return d;
};

const fmtMontoCuota = (monto, moneda) => {
  const n = Number(monto);
  if (!Number.isFinite(n)) return '-';
  const m = String(moneda || 'USD').toUpperCase();
  if (m === 'USD') return fmtUSD(n);
  return `${m} ${new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;
};

const etiquetaModoTasa = (modo) => {
  const m = String(modo || '').toLowerCase();
  return ({ usd_bcv: 'Dolar BCV', eur_bcv: 'Euro', usdt: 'USDT', ajuste: 'Personalizada', pedido: 'Tasa del pedido' })[m] || '';
};

// Etiqueta legible de la moneda configurada como tasa de cobro de la empresa.
const etiquetaMonedaTasa = (moneda) => {
  const m = String(moneda || '').toUpperCase();
  return ({ USD: 'Dólar BCV', EUR: 'Euro BCV', USDT: 'USDT', AJU: 'Ajuste' })[m] || m;
};

// Los recordatorios de pago usan la tasa de cobro configurada en la empresa
// (no la tasa contratada del pedido ni un dolar por defecto).
const resolverTasaCobro = ({ empresa, tasasDia }) => {
  const moneda = String(empresa?.tasa_cobro || 'EUR').toUpperCase();
  const tasa = Number(tasasDia?.[moneda] || 0);
  return { moneda, tasa, etiqueta: `Tasa de cobro (${etiquetaMonedaTasa(moneda)})` };
};

const resolverTasaMensaje = ({ pedido, pago, tasasDia }) => {
  const tasaPedido = Number(pedido?.tasa_cambio || pedido?.pedido_tasa_cambio || pedido?.tasa || 0);
  const modoPedido = String(pedido?.modo_tasa || pedido?.pedido_modo_tasa || pedido?.modo_tasa_pedido || '').toLowerCase();
  let modo = modoPedido || 'pedido';
  let tasa = tasaPedido;

  const pagoRegistrado = pago && (
    ['pagado', 'parcial'].includes(String(pago.estado || '').toLowerCase())
    || Number(pago.monto_pagado || 0) > 0
    || String(pago.fecha_pago || '').trim() !== ''
  );

  if (pagoRegistrado) {
    const nota = String(pago?.notas || '');
    const mTasa = nota.match(/Monto Bs:.*\((.+):\s*([0-9][0-9.\,]*)\)\s*(?:\|.*)?$/i);
    if (mTasa) {
      const etiqueta = String(mTasa[1] || '').trim().toLowerCase();
      const tasaNum = parseFloat(String(mTasa[2] || '').replace(/\./g, '').replace(',', '.'));
      if (Number.isFinite(tasaNum) && tasaNum > 0) tasa = tasaNum;
      if (etiqueta.includes('dolar') || etiqueta.includes('usd bcv')) modo = 'usd_bcv';
      else if (etiqueta.includes('euro')) modo = 'eur_bcv';
      else if (etiqueta.includes('usdt')) modo = 'usdt';
      else if (etiqueta.includes('ajustada') || etiqueta.includes('personalizada')) modo = 'ajuste';
      else if (etiqueta.includes('pedido')) modo = modoPedido || 'pedido';
      else {
        const candidates = [
          ['usd_bcv', Number(tasasDia?.USD || 0)],
          ['eur_bcv', Number(tasasDia?.EUR || 0)],
          ['usdt', Number(tasasDia?.USDT || 0)],
          ['ajuste', Number(tasasDia?.AJU || 0)],
          ['pedido', Number(tasaPedido || 0)],
        ];
        const match = candidates.find(([, v]) => Number(v) > 0 && Math.abs(Number(v) - tasaNum) < 0.01);
        if (match) modo = match[0];
      }
    } else if (Number(pago?.tasa_cambio || 0) > 0) {
      tasa = Number(pago.tasa_cambio);
    }
  }

  if (!(tasa > 0)) {
    tasa = tasaPedido > 0 ? tasaPedido : Number(tasasDia?.USD || 0);
    if (!modoPedido && !(tasaPedido > 0)) modo = 'usd_bcv';
  }

  const tipo = etiquetaModoTasa(modo) || etiquetaModoTasa(modoPedido) || 'Tasa';
  const esTasaPedido = !(pago && (['pagado', 'parcial'].includes(String(pago.estado || '').toLowerCase()) || Number(pago.monto_pagado || 0) > 0 || String(pago.fecha_pago || '').trim() !== '')) && (tasaPedido > 0);
  const modoLabel = etiquetaModoTasa(modoPedido) || etiquetaModoTasa(modo) || (String(pedido?.moneda || '').toUpperCase() === 'EUR' ? 'Euro BCV' : (String(pedido?.moneda || '').toUpperCase() === 'USDT' ? 'USDT' : 'Dolar BCV'));
  const etiqueta = esTasaPedido
    ? `Tasa contratada (${modoLabel})`
    : ((modo === 'pedido' || (!modo && modoPedido))
      ? `Tasa contratada (${modoLabel})`
      : tipo);
  return { tasa: Number(tasa || 0), modo, etiqueta };
};

const construirMensajeCobro = ({ empresa, row, cuotas, tasasDia }) => {
  const nombreEmpresa = (empresa?.nombre_comercial || empresa?.razon_social || 'Nuestra empresa').trim();
  const cliente = row?.cliente_nombre || '-';
  const numero = row?.numero_pedido || '-';
  const tasaInfo = resolverTasaCobro({ empresa, tasasDia });
  const fmtBs = (v) => `Bs ${Number(v || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  if (Array.isArray(cuotas) && cuotas.length > 0) {
    const ordenadas = [...cuotas].sort(
      (a, b) => Number(a.numero_cuota || 0) - Number(b.numero_cuota || 0)
        || String(a.fecha_vencimiento || '').localeCompare(String(b.fecha_vencimiento || ''))
    );

    const lineas = ordenadas.map((c) => {
      const vencimiento = String(c.fecha_vencimiento || '').slice(0, 10);
      const monto = Number(c.monto || 0);
      const pagado = Number(c.monto_pagado || 0);
      const resta = Math.max(0, monto - pagado);
      const estado = String(c.estado || '').toLowerCase();
      let detalleEstado;

      if (estado === 'pagado') {
        detalleEstado = `Pagada${c.fecha_pago ? ` el ${fmtFecha(c.fecha_pago)}` : ''}`;
      } else if (estado === 'parcial' || (pagado > 0 && resta > 0)) {
        detalleEstado = `Parcial - pagado ${fmtMontoCuota(pagado, c.moneda)} - resta ${fmtMontoCuota(resta, c.moneda)}`;
      } else {
        detalleEstado = `Pendiente${vencimiento && vencimiento < hoyISO() ? ' (vencida)' : ''}`;
      }

      return `- #${c.numero_cuota || '?'} - ${fmtFecha(vencimiento)} - ${fmtMontoCuota(monto, c.moneda)} - ${detalleEstado}`;
    });

    const totalPendiente = ordenadas.reduce(
      (s, c) => (String(c.estado || '').toLowerCase() === 'pagado'
        ? s
        : s + Math.max(0, Number(c.monto || 0) - Number(c.monto_pagado || 0))),
      0
    );
    const moneda = ordenadas[0]?.moneda || 'USD';

    return [
      `*${nombreEmpresa}*`,
      '',
      `Hola *${cliente}*,`,
      `Le compartimos el estado de las cuotas de su pedido *${numero}*.`,
      '',
      '*Cuotas:*',
      ...lineas,
      '',
      `*Total pendiente:* ${fmtMontoCuota(totalPendiente, moneda)}`,
      ...(tasaInfo.tasa > 0 ? [
        `*${tasaInfo.etiqueta}:* ${fmtBs(tasaInfo.tasa)}`,
      ] : []),
      '',
      'Por favor, comuniquese con nosotros para coordinar su pago. Gracias!',
    ].join('\n');
  }

  return [
    `*${nombreEmpresa}*`,
    '',
    `Hola *${cliente}*,`,
    'Le recordamos que tiene pagos pendientes con nosotros.',
    '',
    `- *Pedido:* ${numero}`,
    `- *Saldo pendiente:* ${fmtUSD(row?.saldo_pendiente)}`,
    ...(tasaInfo.tasa > 0 ? [
      `- *${tasaInfo.etiqueta}:* ${fmtBs(tasaInfo.tasa)}`,
    ] : []),
    '',
    'Por favor, comuniquese con nosotros para coordinar su pago. Gracias!',
  ].join('\n');
};

const construirMensajePago = ({ empresa, row, cuotas, tasasDia }) => {
  const nombreEmpresa = (empresa?.nombre_comercial || empresa?.razon_social || 'Nuestra empresa').trim();
  const cliente = row?.cliente_nombre || '-';
  const numero = row?.numero_pedido || '-';
  const lista = Array.isArray(cuotas) ? cuotas : [];
  const esPagada = (c) => String(c.estado || '').toLowerCase() === 'pagado';
  const fmtBs = (v) => `Bs ${Number(v || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const lineaCuota = (c, { incluirPago = false } = {}) => {
    const vencimiento = String(c.fecha_vencimiento || '').slice(0, 10);
    const monto = Number(c.monto || 0);
    const pagado = Number(c.monto_pagado || 0);
    const resta = Math.max(0, monto - pagado);
    const estado = String(c.estado || '').toLowerCase();
    let detalle;

    const extraPago = [];
    if (c.forma_pago) extraPago.push(c.forma_pago);
    if (c.banco) extraPago.push(`Banco: ${c.banco}`);
    if (c.referencia) extraPago.push(`Ref: ${c.referencia}`);
    if (c.cedula) extraPago.push(`CI/RIF: ${c.cedula}`);
    if (c.titular) extraPago.push(`Titular: ${c.titular}`);
    const extraTxt = (incluirPago && extraPago.length) ? ` - ${extraPago.join(' - ')}` : '';

    if (estado === 'pagado') {
      detalle = `Pagada${c.fecha_pago ? ` el ${fmtFecha(c.fecha_pago)}` : ''}${extraTxt}`;
    } else if (estado === 'parcial' || (pagado > 0 && resta > 0)) {
      detalle = `Parcial - abonado ${fmtMontoCuota(pagado, c.moneda)} - resta ${fmtMontoCuota(resta, c.moneda)}${c.fecha_pago ? ` - ${fmtFecha(c.fecha_pago)}` : ''}${extraTxt}`;
    } else {
      detalle = `Pendiente${vencimiento && vencimiento < hoyISO() ? ' (vencida)' : ''}`;
    }

    return `- #${c.numero_cuota || '?'} - ${fmtFecha(vencimiento)} - ${fmtMontoCuota(monto, c.moneda)} - ${detalle}`;
  };

  const ordenadas = [...lista].sort(
    (a, b) => Number(a.numero_cuota || 0) - Number(b.numero_cuota || 0)
      || String(a.fecha_vencimiento || '').localeCompare(String(b.fecha_vencimiento || ''))
  );
  const pagadas = ordenadas.filter(esPagada);
  const pendientes = ordenadas.filter((c) => !esPagada(c));
  const conPago = ordenadas.filter((c) => {
    const estado = String(c.estado || '').toLowerCase();
    return estado === 'pagado' || estado === 'parcial' || Number(c.monto_pagado || 0) > 0 || String(c.fecha_pago || '').trim() !== '';
  });
  const pagoReciente = [...conPago].sort((a, b) => {
    const fa = String(a.fecha_pago || a.updated_at || '').slice(0, 10);
    const fb = String(b.fecha_pago || b.updated_at || '').slice(0, 10);
    if (fa !== fb) return fb.localeCompare(fa);
    return Number(b.id || b.numero_cuota || 0) - Number(a.id || a.numero_cuota || 0);
  })[0] || null;
  const totalPendiente = pendientes.reduce(
    (s, c) => s + Math.max(0, Number(c.monto || 0) - Number(c.monto_pagado || 0)),
    0
  );
  const moneda = ordenadas[0]?.moneda || 'USD';

  const pendientesMostrar = pendientes.filter((c) => !pagoReciente || Number(c.id) !== Number(pagoReciente.id));
  const otrasPagadas = pagadas.filter((c) => !pagoReciente || Number(c.id) !== Number(pagoReciente.id));

  const tasaInfo = resolverTasaMensaje({ pedido: row, pago: pagoReciente, tasasDia });

  const bloques = [];
  if (pagoReciente) {
    const montoPago = Number(pagoReciente.monto_pagado || 0) > 0
      ? Math.min(Number(pagoReciente.monto_pagado || 0), Number(pagoReciente.monto || 0))
      : Number(pagoReciente.monto || 0);
    bloques.push('*Pago registrado (mas reciente):*', lineaCuota(pagoReciente, { incluirPago: true }));
    if (tasaInfo.tasa > 0) {
      bloques.push(`- *Tasa (${tasaInfo.etiqueta}):* ${fmtBs(tasaInfo.tasa)}`);
      bloques.push(`- *Monto en Bs:* ${fmtBs(montoPago * tasaInfo.tasa)}`);
    }
  } else if (tasaInfo.tasa > 0) {
    // Sin pago reciente identificable, mostrar tasa del pedido
    bloques.push(`*Tasa (${tasaInfo.etiqueta}):* ${fmtBs(tasaInfo.tasa)}`);
  }
  if (otrasPagadas.length > 0) {
    if (bloques.length > 0) bloques.push('');
    bloques.push('*Cuotas pagadas:*', ...otrasPagadas.map((c) => lineaCuota(c)));
  } else if (!pagoReciente && pagadas.length > 0) {
    if (bloques.length > 0) bloques.push('');
    bloques.push('*Cuotas pagadas:*', ...pagadas.map((c) => lineaCuota(c)));
  }
  if (pendientesMostrar.length > 0) {
    if (bloques.length > 0) bloques.push('');
    bloques.push('*Cuotas pendientes:*', ...pendientesMostrar.map((c) => lineaCuota(c)));
    const totalPendienteMostrar = pendientesMostrar.reduce(
      (s, c) => s + Math.max(0, Number(c.monto || 0) - Number(c.monto_pagado || 0)),
      0
    );
    bloques.push('', `*Total pendiente:* ${fmtMontoCuota(totalPendienteMostrar, moneda)}`);
  }
  if (bloques.length === 0) {
    bloques.push(`- *Pedido:* ${numero}`, `- *Saldo pendiente:* ${fmtUSD(row?.saldo_pendiente)}`);
  }

  return [
    `*${nombreEmpresa}*`,
    '',
    `Hola *${cliente}*,`,
    pendientes.length > 0
      ? `Gracias por su pago! Le compartimos el estado de las cuotas de su pedido *${numero}*.`
      : `Gracias por su pago! Su pedido *${numero}* esta completamente pagado.`,
    '',
    ...bloques,
    '',
    'Gracias por su preferencia!',
  ].join('\n');
};

const estadoCuota = (r) => {
  if (r.estado === 'pagado') return { label: 'Pagado', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' };
  if (r.estado === 'parcial') return { label: 'Parcial', cls: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300' };
  const vencido = r.fecha_vencimiento && String(r.fecha_vencimiento).slice(0, 10) < hoyISO();
  if (vencido) return { label: 'Vencido', cls: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300' };
  return { label: 'Pendiente', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' };
};

const pagoVacio = () => ({
  estado: 'pagado',
  monto_pagado: '',
  forma_pago: 'Efectivo',
  banco: '',
  cedula: '',
  titular: '',
  correo: '',
  referencia: '',
  fecha_pago: hoyISO(),
  notas: '',
  comprobante: '',
  quitar_comprobante: false,
  tipo_persona: 'natural',
  modo_tasa_pago: 'pedido',
  tasa_pago: '',
});

export default function CrudDeudasCobros() {
  const toast = useToast();
  const { porPedido: notifsPorPedido, recargar: recargarNotifs } = usePendientesNotificaciones();
  const [items, setItems] = useState([]);
  const [resumen, setResumen] = useState({ total: 0, pendiente: 0, pagado: 0, vencido: 0 });
  const [tasasDia, setTasasDia] = useState({ USD: null, EUR: null, USDT: null, AJU: null });
  const [cargando, setCargando] = useState(true);
  const [q, setQ] = useState('');
  const [tipoPago, setTipoPago] = useState('');
  const [estado, setEstado] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const qDebounced = useDebounce(q);

  const [pedidoCuotas, setPedidoCuotas] = useState(null); // { pedido, cuotas }
  const [cargandoCuotas, setCargandoCuotas] = useState(false);
  const [pagoDe, setPagoDe] = useState(null); // cuota row
  const [pagoForm, setPagoForm] = useState(pagoVacio());
  const [pagoArchivo, setPagoArchivo] = useState(null);
  const [pagoArchivoPreview, setPagoArchivoPreview] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Reprogramación de cuotas
  const [modoReprogramar, setModoReprogramar] = useState(false);
  const [cuotasEdit, setCuotasEdit] = useState([]);
  const [guardandoCuotas, setGuardandoCuotas] = useState(false);

  // Recordatorio de pago por WhatsApp (automatico o manual)
  const [empresa, setEmpresa] = useState(null);
  const [waDe, setWaDe] = useState(null);
  const [waTitulo, setWaTitulo] = useState('Recordatorio de pago');
  const [waCuotas, setWaCuotas] = useState([]);
  const [waTelefono, setWaTelefono] = useState('');
  const [waMensaje, setWaMensaje] = useState('');
  const [waModo, setWaModo] = useState('auto'); // auto | manual
  const [waEnviando, setWaEnviando] = useState(false);
  const [waResultado, setWaResultado] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams();
    if (qDebounced) params.append('q', qDebounced);
    if (tipoPago) params.append('tipo_pago', tipoPago);
    if (estado) params.append('estado', estado);
    if (desde) params.append('fecha_desde', desde);
    if (hasta) params.append('fecha_hasta', hasta);
    const res = await api.get('deudas-cobros', params.toString());
    if (res.success) {
      setItems(res.datos?.items || []);
      setResumen(res.datos?.resumen || { total: 0, pendiente: 0, pagado: 0, vencido: 0 });
    } else toast.error(res.error || 'No se pudieron cargar deudas y cobros');
    setCargando(false);
  }, [qDebounced, tipoPago, estado, desde, hasta, toast]);

  useEffect(() => { cargar(); }, [cargar]);

  useEffect(() => {
    api.get('empresa').then((res) => {
      if (res?.success && res.datos) setEmpresa(res.datos);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    (async () => {
      const res = await api.get('tasas-cambio/resumen');
      if (res.success) {
        const list = res.datos?.monedas || res.datos?.resumen?.monedas || res.datos || [];
        const map = { USD: null, EUR: null, USDT: null, AJU: null };
        (Array.isArray(list) ? list : []).forEach((r) => {
          const moneda = String(r?.moneda || r?.moneda_base || '').toUpperCase();
          if (map[moneda] !== undefined && r.tasa != null && r.tasa !== '') map[moneda] = Number(r.tasa);
        });
        setTasasDia(map);
      }
    })();
  }, []);

  const abrirCuotas = async (pedido) => {
    setCargandoCuotas(true);
    setPedidoCuotas({ pedido, cuotas: [] });
    setModoReprogramar(false);
    const [res, resPedido] = await Promise.all([
      api.get(`deudas-cobros/pedido/${pedido.pedido_id}/cuotas`),
      api.get(`pedidos/${pedido.pedido_id}`),
    ]);
    setCargandoCuotas(false);
    const pedidoFull = (resPedido?.success && resPedido?.datos) ? { ...pedido, ...resPedido.datos } : pedido;
    if (res.success) setPedidoCuotas({ pedido: pedidoFull, cuotas: res.datos?.items || [] });
    else { toast.error(res.error || 'No se pudieron cargar las cuotas'); setPedidoCuotas(null); }
  };

  const actualizarCuotas = async (pedido = pedidoCuotas?.pedido) => {
    if (!pedido) return;
    const res = await api.get(`deudas-cobros/pedido/${pedido.pedido_id}/cuotas`);
    if (res.success) setPedidoCuotas((prev) => ({ pedido: prev?.pedido || pedido, cuotas: res.datos?.items || [] }));
    else toast.error(res.error || 'No se pudieron actualizar las cuotas');
  };

  const construirNotaPagoBs = (notasActuales, montoUsd, tasa, modo) => {
    const tasaNum = Number(tasa || 0);
    const monto = Number(montoUsd || 0);
    if (!Number.isFinite(tasaNum) || tasaNum <= 0 || !Number.isFinite(monto) || monto <= 0) return notasActuales || '';
    const nombresTasa = { pedido: 'Tasa del pedido', usd_bcv: 'Dolar BCV', eur_bcv: 'Euro BCV', usdt: 'USDT', ajuste: 'Tasa ajustada' };
    let modoTasa = nombresTasa[modo] || 'Tasa del pedido';
    if (modo === 'pedido') {
      const modoPedido = String(pedidoCuotas?.pedido?.modo_tasa || pagoDe?.modo_tasa || '').toLowerCase();
      const tipoPedido = ({ usd_bcv: 'Dolar BCV', eur_bcv: 'Euro BCV', usdt: 'USDT', ajuste: 'Personalizada' })[modoPedido];
      if (tipoPedido) modoTasa = `Tasa del pedido - ${tipoPedido}`;
    }
    const montoBs = monto * tasaNum;
    const lineaBs = `Monto Bs: ${montoBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${modoTasa}: ${tasaNum.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`;
    const base = String(notasActuales || '').replace(/\s*\|?\s*Monto Bs:[^|]*/i, '').trim();
    return base ? `${base} | ${lineaBs}` : lineaBs;
  };

  const abrirPago = (r) => {
    setPagoDe(r);
    setPagoArchivo(null);
    setPagoArchivoPreview('');
    const pagado = (Number(r.monto_pagado) || 0) + 0.001 >= (Number(r.monto) || 0.001);
    const tasaPedido = Number(pedidoCuotas?.pedido?.tasa_cambio || r.pedido_tasa_cambio || 0);
    const modoTasaPedido = String(pedidoCuotas?.pedido?.modo_tasa || r.pedido_modo_tasa || 'usd_bcv');
    const pagoRegistrado = ['pagado', 'parcial'].includes(String(r.estado || '').toLowerCase())
      || Number(r.monto_pagado || 0) > 0
      || String(r.fecha_pago || '').trim() !== '';

    let modoTasaPago = 'pedido';
    let tasaPorDefecto = tasaPedido > 0 ? tasaPedido : (Number(tasasDia?.USD || 0) || '');
    const notasBase = r.notas || '';

    if (pagoRegistrado) {
      const nota = String(notasBase);
      const mTasa = nota.match(/Monto Bs:.*\((.+):\s*([0-9][0-9.\,]*)\)\s*(?:\|.*)?$/i);
      if (mTasa) {
        const etiqueta = String(mTasa[1] || '').trim().toLowerCase();
        const tasaStr = String(mTasa[2] || '').trim();
        const tasaNum = parseFloat(tasaStr.replace(/\./g, '').replace(',', '.'));
        if (Number.isFinite(tasaNum) && tasaNum > 0) tasaPorDefecto = tasaNum;

        if (etiqueta.includes('dolar') || etiqueta.includes('usd bcv')) modoTasaPago = 'usd_bcv';
        else if (etiqueta.includes('euro')) modoTasaPago = 'eur_bcv';
        else if (etiqueta.includes('usdt')) modoTasaPago = 'usdt';
        else if (etiqueta.includes('ajustada') || etiqueta.includes('personalizada')) modoTasaPago = 'ajuste';
        else if (etiqueta.includes('pedido')) modoTasaPago = 'pedido';
        else {
          const candidates = [
            ['usd_bcv', Number(tasasDia?.USD || 0)],
            ['eur_bcv', Number(tasasDia?.EUR || 0)],
            ['usdt', Number(tasasDia?.USDT || 0)],
            ['ajuste', Number(tasasDia?.AJU || 0)],
            ['pedido', Number(tasaPedido || 0)],
          ];
          const match = candidates.find(([, v]) => Number(v) > 0 && Math.abs(Number(v) - tasaNum) < 0.01);
          if (match) modoTasaPago = match[0];
        }
      } else if (Number(r?.tasa_cambio || 0) > 0) {
        tasaPorDefecto = Number(r.tasa_cambio);
      }
    }

    const montoBase = r.estado === 'pagado' || pagado ? Number(r.monto || 0) : Number(r.monto_pagado || r.monto || 0);
    const notasConBs = pagoRegistrado
      ? notasBase
      : construirNotaPagoBs(notasBase, (r.estado === 'parcial' ? Number(r.monto_pagado || 0) : Number(r.monto || 0)), tasaPorDefecto, modoTasaPago);

    setPagoForm({
      estado: r.estado === 'pagado' ? 'pendiente' : 'pagado',
      monto_pagado: r.estado === 'pagado' || pagado ? '' : String(r.monto_pagado ?? ''),
      forma_pago: r.forma_pago || 'Efectivo',
      banco: r.banco || '',
      cedula: r.cedula || '',
      titular: r.titular || '',
      correo: r.correo || '',
      referencia: r.referencia || '',
      fecha_pago: r.fecha_pago ? String(r.fecha_pago).slice(0, 10) : hoyISO(),
      notas: notasConBs,
      comprobante: r.comprobante || '',
      quitar_comprobante: false,
      tipo_persona: (r.cedula || '').match(/^[JGVEP]-?/i) ? 'comercio' : 'natural',
      modo_tasa_pago: modoTasaPago,
      tasa_pago: tasaPorDefecto !== '' ? Number(tasaPorDefecto).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '',
      _modo_tasa_pedido: modoTasaPedido,
      _tasa_pedido: tasaPedido,
    });
  };

  const guardarPago = async () => {
    if (!pagoDe) return;
    setGuardando(true);
    try {
      const form = new FormData();
      form.append('estado', pagoForm.estado);
      form.append('forma_pago', pagoForm.forma_pago || '');
      form.append('banco', pagoForm.banco || '');
      form.append('cedula', pagoForm.cedula || '');
      form.append('titular', pagoForm.titular || '');
      form.append('correo', pagoForm.correo || '');
      form.append('referencia', pagoForm.referencia || '');
      // Registrar tasa usada y monto en bolivares
      let notasPago = pagoForm.notas || '';
      const forma = String(pagoForm.forma_pago || '').toLowerCase();
      const tasaNum = parseFloat(String(pagoForm.tasa_pago || '').replace(/\./g, '').replace(',', '.')) || Number(pagoDe?.tasa_cambio || pedidoCuotas?.pedido?.tasa_cambio || 0);
      if (Number.isFinite(tasaNum) && tasaNum > 0) {
        const montoUsd = pagoForm.estado === 'parcial' ? Number(pagoForm.monto_pagado || 0) : Number(pagoDe?.monto || 0);
        if (montoUsd > 0) {
          const nombresTasa = { pedido: 'Tasa del pedido', usd_bcv: 'Dolar BCV', eur_bcv: 'Euro BCV', usdt: 'USDT', ajuste: 'Tasa ajustada' };
          let modoTasa = nombresTasa[pagoForm.modo_tasa_pago] || 'Tasa del pedido';
          if ((pagoForm.modo_tasa_pago || 'pedido') === 'pedido') {
            const modoPedido = String(pagoForm._modo_tasa_pedido || pedidoCuotas?.pedido?.modo_tasa || '').toLowerCase();
            const tipoPedido = ({ usd_bcv: 'Dolar BCV', eur_bcv: 'Euro BCV', usdt: 'USDT', ajuste: 'Personalizada' })[modoPedido];
            if (tipoPedido) modoTasa = `Tasa del pedido - ${tipoPedido}`;
          }
          const montoBs = montoUsd * tasaNum;
          const lineaBs = `Monto Bs: ${montoBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${modoTasa}: ${tasaNum.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`;
          notasPago = notasPago.replace(/\s*\|?\s*Monto Bs:[^|]*/i, '').trim();
          notasPago = notasPago ? `${notasPago} | ${lineaBs}` : lineaBs;
        }
        form.append('tasa_cambio', String(tasaNum));
        form.append('modo_tasa_pago', String(pagoForm.modo_tasa_pago || 'pedido'));
      }
      form.append('notas', notasPago);
      if (pagoForm.estado === 'parcial') form.append('monto_pagado', String(Number(pagoForm.monto_pagado || 0)));
      if (pagoForm.estado !== 'pendiente') form.append('fecha_pago', pagoForm.fecha_pago || '');
      if (pagoForm.quitar_comprobante) form.append('quitar_comprobante', '1');
      if (pagoArchivo) form.append('comprobante', pagoArchivo);

      const res = await fetch(`http://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:8000/index.php?url=deudas-cobros/${pagoDe.id}/pago`, {
        method: 'POST',
        credentials: 'include',
        body: form,
      });
      const data = await res.json().catch(() => ({ success: false, error: 'Respuesta invalida del servidor' }));

      if (data.success) {
        toast.exito(data.datos?.mensaje || data.mensaje || 'Pago actualizado');
        setPagoDe(null);
        setPagoArchivo(null);
        setPagoArchivoPreview('');
        await actualizarCuotas();
        cargar();
      } else {
        toast.error(data.error || 'No se pudo registrar el pago');
      }
    } catch {
      toast.error('No se pudo conectar con el servidor.');
    } finally {
      setGuardando(false);
    }
  };

  const iniciarReprogramar = () => {
    if (!pedidoCuotas) return;
    setCuotasEdit(pedidoCuotas.cuotas
      .filter((c) => c.estado === 'pendiente')
      .map((c) => ({
        id: c.id,
        numero_cuota: c.numero_cuota,
        fecha_vencimiento: String(c.fecha_vencimiento || '').slice(0, 10),
        monto: String(c.monto ?? ''),
      })));
    setModoReprogramar(true);
  };

  const setCuotaEdit = (id, k, v) => setCuotasEdit((prev) => prev.map((x) => x.id === id ? { ...x, [k]: v } : x));

  const guardarReprogramacion = async () => {
    if (!pedidoCuotas) return;
    for (const c of cuotasEdit) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(c.fecha_vencimiento)) { toast.error(`Cuota #${c.numero_cuota}: fecha inválida`); return; }
      if (!(Number(c.monto) >= 0)) { toast.error(`Cuota #${c.numero_cuota}: monto inválido`); return; }
    }
    setGuardandoCuotas(true);
    const res = await api.post(`deudas-cobros/pedido/${pedidoCuotas.pedido.pedido_id}/cuotas`, {
      cuotas: cuotasEdit.map((c) => ({ id: c.id, numero_cuota: c.numero_cuota, fecha_vencimiento: c.fecha_vencimiento, monto: Number(c.monto) })),
    });
    setGuardandoCuotas(false);
    if (res.success) {
      toast.exito(res.datos?.mensaje || 'Cuotas actualizadas');
      setModoReprogramar(false);
      await actualizarCuotas();
      cargar();
    } else toast.error(res.error || 'No se pudieron guardar las cuotas');
  };

  const abrirWhatsApp = async (r) => {
    setWaDe(r);
    setWaTitulo('Recordatorio de pago');
    setWaCuotas([]);
    setWaTelefono(normalizarTelefonoWa(r?.cliente_telefono));
    setWaMensaje(construirMensajeCobro({ empresa, row: r, tasasDia }));
    setWaModo('auto');
    setWaResultado(null);

    // Traer teléfono desde la tabla del cliente (fuente principal)
    if (r?.cliente_id) {
      try {
        const rCli = await api.get(`clientes/${r.cliente_id}`);
        const telCliente = rCli?.datos?.telefono || rCli?.datos?.cliente?.telefono || '';
        if (telCliente) setWaTelefono(normalizarTelefonoWa(telCliente));
      } catch { /* se conserva el teléfono del row como respaldo */ }
    }

    try {
      const res = await api.get(`deudas-cobros/pedido/${r.pedido_id}/cuotas`);
      const cuotas = res?.success ? (res.datos?.items || []) : [];
      setWaCuotas(cuotas);
      const rowConTasa = { ...r, ...(pedidoCuotas?.pedido?.pedido_id === r.pedido_id ? { tasa_cambio: pedidoCuotas?.pedido?.tasa_cambio, modo_tasa: pedidoCuotas?.pedido?.modo_tasa } : {}) };
      setWaMensaje(construirMensajeCobro({ empresa, row: rowConTasa, cuotas, tasasDia }));
    } catch { /* se conserva el mensaje de respaldo */ }
  };

  const abrirWhatsAppPago = async () => {
    if (!pedidoCuotas) return;
    const { pedido, cuotas } = pedidoCuotas;
    const esPagada = (c) => String(c.estado || '').toLowerCase() === 'pagado';
    const pendientes = cuotas.filter((c) => !esPagada(c) && (Number(c.monto || 0) - Number(c.monto_pagado || 0)) > 0.001);
    const vencidas = pendientes.filter((c) => { const f = String(c.fecha_vencimiento || '').slice(0, 10); return Boolean(f) && f < hoyISO(); });
    const saldo = pendientes.reduce((s, c) => s + Math.max(0, Number(c.monto || 0) - Number(c.monto_pagado || 0)), 0);
    const row = {
      pedido_id: pedido.pedido_id, numero_pedido: pedido.numero_pedido, cliente_nombre: pedido.cliente_nombre,
      cliente_telefono: pedido.cliente_telefono, cliente_id: pedido.cliente_id, saldo_pendiente: saldo, cuotas_pendientes: pendientes.length,
      cuotas_vencidas: vencidas.length, total_cuotas: cuotas.length, monto_total: pedido.monto_total ?? pedido.total, monto_pagado: pedido.monto_pagado,
      tasa_cambio: pedido.tasa_cambio, modo_tasa: pedido.modo_tasa,
    };
    setWaDe(row);
    setWaTitulo('Agradecimiento por pago');
    setWaCuotas(cuotas);
    setWaTelefono(normalizarTelefonoWa(row.cliente_telefono));
    setWaMensaje(construirMensajePago({ empresa, row, cuotas, tasasDia }));
    setWaModo('auto');
    setWaResultado(null);

    // Traer teléfono desde la tabla del cliente (fuente principal)
    if (pedido?.cliente_id) {
      try {
        const rCli = await api.get(`clientes/${pedido.cliente_id}`);
        const telCliente = rCli?.datos?.telefono || rCli?.datos?.cliente?.telefono || '';
        if (telCliente) setWaTelefono(normalizarTelefonoWa(telCliente));
      } catch { /* se conserva el teléfono del pedido como respaldo */ }
    }
  };

  const telefonoWa = normalizarTelefonoWa(waTelefono);
  const puedeEnviarWa = Boolean(waDe) && telefonoWa.length >= 8 && waMensaje.trim().length > 0 && !waEnviando;

  const abrirWhatsAppWeb = () => {
    if (telefonoWa.length < 8 || !waMensaje.trim()) { toast.error('Indica un telefono valido y un mensaje antes de abrir WhatsApp Web.'); return; }
    const url = `https://wa.me/${telefonoWa}?text=${encodeURIComponent(waMensaje)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setWaResultado({ tipo: 'ok', texto: 'Se abrio WhatsApp Web con el mensaje listo para enviar.' });
  };

  const enviarWhatsApp = async () => {
    if (!puedeEnviarWa) {
      if (telefonoWa.length < 8) toast.error('Indica un telefono valido (ej. 584244032682).');
      else if (!waMensaje.trim()) toast.error('El mensaje no puede estar vacio.');
      return;
    }
    if (waModo === 'manual') { abrirWhatsAppWeb(); return; }
    setWaEnviando(true);
    setWaResultado(null);
    try {
      const res = await api.post('whatsapp/enviar', {
        to: telefonoWa,
        message: waMensaje,
        pedido_id: waDe?.pedido_id || 0,
        cliente_id: waDe?.cliente_id || 0,
        tipo: 'cobranza_whatsapp',
        titulo: `${waTitulo || 'Recordatorio de pago'} - ${waDe?.numero_pedido || ''}`.trim(),
      });
      if (res?.success) {
        const texto = res.datos?.message || 'Mensaje enviado por WhatsApp.';
        setWaResultado({ tipo: 'ok', texto });
        toast.exito(texto);
        recargarNotifs?.();
      } else {
        setWaResultado({ tipo: 'error', texto: res?.error || 'No se pudo enviar por WhatsApp.' });
      }
    } finally { setWaEnviando(false); }
  };

  const copiarMensajeWa = async () => {
    try { await navigator.clipboard.writeText(waMensaje); toast.exito('Mensaje copiado'); }
    catch { toast.error('No se pudo copiar el mensaje'); }
  };

  const cerrarModal = () => {
    if (guardando || guardandoCuotas) return;
    setPedidoCuotas(null);
    setPagoDe(null);
    setModoReprogramar(false);
  };

  const hayFiltros = Boolean(q) || Boolean(tipoPago) || Boolean(estado) || Boolean(desde) || Boolean(hasta);

  const exportar = (tipo) => {
    const filas = items.map((r) => {
      const totalC = Number(r.total_cuotas || 0);
      const pagadas = Number(r.cuotas_pagadas || 0);
      const pendientes = Number(r.cuotas_pendientes || 0);
      const vencidas = Number(r.cuotas_vencidas || 0);
      const est = pendientes === 0 ? 'Pagado' : vencidas > 0 ? 'Vencido' : 'Pendiente';
      return {
        numero_pedido: r.numero_pedido || '',
        fecha_pedido: r.fecha_pedido || '',
        cliente: r.cliente_nombre || '',
        cliente_codigo: r.cliente_codigo || '',
        tipo_pago: r.tipo_pago === 'credito' ? 'Crédito' : 'Contado',
        total_cuotas: totalC,
        cuotas_pagadas: pagadas,
        cuotas_pendientes: pendientes,
        cuotas_vencidas: vencidas,
        monto_total: Number(r.monto_total ?? r.total ?? r.monto ?? 0),
        monto_pagado: Number(r.monto_pagado ?? 0),
        saldo_pendiente: Number(r.saldo_pendiente ?? 0),
        estado: est,
        moneda: r.moneda || 'USD',
      };
    });
    const columnas = [
      { key: 'numero_pedido', label: 'Pedido' },
      { key: 'fecha_pedido', label: 'Fecha pedido', formato: 'fecha' },
      { key: 'cliente', label: 'Cliente' },
      { key: 'cliente_codigo', label: 'Código cliente' },
      { key: 'tipo_pago', label: 'Tipo pago' },
      { key: 'moneda', label: 'Moneda' },
      { key: 'total_cuotas', label: 'Total cuotas' },
      { key: 'cuotas_pagadas', label: 'Cuotas pagadas' },
      { key: 'cuotas_pendientes', label: 'Cuotas pendientes' },
      { key: 'cuotas_vencidas', label: 'Cuotas vencidas' },
      { key: 'monto_total', label: 'Monto total', formato: 'moneda' },
      { key: 'monto_pagado', label: 'Pagado', formato: 'moneda' },
      { key: 'saldo_pendiente', label: 'Saldo pendiente', formato: 'moneda' },
      { key: 'estado', label: 'Estado' },
    ];
    const filtrosRep = [];
    if (qDebounced) filtrosRep.push({ label: 'Búsqueda', value: qDebounced });
    if (tipoPago) filtrosRep.push({ label: 'Tipo', value: tipoPago === 'credito' ? 'Crédito' : 'Contado' });
    if (estado) filtrosRep.push({ label: 'Estado', value: estado });
    if (desde) filtrosRep.push({ label: 'Desde', value: desde });
    if (hasta) filtrosRep.push({ label: 'Hasta', value: hasta });
    const payload = { nombre: 'reporte_deudas_cobros', titulo: 'Reporte de Deudas y Cobros', filtros: filtrosRep, columnas, filas, orientacion: 'landscape' };
    if (tipo === 'excel') exportarExcel({ ...payload, hoja: 'DeudasCobros' });
    else exportarPDF(payload);
  };

  const cards = [
    { label: 'Total', value: fmtUSD(resumen.total), usd: resumen.total, cls: 'text-slate-900 dark:text-white' },
    { label: 'Pendiente', value: fmtUSD(resumen.pendiente), usd: resumen.pendiente, cls: 'text-amber-600 dark:text-amber-400' },
    { label: 'Vencido', value: fmtUSD(resumen.vencido), usd: resumen.vencido, cls: 'text-red-600 dark:text-red-400' },
    { label: 'Cobrado', value: fmtUSD(resumen.pagado), usd: resumen.pagado, cls: 'text-emerald-600 dark:text-emerald-400' },
  ];

  const resetKeyPaginacion = JSON.stringify({ qDebounced, tipoPago, estado, desde, hasta });
  const { pagina, setPagina, totalPaginas, itemsPagina, total, desde: pagDesde, hasta: pagHasta, porPagina } = usePaginacion(items, 50, resetKeyPaginacion);

  return (
    <div className="space-y-4">
      <PageHeader
        icon="dinero"
        title="Deudas y Cobros"
        description="Pedidos pendientes por cancelar, con cuotas pagadas y pendientes."
        actions={
          <>
            <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
            <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {cards.map((c) => {
          const usd = Number(c.usd || 0);
          const lineasBs = [
            { label: 'Dólar BCV', tasa: tasasDia.USD },
            { label: 'Euro BCV', tasa: tasasDia.EUR },
            { label: 'USDT', tasa: tasasDia.USDT },
          ].filter((x) => Number(x.tasa) > 0);
          return (
          <div key={c.label} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3">
            <div className="text-[11px] uppercase tracking-wide text-slate-500">{c.label}</div>
            <div className={`text-lg font-black mt-1 ${c.cls}`}>{c.value}</div>
            {lineasBs.length > 0 && (
              <div className="mt-1.5 space-y-0.5 border-t border-slate-100 dark:border-slate-800 pt-1.5">
                {lineasBs.map((x) => (
                  <div key={x.label} className="flex items-baseline justify-between gap-2 text-[10px] leading-tight">
                    <span className="text-slate-400 dark:text-slate-500 truncate">{x.label}</span>
                    <span className="font-medium text-slate-600 dark:text-slate-300 tabular-nums">{fmtBs(usd * Number(x.tasa))}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          );
        })}
      </div>

      <BarraFiltros total={items.length} etiqueta="pedidos" onLimpiar={() => { setQ(''); setTipoPago(''); setEstado(''); setDesde(''); setHasta(''); }} puedeLimpiar={hayFiltros}>
        <Buscador value={q} onChange={setQ} placeholder="Buscar por pedido, cliente o código..." />
        <Input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className="w-full sm:w-36" title="Fecha desde" />
        <Input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className="w-full sm:w-36" title="Fecha hasta" />
        <Select value={tipoPago} onChange={(e) => setTipoPago(e.target.value)} className="w-full sm:w-40">
          <option value="">Tipo: Todos</option>
          <option value="credito">Crédito</option>
          <option value="contado">Contado</option>
        </Select>
        <Select value={estado} onChange={(e) => setEstado(e.target.value)} className="w-full sm:w-40">
          <option value="">Pendientes por cancelar</option>
          <option value="pendiente">Pendiente</option>
          <option value="vencido">Vencido</option>
          <option value="pagado">Pagado</option>
        </Select>
      </BarraFiltros>

      <Tabla
        cargando={cargando}
        vacio={items.length === 0}
        colSpan={9}
        textoVacio="No hay pedidos pendientes por cancelar"
        cabecera={<>
          <Th>Pedido</Th>
          <Th>Cliente</Th>
          <Th>Tipo</Th>
          <Th>Cuotas</Th>
          <Th align="right">Monto total</Th>
          <Th align="right">Pagado</Th>
          <Th align="right">Saldo pendiente</Th>
          <Th>Estado</Th>
          <Th align="right">Acciones</Th>
        </>}
      >
        {itemsPagina.map((r) => {
          const totalC = Number(r.total_cuotas || 0);
          const pagadas = Number(r.cuotas_pagadas || 0);
          const pendientes = Number(r.cuotas_pendientes || 0);
          const vencidas = Number(r.cuotas_vencidas || 0);
          const pagado = pendientes === 0;
          return (
            <tr key={r.pedido_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
              <Td>
                <div className="flex items-center gap-1.5">
                  <div className="font-mono text-[10px] text-sky-500">{r.numero_pedido}</div>
                  <BurbujaNotificaciones
                    pedidoId={r.pedido_id}
                    numeroPedido={r.numero_pedido}
                    cantidad={notifsPorPedido[r.pedido_id] || 0}
                    onLeidas={recargarNotifs}
                  />
                </div>
                <div className="text-[10px] text-slate-500">{fmtFecha(r.fecha_pedido)}</div>
              </Td>
              <Td>
                <div className="font-semibold text-slate-900 dark:text-white">{r.cliente_nombre}</div>
                {r.cliente_codigo ? <div className="text-[10px] text-slate-500">{r.cliente_codigo}</div> : null}
              </Td>
              <Td>
                <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${r.tipo_pago === 'credito' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' : 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'}`}>
                  {r.tipo_pago === 'credito' ? 'Crédito' : 'Contado'}
                </span>
              </Td>
              <Td>
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{pagadas}/{totalC} pagadas</div>
                <div className={`text-[10px] ${vencidas > 0 ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-slate-500'}`}>
                  {pendientes} pendiente{pendientes !== 1 ? 's' : ''}{vencidas > 0 ? ` · ${vencidas} vencida${vencidas !== 1 ? 's' : ''}` : ''}
                </div>
              </Td>
              <Td className="text-right font-mono">{fmtUSD(r.monto_total ?? r.total ?? r.monto ?? 0)}</Td>
              <Td className="text-right font-mono">{fmtUSD(r.monto_pagado)}</Td>
              <Td className="text-right font-mono">{fmtUSD(r.saldo_pendiente)}</Td>
              <Td>
                <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${pagado ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : vencidas > 0 ? 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'}`}>
                  {pagado ? 'Cancelado' : vencidas > 0 ? 'Vencidas' : 'Pendiente'}
                </span>
              </Td>
              <Td>
                <Acciones>
                  {pendientes > 0 && (
                    <Boton
                      variante="neutral"
                      tamano="sm"
                      icono="whatsapp"
                      onClick={() => abrirWhatsApp(r)}
                      aria-label="Recordar pago por WhatsApp"
                      title="Enviar recordatorio de pago por WhatsApp"
                      className="!bg-red-50 !border-red-200 !text-green-600 hover:!bg-red-100 dark:!bg-red-500/10 dark:!border-red-500/20 dark:!text-green-400"
                    />
                  )}
                  <Boton variante="exito" tamano="sm" icono="pago" onClick={() => abrirCuotas(r)} aria-label="Registrar pagos" title="Registrar pagos" />
                </Acciones>
              </Td>
            </tr>
          );
        })}
      </Tabla>
      <Paginacion pagina={pagina} totalPaginas={totalPaginas} total={total} desde={pagDesde} hasta={pagHasta} porPagina={porPagina} onChange={setPagina} />

      {pedidoCuotas && (
        <Modal
          titulo="Registrar pagos"
          subtitulo={`${pedidoCuotas.pedido.numero_pedido} — ${pedidoCuotas.pedido.cliente_nombre}`}
          icono="pago"
          onClose={cerrarModal}
          maxW="max-w-4xl"
          footer={
            <>
              <Boton
                variante="neutral"
                icono="whatsapp"
                onClick={abrirWhatsAppPago}
                disabled={cargandoCuotas || pedidoCuotas.cuotas.length === 0}
                className="!bg-green-600 !border-green-700 !text-white hover:!bg-green-700 dark:!bg-green-600 dark:!border-green-500 dark:!text-white dark:hover:!bg-green-700"
              >
                Gracias por pagar
              </Boton>
              <Boton variante="neutral" onClick={cerrarModal} disabled={guardando || guardandoCuotas}>Cerrar</Boton>
              {modoReprogramar ? (
                <>
                  <Boton variante="neutral" onClick={() => setModoReprogramar(false)} disabled={guardandoCuotas}>Cancelar</Boton>
                  <Boton variante="exito" icono="guardar" onClick={guardarReprogramacion} cargando={guardandoCuotas}>Guardar programación</Boton>
                </>
              ) : (
                <Boton variante="neutral" icono="calculadora" onClick={iniciarReprogramar}>Reprogramar cuotas</Boton>
              )}
            </>
          }
        >
          {cargandoCuotas ? <div className="text-sm text-slate-500 py-6 text-center">Cargando cuotas...</div> : (
            <div className="space-y-3">
              {pedidoCuotas.cuotas.length === 0 ? (
                <div className="text-sm text-slate-500 py-6 text-center">Este pedido no tiene cuotas registradas.</div>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-900/40 text-slate-500">
                      <tr>
                        <th className="text-left px-2 py-2">#</th>
                        <th className="text-left px-2 py-2">Vencimiento</th>
                        <th className="text-right px-2 py-2">Monto</th>
                        <th className="text-right px-2 py-2">Pagado</th>
                        <th className="text-left px-2 py-2">Estado</th>
                        <th className="text-left px-2 py-2">Fecha pago</th>
                        <th className="text-left px-2 py-2">Forma / Ref.</th>
                        <th className="text-right px-2 py-2">Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pedidoCuotas.cuotas.map((c) => {
                        const est = estadoCuota(c);
                        return (
                          <tr key={c.id} className="border-t border-slate-100 dark:border-slate-800">
                            <td className="px-2 py-2">{c.numero_cuota || 1}</td>
                            <td className="px-2 py-2">
                              {modoReprogramar && c.estado === 'pendiente' ? (
                                <input
                                  type="date"
                                  className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-1.5 py-1 text-xs"
                                  value={cuotasEdit.find((x) => x.id === c.id)?.fecha_vencimiento || ''}
                                  onChange={(e) => setCuotaEdit(c.id, 'fecha_vencimiento', e.target.value)}
                                />
                              ) : fmtFecha(c.fecha_vencimiento)}
                            </td>
                            <td className="px-2 py-2 text-right font-mono">
                              {modoReprogramar && c.estado === 'pendiente' ? (
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  className="w-24 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-1.5 py-1 text-xs text-right"
                                  value={cuotasEdit.find((x) => x.id === c.id)?.monto || ''}
                                  onChange={(e) => setCuotaEdit(c.id, 'monto', e.target.value)}
                                />
                              ) : fmtUSD(c.monto)}
                            </td>
                            <td className="px-2 py-2 text-right font-mono">{fmtUSD(c.monto_pagado)}</td>
                            <td className="px-2 py-2">
                              <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${est.cls}`}>{est.label}</span>
                            </td>
                            <td className="px-2 py-2">{fmtFecha(c.fecha_pago)}</td>
                            <td className="px-2 py-2">
                              <div>{c.forma_pago || '—'}</div>
                              {c.referencia ? <div className="text-[10px] text-slate-500">{c.referencia}</div> : null}
                            </td>
                            <td className="px-2 py-2 text-right">
                              {!modoReprogramar && (
                                <Boton variante={c.estado === 'pagado' ? 'neutral' : 'exito'} tamano="sm" icono="pago" onClick={() => abrirPago(c)}>
                                  {c.estado === 'pagado' ? 'Revertir' : 'Pagar'}
                                </Boton>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {modoReprogramar && (
                <div className="text-[11px] text-slate-500">
                  Puedes ajustar la fecha de vencimiento y el monto de las cuotas pendientes. Las cuotas pagadas no se modifican.
                </div>
              )}

              {pagoDe && (
                <div className="rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/40 dark:bg-sky-950/20 p-3 space-y-3">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {pagoForm.estado === 'pendiente' ? 'Revertir cobro' : 'Registrar cobro'} — Cuota #{pagoDe.numero_cuota || 1} · {fmtUSD(pagoDe.monto)}
                  </div>
                  {(() => {
                    const d = pagoDe || {};
                    const esReporteWeb = String(d.estado || '').toLowerCase() === 'pendiente'
                      && !!(d.comprobante || d.referencia || d.banco || d.forma_pago || /web|confirmaci|tienda web/i.test(String(d.notas || '')));
                    if (!esReporteWeb) return null;
                    return (
                      <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/20 p-3 text-xs">
                        <div className="mb-1"><span className="inline-flex items-center rounded-full bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">Pago web pendiente de validación</span></div>
                        <p className="text-[11px] text-amber-800/90 dark:text-amber-200/90 mb-2">El cliente registró este pago desde la web. Verifica los datos y la captura antes de confirmar.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                          <div><span className="text-slate-500">Forma de pago:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{d.forma_pago || '—'}</span></div>
                          <div><span className="text-slate-500">Referencia:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{d.referencia || '—'}</span></div>
                          <div><span className="text-slate-500">Banco:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{d.banco || '—'}</span></div>
                          <div><span className="text-slate-500">Fecha reportada:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{d.fecha_pago ? fmtFecha(d.fecha_pago) : '—'}</span></div>
                          <div><span className="text-slate-500">Titular:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{d.titular || '—'}</span></div>
                          <div><span className="text-slate-500">Cédula/RIF:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{d.cedula || '—'}</span></div>
                          <div className="sm:col-span-2"><span className="text-slate-500">Correo:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{d.correo || '—'}</span></div>
                          {d.notas ? <div className="sm:col-span-2"><span className="text-slate-500">Notas del cliente:</span> <span className="font-medium text-slate-800 dark:text-slate-100">{d.notas}</span></div> : null}
                        </div>
                      </div>
                    );
                  })()}

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Tasa del pedido</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {(() => {
                          const modo = String(pagoForm._modo_tasa_pedido || pedidoCuotas?.pedido?.modo_tasa || '').toLowerCase();
                          const tipo = ({ usd_bcv: 'Dolar BCV', eur_bcv: 'Euro BCV', usdt: 'USDT', ajuste: 'Personalizada' })[modo] || '';
                          const tasa = Number(pagoForm._tasa_pedido || pedidoCuotas?.pedido?.tasa_cambio || 0);
                          if (!(tasa > 0)) return '—';
                          return `${tipo ? `${tipo} · ` : ''}${tasa.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs`;
                        })()}
                      </span>
                    </div>
                    <Campo label="Tasa para el cobro (Bs)">
                      <Select
                        value={pagoForm.modo_tasa_pago || 'pedido'}
                        onChange={(e) => {
                          const modo = e.target.value;
                          const tasaPedido = Number(pagoForm._tasa_pedido || pedidoCuotas?.pedido?.tasa_cambio || 0);
                          const mapa = {
                            pedido: tasaPedido,
                            usd_bcv: Number(tasasDia?.USD || 0),
                            eur_bcv: Number(tasasDia?.EUR || 0),
                            usdt: Number(tasasDia?.USDT || 0),
                            ajuste: Number(tasasDia?.AJU || 0),
                          };
                          const nuevaTasa = Number(mapa[modo] || 0);
                          setPagoForm((p) => ({
                            ...p,
                            modo_tasa_pago: modo,
                            tasa_pago: nuevaTasa > 0 ? nuevaTasa.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : (p.tasa_pago || ''),
                            notas: construirNotaPagoBs(p.notas || '', (p.estado === 'parcial' ? Number(p.monto_pagado || 0) : Number(pagoDe?.monto || 0)), nuevaTasa, modo),
                          }));
                        }}
                      >
                        <option value="pedido">{(() => {
                          const modo = String(pagoForm._modo_tasa_pedido || pedidoCuotas?.pedido?.modo_tasa || '').toLowerCase();
                          const tipo = ({ usd_bcv: 'Dolar BCV', eur_bcv: 'Euro BCV', usdt: 'USDT', ajuste: 'Personalizada' })[modo] || 'Pedido';
                          const tasa = Number(pagoForm._tasa_pedido || pedidoCuotas?.pedido?.tasa_cambio || 0);
                          return `Tasa del pedido - ${tipo}${tasa > 0 ? ` (${tasa.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs)` : ''}`;
                        })()}</option>
                        {Number(tasasDia?.USD || 0) > 0 && <option value="usd_bcv">{`Dolar BCV (${Number(tasasDia.USD).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs)`}</option>}
                        {Number(tasasDia?.EUR || 0) > 0 && <option value="eur_bcv">{`Euro BCV (${Number(tasasDia.EUR).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs)`}</option>}
                        {Number(tasasDia?.USDT || 0) > 0 && <option value="usdt">{`USDT (${Number(tasasDia.USDT).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs)`}</option>}
                        {Number(tasasDia?.AJU || 0) > 0 && <option value="ajuste">{`Tasa ajustada (${Number(tasasDia.AJU).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs)`}</option>}
                      </Select>
                    </Campo>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3 py-2">
                        <div className="text-[10px] uppercase tracking-wide text-slate-500">Monto de la cuota</div>
                        <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{fmtUSD(pagoDe?.monto || 0)}</div>
                      </div>
                      <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-2">
                        <div className="text-[10px] uppercase tracking-wide text-emerald-700/80 dark:text-emerald-300/80">Monto a cobrar (Bs)</div>
                        <div className="mt-1 text-base font-black text-emerald-600 dark:text-emerald-400">
                          {(() => {
                            const tasa = parseFloat(String(pagoForm.tasa_pago || '').replace(/\./g, '').replace(',', '.'));
                            const baseUsd = pagoForm.estado === 'parcial' ? Number(pagoForm.monto_pagado || 0) : Number(pagoDe?.monto || 0);
                            const bs = (Number.isFinite(tasa) && tasa > 0 && baseUsd > 0) ? baseUsd * tasa : 0;
                            return bs > 0 ? `Bs ${bs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—';
                          })()}
                        </div>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500">Por defecto se usa la tasa con la que se realizo el pedido. Si cambias la tasa, el monto en Bs y la nota se actualizan automaticamente.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Campo label="Estado">
                      <Select value={pagoForm.estado} onChange={(e) => {
                        const estado = e.target.value;
                        setPagoForm((f) => {
                          const tasaNum = parseFloat(String(f.tasa_pago || '').replace(/\./g, '').replace(',', '.'));
                          const baseUsd = estado === 'parcial' ? Number(f.monto_pagado || 0) : Number(pagoDe?.monto || 0);
                          return {
                            ...f,
                            estado,
                            notas: Number.isFinite(tasaNum) && tasaNum > 0 ? construirNotaPagoBs(f.notas || '', baseUsd, tasaNum, f.modo_tasa_pago || 'pedido') : f.notas,
                          };
                        });
                      }}>
                        <option value="pagado">Pagado</option>
                        <option value="parcial">Parcial</option>
                        <option value="pendiente">Pendiente</option>
                      </Select>
                    </Campo>
                    <Campo label="Forma de pago">
                      <Select value={pagoForm.forma_pago} onChange={(e) => setPagoForm((f) => ({ ...f, forma_pago: e.target.value }))}>
                        {FORMAS_PAGO.map((f) => <option key={f} value={f}>{f}</option>)}
                      </Select>
                    </Campo>
                    {pagoForm.estado === 'parcial' && (
                      <Campo label="Monto pagado" hint={`Saldo de la cuota: ${fmtUSD(Math.max(0, Number(pagoDe.monto || 0) - Number(pagoDe.monto_pagado || 0)))}`}>
                        <Input type="number" step="0.01" min="0" max={Number(pagoDe.monto || 0)} value={pagoForm.monto_pagado} onChange={(e) => {
                          const montoPagado = e.target.value;
                          setPagoForm((f) => {
                            const tasaNum = parseFloat(String(f.tasa_pago || '').replace(/\./g, '').replace(',', '.'));
                            const baseUsd = (f.estado === 'parcial') ? Number(montoPagado || 0) : Number(pagoDe?.monto || 0);
                            return {
                              ...f,
                              monto_pagado: montoPagado,
                              notas: Number.isFinite(tasaNum) && tasaNum > 0 ? construirNotaPagoBs(f.notas || '', baseUsd, tasaNum, f.modo_tasa_pago || 'pedido') : f.notas,
                            };
                          });
                        }} />
                      </Campo>
                    )}
                    <Campo label="Fecha de pago">
                      <Input type="date" value={pagoForm.fecha_pago} onChange={(e) => setPagoForm((f) => ({ ...f, fecha_pago: e.target.value }))} disabled={pagoForm.estado === 'pendiente'} />
                    </Campo>
                    <Campo label="Banco">
                      <Select value={pagoForm.banco} onChange={(e) => setPagoForm((f) => ({ ...f, banco: e.target.value }))}>
                        <option value="">Seleccionar banco...</option>
                        {BANCOS_VE.map((b) => <option key={b.codigo} value={`${b.codigo} - ${b.nombre}`}>{b.codigo} - {b.nombre}</option>)}
                        <option value="Otro">Otro</option>
                      </Select>
                    </Campo>
                    <Campo label="Referencia / Nº operación">
                      <Input value={pagoForm.referencia} onChange={(e) => setPagoForm((f) => ({ ...f, referencia: e.target.value }))} placeholder="Opcional" />
                    </Campo>
                    <Campo label="Tipo de persona">
                      <Select value={pagoForm.tipo_persona} onChange={(e) => setPagoForm((f) => ({ ...f, tipo_persona: e.target.value }))}>
                        <option value="natural">Persona natural</option>
                        <option value="comercio">Comercio / Juridica</option>
                      </Select>
                    </Campo>
                    <Campo label="Cedula / RIF">
                      <Input value={pagoForm.cedula} onChange={(e) => setPagoForm((f) => ({ ...f, cedula: e.target.value }))} placeholder={pagoForm.tipo_persona === 'comercio' ? 'J-12345678-9' : 'V-12345678'} />
                    </Campo>
                  </div>
                  <Campo label="Titular">
                    <Input value={pagoForm.titular} onChange={(e) => setPagoForm((f) => ({ ...f, titular: e.target.value }))} placeholder="Nombre del titular" />
                  </Campo>
                  <Campo label="Correo electronico">
                    <Input type="email" value={pagoForm.correo || ''} onChange={(e) => setPagoForm((f) => ({ ...f, correo: e.target.value }))} placeholder="correo@ejemplo.com" />
                  </Campo>
                  <Campo label="Captura del pago" hint="Opcional. Imagen JPG, PNG, WEBP o GIF (max. 5 MB).">
                    <div className="space-y-2">
                      <input type="file" accept="image/*" onChange={(e) => { const file = e.target.files?.[0] || null; if (pagoArchivoPreview) URL.revokeObjectURL(pagoArchivoPreview); setPagoArchivo(file); setPagoArchivoPreview(file ? URL.createObjectURL(file) : ''); if (file) setPagoForm((f) => ({ ...f, quitar_comprobante: false })); }} className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200 dark:text-slate-300 dark:file:bg-slate-800 dark:file:text-slate-200" />
                      {(pagoArchivoPreview || (pagoForm.comprobante && !pagoForm.quitar_comprobante)) && (
                        <div className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2">
                          <a href={pagoArchivoPreview || imagenUrl(pagoForm.comprobante)} target="_blank" rel="noreferrer" className="shrink-0" title="Ver captura">
                            <img src={pagoArchivoPreview || imagenUrl(pagoForm.comprobante)} alt="Captura del pago" className="h-20 w-20 rounded-md object-cover border border-slate-200 dark:border-slate-700" />
                          </a>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate">{pagoArchivo ? pagoArchivo.name : 'Captura guardada'}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5">{pagoArchivo ? 'Lista para subir al guardar.' : 'Haz clic en la imagen para verla.'}</div>
                            <button type="button" onClick={() => { if (pagoArchivoPreview) URL.revokeObjectURL(pagoArchivoPreview); setPagoArchivo(null); setPagoArchivoPreview(''); setPagoForm((f) => ({ ...f, comprobante: '', quitar_comprobante: true })); }} className="mt-2 text-[11px] font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400">Quitar captura</button>
                          </div>
                        </div>
                      )}
                    </div>
                  </Campo>
                  <Campo label="Notas">
                    <TextArea rows={2} value={pagoForm.notas} onChange={(e) => setPagoForm((f) => ({ ...f, notas: e.target.value }))} />
                  </Campo>
                  <div className="flex justify-end gap-2">
                    <Boton variante="neutral" onClick={() => setPagoDe(null)} disabled={guardando}>Cancelar</Boton>
                    <Boton variante="exito" icono="guardar" onClick={guardarPago} cargando={guardando}>Guardar</Boton>
                  </div>
                </div>
              )}
            </div>
          )}
        </Modal>
      )}

      {waDe && (
        <Modal
          titulo={waTitulo}
          subtitulo={`Pedido ${waDe.numero_pedido || '—'} · ${waDe.cliente_nombre || 'Cliente'}`}
          icono="whatsapp"
          tono="exito"
          onClose={() => { if (!waEnviando) setWaDe(null); }}
          maxW="max-w-xl"
          footer={(
            <>
              <Boton variante="neutral" icono="copiar" onClick={copiarMensajeWa}>Copiar mensaje</Boton>
              <Boton variante="neutral" onClick={() => setWaDe(null)} disabled={waEnviando}>Cerrar</Boton>
              <Boton variante="exito" icono="whatsapp" onClick={enviarWhatsApp} cargando={waEnviando} disabled={!puedeEnviarWa}>Enviar WS</Boton>
            </>
          )}
        >
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 p-3 text-sm">
              <div className="flex justify-between gap-3"><span className="text-slate-500">Cliente</span><span className="font-semibold text-slate-900 dark:text-white text-right">{waDe.cliente_nombre || '—'}</span></div>
              <div className="flex justify-between gap-3 mt-1"><span className="text-slate-500">Pedido</span><span className="font-semibold text-slate-900 dark:text-white">{waDe.numero_pedido || '—'}</span></div>
              {waCuotas.length > 0 ? (
                <>
                  <div className="flex justify-between gap-3 mt-1"><span className="text-slate-500">Cuotas pagadas</span><span className="font-semibold text-slate-900 dark:text-white">{waCuotas.filter((c) => String(c.estado || '').toLowerCase() === 'pagado').length} de {waCuotas.length}</span></div>
                  <div className="flex justify-between gap-3 mt-1"><span className="text-slate-500">Saldo pendiente</span><span className="font-bold text-rose-600 dark:text-rose-400">{fmtMontoCuota(waCuotas.reduce((s,c)=>(String(c.estado||'').toLowerCase()==='pagado'?s:s+Math.max(0,Number(c.monto||0)-Number(c.monto_pagado||0))),0), waCuotas[0]?.moneda)}</span></div>
                </>
              ) : (
                <div className="flex justify-between gap-3 mt-1"><span className="text-slate-500">Saldo pendiente</span><span className="font-bold text-rose-600 dark:text-rose-400">{fmtUSD(waDe.saldo_pendiente)}</span></div>
              )}
            </div>

            <Campo label="Telefono destino" hint="Solo digitos en formato internacional. Ej: 584244032682">
              <Input type="tel" inputMode="numeric" value={waTelefono} onChange={(e) => setWaTelefono(e.target.value)} placeholder="584244032682" autoComplete="off" />
            </Campo>

            <Campo label="Modo de envio" hint={waModo === 'auto' ? 'Se envia automaticamente desde el numero vinculado en WhatsApp Web (servicio ws).' : 'Se abre WhatsApp Web en una pestaña nueva con el mensaje listo para enviar.'}>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setWaModo('auto')} className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${waModo === 'auto' ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'}`}>Automatico</button>
                <button type="button" onClick={() => setWaModo('manual')} className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${waModo === 'manual' ? 'border-sky-500 bg-sky-50 text-sky-700 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'}`}>Manual (WhatsApp Web)</button>
              </div>
            </Campo>

            <Campo label="Mensaje">
              <TextArea rows={10} value={waMensaje} onChange={(e) => setWaMensaje(e.target.value)} />
            </Campo>

            {waResultado ? (
              <div className={`rounded-xl border p-3 text-sm ${waResultado.tipo === 'error' ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300' : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'}`}>
                <p>{waResultado.texto}</p>
                {waResultado.tipo === 'error' ? <button type="button" onClick={abrirWhatsAppWeb} className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-[11px] font-bold text-sky-700 transition hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/20">Abrir WhatsApp Web (manual)</button> : null}
              </div>
            ) : null}

            {!waTelefono.trim() ? <p className="text-[11px] text-amber-600 dark:text-amber-400">El cliente no tiene telefono registrado. Puedes escribirlo en el campo de arriba.</p> : null}
          </div>
        </Modal>
      )}
    </div>
  );
}
