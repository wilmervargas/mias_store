import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import Boton from '../ui/Boton';
import { Card, CardBody, CardHeader } from '../ui/Card';
import PageHeader from '../ui/PageHeader';
import { Campo, Input, Select } from '../ui/Campo';
import { Tabla, Td, Th } from '../ui/Tabla';
import { exportarExcel, exportarPDF } from '../../utils/reportes';

const fmtUSD = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? `USD ${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}` : '—';
};
const estadoLabel = (estado) => (estado === 'procesada' ? 'Procesada' : estado === 'anulada' ? 'Anulada' : 'Borrador');
const estadoBadge = (estado) => {
  if (estado === 'procesada') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300';
  if (estado === 'anulada') return 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300';
  return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
};

export default function ReporteCompras() {
  const [items, setItems] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtros, setFiltros] = useState({ desde: '', hasta: '', estado: '', proveedor_id: '' });

  const setFiltro = (k, v) => setFiltros((f) => ({ ...f, [k]: v }));

  const cargar = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams();
    if (filtros.desde) params.append('desde', filtros.desde);
    if (filtros.hasta) params.append('hasta', filtros.hasta);
    if (filtros.estado) params.append('estado', filtros.estado);
    if (filtros.proveedor_id) params.append('proveedor_id', filtros.proveedor_id);
    const [rCompras, rProv] = await Promise.all([
      api.get('compras', params.toString()),
      api.get('proveedores', 'idestatus=1'),
    ]);
    if (rCompras.success) setItems(rCompras.datos || []);
    if (rProv.success) setProveedores(rProv.datos || []);
    setCargando(false);
  }, [filtros]);

  useEffect(() => { cargar(); }, [cargar]);

  const resumen = useMemo(() => {
    const total = items.reduce((a, c) => a + Number(c.total || 0), 0);
    const procesadas = items.filter((c) => c.estado === 'procesada');
    const borradores = items.filter((c) => c.estado === 'borrador');
    const anuladas = items.filter((c) => c.estado === 'anulada');
    return {
      cantidad: items.length,
      total,
      procesadas: procesadas.length,
      totalProcesadas: procesadas.reduce((a, c) => a + Number(c.total || 0), 0),
      borradores: borradores.length,
      anuladas: anuladas.length,
    };
  }, [items]);

  const filtrosReporte = useMemo(() => {
    const f = [];
    if (filtros.desde) f.push({ label: 'Desde', value: filtros.desde });
    if (filtros.hasta) f.push({ label: 'Hasta', value: filtros.hasta });
    if (filtros.estado) f.push({ label: 'Estado', value: estadoLabel(filtros.estado) });
    if (filtros.proveedor_id) {
      const p = proveedores.find((x) => String(x.id) === String(filtros.proveedor_id));
      f.push({ label: 'Proveedor', value: p?.nombre || filtros.proveedor_id });
    }
    return f;
  }, [filtros, proveedores]);

  const exportar = (tipo) => {
    const filas = items.map((c) => ({
      numero: c.numero_compra || '',
      fecha: c.fecha_compra || '',
      proveedor: c.proveedor_nombre || '',
      factura: c.factura_numero || '',
      items: Number(c.total_items || 0),
      total: Number(c.total || 0),
      estado: estadoLabel(c.estado),
      observaciones: c.observaciones || '',
    }));
    const columnas = [
      { header: 'Nº Compra', valor: (r) => r.numero },
      { header: 'Fecha', valor: (r) => r.fecha },
      { header: 'Proveedor', valor: (r) => r.proveedor },
      { header: 'Factura', valor: (r) => r.factura },
      { header: 'Ítems', valor: (r) => r.items },
      { header: 'Total', valor: (r) => r.total },
      { header: 'Estado', valor: (r) => r.estado },
      { header: 'Observaciones', valor: (r) => r.observaciones },
    ];
    const payload = { nombre: 'reporte_compras', titulo: 'Reporte de Compras', filtros: filtrosReporte, columnas, filas };
    if (tipo === 'excel') exportarExcel({ ...payload, hoja: 'Compras' });
    else exportarPDF(payload);
  };

  const kpis = [
    { label: 'Compras', valor: resumen.cantidad, color: 'text-slate-900 dark:text-white' },
    { label: 'Monto total', valor: fmtUSD(resumen.total), color: 'text-sky-600 dark:text-sky-400' },
    { label: 'Procesadas', valor: `${resumen.procesadas} (${fmtUSD(resumen.totalProcesadas)})`, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Borradores', valor: resumen.borradores, color: 'text-amber-600 dark:text-amber-400' },
    { label: 'Anuladas', valor: resumen.anuladas, color: 'text-rose-600 dark:text-rose-400' },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        icon="reporte"
        title="Reportes de Compras"
        description="Resumen y detalle de compras por periodo, estado y proveedor."
        actions={
          <>
            <Boton variante="info" icono="refrescar" onClick={cargar} cargando={cargando}>Actualizar</Boton>
            <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
            <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
          </>
        }
      />

      <Card>
        <CardBody className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <Campo label="Desde"><Input type="date" value={filtros.desde} onChange={(e) => setFiltro('desde', e.target.value)} /></Campo>
          <Campo label="Hasta"><Input type="date" value={filtros.hasta} onChange={(e) => setFiltro('hasta', e.target.value)} /></Campo>
          <Campo label="Estado">
            <Select value={filtros.estado} onChange={(e) => setFiltro('estado', e.target.value)}>
              <option value="">Todos</option>
              <option value="borrador">Borrador</option>
              <option value="procesada">Procesada</option>
              <option value="anulada">Anulada</option>
            </Select>
          </Campo>
          <Campo label="Proveedor">
            <Select value={filtros.proveedor_id} onChange={(e) => setFiltro('proveedor_id', e.target.value)}>
              <option value="">Todos</option>
              {proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </Select>
          </Campo>
          <div className="flex gap-2">
            <Boton variante="primario" icono="reporte" onClick={cargar} cargando={cargando}>Generar</Boton>
            <Boton variante="advertencia" onClick={() => setFiltros({ desde: '', hasta: '', estado: '', proveedor_id: '' })}>Limpiar</Boton>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {kpis.map((k) => (
          <Card key={k.label} className="p-4">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block mb-1">{k.label}</span>
            <span className={`text-lg font-black ${k.color}`}>{k.valor}</span>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        <CardHeader title="Detalle de compras" description="Listado de compras según los filtros seleccionados." />
        <Tabla
          cargando={cargando}
          vacio={items.length === 0}
          colSpan={7}
          textoVacio="No hay compras para los filtros seleccionados"
          cabecera={<>
            <Th>Nº Compra</Th>
            <Th>Fecha</Th>
            <Th>Proveedor</Th>
            <Th>Factura</Th>
            <Th align="right">Ítems</Th>
            <Th align="right">Total</Th>
            <Th>Estado</Th>
          </>}
        >
          {items.map((c) => (
            <tr key={c.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
              <Td><span className="font-mono text-[10px] text-sky-500">{c.numero_compra}</span></Td>
              <Td>{c.fecha_compra || '—'}</Td>
              <Td><span className="font-semibold text-slate-900 dark:text-white">{c.proveedor_nombre}</span></Td>
              <Td>{c.factura_numero || '—'}</Td>
              <Td className="text-right">{Number(c.total_items || 0)}</Td>
              <Td className="text-right font-mono">{fmtUSD(c.total)}</Td>
              <Td><span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${estadoBadge(c.estado)}`}>{estadoLabel(c.estado)}</span></Td>
            </tr>
          ))}
        </Tabla>
      </Card>
    </div>
  );
}
