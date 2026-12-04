import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useConfirm } from '../ui/ConfirmProvider';
import { useToast } from '../ui/ToastProvider';
import Boton from '../ui/Boton';
import PageHeader from '../ui/PageHeader';
import { BarraFiltros, Buscador } from '../ui/BarraFiltros';
import { Select } from '../ui/Campo';
import { Acciones, Tabla, Td, Th } from '../ui/Tabla';
import ModalPedido from './ModalPedido';
import Modal from '../ui/Modal';
import { Campo, Input, TextArea } from '../ui/Campo';
import { exportarExcel, exportarPDF } from '../../utils/reportes';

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

export default function CrudPedidos() {
  const confirmar = useConfirm();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(false);
  const [editar, setEditar] = useState(null);
  const [modoModal, setModoModal] = useState('crear'); // crear|editar|ver
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const qDebounced = useDebounce(q);
  const [revertirDe, setRevertirDe] = useState(null);
  const [motivoReversion, setMotivoReversion] = useState('');
  const [claveReversion, setClaveReversion] = useState('');
  const [revirtiendo, setRevirtiendo] = useState(false);
  const [pagoDe, setPagoDe] = useState(null); // { pedido, deuda }
  const [guardandoPago, setGuardandoPago] = useState(false);
  const [pagoForm, setPagoForm] = useState({ estado: 'pagado', monto_pagado: '', forma_pago: 'efectivo', banco: '', cedula: '', titular: '', correo: '', referencia: '', fecha_pago: '', notas: '', tipo_persona: 'natural' });
  const [entregarDe, setEntregarDe] = useState(null);
  const [entregarTipo, setEntregarTipo] = useState('Local');
  const [guardandoEntrega, setGuardandoEntrega] = useState(false);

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

  const abrirPagoContado = async (pedido) => {
    try {
      const res = await api.get(`deudas-cobros/pedido/${pedido.id}/cuotas`);
      const raw = res?.success ? res.datos : null;
      const cuotas = Array.isArray(raw) ? raw : (Array.isArray(raw?.items) ? raw.items : []);
      const deuda = cuotas.find((x) => x.tipo_pago === 'contado') || cuotas[0] || null;
      if (!deuda) {
        toast.error('No se encontro la deuda de contado para este pedido.');
        return;
      }
      const monto = Number(deuda.monto || pedido.total || 0);
      setPagoForm({
        estado: 'pagado',
        monto_pagado: String((deuda.monto_pagado && Number(deuda.monto_pagado) > 0) ? deuda.monto_pagado : monto),
        forma_pago: deuda.forma_pago || 'efectivo',
        banco: deuda.banco || '',
        cedula: deuda.cedula || '',
        titular: deuda.titular || '',
        correo: deuda.correo || '',
        referencia: deuda.referencia || '',
        fecha_pago: (deuda.fecha_pago || '').slice(0, 10) || new Date().toISOString().slice(0, 10),
        notas: deuda.notas || '',
        tipo_persona: (deuda.cedula || '').match(/^[JGVEP]-?/i) ? 'comercio' : 'natural',
      });
      setPagoDe({ pedido, deuda, monto });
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
    const res = await api.post(`deudas-cobros/${pagoDe.deuda.id}/pago`, {
      ...pagoForm,
      monto_pagado: pagoForm.estado === 'pagado' ? (pagoDe.monto ?? pagoForm.monto_pagado) : (pagoForm.monto_pagado === '' ? 0 : Number(pagoForm.monto_pagado)),
    });
    setGuardandoPago(false);
    if (res.success) {
      toast.exito(res.datos?.mensaje || res.mensaje || 'Pago registrado');
      setPagoDe(null);
      cargar();
    } else {
      toast.error(res.error || 'No se pudo registrar el pago');
    }
  };

  const abrirEntrega = (c) => {
    setEntregarTipo(c.tipo_entrega || (Number(c.es_delivery) ? 'Delivery Pago' : 'Local'));
    setEntregarDe(c);
  };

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
    }));
    const columnas = [
      { key: 'numero_pedido', label: 'Pedido' },
      { key: 'fecha_pedido', label: 'Fecha pedido', formato: 'fecha' },
      { key: 'factura_numero', label: 'Factura' },
      { key: 'cliente_nombre', label: 'Cliente' },
      { key: 'usuario_nombre', label: 'Registrado por' },
      { key: 'pago', label: 'Tipo pago' },
      { key: 'tipo_entrega', label: 'Tipo entrega' },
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
        colSpan={9}
        textoVacio="No hay pedidos registradas"
        cabecera={<>
          <Th>Nº Orden/Pedido</Th>
          <Th>Cliente</Th>
          <Th>Factura</Th>
          <Th>Tipo pago</Th>
          <Th>Tipo entrega</Th>
          <Th align="right">Ítems</Th>
          <Th align="right">Total</Th>
          <Th>Estado</Th>
          <Th>Entregado</Th>
          <Th align="right">Acciones</Th>
        </>}
      >
        {items.map((c) => (
          <tr key={c.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
            <Td>
              <div className="font-mono text-[10px] text-sky-500">{c.numero_pedido}</div>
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

      {pagoDe && (
        <Modal
          titulo={`Registrar pago - ${pagoDe.pedido?.numero_pedido || ''}`}
          subtitulo="Pedido de contado: registra el pago ahora o dejalo pendiente. Debe estar pagado antes de entregar."
          icono="dinero"
          tono="exito"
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
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 p-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Cliente</span><span className="font-semibold text-slate-900 dark:text-white">{pagoDe.pedido?.cliente_nombre || '?'}</span></div>
              <div className="flex justify-between mt-1"><span className="text-slate-500">Total</span><span className="font-bold text-slate-900 dark:text-white">{fmtUSD(pagoDe.monto)}</span></div>
              <div className="flex justify-between mt-1"><span className="text-slate-500">Tipo</span><span className="font-semibold">Contado (cuota unica)</span></div>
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
            <Campo label="Notas">
              <TextArea value={pagoForm.notas} onChange={(e) => setPagoForm((p) => ({ ...p, notas: e.target.value }))} rows={2} placeholder="Opcional" />
            </Campo>
          </div>
        </Modal>
      )}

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

    </div>
  );
}
