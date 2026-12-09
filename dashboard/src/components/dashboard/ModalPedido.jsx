import { useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { useToast } from '../ui/ToastProvider';
import { useConfirm } from '../ui/ConfirmProvider';
import Boton from '../ui/Boton';
import Modal from '../ui/Modal';
import { Campo, Input, Select } from '../ui/Campo';
import Icono from '../ui/Icono';

const hoy = () => new Date().toISOString().slice(0, 10);
const fmtUSD = (v) => `USD ${new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v || 0))}`;
const fmtBs = (v) => `Bs ${new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v || 0))}`;
const fmtTasa = (v) => new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 6 }).format(Number(v || 0));
const uid = () => Math.random().toString(36).slice(2, 10);
const grupoVacio = () => ({ _key: uid(), tipo: 'producto', producto_id: '', productoInfo: null, combo_id: '', comboInfo: null, variantes: [], cargandoVars: false });
const MODO_TASA = { usd_bcv: { label: 'Dólar BCV', base: 'USD' }, eur_bcv: { label: 'Euro BCV', base: 'EUR' }, usdt: { label: 'USDT', base: 'USDT' }, ajuste: { label: 'Ajustada', base: 'AJU' } };

export default function ModalPedido({ pedidoEditar, modo = 'crear', onClose, onGuardado }) {
  const toast = useToast();
  const confirmar = useConfirm();
  const esVer = modo === 'ver';
  const esEdicion = modo === 'editar' && pedidoEditar?.id;
  const pedidoId = pedidoEditar?.id;
  const soloLecturaBase = esVer || (pedidoEditar?.estado && pedidoEditar.estado !== 'borrador');
  const esAnulada = pedidoEditar?.estado === 'anulada';
  const esProcesada = pedidoEditar?.estado === 'procesada';

  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [combos, setCombos] = useState([]);
  const [grupos, setGrupos] = useState([grupoVacio()]);
  const [cuotasCredito, setCuotasCredito] = useState([]);
  const [tasas, setTasas] = useState({ USD: 1, EUR: 1, USDT: 1, AJU: 1 });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const [form, setForm] = useState({
    numero_pedido: '', cliente_id: '', factura_numero: '', fecha_factura: hoy(), fecha_pedido: hoy(),
    observaciones: '', descuento: 0, descuento_giftcard: 0, iva_tasa: 0, igtf_tasa: 0,
    tipo_pago: 'contado', num_cuotas: 2, periodo_dias: 15,
    moneda: 'USD', modo_tasa: 'usd_bcv', tasa_cambio: 1,
    es_delivery: 0,
    tipo_entrega: 'Local',
  });

  useEffect(() => {
    let activo = true;
    (async () => {
      setCargando(true);
      const [rp, rprod, rcombos, remp, rtasa] = await Promise.all([
        api.get('clientes', 'idestatus=1'),
        api.get('productos', 'todos=1'),
        api.get('combos', 'idestatus=1'),
        api.get('empresa'),
        api.get('tasas-cambio/resumen'),
      ]);
      if (!activo) return;
      if (rp.success) setClientes(rp.datos || []);
      if (rcombos.success) setCombos(Array.isArray(rcombos.datos) ? rcombos.datos : (rcombos.datos?.items || []));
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
      let mapaTasas = { USD: 1, EUR: 1, USDT: 1, AJU: 1 };
      if (rtasa.success) {
        const arr = Array.isArray(rtasa.datos) ? rtasa.datos : (rtasa.datos?.monedas || rtasa.datos?.tasas || []);
        for (const t of arr) {
          const base = String(t.moneda_base || t.moneda || '').toUpperCase();
          const val = Number(t.tasa || t.valor || t.monto || 0);
          if (base && val > 0) mapaTasas[base] = val;
        }
        setTasas(mapaTasas);
      }
      if (remp.success && !pedidoEditar) {
        const emp = remp.datos || {};
        setForm((f) => ({ ...f, iva_tasa: 0, igtf_tasa: f.igtf_tasa || Number(emp.igtf_rate ?? 0), tasa_cambio: mapaTasas.USD || 1 }));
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

  const cargarComboGrupo = async (groupKey, comboId) => {
    if (!comboId) {
      setGrupos((prev) => prev.map((g) => g._key === groupKey ? { ...g, combo_id: '', comboInfo: null, variantes: [], cargandoVars: false } : g));
      return;
    }
    setGrupos((prev) => prev.map((g) => g._key === groupKey ? { ...g, combo_id: String(comboId), comboInfo: null, variantes: [], cargandoVars: true } : g));
    const res = await api.get(`combos/${comboId}`);
    const combo = res.success ? (res.datos || null) : null;
    setGrupos((prev) => prev.map((g) => g._key === groupKey ? {
      ...g,
      comboInfo: combo,
      cargandoVars: false,
      variantes: combo ? [{ _key: uid(), cantidad: 1, precio: Number(combo.precio || 0), descuento: 0 }] : [],
    } : g));
  };

  const cambiarTipoGrupo = (groupKey, tipo) => setGrupos((prev) => prev.map((g) => {
    if (g._key !== groupKey || g.tipo === tipo) return g;
    return { ...g, tipo, producto_id: '', productoInfo: null, combo_id: '', comboInfo: null, variantes: [], cargandoVars: false };
  }));

  useEffect(() => {
    if (!pedidoEditar) return;
    let activo = true;
    (async () => {
      setForm({
        numero_pedido: pedidoEditar.numero_pedido || '', cliente_id: pedidoEditar.cliente_id || '',
        factura_numero: pedidoEditar.factura_numero || '',
        fecha_factura: String(pedidoEditar.fecha_factura || hoy()).slice(0, 10),
        fecha_pedido: String(pedidoEditar.fecha_pedido || hoy()).slice(0, 10),
        observaciones: pedidoEditar.observaciones || '', descuento: Number(pedidoEditar.descuento || 0),
        descuento_giftcard: Number(pedidoEditar.descuento_giftcard || 0),
        iva_tasa: 0, igtf_tasa: Number(pedidoEditar.igtf_tasa ?? 0),
        tipo_pago: pedidoEditar.tipo_pago || 'contado',
        num_cuotas: Number(pedidoEditar.num_cuotas || 2),
        periodo_dias: Number(pedidoEditar.periodo_dias || 15),
        moneda: pedidoEditar.moneda || 'USD',
        modo_tasa: pedidoEditar.modo_tasa || 'usd_bcv',
        tasa_cambio: Number(pedidoEditar.tasa_cambio || 1),
        es_delivery: Number(pedidoEditar.es_delivery || 0) ? 1 : 0,
        tipo_entrega: pedidoEditar.tipo_entrega || (Number(pedidoEditar.es_delivery || 0) ? 'Delivery Pago' : 'Local'),
      });
      if (Array.isArray(pedidoEditar.cuotas)) {
        setCuotasCredito(pedidoEditar.cuotas.map((c, i) => ({ ...c, numero_cuota: c.numero_cuota || i + 1, fecha_vencimiento: String(c.fecha_vencimiento || '').slice(0,10) })));
      }
      const detalle = pedidoEditar.detalle || [];
      const porClave = new Map();
      for (const d of detalle) {
        const esCombo = (d.tipo_linea || 'producto') === 'combo';
        const clave = esCombo
          ? `combo:${d.combo_id || 0}`
          : `prod:${d.producto_cabecera_id || d.producto_id || ''}`;
        if (!porClave.has(clave)) porClave.set(clave, { esCombo, items: [] });
        porClave.get(clave).items.push(d);
      }
      const nuevos = [];
      for (const [clave, entrada] of porClave.entries()) {
        const g = grupoVacio();

        if (entrada.esCombo) {
          const comboId = String(clave.split(':')[1] || '');
          g.tipo = 'combo';
          g.combo_id = comboId;
          const res = await api.get(`combos/${comboId}`);
          g.comboInfo = res.success ? (res.datos || null) : null;
          const d = entrada.items[0];
          g.variantes = [{
            _key: uid(),
            cantidad: Number(d.cantidad || 0),
            precio: d.precio != null ? Number(d.precio) : Number(g.comboInfo?.precio || 0),
            descuento: Number(d.descuento || 0),
          }];
          nuevos.push(g);
          continue;
        }

        const cab = clave.slice(5);
        g.producto_id = String(cab);
        const res = await api.get(`productos/${cab}`);
        if (res.success) {
          g.productoInfo = res.datos || null;
          g.variantes = (res.datos?.filas || []).map((f) => mapFila(f, entrada.items.find((d) => Number(d.producto_id) === Number(f.id))));
        } else {
          g.variantes = entrada.items.map((d) => ({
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
  }, [pedidoEditar]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const agregarGrupo = () => setGrupos((prev) => [...prev, grupoVacio()]);
  const quitarGrupo = (key) => setGrupos((prev) => prev.length === 1 ? prev : prev.filter((g) => g._key !== key));
  const setVariante = (groupKey, varKey, campo, valor) => setGrupos((prev) => prev.map((g) => g._key !== groupKey ? g : ({ ...g, variantes: g.variantes.map((v) => v._key === varKey ? { ...v, [campo]: valor } : v) })));

  const lineasPedido = useMemo(() => {
    const out = [];
    for (const g of grupos) for (const v of g.variantes) {
      if (Number(v.cantidad || 0) > 0) {
        out.push({
          ...v,
          tipo_linea: g.tipo === 'combo' ? 'combo' : 'producto',
          combo_id: g.tipo === 'combo' ? Number(g.combo_id || 0) : null,
          importe: Math.max(0, Number(v.cantidad || 0) * Number(v.precio || 0) - Number(v.descuento || 0)),
        });
      }
    }
    return out;
  }, [grupos]);

  const subtotal = lineasPedido.reduce((a, l) => a + l.importe, 0);
  const descuentoGeneral = Math.max(0, Number(form.descuento || 0));
  const baseSinGift = Math.max(0, subtotal - descuentoGeneral);
  const descuentoGiftcardPct = Math.max(0, Math.min(100, Number(form.descuento_giftcard || 0)));
  const descuentoGiftcardMonto = baseSinGift * (descuentoGiftcardPct / 100);
  const base = Math.max(0, baseSinGift - descuentoGiftcardMonto);
  const ivaTasa = 0;
  const igtfTasa = Math.max(0, Math.min(100, Number(form.igtf_tasa || 0)));
  const ivaMonto = 0;
  const igtfMonto = base * (igtfTasa / 100);
  const total = Math.max(0, base + ivaMonto + igtfMonto);
  const tasaAplicada = Math.max(0, Number(form.tasa_cambio || 0));
  const totalBs = total * (tasaAplicada > 0 ? tasaAplicada : 0);
  const clienteSeleccionado = clientes.find((c) => String(c.id) === String(form.cliente_id));
  const tieneGiftcard = Number(clienteSeleccionado?.tiene_giftcard) === 1;

  const generarCuotasCredito = (base = form, totalBase = total) => {
    const n = Math.max(1, Number(base.num_cuotas || 2));
    const periodo = Math.max(1, Number(base.periodo_dias || 15));
    const baseDate = new Date((base.fecha_pedido || hoy()) + 'T00:00:00');
    const dia = baseDate.getDate();
    const primera = new Date(baseDate);
    if (dia <= 15) primera.setDate(15);
    else {
      const ultimo = new Date(primera.getFullYear(), primera.getMonth() + 1, 0).getDate();
      primera.setDate(Math.min(30, ultimo));
    }
    if (primera < baseDate) primera.setDate(primera.getDate() + 15);
    const montoBase = Math.round((totalBase / n) * 100) / 100;
    let acum = 0;
    return Array.from({ length: n }, (_, i) => {
      const f = new Date(primera);
      if (i > 0) f.setDate(f.getDate() + i * periodo);
      const monto = i === n - 1 ? Math.max(0, Math.round((totalBase - acum) * 100) / 100) : montoBase;
      acum += monto;
      return { numero_cuota: i + 1, fecha_vencimiento: f.toISOString().slice(0, 10), monto, estado: 'pendiente' };
    });
  };

  useEffect(() => {
    if (form.tipo_pago !== 'credito') { setCuotasCredito([]); return; }
    // Si estamos cargando un pedido existente con cuotas, no sobreescribir en el primer montaje
    if (pedidoEditar?.cuotas?.length && cuotasCredito.length === 0) {
      setCuotasCredito(pedidoEditar.cuotas.map((c, i) => ({ ...c, numero_cuota: c.numero_cuota || i + 1, fecha_vencimiento: String(c.fecha_vencimiento || '').slice(0,10) })));
      return;
    }
    setCuotasCredito(generarCuotasCredito());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.tipo_pago, form.num_cuotas, form.periodo_dias, form.fecha_pedido, total]);

  const payload = () => ({
    numero_pedido: form.numero_pedido, cliente_id: Number(form.cliente_id),
    factura_numero: form.factura_numero, fecha_factura: form.fecha_factura || null, fecha_pedido: form.fecha_pedido, observaciones: form.observaciones,
    descuento: descuentoGeneral, descuento_giftcard: descuentoGiftcardPct, iva_tasa: ivaTasa, igtf_tasa: igtfTasa,
    tipo_pago: form.tipo_pago,
    num_cuotas: form.tipo_pago === 'credito' ? Number(form.num_cuotas || 2) : null,
    periodo_dias: form.tipo_pago === 'credito' ? Number(form.periodo_dias || 15) : null,
    cuotas: form.tipo_pago === 'credito' ? cuotasCredito : [],
    moneda: form.moneda || 'USD',
    modo_tasa: form.modo_tasa || 'usd_bcv',
    tasa_cambio: Number(form.tasa_cambio || 1),
    es_delivery: form.tipo_entrega && !['Local', 'En Mano'].includes(form.tipo_entrega) ? 1 : 0,
    tipo_entrega: form.tipo_entrega || 'Local',
    detalle: lineasPedido.map((l) => l.tipo_linea === 'combo'
      ? {
          tipo_linea: 'combo',
          combo_id: Number(l.combo_id),
          cantidad: Number(l.cantidad),
          descuento: Number(l.descuento || 0),
          precio: Number(l.precio || 0),
        }
      : {
          tipo_linea: 'producto',
          producto_id: Number(l.detalle_id),
          almacen_id: Number(l.almacen_id),
          ubicacion_id: l.ubicacion_id ? Number(l.ubicacion_id) : null,
          cantidad: Number(l.cantidad),
          costo_unitario: Number(l.costo_unitario),
          descuento: Number(l.descuento || 0),
          precio: Number(l.precio || 0),
        }),
  });

  const validar = () => {
    if (!form.cliente_id) return 'Selecciona un cliente';
    if (!form.fecha_pedido) return 'La fecha de pedido es obligatoria';
    const det = payload().detalle;
    if (det.length === 0) return 'Coloca cantidad a pedidor en al menos un detalle';
    for (const l of det) {
      if (l.tipo_linea === 'combo') {
        if (!l.combo_id) return 'Selecciona un combo en una de las líneas';
      } else if (!l.almacen_id) {
        return 'Un detalle con cantidad no tiene almacén/ubicación asignada';
      }
    }
    for (const g of grupos) {
      if (g.tipo !== 'combo' || !g.combo_id) continue;
      const cant = g.variantes.reduce((a, v) => a + Number(v.cantidad || 0), 0);
      if (cant > 0 && g.comboInfo && cant > Number(g.comboInfo.disponibilidad || 0)) {
        return `Stock insuficiente para el combo "${g.comboInfo.nombre}". Disponible: ${Number(g.comboInfo.disponibilidad || 0)}`;
      }
    }
    return null;
  };

  const guardarBorrador = async () => {
    const err = validar();
    if (err) return toast.dialogo({ titulo: 'Datos incompletos', mensaje: err, tono: 'advertencia' });
    setGuardando(true);
    try {
      const res = esEdicion ? await api.put('pedidos', pedidoId, payload()) : await api.post('pedidos', payload());
      if (res.success) { toast.exito(res.datos?.mensaje || res.mensaje || 'Borrador guardado'); onGuardado?.(); onClose?.(); }
      else toast.dialogo({ titulo: 'No se pudo guardar', mensaje: res.error || 'Error al guardar el pedido', tono: 'error' });
    } catch (e) {
      toast.dialogo({ titulo: 'Error', mensaje: e?.message || 'Error inesperado al guardar', tono: 'error' });
    } finally { setGuardando(false); }
  };

  const procesarPedido = async () => {
    const err = validar();
    if (err) return toast.dialogo({ titulo: 'Datos incompletos', mensaje: err, tono: 'advertencia' });
    const ok = await confirmar({ titulo: 'Procesar orden de pedido', mensaje: 'Se procesará el pedido y se descontará del inventario. ¿Continuar?', variante: 'exito', textoConfirmar: 'Sí, procesar', icono: 'check' });
    if (!ok) return;
    setProcesando(true);
    try {
      let id = pedidoId;
      const saveRes = esEdicion || !id ? (esEdicion ? await api.put('pedidos', pedidoId, payload()) : await api.post('pedidos', payload())) : { success: true };
      if (!saveRes.success) { toast.dialogo({ titulo: 'No se pudo guardar', mensaje: saveRes.error || 'No se pudo guardar antes de procesar', tono: 'error' }); return; }
      id = saveRes.datos?.id || pedidoId || id;
      const res = await api.post(`pedidos/${id}/procesar`, {});
      if (res.success) {
        toast.exito(res.datos?.mensaje || 'Pedido procesado');
        const pedidoInfo = { id, numero_pedido: pedidoEditar?.numero_pedido || saveRes?.datos?.numero_pedido || '', cliente_nombre: clientes.find(c => String(c.id) === String(form.cliente_id))?.nombre || '', total, tipo_pago: form.tipo_pago };
        onGuardado?.({ procesado: true, pedido: pedidoInfo });
        onClose?.();
        if ((form.tipo_pago || 'contado') !== 'credito') {
          // El listado abrira el registro de pago automaticamente
        }
      }
      else toast.dialogo({ titulo: 'No se pudo procesar', mensaje: res.error || 'Error al procesar el pedido', tono: 'error' });
    } catch (e) {
      toast.dialogo({ titulo: 'Error', mensaje: e?.message || 'Error inesperado', tono: 'error' });
    } finally { setProcesando(false); }
  };

  return (
    <Modal
      titulo={esVer ? `Pedido ${pedidoEditar?.numero_pedido || ''}` : esEdicion ? `Editar ${pedidoEditar?.numero_pedido || ''}` : 'Nuevo pedido'}
      subtitulo="Registra el pedido, define tipo de pago, agrega líneas y revisa totales antes de guardar o procesar."
      icono="pedido" onClose={onClose} maxW="max-w-[96vw]"
      footer={soloLecturaBase ? <Boton variante="neutral" onClick={onClose}>Cerrar</Boton> : (
        <>
          <Boton variante="neutral" onClick={onClose} disabled={guardando || procesando}>Cancelar</Boton>
          <Boton variante="exito" icono="guardar" onClick={guardarBorrador} cargando={guardando} disabled={procesando}>Guardar borrador</Boton>
          <Boton variante="primario" icono="check" onClick={procesarPedido} cargando={procesando} disabled={guardando}>Procesar</Boton>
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
          {esVer && (
            <div className="grid gap-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 p-4 text-sm sm:grid-cols-2 xl:grid-cols-4 border border-slate-200 dark:border-slate-800">
              <div><p className="text-[10px] uppercase tracking-wide text-slate-500">Nº Orden/Pedido</p><p className="mt-1 font-semibold text-slate-900 dark:text-white">{form.numero_pedido || '—'}</p></div>
              <div><p className="text-[10px] uppercase tracking-wide text-slate-500">Fecha Ord</p><p className="mt-1 font-semibold text-slate-900 dark:text-white">{String(form.fecha_pedido||'').slice(0,10).split('-').reverse().join('/') || '—'}</p></div>
              <div><p className="text-[10px] uppercase tracking-wide text-slate-500">Factura / Fecha</p><p className="mt-1 font-semibold text-slate-900 dark:text-white">{form.factura_numero || '—'}{form.fecha_factura ? ` · ${String(form.fecha_factura).slice(0,10).split('-').reverse().join('/')}` : ''}</p></div>
              <div><p className="text-[10px] uppercase tracking-wide text-slate-500">Tipo de pago</p><p className="mt-1 font-semibold text-slate-900 dark:text-white">{form.tipo_pago === 'credito' ? `Crédito (${form.num_cuotas} cuotas / ${form.periodo_dias} días)` : 'Contado'}</p></div>
                          <div><p className="text-[10px] uppercase tracking-wide text-slate-500">Tipo de entrega</p><p className="mt-1 font-semibold text-slate-900 dark:text-white">{form.tipo_entrega || 'Local'}</p></div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
            <div>
              <h3 className="text-xs font-black text-slate-700 dark:text-slate-200 uppercase tracking-wide">Datos del pedido</h3>
              <p className="text-[11px] text-slate-500">Encabezado, cliente, factura y condiciones de pago.</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-[1fr_1fr_1.45fr_1fr_1fr_1fr_1fr] gap-2 items-end">
              <Campo label="Nº Orden/Pedido"><Input value={form.numero_pedido} onChange={(e) => set('numero_pedido', e.target.value)} disabled={soloLecturaBase} placeholder="Auto" className="!py-2 !h-[34px] !w-full" /></Campo>
              <Campo label="Fecha Ord" required><Input type="date" value={form.fecha_pedido} onChange={(e) => set('fecha_pedido', e.target.value)} disabled={soloLecturaBase} className="!py-2 !h-[34px] !min-w-0 !max-w-none !w-full" /></Campo>
              <Campo label="Cliente" required>
                <Select
                  className="!py-2 !h-[34px] !w-full"
                  value={form.cliente_id}
                  onChange={(e) => {
                    const id = e.target.value;
                    const cli = clientes.find((c) => String(c.id) === String(id));
                    const pct = cli && Number(cli.tiene_giftcard) === 1 ? Number(cli.descuento_giftcard || 0) : 0;
                    setForm((f) => ({ ...f, cliente_id: id, descuento_giftcard: pct }));
                  }}
                  disabled={soloLecturaBase}
                >
                  <option value="">Seleccionar</option>
                  {clientes.map((p) => <option key={p.id} value={p.id}>{p.nombre}{Number(p.tiene_giftcard) === 1 ? ` (GiftCard ${Number(p.descuento_giftcard || 0)}%)` : ''}</option>)}
                </Select>
              </Campo>
              <Campo label="Nº Factura"><Input value={form.factura_numero} onChange={(e) => set('factura_numero', e.target.value)} disabled={soloLecturaBase} className="!py-2 !h-[34px] !w-full" /></Campo>
              <Campo label="Fecha Factura"><Input type="date" value={form.fecha_factura || ''} onChange={(e) => set('fecha_factura', e.target.value)} disabled={soloLecturaBase} className="!py-2 !h-[34px] !min-w-0 !max-w-none !w-full" /></Campo>
              <Campo label="Tipo de pago">
                <Select className="!py-2 !h-[34px] !w-full" value={form.tipo_pago} onChange={(e) => set('tipo_pago', e.target.value)} disabled={soloLecturaBase}>
                  <option value="contado">Contado</option>
                  <option value="credito">Crédito</option>
                </Select>
              </Campo>
              <Campo label="Tipo de entrega">
                <Select className="!py-2 !h-[34px]" value={form.tipo_entrega || 'Local'} onChange={(e) => set('tipo_entrega', e.target.value)} disabled={soloLecturaBase}>
                  <option value="Local">Local</option>
                  <option value="En Mano">En Mano</option>
                  <option value="Delivery Gratis">Delivery Gratis</option>
                  <option value="Delivery Pago">Delivery Pago</option>
                  <option value="Encomienda">Encomienda</option>
                  <option value="Punto de Encuentro">Punto de Encuentro</option>
                  <option value="Otro">Otro</option>
                </Select>
              </Campo>
              {form.tipo_pago === 'credito' && (
                <>
                  <Campo label="Cuotas"><Input type="number" min="1" step="1" className="max-w-[90px]" value={form.num_cuotas} onChange={(e) => set('num_cuotas', e.target.value)} disabled={soloLecturaBase} /></Campo>
                  <Campo label="Periodo (días)"><Input type="number" min="1" step="1" className="max-w-[90px]" value={form.periodo_dias} onChange={(e) => set('periodo_dias', e.target.value)} disabled={soloLecturaBase} /></Campo>
                  <div className="col-span-2 md:col-span-4 xl:col-span-4">
                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Programación de cuotas</div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-3 gap-y-1 max-h-40 overflow-y-auto pr-1">
                      {cuotasCredito.map((c, idx) => (
                        <div key={idx} className="flex items-center gap-1 text-xs min-w-0">
                          <span className="w-4 shrink-0 text-slate-500">{c.numero_cuota || idx + 1}</span>
                          <input type="date" className="!w-[132px] !min-w-0 !max-w-[132px] rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-1 py-0 text-xs leading-tight" value={String(c.fecha_vencimiento || '').slice(0,10)} disabled={soloLecturaBase} onChange={(e) => { const v = e.target.value; setCuotasCredito((prev) => prev.map((x, i) => i === idx ? { ...x, fecha_vencimiento: v } : x)); }} />
                          <input type="number" min="0" step="0.01" className="w-16 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-1 py-0 text-xs text-right leading-tight" value={c.monto} disabled={soloLecturaBase} onChange={(e) => { const v = e.target.value; setCuotasCredito((prev) => prev.map((x, i) => i === idx ? { ...x, monto: v } : x)); }} />
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 space-y-3 bg-slate-50/40 dark:bg-slate-900/20">
              <div>
                <h4 className="text-[11px] font-black text-slate-700 dark:text-slate-200 uppercase tracking-wide">Tasa / Moneda de cálculo</h4>
                <p className="text-[11px] text-slate-500">Tasas traídas del módulo Divisas y Tasas. No son editables desde el pedido.</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <Campo label="Modo de tasa">
                  <Select value={form.modo_tasa} disabled={soloLecturaBase} onChange={(e) => {
                    const modo = e.target.value;
                    const base = MODO_TASA[modo]?.base || 'USD';
                    const tasa = Number(tasas[base] || 0);
                    setForm((f) => ({ ...f, modo_tasa: modo, moneda: base === 'AJU' ? 'USD' : base, tasa_cambio: tasa }));
                  }}>
                    <option value="usd_bcv">Dólar BCV</option>
                    <option value="eur_bcv">Euro BCV</option>
                    <option value="usdt">USDT</option>
                    <option value="ajuste">Ajustada</option>
                  </Select>
                </Campo>
                <Campo label={`Tasa (${MODO_TASA[form.modo_tasa]?.label || 'Tasa'})`}>
                  <Input type="text" value={fmtTasa(form.tasa_cambio)} disabled readOnly />
                </Campo>
                <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-col justify-end pb-1">
                  <span className="text-[10px] uppercase tracking-wide text-slate-500">Tasa aplicada</span>
                  <span className="font-semibold">{fmtTasa(form.tasa_cambio)} Bs</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-black text-slate-700 dark:text-slate-200 uppercase tracking-wide">Líneas del pedido</h3>
                <p className="text-[11px] text-slate-500">Elige producto o combo, indica cantidades y revisa importes.</p>
              </div>
              {!soloLecturaBase && <Boton variante="neutral" tamano="sm" icono="mas" onClick={agregarGrupo}>Agregar línea</Boton>}
            </div>
            {grupos.map((g, idx) => (
              <div key={g._key} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-3 bg-slate-50/40 dark:bg-slate-900/20">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">Línea {idx + 1}</span>
                  {!soloLecturaBase && <Boton variante="peligro" tamano="sm" icono="papelera" onClick={() => quitarGrupo(g._key)} disabled={grupos.length === 1}>Quitar</Boton>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end">
                  <div className="md:col-span-2">
                    <Campo label="Tipo">
                      <Select className="!py-2 !h-[34px]" value={g.tipo || 'producto'} onChange={(e) => cambiarTipoGrupo(g._key, e.target.value)} disabled={soloLecturaBase}>
                        <option value="producto">Producto</option>
                        <option value="combo">Combo</option>
                      </Select>
                    </Campo>
                  </div>

                  {g.tipo === 'combo' ? (
                    <>
                      <div className="md:col-span-4">
                        <Campo label="Combo">
                          <Select className="!py-2 !h-[34px]" value={g.combo_id} onChange={(e) => cargarComboGrupo(g._key, e.target.value)} disabled={soloLecturaBase}>
                            <option value="">Seleccionar combo...</option>
                            {combos.map((c) => <option key={c.id} value={c.id}>{(c.sku ? `${c.sku} - ` : '')}{c.nombre}</option>)}
                          </Select>
                        </Campo>
                      </div>
                      <div className="md:col-span-6 text-[11px] text-slate-500 pb-1">
                        {g.comboInfo ? (
                          <span className="inline-flex flex-wrap gap-x-3 gap-y-1">
                            <b className="text-slate-700 dark:text-slate-200">{g.comboInfo.nombre}</b>
                            <span>SKU: <span className="font-mono">{g.comboInfo.sku || '—'}</span></span>
                            <span>Disponibles: <b className="text-slate-700 dark:text-slate-200">{Number(g.comboInfo.disponibilidad || 0)}</b></span>
                            <span>Componentes: {g.comboInfo.detalle?.length || 0}</span>
                          </span>
                        ) : 'Selecciona un combo para ver su disponibilidad.'}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="md:col-span-4">
                        <Campo label="Producto">
                          <select className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 !h-[34px] text-xs" value={g.producto_id} onChange={(e) => cargarProductoGrupo(g._key, e.target.value)} disabled={soloLecturaBase}>
                            <option value="">Seleccionar producto...</option>
                            {productos.map((p) => <option key={p.id} value={p.id}>{(p.codigo ? `${p.codigo} - ` : '')}{p.nombre}</option>)}
                          </select>
                        </Campo>
                      </div>
                      <div className="md:col-span-6 text-[11px] text-slate-500 pb-1">
                        {g.productoInfo ? <span className="inline-flex flex-wrap gap-x-3 gap-y-1"><b className="text-slate-700 dark:text-slate-200">{g.productoInfo.nombre}</b><span>Cód: <span className="font-mono">{g.productoInfo.codigo_producto || g.productoInfo.sku_base || '—'}</span></span><span>Cat: {g.productoInfo.categoria || g.productoInfo.categoria_nombre || '—'}</span><span>Marca: {g.productoInfo.marca || g.productoInfo.marca_nombre || '—'}</span></span> : 'Selecciona un producto para ver sus detalles.'}
                      </div>
                    </>
                  )}
                </div>

                {g.tipo === 'combo' ? (
                  <>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs min-w-[720px]">
                        <thead className="text-slate-500 bg-slate-50 dark:bg-slate-900/40">
                          <tr>
                            <th className="text-left px-2 py-2 font-bold">SKU</th>
                            <th className="text-right px-2 py-2 font-bold w-24">Disponibles</th>
                            <th className="text-left px-2 py-2 font-bold">Componentes</th>
                            <th className="text-right px-2 py-2 font-bold w-20">Cant.</th>
                            <th className="text-right px-2 py-2 font-bold w-24">Precio</th>
                            <th className="text-right px-2 py-2 font-bold w-24">Importe</th>
                          </tr>
                        </thead>
                        <tbody>
                          {g.cargandoVars ? <tr><td colSpan={6} className="px-2 py-6 text-center text-slate-500">Cargando combo...</td></tr>
                          : !g.combo_id ? <tr><td colSpan={6} className="px-2 py-6 text-center text-slate-400">Selecciona un combo.</td></tr>
                          : g.variantes.map((v) => {
                            const importe = Math.max(0, Number(v.cantidad || 0) * Number(v.precio || 0) - Number(v.descuento || 0));
                            return (
                              <tr key={v._key} className="border-t border-slate-100 dark:border-slate-800">
                                <td className="px-2 py-1.5 font-mono text-[10px] text-slate-500">{g.comboInfo?.sku || '—'}</td>
                                <td className="px-2 py-1.5 text-right text-slate-500">{Number(g.comboInfo?.disponibilidad || 0).toLocaleString('es-VE')}</td>
                                <td className="px-2 py-1.5">
                                  <div className="flex flex-wrap gap-1">
                                    {(g.comboInfo?.detalle || []).map((c) => (
                                      <span key={c.id} className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                                        {Number(c.cantidad || 0)}× {c.producto_nombre}
                                      </span>
                                    ))}
                                  </div>
                                </td>
                                <td className="px-2 py-1.5"><input type="number" min="0" max={Number(g.comboInfo?.disponibilidad || 0) || undefined} step="1" className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-1.5 py-1 text-xs text-right" value={v.cantidad} onChange={(e) => setVariante(g._key, v._key, 'cantidad', e.target.value)} disabled={soloLecturaBase} /></td>
                                <td className="px-2 py-1.5"><input type="number" min="0" step="0.01" className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-1.5 py-1 text-xs text-right" value={v.precio} onChange={(e) => setVariante(g._key, v._key, 'precio', e.target.value)} disabled={soloLecturaBase} /></td>
                                <td className="px-2 py-1.5 text-right font-mono text-slate-700 dark:text-slate-200">{fmtUSD(importe)}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <>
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
                            const importe = Math.max(0, Number(v.cantidad || 0) * Number(v.precio || 0) - Number(v.descuento || 0));
                            return (
                              <tr key={v._key} className="border-t border-slate-100 dark:border-slate-800">
                                <td className="px-2 py-1.5 font-mono text-[10px] text-slate-500">{v.sku || '—'}</td>
                                <td className="px-2 py-1.5 text-right text-slate-500">{Number(v.stock || 0).toLocaleString('es-VE')}</td>
                                <td className="px-2 py-1.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">{v.almacen_nombre || '—'}</td>
                                <td className="px-2 py-1.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">{v.ubicacion_nombre || '—'}</td>
                                <td className="px-2 py-1.5 whitespace-nowrap"><span className="inline-flex items-center gap-2"><span className="inline-block w-2.5 h-2.5 rounded-full border border-slate-300 dark:border-slate-600" style={{ background: v.color_hex || '#d1d5db' }} />{v.color || 'Sin color'}<span className="text-slate-400">/</span>{v.talla || 'Sin talla'}</span></td>
                                <td className="px-2 py-1.5"><input type="number" min="0" step="1" className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-1.5 py-1 text-xs text-right" value={v.cantidad} onChange={(e) => setVariante(g._key, v._key, 'cantidad', e.target.value)} disabled={soloLecturaBase} /></td>
                                <td className="px-2 py-1.5"><input type="number" min="0" step="0.01" className="w-full rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 px-1.5 py-1 text-xs text-right text-slate-500 dark:text-slate-400" value={v.costo_unitario} disabled readOnly tabIndex={-1} /></td>
                                <td className="px-2 py-1.5"><input type="number" min="0" step="0.01" className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-1.5 py-1 text-xs text-right" value={v.precio} onChange={(e) => setVariante(g._key, v._key, 'precio', e.target.value)} disabled={soloLecturaBase} /></td>
                                <td className="px-2 py-1.5 text-right font-mono text-slate-700 dark:text-slate-200">{fmtUSD(importe)}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Campo label="Notas / Observaciones">
              <textarea className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm min-h-[96px]" value={form.observaciones} onChange={(e) => set('observaciones', e.target.value)} disabled={soloLecturaBase} placeholder="Observaciones, instrucciones de entrega, etc." />
            </Campo>
            <div className="flex justify-end">
              <div className="w-full sm:w-80 space-y-1.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-900/30">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Tasa aplicada <span className="text-[10px] text-slate-400">({({usd_bcv:'BCV USD', eur_bcv:'BCV EUR', usdt:'USDT', ajuste:'Ajuste'})[form.modo_tasa] || form.modo_tasa || 'Ajuste'})</span></span>
                  <span className="font-mono">{Number(form.tasa_cambio || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>Subtotal</span><span className="font-mono">{fmtUSD(subtotal)}</span></div>
                <div className="flex justify-between items-center gap-3 text-slate-600 dark:text-slate-300"><span>Descuento</span><input type="number" min="0" step="0.01" className="w-28 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs text-right" value={form.descuento} onChange={(e) => set('descuento', e.target.value)} disabled={soloLecturaBase} /></div>
                {tieneGiftcard && (
                  <div className="flex justify-between items-center gap-3 text-emerald-700 dark:text-emerald-300">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-flex px-1.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-500/15 text-[10px] font-bold">GiftCard</span>
                      <span>Descuento {Number(descuentoGiftcardPct || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%</span>
                    </span>
                    <span className="font-mono">- {fmtUSD(descuentoGiftcardMonto)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center gap-3 text-slate-600 dark:text-slate-300"><span>IVA %</span><div className="flex items-center gap-2"><input type="number" min="0" max="100" step="0.01" className="w-16 rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 px-2 py-1 text-xs text-right" value={0} disabled /><span className="w-20 text-right font-mono text-xs">{fmtUSD(0)}</span></div></div>
                <div className="flex justify-between font-bold text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-700 pt-1.5"><span>Total</span><span className="font-mono">{fmtUSD(total)}</span></div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>Equivalente en Bs</span><span className="font-mono">{fmtBs(totalBs)}</span></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

