import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import Boton from '../ui/Boton';
import { Card, CardBody, CardHeader } from '../ui/Card';
import PageHeader from '../ui/PageHeader';
import { Campo, Input, Select } from '../ui/Campo';
import { fmtNumero, fmtMoneda } from '../../utils/formato';
import { exportarExcel, exportarPDF } from '../../utils/reportes';

const PanelReportes = () => {
  const [resumen, setResumen] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [almacenes, setAlmacenes] = useState([]);
  const [criticos, setCriticos] = useState([]);
  const [valor, setValor] = useState([]);
  const [stockUbicacion, setStockUbicacion] = useState([]);
  const [almacenUbicacion, setAlmacenUbicacion] = useState('');
  const [umbral, setUmbral] = useState(10);
  const [cargando, setCargando] = useState(true);

  const cargarStockUbicacion = async (almacen = '') => {
    const res = await api.get('reportes/stock-por-ubicacion', almacen ? `almacen=${almacen}` : '');
    if (res.success) setStockUbicacion(res.datos || []);
  };

  const cargar = async (u = umbral) => {
    setCargando(true);
    const r1 = await api.get('reportes/resumen');
    if (r1.success) {
      setResumen(r1.datos?.resumen || null);
      setCategorias(r1.datos?.categorias || []);
      setAlmacenes(r1.datos?.almacenes || []);
    }
    const r2 = await api.get('reportes/stock-critico', `umbral=${u}`);
    if (r2.success) setCriticos(r2.datos || []);
    const r3 = await api.get('reportes/valor-inventario');
    if (r3.success) setValor(r3.datos || []);
    await cargarStockUbicacion(almacenUbicacion);
    setCargando(false);
  };

  useEffect(() => { cargar(); }, []);
  useEffect(() => { cargarStockUbicacion(almacenUbicacion); }, [almacenUbicacion]);

  if (cargando && !resumen) {
    return <p className="text-slate-500 dark:text-slate-400 text-sm">Cargando reportes...</p>;
  }
  if (!resumen) {
    return <p className="text-slate-500 dark:text-slate-400 text-sm">No se pudo cargar la información de reportes.</p>;
  }

  const kpis = [
    { label: 'Productos activos', valor: resumen.total_productos, color: 'text-sky-600 dark:text-sky-400' },
    { label: 'Unidades en stock', valor: Number(resumen.total_unidades || 0).toLocaleString('es-VE'), color: 'text-slate-900 dark:text-white' },
    { label: 'Valor a costo', valor: '$ ' + Number(resumen.valor_costo || 0).toLocaleString('es-VE'), color: 'text-amber-600 dark:text-amber-400' },
    { label: 'Valor a venta', valor: '$ ' + Number(resumen.valor_venta || 0).toLocaleString('es-VE'), color: 'text-emerald-600 dark:text-emerald-400' },
    { label: `Stock crítico (< ${umbral})`, valor: resumen.criticos, color: 'text-rose-600 dark:text-rose-400' },
    { label: 'Agotados', valor: resumen.agotados, color: 'text-red-600 dark:text-red-400' },
  ];

  const formato = (n) => Number(n || 0).toLocaleString('es-VE', { maximumFractionDigits: 2 });
  const th = "p-3.5 text-left whitespace-nowrap";
  const thR = "p-3.5 text-right whitespace-nowrap";

  const exportarStockUbicacion = (tipo) => {
    const cols = [
      { header: 'Almacén', valor: (r) => r.almacen || r.almacen_codigo || '' },
      { header: 'Ubicación', valor: (r) => r.ruta_nombre || r.ruta || r.codigo || '' },
      { header: 'Tipo', valor: (r) => r.tipo_ubicacion || '' },
      { header: 'Productos', valor: (r) => Number(r.productos || 0) },
      { header: 'Unidades', valor: (r) => Number(r.unidades || 0) },
    ];
    const filtrosRep = almacenUbicacion
      ? [{ label: 'Almacén', value: almacenes.find((a) => String(a.id) === String(almacenUbicacion))?.codigo || almacenUbicacion }]
      : [];
    if (tipo === 'excel') {
      exportarExcel({ nombre: 'reporte_stock_ubicacion', hoja: 'Stock por ubicación', titulo: 'Stock por Ubicación', filtros: filtrosRep, columnas: cols, filas: stockUbicacion, orientacion: 'landscape' });
    } else {
      exportarPDF({ nombre: 'reporte_stock_ubicacion', titulo: 'Stock por Ubicación', filtros: filtrosRep, columnas: cols, filas: stockUbicacion, orientacion: 'landscape' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon="reporte"
        title="Reportes"
        description="Visualización de indicadores clave de inventario, stock, valorización y reposición."
        actions={
          <Boton variante="info" icono="refrescar" onClick={() => cargar(umbral)} cargando={cargando}>
            Actualizar
          </Boton>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((k) => (
          <Card key={k.label} className="p-5">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block mb-1">{k.label}</span>
            <span className={`text-2xl font-black ${k.color}`}>{k.valor}</span>
          </Card>
        ))}
      </div>

      <Card>
        <CardBody className="flex flex-wrap items-end gap-3">
          <Campo label="Umbral de stock crítico" className="w-40">
            <Input
              type="number"
              value={umbral}
              onChange={(e) => setUmbral(Number(e.target.value))}
            />
          </Campo>
          <Boton variante="primario" icono="reporte" onClick={() => cargar(umbral)} cargando={cargando}>
            Regenerar reporte
          </Boton>
          <p className="text-xs text-slate-500 dark:text-slate-400 pb-2">Actualiza los productos en reposición urgente según el umbral.</p>
        </CardBody>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title="Stock y valor por almacén" description="Distribución de unidades y valorización por centro de almacenamiento." />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className={th}>Almacén</th>
                <th className={th}>Código</th>
                <th className={thR}>Productos</th>
                <th className={thR}>Unidades</th>
                <th className={thR}>Valor costo</th>
                <th className={thR}>Valor venta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {almacenes.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">{a.nombre}</td>
                  <td className="p-3.5 font-mono text-sky-600 dark:text-sky-400">{a.codigo}</td>
                  <td className="p-3.5 text-right text-slate-700 dark:text-slate-300">{a.productos}</td>
                  <td className="p-3.5 text-right font-bold text-slate-900 dark:text-white">{formato(a.unidades)}</td>
                  <td className="p-3.5 text-right text-amber-600 dark:text-amber-400">$ {formato(a.valor_costo)}</td>
                  <td className="p-3.5 text-right text-emerald-600 dark:text-emerald-400">$ {formato(a.valor_venta)}</td>
                </tr>
              ))}
              {almacenes.length === 0 && (
                <tr><td colSpan={6} className="p-6 text-center text-slate-500">Sin almacenes activos.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader
          title="Stock por ubicación"
          description="Unidades y productos distribuidos en cada nivel físico del almacén."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={almacenUbicacion}
                onChange={(e) => setAlmacenUbicacion(e.target.value)}
                className="w-52"
              >
                <option value="">Todos los almacenes</option>
                {almacenes.map((a) => <option key={a.id} value={a.id}>{a.codigo} · {a.nombre}</option>)}
              </Select>
              <Boton variante="exito" tamano="sm" icono="excel" onClick={() => exportarStockUbicacion('excel')}>Excel</Boton>
              <Boton variante="peligro" tamano="sm" icono="pdf" onClick={() => exportarStockUbicacion('pdf')}>PDF</Boton>
            </div>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className={th}>Almacén</th>
                <th className={th}>Ubicación</th>
                <th className={th}>Tipo</th>
                <th className={thR}>Productos</th>
                <th className={thR}>Unidades</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {stockUbicacion.map((u) => (
                <tr key={u.ubicacion_id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 text-slate-600 dark:text-slate-400">{u.almacen_codigo} <span className="text-[10px]">{u.almacen}</span></td>
                  <td className="p-3.5">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {u.ruta_nombre || u.ruta || u.codigo}
                    </div>
                    <div className="font-mono text-[9px] text-slate-500">{u.ruta || u.codigo}</div>
                  </td>
                  <td className="p-3.5 text-slate-600 dark:text-slate-400">{u.tipo_ubicacion}</td>
                  <td className="p-3.5 text-right text-slate-700 dark:text-slate-300">{formato(u.productos)}</td>
                  <td className="p-3.5 text-right font-bold text-slate-900 dark:text-white">{formato(u.unidades)}</td>
                </tr>
              ))}
              {stockUbicacion.length === 0 && (
                <tr><td colSpan={5} className="p-6 text-center text-slate-500">Sin ubicaciones activas para el filtro seleccionado.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title={`Reposición urgente (stock < ${umbral})`} description="Productos con existencias por debajo del umbral definido." />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className={th}>SKU</th>
                <th className={th}>Producto</th>
                <th className={th}>Color / Talla</th>
                <th className={th}>Categoría</th>
                <th className={th}>Marca</th>
                <th className={thR}>Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {criticos.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-mono text-[10px] text-sky-600 dark:text-sky-400">{p.sku_base}</td>
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">{p.nombre}</td>
                  <td className="p-3.5 text-slate-600 dark:text-slate-400">{p.color} / {p.talla}</td>
                  <td className="p-3.5 text-slate-600 dark:text-slate-400">{p.categoria}</td>
                  <td className="p-3.5 text-slate-600 dark:text-slate-400">{p.marca}</td>
                  <td className="p-3.5 text-right font-bold text-rose-600 dark:text-rose-400">{fmtNumero(p.stock)} u.</td>
                </tr>
              ))}
              {criticos.length === 0 && (
                <tr><td colSpan={6} className="p-6 text-center text-slate-500">No hay productos críticos con este umbral.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="overflow-hidden">
          <CardHeader title="Valor del inventario por categoría" description="Valorización acumulada por familia de productos." />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className={th}>Categoría</th>
                  <th className={thR}>Productos</th>
                  <th className={thR}>Costo</th>
                  <th className={thR}>Venta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {categorias.map((c) => (
                  <tr key={c.categoria} className="hover:bg-slate-50 dark:hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-3.5 font-bold text-slate-900 dark:text-white">{c.categoria}</td>
                    <td className="p-3.5 text-right text-slate-600 dark:text-slate-400">{c.productos}</td>
                    <td className="p-3.5 text-right text-amber-600 dark:text-amber-400">$ {formato(c.valor_costo)}</td>
                    <td className="p-3.5 text-right text-emerald-600 dark:text-emerald-400">$ {formato(c.valor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader title="Top productos por valor a costo" description="Los 15 productos con mayor valor de inventario al costo." />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className={th}>SKU</th>
                  <th className={th}>Producto</th>
                  <th className={thR}>Stock</th>
                  <th className={thR}>Valor costo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {valor.slice(0, 15).map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-3.5 font-mono text-[10px] text-sky-600 dark:text-sky-400">{p.sku_base}</td>
                    <td className="p-3.5 font-bold text-slate-900 dark:text-white max-w-[220px] truncate">{p.nombre}</td>
                    <td className="p-3.5 text-right text-slate-700 dark:text-slate-300">{fmtNumero(p.stock)}</td>
                    <td className="p-3.5 text-right text-amber-600 dark:text-amber-400">$ {formato(p.valor_costo)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default PanelReportes;
