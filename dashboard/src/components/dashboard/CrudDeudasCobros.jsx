import { useCallback, useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../ui/ToastProvider';
import Boton from '../ui/Boton';
import PageHeader from '../ui/PageHeader';
import { BarraFiltros, Buscador } from '../ui/BarraFiltros';
import { Campo, Input, Select, TextArea } from '../ui/Campo';
import { Acciones, Tabla, Td, Th } from '../ui/Tabla';
import Modal from '../ui/Modal';
import { exportarExcel, exportarPDF } from '../../utils/reportes';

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
  tipo_persona: 'natural',
});

export default function CrudDeudasCobros() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [resumen, setResumen] = useState({ total: 0, pendiente: 0, pagado: 0, vencido: 0 });
  const [tasasDia, setTasasDia] = useState({ USD: null, EUR: null, USDT: null });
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
  const [guardando, setGuardando] = useState(false);

  // Reprogramación de cuotas
  const [modoReprogramar, setModoReprogramar] = useState(false);
  const [cuotasEdit, setCuotasEdit] = useState([]);
  const [guardandoCuotas, setGuardandoCuotas] = useState(false);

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
    (async () => {
      const res = await api.get('tasas-cambio/resumen');
      if (res.success) {
        const list = res.datos?.monedas || res.datos?.resumen?.monedas || res.datos || [];
        const map = { USD: null, EUR: null, USDT: null };
        (Array.isArray(list) ? list : []).forEach((r) => {
          if (r && map[r.moneda] !== undefined && r.tasa != null && r.tasa !== '') map[r.moneda] = Number(r.tasa);
        });
        setTasasDia(map);
      }
    })();
  }, []);

  const abrirCuotas = async (pedido) => {
    setCargandoCuotas(true);
    setPedidoCuotas({ pedido, cuotas: [] });
    setModoReprogramar(false);
    const res = await api.get(`deudas-cobros/pedido/${pedido.pedido_id}/cuotas`);
    setCargandoCuotas(false);
    if (res.success) setPedidoCuotas({ pedido, cuotas: res.datos?.items || [] });
    else { toast.error(res.error || 'No se pudieron cargar las cuotas'); setPedidoCuotas(null); }
  };

  const actualizarCuotas = async (pedido = pedidoCuotas?.pedido) => {
    if (!pedido) return;
    const res = await api.get(`deudas-cobros/pedido/${pedido.pedido_id}/cuotas`);
    if (res.success) setPedidoCuotas({ pedido, cuotas: res.datos?.items || [] });
    else toast.error(res.error || 'No se pudieron actualizar las cuotas');
  };

  const abrirPago = (r) => {
    setPagoDe(r);
    const pagado = (Number(r.monto_pagado) || 0) + 0.001 >= (Number(r.monto) || 0.001);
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
      notas: r.notas || '',
      tipo_persona: (r.cedula || '').match(/^[JGVEP]-?/i) ? 'comercio' : 'natural',
    });
  };

  const guardarPago = async () => {
    if (!pagoDe) return;
    setGuardando(true);
    const payload = {
      ...pagoForm,
      monto_pagado: pagoForm.estado === 'parcial' ? Number(pagoForm.monto_pagado || 0) : undefined,
      fecha_pago: pagoForm.estado === 'pendiente' ? undefined : pagoForm.fecha_pago,
    };
    const res = await api.post(`deudas-cobros/${pagoDe.id}/pago`, payload);
    setGuardando(false);
    if (res.success) {
      toast.exito(res.datos?.mensaje || res.mensaje || 'Pago actualizado');
      setPagoDe(null);
      await actualizarCuotas();
      cargar();
    } else toast.error(res.error || 'No se pudo registrar el pago');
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
        {items.map((r) => {
          const totalC = Number(r.total_cuotas || 0);
          const pagadas = Number(r.cuotas_pagadas || 0);
          const pendientes = Number(r.cuotas_pendientes || 0);
          const vencidas = Number(r.cuotas_vencidas || 0);
          const pagado = pendientes === 0;
          return (
            <tr key={r.pedido_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
              <Td>
                <div className="font-mono text-[10px] text-sky-500">{r.numero_pedido}</div>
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
                  {pagado ? 'Cancelado' : vencidas > 0 ? 'Con vencidas' : 'Pendiente'}
                </span>
              </Td>
              <Td>
                <Acciones>
                  <Boton variante="exito" tamano="sm" icono="pago" onClick={() => abrirCuotas(r)} aria-label="Registrar pagos" title="Registrar pagos" />
                </Acciones>
              </Td>
            </tr>
          );
        })}
      </Tabla>

      {pedidoCuotas && (
        <Modal
          titulo="Registrar pagos"
          subtitulo={`${pedidoCuotas.pedido.numero_pedido} — ${pedidoCuotas.pedido.cliente_nombre}`}
          icono="pago"
          onClose={cerrarModal}
          maxW="max-w-4xl"
          footer={
            <>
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
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Campo label="Estado">
                      <Select value={pagoForm.estado} onChange={(e) => setPagoForm((f) => ({ ...f, estado: e.target.value }))}>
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
                        <Input type="number" step="0.01" min="0" max={Number(pagoDe.monto || 0)} value={pagoForm.monto_pagado} onChange={(e) => setPagoForm((f) => ({ ...f, monto_pagado: e.target.value }))} />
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
    </div>
  );
}
