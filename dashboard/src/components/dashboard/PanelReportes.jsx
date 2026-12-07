import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import Boton from '../ui/Boton';
import { Card, CardBody, CardHeader } from '../ui/Card';
import PageHeader from '../ui/PageHeader';
import { Campo, Input, Select } from '../ui/Campo';
import { Tabla, Td, Th } from '../ui/Tabla';
import Icono from '../ui/Icono';
import { fmtNumero } from '../../utils/formato';
import { exportarExcel, exportarPDF } from '../../utils/reportes';
import ReporteCompras from './ReporteCompras';

const fmtUSD = (v) => {
  const n = Number(v || 0);
  return `$ ${n.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
const fmt = (n) => Number(n || 0).toLocaleString('es-VE', { maximumFractionDigits: 2 });
const hoyISO = () => new Date().toISOString().slice(0, 10);

const estadoPedidoLabel = (e) => ({ borrador: 'Borrador', procesado: 'Procesado', anulado: 'Anulado' }[e] || e || '—');
const estadoPedidoBadge = (e) => {
  if (e === 'procesado') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300';
  if (e === 'anulado') return 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300';
  return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
};
const estadoPagoLabel = (e) => ({ pagado: 'Pagado', parcial: 'Parcial', pendiente: 'Pendiente' }[e] || e || '—');
const estadoPagoBadge = (e) => {
  if (e === 'pagado') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300';
  if (e === 'parcial') return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
  return 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300';
};

function KpiCard({ label, valor, color = 'text-slate-900 dark:text-white', sub }) {
  return (
    <Card className="p-4">
      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block mb-1">{label}</span>
      <span className={`text-2xl font-black ${color}`}>{valor}</span>
      {sub ? <span className="block mt-1 text-[10px] text-slate-400 dark:text-slate-500">{sub}</span> : null}
    </Card>
  );
}

function ReportCard({ icono, titulo, descripcion, onClick, badge, color = 'indigo' }) {
  const colores = {
    indigo: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300',
    emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
    amber: 'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
    rose: 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
    sky: 'bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
    violet: 'bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
    slate: 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300',
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className="group text-left rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40"
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${colores[color] || colores.indigo}`}>
          <Icono nombre={icono} className="h-5 w-5" />
        </span>
        {badge ? <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{badge}</span> : null}
      </div>
      <h3 className="mt-4 text-sm font-black text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300">{titulo}</h3>
      <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">{descripcion}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
        Ver reporte <Icono nombre="chevron" className="h-3.5 w-3.5" />
      </span>
    </button>
  );
}

function EncabezadoReporte({ titulo, descripcion, onVolver, actions }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-3">
        <button type="button" onClick={onVolver} className="mt-0.5 grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800" aria-label="Volver">
          <Icono nombre="chevron" className="h-4 w-4 rotate-180" />
        </button>
        <div>
          <h2 className="text-base font-black text-slate-900 dark:text-white">{titulo}</h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{descripcion}</p>
        </div>
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

/* ---------- Reporte: Inventario general ---------- */
function ReporteInventario() {
  const [resumen, setResumen] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [almacenes, setAlmacenes] = useState([]);
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    setCargando(true);
    const r = await api.get('reportes/resumen');
    if (r.success) {
      setResumen(r.datos?.resumen || null);
      setCategorias(r.datos?.categorias || []);
      setAlmacenes(r.datos?.almacenes || []);
    }
    setCargando(false);
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const exportarCategorias = (tipo) => {
    const cols = [
      { header: 'Categoría', valor: (r) => r.categoria || '' },
      { header: 'Productos', valor: (r) => Number(r.productos || 0) },
      { header: 'Valor costo', valor: (r) => Number(r.valor_costo || 0) },
      { header: 'Valor venta', valor: (r) => Number(r.valor || 0) },
    ];
    const payload = { nombre: 'reporte_inventario_categorias', titulo: 'Inventario por categoría', columnas: cols, filas: categorias };
    tipo === 'excel' ? exportarExcel({ ...payload, hoja: 'Categorías' }) : exportarPDF(payload);
  };

  const th = 'p-3 text-left whitespace-nowrap';
  const thR = 'p-3 text-right whitespace-nowrap';

  if (cargando && !resumen) return <p className="text-sm text-slate-500">Cargando reporte...</p>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Productos activos" valor={fmt(resumen?.total_productos)} color="text-sky-600 dark:text-sky-400" />
        <KpiCard label="Unidades en stock" valor={fmt(resumen?.total_unidades)} />
        <KpiCard label="Valor a costo" valor={fmtUSD(resumen?.valor_costo)} color="text-amber-600 dark:text-amber-400" />
        <KpiCard label="Valor a venta" valor={fmtUSD(resumen?.valor_venta)} color="text-emerald-600 dark:text-emerald-400" />
      </div>

      <Card className="overflow-hidden">
        <CardHeader title="Stock y valor por almacén" description="Distribución de unidades y valorización por centro de almacenamiento." action={<Boton variante="info" tamano="sm" icono="refrescar" onClick={cargar} cargando={cargando}>Actualizar</Boton>} />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
              <tr><th className={th}>Almacén</th><th className={th}>Código</th><th className={thR}>Productos</th><th className={thR}>Unidades</th><th className={thR}>Valor costo</th><th className={thR}>Valor venta</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {almacenes.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3 font-bold text-slate-900 dark:text-white">{a.nombre}</td>
                  <td className="p-3 font-mono text-sky-600 dark:text-sky-400">{a.codigo}</td>
                  <td className="p-3 text-right">{a.productos}</td>
                  <td className="p-3 text-right font-bold text-slate-900 dark:text-white">{fmt(a.unidades)}</td>
                  <td className="p-3 text-right text-amber-600 dark:text-amber-400">{fmtUSD(a.valor_costo)}</td>
                  <td className="p-3 text-right text-emerald-600 dark:text-emerald-400">{fmtUSD(a.valor_venta)}</td>
                </tr>
              ))}
              {almacenes.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-slate-500">Sin almacenes activos.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title="Valor del inventario por categoría" description="Valorización acumulada por familia de productos." action={<div className="flex gap-2"><Boton variante="exito" tamano="sm" icono="excel" onClick={() => exportarCategorias('excel')}>Excel</Boton><Boton variante="peligro" tamano="sm" icono="pdf" onClick={() => exportarCategorias('pdf')}>PDF</Boton></div>} />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
              <tr><th className={th}>Categoría</th><th className={thR}>Productos</th><th className={thR}>Valor costo</th><th className={thR}>Valor venta</th><th className={thR}>Margen estimado</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {categorias.map((c) => {
                const margen = Number(c.valor || 0) - Number(c.valor_costo || 0);
                return (
                  <tr key={c.categoria} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-bold text-slate-900 dark:text-white">{c.categoria}</td>
                    <td className="p-3 text-right text-slate-600 dark:text-slate-400">{c.productos}</td>
                    <td className="p-3 text-right text-amber-600 dark:text-amber-400">{fmtUSD(c.valor_costo)}</td>
                    <td className="p-3 text-right text-emerald-600 dark:text-emerald-400">{fmtUSD(c.valor)}</td>
                    <td className={`p-3 text-right font-semibold ${margen >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>{fmtUSD(margen)}</td>
                  </tr>
                );
              })}
              {categorias.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-slate-500">Sin datos de categorías.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ---------- Reporte: Stock crítico ---------- */
function ReporteStockCritico() {
  const [umbral, setUmbral] = useState(10);
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async (u = umbral) => {
    setCargando(true);
    const r = await api.get('reportes/stock-critico', `umbral=${u}`);
    if (r.success) setItems(r.datos || []);
    setCargando(false);
  }, [umbral]);

  useEffect(() => { cargar(umbral); }, []); // eslint-disable-line

  const agotados = items.filter((p) => Number(p.stock || 0) <= 0).length;
  const criticos = items.length - agotados;

  const exportar = (tipo) => {
    const cols = [
      { header: 'SKU', valor: (r) => r.sku_base || '' },
      { header: 'Producto', valor: (r) => r.nombre || '' },
      { header: 'Color', valor: (r) => r.color || '' },
      { header: 'Talla/Medida', valor: (r) => r.talla || '' },
      { header: 'Categoría', valor: (r) => r.categoria || '' },
      { header: 'Marca', valor: (r) => r.marca || '' },
      { header: 'Stock', valor: (r) => Number(r.stock || 0) },
    ];
    const payload = { nombre: 'reporte_stock_critico', titulo: `Reposición urgente (stock < ${umbral})`, filtros: [{ label: 'Umbral', value: `< ${umbral}` }], columnas: cols, filas: items };
    tipo === 'excel' ? exportarExcel({ ...payload, hoja: 'Stock crítico' }) : exportarPDF(payload);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <KpiCard label="Productos en alerta" valor={fmt(items.length)} color="text-rose-600 dark:text-rose-400" sub={`Umbral actual: < ${umbral}`} />
        <KpiCard label="Agotados" valor={fmt(agotados)} color="text-red-600 dark:text-red-400" />
        <KpiCard label="Con stock bajo" valor={fmt(criticos)} color="text-amber-600 dark:text-amber-400" />
      </div>
      <Card>
        <CardBody className="flex flex-wrap items-end gap-3">
          <Campo label="Umbral de stock crítico" className="w-44">
            <Input type="number" min="0" value={umbral} onChange={(e) => setUmbral(Number(e.target.value))} />
          </Campo>
          <Boton variante="primario" icono="reporte" onClick={() => cargar(umbral)} cargando={cargando}>Generar</Boton>
          <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
          <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
        </CardBody>
      </Card>
      <Card className="overflow-hidden">
        <CardHeader title={`Productos con stock < ${umbral}`} description="Productos que requieren reposición urgente." />
        <Tabla cargando={cargando} vacio={items.length === 0} colSpan={6} textoVacio="No hay productos críticos con este umbral." cabecera={<><Th>SKU</Th><Th>Producto</Th><Th>Color / Talla-Medida</Th><Th>Categoría</Th><Th>Marca</Th><Th align="right">Stock</Th></>}>
          {items.map((p) => (
            <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <Td><span className="font-mono text-[10px] text-sky-600 dark:text-sky-400">{p.sku_base}</span></Td>
              <Td><span className="font-bold text-slate-900 dark:text-white">{p.nombre}</span></Td>
              <Td>{p.color} / {p.talla}</Td>
              <Td>{p.categoria}</Td>
              <Td>{p.marca}</Td>
              <Td className="text-right"><span className={`font-bold ${Number(p.stock) <= 0 ? 'text-red-600' : 'text-rose-600 dark:text-rose-400'}`}>{fmtNumero(p.stock)} u.</span></Td>
            </tr>
          ))}
        </Tabla>
      </Card>
    </div>
  );
}

/* ---------- Reporte: Valor de inventario ---------- */
function ReporteValorInventario() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [q, setQ] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    const r = await api.get('reportes/valor-inventario');
    if (r.success) setItems(r.datos || []);
    setCargando(false);
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const filtrados = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return items;
    return items.filter((p) => [p.nombre, p.sku_base, p.categoria, p.marca, p.color, p.talla].some((v) => String(v || '').toLowerCase().includes(t)));
  }, [items, q]);

  const totales = useMemo(() => filtrados.reduce((acc, p) => {
    acc.costo += Number(p.valor_costo || 0);
    acc.venta += Number(p.valor_venta || 0);
    acc.stock += Number(p.stock || 0);
    return acc;
  }, { costo: 0, venta: 0, stock: 0 }), [filtrados]);

  const exportar = (tipo) => {
    const cols = [
      { header: 'SKU', valor: (r) => r.sku_base || '' },
      { header: 'Producto', valor: (r) => r.nombre || '' },
      { header: 'Categoría', valor: (r) => r.categoria || '' },
      { header: 'Marca', valor: (r) => r.marca || '' },
      { header: 'Color', valor: (r) => r.color || '' },
      { header: 'Talla/Medida', valor: (r) => r.talla || '' },
      { header: 'Stock', valor: (r) => Number(r.stock || 0) },
      { header: 'Costo unit.', valor: (r) => Number(r.costo || 0) },
      { header: 'Precio unit.', valor: (r) => Number(r.precio || 0) },
      { header: 'Valor costo', valor: (r) => Number(r.valor_costo || 0) },
      { header: 'Valor venta', valor: (r) => Number(r.valor_venta || 0) },
    ];
    const payload = { nombre: 'reporte_valor_inventario', titulo: 'Valor de inventario', columnas: cols, filas: filtrados, orientacion: 'landscape' };
    tipo === 'excel' ? exportarExcel({ ...payload, hoja: 'Valor inventario' }) : exportarPDF(payload);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Presentaciones" valor={fmt(filtrados.length)} color="text-sky-600 dark:text-sky-400" />
        <KpiCard label="Unidades" valor={fmt(totales.stock)} />
        <KpiCard label="Valor a costo" valor={fmtUSD(totales.costo)} color="text-amber-600 dark:text-amber-400" />
        <KpiCard label="Valor a venta" valor={fmtUSD(totales.venta)} color="text-emerald-600 dark:text-emerald-400" />
      </div>
      <Card>
        <CardBody className="flex flex-wrap items-end gap-3">
          <Campo label="Buscar" className="w-72">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Producto, SKU, categoría, marca..." />
          </Campo>
          <Boton variante="info" icono="refrescar" onClick={cargar} cargando={cargando}>Actualizar</Boton>
          <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
          <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
        </CardBody>
      </Card>
      <Card className="overflow-hidden">
        <CardHeader title="Detalle de valorización" description="Valor de costo y venta por cada presentación en stock." />
        <Tabla cargando={cargando} vacio={filtrados.length === 0} colSpan={8} textoVacio="No hay datos de inventario." cabecera={<><Th>SKU</Th><Th>Producto</Th><Th>Categoría / Marca</Th><Th>Color / Talla-Medida</Th><Th align="right">Stock</Th><Th align="right">Costo</Th><Th align="right">Valor costo</Th><Th align="right">Valor venta</Th></>}>
          {filtrados.slice(0, 500).map((p) => (
            <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <Td><span className="font-mono text-[10px] text-sky-600 dark:text-sky-400">{p.sku_base}</span></Td>
              <Td><span className="font-semibold text-slate-900 dark:text-white">{p.nombre}</span></Td>
              <Td><span className="text-slate-600 dark:text-slate-400">{p.categoria} / {p.marca}</span></Td>
              <Td>{p.color} / {p.talla}</Td>
              <Td className="text-right font-bold">{fmt(p.stock)}</Td>
              <Td className="text-right">{fmtUSD(p.costo)}</Td>
              <Td className="text-right text-amber-600 dark:text-amber-400">{fmtUSD(p.valor_costo)}</Td>
              <Td className="text-right text-emerald-600 dark:text-emerald-400">{fmtUSD(p.valor_venta)}</Td>
            </tr>
          ))}
        </Tabla>
        {filtrados.length > 500 && <p className="px-4 py-2 text-[11px] text-slate-500">Mostrando 500 de {filtrados.length} registros. Exporta a Excel/PDF para ver el total.</p>}
      </Card>
    </div>
  );
}

/* ---------- Reporte: Stock por ubicación ---------- */
function ReporteStockUbicacion() {
  const [almacenes, setAlmacenes] = useState([]);
  const [almacen, setAlmacen] = useState('');
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => { api.get('reportes/stock-por-almacen').then((r) => { if (r.success) setAlmacenes(r.datos || []); }); }, []);

  const cargar = useCallback(async (alm = almacen) => {
    setCargando(true);
    const r = await api.get('reportes/stock-por-ubicacion', alm ? `almacen=${alm}` : '');
    if (r.success) setItems(r.datos || []);
    setCargando(false);
  }, [almacen]);

  useEffect(() => { cargar(almacen); }, [almacen]); // eslint-disable-line

  const totales = useMemo(() => items.reduce((acc, u) => { acc.productos += Number(u.productos || 0); acc.unidades += Number(u.unidades || 0); return acc; }, { productos: 0, unidades: 0 }), [items]);

  const exportar = (tipo) => {
    const cols = [
      { header: 'Almacén', valor: (r) => r.almacen || r.almacen_codigo || '' },
      { header: 'Ubicación', valor: (r) => r.ruta_nombre || r.ruta || r.codigo || '' },
      { header: 'Ruta', valor: (r) => r.ruta || r.codigo || '' },
      { header: 'Tipo', valor: (r) => r.tipo_ubicacion || '' },
      { header: 'Productos', valor: (r) => Number(r.productos || 0) },
      { header: 'Unidades', valor: (r) => Number(r.unidades || 0) },
    ];
    const filtros = almacen ? [{ label: 'Almacén', value: almacenes.find((a) => String(a.id) === String(almacen))?.codigo || almacen }] : [];
    const payload = { nombre: 'reporte_stock_ubicacion', titulo: 'Stock por ubicación', filtros, columnas: cols, filas: items, orientacion: 'landscape' };
    tipo === 'excel' ? exportarExcel({ ...payload, hoja: 'Ubicaciones' }) : exportarPDF(payload);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <KpiCard label="Ubicaciones" valor={fmt(items.length)} color="text-sky-600 dark:text-sky-400" />
        <KpiCard label="Productos (suma)" valor={fmt(totales.productos)} />
        <KpiCard label="Unidades totales" valor={fmt(totales.unidades)} color="text-emerald-600 dark:text-emerald-400" />
      </div>
      <Card>
        <CardBody className="flex flex-wrap items-end gap-3">
          <Campo label="Almacén" className="w-56">
            <Select value={almacen} onChange={(e) => setAlmacen(e.target.value)}>
              <option value="">Todos los almacenes</option>
              {almacenes.map((a) => <option key={a.id} value={a.id}>{a.codigo} — {a.nombre}</option>)}
            </Select>
          </Campo>
          <Boton variante="info" icono="refrescar" onClick={() => cargar(almacen)} cargando={cargando}>Actualizar</Boton>
          <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
          <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
        </CardBody>
      </Card>
      <Card className="overflow-hidden">
        <CardHeader title="Detalle por ubicación" description="Unidades y productos distribuidos en cada nivel físico del almacén." />
        <Tabla cargando={cargando} vacio={items.length === 0} colSpan={5} textoVacio="Sin ubicaciones para el filtro seleccionado." cabecera={<><Th>Almacén</Th><Th>Ubicación</Th><Th>Tipo</Th><Th align="right">Productos</Th><Th align="right">Unidades</Th></>}>
          {items.map((u) => (
            <tr key={u.ubicacion_id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <Td>{u.almacen_codigo} <span className="text-[10px] text-slate-500">{u.almacen}</span></Td>
              <Td>
                <div className="font-semibold text-slate-900 dark:text-white">{u.ruta_nombre || u.ruta || u.codigo}</div>
                <div className="font-mono text-[9px] text-slate-500">{u.ruta || u.codigo}</div>
              </Td>
              <Td>{u.tipo_ubicacion}</Td>
              <Td className="text-right">{fmt(u.productos)}</Td>
              <Td className="text-right font-bold text-slate-900 dark:text-white">{fmt(u.unidades)}</Td>
            </tr>
          ))}
        </Tabla>
      </Card>
    </div>
  );
}

/* ---------- Reporte: Kardex por producto ---------- */
function ReporteKardex() {
  const [productos, setProductos] = useState([]);
  const [productoId, setProductoId] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [movs, setMovs] = useState([]);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    api.get('productos', 'todos=1&agrupado=1').then((r) => { if (r.success) setProductos(r.datos || []); });
  }, []);

  const productosFiltrados = useMemo(() => {
    const t = busqueda.trim().toLowerCase();
    if (!t) return productos.slice(0, 100);
    return productos.filter((p) => [p.nombre, p.sku_base, p.codigo].some((v) => String(v || '').toLowerCase().includes(t))).slice(0, 100);
  }, [productos, busqueda]);

  const cargar = useCallback(async () => {
    if (!productoId) { setMovs([]); return; }
    setCargando(true);
    const r = await api.get('reportes/kardex', `producto=${productoId}`);
    if (r.success) setMovs(r.datos || []);
    else setMovs([]);
    setCargando(false);
  }, [productoId]);

  useEffect(() => { if (productoId) cargar(); }, [productoId, cargar]);

  const productoSel = productos.find((p) => String(p.id) === String(productoId));
  const resumenMov = useMemo(() => movs.reduce((acc, m) => {
    const c = Number(m.cantidad || 0);
    if (c >= 0) acc.entradas += c; else acc.salidas += Math.abs(c);
    return acc;
  }, { entradas: 0, salidas: 0 }), [movs]);

  const exportar = (tipo) => {
    const cols = [
      { header: 'Fecha', valor: (r) => r.fecha || r.creado_en || '' },
      { header: 'Tipo', valor: (r) => r.tipo || r.tipo_movimiento || '' },
      { header: 'Motivo', valor: (r) => r.motivo || r.descripcion || '' },
      { header: 'Almacén', valor: (r) => r.almacen_nombre || r.almacen || '' },
      { header: 'Ubicación', valor: (r) => r.ubicacion_nombre || r.ubicacion || '' },
      { header: 'Cantidad', valor: (r) => Number(r.cantidad || 0) },
      { header: 'Saldo', valor: (r) => r.saldo ?? '' },
      { header: 'Usuario', valor: (r) => r.usuario_nombre || r.usuario || '' },
    ];
    const payload = { nombre: 'reporte_kardex', titulo: `Kardex - ${productoSel?.nombre || 'Producto'}`, filtros: productoSel ? [{ label: 'Producto', value: `${productoSel.sku_base || ''} ${productoSel.nombre || ''}`.trim() }] : [], columnas: cols, filas: movs, orientacion: 'landscape' };
    tipo === 'excel' ? exportarExcel({ ...payload, hoja: 'Kardex' }) : exportarPDF(payload);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardBody className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <Campo label="Buscar producto">
            <Input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Nombre o SKU..." />
          </Campo>
          <Campo label="Producto">
            <Select value={productoId} onChange={(e) => setProductoId(e.target.value)}>
              <option value="">Selecciona un producto</option>
              {productosFiltrados.map((p) => <option key={p.id} value={p.id}>{(p.sku_base ? `${p.sku_base} — ` : '') + (p.nombre || `#${p.id}`)}</option>)}
            </Select>
          </Campo>
          <div className="flex gap-2">
            <Boton variante="info" icono="refrescar" onClick={cargar} cargando={cargando} disabled={!productoId}>Consultar</Boton>
            <Boton variante="exito" icono="excel" onClick={() => exportar('excel')} disabled={!movs.length}>Excel</Boton>
            <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')} disabled={!movs.length}>PDF</Boton>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <KpiCard label="Movimientos" valor={fmt(movs.length)} color="text-sky-600 dark:text-sky-400" />
        <KpiCard label="Entradas (unidades)" valor={fmt(resumenMov.entradas)} color="text-emerald-600 dark:text-emerald-400" />
        <KpiCard label="Salidas (unidades)" valor={fmt(resumenMov.salidas)} color="text-rose-600 dark:text-rose-400" />
      </div>

      <Card className="overflow-hidden">
        <CardHeader title="Kardex del producto" description={productoSel ? `${productoSel.sku_base || ''} ${productoSel.nombre || ''}` : 'Selecciona un producto para ver su historial de movimientos.'} />
        <Tabla cargando={cargando} vacio={movs.length === 0} colSpan={7} textoVacio={productoId ? 'Este producto no tiene movimientos.' : 'Selecciona un producto para consultar su kardex.'} cabecera={<><Th>Fecha</Th><Th>Tipo</Th><Th>Motivo</Th><Th>Almacén / Ubicación</Th><Th align="right">Cantidad</Th><Th align="right">Saldo</Th><Th>Usuario</Th></>}>
          {movs.map((m, i) => {
            const cant = Number(m.cantidad || 0);
            return (
              <tr key={m.id || i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <Td><span className="text-[11px]">{m.fecha || m.creado_en || '—'}</span></Td>
                <Td><span className="font-semibold text-slate-800 dark:text-slate-200">{m.tipo || m.tipo_movimiento || '—'}</span></Td>
                <Td>{m.motivo || m.descripcion || '—'}</Td>
                <Td>{m.almacen_nombre || m.almacen || '—'}{(m.ubicacion_nombre || m.ubicacion) ? <span className="text-slate-400"> / {m.ubicacion_nombre || m.ubicacion}</span> : null}</Td>
                <Td className={`text-right font-bold ${cant >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{cant >= 0 ? '+' : ''}{fmt(cant)}</Td>
                <Td className="text-right font-semibold">{m.saldo ?? '—'}</Td>
                <Td>{m.usuario_nombre || m.usuario || '—'}</Td>
              </tr>
            );
          })}
        </Tabla>
      </Card>
    </div>
  );
}

/* ---------- Reporte: Ventas / Pedidos ---------- */
function ReporteVentas() {
  const [items, setItems] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtros, setFiltros] = useState({ desde: '', hasta: '', estado: '', estado_pago: '', cliente_id: '' });
  const setFiltro = (k, v) => setFiltros((f) => ({ ...f, [k]: v }));

  const cargar = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams();
    if (filtros.desde) params.append('desde', filtros.desde);
    if (filtros.hasta) params.append('hasta', filtros.hasta);
    if (filtros.estado) params.append('estado', filtros.estado);
    if (filtros.estado_pago) params.append('estado_pago', filtros.estado_pago);
    if (filtros.cliente_id) params.append('cliente_id', filtros.cliente_id);
    const [rPed, rCli] = await Promise.all([api.get('pedidos', params.toString()), api.get('clientes', 'idestatus=1')]);
    if (rPed.success) setItems(rPed.datos || []);
    if (rCli.success) setClientes(rCli.datos || []);
    setCargando(false);
  }, [filtros]);
  useEffect(() => { cargar(); }, [cargar]);

  const resumen = useMemo(() => {
    const total = items.reduce((a, p) => a + Number(p.total || 0), 0);
    const pagado = items.reduce((a, p) => a + Number(p.monto_pagado || 0), 0);
    const saldo = items.reduce((a, p) => a + Number(p.saldo_pendiente || 0), 0);
    const procesados = items.filter((p) => p.estado === 'procesado').length;
    return { cantidad: items.length, total, pagado, saldo, procesados };
  }, [items]);

  const exportar = (tipo) => {
    const cols = [
      { header: 'N° Pedido', valor: (r) => r.numero_pedido || '' },
      { header: 'Fecha', valor: (r) => r.fecha_pedido || '' },
      { header: 'Cliente', valor: (r) => r.cliente_nombre || '' },
      { header: 'Estado', valor: (r) => estadoPedidoLabel(r.estado) },
      { header: 'Pago', valor: (r) => estadoPagoLabel(r.estado_pago) },
      { header: 'Total', valor: (r) => Number(r.total || 0) },
      { header: 'Pagado', valor: (r) => Number(r.monto_pagado || 0) },
      { header: 'Saldo', valor: (r) => Number(r.saldo_pendiente || 0) },
    ];
    const payload = { nombre: 'reporte_ventas', titulo: 'Reporte de ventas / pedidos', columnas: cols, filas: items, orientacion: 'landscape' };
    tipo === 'excel' ? exportarExcel({ ...payload, hoja: 'Ventas' }) : exportarPDF(payload);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KpiCard label="Pedidos" valor={fmt(resumen.cantidad)} color="text-sky-600 dark:text-sky-400" />
        <KpiCard label="Procesados" valor={fmt(resumen.procesados)} color="text-emerald-600 dark:text-emerald-400" />
        <KpiCard label="Monto total" valor={fmtUSD(resumen.total)} />
        <KpiCard label="Cobrado" valor={fmtUSD(resumen.pagado)} color="text-emerald-600 dark:text-emerald-400" />
        <KpiCard label="Saldo pendiente" valor={fmtUSD(resumen.saldo)} color="text-rose-600 dark:text-rose-400" />
      </div>
      <Card>
        <CardBody className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <Campo label="Desde"><Input type="date" value={filtros.desde} onChange={(e) => setFiltro('desde', e.target.value)} /></Campo>
          <Campo label="Hasta"><Input type="date" value={filtros.hasta} onChange={(e) => setFiltro('hasta', e.target.value)} /></Campo>
          <Campo label="Estado">
            <Select value={filtros.estado} onChange={(e) => setFiltro('estado', e.target.value)}>
              <option value="">Todos</option><option value="borrador">Borrador</option><option value="procesado">Procesado</option><option value="anulado">Anulado</option>
            </Select>
          </Campo>
          <Campo label="Estado de pago">
            <Select value={filtros.estado_pago} onChange={(e) => setFiltro('estado_pago', e.target.value)}>
              <option value="">Todos</option><option value="pendiente">Pendiente</option><option value="parcial">Parcial</option><option value="pagado">Pagado</option>
            </Select>
          </Campo>
          <Campo label="Cliente">
            <Select value={filtros.cliente_id} onChange={(e) => setFiltro('cliente_id', e.target.value)}>
              <option value="">Todos</option>
              {clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </Select>
          </Campo>
          <div className="flex gap-2">
            <Boton variante="primario" icono="reporte" onClick={cargar} cargando={cargando}>Generar</Boton>
            <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
            <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
          </div>
        </CardBody>
      </Card>
      <Card className="overflow-hidden">
        <CardHeader title="Detalle de pedidos" description="Ventas y pedidos según filtros." />
        <Tabla cargando={cargando} vacio={items.length === 0} colSpan={8} textoVacio="No hay pedidos para los filtros seleccionados." cabecera={<><Th>N° Pedido</Th><Th>Fecha</Th><Th>Cliente</Th><Th>Estado</Th><Th>Pago</Th><Th align="right">Total</Th><Th align="right">Pagado</Th><Th align="right">Saldo</Th></>}>
          {items.map((p) => (
            <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <Td><span className="font-mono text-[10px] text-sky-500">{p.numero_pedido}</span></Td>
              <Td>{p.fecha_pedido || '—'}</Td>
              <Td><span className="font-semibold text-slate-900 dark:text-white">{p.cliente_nombre || '—'}</span></Td>
              <Td><span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${estadoPedidoBadge(p.estado)}`}>{estadoPedidoLabel(p.estado)}</span></Td>
              <Td><span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${estadoPagoBadge(p.estado_pago)}`}>{estadoPagoLabel(p.estado_pago)}</span></Td>
              <Td className="text-right font-mono">{fmtUSD(p.total)}</Td>
              <Td className="text-right font-mono text-emerald-600 dark:text-emerald-400">{fmtUSD(p.monto_pagado)}</Td>
              <Td className="text-right font-mono text-rose-600 dark:text-rose-400">{fmtUSD(p.saldo_pendiente)}</Td>
            </tr>
          ))}
        </Tabla>
      </Card>
    </div>
  );
}

/* ---------- Reporte: Cuentas por cobrar ---------- */
function ReporteDeudas() {
  const [items, setItems] = useState([]);
  const [resumenSrv, setResumenSrv] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [filtros, setFiltros] = useState({ q: '', tipo_pago: '', estado: 'todos' });
  const setFiltro = (k, v) => setFiltros((f) => ({ ...f, [k]: v }));

  const cargar = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams();
    if (filtros.q) params.append('q', filtros.q);
    if (filtros.tipo_pago) params.append('tipo_pago', filtros.tipo_pago);
    if (filtros.estado) params.append('estado', filtros.estado);
    const r = await api.get('deudas-cobros', params.toString());
    if (r.success) {
      const datos = r.datos;
      const lista = Array.isArray(datos) ? datos : (datos?.items || datos?.data || []);
      setItems(Array.isArray(lista) ? lista : []);
      setResumenSrv(!Array.isArray(datos) ? (datos?.resumen || null) : null);
    } else {
      setItems([]);
      setResumenSrv(null);
    }
    setCargando(false);
  }, [filtros]);

  useEffect(() => { cargar(); }, [cargar]);

  const resumen = useMemo(() => {
    if (resumenSrv) {
      return {
        cantidad: items.length,
        total: Number(resumenSrv.total || 0),
        pagado: Number(resumenSrv.pagado || 0),
        saldo: Number(resumenSrv.pendiente || 0),
        pendientes: Number(resumenSrv.cantidad_pendiente || 0),
        vencidas: Number(resumenSrv.cantidad_vencido || 0),
        vencidoMonto: Number(resumenSrv.vencido || 0),
      };
    }
    const total = items.reduce((a, d) => a + Number(d.total || d.monto_total || 0), 0);
    const saldo = items.reduce((a, d) => a + Number(d.saldo_pendiente || d.saldo || 0), 0);
    const pagado = items.reduce((a, d) => a + Number(d.monto_pagado || d.pagado || 0), 0);
    const pendientes = items.filter((d) => Number(d.saldo_pendiente || 0) > 0).length;
    const vencidas = items.filter((d) => Number(d.cuotas_vencidas || 0) > 0).length;
    return { cantidad: items.length, total, saldo, pagado, pendientes, vencidas, vencidoMonto: 0 };
  }, [items, resumenSrv]);

  const exportar = (tipo) => {
    const cols = [
      { header: 'Pedido', valor: (r) => r.numero_pedido || r.pedido_id || '' },
      { header: 'Fecha', valor: (r) => r.fecha_pedido || r.fecha || '' },
      { header: 'Cliente', valor: (r) => r.cliente_nombre || '' },
      { header: 'Código cliente', valor: (r) => r.cliente_codigo || '' },
      { header: 'Tipo pago', valor: (r) => r.tipo_pago || '' },
      { header: 'Total', valor: (r) => Number(r.total || r.monto_total || 0) },
      { header: 'Pagado', valor: (r) => Number(r.monto_pagado || 0) },
      { header: 'Saldo', valor: (r) => Number(r.saldo_pendiente || 0) },
      { header: 'Cuotas', valor: (r) => Number(r.total_cuotas || 0) },
      { header: 'Cuotas pagadas', valor: (r) => Number(r.cuotas_pagadas || 0) },
      { header: 'Cuotas pendientes', valor: (r) => Number(r.cuotas_pendientes || 0) },
      { header: 'Cuotas vencidas', valor: (r) => Number(r.cuotas_vencidas || 0) },
      { header: 'Estado pago', valor: (r) => estadoPagoLabel(r.pago_estado || r.estado_pago) },
      { header: 'Forma pago', valor: (r) => r.forma_pago || '' },
      { header: 'Banco', valor: (r) => r.banco || '' },
      { header: 'Referencia', valor: (r) => r.referencia || '' },
      { header: 'Fecha pago', valor: (r) => r.fecha_pago || '' },
      { header: 'Notas', valor: (r) => r.notas || '' },
    ];
    const filtrosRep = [];
    if (filtros.q) filtrosRep.push({ label: 'Búsqueda', value: filtros.q });
    if (filtros.tipo_pago) filtrosRep.push({ label: 'Tipo pago', value: filtros.tipo_pago });
    if (filtros.estado) filtrosRep.push({ label: 'Estado', value: filtros.estado });
    const payload = { nombre: 'reporte_cuentas_por_cobrar', titulo: 'Cuentas por cobrar (full data)', filtros: filtrosRep, columnas: cols, filas: items, orientacion: 'landscape' };
    tipo === 'excel' ? exportarExcel({ ...payload, hoja: 'Cuentas por cobrar' }) : exportarPDF(payload);
  };

  const badgeEstadoPago = (row) => {
    const vencidas = Number(row.cuotas_vencidas || 0);
    const estado = row.pago_estado || row.estado_pago || (Number(row.saldo_pendiente || 0) <= 0 ? 'pagado' : 'pendiente');
    if (estado === 'pagado') return { label: 'Pagado', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' };
    if (vencidas > 0) return { label: 'Vencido', cls: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300' };
    return { label: 'Pendiente', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' };
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <KpiCard label="Cuentas" valor={fmt(resumen.cantidad)} color="text-sky-600 dark:text-sky-400" />
        <KpiCard label="Con saldo pendiente" valor={fmt(resumen.pendientes)} color="text-rose-600 dark:text-rose-400" />
        <KpiCard label="Vencidas" valor={fmt(resumen.vencidas)} color="text-red-600 dark:text-red-400" sub={resumen.vencidoMonto ? `Monto: ${fmtUSD(resumen.vencidoMonto)}` : undefined} />
        <KpiCard label="Total facturado" valor={fmtUSD(resumen.total)} />
        <KpiCard label="Cobrado" valor={fmtUSD(resumen.pagado)} color="text-emerald-600 dark:text-emerald-400" />
        <KpiCard label="Por cobrar" valor={fmtUSD(resumen.saldo)} color="text-amber-600 dark:text-amber-400" />
      </div>

      <Card>
        <CardBody className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <Campo label="Buscar">
            <Input value={filtros.q} onChange={(e) => setFiltro('q', e.target.value)} placeholder="Pedido, cliente, código..." />
          </Campo>
          <Campo label="Tipo de pago">
            <Select value={filtros.tipo_pago} onChange={(e) => setFiltro('tipo_pago', e.target.value)}>
              <option value="">Todos</option>
              <option value="contado">Contado</option>
              <option value="credito">Crédito</option>
            </Select>
          </Campo>
          <Campo label="Estado">
            <Select value={filtros.estado} onChange={(e) => setFiltro('estado', e.target.value)}>
              <option value="todos">Todos (full data)</option>
              <option value="pendiente">Pendiente</option>
              <option value="vencido">Vencido</option>
              <option value="pagado">Pagado</option>
            </Select>
          </Campo>
          <div className="flex gap-2 lg:col-span-2">
            <Boton variante="primario" icono="reporte" onClick={cargar} cargando={cargando}>Generar</Boton>
            <Boton variante="info" icono="refrescar" onClick={cargar} cargando={cargando}>Actualizar</Boton>
            <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
            <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
          </div>
        </CardBody>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title="Detalle de cuentas por cobrar" description="Full data: pedido, cliente, cuotas, montos, cobro y estado." />
        <Tabla cargando={cargando} vacio={items.length === 0} colSpan={13} textoVacio="No hay cuentas por cobrar para los filtros seleccionados." cabecera={<><Th>Pedido</Th><Th>Fecha</Th><Th>Cliente</Th><Th>Tipo</Th><Th align="right">Total</Th><Th align="right">Pagado</Th><Th align="right">Saldo</Th><Th align="center">Cuotas</Th><Th>Estado</Th><Th>Forma pago</Th><Th>Banco / Ref.</Th><Th>Fecha pago</Th><Th>Notas</Th></>}>
          {items.map((d, i) => {
            const saldo = Number(d.saldo_pendiente || d.saldo || 0);
            const st = badgeEstadoPago(d);
            const cuotasTxt = `${Number(d.cuotas_pagadas || 0)}/${Number(d.total_cuotas || 0)}`;
            return (
              <tr key={d.pedido_id || d.id || i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <Td><span className="font-mono text-[10px] text-sky-500">{d.numero_pedido || `#${d.pedido_id || d.id || ''}`}</span></Td>
                <Td>{d.fecha_pedido || d.fecha || '—'}</Td>
                <Td>
                  <div className="font-semibold text-slate-900 dark:text-white">{d.cliente_nombre || '—'}</div>
                  {d.cliente_codigo ? <div className="text-[9px] text-slate-400 font-mono">{d.cliente_codigo}</div> : null}
                </Td>
                <Td><span className="capitalize">{d.tipo_pago || '—'}</span></Td>
                <Td className="text-right font-mono">{fmtUSD(d.total || d.monto_total)}</Td>
                <Td className="text-right font-mono text-emerald-600 dark:text-emerald-400">{fmtUSD(d.monto_pagado || d.pagado)}</Td>
                <Td className={`text-right font-mono font-bold ${saldo > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500'}`}>{fmtUSD(saldo)}</Td>
                <Td className="text-center">
                  <div className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">{cuotasTxt}</div>
                  {Number(d.cuotas_vencidas || 0) > 0 ? <div className="text-[9px] text-red-600">{d.cuotas_vencidas} vencida(s)</div> : null}
                </Td>
                <Td><span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${st.cls}`}>{st.label}</span></Td>
                <Td className="capitalize">{d.forma_pago || '—'}</Td>
                <Td>
                  <div className="text-[11px]">{d.banco || '—'}</div>
                  {d.referencia ? <div className="text-[9px] text-slate-400 font-mono">{d.referencia}</div> : null}
                </Td>
                <Td>{d.fecha_pago || '—'}</Td>
                <Td className="max-w-[220px] truncate" title={d.notas || ''}>{d.notas || '—'}</Td>
              </tr>
            );
          })}
        </Tabla>
      </Card>
    </div>
  );
}

/* ---------- Reporte: Movimientos de inventario ---------- */
function ReporteMovimientos() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtros, setFiltros] = useState({ desde: '', hasta: '', tipo: '' });
  const setFiltro = (k, v) => setFiltros((f) => ({ ...f, [k]: v }));

  const cargar = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams();
    if (filtros.desde) params.append('desde', filtros.desde);
    if (filtros.hasta) params.append('hasta', filtros.hasta);
    if (filtros.tipo) params.append('tipo', filtros.tipo);
    const r = await api.get('inventario/movimientos', params.toString());
    if (r.success) setItems(r.datos || []);
    setCargando(false);
  }, [filtros]);
  useEffect(() => { cargar(); }, [cargar]);

  const resumen = useMemo(() => items.reduce((acc, m) => {
    const c = Number(m.cantidad || 0);
    if (c >= 0) { acc.entradas += c; acc.movEntradas += 1; } else { acc.salidas += Math.abs(c); acc.movSalidas += 1; }
    return acc;
  }, { entradas: 0, salidas: 0, movEntradas: 0, movSalidas: 0 }), [items]);

  const exportar = (tipo) => {
    const cols = [
      { header: 'Fecha', valor: (r) => r.fecha || r.creado_en || '' },
      { header: 'Tipo', valor: (r) => r.tipo || r.tipo_movimiento || '' },
      { header: 'Producto', valor: (r) => r.producto_nombre || r.producto || '' },
      { header: 'SKU', valor: (r) => r.sku_base || r.sku || '' },
      { header: 'Almacén', valor: (r) => r.almacen_nombre || r.almacen || '' },
      { header: 'Cantidad', valor: (r) => Number(r.cantidad || 0) },
      { header: 'Motivo', valor: (r) => r.motivo || r.descripcion || '' },
      { header: 'Usuario', valor: (r) => r.usuario_nombre || r.usuario || '' },
    ];
    const payload = { nombre: 'reporte_movimientos', titulo: 'Movimientos de inventario', columnas: cols, filas: items, orientacion: 'landscape' };
    tipo === 'excel' ? exportarExcel({ ...payload, hoja: 'Movimientos' }) : exportarPDF(payload);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Movimientos" valor={fmt(items.length)} color="text-sky-600 dark:text-sky-400" />
        <KpiCard label="Entradas (u.)" valor={fmt(resumen.entradas)} color="text-emerald-600 dark:text-emerald-400" sub={`${fmt(resumen.movEntradas)} movimientos`} />
        <KpiCard label="Salidas (u.)" valor={fmt(resumen.salidas)} color="text-rose-600 dark:text-rose-400" sub={`${fmt(resumen.movSalidas)} movimientos`} />
        <KpiCard label="Balance neto (u.)" valor={fmt(resumen.entradas - resumen.salidas)} color={resumen.entradas - resumen.salidas >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'} />
      </div>
      <Card>
        <CardBody className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <Campo label="Desde"><Input type="date" value={filtros.desde} onChange={(e) => setFiltro('desde', e.target.value)} /></Campo>
          <Campo label="Hasta"><Input type="date" value={filtros.hasta} onChange={(e) => setFiltro('hasta', e.target.value)} /></Campo>
          <Campo label="Tipo">
            <Select value={filtros.tipo} onChange={(e) => setFiltro('tipo', e.target.value)}>
              <option value="">Todos</option>
              <option value="entrada">Entrada</option>
              <option value="salida">Salida</option>
              <option value="ajuste">Ajuste</option>
              <option value="traslado">Traslado</option>
            </Select>
          </Campo>
          <div className="flex gap-2 lg:col-span-2">
            <Boton variante="primario" icono="reporte" onClick={cargar} cargando={cargando}>Generar</Boton>
            <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
            <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
          </div>
        </CardBody>
      </Card>
      <Card className="overflow-hidden">
        <CardHeader title="Historial de movimientos" description="Entradas, salidas y ajustes de inventario." />
        <Tabla cargando={cargando} vacio={items.length === 0} colSpan={7} textoVacio="No hay movimientos para los filtros seleccionados." cabecera={<><Th>Fecha</Th><Th>Tipo</Th><Th>Producto</Th><Th>Almacén</Th><Th align="right">Cantidad</Th><Th>Motivo</Th><Th>Usuario</Th></>}>
          {items.map((m, i) => {
            const cant = Number(m.cantidad || 0);
            return (
              <tr key={m.id || i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <Td><span className="text-[11px]">{m.fecha || m.creado_en || '—'}</span></Td>
                <Td><span className="font-semibold">{m.tipo || m.tipo_movimiento || '—'}</span></Td>
                <Td>
                  <div className="font-semibold text-slate-900 dark:text-white">{m.producto_nombre || m.producto || '—'}</div>
                  {(m.sku_base || m.sku) && <div className="font-mono text-[9px] text-slate-400">{m.sku_base || m.sku}</div>}
                </Td>
                <Td>{m.almacen_nombre || m.almacen || '—'}</Td>
                <Td className={`text-right font-bold ${cant >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{cant >= 0 ? '+' : ''}{fmt(cant)}</Td>
                <Td className="max-w-[260px] truncate" title={m.motivo || m.descripcion || ''}>{m.motivo || m.descripcion || '—'}</Td>
                <Td>{m.usuario_nombre || m.usuario || '—'}</Td>
              </tr>
            );
          })}
        </Tabla>
      </Card>
    </div>
  );
}

/* ---------- Reporte: Catálogo de productos ---------- */
function ReporteProductos() {
  const [items, setItems] = useState([]);
  const [almacenes, setAlmacenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [q, setQ] = useState('');
  const [almacen, setAlmacen] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    const [r, rAlm] = await Promise.all([
      api.get('productos', 'todos=1&agrupado=1&con_filas=1'),
      api.get('almacenes', 'todos=1'),
    ]);
    if (r.success) setItems(r.datos || []);
    if (rAlm.success) setAlmacenes(rAlm.datos || []);
    setCargando(false);
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const textoAlmacenes = (p) => {
    const filas = Array.isArray(p.filas) ? p.filas : [];
    const map = new Map();
    filas.forEach((f) => {
      // Preferir detalle por ubicación cuando exista
      const ubicaciones = Array.isArray(f.ubicaciones) ? f.ubicaciones : [];
      if (ubicaciones.length > 0) {
        ubicaciones.forEach((u) => {
          const alm = u.almacen_codigo || u.almacen || '';
          const ubi = u.ruta_nombre || u.ruta || u.ubicacion_codigo || u.codigo || '';
          const key = `${alm}||${ubi}`;
          const prev = map.get(key) || { nombre: alm || '—', ubicacion: ubi || '', stock: 0 };
          prev.stock += Number(u.cantidad ?? u.stock ?? 0);
          map.set(key, prev);
        });
        return;
      }
      (f.stock_por_almacen || []).forEach((a) => {
        const alm = a.codigo || a.nombre || `#${a.almacen_id}`;
        const key = `${alm}||`;
        const prev = map.get(key) || { nombre: alm, ubicacion: '', stock: 0 };
        prev.stock += Number(a.stock || 0);
        map.set(key, prev);
      });
    });
    return Array.from(map.values()).filter((a) => a.stock > 0 || a.nombre);
  };

  const filtrados = useMemo(() => {
    const t = q.trim().toLowerCase();
    return items.filter((p) => {
      const matchTexto = !t || [p.nombre, p.sku_base, p.codigo, p.categoria, p.marca].some((v) => String(v || '').toLowerCase().includes(t));
      if (!matchTexto) return false;
      if (!almacen) return true;
      const filas = Array.isArray(p.filas) ? p.filas : [];
      return filas.some((f) =>
        (f.stock_por_almacen || []).some((a) => String(a.almacen_id) === String(almacen)) ||
        (f.ubicaciones || []).some((u) => String(u.almacen_id) === String(almacen))
      );
    });
  }, [items, q, almacen]);

  const resumen = useMemo(() => {
    const total = filtrados.length;
    const activos = filtrados.filter((p) => Number(p.idestatus) === 1).length;
    const agotados = filtrados.filter((p) => Number(p.stock_total ?? p.stock ?? 0) <= 0).length;
    const valorVenta = filtrados.reduce((a, p) => a + Number(p.precio ?? p.precio_min ?? 0) * Number(p.stock_total ?? p.stock ?? 0), 0);
    return { total, activos, agotados, valorVenta };
  }, [filtrados]);

  const exportar = (tipo) => {
    const cols = [
      { header: 'SKU', valor: (r) => r.sku_base || r.codigo || '' },
      { header: 'Producto', valor: (r) => r.nombre || '' },
      { header: 'Categoría', valor: (r) => r.categoria || '' },
      { header: 'Marca', valor: (r) => r.marca || '' },
      { header: 'Almacenes / Ubicación (stock)', valor: (r) => textoAlmacenes(r).map((a) => `${a.nombre}${a.ubicacion ? ` / ${a.ubicacion}` : ''}: ${fmt(a.stock)}`).join(' | ') || '—' },
      { header: 'Stock total', valor: (r) => Number(r.stock_total ?? r.stock ?? 0) },
      { header: 'Precio', valor: (r) => Number(r.precio ?? r.precio_min ?? 0) },
      { header: 'Costo', valor: (r) => Number(r.costo ?? r.costo_min ?? 0) },
      { header: 'Estado', valor: (r) => Number(r.idestatus) === 1 ? 'Activo' : 'Inactivo' },
    ];
    const filtrosRep = [];
    if (q) filtrosRep.push({ label: 'Búsqueda', value: q });
    if (almacen) filtrosRep.push({ label: 'Almacén', value: almacenes.find((a) => String(a.id) === String(almacen))?.nombre || almacen });
    const payload = { nombre: 'reporte_productos', titulo: 'Catálogo de productos', filtros: filtrosRep, columnas: cols, filas: filtrados, orientacion: 'landscape' };
    tipo === 'excel' ? exportarExcel({ ...payload, hoja: 'Productos' }) : exportarPDF(payload);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Productos (listado)" valor={fmt(resumen.total)} color="text-sky-600 dark:text-sky-400" />
        <KpiCard label="Activos" valor={fmt(resumen.activos)} color="text-emerald-600 dark:text-emerald-400" />
        <KpiCard label="Agotados" valor={fmt(resumen.agotados)} color="text-rose-600 dark:text-rose-400" />
        <KpiCard label="Valor estimado (precio x stock)" valor={fmtUSD(resumen.valorVenta)} color="text-amber-600 dark:text-amber-400" />
      </div>
      <Card>
        <CardBody className="flex flex-wrap items-end gap-3">
          <Campo label="Buscar" className="w-72"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre, SKU, categoría, marca..." /></Campo>
          <Campo label="Almacén" className="w-56">
            <Select value={almacen} onChange={(e) => setAlmacen(e.target.value)}>
              <option value="">Todos los almacenes</option>
              {almacenes.map((a) => <option key={a.id} value={a.id}>{a.codigo ? `${a.codigo} — ` : ''}{a.nombre}</option>)}
            </Select>
          </Campo>
          <Boton variante="info" icono="refrescar" onClick={cargar} cargando={cargando}>Actualizar</Boton>
          <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
          <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
        </CardBody>
      </Card>
      <Card className="overflow-hidden">
        <CardHeader title="Listado de productos" description="Catálogo con stock, precio, costo, almacenes y ubicación." />
        <Tabla cargando={cargando} vacio={filtrados.length === 0} colSpan={8} textoVacio="No hay productos." cabecera={<><Th>SKU</Th><Th>Producto</Th><Th>Categoría / Marca</Th><Th>Almacenes / Ubicación</Th><Th align="right">Stock</Th><Th align="right">Precio</Th><Th align="right">Costo</Th><Th align="center">Estado</Th></>}>
          {filtrados.slice(0, 500).map((p) => {
            const stock = Number(p.stock_total ?? p.stock ?? 0);
            const activo = Number(p.idestatus) === 1;
            const alms = textoAlmacenes(p);
            return (
              <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <Td><span className="font-mono text-[10px] text-sky-600 dark:text-sky-400">{p.sku_base || p.codigo || '—'}</span></Td>
                <Td><span className="font-semibold text-slate-900 dark:text-white">{p.nombre}</span></Td>
                <Td>{p.categoria || '—'} / {p.marca || '—'}</Td>
                <Td>
                  {alms.length ? (
                    <div className="flex flex-wrap gap-1">
                      {alms.map((a, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          <span className="font-semibold">{a.nombre}{a.ubicacion ? ` / ${a.ubicacion}` : ''}</span>
                          <span className="text-slate-400">{fmt(a.stock)}</span>
                        </span>
                      ))}
                    </div>
                  ) : <span className="text-slate-400">—</span>}
                </Td>
                <Td className={`text-right font-bold ${stock <= 0 ? 'text-rose-600' : 'text-slate-900 dark:text-white'}`}>{fmt(stock)}</Td>
                <Td className="text-right">{fmtUSD(p.precio ?? p.precio_min ?? 0)}</Td>
                <Td className="text-right text-slate-600 dark:text-slate-400">{fmtUSD(p.costo ?? p.costo_min ?? 0)}</Td>
                <Td className="text-center"><span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${activo ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>{activo ? 'Activo' : 'Inactivo'}</span></Td>
              </tr>
            );
          })}
        </Tabla>
        {filtrados.length > 500 && <p className="px-4 py-2 text-[11px] text-slate-500">Mostrando 500 de {filtrados.length}. Exporta para ver el total.</p>}
      </Card>
    </div>
  );
}

/* ---------- Reporte: Clientes ---------- */
function ReporteClientes() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [q, setQ] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    const r = await api.get('clientes');
    if (r.success) setItems(r.datos || []);
    setCargando(false);
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const filtrados = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return items;
    return items.filter((c) => [c.nombre, c.documento, c.telefono, c.correo, c.email, c.ciudad].some((v) => String(v || '').toLowerCase().includes(t)));
  }, [items, q]);

  const resumen = useMemo(() => {
    const activos = filtrados.filter((c) => Number(c.idestatus ?? c.activo ?? 1) === 1).length;
    return { total: filtrados.length, activos, inactivos: filtrados.length - activos };
  }, [filtrados]);

  const exportar = (tipo) => {
    const cols = [
      { header: 'Nombre', valor: (r) => r.nombre || '' },
      { header: 'Documento', valor: (r) => r.documento || r.cedula || r.rif || '' },
      { header: 'Teléfono', valor: (r) => r.telefono || '' },
      { header: 'Correo', valor: (r) => r.correo || r.email || '' },
      { header: 'Ciudad', valor: (r) => r.ciudad || '' },
      { header: 'Estado', valor: (r) => Number(r.idestatus ?? r.activo ?? 1) === 1 ? 'Activo' : 'Inactivo' },
    ];
    const payload = { nombre: 'reporte_clientes', titulo: 'Reporte de clientes', columnas: cols, filas: filtrados };
    tipo === 'excel' ? exportarExcel({ ...payload, hoja: 'Clientes' }) : exportarPDF(payload);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <KpiCard label="Clientes" valor={fmt(resumen.total)} color="text-sky-600 dark:text-sky-400" />
        <KpiCard label="Activos" valor={fmt(resumen.activos)} color="text-emerald-600 dark:text-emerald-400" />
        <KpiCard label="Inactivos" valor={fmt(resumen.inactivos)} color="text-slate-500" />
      </div>
      <Card>
        <CardBody className="flex flex-wrap items-end gap-3">
          <Campo label="Buscar" className="w-72"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre, documento, teléfono..." /></Campo>
          <Boton variante="info" icono="refrescar" onClick={cargar} cargando={cargando}>Actualizar</Boton>
          <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
          <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
        </CardBody>
      </Card>
      <Card className="overflow-hidden">
        <CardHeader title="Listado de clientes" description="Base de clientes para análisis y contacto." />
        <Tabla cargando={cargando} vacio={filtrados.length === 0} colSpan={6} textoVacio="No hay clientes." cabecera={<><Th>Nombre</Th><Th>Documento</Th><Th>Teléfono</Th><Th>Correo</Th><Th>Ciudad</Th><Th align="center">Estado</Th></>}>
          {filtrados.map((c) => {
            const activo = Number(c.idestatus ?? c.activo ?? 1) === 1;
            return (
              <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <Td><span className="font-semibold text-slate-900 dark:text-white">{c.nombre || '—'}</span></Td>
                <Td>{c.documento || c.cedula || c.rif || '—'}</Td>
                <Td>{c.telefono || '—'}</Td>
                <Td>{c.correo || c.email || '—'}</Td>
                <Td>{c.ciudad || '—'}</Td>
                <Td className="text-center"><span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${activo ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>{activo ? 'Activo' : 'Inactivo'}</span></Td>
              </tr>
            );
          })}
        </Tabla>
      </Card>
    </div>
  );
}

const REPORTES = [
  { id: 'inventario', icono: 'inventario', color: 'indigo', titulo: 'Inventario general', descripcion: 'Resumen de stock, valorización por almacén y por categoría.', badge: 'Inventario' },
  { id: 'stock-critico', icono: 'alerta', color: 'rose', titulo: 'Stock crítico / reposición', descripcion: 'Productos agotados o por debajo del umbral mínimo para reponer.', badge: 'Inventario' },
  { id: 'valor-inventario', icono: 'reporte', color: 'amber', titulo: 'Valor de inventario', descripcion: 'Valorización detallada por presentación: costo, precio y valor total.', badge: 'Inventario' },
  { id: 'stock-ubicacion', icono: 'almacen', color: 'sky', titulo: 'Stock por ubicación', descripcion: 'Unidades y productos distribuidos por almacén y ubicación física.', badge: 'Almacén' },
  { id: 'kardex', icono: 'movimiento', color: 'violet', titulo: 'Kardex por producto', descripcion: 'Historial de movimientos (entradas/salidas) de un producto específico.', badge: 'Movimientos' },
  { id: 'movimientos', icono: 'movimiento', color: 'slate', titulo: 'Movimientos de inventario', descripcion: 'Listado global de entradas, salidas y ajustes con filtros por fecha.', badge: 'Movimientos' },
  { id: 'ventas', icono: 'pedido', color: 'emerald', titulo: 'Ventas / pedidos', descripcion: 'Pedidos por periodo, estado y cliente, con montos cobrados y saldo.', badge: 'Ventas' },
  { id: 'cobros', icono: 'dinero', color: 'amber', titulo: 'Cuentas por cobrar', descripcion: 'Saldos pendientes, pagos recibidos y estado de cobranza por cliente.', badge: 'Cobros' },
  { id: 'compras', icono: 'compra', color: 'sky', titulo: 'Compras', descripcion: 'Compras por periodo, proveedor y estado, con totales y detalle.', badge: 'Compras' },
  { id: 'productos', icono: 'producto', color: 'indigo', titulo: 'Catálogo de productos', descripcion: 'Listado de productos con stock, precios y costos para análisis.', badge: 'Catálogo' },
  { id: 'clientes', icono: 'cliente', color: 'emerald', titulo: 'Clientes', descripcion: 'Listado de clientes con datos de contacto para seguimiento.', badge: 'Contactos' },
];

export default function PanelReportes() {
  const [activo, setActivo] = useState(null);
  const [kpis, setKpis] = useState(null);
  const [cargandoKpis, setCargandoKpis] = useState(true);

  const cargarKpis = useCallback(async () => {
    setCargandoKpis(true);
    const r = await api.get('reportes/resumen');
    if (r.success) setKpis(r.datos?.resumen || null);
    setCargandoKpis(false);
  }, []);

  useEffect(() => { cargarKpis(); }, [cargarKpis]);

  const reporteActual = REPORTES.find((r) => r.id === activo);

  const renderReporte = () => {
    switch (activo) {
      case 'inventario': return <ReporteInventario />;
      case 'stock-critico': return <ReporteStockCritico />;
      case 'valor-inventario': return <ReporteValorInventario />;
      case 'stock-ubicacion': return <ReporteStockUbicacion />;
      case 'kardex': return <ReporteKardex />;
      case 'movimientos': return <ReporteMovimientos />;
      case 'ventas': return <ReporteVentas />;
      case 'cobros': return <ReporteDeudas />;
      case 'compras': return <ReporteCompras />;
      case 'productos': return <ReporteProductos />;
      case 'clientes': return <ReporteClientes />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon="reporte"
        title="Centro de reportes"
        description="Análisis y reportes operativos del negocio. Selecciona un reporte para ver el detalle."
        actions={<Boton variante="info" icono="refrescar" onClick={cargarKpis} cargando={cargandoKpis}>Actualizar KPIs</Boton>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <KpiCard label="Productos activos" valor={kpis ? fmt(kpis.total_productos) : '—'} color="text-sky-600 dark:text-sky-400" />
        <KpiCard label="Unidades en stock" valor={kpis ? fmt(kpis.total_unidades) : '—'} />
        <KpiCard label="Valor a costo" valor={kpis ? fmtUSD(kpis.valor_costo) : '—'} color="text-amber-600 dark:text-amber-400" />
        <KpiCard label="Valor a venta" valor={kpis ? fmtUSD(kpis.valor_venta) : '—'} color="text-emerald-600 dark:text-emerald-400" />
        <KpiCard label="Stock crítico" valor={kpis ? fmt(kpis.criticos) : '—'} color="text-rose-600 dark:text-rose-400" />
        <KpiCard label="Agotados" valor={kpis ? fmt(kpis.agotados) : '—'} color="text-red-600 dark:text-red-400" />
      </div>

      {!activo && (
        <>
          <div>
            <h2 className="text-sm font-black text-slate-900 dark:text-white">Reportes disponibles</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Elige un reporte para analizar la información. Todos se pueden exportar a Excel o PDF.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {REPORTES.map((r) => (
              <ReportCard
                key={r.id}
                icono={r.icono}
                color={r.color}
                titulo={r.titulo}
                descripcion={r.descripcion}
                badge={r.badge}
                onClick={() => setActivo(r.id)}
              />
            ))}
          </div>
        </>
      )}

      {activo && (
        <div className="space-y-4">
          {activo === 'compras' ? (
            <div className="space-y-2">
              <button type="button" onClick={() => setActivo(null)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800">
                <Icono nombre="chevron" className="h-4 w-4 rotate-180" />
                Volver a reportes
              </button>
              <ReporteCompras />
            </div>
          ) : (
            <>
              <EncabezadoReporte
                titulo={reporteActual?.titulo || 'Reporte'}
                descripcion={reporteActual?.descripcion || ''}
                onVolver={() => setActivo(null)}
              />
              {renderReporte()}
            </>
          )}
        </div>
      )}
    </div>
  );
}
