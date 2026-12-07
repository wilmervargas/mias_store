import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { api, imagenUrl } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useConfirm } from '../ui/ConfirmProvider';
import { useToast } from '../ui/ToastProvider';
import ModalProducto from './ModalProducto';
import ModalPresentacion from './ModalPresentacion';
import ModalVerProducto from './ModalVerProducto';
import Boton from '../ui/Boton';
import PageHeader from '../ui/PageHeader';
import Icono from '../ui/Icono';
import { BarraFiltros, Buscador } from '../ui/BarraFiltros';
import { Input, Select } from '../ui/Campo';
import { Acciones, BadgeEstado, Tabla, Td, Th } from '../ui/Tabla';
import { exportarExcel, exportarPDF } from '../../utils/reportes';
import { usePaginacion } from '../../hooks/usePaginacion';
import Paginacion from '../ui/Paginacion';

const filtrosIniciales = {
  q: '',
  idcategoria: '',
  idmarca: '',
  idcolor: '',
  idtalla: '',
  almacen: '',
  precioMin: '',
  precioMax: '',
  stockMin: '',
  solo_agotados: '',
  estatus: '',
};

// Filtro de color con la bolita del color al lado de cada nombre.
const FiltroColor = ({ colores, value, onChange }) => {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef(null);
  const seleccionado = colores.find((c) => String(c.id) === String(value));

  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => { if (ref.current && !ref.current.contains(e.target)) setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    return () => document.removeEventListener('mousedown', fuera);
  }, [abierto]);

  return (
    <div className="relative w-full md:w-40" ref={ref}>
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        className="w-full inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs text-slate-900 shadow-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/20"
      >
        <span className="inline-block w-3.5 h-3.5 min-w-[14px] min-h-[14px] rounded-full border border-slate-300 dark:border-slate-600 shrink-0" style={{ backgroundColor: seleccionado?.codigo_hex || '#d1d5db' }} />
        <span className="flex-1 text-left truncate">{seleccionado?.nombre || 'Color'}</span>
        <Icono nombre="chevronAbajo" className={`w-3.5 h-3.5 text-slate-400 transition ${abierto ? 'rotate-180' : ''}`} />
      </button>
      {abierto && (
        <div className="absolute z-50 mt-1 w-full max-h-56 overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-700 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => { onChange(''); setAbierto(false); }}
            className={`w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-left hover:bg-slate-50 dark:hover:bg-slate-800 ${!value ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-200'}`}
          >
            <span className="inline-block w-3.5 h-3.5 min-w-[14px] min-h-[14px] rounded-full border border-slate-300 bg-slate-100 dark:border-slate-600 dark:bg-slate-700 shrink-0" />
            <span className="truncate">Todos los colores</span>
          </button>
          {colores.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => { onChange(String(c.id)); setAbierto(false); }}
              className={`w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-left hover:bg-slate-50 dark:hover:bg-slate-800 ${String(value) === String(c.id) ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-200'}`}
            >
              <span className="inline-block w-3.5 h-3.5 min-w-[14px] min-h-[14px] rounded-full border border-slate-300 dark:border-slate-600 shrink-0" style={{ backgroundColor: c.codigo_hex || '#d1d5db' }} />
              <span className="truncate">{c.nombre}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const CrudProductos = () => {
  const confirmar = useConfirm();
  const toast = useToast();

  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [colores, setColores] = useState([]);
  const [tallas, setTallas] = useState([]);
  const [almacenes, setAlmacenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoEditar, setProductoEditar] = useState(null);
  const [presentacionEditar, setPresentacionEditar] = useState(null);
  const [productoVer, setProductoVer] = useState(null);
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [detalles, setDetalles] = useState({});

  const qDebounced = useDebounce(filtros.q);
  const resetKeyPaginacion = JSON.stringify({ qDebounced, filtros });
  const { pagina, setPagina, totalPaginas, itemsPagina, total, desde, hasta, porPagina } = usePaginacion(productos, 50, resetKeyPaginacion);

  useEffect(() => {
    api.get('categorias').then((r) => setCategorias(r.datos || []));
    api.get('marcas').then((r) => setMarcas(r.datos || []));
    api.get('colores').then((r) => setColores(r.datos || []));
    api.get('tallas').then((r) => setTallas(r.datos || []));
    api.get('almacenes').then((r) => setAlmacenes(r.datos || []));
  }, []);

  const cargarProductos = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams({ todos: '1', agrupado: '1', con_filas: '1' });
    if (qDebounced) params.append('q', qDebounced);
    if (filtros.idcategoria) params.append('idcategoria', filtros.idcategoria);
    if (filtros.idmarca) params.append('idmarca', filtros.idmarca);
    if (filtros.idcolor) params.append('idcolor', filtros.idcolor);
    if (filtros.idtalla) params.append('idtalla', filtros.idtalla);
    if (filtros.almacen) params.append('almacen', filtros.almacen);
    if (filtros.precioMin) params.append('precioMin', filtros.precioMin);
    if (filtros.precioMax) params.append('precioMax', filtros.precioMax);
    if (filtros.stockMin) params.append('stockMin', filtros.stockMin);
    if (filtros.solo_agotados) params.append('solo_agotados', filtros.solo_agotados);
    if (filtros.estatus) params.append('estatus', filtros.estatus);

    const res = await api.get('productos', params.toString());
    if (res.success) {
      const lista = res.datos || [];
      setProductos(lista);
      // Las presentaciones vienen incluidas en el listado agrupado (sin N+1).
      const entradas = lista.map((p) => {
        let filas = Array.isArray(p.filas) ? p.filas : [];
        if (filtros.idcolor) filas = filas.filter((f) => String(f.idcolor) === String(filtros.idcolor));
        if (filtros.idtalla) filas = filas.filter((f) => String(f.idtalla) === String(filtros.idtalla));
        if (filtros.almacen) filas = filas.filter((f) => (f.stock_por_almacen || []).some((a) => String(a.almacen_id) === String(filtros.almacen)));
        return [p.id, filas];
      });
      setDetalles(Object.fromEntries(entradas));
    } else {
      toast.error(res.error || 'No se pudieron cargar los productos');
    }
    setCargando(false);
  }, [
    qDebounced,
    filtros.idcategoria,
    filtros.idmarca,
    filtros.idcolor,
    filtros.idtalla,
    filtros.almacen,
    filtros.precioMin,
    filtros.precioMax,
    filtros.stockMin,
    filtros.solo_agotados,
    filtros.estatus,
    toast,
  ]);

  useEffect(() => { cargarProductos(); }, [cargarProductos]);

  const abrirEditar = async (producto) => {
    const res = await api.get(`productos/${producto.id}`);
    setProductoEditar(res.success ? res.datos : producto);
    setModalAbierto(true);
  };

  const onGuardadoProducto = async () => {
    setModalAbierto(false);
    cargarProductos();
  };

  const abrirEditarPresentacion = (producto, fila, almacen) => {
    setPresentacionEditar({
      producto,
      fila,
      almacen,
    });
  };

  const onGuardadoPresentacion = () => {
    setPresentacionEditar(null);
    cargarProductos();
  };

  const desactivar = async (producto) => {
    const stock = Number(producto.stock_total ?? producto.stock ?? 0);
    const ok = await confirmar({
      titulo: 'Desactivar producto',
      mensaje: `¿Deseas desactivar "${producto.nombre}"?`,
      variante: 'advertencia',
      textoConfirmar: 'Sí, desactivar',
      detalle: [
        `SKU: ${producto.codigo_producto || producto.sku_base}`,
        `${stock} unidad(es) en stock.`,
        'Dejará de mostrarse en la tienda y podrás reactivarlo.',
      ],
    });
    if (!ok) return;

    const res = await api.delete('productos', producto.id);
    if (!res.success) {
      toast.error(res.error || 'No se pudo desactivar el producto');
      return;
    }
    toast.exito('Producto desactivado');
    cargarProductos();
  };

  const cambiarEstadoPresentacion = async (producto, fila, activar) => {
    const ok = await confirmar({
      titulo: activar ? 'Reactivar presentación' : 'Desactivar presentación',
      mensaje: `¿Deseas ${activar ? 'reactivar' : 'desactivar'} el SKU "${fila.sku_base || fila.codigo_detalle || fila.id}"?`,
      variante: activar ? 'exito' : 'advertencia',
      textoConfirmar: activar ? 'Sí, reactivar' : 'Sí, desactivar',
      detalle: [
        `Producto: ${producto.nombre}`,
        `Stock actual: ${Number(fila.stock || 0)} unidad(es).`,
        activar
          ? 'Volverá a estar disponible para la venta.'
          : 'Dejará de estar disponible, pero conservará su inventario.',
      ],
    });
    if (!ok) return;

    const res = await api.put('productos', fila.id, { idestatus: activar ? 1 : 2 });
    if (!res.success) {
      toast.error(res.error || 'No se pudo actualizar la presentación');
      return;
    }
    toast.exito(activar ? 'Presentación reactivada' : 'Presentación desactivada');
    cargarProductos();
  };

  const eliminarPresentacion = async (producto, fila, almacen) => {
    const stock = Number(fila.stock || 0);
    if (stock > 0) {
      toast.error(`No se puede eliminar: la presentación tiene ${stock} unidad(es) en stock. Ajusta el stock a cero primero.`);
      return;
    }

    const almacenes = (fila.stock_por_almacen || [])
      .map((a) => `${a.codigo} · ${a.almacen}`)
      .join(', ');

    const ok = await confirmar({
      titulo: 'Eliminar presentación definitivamente',
      mensaje: `Se eliminará el SKU "${fila.sku_base || fila.codigo_detalle || fila.id}" de "${producto.nombre}".`,
      variante: 'peligro',
      textoConfirmar: 'Sí, eliminar',
      detalle: [
        almacenes ? `Almacén(es): ${almacenes}.` : `Almacén: ${almacen?.codigo || 'sin asignar'}.`,
        'Solo se permite porque no tiene stock en inventario.',
        'No se puede deshacer.',
      ],
      checkLabel: 'Entiendo que esta presentación se eliminará de forma permanente.',
    });
    if (!ok) return;

    const res = await api.delete('productos', fila.id, 'fisico=1');
    if (!res.success) {
      toast.error(res.error || 'No se pudo eliminar la presentación');
      return;
    }
    toast.exito('Presentación eliminada definitivamente');
    cargarProductos();
  };

  const reactivar = async (producto) => {
    const ok = await confirmar({
      titulo: 'Reactivar producto',
      mensaje: `¿Deseas reactivar "${producto.nombre}"?`,
      variante: 'exito',
      textoConfirmar: 'Sí, reactivar',
    });
    if (!ok) return;

    const res = await api.put('productos', producto.id, { idestatus: 1 });
    if (!res.success) {
      toast.error(res.error || 'No se pudo reactivar el producto');
      return;
    }
    toast.exito('Producto reactivado');
    cargarProductos();
  };

  const eliminar = async (producto) => {
    const totalFilas = Number(producto.total_filas ?? 0);
    const stock = Number(producto.stock_total ?? producto.stock ?? 0);
    const esBase = Number(producto.es_base) === 1;

    if (esBase && totalFilas > 0) {
      toast.error(`No se puede eliminar el producto principal: tiene ${totalFilas} presentación(es) vinculada(s). Elimina o desvincula primero las presentaciones.`);
      return;
    }
    if (stock > 0) {
      toast.error(`No se puede eliminar: el producto tiene ${stock} unidad(es) en inventario. Ajusta el stock a cero primero.`);
      return;
    }

    const ok = await confirmar({
      titulo: 'Eliminar producto definitivamente',
      mensaje: `Esta acción eliminará "${producto.nombre}" y todo su historial relacionado de forma permanente.`,
      variante: 'peligro',
      textoConfirmar: 'Sí, eliminar',
      detalle: [
        `SKU: ${producto.codigo_producto || producto.sku_base}`,
        'No tiene presentaciones vinculadas ni stock pendiente.',
        'También se eliminarán su inventario, movimientos e ítems de pedidos/carritos.',
        'No se puede deshacer.',
      ],
      checkLabel: 'Entiendo que se eliminará el producto y todo su historial. Esta acción es permanente.',
    });
    if (!ok) return;

    const res = await api.delete('productos', producto.id, 'fisico=1');
    if (!res.success) {
      toast.error(res.error || 'No se pudo eliminar el producto');
      return;
    }
    toast.exito('Producto eliminado definitivamente');
    cargarProductos();
  };

  const limpiar = () => setFiltros(filtrosIniciales);
  const hayFiltros = Object.values(filtros).some((v) => v !== '');

  const exportar = (tipo) => {
    // Reporte agrupado: los datos del producto (registro encabezado) se
    // muestran una sola vez y debajo se despliega su stock por presentacion,
    // almacen y ubicacion fisica.
    const filas = [];

    productos.forEach((producto) => {
      const codigoBase = producto.codigo_producto || producto.sku_base || '';
      const estatus = Number(producto.idestatus) === 1 ? 'Activo' : 'Inactivo';
      const costoBase = Number(producto.costo ?? producto.costo_min ?? 0);
      const precioBase = Number(producto.precio ?? producto.precio_min ?? 0);
      const unidadBase = producto.unidad_abreviatura || producto.unidad_medida || '';
      const detalle = detalles[producto.id] || [];

      // Filas de detalle (sin repetir los datos del encabezado).
      const detalleFilas = [];

      if (detalle.length === 0) {
        detalleFilas.push({
          color: producto.colores || '',
          talla: producto.tallas || '',
          almacen: producto.almacenes_codigo || '',
          ubicacion: '',
          stock: Number(producto.stock_total ?? producto.stock ?? 0),
          unidades: unidadBase,
          costo: costoBase,
          precio: precioBase,
        });
      } else {
        detalle.forEach((fila) => {
          const unidades = fila.unidad_medida || unidadBase;
          const ubicaciones = Array.isArray(fila.ubicaciones) ? fila.ubicaciones : [];
          const porAlmacen = Array.isArray(fila.stock_por_almacen) ? fila.stock_por_almacen : [];

          if (ubicaciones.length > 0) {
            ubicaciones.forEach((u) => {
              detalleFilas.push({
                color: fila.color || '',
                talla: fila.talla || '',
                almacen: u.almacen || u.almacen_codigo || '',
                ubicacion: u.ruta_nombre || u.ruta || u.ubicacion_codigo || '',
                stock: Number(u.cantidad || 0),
                unidades,
                costo: Number(fila.costo ?? 0),
                precio: Number(fila.precio ?? 0),
              });
            });
          } else if (porAlmacen.length > 0) {
            porAlmacen.forEach((a) => {
              detalleFilas.push({
                color: fila.color || '',
                talla: fila.talla || '',
                almacen: a.almacen || a.codigo || '',
                ubicacion: 'Sin ubicación',
                stock: Number(a.stock || 0),
                unidades,
                costo: Number(fila.costo ?? 0),
                precio: Number(fila.precio ?? 0),
              });
            });
          } else {
            detalleFilas.push({
              color: fila.color || '',
              talla: fila.talla || '',
              almacen: '',
              ubicacion: 'Sin ubicación',
              stock: Number(fila.stock || 0),
              unidades,
              costo: Number(fila.costo ?? 0),
              precio: Number(fila.precio ?? 0),
            });
          }
        });
      }

      const stockTotal = detalleFilas.reduce((acc, f) => acc + Number(f.stock || 0), 0);

      detalleFilas.forEach((f, idx) => {
        const encabezado = idx === 0;
        filas.push({
          codigo: encabezado ? codigoBase : '',
          producto: encabezado ? (producto.nombre || '') : '',
          categoria: encabezado ? (producto.categoria || '') : '',
          subcategoria: encabezado ? (producto.subcategoria || '') : '',
          marca: encabezado ? (producto.marca || '') : '',
          modelo: encabezado ? (producto.modelo || '') : '',
          costo: encabezado ? costoBase : '',
          precio: encabezado ? precioBase : '',
          precio_detalle: f.precio ?? '',
          color: f.color,
          talla: f.talla,
          almacen: f.almacen,
          ubicacion: f.ubicacion,
          stock: f.stock,
          stock_total: encabezado ? stockTotal : '',
          unidades: f.unidades,
          estatus: encabezado ? estatus : '',
        });
      });
    });

    const cols = [
      { header: 'Código', valor: (r) => r.codigo || '' },
      { header: 'Producto', valor: (r) => r.producto || '' },
      { header: 'Categoría', valor: (r) => r.categoria || '' },
      { header: 'Subcategoría', valor: (r) => r.subcategoria || '' },
      { header: 'Marca', valor: (r) => r.marca || '' },
      { header: 'Modelo', valor: (r) => r.modelo || '' },
      { header: 'Stock total', valor: (r) => r.stock_total },
      { header: 'Estatus', valor: (r) => r.estatus || '' },
      { header: 'Costo', valor: (r) => r.costo },
      { header: 'Precio', valor: (r) => r.precio },
      { header: 'Precio Det.', valor: (r) => r.precio_detalle },
      { header: 'Almacén', valor: (r) => r.almacen || '' },
      { header: 'Ubicación', valor: (r) => r.ubicacion || '' },
      { header: 'Color', valor: (r) => r.color || '' },
      { header: 'Talla/Medida', valor: (r) => r.talla || '' },
      { header: 'Stock', valor: (r) => r.stock },
      { header: 'Unidades', valor: (r) => r.unidades || '' },
    ];
    const filtrosRep = [];
    if (filtros.q) filtrosRep.push({ label: 'Búsqueda', value: filtros.q });
    if (filtros.idcategoria) filtrosRep.push({ label: 'Categoría', value: categorias.find((c) => String(c.id) === String(filtros.idcategoria))?.nombre || filtros.idcategoria });
    if (filtros.idmarca) filtrosRep.push({ label: 'Marca', value: marcas.find((m) => String(m.id) === String(filtros.idmarca))?.nombre || filtros.idmarca });
    if (filtros.idcolor) filtrosRep.push({ label: 'Color', value: colores.find((c) => String(c.id) === String(filtros.idcolor))?.nombre || filtros.idcolor });
    if (filtros.idtalla) filtrosRep.push({ label: 'Talla/Medida', value: tallas.find((t) => String(t.id) === String(filtros.idtalla))?.nombre || filtros.idtalla });
    if (filtros.almacen) filtrosRep.push({ label: 'Almacén', value: almacenes.find((a) => String(a.id) === String(filtros.almacen))?.nombre || filtros.almacen });
    if (filtros.estatus !== '') filtrosRep.push({ label: 'Estatus', value: filtros.estatus === '1' ? 'Activo' : 'Inactivo' });

    const opciones = {
      nombre: 'reporte_productos',
      titulo: 'Reporte de Productos',
      filtros: filtrosRep,
      columnas: cols,
      filas,
      orientacion: 'landscape',
    };
    if (tipo === 'excel') exportarExcel({ ...opciones, hoja: 'Productos' });
    else exportarPDF(opciones);
  };

  const totalUnidades = productos.reduce((acc, p) => acc + Number(p.stock_total ?? p.stock ?? 0), 0);
  const totalPresentaciones = productos.reduce((acc, p) => acc + Number(p.total_filas ?? 1), 0);

  return (
    <div className="space-y-4">
      <PageHeader
        icon="producto"
        title="Productos"
        description={`${productos.length} productos · ${totalPresentaciones.toLocaleString('es-VE')} presentaciones · ${totalUnidades.toLocaleString('es-VE')} unidades`}
        actions={<>
          <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
          <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
          <Boton variante="primario" icono="mas" onClick={() => { setProductoEditar(null); setModalAbierto(true); }}>Nuevo Producto</Boton>
        </>}
      />

      <BarraFiltros
        total={productos.length}
        etiqueta="productos"
        onLimpiar={limpiar}
        puedeLimpiar={hayFiltros}
      >
        <Buscador
          valor={filtros.q}
          onChange={(q) => setFiltros({ ...filtros, q })}
          placeholder="Buscar nombre, SKU, modelo..."
          className="col-span-2 md:w-64"
        />
        <Select
          value={filtros.idcategoria}
          onChange={(e) => setFiltros({ ...filtros, idcategoria: e.target.value })}
          className="md:w-40"
        >
          <option value="">Categoría</option>
          {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </Select>
        <Select
          value={filtros.idmarca}
          onChange={(e) => setFiltros({ ...filtros, idmarca: e.target.value })}
          className="md:w-36"
        >
          <option value="">Marca</option>
          {marcas.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
        </Select>
        <FiltroColor
          colores={colores}
          value={filtros.idcolor}
          onChange={(idcolor) => setFiltros({ ...filtros, idcolor })}
        />
        <Select
          value={filtros.idtalla}
          onChange={(e) => setFiltros({ ...filtros, idtalla: e.target.value })}
          className="md:w-28"
        >
          <option value="">Talla/Medida</option>
          {tallas.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
        </Select>
        <Select
          value={filtros.almacen}
          onChange={(e) => setFiltros({ ...filtros, almacen: e.target.value })}
          className="md:w-32"
        >
          <option value="">Almacén</option>
          {almacenes.map((a) => <option key={a.id} value={a.id}>{a.codigo}</option>)}
        </Select>
        <Input
          type="number"
          placeholder="Precio mín."
          value={filtros.precioMin}
          onChange={(e) => setFiltros({ ...filtros, precioMin: e.target.value })}
          className="md:w-28"
        />
        <Input
          type="number"
          placeholder="Precio máx."
          value={filtros.precioMax}
          onChange={(e) => setFiltros({ ...filtros, precioMax: e.target.value })}
          className="md:w-28"
        />
        <Input
          type="number"
          placeholder="Stock mín."
          value={filtros.stockMin}
          onChange={(e) => setFiltros({ ...filtros, stockMin: e.target.value })}
          className="md:w-28"
        />
        <Select
          value={filtros.estatus}
          onChange={(e) => setFiltros({ ...filtros, estatus: e.target.value })}
          className="md:w-36"
        >
          <option value="">Todos los estados</option>
          <option value="1">Activos</option>
          <option value="2">Inactivos</option>
        </Select>
        <button
          type="button"
          onClick={() => setFiltros({ ...filtros, solo_agotados: filtros.solo_agotados === '1' ? '' : '1' })}
          className={`inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-[11px] font-bold transition border ${
            filtros.solo_agotados === '1'
              ? 'bg-sky-600 text-white shadow-sm border-sky-600'
              : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${filtros.solo_agotados === '1' ? 'bg-white' : 'bg-sky-500'}`} />
          Solo agotados
        </button>
      </BarraFiltros>

      <Tabla
        colSpan={11}
        cargando={cargando}
        vacio={productos.length === 0}
        textoVacio="No hay productos para los filtros seleccionados."
        minWidth="min-w-[1040px]"
        cabecera={
          <>
            <Th compacta>Imagen</Th>
            <Th compacta>SKU</Th>
            <Th compacta>Producto / Descripción</Th>
            <Th compacta>Categoría / Marca</Th>
            <Th compacta align="right">Stock total</Th>
            <Th compacta align="right">Precio / Costo</Th>
            <th colSpan={4} className="border-l-2 border-indigo-200 p-0 text-left dark:border-indigo-500/30">
              <table className="w-full table-fixed text-[10px]">
                <thead>
                  <tr className="uppercase tracking-wide">
                    <th className="w-[40%] px-2 py-1 text-left font-bold">Almacén / Ubicación</th>
                    <th className="w-[20%] px-2 py-1 text-left font-bold">Color/Talla-Medida</th>
                    <th className="w-[12%] px-2 py-1 text-right font-bold">Stock</th>
                    <th className="w-[14%] px-2 py-1 text-right font-bold">Precio</th>
                  </tr>
                </thead>
              </table>
            </th>
            <Th compacta align="center">Acciones</Th>
          </>
        }
      >
        {itemsPagina.map((producto) => {
          const activo = Number(producto.idestatus) === 1;
          const esBase = Number(producto.es_base) === 1;
          const stockTotal = Number(producto.stock_total ?? producto.stock ?? 0);
          const totalFilas = Number(producto.total_filas ?? 0);
          const precioCab = producto.precio ?? producto.precio_min ?? 0;
          const costoCab = producto.costo ?? producto.costo_min ?? 0;
          const fmtUsd = (n) => `$ ${Number(n || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
          const precioCabFmt = fmtUsd(precioCab);
          const costoCabFmt = fmtUsd(costoCab);
          const filasDetalle = detalles[producto.id] || [];

          // Cada fila de almacén representa una presentación/SKU dentro de un almacén.
          const presentaciones = [];
          filasDetalle.forEach((fila) => {
            const almacenesFila = Array.isArray(fila.stock_por_almacen) ? fila.stock_por_almacen : [];
            if (almacenesFila.length === 0) {
              presentaciones.push({ fila, almacen: null });
            } else {
              almacenesFila.forEach((almacen) => presentaciones.push({ fila, almacen }));
            }
          });
          presentaciones.sort((a, b) => {
            const codigoA = a.almacen?.codigo || '';
            const codigoB = b.almacen?.codigo || '';
            return codigoA.localeCompare(codigoB)
              || String(a.fila.sku_base || '').localeCompare(String(b.fila.sku_base || ''));
          });

          const gruposAlmacen = [];
          const grupoMap = new Map();
          presentaciones.forEach((item) => {
            const key = item.almacen?.almacen_id ? String(item.almacen.almacen_id) : 'sin';
            if (!grupoMap.has(key)) {
              const grupo = { key, almacen: item.almacen, items: [] };
              grupoMap.set(key, grupo);
              gruposAlmacen.push(grupo);
            }
            grupoMap.get(key).items.push(item);
          });

          const almacenesCodigo = [...new Set(
            presentaciones.map((p) => p.almacen?.codigo).filter(Boolean)
          )];

          const motivoNoEliminarProducto = esBase && totalFilas > 0
            ? `Tiene ${totalFilas} presentación(es) vinculada(s). Elimina o desvincula primero las presentaciones.`
            : stockTotal > 0
              ? 'Tiene inventario. Ajusta el stock a cero antes de eliminar.'
              : undefined;

          return (
            <Fragment key={producto.id}>
              <tr className={`transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40 ${!activo ? 'bg-rose-50/60 dark:bg-rose-500/5' : ''}`}>
                <Td compacta>
                  <img
                    src={imagenUrl(producto.imagen)}
                    alt={producto.nombre}
                    title="Doble clic para ver detalle"
                    loading="lazy"
                    decoding="async"
                    onDoubleClick={() => setProductoVer(producto)}
                    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="42" height="52"><rect width="100%" height="100%" fill="%23111827"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%236b7280" font-size="8">Sin foto</text></svg>'; }}
                    className="w-[42px] h-[52px] rounded-lg object-contain bg-slate-950 border border-slate-800 cursor-pointer hover:ring-2 hover:ring-rose-500/60"
                  />
                </Td>
                <Td compacta className="font-mono text-[10px] text-sky-400">
                  <span className="block">{producto.codigo_producto || producto.sku_base}</span>
                  <span className="mt-0.5 block text-slate-500">
                    {esBase ? `${totalFilas} presentación(es)` : 'Producto simple'}
                  </span>
                  <span className="mt-1 block"><BadgeEstado activo={activo} /></span>
                </Td>
                <Td compacta className="max-w-[240px]">
                  <span className="block truncate font-bold text-slate-900 dark:text-white">{producto.nombre}</span>
                  <span className="block truncate text-[10px] text-slate-500">
                    {producto.descripcion || producto.modelo || 'Sin descripción'}
                  </span>
                </Td>
                <Td compacta className="text-[11px] text-slate-400">
                  <span className="block">{producto.categoria || 'N/A'}</span>
                  {producto.subcategoria && (
                    <span className="block text-[10px] text-slate-500">{producto.subcategoria}</span>
                  )}
                  <span className="block text-blue-400">{producto.marca || 'N/A'}</span>
                </Td>
                <Td compacta align="right">
                  <span className={`font-bold ${stockTotal < 10 ? 'text-rose-400' : 'text-slate-900 dark:text-white'}`}>{stockTotal}</span>
                  <span className="ml-1 text-[10px] text-slate-500">{producto.unidad_abreviatura || producto.unidad_medida || ''}</span>
                </Td>
                <Td compacta align="right" className="whitespace-nowrap font-mono text-[11px]">
                  <span className="block text-slate-900 dark:text-slate-100">{precioCabFmt}</span>
                  <span className="block text-[10px] text-slate-500">Costo {costoCabFmt}</span>
                </Td>
                <Td colSpan={4} className="border-l-2 border-indigo-200 p-0 align-top dark:border-indigo-500/30">
                  {gruposAlmacen.length === 0 ? (
                    <div className="px-2 py-1 text-slate-500">-</div>
                  ) : (
                    <table className="w-full table-fixed text-[10px]">
                      <tbody>
                        {gruposAlmacen.map((grupo, gIdx) => (
                          <Fragment key={`${producto.id}-grp-${grupo.key}`}>
                            {grupo.items.map(({ fila, almacen }, iIdx) => {
                              const ubics = Array.isArray(fila?.ubicaciones)
                                ? fila.ubicaciones.filter((u) => !grupo.almacen?.almacen_id || Number(u.almacen_id) === Number(grupo.almacen.almacen_id))
                                : [];
                              const ubicCod = [...new Set(ubics.map((u) => u.ruta_nombre || u.ruta || u.ubicacion_codigo || u.codigo).filter(Boolean))].join(', ');
                              const stockFila = Number(almacen?.stock ?? fila.stock ?? 0);
                              const borde = iIdx === 0
                                ? (gIdx > 0 ? 'border-t-2 border-slate-200 dark:border-slate-700' : '')
                                : 'border-t border-slate-100 dark:border-slate-800';
                              return (
                                <tr key={`${producto.id}-${fila.id}-${grupo.key}-${iIdx}`}>
                                  <td className={`w-[40%] px-2 py-0.5 align-top ${borde}`}>
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      {grupo.almacen ? (
                                        <span className="inline-flex w-fit rounded-md bg-sky-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
                                          {grupo.almacen.codigo}
                                        </span>
                                      ) : <span className="text-slate-500">Sin almacén</span>}
                                      <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">{ubicCod || '-'}</span>
                                    </div>
                                  </td>
                                  <td className={`w-[20%] px-2 py-0.5 align-top ${borde}`}>
                                    <div className="flex items-center gap-1 min-w-0">
                                      <span className="inline-block h-3.5 w-3.5 min-w-[14px] min-h-[14px] shrink-0 rounded-full border border-slate-300 shadow-sm dark:border-slate-600" style={{ backgroundColor: fila.color_hex || '#d1d5db' }} title={fila.color || ''} />
                                      <span className="truncate text-[10px] text-slate-700 dark:text-slate-200">{fila.color || 'Sin color'}</span>
                                      <span className="shrink-0 rounded bg-slate-200 px-1 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{fila.talla || '-'}</span>
                                    </div>
                                  </td>
                                  <td className={`w-[12%] whitespace-nowrap px-2 py-0.5 text-right align-top ${borde}`}>
                                    <span className={`font-bold ${stockFila <= 0 ? 'text-rose-500' : 'text-slate-900 dark:text-white'}`}>{stockFila}</span>
                                    <span className="ml-1 text-[10px] text-slate-500">{producto.unidad_abreviatura || producto.unidad_medida || ''}</span>
                                  </td>
                                  <td className={`w-[14%] whitespace-nowrap px-2 py-0.5 text-right align-top text-slate-900 dark:text-slate-100 ${borde}`}>
                                    {fmtUsd(fila.precio ?? fila.preciofull ?? 0)}
                                  </td>
                                </tr>
                              );
                            })}
                          </Fragment>
                        ))}
                      </tbody>
                    </table>
                  )}
                </Td>
                <Td compacta align="center"><Acciones>
                    <Boton tamano="sm" variante="neutral" icono="editar" onClick={() => abrirEditar(producto)} title="Editar" aria-label="Editar"></Boton>
                    {activo ? (
                      <Boton tamano="sm" variante="advertencia" icono="poder" onClick={() => desactivar(producto)} title="Desactivar" aria-label="Desactivar"></Boton>
                    ) : (
                      <Boton tamano="sm" variante="exito" icono="refrescar" onClick={() => reactivar(producto)} title="Reactivar" aria-label="Reactivar"></Boton>
                    )}
                    <Boton
                      tamano="sm"
                      variante="peligro"
                      icono="papelera"
                      disabled={Boolean(motivoNoEliminarProducto)}
                      title={motivoNoEliminarProducto}
                      onClick={() => eliminar(producto)}
                     aria-label="Eliminar"></Boton>
                  </Acciones>
                </Td>
              </tr>
            </Fragment>
          );
        })}
      </Tabla>
      <Paginacion pagina={pagina} totalPaginas={totalPaginas} total={total} desde={desde} hasta={hasta} porPagina={porPagina} onChange={setPagina} />

      {modalAbierto && (
        <ModalProducto
          productoEditar={productoEditar}
          onClose={() => setModalAbierto(false)}
          onGuardado={onGuardadoProducto}
        />
      )}

      {productoVer && (
        <ModalVerProducto
          producto={productoVer}
          onClose={() => setProductoVer(null)}
        />
      )}

      {presentacionEditar && (
        <ModalPresentacion
          producto={presentacionEditar.producto}
          fila={presentacionEditar.fila}
          almacen={presentacionEditar.almacen}
          colores={colores}
          tallas={tallas}
          onClose={() => setPresentacionEditar(null)}
          onGuardado={onGuardadoPresentacion}
        />
      )}
    </div>
  );
};

export default CrudProductos;




