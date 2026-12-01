import { useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { useToast } from '../ui/ToastProvider';
import { useConfirm } from '../ui/ConfirmProvider';
import Boton from '../ui/Boton';
import Modal from '../ui/Modal';
import { Campo, Input, Select, TextArea } from '../ui/Campo';
import Icono from '../ui/Icono';

const hoy = () => new Date().toISOString().slice(0, 10);
const fmtBs = (v) => `Bs ${new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v || 0))}`;

const lineaVacia = () => ({ _key: Math.random().toString(36).slice(2), producto_id: '', cantidad: 1, costo_unitario: 0, descuento: 0 });

export default function ModalCompra({ compraEditar, modo = 'crear', onClose, onGuardado }) {
  const toast = useToast();
  const confirmar = useConfirm();
  const esVer = modo === 'ver';
  const esEdicion = modo === 'editar' && compraEditar?.id;
  const compraId = compraEditar?.id;

  const [proveedores, setProveedores] = useState([]);
  const [almacenes, setAlmacenes] = useState([]);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const [form, setForm] = useState({
    numero_compra: '',
    proveedor_id: '',
    factura_numero: '',
    fecha_compra: hoy(),
    almacen_id: '',
    ubicacion_id: '',
    observaciones: '',
    descuento: 0,
    iva_tasa: 0,
    igtf_tasa: 0,
  });
  const [detalle, setDetalle] = useState([lineaVacia()]);

  useEffect(() => {
    let activo = true;
    const cargar = async () => {
      setCargando(true);
      const [rp, ra, rprod, remp] = await Promise.all([
        api.get('proveedores', 'idestatus=1'),
        api.get('almacenes'),
        api.get('productos', 'todos=1'),
        api.get('empresa'),
      ]);
      if (!activo) return;
      if (rp.success) setProveedores(rp.datos || []);
      if (ra.success) setAlmacenes((ra.datos || []).filter((a) => Number(a.idestatus) === 1 || a.idestatus === undefined));
      if (rprod.success) setProductos((rprod.datos || []).filter((p) => Number(p.es_base) === 0));
      if (remp.success && !compraEditar) {
        const emp = remp.datos || {};
        setForm((f) => ({
          ...f,
          iva_tasa: f.iva_tasa || Number(emp.iva_rate ?? 0),
          igtf_tasa: f.igtf_tasa || Number(emp.igtf_rate ?? 0),
        }));
      }
      setCargando(false);
    };
    cargar();
    return () => { activo = false; };
  }, []);

  useEffect(() => {
    if (compraEditar) {
      setForm({
        numero_compra: compraEditar.numero_compra || '',
        proveedor_id: compraEditar.proveedor_id || '',
        factura_numero: compraEditar.factura_numero || '',
        fecha_compra: compraEditar.fecha_compra || hoy(),
        almacen_id: compraEditar.almacen_id || '',
        ubicacion_id: compraEditar.ubicacion_id || '',
        observaciones: compraEditar.observaciones || '',
        descuento: Number(compraEditar.descuento || 0),
        iva_tasa: Number(compraEditar.iva_tasa ?? 0),
        igtf_tasa: Number(compraEditar.igtf_tasa ?? 0),
      });
      const det = (compraEditar.detalle || []).map((d) => ({
        _key: Math.random().toString(36).slice(2),
        producto_id: d.producto_id,
        cantidad: Number(d.cantidad || 1),
        costo_unitario: Number(d.costo_unitario || 0),
        descuento: Number(d.descuento || 0),
      }));
      setDetalle(det.length ? det : [lineaVacia()]);
    }
  }, [compraEditar]);

  useEffect(() => {
    const almacenId = form.almacen_id;
    if (!almacenId) { setUbicaciones([]); return; }
    let activo = true;
    api.get('ubicaciones', `almacen=${almacenId}`).then((r) => {
      if (!activo) return;
      if (r.success) setUbicaciones(r.datos || []);
      else setUbicaciones([]);
    });
    return () => { activo = false; };
  }, [form.almacen_id]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const setLinea = (key, campo, valor) => {
    setDetalle((prev) => prev.map((l) => l._key === key ? { ...l, [campo]: valor } : l));
  };

  const agregarLinea = () => setDetalle((prev) => [...prev, lineaVacia()]);
  const quitarLinea = (key) => setDetalle((prev) => prev.length === 1 ? prev : prev.filter((l) => l._key !== key));

  const lineasCalc = useMemo(() => detalle.map((l) => {
    const cantidad = Number(l.cantidad || 0);
    const costo = Number(l.costo_unitario || 0);
    const desc = Number(l.descuento || 0);
    const importe = Math.max(0, cantidad * costo - desc);
    return { ...l, importe };
  }), [detalle]);

  const subtotal = useMemo(() => lineasCalc.reduce((a, l) => a + Number(l.importe || 0), 0), [lineasCalc]);
  const descuentoGeneral = Math.max(0, Number(form.descuento || 0));
  const base = Math.max(0, subtotal - descuentoGeneral);
  const ivaTasa = Math.max(0, Math.min(100, Number(form.iva_tasa || 0)));
  const igtfTasa = Math.max(0, Math.min(100, Number(form.igtf_tasa || 0)));
  const ivaMonto = base * (ivaTasa / 100);
  const igtfMonto = base * (igtfTasa / 100);
  const total = Math.max(0, base + ivaMonto + igtfMonto);

  const productoLabel = (p) => {
    const variante = [p.color, p.talla].filter(Boolean).join(' / ');
    const codigo = p.codigo_producto || p.sku_base || ''; // Código principal del producto (no por almacén)
    return `${codigo ? `${codigo} - ` : ''}${p.nombre || ''}${variante ? ` (${variante})` : ''}`.trim();
  };

  const payload = () => ({
    numero_compra: form.numero_compra,
    proveedor_id: Number(form.proveedor_id),
    factura_numero: form.factura_numero,
    fecha_compra: form.fecha_compra,
    almacen_id: Number(form.almacen_id),
    ubicacion_id: form.ubicacion_id ? Number(form.ubicacion_id) : null,
    observaciones: form.observaciones,
    descuento: descuentoGeneral,
    iva_tasa: ivaTasa,
    igtf_tasa: igtfTasa,
    detalle: lineasCalc
      .filter((l) => Number(l.producto_id) > 0)
      .map((l) => ({
        producto_id: Number(l.producto_id),
        cantidad: Number(l.cantidad),
        costo_unitario: Number(l.costo_unitario),
        descuento: Number(l.descuento || 0),
      })),
  });

  const validar = () => {
    if (!form.proveedor_id) return 'Selecciona un proveedor';
    if (!form.fecha_compra) return 'La fecha de compra es obligatoria';
    if (!form.almacen_id) return 'Selecciona un almacén';
    const det = payload().detalle;
    if (det.length === 0) return 'Agrega al menos un producto al detalle';
    for (const l of det) {
      if (l.cantidad <= 0) return 'La cantidad debe ser mayor a 0';
      if (l.costo_unitario < 0) return 'El costo no puede ser negativo';
    }
    return null;
  };

  const guardarBorrador = async () => {
    const err = validar();
    if (err) return toast.error(err);
    setGuardando(true);
    const res = esEdicion
      ? await api.put('compras', compraId, payload())
      : await api.post('compras', payload());
    setGuardando(false);
    if (res.success) {
      toast.exito(res.datos?.mensaje || res.mensaje || 'Borrador guardado');
      onGuardado?.();
      onClose?.();
      return res.datos?.id || compraId;
    }
    toast.error(res.error || 'No se pudo guardar');
    return null;
  };

  const procesarCompra = async () => {
    const err = validar();
    if (err) return toast.error(err);
    const ok = await confirmar({
      titulo: 'Procesar orden de compra',
      mensaje: 'Al procesar, la compra quedará definitiva y el inventario aumentará con las cantidades del detalle. ¿Deseas continuar?',
      variante: 'exito',
      textoConfirmar: 'Sí, procesar',
      icono: 'check',
    });
    if (!ok) return;

    setProcesando(true);
    let id = compraId;
    if (!id || esEdicion || modo === 'crear') {
      // Guardar borrador primero
      const saveRes = esEdicion
        ? await api.put('compras', compraId, payload())
        : await api.post('compras', payload());
      if (!saveRes.success) {
        setProcesando(false);
        return toast.error(saveRes.error || 'No se pudo guardar el borrador antes de procesar');
      }
      id = saveRes.datos?.id || compraId;
    }

    const res = await api.post(`compras/${id}/procesar`, {});
    setProcesando(false);
    if (res.success) {
      toast.exito(res.datos?.mensaje || res.mensaje || 'Compra procesada. Inventario actualizado.');
      onGuardado?.();
      onClose?.();
    } else {
      toast.error(res.error || 'No se pudo procesar la compra');
    }
  };

  const estado = compraEditar?.estado || 'borrador';
  const soloLectura = esVer || estado !== 'borrador';

  return (
    <Modal
      titulo={esVer ? `Compra ${compraEditar?.numero_compra || ''}` : esEdicion ? `Editar borrador ${compraEditar?.numero_compra || ''}` : 'Nueva compra'}
      subtitulo={estado === 'procesada' ? 'Compra procesada. El inventario ya fue afectado.' : estado === 'anulada' ? 'Compra anulada/revertida.' : 'Guarda en borrador o procesa para aumentar inventario.'}
      icono="compra"
      onClose={onClose}
      maxW="max-w-6xl"
      footer={
        soloLectura ? (
          <Boton variante="neutral" onClick={onClose}>Cerrar</Boton>
        ) : (
          <>
            <Boton variante="neutral" onClick={onClose} disabled={guardando || procesando}>Cancelar</Boton>
            <Boton variante="neutral" icono="guardar" onClick={guardarBorrador} cargando={guardando} disabled={procesando}>
              Guardar borrador
            </Boton>
            <Boton variante="primario" icono="check" onClick={procesarCompra} cargando={procesando} disabled={guardando}>
              Procesar orden
            </Boton>
          </>
        )
      }
    >
      {cargando ? (
        <div className="py-10 text-center text-sm text-gray-500">Cargando...</div>
      ) : (
        <div className="space-y-5">
          {estado !== 'borrador' && (
            <div className={`rounded-xl px-4 py-3 text-xs font-semibold ${estado === 'procesada' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'}`}>
              Estado: {estado.toUpperCase()}
              {compraEditar?.motivo_anulacion ? ` — Motivo: ${compraEditar.motivo_anulacion}` : ''}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            <Campo label="Nº Orden de compra">
              <Input value={form.numero_compra} onChange={(e) => set('numero_compra', e.target.value)} disabled={soloLectura} placeholder="COM-000001 (automático si se deja vacío)" />
            </Campo>
            <Campo label="Proveedor" required>
              <Select value={form.proveedor_id} onChange={(e) => set('proveedor_id', e.target.value)} disabled={soloLectura}>
                <option value="">Seleccionar proveedor</option>
                {proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </Select>
            </Campo>
            <Campo label="Factura / Documento">
              <Input value={form.factura_numero} onChange={(e) => set('factura_numero', e.target.value)} disabled={soloLectura} />
            </Campo>
            <Campo label="Fecha de compra" required>
              <Input type="date" value={form.fecha_compra} onChange={(e) => set('fecha_compra', e.target.value)} disabled={soloLectura} />
            </Campo>
            <Campo label="Almacén destino" required>
              <Select value={form.almacen_id} onChange={(e) => { set('almacen_id', e.target.value); set('ubicacion_id', ''); }} disabled={soloLectura}>
                <option value="">Seleccionar almacén</option>
                {almacenes.map((a) => <option key={a.id} value={a.id}>{a.codigo ? `${a.codigo} - ${a.nombre}` : a.nombre}</option>)}
              </Select>
            </Campo>
            <Campo label="Ubicación destino">
              <Select value={form.ubicacion_id} onChange={(e) => set('ubicacion_id', e.target.value)} disabled={soloLectura || !form.almacen_id}>
                <option value="">Ubicación por defecto del almacén</option>
                {ubicaciones.map((u) => <option key={u.id} value={u.id}>{u.ruta_nombre || u.codigo || u.nombre}</option>)}
              </Select>
            </Campo>
            <div className="xl:col-span-3">
              <Campo label="Observaciones">
                <Input value={form.observaciones} onChange={(e) => set('observaciones', e.target.value)} disabled={soloLectura} />
              </Campo>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-gray-700 dark:text-gray-200 uppercase tracking-wide">Detalle de productos</h3>
              {!soloLectura && <Boton variante="neutral" tamano="sm" icono="mas" onClick={agregarLinea}>Agregar producto</Boton>}
            </div>

            <div className="overflow-x-auto border border-gray-200 dark:border-gray-800 rounded-xl">
              <table className="w-full text-xs">
                <thead className="bg-gray-50 dark:bg-gray-900/60 text-gray-500">
                  <tr>
                    <th className="text-left px-3 py-2 font-bold min-w-[280px]">Producto</th>
                    <th className="text-right px-3 py-2 font-bold w-28">Cantidad</th>
                    <th className="text-right px-3 py-2 font-bold w-32">Costo</th>
                    <th className="text-right px-3 py-2 font-bold w-28">Desc.</th>
                    <th className="text-right px-3 py-2 font-bold w-32">Importe</th>
                    {!soloLectura && <th className="px-3 py-2 w-16"></th>}
                  </tr>
                </thead>
                <tbody>
                  {lineasCalc.map((l) => (
                    <tr key={l._key} className="border-t border-gray-100 dark:border-gray-800">
                      <td className="px-2 py-2">
                        <select
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-2 py-2 text-xs"
                          value={l.producto_id}
                          onChange={(e) => setLinea(l._key, 'producto_id', e.target.value)}
                          disabled={soloLectura}
                        >
                          <option value="">Seleccionar producto...</option>
                          {productos.map((p) => <option key={p.id} value={p.id}>{productoLabel(p)}</option>)}
                        </select>
                      </td>
                      <td className="px-2 py-2">
                        <input type="number" min="1" step="1" className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-2 py-2 text-xs text-right"
                          value={l.cantidad} onChange={(e) => setLinea(l._key, 'cantidad', e.target.value)} disabled={soloLectura} />
                      </td>
                      <td className="px-2 py-2">
                        <input type="number" min="0" step="0.01" className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-2 py-2 text-xs text-right"
                          value={l.costo_unitario} onChange={(e) => setLinea(l._key, 'costo_unitario', e.target.value)} disabled={soloLectura} />
                      </td>
                      <td className="px-2 py-2">
                        <input type="number" min="0" step="0.01" className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-2 py-2 text-xs text-right"
                          value={l.descuento} onChange={(e) => setLinea(l._key, 'descuento', e.target.value)} disabled={soloLectura} />
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-gray-700 dark:text-gray-200">{fmtBs(l.importe)}</td>
                      {!soloLectura && (
                        <td className="px-2 py-2 text-center">
                          <button type="button" onClick={() => quitarLinea(l._key)} className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10" aria-label="Quitar">
                            <Icono nombre="papelera" className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end">
            <div className="w-full sm:w-80 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-300"><span>Subtotal</span><span className="font-mono">{fmtBs(subtotal)}</span></div>
              <div className="flex justify-between items-center gap-3 text-gray-600 dark:text-gray-300">
                <span>Descuento</span>
                <input type="number" min="0" step="0.01" className="w-32 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-2 py-1.5 text-xs text-right"
                  value={form.descuento} onChange={(e) => set('descuento', e.target.value)} disabled={soloLectura} />
              </div>
              <div className="flex justify-between items-center gap-3 text-gray-600 dark:text-gray-300">
                <span>IVA (%)</span>
                <div className="flex items-center gap-2">
                  <input type="number" min="0" max="100" step="0.01" className="w-20 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-2 py-1.5 text-xs text-right"
                    value={form.iva_tasa} onChange={(e) => set('iva_tasa', e.target.value)} disabled={soloLectura} />
                  <span className="w-24 text-right font-mono text-xs">{fmtBs(ivaMonto)}</span>
                </div>
              </div>
              <div className="flex justify-between items-center gap-3 text-gray-600 dark:text-gray-300">
                <span>IGTF (%)</span>
                <div className="flex items-center gap-2">
                  <input type="number" min="0" max="100" step="0.01" className="w-20 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-2 py-1.5 text-xs text-right"
                    value={form.igtf_tasa} onChange={(e) => set('igtf_tasa', e.target.value)} disabled={soloLectura} />
                  <span className="w-24 text-right font-mono text-xs">{fmtBs(igtfMonto)}</span>
                </div>
              </div>
              <div className="flex justify-between font-bold text-gray-900 dark:text-white border-t border-gray-200 dark:border-gray-700 pt-2"><span>Total</span><span className="font-mono">{fmtBs(total)}</span></div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
