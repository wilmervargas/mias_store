import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api, imagenUrl } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useConfirm } from '../ui/ConfirmProvider';
import { useToast } from '../ui/ToastProvider';
import Boton from '../ui/Boton';
import Modal from '../ui/Modal';
import Icono from '../ui/Icono';
import { BarraFiltros, Buscador } from '../ui/BarraFiltros';
import { Campo, Input, Select } from '../ui/Campo';
import { Acciones, Tabla, Td, Th } from '../ui/Tabla';
import SelectorUbicacion from '../ui/SelectorUbicacion';
import { exportarExcel, exportarPDF } from '../../utils/reportes';
import { fmtNumero } from '../../utils/formato';
import { usePaginacion } from '../../hooks/usePaginacion';
import Paginacion from '../ui/Paginacion';

const fmtMoneda = (v) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return '—';
  return '$ ' + n.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const CrudInventario = () => {
  const confirmar = useConfirm();
  const toast = useToast();

  const [inventario, setInventario] = useState([]);
  const [almacenes, setAlmacenes] = useState([]);
  const [ubicacionesFiltro, setUbicacionesFiltro] = useState([]);
  const [filtros, setFiltros] = useState({ almacen: '', ubicacion: '', q: '', solo_con_stock: '1' });
  const [cargando, setCargando] = useState(true);

  const [ajuste, setAjuste] = useState(null);
  const [guardandoAjuste, setGuardandoAjuste] = useState(false);
  const [ubicacionesAjusteOrigen, setUbicacionesAjusteOrigen] = useState([]);
  const [ubicacionesAjusteDestino, setUbicacionesAjusteDestino] = useState([]);

  const qDebounced = useDebounce(filtros.q);

  useEffect(() => {
    api.get('almacenes').then((r) => setAlmacenes(r.datos || []));
  }, []);

  const cargar = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams();
    if (qDebounced) params.append('q', qDebounced);
    if (filtros.almacen !== '') params.append('almacen', filtros.almacen);
    if (filtros.ubicacion !== '') params.append('ubicacion', filtros.ubicacion);
    if (filtros.solo_con_stock !== '') params.append('solo_con_stock', filtros.solo_con_stock);

    const res = await api.get('inventario', params.toString());
    if (res.success) setInventario(res.datos || []);
    else toast.error(res.error || 'No se pudo cargar el inventario');
    setCargando(false);
  }, [qDebounced, filtros.almacen, filtros.ubicacion, filtros.solo_con_stock, toast]);

  useEffect(() => { cargar(); }, [cargar]);

  useEffect(() => {
    if (!filtros.almacen) { setUbicacionesFiltro([]); return; }
    let activo = true;
    api.get('ubicaciones', `almacen=${filtros.almacen}`).then((r) => {
      if (activo && r.success) setUbicacionesFiltro(r.datos || []);
    });
    return () => { activo = false; };
  }, [filtros.almacen]);

  useEffect(() => {
    if (!ajuste?.almacen_id) { setUbicacionesAjusteOrigen([]); return; }
    let activo = true;
    api.get('ubicaciones', `almacen=${ajuste.almacen_id}`).then((r) => {
      if (activo && r.success) setUbicacionesAjusteOrigen(r.datos || []);
    });
    return () => { activo = false; };
  }, [ajuste?.almacen_id]);

  useEffect(() => {
    if (!ajuste?.almacen_destino_id) { setUbicacionesAjusteDestino([]); return; }
    let activo = true;
    api.get('ubicaciones', `almacen=${ajuste.almacen_destino_id}`).then((r) => {
      if (activo && r.success) setUbicacionesAjusteDestino(r.datos || []);
    });
    return () => { activo = false; };
  }, [ajuste?.almacen_destino_id]);

  const abrirAjuste = (item) => {
    setAjuste({
      item,
      producto_id: String(item.producto_id || ''),
      almacen_id: String(item.almacen_id || ''),
      ubicacion_id: String(item.ubicacion_id || ''),
      almacen_destino_id: '',
      ubicacion_destino_id: '',
      tipo: 'entrada',
      concepto: 'compra',
      cantidad: 1,
      motivo: '',
    });
  };

  const guardarAjuste = async () => {
    if (!ajuste?.producto_id) return;
    const cantidad = Number(ajuste.cantidad);
    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      toast.dialogo({ titulo: 'Cantidad inválida', mensaje: 'Indica una cantidad mayor a 0 para registrar el ajuste.', tono: 'advertencia' });
      return;
    }
    if (!ajuste.almacen_id) {
      toast.dialogo({ titulo: 'Almacén requerido', mensaje: 'Selecciona el almacén para registrar el ajuste.', tono: 'advertencia' });
      return;
    }

    const concepto = ajuste.concepto || 'otro';
    const esTransferencia = ['transferencia', 'migracion'].includes(concepto);
    // En Inventario solo se modifican registros existentes del producto.
    ajuste.almacen_id = String(ajuste.item?.almacen_id || ajuste.almacen_id || '');
    ajuste.ubicacion_id = String(ajuste.item?.ubicacion_id || ajuste.ubicacion_id || '');
    if (esTransferencia && !ajuste.almacen_destino_id) {
      toast.dialogo({ titulo: 'Almacén destino requerido', mensaje: 'Selecciona el almacén destino para completar la transferencia.', tono: 'advertencia' });
      return;
    }
    if (esTransferencia) {
      if (String(ajuste.almacen_id) === String(ajuste.almacen_destino_id) && String(ajuste.ubicacion_id || '') === String(ajuste.ubicacion_destino_id || '')) {
        toast.dialogo({ titulo: 'Origen y destino iguales', mensaje: 'La ubicación de origen y destino no pueden ser la misma.', tono: 'advertencia' });
        return;
      }
    }

    let tipoMov = ajuste.tipo === 'entrada' ? 'entrada' : 'salida';
    if (ajuste.tipo === 'ajuste') tipoMov = 'ajuste';
    if (concepto === 'devolucion') tipoMov = 'entrada';
    if (concepto === 'merma') tipoMov = 'salida';
    if (concepto === 'transferencia') tipoMov = 'transferencia';
    if (concepto === 'migracion') tipoMov = 'migracion';

    const ok = await confirmar({
      titulo: 'Registrar ajuste de inventario',
      mensaje: `Se registrará un movimiento de tipo ${tipoMov.toUpperCase()} (${concepto}) por ${cantidad} unidad(es). Esto actualizará el stock y generará auditoría. ¿Deseas continuar?`,
      textoConfirmar: 'Sí, registrar ajuste',
      variante: 'peligro',
    });
    if (!ok) return;

    const payload = {
      tipo: tipoMov,
      producto_id: Number(ajuste.producto_id),
      cantidad,
      concepto,
      motivo: ajuste.motivo || concepto || '',
      referencia: 'Ajuste manual',
      solo_existentes: true,
    };
    if (['entrada', 'devolucion', 'ajuste'].includes(tipoMov)) {
      payload.almacen_destino_id = Number(ajuste.almacen_id);
      if (ajuste.ubicacion_id) payload.ubicacion_destino_id = Number(ajuste.ubicacion_id);
    } else if (['salida', 'venta', 'merma'].includes(tipoMov)) {
      payload.almacen_origen_id = Number(ajuste.almacen_id);
      if (ajuste.ubicacion_id) payload.ubicacion_origen_id = Number(ajuste.ubicacion_id);
    } else if (['transferencia', 'migracion'].includes(tipoMov)) {
      payload.almacen_origen_id = Number(ajuste.almacen_id);
      if (ajuste.ubicacion_id) payload.ubicacion_origen_id = Number(ajuste.ubicacion_id);
      payload.almacen_destino_id = Number(ajuste.almacen_destino_id);
      if (ajuste.ubicacion_destino_id) payload.ubicacion_destino_id = Number(ajuste.ubicacion_destino_id);
    }

    setGuardandoAjuste(true);
    const res = await api.post('inventario/movimientos', payload);
    setGuardandoAjuste(false);
    if (!res.success) {
      toast.dialogo({ titulo: 'No se pudo registrar el ajuste', mensaje: res.error || res.message || 'Ocurrió un error al registrar el ajuste de inventario.', tono: 'error' });
      return;
    }

    toast.exito('Movimiento registrado correctamente');
    setAjuste(null);
    cargar();
  };

  const limpiar = () => setFiltros({ almacen: '', ubicacion: '', q: '', solo_con_stock: '1' });
  const hayFiltros = filtros.q !== '' || filtros.almacen !== '' || filtros.ubicacion !== '' || filtros.solo_con_stock !== '1';

  const grupos = useMemo(() => {
    const acc = {};
    for (const item of inventario) {
      const key = String(item.producto_cabecera_id || item.codigo_producto || item.sku_base || item.producto_id);
      if (!acc[key]) {
        acc[key] = {
          key,
          producto: item.producto,
          sku_base: item.sku_base,
          codigo_producto: item.codigo_producto,
          descripcion: item.descripcion,
          imagen: item.imagen,
          categoria: item.categoria,
          marca: item.marca,
          unidad: item.unidad,
          stock_total: item.stock_total,
          costo: item.costo,
          precio: item.precio,
          filas: [],
        };
      }
      acc[key].filas.push(item);
    }
    return Object.values(acc);
  }, [inventario]);

  const totalStock = useMemo(() => inventario.reduce((acc, item) => acc + (Number(item.cantidad) || 0), 0), [inventario]);

  const exportar = (tipo) => {
    const cols = [
      { header: 'Código', valor: (r) => r.codigo_producto || r.sku_base || '' },
      { header: 'SKU', valor: (r) => r.sku_base || '' },
      { header: 'Producto', valor: (r) => r.producto || '' },
      { header: 'Descripción', valor: (r) => r.descripcion || '' },
      { header: 'Categoría', valor: (r) => r.categoria || '' },
      { header: 'Marca', valor: (r) => r.marca || '' },
      { header: 'Color', valor: (r) => r.color_nombre || '' },
      { header: 'Talla', valor: (r) => r.talla_nombre || '' },
      { header: 'Almacén', valor: (r) => r.almacen_codigo || '' },
      { header: 'Ubicación', valor: (r) => r.ruta_nombre || r.ruta || '' },
      { header: 'Tipo', valor: (r) => r.tipo_ubicacion || '' },
      { header: 'Cantidad', valor: (r) => r.cantidad },
      { header: 'Stock total', valor: (r) => r.stock_total ?? '' },
      { header: 'Costo', valor: (r) => r.costo ?? '' },
      { header: 'Precio', valor: (r) => r.precio ?? '' },
    ];
    const filtrosRep = [];
    if (filtros.q) filtrosRep.push({ label: 'Búsqueda', value: filtros.q });
    if (filtros.almacen) filtrosRep.push({ label: 'Almacén', value: almacenes.find((a) => String(a.id) === String(filtros.almacen))?.codigo || filtros.almacen });
    if (filtros.ubicacion) filtrosRep.push({ label: 'Ubicación', value: ubicacionesFiltro.find((u) => String(u.id) === String(filtros.ubicacion))?.ruta_nombre || filtros.ubicacion });
    filtrosRep.push({ label: 'Solo con stock', value: filtros.solo_con_stock === '1' ? 'Sí' : 'No' });
    if (tipo === 'excel') exportarExcel({ nombre: 'reporte_inventario', hoja: 'Inventario', columnas: cols, filas: inventario });
    else exportarPDF({ nombre: 'reporte_inventario', titulo: 'Reporte de Inventario', filtros: filtrosRep, columnas: cols, filas: inventario, orientacion: 'landscape' });
  };

  const esTransferencia = ['transferencia', 'migracion'].includes(ajuste?.concepto);

  const resetKeyPaginacion = JSON.stringify({ qDebounced, almacen: filtros.almacen, ubicacion: filtros.ubicacion, solo_con_stock: filtros.solo_con_stock });
  const { pagina, setPagina, totalPaginas, itemsPagina, total, desde, hasta, porPagina } = usePaginacion(grupos, 50, resetKeyPaginacion);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Inventario por ubicación</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-300 px-2.5 py-1 text-[10px] font-bold">
              Stock total: {fmtNumero(totalStock)}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Stock real distribuido por almacén y ubicación física, con ajustes y trazabilidad.</p>
        </div>
        <div className="flex items-center gap-2">
          <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
          <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
        </div>
      </div>

      <BarraFiltros total={inventario.length} etiqueta="registros de inventario" onLimpiar={limpiar} puedeLimpiar={hayFiltros}>
        <Buscador valor={filtros.q} onChange={(q) => setFiltros({ ...filtros, q })} placeholder="Buscar producto, SKU, código, color, talla..." className="col-span-2 md:w-72" />
        <Select value={filtros.almacen} onChange={(e) => setFiltros({ ...filtros, almacen: e.target.value, ubicacion: '' })} className="md:w-52">
          <option value="">Todos los almacenes</option>
          {almacenes.map((a) => <option key={a.id} value={a.id}>{a.codigo} · {a.nombre}</option>)}
        </Select>
        <SelectorUbicacion
          ubicaciones={ubicacionesFiltro}
          value={filtros.ubicacion}
          onChange={(e) => setFiltros({ ...filtros, ubicacion: e.target.value })}
          vacio={filtros.almacen ? 'Todas las ubicaciones' : 'Elige un almacén primero'}
          disabled={!filtros.almacen}
          className="md:w-64"
        />
        <button
          type="button"
          onClick={() => setFiltros({ ...filtros, solo_con_stock: filtros.solo_con_stock === '1' ? '' : '1' })}
          className={`inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-[11px] font-bold transition border ${
            filtros.solo_con_stock === '1'
              ? 'bg-sky-600 text-white shadow-sm border-sky-600'
              : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${filtros.solo_con_stock === '1' ? 'bg-white' : 'bg-sky-500'}`} />
          Solo con stock
        </button>
      </BarraFiltros>

      <Tabla
        colSpan={7}
        cargando={cargando}
        vacio={inventario.length === 0}
        textoVacio="Sin registros de inventario para los filtros seleccionados."
        cabecera={
          <>
            <Th>Imagen</Th>
            <Th>SKU / Código</Th>
            <Th>Producto / Descripción</Th>
            <Th>Categoría / Marca</Th>
            <Th align="right">Stock total / Actual</Th>
            <Th align="right">Precio / Costo</Th>
            <Th>Ubicaciones / Acciones</Th>
          </>
        }
      >
        {itemsPagina.map((g) => (
          <React.Fragment key={`g-${g.key}`}>
            <tr className="bg-slate-100/80 dark:bg-slate-800/60 border-y border-slate-200 dark:border-slate-700">
              <td className="px-3 py-2">
                {g.imagen ? (
                  <img src={imagenUrl(g.imagen)} alt={g.producto || 'Producto'} className="h-12 w-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 bg-white" />
                ) : (
                  <div className="h-12 w-12 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 grid place-items-center text-[10px] text-slate-400">N/A</div>
                )}
              </td>
              <td className="px-3 py-2">
                <div className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold inline-block">{g.codigo_producto || g.sku_base || '—'}</div>
                <div className="text-[10px] text-slate-500 mt-1">SKU: {g.sku_base || '—'}</div>
              </td>
              <td className="px-3 py-2">
                <div className="font-black text-xs text-slate-900 dark:text-white">{g.producto || 'Producto no encontrado'}</div>
                {g.descripcion ? <div className="text-[10px] text-slate-500 max-w-[320px] truncate" title={g.descripcion}>{g.descripcion}</div> : null}
              </td>
              <td className="px-3 py-2 text-[11px] text-slate-600 dark:text-slate-300">
                <div>{g.categoria || '—'}</div>
                <div className="text-[10px] text-slate-500">{g.marca || '—'}</div>
              </td>
              <td className="px-3 py-2 text-right">
                <div className="font-black text-slate-900 dark:text-white">{fmtNumero(g.filas.reduce((a, f) => a + (Number(f.cantidad) || 0), 0))}</div>
                <div className="text-[10px] text-slate-500">Stock total</div>
              </td>
              <td className="px-3 py-2 text-right text-[11px]">
                <div className="font-bold text-slate-900 dark:text-white">{fmtMoneda(g.precio)}</div>
                <div className="text-[10px] text-slate-500">Costo: {fmtMoneda(g.costo)}</div>
              </td>
              <td className="px-3 py-2">
                <div className="text-[10px] text-slate-500">{g.filas.length} ubicación(es)</div>
              </td>
            </tr>
            {g.filas.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                <td className="px-3 py-2" />
                <td className="px-3 py-2 text-[10px] text-slate-500">
                  {(item.color_nombre || item.talla_nombre) ? (
                    <span className="inline-flex items-center gap-1 flex-wrap">
                      {item.color_nombre ? <span className="inline-flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-full border border-slate-300 dark:border-slate-600" style={{ background: item.color_hex || '#d1d5db' }} />{item.color_nombre}</span> : null}
                      {item.color_nombre && item.talla_nombre ? <span>·</span> : null}
                      {item.talla_nombre ? <span>{item.talla_nombre}</span> : null}
                    </span>
                  ) : '—'}
                </td>
                <td className="px-3 py-2">
                  <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">{item.almacen_codigo} {item.almacen ? <span className="text-slate-500 text-[10px]">{item.almacen}</span> : null}</div>
                  <div className="text-[10px] text-slate-500">{item.ruta_nombre || item.ruta || item.ubicacion_codigo || '—'}</div>
                </td>
                <td className="px-3 py-2 text-[10px] text-slate-500">{item.tipo_ubicacion || '—'}{item.lote ? ` · Lote: ${item.lote}` : ''}{item.fecha_vencimiento ? ` · Vence: ${item.fecha_vencimiento}` : ''}</td>
                <td className="px-3 py-2 text-right">
                  <div className={`font-bold ${Number(item.cantidad) === 0 ? 'text-rose-400' : 'text-slate-900 dark:text-white'}`}>{fmtNumero(item.cantidad)}</div>
                  <div className="text-[10px] text-slate-500">Stock actual</div>
                </td>
                <td className="px-3 py-2 text-right text-[11px]">
                  <div className="font-semibold text-slate-900 dark:text-white">{fmtMoneda(item.precio)}</div>
                  <div className="text-[10px] text-slate-500">Costo: {fmtMoneda(item.costo)}</div>
                </td>
                <td className="px-3 py-2">
                  <Acciones>
                    <Boton tamano="sm" variante="neutral" icono="movimiento" onClick={() => abrirAjuste(item)} title="Registrar movimiento" aria-label="Registrar movimiento"></Boton>
                  </Acciones>
                </td>
              </tr>
            ))}
          </React.Fragment>
        ))}
      </Tabla>
      <Paginacion pagina={pagina} totalPaginas={totalPaginas} total={total} desde={desde} hasta={hasta} porPagina={porPagina} onChange={setPagina} />

      {ajuste && (
        <Modal
          titulo="Registrar ajuste de inventario"
          subtitulo={`${ajuste.item?.codigo_producto || ajuste.item?.sku_base || '—'} · ${ajuste.item?.producto || ''}`}
          icono="movimiento"
          tono="info"
          onClose={() => setAjuste(null)}
          maxW="max-w-3xl"
          footer={
            <>
              <Boton variante="neutral" onClick={() => setAjuste(null)}>Cancelar</Boton>
              <Boton type="button" variante="exito" icono="guardar" cargando={guardandoAjuste} onClick={guardarAjuste}>Registrar movimiento</Boton>
            </>
          }
        >
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px]">
                <div>
                  <p className="text-slate-500">Producto</p>
                  <p className="font-bold text-slate-900 dark:text-white">{ajuste.item?.producto || '—'}</p>
                  <p className="font-mono text-[10px] text-sky-600 dark:text-sky-400">{ajuste.item?.codigo_producto || ajuste.item?.sku_base || '—'}</p>
                </div>
                <div>
                  <p className="text-slate-500">Ubicación actual</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{ajuste.item?.almacen_codigo || '—'} {ajuste.item?.almacen ? `· ${ajuste.item?.almacen}` : ''}</p>
                  <p className="text-[10px] text-slate-500">{ajuste.item?.ruta_nombre || ajuste.item?.ruta || ajuste.item?.ubicacion_codigo || '—'}</p>
                </div>
                <div>
                  <p className="text-slate-500">Stock actual</p>
                  <p className="text-lg font-black text-slate-900 dark:text-white">{fmtNumero(ajuste.item?.cantidad ?? 0)}</p>
                  {(ajuste.item?.color_nombre || ajuste.item?.talla_nombre) ? (
                    <p className="text-[10px] text-slate-500 inline-flex items-center gap-1 flex-wrap">
                      {ajuste.item?.color_nombre ? <span className="inline-flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-full border border-slate-300 dark:border-slate-600" style={{ background: ajuste.item?.color_hex || '#d1d5db' }} />{ajuste.item.color_nombre}</span> : null}
                      {ajuste.item?.color_nombre && ajuste.item?.talla_nombre ? <span>·</span> : null}
                      {ajuste.item?.talla_nombre ? <span>{ajuste.item.talla_nombre}</span> : null}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Campo label="Tipo" required>
                <Select value={ajuste.tipo} onChange={(e) => {
                  const tipo = e.target.value;
                  const concepto = tipo === 'entrada' ? 'compra' : tipo === 'salida' ? 'venta' : tipo === 'ajuste' ? 'ajuste' : 'otro';
                  setAjuste((p) => ({ ...p, tipo, concepto }));
                }}>
                  <option value="entrada">Entrada</option>
                  <option value="salida">Salida</option>
                  <option value="ajuste">Ajuste</option>
                </Select>
              </Campo>
              <Campo label="Concepto" required>
                <Select value={ajuste.concepto} onChange={(e) => {
                  const concepto = e.target.value;
                  setAjuste((p) => {
                    const next = { ...p, concepto };
                    if (['transferencia', 'migracion'].includes(concepto)) {
                      next.almacen_id = String(p.item?.almacen_id || '');
                      next.ubicacion_id = String(p.item?.ubicacion_id || '');
                      next.almacen_destino_id = next.almacen_destino_id || '';
                      next.ubicacion_destino_id = next.ubicacion_destino_id || '';
                    }
                    return next;
                  });
                }}>
                  {ajuste.tipo === 'entrada' ? (
                    <>
                      <option value="compra">Compra</option>
                      <option value="devolucion">Devolución</option>
                      <option value="otro">Otro</option>
                    </>
                  ) : ajuste.tipo === 'salida' ? (
                    <>
                      <option value="venta">Venta</option>
                      <option value="merma">Merma</option>
                      <option value="danado">Dañado</option>
                      <option value="extravio">Extravío</option>
                      <option value="robo">Robo</option>
                      <option value="otro">Otro</option>
                    </>
                  ) : (
                    <>
                      <option value="ajuste">Ajuste de inventario</option>
                      <option value="conteo">Conteo físico</option>
                    </>
                  )}
                </Select>
              </Campo>

              <Campo label={esTransferencia ? 'Almacén origen' : 'Almacén / Registro'} required hint="Bloqueado: en Inventario solo se modifican registros existentes.">
                <Select value={ajuste.almacen_id} disabled onChange={(e) => setAjuste((p) => ({ ...p, almacen_id: e.target.value, ubicacion_id: '' }))}>
                  <option value="">Selecciona...</option>
                  {almacenes.map((a) => <option key={a.id} value={a.id}>{a.codigo} - {a.nombre}</option>)}
                </Select>
              </Campo>
              <Campo label={esTransferencia ? 'Ubicación origen' : 'Ubicación / Registro'} hint="Bloqueada para modificar solo el registro seleccionado.">
                <SelectorUbicacion
                  ubicaciones={ubicacionesAjusteOrigen}
                  value={ajuste.ubicacion_id}
                  onChange={(e) => setAjuste((p) => ({ ...p, ubicacion_id: e.target.value }))}
                  vacio="Automática"
                  mostrarStock
                  disabled
                />
              </Campo>

                                          {esTransferencia && (() => {
                const grupo = grupos.find((g) => g.filas.some((f) => String(f.id) === String(ajuste.item?.id)));
                const destinos = (grupo?.filas || []).filter((f) => String(f.id) !== String(ajuste.item?.id));
                const destinoSel = `${ajuste.almacen_destino_id || ''}:${ajuste.ubicacion_destino_id || ''}`;
                return (
                  <Campo label="Registro destino (mismo producto)" required hint="Solo se permiten intercambios entre registros existentes del mismo producto principal. No se crean registros nuevos.">
                    <Select
                      value={destinoSel === ':' ? '' : destinoSel}
                      onChange={(e) => {
                        const [alm, ubi] = String(e.target.value || '').split(':');
                        setAjuste((p) => ({ ...p, almacen_destino_id: alm || '', ubicacion_destino_id: ubi || '' }));
                      }}
                    >
                      <option value="">Selecciona un registro existente...</option>
                      {destinos.map((f) => (
                        <option key={f.id} value={`${f.almacen_id}:${f.ubicacion_id}`}>
                          {(f.almacen_codigo || f.almacen || 'Almacén')} · {(f.ruta_nombre || f.ruta || f.ubicacion_codigo || 'Ubicación')} · Stock: {fmtNumero(f.cantidad)}
                        </option>
                      ))}
                    </Select>
                    {destinos.length === 0 ? (
                      <p className="text-[10px] text-amber-600 mt-1">No hay otros registros existentes de este producto para transferir/migrar.</p>
                    ) : null}
                  </Campo>
                );
              })()}

              <Campo label={ajuste.tipo === 'ajuste' ? 'Nueva cantidad' : 'Cantidad'} required>
                <Input type="number" min="1" value={ajuste.cantidad} onChange={(e) => setAjuste((p) => ({ ...p, cantidad: e.target.value }))} />
              </Campo>
              <Campo label="Motivo / referencia interna">
                <Input value={ajuste.motivo} onChange={(e) => setAjuste((p) => ({ ...p, motivo: e.target.value }))} placeholder="Detalle del ajuste" />
              </Campo>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
              <span className="font-bold">Nota:</span> para <b>transferencia</b> o <b>migración</b>, el origen queda bloqueado al registro seleccionado para evitar movimientos desde una ubicación incorrecta.
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default CrudInventario;