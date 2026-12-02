import { useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { useToast } from '../ui/ToastProvider';
import { useConfirm } from '../ui/ConfirmProvider';
import Boton from '../ui/Boton';
import Modal from '../ui/Modal';
import { Campo, Input, Select } from '../ui/Campo';
import Icono from '../ui/Icono';

const hoy = () => new Date().toISOString().slice(0, 10);
const fmtBs = (v) => `Bs ${new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v || 0))}`;
const uid = () => Math.random().toString(36).slice(2, 10);

const grupoVacio = () => ({ _key: uid(), producto_id: '', nombre: '', codigo: '', variantes: [], cargando: false });

export default function ModalCompra({ compraEditar, modo = 'crear', onClose, onGuardado }) {
  const toast = useToast();
  const confirmar = useConfirm();
  const esVer = modo === 'ver';
  const esEdicion = modo === 'editar' && compraEditar?.id;
  const compraId = compraEditar?.id;

  const [proveedores, setProveedores] = useState([]);
  const [almacenes, setAlmacenes] = useState([]);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [productosBase, setProductosBase] = useState([]);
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
  const [grupos, setGrupos] = useState([grupoVacio()]);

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
      if (rprod.success) {
        const lista = (rprod.datos || []).filter((p) => Number(p.es_base) === 1 || p.es_base === true);
        setProductosBase(lista.length ? lista : (rprod.datos || []));
      }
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

  const cargarVariantesProducto = async (productoId) => {
    const res = await api.get(`productos/${productoId}`);
    const filas = res.success ? (res.datos?.filas || []) : [];
    return filas.map((f) => ({
      _key: uid(),
      detalle_id: f.id,
      color: f.color || f.color_nombre || '',
      color_hex: f.color_hex || f.codigo_hex || '',
      talla: f.talla || f.talla_nombre || '',
      sku: f.sku_base || f.codigo_detalle || f.codigo_producto || '',
      stock: Number(f.stock || 0),
      cantidad: 0,
      costo_unitario: Number(f.costo || 0),
      descuento: 0,
    }));
  };

  useEffect(() => {
    if (!compraEditar) return;
    let activo = true;
    const init = async () => {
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

      const detalle = compraEditar.detalle || [];
      const porCabecera = new Map();
      for (const d of detalle) {
        const cabId = String(d.producto_cabecera_id || d.producto_id || '');
        if (!porCabecera.has(cabId)) porCabecera.set(cabId, []);
        porCabecera.get(cabId).push(d);
      }

      const gruposEdit = [];
      for (const [cabId, lineas] of porCabecera.entries()) {
        const baseId = Number(lineas[0]?.producto_cabecera_id || 0);
        let nombre = lineas[0]?.producto_nombre || `Producto #${cabId}`;
        let codigo = lineas[0]?.codigo_producto || '';
        let variantes = [];
        if (baseId > 0) {
          const res = await api.get(`productos/${baseId}`);
          if (res.success) {
            nombre = res.datos?.nombre || nombre;
            codigo = res.datos?.codigo_producto || res.datos?.sku_base || codigo;
            variantes = (res.datos?.filas || []).map((f) => {
              const prev = lineas.find((l) => Number(l.producto_id) === Number(f.id));
              return {
                _key: uid(),
                detalle_id: f.id,
                color: f.color || f.color_nombre || '',
                color_hex: f.color_hex || f.codigo_hex || '',
                talla: f.talla || f.talla_nombre || '',
                sku: f.sku_base || f.codigo_detalle || f.codigo_producto || '',
                stock: Number(f.stock || 0),
                cantidad: prev ? Number(prev.cantidad || 0) : 0,
                costo_unitario: prev ? Number(prev.costo_unitario || 0) : Number(f.costo || 0),
                descuento: prev ? Number(prev.descuento || 0) : 0,
              };
            });
          }
        }
        if (!variantes.length) {
          variantes = lineas.map((l) => ({
            _key: uid(),
            detalle_id: l.producto_id,
            color: l.color || '',
            color_hex: l.color_hex || '',
            talla: l.talla || '',
            sku: l.sku_base || l.codigo_detalle || '',
            stock: Number(l.producto_stock || 0),
            cantidad: Number(l.cantidad || 0),
            costo_unitario: Number(l.costo_unitario || 0),
            descuento: Number(l.descuento || 0),
          }));
        }
        gruposEdit.push({ _key: uid(), producto_id: String(baseId || cabId), nombre, codigo, variantes, cargando: false });
      }
      if (activo) setGrupos(gruposEdit.length ? gruposEdit : [grupoVacio()]);
    };
    init();
    return () => { activo = false; };
  }, [compraEditar]);

  useEffect(() => {
    const almacenId = form.almacen_id;
    if (!almacenId) { setUbicaciones([]); return; }
    let activo = true;
    api.get('ubicaciones', `almacen=${almacenId}`).then((r) => {
      if (!activo) return;
      setUbicaciones(r.success ? (r.datos || []) : []);
    });
    return () => { activo = false; };
  }, [form.almacen_id]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const agregarGrupo = () => setGrupos((prev) => [...prev, grupoVacio()]);
  const quitarGrupo = (key) => setGrupos((prev) => prev.length === 1 ? prev : prev.filter((g) => g._key !== key));

  const seleccionarProductoGrupo = async (groupKey, productoId) => {
    const pid = String(productoId || '');
    const prod = productosBase.find((p) => String(p.id) === pid);
    setGrupos((prev) => prev.map((g) => g._key === groupKey ? { ...g, producto_id: pid, nombre: prod?.nombre || '', codigo: prod?.codigo_producto || prod?.sku_base || '', cargando: true, variantes: [] } : g));
    if (!pid) {
      setGrupos((prev) => prev.map((g) => g._key === groupKey ? { ...g, cargando: false } : g));
      return;
    }
    const variantes = await cargarVariantesProducto(pid);
    setGrupos((prev) => prev.map((g) => g._key === groupKey ? { ...g, variantes, cargando: false } : g));
  };

  const setVariante = (groupKey, varKey, campo, valor) => {
    setGrupos((prev) => prev.map((g) => g._key !== groupKey ? g : {
      ...g,
      variantes: g.variantes.map((v) => v._key === varKey ? { ...v, [campo]: valor } : v),
    }));
  };

  const lineas = useMemo(() => {
    const out = [];
    for (const g of grupos) {
      for (const v of g.variantes) {
        const cantidad = Number(v.cantidad || 0);
        const costo = Number(v.costo_unitario || 0);
        const desc = Number(v.descuento || 0);
        const importe = Math.max(0, cantidad * costo - desc);
        out.push({ ...v, producto_nombre: g.nombre, producto_codigo: g.codigo, importe });
      }
    }
    return out;
  }, [grupos]);

  const subtotal = useMemo(() => lineas.reduce((a, l) => a + Number(l.importe || 0), 0), [lineas]);
  const descuentoGeneral = Math.max(0, Number(form.descuento || 0));
  const base = Math.max(0, subtotal - descuentoGeneral);
  const ivaTasa = Math.max(0, Math.min(100, Number(form.iva_tasa || 0)));
  const igtfTasa = Math.max(0, Math.min(100, Number(form.igtf_tasa || 0)));
  const ivaMonto = base * (ivaTasa / 100);
  const igtfMonto = base * (igtfTasa / 100);
  const total = Math.max(0, base + ivaMonto + igtfMonto);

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
    detalle: lineas
      .filter((l) => Number(l.detalle_id) > 0 && Number(l.cantidad) > 0)
      .map((l) => ({
        producto_id: Number(l.detalle_id),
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
    if (det.length === 0) return 'Agrega al menos un subproducto con cantidad mayor a 0';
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
    const res = esEdicion ? await api.put('compras', compraId, payload()) : await api.post('compras', payload());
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
      const saveRes = esEdicion ? await api.put('compras', compraId, payload()) : await api.post('compras', payload());
      if (!saveRes.success) { setProcesando(false); return toast.error(saveRes.error || 'No se pudo guardar el borrador antes de procesar'); }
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
      maxW="max-w-7xl"
      footer={
        soloLectura ? (
          <Boton variante="neutral" onClick={onClose}>Cerrar</Boton>
        ) : (
          <>
            <Boton variante="neutral" onClick={onClose} disabled={guardando || procesando}>Cancelar</Boton>
            <Boton variante="neutral" icono="guardar" onClick={guardarBorrador} cargando={guardando} disabled={procesando}>Guardar borrador</Boton>
            <Boton variante="primario" icono="check" onClick={procesarCompra} cargando={procesando} disabled={guardando}>Procesar orden</Boton>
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
              Estado: {estado.toUpperCase()}{compraEditar?.motivo_anulacion ? ` — Motivo: ${compraEditar.motivo_anulacion}` : ''}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            <Campo label="Nº Orden de compra">
              <Input value={form.numero_compra} onChange={(e) => set('numero_compra', e.target.value)} disabled={soloLectura} placeholder="Automático si se deja vacío (COM-000001)" />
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
            <div className="xl:col-span-2">
              <Campo label="Observaciones">
                <Input value={form.observaciones} onChange={(e) => set('observaciones', e.target.value)} disabled={soloLectura} />
              </Campo>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-black text-gray-700 dark:text-gray-200 uppercase tracking-wide">Detalle de productos</h3>
                <p className="text-[11px] text-gray-500">Selecciona un producto general y actualiza las cantidades por color/talla.</p>
              </div>
              {!soloLectura && <Boton variante="neutral" tamano="sm" icono="mas" onClick={agregarGrupo}>Agregar producto</Boton>}
            </div>

            {grupos.map((g) => (
              <div key={g._key} className="rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                <div className="flex flex-col md:flex-row md:items-center gap-2 p-3 bg-gray-50 dark:bg-gray-900/40 border-b border-gray-200 dark:border-gray-800">
                  <div className="flex-1">
                    <label className="text-[10px] font-bold text-gray-500 block mb-1">Producto general</label>
                    <select
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-2 py-2 text-xs"
                      value={g.producto_id}
                      onChange={(e) => seleccionarProductoGrupo(g._key, e.target.value)}
                      disabled={soloLectura}
                    >
                      <option value="">Seleccionar producto general...</option>
                      {productosBase.map((p) => (
                        <option key={p.id} value={p.id}>{(p.codigo_producto || p.sku_base || '') ? `${p.codigo_producto || p.sku_base} - ` : ''}{p.nombre}</option>
                      ))}
                    </select>
                  </div>
                  {!soloLectura && (
                    <div className="pt-5">
                      <Boton variante="peligro" tamano="sm" icono="papelera" onClick={() => quitarGrupo(g._key)} disabled={grupos.length === 1}>Quitar</Boton>
                    </div>
                  )}
                </div>

                <div className="p-3">
                  {g.cargando ? (
                    <div className="text-xs text-gray-500 py-4">Cargando subproductos...</div>
                  ) : g.producto_id && g.variantes.length === 0 ? (
                    <div className="text-xs text-amber-600 py-2">Este producto no tiene subproductos/color-talla registrados.</div>
                  ) : g.variantes.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead className="text-gray-500">
                          <tr>
                            <th className="text-left px-2 py-2 font-bold">Subproducto / Color / Talla</th>
                            <th className="text-left px-2 py-2 font-bold">SKU</th>
                            <th className="text-right px-2 py-2 font-bold w-24">Stock</th>
                            <th className="text-right px-2 py-2 font-bold w-28">Cantidad</th>
                            <th className="text-right px-2 py-2 font-bold w-28">Costo</th>
                            <th className="text-right px-2 py-2 font-bold w-24">Desc.</th>
                            <th className="text-right px-2 py-2 font-bold w-28">Importe</th>
                          </tr>
                        </thead>
                        <tbody>
                          {g.variantes.map((v) => {
                            const importe = Math.max(0, Number(v.cantidad || 0) * Number(v.costo_unitario || 0) - Number(v.descuento || 0));
                            return (
                              <tr key={v._key} className="border-t border-gray-100 dark:border-gray-800">
                                <td className="px-2 py-2">
                                  <div className="inline-flex items-center gap-2 flex-wrap">
                                    {v.color ? <span className="inline-flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-full border border-gray-300 dark:border-gray-600" style={{ background: v.color_hex || '#d1d5db' }} />{v.color}</span> : <span className="text-gray-400">Sin color</span>}
                                    <span className="text-gray-400">·</span>
                                    <span>{v.talla || 'Sin talla'}</span>
                                  </div>
                                </td>
                                <td className="px-2 py-2 font-mono text-[10px] text-gray-500">{v.sku || '—'}</td>
                                <td className="px-2 py-2 text-right text-gray-500">{Number(v.stock || 0).toLocaleString('es-VE')}</td>
                                <td className="px-2 py-2"><input type="number" min="0" step="1" className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-2 py-2 text-xs text-right" value={v.cantidad} onChange={(e) => setVariante(g._key, v._key, 'cantidad', e.target.value)} disabled={soloLectura} /></td>
                                <td className="px-2 py-2"><input type="number" min="0" step="0.01" className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-2 py-2 text-xs text-right" value={v.costo_unitario} onChange={(e) => setVariante(g._key, v._key, 'costo_unitario', e.target.value)} disabled={soloLectura} /></td>
                                <td className="px-2 py-2"><input type="number" min="0" step="0.01" className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-2 py-2 text-xs text-right" value={v.descuento} onChange={(e) => setVariante(g._key, v._key, 'descuento', e.target.value)} disabled={soloLectura} /></td>
                                <td className="px-2 py-2 text-right font-mono text-gray-700 dark:text-gray-200">{fmtBs(importe)}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-xs text-gray-500 py-2">Selecciona un producto general para ver sus subproductos por color y talla.</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <div className="w-full sm:w-80 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-300"><span>Subtotal</span><span className="font-mono">{fmtBs(subtotal)}</span></div>
              <div className="flex justify-between items-center gap-3 text-gray-600 dark:text-gray-300">
                <span>Descuento</span>
                <input type="number" min="0" step="0.01" className="w-32 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-2 py-1.5 text-xs text-right" value={form.descuento} onChange={(e) => set('descuento', e.target.value)} disabled={soloLectura} />
              </div>
              <div className="flex justify-between items-center gap-3 text-gray-600 dark:text-gray-300">
                <span>IVA (%)</span>
                <div className="flex items-center gap-2">
                  <input type="number" min="0" max="100" step="0.01" className="w-20 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-2 py-1.5 text-xs text-right" value={form.iva_tasa} onChange={(e) => set('iva_tasa', e.target.value)} disabled={soloLectura} />
                  <span className="w-24 text-right font-mono text-xs">{fmtBs(ivaMonto)}</span>
                </div>
              </div>
              <div className="flex justify-between items-center gap-3 text-gray-600 dark:text-gray-300">
                <span>IGTF (%)</span>
                <div className="flex items-center gap-2">
                  <input type="number" min="0" max="100" step="0.01" className="w-20 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-2 py-1.5 text-xs text-right" value={form.igtf_tasa} onChange={(e) => set('igtf_tasa', e.target.value)} disabled={soloLectura} />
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