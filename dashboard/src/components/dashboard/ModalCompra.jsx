import { useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { useToast } from '../ui/ToastProvider';
import { useConfirm } from '../ui/ConfirmProvider';
import Boton from '../ui/Boton';
import Modal from '../ui/Modal';
import { Campo, Input, Select } from '../ui/Campo';

const hoy = () => new Date().toISOString().slice(0, 10);
const fmtUSD = (v) => `USD ${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v || 0))}`;
const uid = () => Math.random().toString(36).slice(2, 10);
const grupoVacio = () => ({ _key: uid(), producto_id: '', productoInfo: null, variantes: [], cargandoVars: false });

export default function ModalCompra({ compraEditar, modo = 'crear', onClose, onGuardado }) {
  const toast = useToast();
  const confirmar = useConfirm();
  const esVer = modo === 'ver';
  const esEdicion = modo === 'editar' && compraEditar?.id;
  const compraId = compraEditar?.id;
  const soloLecturaBase = esVer || (compraEditar?.estado && compraEditar.estado !== 'borrador');
  const esAnulada = compraEditar?.estado === 'anulada';
  const esProcesada = compraEditar?.estado === 'procesada';

  const [proveedores, setProveedores] = useState([]);
  const [productos, setProductos] = useState([]);
  const [grupos, setGrupos] = useState([grupoVacio()]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const [form, setForm] = useState({
    numero_compra: '', proveedor_id: '', factura_numero: '', fecha_compra: hoy(),
    observaciones: '', descuento: 0, iva_tasa: 0, igtf_tasa: 0,
  });

  useEffect(() => {
    let activo = true;
    (async () => {
      setCargando(true);
      const [rp, rprod, remp] = await Promise.all([
        api.get('proveedores', 'idestatus=1'),
        api.get('productos', 'todos=1'),
        api.get('empresa'),
      ]);
      if (!activo) return;
      if (rp.success) setProveedores(rp.datos || []);
      if (rprod.success) {
        const seen = new Set(); const bases = [];
        for (const p of (rprod.datos || [])) {
          const bid = String(p.producto_base_id || p.id || '');
          if (!bid || seen.has(bid)) continue;
          seen.add(bid);
          bases.push({ id: bid, nombre: p.nombre || `Producto #${bid}`, codigo: p.codigo_producto || p.sku_base || '' });
        }
        setProductos(bases);
      }
      if (remp.success && !compraEditar) {
        const emp = remp.datos || {};
        setForm((f) => ({ ...f, iva_tasa: f.iva_tasa || Number(emp.iva_rate ?? 0), igtf_tasa: f.igtf_tasa || Number(emp.igtf_rate ?? 0) }));
      }
      setCargando(false);
    })();
    return () => { activo = false; };
  }, []);

  const mapFila = (f, prev) => {
    const ubics = f.ubicaciones || [];
    const spa = f.stock_por_almacen || [];
    const ubic = ubics.find((u) => String(u.ubicacion_id) === String(f.ubicacion_id)) || ubics[0] || {};
    const spaMatch = spa.find((a) => String(a.almacen_id) === String(f.almacen_id || ubic.almacen_id || '')) || spa[0] || {};
    const almacenId = prev?.almacen_id ? String(prev.almacen_id) : String(f.almacen_id || ubic.almacen_id || spaMatch.almacen_id || '');
    const ubicacionId = prev?.ubicacion_id ? String(prev.ubicacion_id) : String(f.ubicacion_id || ubic.ubicacion_id || spaMatch.ubicacion_preferida_id || '');
    const almacenNombre = (prev?.almacen_nombre || prev?.almacen_codigo)
      ? `${prev.almacen_codigo || ''} ${prev.almacen_nombre || ''}`.trim() || prev.almacen_nombre || prev.almacen_codigo
      : (ubic.almacen_codigo || ubic.almacen)
        ? `${ubic.almacen_codigo || ''}${ubic.almacen_codigo && ubic.almacen ? ' - ' : ''}${ubic.almacen || ''}`.trim()
        : (spaMatch.codigo || spaMatch.almacen)
          ? `${spaMatch.codigo || ''}${spaMatch.codigo && spaMatch.almacen ? ' - ' : ''}${spaMatch.almacen || ''}`.trim()
          : (almacenId ? `Almacén #${almacenId}` : '—');
    const ubicacionNombre = (prev?.ruta_nombre || prev?.ubicacion_nombre || prev?.ubicacion_codigo)
      ? (prev.ruta_nombre || prev.ubicacion_nombre || prev.ubicacion_codigo)
      : (ubic.ruta_nombre || ubic.ruta || ubic.ubicacion_codigo || (ubicacionId ? `Ubicación #${ubicacionId}` : '—'));
    return {
      _key: uid(), detalle_id: f.id,
      color: f.color || f.color_nombre || '', color_hex: f.color_hex || f.codigo_hex || '',
      talla: f.talla || f.talla_nombre || '', sku: f.sku_base || f.codigo_detalle || f.codigo_producto || '',
      stock: Number(f.stock || 0),
      almacen_id: almacenId, ubicacion_id: ubicacionId,
      almacen_nombre: almacenNombre || '—', ubicacion_nombre: ubicacionNombre || '—',
      cantidad: prev ? Number(prev.cantidad || 0) : 0,
      costo_unitario: prev ? Number(prev.costo_unitario || 0) : Number(f.costo || 0),
      precio: prev && prev.precio != null ? Number(prev.precio) : Number(f.precio || 0),
      descuento: prev ? Number(prev.descuento || 0) : 0,
    };
  };

  const cargarProductoGrupo = async (groupKey, pid, detallePrev = []) => {
    if (!pid) { setGrupos((prev) => prev.map((g) => g._key === groupKey ? { ...g, producto_id: '', productoInfo: null, variantes: [], cargandoVars: false } : g)); return; }
    setGrupos((prev) => prev.map((g) => g._key === groupKey ? { ...g, producto_id: pid, cargandoVars: true } : g));
    const res = await api.get(`productos/${pid}`);
    const p = res.success ? (res.datos || {}) : null;
    const filas = p ? (p.filas || []).map((f) => mapFila(f, detallePrev.find((d) => Number(d.producto_id) === Number(f.id)))) : [];
    setGrupos((prev) => prev.map((g) => g._key === groupKey ? { ...g, productoInfo: p, variantes: filas, cargandoVars: false } : g));
  };

  useEffect(() => {
    if (!compraEditar) return;
    let activo = true;
    (async () => {
      setForm({
        numero_compra: compraEditar.numero_compra || '', proveedor_id: compraEditar.proveedor_id || '',
        factura_numero: compraEditar.factura_numero || '', fecha_compra: compraEditar.fecha_compra || hoy(),
        observaciones: compraEditar.observaciones || '', descuento: Number(compraEditar.descuento || 0),
        iva_tasa: Number(compraEditar.iva_tasa ?? 0), igtf_tasa: Number(compraEditar.igtf_tasa ?? 0),
      });
      const detalle = compraEditar.detalle || [];
      const porCabecera = new Map();
      for (const d of detalle) {
        const cab = String(d.producto_cabecera_id || d.producto_id || '');
        if (!porCabecera.has(cab)) porCabecera.set(cab, []);
        porCabecera.get(cab).push(d);
      }
      const nuevos = [];
      for (const [cab, dets] of porCabecera.entries()) {
        const g = grupoVacio();
        g.producto_id = String(cab);
        const res = await api.get(`productos/${cab}`);
        if (res.success) {
          g.productoInfo = res.datos || null;
          g.variantes = (res.datos?.filas || []).map((f) => mapFila(f, dets.find((d) => Number(d.producto_id) === Number(f.id))));
        } else {
          g.variantes = dets.map((d) => ({
            _key: uid(), detalle_id: d.producto_id, color: d.color || '', color_hex: d.color_hex || '', talla: d.talla || '',
            sku: d.sku_base || d.codigo_detalle || '', stock: Number(d.producto_stock || 0),
            almacen_id: String(d.almacen_id || ''), ubicacion_id: String(d.ubicacion_id || ''),
            almacen_nombre: d.almacen_codigo ? `${d.almacen_codigo} - ${d.almacen_nombre || ''}` : (d.almacen_nombre || '—'),
            ubicacion_nombre: d.ruta_nombre || d.ubicacion_nombre || d.ubicacion_codigo || '—',
            cantidad: Number(d.cantidad || 0), costo_unitario: Number(d.costo_unitario || 0), precio: d.precio != null ? Number(d.precio) : 0, descuento: Number(d.descuento || 0),
          }));
        }
        nuevos.push(g);
      }
      if (activo) setGrupos(nuevos.length ? nuevos : [grupoVacio()]);
    })();
    return () => { activo = false; };
  }, [compraEditar]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const agregarGrupo = () => setGrupos((prev) => [...prev, grupoVacio()]);
  const quitarGrupo = (key) => setGrupos((prev) => prev.length === 1 ? prev : prev.filter((g) => g._key !== key));
  const setVariante = (groupKey, varKey, campo, valor) => setGrupos((prev) => prev.map((g) => g._key !== groupKey ? g : ({ ...g, variantes: g.variantes.map((v) => v._key === varKey ? { ...v, [campo]: valor } : v) })));

  const lineasCompra = useMemo(() => {
    const out = [];
    for (const g of grupos) for (const v of g.variantes) {
      if (Number(v.cantidad || 0) > 0) out.push({ ...v, importe: Math.max(0, Number(v.cantidad || 0) * Number(v.costo_unitario || 0) - Number(v.descuento || 0)) });
    }
    return out;
  }, [grupos]);

  const subtotal = lineasCompra.reduce((a, l) => a + l.importe, 0);
  const descuentoGeneral = Math.max(0, Number(form.descuento || 0));
  const base = Math.max(0, subtotal - descuentoGeneral);
  const ivaTasa = Math.max(0, Math.min(100, Number(form.iva_tasa || 0)));
  const igtfTasa = Math.max(0, Math.min(100, Number(form.igtf_tasa || 0)));
  const ivaMonto = base * (ivaTasa / 100);
  const igtfMonto = base * (igtfTasa / 100);
  const total = Math.max(0, base + ivaMonto + igtfMonto);

  const payload = () => ({
    numero_compra: form.numero_compra, proveedor_id: Number(form.proveedor_id),
    factura_numero: form.factura_numero, fecha_compra: form.fecha_compra, observaciones: form.observaciones,
    descuento: descuentoGeneral, iva_tasa: ivaTasa, igtf_tasa: igtfTasa,
    detalle: lineasCompra.map((l) => ({
      producto_id: Number(l.detalle_id), almacen_id: Number(l.almacen_id), ubicacion_id: l.ubicacion_id ? Number(l.ubicacion_id) : null,
      cantidad: Number(l.cantidad), costo_unitario: Number(l.costo_unitario), descuento: Number(l.descuento || 0), precio: Number(l.precio || 0),
    })),
  });

  const validar = () => {
    if (!form.proveedor_id) return 'Selecciona un proveedor';
    if (!form.fecha_compra) return 'La fecha de compra es obligatoria';
    const det = payload().detalle;
    if (det.length === 0) return 'Coloca cantidad a comprar en al menos un detalle';
    for (const l of det) if (!l.almacen_id) return 'Un detalle con cantidad no tiene almacén/ubicación asignada';
    return null;
  };

  const guardarBorrador = async () => {
    const err = validar();
    if (err) return toast.dialogo({ titulo: 'Datos incompletos', mensaje: err, tono: 'advertencia' });
    setGuardando(true);
    try {
      const res = esEdicion ? await api.put('compras', compraId, payload()) : await api.post('compras', payload());
      if (res.success) { toast.exito(res.datos?.mensaje || res.mensaje || 'Borrador guardado'); onGuardado?.(); onClose?.(); }
      else toast.dialogo({ titulo: 'No se pudo guardar', mensaje: res.error || 'Error al guardar la compra', tono: 'error' });
    } catch (e) {
      toast.dialogo({ titulo: 'Error', mensaje: e?.message || 'Error inesperado al guardar', tono: 'error' });
    } finally { setGuardando(false); }
  };

  const procesarCompra = async () => {
    const err = validar();
    if (err) return toast.dialogo({ titulo: 'Datos incompletos', mensaje: err, tono: 'advertencia' });
    const ok = await confirmar({ titulo: 'Procesar orden de compra', mensaje: 'Se procesará la compra y aumentará el inventario. ¿Continuar?', variante: 'exito', textoConfirmar: 'Sí, procesar', icono: 'check' });
    if (!ok) return;
    setProcesando(true);
    try {
      let id = compraId;
      const saveRes = esEdicion || !id ? (esEdicion ? await api.put('compras', compraId, payload()) : await api.post('compras', payload())) : { success: true };
      if (!saveRes.success) { toast.dialogo({ titulo: 'No se pudo guardar', mensaje: saveRes.error || 'No se pudo guardar antes de procesar', tono: 'error' }); return; }
      id = saveRes.datos?.id || compraId || id;
      const res = await api.post(`compras/${id}/procesar`, {});
      if (res.success) { toast.exito(res.datos?.mensaje || 'Compra procesada'); onGuardado?.(); onClose?.(); }
      else toast.dialogo({ titulo: 'No se pudo procesar', mensaje: res.error || 'Error al procesar la compra', tono: 'error' });
    } catch (e) {
      toast.dialogo({ titulo: 'Error', mensaje: e?.message || 'Error inesperado', tono: 'error' });
    } finally { setProcesando(false); }
  };

  return (
    <Modal
      titulo={esVer ? `Compra ${compraEditar?.numero_compra || ''}` : esEdicion ? `Editar ${compraEditar?.numero_compra || ''}` : 'Nueva compra'}
      subtitulo="Selecciona productos y coloca cantidad, costo y precio por detalle."
      icono="compra" onClose={onClose} maxW="max-w-[96vw]"
      footer={soloLecturaBase ? <Boton variante="neutral" onClick={onClose}>Cerrar</Boton> : (
        <>
          <Boton variante="neutral" onClick={onClose} disabled={guardando || procesando}>Cancelar</Boton>
          <Boton variante="exito" icono="guardar" onClick={guardarBorrador} cargando={guardando} disabled={procesando}>Guardar borrador</Boton>
          <Boton variante="primario" icono="check" onClick={procesarCompra} cargando={procesando} disabled={guardando}>Procesar</Boton>
        </>
      )}
    >
      {cargando ? <div className="py-8 text-center text-sm text-slate-500">Cargando...</div> : (
        <div className="space-y-3 relative overflow-hidden">
          {esAnulada && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
              <div className="rotate-[-28deg] border-y-4 border-rose-500/60 text-rose-500/25 dark:text-rose-400/20 text-7xl md:text-8xl font-black tracking-[0.3em] px-16 py-4 select-none whitespace-nowrap">
                ANULADA
              </div>
            </div>
          )}
          {esProcesada && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
              <div className="rotate-[-28deg] border-y-4 border-emerald-500/60 text-emerald-500/25 dark:text-emerald-400/20 text-7xl md:text-8xl font-black tracking-[0.3em] px-16 py-4 select-none whitespace-nowrap">
                PROCESADA
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2">
            <Campo label="Nº Orden"><Input value={form.numero_compra} onChange={(e) => set('numero_compra', e.target.value)} disabled={soloLecturaBase} placeholder="Auto" /></Campo>
            <Campo label="Proveedor" required><Select value={form.proveedor_id} onChange={(e) => set('proveedor_id', e.target.value)} disabled={soloLecturaBase}><option value="">Seleccionar</option>{proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</Select></Campo>
            <Campo label="Factura"><Input value={form.factura_numero} onChange={(e) => set('factura_numero', e.target.value)} disabled={soloLecturaBase} /></Campo>
            <Campo label="Fecha" required><Input type="date" value={form.fecha_compra} onChange={(e) => set('fecha_compra', e.target.value)} disabled={soloLecturaBase} /></Campo>
            <div className="xl:col-span-2"><Campo label="Observaciones"><Input value={form.observaciones} onChange={(e) => set('observaciones', e.target.value)} disabled={soloLecturaBase} /></Campo></div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between"><h3 className="text-xs font-black text-slate-700 dark:text-slate-200 uppercase tracking-wide">Productos</h3>{!soloLecturaBase && <Boton variante="neutral" tamano="sm" icono="mas" onClick={agregarGrupo}>Agregar producto</Boton>}</div>
            {grupos.map((g) => (
              <div key={g._key} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end">
                  <div className="md:col-span-4">
                    <Campo label="Producto (tabla productos)">
                      <select className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs" value={g.producto_id} onChange={(e) => cargarProductoGrupo(g._key, e.target.value)} disabled={soloLecturaBase}>
                        <option value="">Seleccionar producto...</option>
                        {productos.map((p) => <option key={p.id} value={p.id}>{(p.codigo ? `${p.codigo} - ` : '')}{p.nombre}</option>)}
                      </select>
                    </Campo>
                  </div>
                  <div className="md:col-span-6 text-[11px] text-slate-500">
                    {g.productoInfo ? <span className="inline-flex flex-wrap gap-x-3 gap-y-1"><b className="text-slate-700 dark:text-slate-200">{g.productoInfo.nombre}</b><span>Cód: <span className="font-mono">{g.productoInfo.codigo_producto || g.productoInfo.sku_base || '—'}</span></span><span>Cat: {g.productoInfo.categoria || g.productoInfo.categoria_nombre || '—'}</span><span>Marca: {g.productoInfo.marca || g.productoInfo.marca_nombre || '—'}</span></span> : 'Selecciona un producto para ver sus detalles.'}
                  </div>
                  <div className="md:col-span-2 flex justify-end">{!soloLecturaBase && <Boton variante="peligro" tamano="sm" icono="papelera" onClick={() => quitarGrupo(g._key)} disabled={grupos.length === 1}>Quitar</Boton>}</div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs min-w-[980px]">
                    <thead className="text-slate-500 bg-slate-50 dark:bg-slate-900/40">
                      <tr>
                        <th className="text-left px-2 py-2 font-bold">SKU</th>
                        <th className="text-right px-2 py-2 font-bold">Stock</th>
                        <th className="text-left px-2 py-2 font-bold">Almacén</th>
                        <th className="text-left px-2 py-2 font-bold">Ubicación</th>
                        <th className="text-left px-2 py-2 font-bold">Color / Talla</th>
                        <th className="text-right px-2 py-2 font-bold w-20">Cant.</th>
                        <th className="text-right px-2 py-2 font-bold w-24">Costo</th>
                        <th className="text-right px-2 py-2 font-bold w-24">Precio</th>
                        <th className="text-right px-2 py-2 font-bold w-24">Importe</th>
                      </tr>
                    </thead>
                    <tbody>
                      {g.cargandoVars ? <tr><td colSpan={9} className="px-2 py-6 text-center text-slate-500">Cargando detalles...</td></tr>
                      : !g.producto_id ? <tr><td colSpan={9} className="px-2 py-6 text-center text-slate-400">Selecciona un producto.</td></tr>
                      : g.variantes.length === 0 ? <tr><td colSpan={9} className="px-2 py-6 text-center text-amber-600">Sin detalles registrados.</td></tr>
                      : g.variantes.map((v) => {
                        const importe = Math.max(0, Number(v.cantidad || 0) * Number(v.costo_unitario || 0) - Number(v.descuento || 0));
                        return (
                          <tr key={v._key} className="border-t border-slate-100 dark:border-slate-800">
                            <td className="px-2 py-1.5 font-mono text-[10px] text-slate-500">{v.sku || '—'}</td>
                            <td className="px-2 py-1.5 text-right text-slate-500">{Number(v.stock || 0).toLocaleString('es-VE')}</td>
                            <td className="px-2 py-1.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">{v.almacen_nombre || '—'}</td>
                            <td className="px-2 py-1.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">{v.ubicacion_nombre || '—'}</td>
                            <td className="px-2 py-1.5 whitespace-nowrap"><span className="inline-flex items-center gap-2"><span className="inline-block w-2.5 h-2.5 rounded-full border border-slate-300 dark:border-slate-600" style={{ background: v.color_hex || '#d1d5db' }} />{v.color || 'Sin color'}<span className="text-slate-400">/</span>{v.talla || 'Sin talla'}</span></td>
                            <td className="px-2 py-1.5"><input type="number" min="0" step="1" className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-1.5 py-1 text-xs text-right" value={v.cantidad} onChange={(e) => setVariante(g._key, v._key, 'cantidad', e.target.value)} disabled={soloLecturaBase} /></td>
                            <td className="px-2 py-1.5"><input type="number" min="0" step="0.01" className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-1.5 py-1 text-xs text-right" value={v.costo_unitario} onChange={(e) => setVariante(g._key, v._key, 'costo_unitario', e.target.value)} disabled={soloLecturaBase} /></td>
                            <td className="px-2 py-1.5"><input type="number" min="0" step="0.01" className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-1.5 py-1 text-xs text-right" value={v.precio} onChange={(e) => setVariante(g._key, v._key, 'precio', e.target.value)} disabled={soloLecturaBase} /></td>
                            <td className="px-2 py-1.5 text-right font-mono text-slate-700 dark:text-slate-200">{fmtUSD(importe)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <div className="w-full sm:w-72 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>Subtotal</span><span className="font-mono">{fmtUSD(subtotal)}</span></div>
              <div className="flex justify-between items-center gap-3 text-slate-600 dark:text-slate-300"><span>Descuento</span><input type="number" min="0" step="0.01" className="w-28 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs text-right" value={form.descuento} onChange={(e) => set('descuento', e.target.value)} disabled={soloLecturaBase} /></div>
              <div className="flex justify-between items-center gap-3 text-slate-600 dark:text-slate-300"><span>IVA %</span><div className="flex items-center gap-2"><input type="number" min="0" max="100" step="0.01" className="w-16 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs text-right" value={form.iva_tasa} onChange={(e) => set('iva_tasa', e.target.value)} disabled={soloLecturaBase} /><span className="w-20 text-right font-mono text-xs">{fmtUSD(ivaMonto)}</span></div></div>
              <div className="flex justify-between font-bold text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-700 pt-1.5"><span>Total</span><span className="font-mono">{fmtUSD(total)}</span></div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
