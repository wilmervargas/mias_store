import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../ui/ToastProvider';
import Boton from '../ui/Boton';
import { BarraFiltros, Buscador } from '../ui/BarraFiltros';
import { Input, Select } from '../ui/Campo';
import { Tabla, Td, Th } from '../ui/Tabla';
import { exportarExcel, exportarPDF } from '../../utils/reportes';
import { fmtNumero } from '../../utils/formato';
import { usePaginacion } from '../../hooks/usePaginacion';
import Paginacion from '../ui/Paginacion';

const COLOR_TIPO = {
  entrada: 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400',
  salida: 'bg-rose-500/10 text-rose-500 dark:text-rose-400',
  ajuste: 'bg-amber-500/10 text-amber-500 dark:text-amber-400',
};

const COLOR_CONCEPTO = {
  compra: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
  devolucion: 'bg-sky-500/10 text-sky-600 dark:text-sky-300',
  venta: 'bg-rose-500/10 text-rose-600 dark:text-rose-300',
  transferencia: 'bg-blue-500/10 text-blue-600 dark:text-blue-300',
  migracion: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-300',
  merma: 'bg-orange-500/10 text-orange-600 dark:text-orange-300',
  danado: 'bg-red-500/10 text-red-600 dark:text-red-300',
  extravio: 'bg-red-500/10 text-red-600 dark:text-red-300',
  robo: 'bg-red-500/10 text-red-600 dark:text-red-300',
  ajuste: 'bg-amber-500/10 text-amber-600 dark:text-amber-300',
  conteo: 'bg-amber-500/10 text-amber-600 dark:text-amber-300',
  otro: 'bg-slate-500/10 text-slate-600 dark:text-slate-300',
};

const TIPOS_UI = [
  { value: 'entrada', label: 'Entrada' },
  { value: 'salida', label: 'Salida' },
  { value: 'ajuste', label: 'Ajuste' },
];

const CONCEPTOS_POR_TIPO = {
  entrada: [
    { value: 'compra', label: 'Compra' },
    { value: 'devolucion', label: 'Devolución' },
    { value: 'otro', label: 'Otro' },
  ],
  salida: [
    { value: 'venta', label: 'Venta' },
    { value: 'transferencia', label: 'Transferencia' },
    { value: 'migracion', label: 'Migración' },
    { value: 'merma', label: 'Merma' },
    { value: 'danado', label: 'Dañado' },
    { value: 'extravio', label: 'Extravío' },
    { value: 'robo', label: 'Robo' },
    { value: 'otro', label: 'Otro' },
  ],
  ajuste: [
    { value: 'ajuste', label: 'Ajuste de inventario' },
    { value: 'conteo', label: 'Conteo físico' },
  ],
};

const TODOS_CONCEPTOS = [
  { value: 'compra', label: 'Compra' },
  { value: 'devolucion', label: 'Devolución' },
  { value: 'venta', label: 'Venta' },
  { value: 'transferencia', label: 'Transferencia' },
  { value: 'migracion', label: 'Migración' },
  { value: 'merma', label: 'Merma' },
  { value: 'danado', label: 'Dañado' },
  { value: 'extravio', label: 'Extravío' },
  { value: 'robo', label: 'Robo' },
  { value: 'ajuste', label: 'Ajuste de inventario' },
  { value: 'conteo', label: 'Conteo físico' },
  { value: 'otro', label: 'Otro' },
];

function normalizarMovimiento(m) {
  const tipo = String(m?.tipo || '').toLowerCase();
  const concepto = String(m?.concepto || '').toLowerCase();

  if (tipo === 'merma') return { tipoUI: 'salida', conceptoUI: 'merma' };
  if (tipo === 'devolucion') return { tipoUI: 'entrada', conceptoUI: 'devolucion' };
  if (tipo === 'compra') return { tipoUI: 'entrada', conceptoUI: 'compra' };
  if (tipo === 'venta') return { tipoUI: 'salida', conceptoUI: 'venta' };
  if (tipo === 'transferencia') return { tipoUI: 'salida', conceptoUI: 'transferencia' };
  if (tipo === 'migracion') return { tipoUI: 'salida', conceptoUI: 'migracion' };
  if (tipo === 'ajuste') return { tipoUI: 'ajuste', conceptoUI: concepto || 'ajuste' };

  if (tipo === 'entrada') return { tipoUI: 'entrada', conceptoUI: concepto || 'otro' };
  if (tipo === 'salida') {
    if (['transferencia', 'migracion', 'merma', 'danado', 'extravio', 'robo', 'venta', 'otro'].includes(concepto)) {
      return { tipoUI: 'salida', conceptoUI: concepto };
    }
    return { tipoUI: 'salida', conceptoUI: concepto || 'otro' };
  }

  return { tipoUI: tipo || 'otro', conceptoUI: concepto || 'otro' };
}

const labelConcepto = (c) => TODOS_CONCEPTOS.find((x) => x.value === c)?.label || (c ? c.charAt(0).toUpperCase() + c.slice(1) : '—');
const labelTipo = (t) => TIPOS_UI.find((x) => x.value === t)?.label || (t ? t.charAt(0).toUpperCase() + t.slice(1) : '—');

const FILTROS_VACIOS = { q: '', producto: '', tipo: '', concepto: '', almacen: '', desde: '', hasta: '' };

const CrudMovimientos = () => {
  const toast = useToast();
  const [movimientos, setMovimientos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [almacenes, setAlmacenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtros, setFiltros] = useState(FILTROS_VACIOS);

  const qDebounced = useDebounce(filtros.q);

  useEffect(() => {
    api.get('productos', 'todos=1').then((r) => setProductos(r.datos || []));
    api.get('almacenes').then((r) => setAlmacenes(r.datos || []));
  }, []);

  const cargar = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams({ limite: '1000' });
    if (qDebounced) params.append('q', qDebounced);
    if (filtros.producto) params.append('producto', filtros.producto);
    if (filtros.tipo) params.append('tipo', filtros.tipo);
    if (filtros.concepto) params.append('concepto', filtros.concepto);
    if (filtros.almacen) params.append('almacen', filtros.almacen);
    if (filtros.desde) params.append('desde', filtros.desde);
    if (filtros.hasta) params.append('hasta', filtros.hasta);

    const res = await api.get('inventario/movimientos', params.toString());
    if (res.success) setMovimientos(res.datos || []);
    else toast.error(res.error || 'No se pudieron cargar los movimientos');
    setCargando(false);
  }, [qDebounced, filtros.producto, filtros.tipo, filtros.concepto, filtros.almacen, filtros.desde, filtros.hasta, toast]);

  useEffect(() => { cargar(); }, [cargar]);

  const limpiar = () => setFiltros(FILTROS_VACIOS);
  const hayFiltros = Object.values(filtros).some((v) => v !== '');

  const conceptosFiltro = useMemo(() => {
    if (filtros.tipo && CONCEPTOS_POR_TIPO[filtros.tipo]) return CONCEPTOS_POR_TIPO[filtros.tipo];
    return TODOS_CONCEPTOS;
  }, [filtros.tipo]);

  const exportar = (tipo) => {
    const cols = [
      { header: 'ID', valor: (r) => r.id },
      { header: 'Fecha', valor: (r) => r.created_at || '' },
      { header: 'Tipo', valor: (r) => labelTipo(normalizarMovimiento(r).tipoUI) },
      { header: 'Concepto', valor: (r) => labelConcepto(normalizarMovimiento(r).conceptoUI) },
      { header: 'Código', valor: (r) => r.codigo_producto || r.sku_base || '' },
      { header: 'SKU', valor: (r) => r.sku_base || r.detalle_sku || '' },
      { header: 'Producto', valor: (r) => r.producto || '' },
      { header: 'Descripción', valor: (r) => r.descripcion || '' },
      { header: 'Color', valor: (r) => r.color_nombre || '' },
      { header: 'Talla', valor: (r) => r.talla_nombre || '' },
      { header: 'Origen', valor: (r) => r.almacen_origen ? `${r.almacen_origen}${(r.ubicacion_origen_nombre || r.ubicacion_origen) ? ' / ' + (r.ubicacion_origen_nombre || r.ubicacion_origen) : ''}` : '' },
      { header: 'Destino', valor: (r) => r.almacen_destino ? `${r.almacen_destino}${(r.ubicacion_destino_nombre || r.ubicacion_destino) ? ' / ' + (r.ubicacion_destino_nombre || r.ubicacion_destino) : ''}` : '' },
      { header: 'Cantidad', valor: (r) => r.cantidad },
      { header: 'Costo unit.', valor: (r) => r.costo_unitario ?? '' },
      { header: 'Precio', valor: (r) => r.precio ?? '' },
      { header: 'Referencia', valor: (r) => r.referencia || '' },
      { header: 'Motivo', valor: (r) => r.motivo || '' },
    ];
    const filtrosRep = [];
    if (filtros.q) filtrosRep.push({ label: 'Búsqueda', value: filtros.q });
    if (filtros.producto) filtrosRep.push({ label: 'Producto', value: productos.find((p) => String(p.id) === String(filtros.producto))?.nombre || filtros.producto });
    if (filtros.tipo) filtrosRep.push({ label: 'Tipo', value: labelTipo(filtros.tipo) });
    if (filtros.concepto) filtrosRep.push({ label: 'Concepto', value: labelConcepto(filtros.concepto) });
    if (filtros.almacen) filtrosRep.push({ label: 'Almacén', value: almacenes.find((a) => String(a.id) === String(filtros.almacen))?.codigo || filtros.almacen });
    if (filtros.desde) filtrosRep.push({ label: 'Desde', value: filtros.desde });
    if (filtros.hasta) filtrosRep.push({ label: 'Hasta', value: filtros.hasta });
    if (tipo === 'excel') exportarExcel({ nombre: 'reporte_movimientos', hoja: 'Movimientos', columnas: cols, filas: movimientos });
    else exportarPDF({ nombre: 'reporte_movimientos', titulo: 'Reporte de Movimientos / Kardex', filtros: filtrosRep, columnas: cols, filas: movimientos, orientacion: 'landscape' });
  };

  const resetKeyPaginacion = JSON.stringify({ qDebounced, producto: filtros.producto, tipo: filtros.tipo, concepto: filtros.concepto, almacen: filtros.almacen, desde: filtros.desde, hasta: filtros.hasta });
  const { pagina, setPagina, totalPaginas, itemsPagina, total, desde, hasta, porPagina } = usePaginacion(movimientos, 50, resetKeyPaginacion);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Movimientos / Kardex</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Auditoría completa distribuida por tipo y concepto</p>
        </div>
        <div className="flex items-center gap-2">
          <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
          <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
        </div>
      </div>

      <BarraFiltros total={movimientos.length} etiqueta="movimientos" onLimpiar={limpiar} puedeLimpiar={hayFiltros}>
        <Buscador valor={filtros.q} onChange={(q) => setFiltros({ ...filtros, q })} placeholder="Buscar producto, SKU, referencia o motivo..." className="col-span-2 md:w-64" />
        <Select value={filtros.producto} onChange={(e) => setFiltros({ ...filtros, producto: e.target.value })} className="md:w-56">
          <option value="">Todos los productos</option>
          {productos.map((p) => <option key={p.id} value={p.id}>#{p.id} · {p.sku_base} · {p.nombre}</option>)}
        </Select>
        <Select
          value={filtros.tipo}
          onChange={(e) => {
            const tipo = e.target.value;
            setFiltros((p) => ({
              ...p,
              tipo,
              concepto: (tipo && p.concepto && !(CONCEPTOS_POR_TIPO[tipo] || []).some((c) => c.value === p.concepto)) ? '' : p.concepto,
            }));
          }}
          className="md:w-40"
        >
          <option value="">Todos los tipos</option>
          {TIPOS_UI.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </Select>
        <Select value={filtros.concepto} onChange={(e) => setFiltros({ ...filtros, concepto: e.target.value })} className="md:w-44">
          <option value="">Todos los conceptos</option>
          {conceptosFiltro.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </Select>
        <Select value={filtros.almacen} onChange={(e) => setFiltros({ ...filtros, almacen: e.target.value })} className="md:w-44">
          <option value="">Todos los almacenes</option>
          {almacenes.map((a) => <option key={a.id} value={a.id}>{a.codigo} · {a.nombre}</option>)}
        </Select>
        <Input type="date" value={filtros.desde} onChange={(e) => setFiltros({ ...filtros, desde: e.target.value })} aria-label="Desde" className="md:w-40" />
        <Input type="date" value={filtros.hasta} onChange={(e) => setFiltros({ ...filtros, hasta: e.target.value })} aria-label="Hasta" className="md:w-40" />
      </BarraFiltros>

      <Tabla
        colSpan={11}
        cargando={cargando}
        vacio={movimientos.length === 0}
        textoVacio="Sin movimientos para los filtros seleccionados."
        cabecera={
          <>
            <Th>ID</Th>
            <Th>Fecha</Th>
            <Th>Tipo</Th>
            <Th>Concepto</Th>
            <Th>Producto</Th>
            <Th>Origen</Th>
            <Th>Destino</Th>
            <Th align="right">Cantidad</Th>
            <Th align="right">Costo u.</Th>
            <Th align="right">Precio</Th>
            <Th>Referencia / Motivo</Th>
          </>
        }
      >
        {itemsPagina.map((m) => {
          const n = normalizarMovimiento(m);
          return (
            <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
              <Td className="font-mono text-slate-500">#{m.id}</Td>
              <Td className="text-slate-400 text-[10px] whitespace-nowrap">{m.created_at}</Td>
              <Td>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${COLOR_TIPO[n.tipoUI] || 'bg-slate-500/10 text-slate-400'}`}>
                  {labelTipo(n.tipoUI)}
                </span>
              </Td>
              <Td>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${COLOR_CONCEPTO[n.conceptoUI] || 'bg-slate-500/10 text-slate-400'}`}>
                  {labelConcepto(n.conceptoUI)}
                </span>
              </Td>
              <Td className="max-w-xs">
                <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold">{m.codigo_producto || m.sku_base || '—'}</span>
                  <span className="font-bold text-slate-900 dark:text-white truncate">{m.producto || 'Producto no encontrado'}</span>
                  {m.descripcion ? <span className="text-[10px] text-slate-500 truncate">— {m.descripcion}</span> : null}
                </div>
                <span className="block font-mono text-[10px] text-slate-500">SKU: {m.sku_base || m.detalle_sku || '—'}</span>
                {(m.color_nombre || m.talla_nombre) ? (
                  <span className="flex items-center gap-1 flex-wrap text-[10px] text-slate-500">
                    {m.color_nombre ? <span className="inline-flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-full border border-slate-300 dark:border-slate-600" style={{ background: m.color_hex || '#d1d5db' }} />{m.color_nombre}</span> : null}
                    {m.color_nombre && m.talla_nombre ? <span>·</span> : null}
                    {m.talla_nombre ? <span>{m.talla_nombre}</span> : null}
                  </span>
                ) : null}
              </Td>
              <Td className="text-[10px] text-slate-400">
                {m.almacen_origen ? `${m.almacen_origen}${(m.ubicacion_origen_nombre || m.ubicacion_origen) ? ' / ' + (m.ubicacion_origen_nombre || m.ubicacion_origen) : ''}` : '—'}
              </Td>
              <Td className="text-[10px] text-slate-400">
                {m.almacen_destino ? `${m.almacen_destino}${(m.ubicacion_destino_nombre || m.ubicacion_destino) ? ' / ' + (m.ubicacion_destino_nombre || m.ubicacion_destino) : ''}` : '—'}
              </Td>
              <Td align="right" className="font-bold text-slate-900 dark:text-white">{fmtNumero(m.cantidad)}</Td>
              <Td align="right" className="text-amber-400 font-mono">
                {m.costo_unitario !== null && m.costo_unitario !== undefined ? '$ ' + Number(m.costo_unitario).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'}
              </Td>
              <Td align="right" className="text-emerald-500 font-mono">
                {m.precio !== null && m.precio !== undefined ? '$ ' + Number(m.precio).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'}
              </Td>
              <Td className="text-slate-400 text-[10px]">
                {m.referencia || '—'}
                {m.motivo && <span className="block text-slate-600">{m.motivo}</span>}
              </Td>
            </tr>
          );
        })}
      </Tabla>
      <Paginacion pagina={pagina} totalPaginas={totalPaginas} total={total} desde={desde} hasta={hasta} porPagina={porPagina} onChange={setPagina} />
    </div>
  );
};

export default CrudMovimientos;