import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, imagenUrl } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useConfirm } from '../ui/ConfirmProvider';
import { useToast } from '../ui/ToastProvider';
import Boton from '../ui/Boton';
import PageHeader from '../ui/PageHeader';
import { BarraFiltros, Buscador } from '../ui/BarraFiltros';
import { Select } from '../ui/Campo';
import { Acciones, Tabla, Td, Th } from '../ui/Tabla';
import ModalPedido from './ModalPedido';
import BurbujaNotificaciones, { usePendientesNotificaciones } from './NotificacionesPedido';
import Modal from '../ui/Modal';
import { Campo, Input, TextArea } from '../ui/Campo';
import { exportarExcel, exportarPDF } from '../../utils/reportes';
import { usePaginacion } from '../../hooks/usePaginacion';
import Paginacion from '../ui/Paginacion';

const fmtUSD = (v) => { const n = Number(v); return Number.isFinite(n) ? `USD ${new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}` : '—'; };
const fmtFecha = (v) => {
  if (!v) return '—';
  const s = String(v).slice(0, 10);
  const [y, m, d] = s.split('-');
  return y && m && d ? `${d}/${m}/${y}` : s;
};

const esCancelada = (estado) => estado === 'cancelado' || estado === 'cancelada';

const estadoBadge = (estado, pagoEstado, tipoPago) => {
  if (estado === 'procesada' && tipoPago !== 'credito' && pagoEstado && pagoEstado !== 'pagado') {
    return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
  }
  if (estado === 'procesada') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300';
  if (esCancelada(estado)) return 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300';
  if (estado === 'anulada') return 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300';
  return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
};

const estadoLabel = (estado, pagoEstado, tipoPago) => {
  if (estado === 'procesada' && tipoPago !== 'credito' && pagoEstado && pagoEstado !== 'pagado') {
    return 'Procesada - Pendiente Pago';
  }
  if (estado === 'procesada' && tipoPago !== 'credito' && pagoEstado === 'pagado') {
    return 'Pagada';
  }
  return estado === 'procesada' ? 'Procesada' : esCancelada(estado) ? 'Cancelada' : estado === 'anulada' ? 'Anulada' : 'Borrador';
};

const normalizarTelefonoWa = (tel) => {
  let d = String(tel || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('0')) d = `58${d.slice(1)}`;
  if (!d.startsWith('58') && d.length === 10 && d.startsWith('4')) d = `58${d}`;
  return d;
};

const etiquetaModoTasa = (modo) => {
  const m = String(modo || '').toLowerCase();
  return ({ usd_bcv: 'Dolar BCV', eur_bcv: 'Euro BCV', usdt: 'USDT', ajuste: 'Personalizada', pedido: 'Tasa del pedido' })[m] || '';
};

const resolverTasaMensaje = ({ pedido, pago, tasasPago }) => {
  const tasaPedido = Number(pedido?.tasa_cambio || 0);
  const modoPedido = String(pedido?.modo_tasa || '').toLowerCase();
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
          ['usd_bcv', Number(tasasPago?.USD || 0)],
          ['eur_bcv', Number(tasasPago?.EUR || 0)],
          ['usdt', Number(tasasPago?.USDT || 0)],
          ['ajuste', Number(tasasPago?.AJU || 0)],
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
    // fallback a tasa del pedido o tasas actuales
    tasa = tasaPedido > 0 ? tasaPedido : Number(tasasPago?.USD || 0);
    if (!modoPedido && !(tasaPedido > 0)) modo = 'usd_bcv';
  }

  const tipo = etiquetaModoTasa(modo) || etiquetaModoTasa(modoPedido) || 'Tasa';
  const etiqueta = (modo === 'pedido' || (!modo && modoPedido))
    ? `Tasa del pedido - ${etiquetaModoTasa(modoPedido) || tipo}`
    : tipo;
  return { tasa: Number(tasa || 0), modo, etiqueta };
};

const construirMensajePago = ({ empresa, pedido, pago, tasasPago }) => {
  const nombreEmpresa = (empresa?.nombre_comercial || empresa?.razon_social || 'Nuestra empresa').trim();
  const cliente = pedido?.cliente_nombre || '-';
  const numero = pedido?.numero_pedido || '-';
  const factura = pedido?.factura_numero || '-';
  const fecha = fmtFecha(pedido?.fecha_pedido);
  const totalUsd = Number(pedido?.total || 0);
  const total = fmtUSD(totalUsd);
  const tipoPago = pedido?.tipo_pago === 'credito' ? 'Credito' : 'Contado';
  const tipoEntrega = pedido?.tipo_entrega || (Number(pedido?.es_delivery) ? 'Delivery Pago' : 'Local');
  const tasaInfo = resolverTasaMensaje({ pedido, pago, tasasPago });
  const montoBs = tasaInfo.tasa > 0 ? totalUsd * tasaInfo.tasa : 0;
  const fmtBs = (v) => `Bs ${Number(v || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const lineas = [
    `*${nombreEmpresa}*`, '',
    `Hola *${cliente}*,`,
    'Le confirmamos que ya registramos su pago. Gracias por su pago!',
    '',
    '*Datos del pedido:*',
    `- *Cliente:* ${cliente}`,
    `- *Pedido:* ${numero}`,
    `- *Factura:* ${factura}`,
    `- *Fecha:* ${fecha}`,
    `- *Tipo de pago:* ${tipoPago}`,
    `- *Tipo de entrega:* ${tipoEntrega}`,
    `- *Monto pagado:* ${total}`,
  ];
  if (tasaInfo.tasa > 0) {
    lineas.push(`- *Tasa (${tasaInfo.etiqueta}):* ${fmtBs(tasaInfo.tasa)}`);
    lineas.push(`- *Monto en Bs:* ${fmtBs(montoBs)}`);
  }
  if (pago) {
    lineas.push('', '*Detalle del pago:*');
    if (pago.fecha_pago) lineas.push(`- *Fecha de pago:* ${fmtFecha(pago.fecha_pago)}`);
    if (pago.forma_pago) lineas.push(`- *Forma de pago:* ${pago.forma_pago}`);
    if (pago.banco) lineas.push(`- *Banco:* ${pago.banco}`);
    if (pago.referencia) lineas.push(`- *Referencia:* ${pago.referencia}`);
    if (pago.cedula) lineas.push(`- *CI/RIF:* ${pago.cedula}`);
    if (pago.titular) lineas.push(`- *Titular:* ${pago.titular}`);
    if (pago.correo) lineas.push(`- *Correo:* ${pago.correo}`);
    if (pago.notas) lineas.push(`- *Notas:* ${pago.notas}`);
  }
  lineas.push('', 'Quedamos atentos para cualquier consulta.');
  return lineas.join('\n');
};

export default function CrudPedidos() {
  const confirmar = useConfirm();
  const toast = useToast();
  const { porPedido: notifsPorPedido, recargar: recargarNotifs } = usePendientesNotificaciones();
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [empresa, setEmpresa] = useState(null);
  const [modal, setModal] = useState(false);
  const [editar, setEditar] = useState(null);
  const [modoModal, setModoModal] = useState('crear'); // crear|editar|ver
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const qDebounced = useDebounce(q);
  const [tasasPago, setTasasPago] = useState({ USD: null, EUR: null, USDT: null, AJU: null });
  const [revertirDe, setRevertirDe] = useState(null);
  const [motivoReversion, setMotivoReversion] = useState('');
  const [claveReversion, setClaveReversion] = useState('');
  const [revirtiendo, setRevirtiendo] = useState(false);
  const [pagoDe, setPagoDe] = useState(null); // { pedido, deuda }
  const [guardandoPago, setGuardandoPago] = useState(false);
  const [pagoForm, setPagoForm] = useState({ estado: 'pagado', monto_pagado: '', forma_pago: 'efectivo', banco: '', cedula: '', titular: '', correo: '', referencia: '', fecha_pago: '', notas: '', comprobante: '', quitar_comprobante: false, tipo_persona: 'natural', modo_tasa_pago: 'pedido', tasa_pago: '' });
  const [pagoArchivo, setPagoArchivo] = useState(null);
  const [pagoArchivoPreview, setPagoArchivoPreview] = useState('');
  const [entregarDe, setEntregarDe] = useState(null);
  const [entregarTipo, setEntregarTipo] = useState('Local');
  const [guardandoEntrega, setGuardandoEntrega] = useState(false);

  // WhatsApp
  const [waDe, setWaDe] = useState(null);
  const [waTelefono, setWaTelefono] = useState('');
  const [waMensaje, setWaMensaje] = useState('');
  const [waModo, setWaModo] = useState('auto');
  const [waEnviando, setWaEnviando] = useState(false);
  const [waResultado, setWaResultado] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams();
    if (qDebounced) params.append('q', qDebounced);
    if (estado) params.append('estado', estado);
    if (desde) params.append('desde', desde);
    if (hasta) params.append('hasta', hasta);
    const res = await api.get('pedidos', params.toString());
    if (res.success) {
      const data = res.datos || [];
      setItems(estado ? data : data.filter((x) => x.estado !== 'anulada'));
    }
    else toast.error(res.error || 'No se pudieron cargar las pedidos');
    setCargando(false);
  }, [qDebounced, estado, desde, hasta, toast]);

  useEffect(() => { cargar(); }, [cargar]);

  useEffect(() => {
    (async () => {
      const res = await api.get('tasas-cambio/resumen');
      if (res?.success) {
        const list = res.datos?.monedas || res.datos?.resumen?.monedas || res.datos || [];
        const map = { USD: null, EUR: null, USDT: null, AJU: null };
        (Array.isArray(list) ? list : []).forEach((r) => {
          const moneda = String(r?.moneda || r?.moneda_base || '').toUpperCase();
          if (map[moneda] !== undefined && r?.tasa != null && r?.tasa !== '') map[moneda] = Number(r.tasa);
        });
        setTasasPago(map);
      }
    })();
  }, []);

  useEffect(() => {
    api.get('empresa').then((res) => { if (res?.success && res.datos) setEmpresa(res.datos); }).catch(() => {});
  }, []);

  const abrirCrear = () => { setEditar(null); setModoModal('crear'); setModal(true); };
  const abrirVer = async (c) => {
    const res = await api.get(`pedidos/${c.id}`);
    setEditar(res.success ? res.datos : c);
    setModoModal('ver');
    setModal(true);
  };
  const abrirEditar = async (c) => {
    const res = await api.get(`pedidos/${c.id}`);
    setEditar(res.success ? res.datos : c);
    setModoModal('editar');
    setModal(true);
  };

  const construirNotaPagoBs = (notasActuales, montoUsd, tasa, modo) => {
    const tasaNum = Number(tasa || 0);
    const monto = Number(montoUsd || 0);
    if (!Number.isFinite(tasaNum) || tasaNum <= 0 || !Number.isFinite(monto) || monto <= 0) return notasActuales || '';
    const nombresTasa = { pedido: 'Tasa del pedido', usd_bcv: 'Dolar BCV', eur_bcv: 'Euro BCV', usdt: 'USDT', ajuste: 'Tasa ajustada' };
    let modoTasa = nombresTasa[modo] || 'Tasa del pedido';
    if (modo === 'pedido') {
      const modoPedido = String(pagoDe?.modoTasaPedido || pagoDe?.pedido?.modo_tasa || '').toLowerCase();
      const tipoPedido = ({ usd_bcv: 'Dolar BCV', eur_bcv: 'Euro BCV', usdt: 'USDT', ajuste: 'Personalizada' })[modoPedido];
      if (tipoPedido) modoTasa = `Tasa del pedido - ${tipoPedido}`;
    }
    const montoBs = monto * tasaNum;
    const lineaBs = `Monto Bs: ${montoBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${modoTasa}: ${tasaNum.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`;
    const base = String(notasActuales || '').replace(/\s*\|?\s*Monto Bs:[^|]*/i, '').trim();
    return base ? `${base} | ${lineaBs}` : lineaBs;
  };

  const abrirPagoContado = async (pedido) => {
    try {
      const [res, resPedido] = await Promise.all([
        api.get(`deudas-cobros/pedido/${pedido.id}/cuotas`),
        api.get(`pedidos/${pedido.id}`),
      ]);
      const raw = res?.success ? res.datos : null;
      const cuotas = Array.isArray(raw) ? raw : (Array.isArray(raw?.items) ? raw.items : []);
      const deuda = cuotas.find((x) => x.tipo_pago === 'contado') || cuotas[0] || null;
      if (!deuda) {
        toast.error('No se encontro la deuda de contado para este pedido.');
        return;
      }
      const pedidoFull = (resPedido?.success && resPedido?.datos) ? { ...pedido, ...resPedido.datos } : pedido;
      const pagoResumen = pedidoFull?.pago || {};
      // Fallback: si la cuota no trae los datos del reporte web, usar el resumen enriquecido del pedido.
      const mezcla = (campo) => {
        const v = deuda?.[campo];
        if (v !== undefined && v !== null && String(v).trim() !== '') return v;
        const vr = pagoResumen?.[campo];
        return (vr !== undefined && vr !== null && String(vr).trim() !== '') ? vr : v;
      };
      const monto = Number(deuda.monto || pedidoFull.total || 0);
      const tasaPedido = Number(pedidoFull?.tasa_cambio || deuda?.tasa_cambio || 0);
      const modoTasaPedido = String(pedidoFull?.modo_tasa || deuda?.modo_tasa || 'pedido');
      const fechaPagoReportada = String(mezcla('fecha_pago') || '').slice(0, 10);
      const notasBase = String(mezcla('notas') || deuda.notas || '');
      const formaPago = String(mezcla('forma_pago') || '');
      const banco = String(mezcla('banco') || '');
      const referencia = String(mezcla('referencia') || '');
      const cedula = String(mezcla('cedula') || '');
      const titular = String(mezcla('titular') || '');
      const correo = String(mezcla('correo') || '');
      const comprobante = String(mezcla('comprobante') || deuda.comprobante || '');

      const pagoRegistrado = ['pagado', 'parcial'].includes(String(deuda.estado || '').toLowerCase())
        || Number(deuda.monto_pagado || 0) > 0
        || String(deuda.fecha_pago || '').trim() !== ''
        || String(fechaPagoReportada || '').trim() !== '';

      // Si ya hay un pago registrado, conservar la tasa/modo con la que se hizo la transaccion.
      let modoTasaPago = 'pedido';
      let tasaPorDefecto = tasaPedido > 0 ? tasaPedido : (Number(tasasPago?.USD || 0) || '');

      if (pagoRegistrado) {
        const nota = String(notasBase);
        // Formatos esperados:
        // "Monto Bs: ... (Dolar BCV: 1.013,25)"
        // "Monto Bs: ... (Tasa del pedido - Dolar BCV: 1.013,25)"
        // legado: "Monto Bs: ... (Tasa del pedido (Dolar BCV): 1.013,25)"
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
            // Si la etiqueta no revela el modo, comparar contra tasas conocidas
            const candidates = [
              ['usd_bcv', Number(tasasPago?.USD || 0)],
              ['eur_bcv', Number(tasasPago?.EUR || 0)],
              ['usdt', Number(tasasPago?.USDT || 0)],
              ['ajuste', Number(tasasPago?.AJU || 0)],
              ['pedido', Number(tasaPedido || 0)],
            ];
            const match = candidates.find(([, v]) => Number(v) > 0 && Math.abs(Number(v) - tasaNum) < 0.01);
            if (match) modoTasaPago = match[0];
          }
        } else if (Number(deuda?.tasa_cambio || 0) > 0) {
          // Fallback: conservar tasa guardada en la deuda si existe
          tasaPorDefecto = Number(deuda.tasa_cambio);
        }
      }

      const notasConBs = pagoRegistrado
        ? notasBase
        : construirNotaPagoBs(notasBase, monto, tasaPorDefecto, modoTasaPago);

      // Para mostrar el banner de "reporte web" aunque la cuota venga incompleta,
      // combinamos la deuda con el resumen enriquecido.
      const deudaVista = {
        ...deuda,
        forma_pago: formaPago || deuda.forma_pago || '',
        banco: banco || deuda.banco || '',
        referencia: referencia || deuda.referencia || '',
        cedula: cedula || deuda.cedula || '',
        titular: titular || deuda.titular || '',
        correo: correo || deuda.correo || '',
        fecha_pago: fechaPagoReportada || deuda.fecha_pago || '',
        notas: notasBase || deuda.notas || '',
        comprobante: comprobante || deuda.comprobante || '',
      };

      setPagoArchivo(null);
      setPagoArchivoPreview('');
      setPagoForm({
        estado: deuda.estado === 'pendiente' ? 'pagado' : (deuda.estado || 'pagado'),
        monto_pagado: String((deuda.monto_pagado && Number(deuda.monto_pagado) > 0) ? deuda.monto_pagado : monto),
        forma_pago: formaPago || 'efectivo',
        banco,
        cedula,
        titular,
        correo,
        referencia,
        fecha_pago: fechaPagoReportada || new Date().toISOString().slice(0, 10),
        notas: notasConBs,
        comprobante,
        quitar_comprobante: false,
        tipo_persona: (cedula || '').match(/^[JGVEP]-?/i) ? 'comercio' : 'natural',
        modo_tasa_pago: modoTasaPago,
        tasa_pago: tasaPorDefecto !== '' ? Number(tasaPorDefecto).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '',
      });
      setPagoDe({ pedido, deuda: deudaVista, monto, tasaPedido, modoTasaPedido });
    } catch (e) {
      toast.error('No se pudo cargar el pago del pedido.');
    }
  };

  const procesar = async (c) => {
    const ok = await confirmar({
      titulo: 'Procesar pedido',
      mensaje: `Procesar el pedido ${c.numero_pedido}? Esta accion descontara el inventario y no se podra editar.`,
      variante: 'exito',
      textoConfirmar: 'Si, procesar',
      icono: 'check',
    });
    if (!ok) return;
    const res = await api.post(`pedidos/${c.id}/procesar`, {});
    if (res.success) {
      toast.exito(res.datos?.mensaje || res.mensaje || 'Pedido procesado');
      await cargar();
      // Contado: registrar pago automaticamente (puede quedar pendiente)
      if ((c.tipo_pago || 'contado') !== 'credito') {
        await abrirPagoContado(c);
      }
    } else toast.error(res.error || 'No se pudo procesar');
  };

  const guardarPagoContado = async () => {
    if (!pagoDe?.deuda?.id) return;
    setGuardandoPago(true);
    try {
      const form = new FormData();
      form.append('estado', pagoForm.estado);
      form.append('forma_pago', pagoForm.forma_pago || '');
      form.append('banco', pagoForm.banco || '');
      form.append('cedula', pagoForm.cedula || '');
      form.append('titular', pagoForm.titular || '');
      form.append('correo', pagoForm.correo || '');
      form.append('referencia', pagoForm.referencia || '');
      // Registrar tasa usada y monto en bolívares
      let notasPago = pagoForm.notas || '';
      const forma = String(pagoForm.forma_pago || '').toLowerCase();
      const tasaNum = parseFloat(String(pagoForm.tasa_pago || '').replace(/\./g, '').replace(',', '.'));
      const montoUsd = Number(pagoDe.monto || 0);
      if (Number.isFinite(tasaNum) && tasaNum > 0 && montoUsd > 0) {
        const montoBs = montoUsd * tasaNum;
        const nombresTasa = { pedido: 'Tasa del pedido', usd_bcv: 'Dolar BCV', eur_bcv: 'Euro BCV', usdt: 'USDT', ajuste: 'Tasa ajustada' };
        const modoTasa = nombresTasa[pagoForm.modo_tasa_pago] || 'Tasa del pedido';
        const lineaBs = `Monto Bs: ${montoBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${modoTasa}: ${tasaNum.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`;
        // reemplaza registro previo si existe
        notasPago = notasPago.replace(/\s*\|?\s*Monto Bs:[^|]*/i, '').trim();
        notasPago = notasPago ? `${notasPago} | ${lineaBs}` : lineaBs;
      }
      form.append('notas', notasPago);
      form.append('monto_pagado', String(pagoForm.estado === 'pagado' ? (pagoDe.monto ?? pagoForm.monto_pagado) : (pagoForm.monto_pagado === '' ? 0 : Number(pagoForm.monto_pagado))));
      if (pagoForm.estado !== 'pendiente') form.append('fecha_pago', pagoForm.fecha_pago || '');
      if (pagoForm.quitar_comprobante) form.append('quitar_comprobante', '1');
      if (pagoArchivo) form.append('comprobante', pagoArchivo);
      // Tasa de pago (por defecto la tasa con la que se realizo el pedido)
      if (pagoForm.tasa_pago !== '' && pagoForm.tasa_pago !== null && pagoForm.tasa_pago !== undefined) {
        const tasaPagoNum = parseFloat(String(pagoForm.tasa_pago).replace(/\./g, '').replace(',', '.'));
        const tasaPagoVal = Number.isFinite(tasaPagoNum) ? tasaPagoNum : pagoForm.tasa_pago;
        form.append('tasa_cambio', String(tasaPagoVal));
        form.append('tasa_pago', String(tasaPagoVal));
        form.append('modo_tasa_pago', String(pagoForm.modo_tasa_pago || 'pedido'));
      }
      const res = await fetch(`http://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:8000/index.php?url=deudas-cobros/${pagoDe.deuda.id}/pago`, { method: 'POST', credentials: 'include', body: form });
      const data = await res.json().catch(() => ({ success: false, error: 'Respuesta invalida del servidor' }));
      if (data.success) {
        toast.exito(data.datos?.mensaje || data.mensaje || 'Pago registrado');
        setPagoDe(null); setPagoArchivo(null); setPagoArchivoPreview('');
        cargar();
      } else { toast.error(data.error || 'No se pudo registrar el pago'); }
    } catch { toast.error('No se pudo conectar con el servidor.'); }
    finally { setGuardandoPago(false); }
  };

  const abrirEntrega = (c) => {
    setEntregarTipo(c.tipo_entrega || (Number(c.es_delivery) ? 'Delivery Pago' : 'Local'));
    setEntregarDe(c);
  };

  const abrirWhatsApp = async (pedido) => {
    let p = pedido;
    if (!p?.cliente_telefono) {
      const res = await api.get(`pedidos/${pedido.id}`);
      if (res?.success && res.datos) p = { ...p, ...res.datos };
    }
    setWaDe(p);
    setWaTelefono(normalizarTelefonoWa(p?.cliente_telefono));
    setWaMensaje(construirMensajePago({ empresa, pedido: p, tasasPago }));
    setWaModo('auto');
    setWaResultado(null);
    // Solo mostrar detalle del pago para pedidos de contado.
    if ((p.tipo_pago || 'contado') !== 'credito') {
      try {
        const res = await api.get(`deudas-cobros/pedido/${p.id}/cuotas`);
        const cuotas = res?.success ? (res.datos?.items || []) : [];
        const conPago = cuotas.filter((c) => {
          const estado = String(c.estado || '').toLowerCase();
          return estado === 'pagado' || estado === 'parcial' || Number(c.monto_pagado || 0) > 0
            || String(c.fecha_pago || '').trim() !== ''
            || String(c.forma_pago || '').trim() !== ''
            || String(c.referencia || '').trim() !== ''
            || String(c.banco || '').trim() !== '';
        });
        const pago = [...conPago].sort((a, b) => {
          const fa = String(a.fecha_pago || a.updated_at || '').slice(0, 10);
          const fb = String(b.fecha_pago || b.updated_at || '').slice(0, 10);
          if (fa !== fb) return fb.localeCompare(fa);
          return Number(b.id || b.numero_cuota || 0) - Number(a.id || a.numero_cuota || 0);
        })[0] || cuotas[0] || null;
        setWaMensaje(construirMensajePago({ empresa, pedido: p, pago, tasasPago }));
      } catch { /* se conserva el mensaje base */ }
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
    if (!puedeEnviarWa) { if (telefonoWa.length < 8) toast.error('Indica un telefono valido (ej. 584244032682).'); else if (!waMensaje.trim()) toast.error('El mensaje no puede estar vacio.'); return; }
    if (waModo === 'manual') { abrirWhatsAppWeb(); return; }
    setWaEnviando(true); setWaResultado(null);
    try {
      const res = await api.post('whatsapp/enviar', {
        to: telefonoWa,
        message: waMensaje,
        pedido_id: waDe?.id || 0,
        cliente_id: waDe?.cliente_id || 0,
        tipo: 'pedido_whatsapp',
        titulo: `WhatsApp del pedido ${waDe?.numero_pedido || ''}`.trim(),
      });
      if (res?.success) { const texto = res.datos?.message || 'Mensaje enviado por WhatsApp.'; setWaResultado({ tipo: 'ok', texto }); toast.exito(texto); recargarNotifs?.(); }
      else { setWaResultado({ tipo: 'error', texto: res?.error || 'No se pudo enviar por WhatsApp.' }); }
    } finally { setWaEnviando(false); }
  };
  const copiarMensajeWa = async () => { try { await navigator.clipboard.writeText(waMensaje); toast.exito('Mensaje copiado'); } catch { toast.error('No se pudo copiar el mensaje'); } };

  const confirmarEntrega = async () => {
    if (!entregarDe) return;
    setGuardandoEntrega(true);
    const res = await api.post(`pedidos/${entregarDe.id}/entregar`, { tipo_entrega: entregarTipo });
    setGuardandoEntrega(false);
    if (res.success) {
      toast.exito(res.datos?.mensaje || res.mensaje || 'Pedido marcado como entregado');
      setEntregarDe(null);
      cargar();
    } else {
      toast.error(res.error || 'No se pudo marcar como entregado');
    }
  };

  const hayFiltros = Boolean(q) || estado !== '' || Boolean(desde) || Boolean(hasta);

  const pedirReversion = (c) => {
    setRevertirDe(c);
    setMotivoReversion('');
    setClaveReversion('');
  };

  const confirmarReversion = async () => {
    if (!revertirDe) return;
    if (revertirDe.estado === 'procesada' && !motivoReversion.trim()) {
      toast.error('El motivo es obligatorio para revertir un pedido procesado');
      return;
    }
    if (!claveReversion.trim()) {
      toast.error('Debes ingresar la contraseña de superusuario para revertir');
      return;
    }
    setRevirtiendo(true);
    const res = await api.post(`pedidos/${revertirDe.id}/revertir`, { motivo: motivoReversion.trim(), password: claveReversion });
    setRevirtiendo(false);
    if (res.success) {
      toast.exito(res.datos?.mensaje || res.mensaje || 'Pedido revertido');
      setRevertirDe(null);
      setMotivoReversion('');
      setClaveReversion('');
      cargar();
    } else {
      toast.error(res.error || 'No se pudo revertir');
    }
  };

  const eliminar = async (c) => {
    const ok = await confirmar({
      titulo: 'Eliminar pedido',
      mensaje: `Se eliminará la pedido ${c.numero_pedido}. Esta acción no se puede deshacer.`,
      variante: 'peligro',
    });
    if (!ok) return;
    const res = await api.delete('pedidos', c.id);
    if (res.success) { toast.exito(res.datos?.mensaje || res.mensaje || 'Pedido eliminada'); cargar(); }
    else toast.error(res.error || 'No se pudo eliminar');
  };

  const marcarEntregado = async (c) => {
    const ok = await confirmar({ titulo: 'Marcar como entregado', mensaje: `¿Confirmas que el pedido ${c.numero_pedido} ya fue entregado?`, variante: 'exito', textoConfirmar: 'Sí, entregado', icono: 'check' });
    if (!ok) return;
    const res = await api.post(`pedidos/${c.id}/entregar`, {});
    if (res.success) { toast.exito(res.datos?.mensaje || res.mensaje || 'Pedido marcado como entregado'); cargar(); }
    else toast.error(res.error || 'No se pudo marcar como entregado');
  };


  const exportar = (tipo) => {
    const filas = items.map((c) => ({
      ...c,
      estado_reporte: c.estado_mostrado || estadoLabel(c.estado),
      pago: c.tipo_pago === 'credito' ? 'Crédito' : 'Contado',
      entrega: c.entregado_at ? 'Entregado' : 'Pendiente por entregar',
      tipo_entrega: c.tipo_entrega || 'Local',
      total_items: Number(c.total_items ?? c.items ?? 0),
      subtotal: Number(c.subtotal || 0),
      descuento: Number(c.descuento || 0),
      total: Number(c.total || 0),
      tasa_mostrada: Number(c.tasa_cambio || 0) > 0
        ? `${Number(c.tasa_cambio).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}${(({ usd_bcv: ' Dolar BCV', eur_bcv: ' Euro BCV', usdt: ' USDT', ajuste: ' Personalizada' })[String(c.modo_tasa || '').toLowerCase()] || '')}`
        : '',
    }));
    const columnas = [
      { key: 'numero_pedido', label: 'Pedido' },
      { key: 'fecha_pedido', label: 'Fecha pedido', formato: 'fecha' },
      { key: 'factura_numero', label: 'Factura' },
      { key: 'cliente_nombre', label: 'Cliente' },
      { key: 'usuario_nombre', label: 'Registrado por' },
      { key: 'pago', label: 'Tipo pago' },
      { key: 'tipo_entrega', label: 'Tipo entrega' },
      { key: 'tasa_mostrada', label: 'Tasa del pedido' },
      { key: 'total_items', label: 'Items' },
      { key: 'subtotal', label: 'Subtotal', formato: 'moneda' },
      { key: 'descuento', label: 'Descuento', formato: 'moneda' },
      { key: 'total', label: 'Total', formato: 'moneda' },
      { key: 'estado_reporte', label: 'Estado' },
      { key: 'entrega', label: 'Entrega' },
    ];
    const filtrosRep = [];
    if (q) filtrosRep.push({ label: 'Búsqueda', value: q });
    if (estado) filtrosRep.push({ label: 'Estado', value: estadoLabel(estado) });
    if (desde) filtrosRep.push({ label: 'Desde', value: desde });
    if (hasta) filtrosRep.push({ label: 'Hasta', value: hasta });
    const payload = { nombre: 'reporte_pedidos', titulo: 'Reporte de Pedidos', filtros: filtrosRep, columnas, filas, orientacion: 'landscape' };
    if (tipo === 'excel') exportarExcel({ ...payload, hoja: 'Pedidos' });
    else exportarPDF(payload);
  };

  const kpis = useMemo(() => {
    const visibles = items.filter((x) => x.estado !== 'anulada');
    const totalMonto = visibles.reduce((s, x) => s + (Number(x.total) || 0), 0);
    const borradores = visibles.filter((x) => x.estado === 'borrador').length;
    const procesadas = visibles.filter((x) => x.estado === 'procesada').length;
    const pendientesEntrega = visibles.filter((x) => x.estado === 'procesada' && !x.entregado_at).length;
    return { total: visibles.length, totalMonto, borradores, procesadas, pendientesEntrega };
  }, [items]);

  const cards = [
    { label: 'Pedidos', value: kpis.total, cls: 'text-slate-900 dark:text-white', sub: `Monto: ${fmtUSD(kpis.totalMonto)}` },
    { label: 'Borradores', value: kpis.borradores, cls: 'text-amber-600 dark:text-amber-400', sub: 'Por procesar' },
    { label: 'Procesadas', value: kpis.procesadas, cls: 'text-emerald-600 dark:text-emerald-400', sub: 'Inventario descontado' },
    { label: 'Por entregar', value: kpis.pendientesEntrega, cls: 'text-sky-600 dark:text-sky-400', sub: 'Procesadas sin entrega' },
  ];

  const resetKeyPaginacion = JSON.stringify({ qDebounced, estado, desde, hasta });
  const { pagina, setPagina, totalPaginas, itemsPagina, total, desde: pagDesde, hasta: pagHasta, porPagina } = usePaginacion(items, 50, resetKeyPaginacion);

  return (
    <div className="space-y-4">
      <PageHeader
        icon="pedido"
        title="Pedidos"
        description="Registra pedidos en borrador, procésalas para aumentar inventario y revierte cuando sea necesario."
        actions={<>
          <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
          <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
          <Boton variante="primario" icono="mas" onClick={abrirCrear}>Nuevo pedido</Boton>
        </>}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3">
            <div className="text-[11px] uppercase tracking-wide text-slate-500">{c.label}</div>
            <div className={`text-xl font-black mt-1 ${c.cls}`}>{c.value}</div>
            {c.sub ? <div className="text-[10px] text-slate-500 mt-1 truncate" title={String(c.sub)}>{c.sub}</div> : null}
          </div>
        ))}
      </div>

      <BarraFiltros total={items.length} etiqueta="pedidos" onLimpiar={() => { setQ(''); setEstado(''); setDesde(''); setHasta(''); }} puedeLimpiar={hayFiltros}>
        <Buscador value={q} onChange={setQ} placeholder="Buscar por número, factura o cliente..." className="w-full md:flex-1" />
        <Input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className="w-full sm:w-36" title="Fecha desde" />
        <Input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className="w-full sm:w-36" title="Fecha hasta" />
        <Select value={estado} onChange={(e) => setEstado(e.target.value)} className="w-full sm:w-24">
          <option value="">Todos</option>
          <option value="borrador">Borrador</option>
          <option value="procesada">Procesada</option>
          <option value="anulada">Anulada</option>
        </Select>
      </BarraFiltros>

      <Tabla
        cargando={cargando}
        vacio={items.length === 0}
        colSpan={11}
        textoVacio="No hay pedidos registradas"
        cabecera={<>
          <Th>Nº Orden/Pedido</Th>
          <Th>Cliente</Th>
          <Th>Factura</Th>
          <Th>Tipo pago</Th>
          <Th>Tipo entrega</Th>
          <Th align="right">Ítems</Th>
          <Th align="right">Tasa</Th>
          <Th align="right">Total</Th>
          <Th>Estado</Th>
          <Th>Entregado</Th>
          <Th align="right">Acciones</Th>
        </>}
      >
        {itemsPagina.map((c) => (
          <tr key={c.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
            <Td>
              <div className="flex items-center gap-1.5">
                <div className="font-mono text-[10px] text-sky-500">{c.numero_pedido}</div>
                <BurbujaNotificaciones
                  pedidoId={c.id}
                  numeroPedido={c.numero_pedido}
                  cantidad={notifsPorPedido[c.id] || 0}
                  onLeidas={recargarNotifs}
                />
              </div>
              <div className="text-[10px] text-slate-500">{fmtFecha(c.fecha_pedido)}</div>
            </Td>
            <Td><span className="font-semibold text-slate-900 dark:text-white">{c.cliente_nombre}</span></Td>
            <Td>
              <div>{c.factura_numero || '—'}</div>
              <div className="text-[10px] text-slate-500">{fmtFecha(c.fecha_factura)}</div>
            </Td>
            <Td>
              <div>
                <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${c.tipo_pago === 'credito' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' : 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'}`}>
                  {c.tipo_pago === 'credito' ? 'Crédito' : 'Contado'}
                </span>
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">{c.tipo_pago === 'credito' ? `${Number(c.cuotas_total || c.num_cuotas || 0)} cuotas` : '—'}</div>
            </Td>
            <Td>
              <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${(c.tipo_entrega && c.tipo_entrega !== 'Local') ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                {c.tipo_entrega || (Number(c.es_delivery) ? 'Delivery Pago' : 'Local')}
              </span>
            </Td>
            <Td className="text-right">{Number(c.total_items || 0)}</Td>
            <Td className="text-right">
              {Number(c.tasa_cambio || 0) > 0 ? (
                <div>
                  <div className="font-mono text-[11px] text-slate-700 dark:text-slate-200">{Number(c.tasa_cambio).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  <div className="text-[10px] text-slate-500">{({ usd_bcv: 'Dolar BCV', eur_bcv: 'Euro BCV', usdt: 'USDT', ajuste: 'Personalizada' })[String(c.modo_tasa || '').toLowerCase()] || ''}</div>
                </div>
              ) : <span className="text-slate-400">—</span>}
            </Td>
            <Td className="text-right font-mono">{fmtUSD(c.total)}</Td>
            <Td>
              <span className={`inline-flex w-fit px-2 py-0.5 rounded-full text-[10px] font-bold ${estadoBadge(c.estado, c.pago_estado, c.tipo_pago)}`}>
                {estadoLabel(c.estado, c.pago_estado, c.tipo_pago)}
              </span>
            </Td>
            <Td>
              {c.estado === 'anulada' ? <span className="text-[11px] text-slate-400">-</span> : c.entregado_at ? (
                <span className="inline-flex w-fit px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">Entregado</span>
              ) : (
                <span className="inline-flex w-fit px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">Pendiente por entregar</span>
              )}
            </Td>
            <Td>
              <Acciones>
                <Boton variante="neutral" tamano="sm" icono="ojo" onClick={() => abrirVer(c)} aria-label="Ver" title="Ver" />
                {(c.tipo_pago || 'contado') !== 'credito' && (
                  <Boton variante="neutral" tamano="sm" icono="whatsapp" onClick={() => abrirWhatsApp(c)} aria-label="WhatsApp" title="Enviar mensaje por WhatsApp" className="!bg-green-50 !border-green-200 !text-green-700 hover:!bg-green-100 dark:!bg-green-500/10 dark:!border-green-500/30 dark:!text-green-300" />
                )}
                {c.estado === 'procesada' && !c.entregado_at && (c.tipo_pago !== 'credito') && (
                  <Boton variante="exito" tamano="sm" icono="dinero" onClick={() => abrirPagoContado(c)} aria-label="Registrar pago" title={c.pago_estado === 'pagado' ? 'Ver/editar pago' : 'Registrar pago (pendiente)'} className="!bg-emerald-100 !border-emerald-200 !text-emerald-700 hover:!bg-emerald-200 dark:!bg-emerald-500/15 dark:!border-emerald-500/30 dark:!text-emerald-300 [&_svg]:stroke-[2.5]" />
                )}
                {c.estado === 'procesada' && !c.entregado_at && (c.pago_estado === 'pagado' || c.tipo_pago === 'credito') && (
                  <Boton variante="exito" tamano="sm" icono="carrito" onClick={() => abrirEntrega(c)} aria-label="Entregar" title="Marcar como entregado" />
                )}
                {c.estado === 'procesada' && (
                  <Boton variante="advertencia" tamano="sm" icono="deshacer" onClick={() => pedirReversion(c)} aria-label="Revertir" title="Revertir" />
                )}
                {c.estado === 'borrador' && (
                  <>
                    <Boton variante="neutral" tamano="sm" icono="editar" onClick={() => abrirEditar(c)} aria-label="Editar" title="Editar" />
                    <Boton variante="exito" tamano="sm" icono="check" onClick={() => procesar(c)} aria-label="Procesar" title="Procesar" />
                    <Boton variante="peligro" tamano="sm" icono="papelera" onClick={() => eliminar(c)} aria-label="Eliminar" title="Eliminar" />
                  </>
                )}
              </Acciones>
            </Td>
          </tr>
        ))}
      </Tabla>
      <Paginacion pagina={pagina} totalPaginas={totalPaginas} total={total} desde={pagDesde} hasta={pagHasta} porPagina={porPagina} onChange={setPagina} />

      {modal && (
        <ModalPedido
          pedidoEditar={editar}
          modo={modoModal}
          onClose={() => { setModal(false); setEditar(null); }}
          onGuardado={(info) => {
            cargar();
            if (info?.procesado && (info?.pedido?.tipo_pago || 'contado') !== 'credito') {
              abrirPagoContado(info.pedido);
            }
          }}
        />
      )}

      {pagoDe && (() => {
        const d = pagoDe?.deuda || {};
        const esReporteWeb = String(d.estado || '').toLowerCase() === 'pendiente'
          && !!(d.comprobante || d.referencia || d.banco || d.forma_pago || /web|confirmaci|tienda web/i.test(String(d.notas || '')));
        return (
        <Modal
          titulo={esReporteWeb ? `Validar pago web - ${pagoDe.pedido?.numero_pedido || ''}` : `Registrar pago - ${pagoDe.pedido?.numero_pedido || ''}`}
          subtitulo={esReporteWeb
            ? 'Este pago fue reportado por el cliente desde la web. Verifica los datos y la captura; luego guarda para confirmarlo.'
            : 'Pedido de contado: registra el pago ahora o dejalo pendiente. Debe estar pagado antes de entregar.'}
          icono="dinero"
          tono={esReporteWeb ? 'advertencia' : 'exito'}
          onClose={() => { if (!guardandoPago) setPagoDe(null); }}
          maxW="max-w-lg"
          footer={
            <>
              <Boton variante="neutral" onClick={() => setPagoDe(null)} disabled={guardandoPago}>Dejar pendiente</Boton>
              <Boton variante="exito" icono="guardar" onClick={guardarPagoContado} cargando={guardandoPago}>Guardar pago</Boton>
            </>
          }
        >
          <div className="space-y-3">
            {(() => {
              const d = pagoDe?.deuda || {};
              const esReporteWeb = String(d.estado || '').toLowerCase() === 'pendiente'
                && !!(d.comprobante || d.referencia || d.banco || d.forma_pago || /web|confirmaci|tienda web/i.test(String(d.notas || '')));
              if (!esReporteWeb) return null;
              return (
                <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/20 p-3 text-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="inline-flex items-center rounded-full bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">Pago web pendiente de validación</span>
                  </div>
                  <p className="text-[11px] text-amber-800/90 dark:text-amber-200/90 mb-2">El cliente registró este pago desde la tienda web. Revisa los datos y la captura antes de confirmar.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs">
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
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 p-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Cliente</span><span className="font-semibold text-slate-900 dark:text-white">{pagoDe.pedido?.cliente_nombre || '?'}</span></div>
              <div className="flex justify-between mt-1"><span className="text-slate-500">Total</span><span className="font-bold text-slate-900 dark:text-white">{fmtUSD(pagoDe.monto)}</span></div>
              <div className="flex justify-between mt-1"><span className="text-slate-500">Tipo</span><span className="font-semibold">Contado (cuota unica)</span></div>
              <div className="flex justify-between mt-1">
                <span className="text-slate-500">Tasa del pedido</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {(() => {
                    const modo = String(pagoDe?.modoTasaPedido || pagoDe?.pedido?.modo_tasa || '').toLowerCase();
                    const tipo = ({ usd_bcv: 'Dolar BCV', eur_bcv: 'Euro BCV', usdt: 'USDT', ajuste: 'Personalizada' })[modo] || (pagoDe?.pedido?.moneda ? String(pagoDe.pedido.moneda) : '');
                    const tasa = Number(pagoDe?.tasaPedido || 0);
                    if (!(tasa > 0)) return '—';
                    return `${tipo ? `${tipo} · ` : ''}${tasa.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs`;
                  })()}
                </span>
              </div>
              {(() => {
                const tasa = Number(pagoForm.tasa_pago || 0);
                const bs = tasa > 0 ? Number(pagoDe.monto || 0) * tasa : 0;
                return bs > 0 ? (
                  <div className="flex justify-between mt-1"><span className="text-slate-500">Total (Bs)</span><span className="font-bold text-emerald-600 dark:text-emerald-400">Bs {bs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
                ) : null;
              })()}
            </div>

                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2">
              <Campo label="Tasa para el cobro (Bs)">
                <Select
                  value={pagoForm.modo_tasa_pago || 'pedido'}
                  onChange={(e) => {
                    const modo = e.target.value;
                    const tasaPedido = Number(pagoDe?.tasaPedido || pagoDe?.pedido?.tasa_cambio || 0);
                    const mapa = {
                      pedido: tasaPedido,
                      usd_bcv: Number(tasasPago?.USD || 0),
                      eur_bcv: Number(tasasPago?.EUR || 0),
                      usdt: Number(tasasPago?.USDT || 0),
                      ajuste: Number(tasasPago?.AJU || 0),
                    };
                    const nuevaTasa = Number(mapa[modo] || 0);
                    setPagoForm((p) => ({
                      ...p,
                      modo_tasa_pago: modo,
                      tasa_pago: nuevaTasa > 0 ? nuevaTasa.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : (p.tasa_pago || ''),
                      notas: construirNotaPagoBs(p.notas || '', Number(pagoDe?.monto || 0), nuevaTasa, modo),
                    }));
                  }}
                >
                  <option value="pedido">{(() => {
                    const modo = String(pagoDe?.modoTasaPedido || pagoDe?.pedido?.modo_tasa || '').toLowerCase();
                    const tipo = ({ usd_bcv: 'Dolar BCV', eur_bcv: 'Euro BCV', usdt: 'USDT', ajuste: 'Personalizada' })[modo] || (pagoDe?.pedido?.moneda ? String(pagoDe.pedido.moneda) : 'Pedido');
                    const tasa = pagoDe?.tasaPedido ? ` (${Number(pagoDe.tasaPedido).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs)` : '';
                    return `Tasa del pedido - ${tipo}${tasa}`;
                  })()}</option>
                  {Number(tasasPago?.USD || 0) > 0 && <option value="usd_bcv">{`Dolar BCV (${Number(tasasPago.USD).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs)`}</option>}
                  {Number(tasasPago?.EUR || 0) > 0 && <option value="eur_bcv">{`Euro BCV (${Number(tasasPago.EUR).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs)`}</option>}
                  {Number(tasasPago?.USDT || 0) > 0 && <option value="usdt">{`USDT (${Number(tasasPago.USDT).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs)`}</option>}
                  {Number(tasasPago?.AJU || 0) > 0 && <option value="ajuste">{`Tasa ajustada (${Number(tasasPago.AJU).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs)`}</option>}
                </Select>
              </Campo>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700 px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wide text-slate-500">Monto del pedido</p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{fmtUSD(pagoDe?.monto || 0)}</p>
                </div>
                <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wide text-emerald-700/80 dark:text-emerald-300/80">Monto a cobrar (Bs)</p>
                  <p className="mt-1 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                    {(() => {
                      const tasaNum = parseFloat(String(pagoForm.tasa_pago || '').replace(/\./g, '').replace(',', '.'));
                      const bs = Number.isFinite(tasaNum) && tasaNum > 0 ? Number(pagoDe?.monto || 0) * tasaNum : 0;
                      return bs > 0 ? `Bs ${bs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—';
                    })()}
                  </p>
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                Por defecto se usa la tasa con la que se realizo el pedido. Si cambias la tasa, el monto en Bs y la nota se actualizan automaticamente.
              </p>
            </div>

<Campo label="Estado del pago">
              <Select value="pagado" disabled>
                <option value="pagado">Pagado</option>
              </Select>
            </Campo>

            {pagoForm.estado === 'parcial' && (
              <Campo label="Monto pagado">
                <Input type="number" min="0" step="0.01" value={pagoForm.monto_pagado} onChange={(e) => setPagoForm((p) => ({ ...p, monto_pagado: e.target.value }))} />
              </Campo>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Campo label="Forma de pago">
                <Select value={pagoForm.forma_pago} onChange={(e) => setPagoForm((p) => ({ ...p, forma_pago: e.target.value }))}>
                  <option value="efectivo">Efectivo</option>
                  <option value="transferencia">Transferencia</option>
                  <option value="pago_movil">Pago movil</option>
                  <option value="punto">Punto</option>
                  <option value="zelle">Zelle</option>
                  <option value="paypal">PayPal</option>
                  <option value="otro">Otro</option>
                </Select>
              </Campo>
              <Campo label="Fecha de pago">
                <Input type="date" value={pagoForm.fecha_pago} onChange={(e) => setPagoForm((p) => ({ ...p, fecha_pago: e.target.value }))} />
              </Campo>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Campo label="Banco">
                <Select value={pagoForm.banco} onChange={(e) => setPagoForm((p) => ({ ...p, banco: e.target.value }))}>
                  <option value="">Seleccionar banco...</option>
                  <option value="0102 - Banco de Venezuela">0102 - Banco de Venezuela</option>
                  <option value="0134 - Banesco">0134 - Banesco</option>
                  <option value="0105 - Banco Mercantil">0105 - Banco Mercantil</option>
                  <option value="0108 - BBVA Provincial">0108 - BBVA Provincial</option>
                  <option value="0175 - Banco Bicentenario">0175 - Banco Bicentenario</option>
                  <option value="0191 - Banco Nacional de Credito (BNC)">0191 - Banco Nacional de Credito (BNC)</option>
                  <option value="0115 - Banco Exterior">0115 - Banco Exterior</option>
                  <option value="0172 - Bancaribe">0172 - Bancaribe</option>
                  <option value="0163 - Banco del Tesoro">0163 - Banco del Tesoro</option>
                  <option value="0151 - Banco Fondo Comun (BFC)">0151 - Banco Fondo Comun (BFC)</option>
                  <option value="0174 - Banplus">0174 - Banplus</option>
                  <option value="0171 - Banco Activo">0171 - Banco Activo</option>
                  <option value="0138 - Banco Plaza">0138 - Banco Plaza</option>
                  <option value="0128 - Banco Caroni">0128 - Banco Caroni</option>
                  <option value="0104 - Banco Venezolano de Credito">0104 - Banco Venezolano de Credito</option>
                  <option value="0168 - Bancrecer">0168 - Bancrecer</option>
                  <option value="0169 - Mi Banco">0169 - Mi Banco</option>
                  <option value="0146 - Bangente">0146 - Bangente</option>
                  <option value="0137 - Banco Sofitasa">0137 - Banco Sofitasa</option>
                  <option value="0156 - 100% Banco">0156 - 100% Banco</option>
                  <option value="Otro">Otro</option>
                </Select>
              </Campo>
              <Campo label="Referencia"><Input value={pagoForm.referencia} onChange={(e) => setPagoForm((p) => ({ ...p, referencia: e.target.value }))} placeholder="Opcional" /></Campo>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Campo label="Tipo de persona">
                <Select value={pagoForm.tipo_persona} onChange={(e) => setPagoForm((p) => ({ ...p, tipo_persona: e.target.value }))}>
                  <option value="natural">Persona natural</option>
                  <option value="comercio">Comercio / Juridica</option>
                </Select>
              </Campo>
              <Campo label="Cedula / RIF">
                <Input value={pagoForm.cedula} onChange={(e) => setPagoForm((p) => ({ ...p, cedula: e.target.value }))} placeholder={pagoForm.tipo_persona === 'comercio' ? 'J-12345678-9' : 'V-12345678'} />
              </Campo>
            </div>
            <Campo label="Titular"><Input value={pagoForm.titular} onChange={(e) => setPagoForm((p) => ({ ...p, titular: e.target.value }))} placeholder="Nombre del titular" /></Campo>
            <Campo label="Correo electronico">
              <Input type="email" value={pagoForm.correo} onChange={(e) => setPagoForm((p) => ({ ...p, correo: e.target.value }))} placeholder="correo@ejemplo.com" />
            </Campo>
            <Campo label="Captura del pago" hint="Opcional. Imagen JPG, PNG, WEBP o GIF (max. 5 MB).">
              <div className="space-y-2">
                <input type="file" accept="image/*" onChange={(e) => { const file = e.target.files?.[0] || null; if (pagoArchivoPreview) URL.revokeObjectURL(pagoArchivoPreview); setPagoArchivo(file); setPagoArchivoPreview(file ? URL.createObjectURL(file) : ''); if (file) setPagoForm((p) => ({ ...p, quitar_comprobante: false })); }} className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200 dark:text-slate-300 dark:file:bg-slate-800 dark:file:text-slate-200" />
                {(pagoArchivoPreview || (pagoForm.comprobante && !pagoForm.quitar_comprobante)) && (
                  <div className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2">
                    <a href={pagoArchivoPreview || imagenUrl(pagoForm.comprobante)} target="_blank" rel="noreferrer" className="shrink-0" title="Ver captura"><img src={pagoArchivoPreview || imagenUrl(pagoForm.comprobante)} alt="Captura del pago" className="h-20 w-20 rounded-md object-cover border border-slate-200 dark:border-slate-700" /></a>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate">{pagoArchivo ? pagoArchivo.name : 'Captura guardada'}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{pagoArchivo ? 'Lista para subir al guardar.' : 'Haz clic en la imagen para verla.'}</div>
                      <button type="button" onClick={() => { if (pagoArchivoPreview) URL.revokeObjectURL(pagoArchivoPreview); setPagoArchivo(null); setPagoArchivoPreview(''); setPagoForm((p) => ({ ...p, comprobante: '', quitar_comprobante: true })); }} className="mt-2 text-[11px] font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400">Quitar captura</button>
                    </div>
                  </div>
                )}
              </div>
            </Campo>
            <Campo label="Notas">
              <TextArea value={pagoForm.notas} onChange={(e) => setPagoForm((p) => ({ ...p, notas: e.target.value }))} rows={2} placeholder="Opcional" />
            </Campo>
          </div>
        </Modal>
        );
      })()}

      {entregarDe && (
        <Modal
          titulo={`Marcar como entregado - ${entregarDe.numero_pedido || ''}`}
          subtitulo="Confirma la entrega y selecciona el tipo de entrega."
          icono="carrito"
          onClose={() => { if (!guardandoEntrega) setEntregarDe(null); }}
          maxW="max-w-lg"
          footer={(
            <>
              <Boton variante="neutral" onClick={() => setEntregarDe(null)} disabled={guardandoEntrega}>Cancelar</Boton>
              <Boton variante="exito" icono="carrito" onClick={confirmarEntrega} cargando={guardandoEntrega}>Confirmar entrega</Boton>
            </>
          )}
        >
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 p-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Cliente</span><span className="font-semibold text-slate-900 dark:text-white">{entregarDe.cliente_nombre || '—'}</span></div>
              <div className="flex justify-between mt-1"><span className="text-slate-500">Pedido</span><span className="font-semibold text-slate-900 dark:text-white">{entregarDe.numero_pedido || '—'}</span></div>
            </div>
            <Campo label="Tipo de entrega">
              <Select value={entregarTipo} onChange={(e) => setEntregarTipo(e.target.value)}>
                <option value="Local">Local</option>
                <option value="En Mano">En Mano</option>
                <option value="En Puerta">En Puerta</option>
                <option value="Delivery Gratis">Delivery Gratis</option>
                <option value="Delivery Pago">Delivery Pago</option>
                <option value="Encomienda">Encomienda</option>
                <option value="Punto de Encuentro">Punto de Encuentro</option>
                <option value="Otro">Otro</option>
              </Select>
            </Campo>
          </div>
        </Modal>
      )}

      {revertirDe && (
        <Modal
          titulo="Revertir pedido"
          subtitulo={revertirDe.estado === 'procesada'
            ? 'La pedido procesado revertirá el inventario. Esta acción no se puede deshacer.'
            : 'La pedido en borrador quedará anulada sin afectar inventario.'}
          icono="deshacer"
          tono="advertencia"
          onClose={() => { if (!revirtiendo) { setRevertirDe(null); setMotivoReversion(''); setClaveReversion(''); } }}
          maxW="max-w-lg"
          footer={
            <>
              <Boton variante="neutral" onClick={() => setRevertirDe(null)} disabled={revirtiendo}>Cancelar</Boton>
              <Boton variante="advertencia" icono="deshacer" onClick={confirmarReversion} cargando={revirtiendo}>
                Revertir pedido
              </Boton>
            </>
          }
        >
          <div className="space-y-3">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Pedido: <span className="font-semibold">{revertirDe.numero_pedido}</span> — {revertirDe.cliente_nombre}
            </p>
            <Campo label={`Motivo ${revertirDe.estado === 'procesada' ? '(obligatorio)' : '(opcional)'}`}>
              <TextArea
                value={motivoReversion}
                onChange={(e) => setMotivoReversion(e.target.value)}
                rows={3}
                placeholder="Indica el motivo de la reversión..."
              />
            </Campo>
            <Campo label="Contraseña de superusuario" required>
              <Input type="password" value={claveReversion} onChange={(e) => setClaveReversion(e.target.value)} placeholder="Ingresa tu contraseña de superusuario" autoComplete="current-password" />
            </Campo>
          </div>
        </Modal>
      )}

      {waDe && (
        <Modal titulo="Mensaje de WhatsApp" subtitulo={`Pedido ${waDe.numero_pedido || '—'} · ${waDe.cliente_nombre || 'Cliente'}`} icono="whatsapp" tono="exito" onClose={() => { if (!waEnviando) setWaDe(null); }} maxW="max-w-xl"
          footer={(<>
            <Boton variante="neutral" icono="copiar" onClick={copiarMensajeWa}>Copiar mensaje</Boton>
            <Boton variante="neutral" onClick={() => setWaDe(null)} disabled={waEnviando}>Cerrar</Boton>
            <Boton variante="exito" icono="whatsapp" onClick={enviarWhatsApp} cargando={waEnviando} disabled={!puedeEnviarWa}>Enviar WS</Boton>
          </>)}>
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 p-3 text-sm">
              <div className="flex justify-between gap-3"><span className="text-slate-500">Cliente</span><span className="font-semibold text-slate-900 dark:text-white text-right">{waDe.cliente_nombre || '—'}</span></div>
              <div className="flex justify-between gap-3 mt-1"><span className="text-slate-500">Pedido</span><span className="font-semibold text-slate-900 dark:text-white">{waDe.numero_pedido || '—'}</span></div>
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
            <Campo label="Mensaje"><TextArea rows={10} value={waMensaje} onChange={(e) => setWaMensaje(e.target.value)} /></Campo>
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
