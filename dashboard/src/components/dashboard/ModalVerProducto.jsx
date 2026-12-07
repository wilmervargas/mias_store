import { useEffect, useMemo, useState } from 'react';
import { api, imagenUrl } from '../../services/api';
import Modal from '../ui/Modal';
import Boton from '../ui/Boton';
import { BadgeEstado } from '../ui/Tabla';

const fmt = (v) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return '—';
  return new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
};
const txt = (v) => (v === null || v === undefined || v === '' ? '—' : String(v));

function normalizarImagenes(producto, imgsApi) {
  const lista = [];
  const push = (src) => {
    if (!src) return;
    const key = String(src);
    if (lista.some((x) => x.key === key)) return;
    lista.push({ key, src });
  };
  const toUrl = (img) => {
    if (!img) return null;
    if (typeof img === 'string') return imagenUrl(img);
    const raw = img.url || img.imagen || img.ruta || img.archivo || img.nombre;
    if (!raw) return null;
    return imagenUrl(raw);
  };
  if (Array.isArray(imgsApi)) imgsApi.forEach((img) => push(toUrl(img)));
  if (Array.isArray(producto?.imagenes)) producto.imagenes.forEach((img) => push(toUrl(img)));
  push(toUrl(producto?.imagen));
  if (lista.length === 0) {
    lista.push({
      key: 'sin-imagen',
      src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"><rect width="100%25" height="100%25" fill="%23111827"/><text x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%239ca3af" font-size="34" font-family="Arial">Sin imagen</text></svg>',
    });
  }
  return lista;
}

export default function ModalVerProducto({ producto, onClose }) {
  const [detalle, setDetalle] = useState(producto || null);
  const [imagenes, setImagenes] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [fotoActiva, setFotoActiva] = useState(0);

  useEffect(() => { setDetalle(producto || null); setFotoActiva(0); }, [producto]);

  useEffect(() => {
    if (!producto?.id) return;
    let vivo = true;
    setCargando(true);
    Promise.all([
      api.get(`productos/${producto.id}`),
      api.get(`productos/${producto.id}/imagenes`),
    ]).then(([resProd, resImgs]) => {
      if (!vivo) return;
      if (resProd?.success && resProd.datos) {
        const d = resProd.datos;
        setDetalle((prev) => ({ ...(prev || {}), ...d, filas: d.filas ?? prev?.filas ?? d.presentaciones ?? prev?.presentaciones ?? [] }));
      }
      if (resImgs?.success) setImagenes(Array.isArray(resImgs.datos) ? resImgs.datos : []);
    }).finally(() => { if (vivo) setCargando(false); });
    return () => { vivo = false; };
  }, [producto?.id]);

  const p = detalle || producto || {};
  const fotos = useMemo(() => normalizarImagenes(p, imagenes), [p, imagenes]);
  const activa = fotos[Math.min(fotoActiva, fotos.length - 1)] || fotos[0];
  if (!producto) return null;

  const activo = Number(p.idestatus) === 1;
  const filas = Array.isArray(p.filas) ? p.filas : (Array.isArray(p.presentaciones) ? p.presentaciones : []);
  const stockTotal = filas.length > 0 ? filas.reduce((acc, f) => acc + Number(f.stock || 0), 0) : Number(p.stock || 0);

  const grupos = [];
  const map = new Map();
  filas.forEach((f) => {
    const almObj = f.almacen || {};
    const ubic0 = (Array.isArray(f.ubicaciones) ? f.ubicaciones[0] : null) || f.ubicacion || {};
    const spa0 = (Array.isArray(f.stock_por_almacen) ? f.stock_por_almacen[0] : null) || {};
    const almId = almObj.almacen_id || almObj.id || f.almacen_id || ubic0.almacen_id || spa0.almacen_id || 'sin';
    const key = String(almId);
    if (!map.has(key)) {
      map.set(key, {
        key,
        almacen: {
          ...spa0,
          ...ubic0,
          ...almObj,
          codigo: almObj.codigo || almObj.almacen_codigo || ubic0.almacen_codigo || spa0.codigo || spa0.almacen_codigo || f.almacen_codigo,
          nombre: almObj.nombre || almObj.almacen || ubic0.almacen || spa0.nombre || spa0.almacen || f.almacen_nombre,
          almacen_id: almId,
        },
        almacen_id: almId,
        items: [],
      });
      grupos.push(map.get(key));
    } else {
      const g = map.get(key);
      if (!g.almacen.codigo) g.almacen.codigo = almObj.codigo || almObj.almacen_codigo || ubic0.almacen_codigo || spa0.codigo || spa0.almacen_codigo || f.almacen_codigo;
      if (!g.almacen.nombre) g.almacen.nombre = almObj.nombre || almObj.almacen || ubic0.almacen || spa0.nombre || spa0.almacen || f.almacen_nombre;
    }
    map.get(key).items.push(f);
  });

  return (
    <Modal
      titulo={txt(p.nombre)}
      subtitulo={`${txt(p.codigo_producto || p.sku_base)} · Solo visualización`}
      icono="producto"
      onClose={onClose}
      maxW="max-w-6xl"
      footer={<Boton variante="neutral" onClick={onClose}>Cerrar</Boton>}
    >
      <div className="space-y-4">
        {cargando ? <div className="text-[11px] text-sky-600 dark:text-sky-300">Cargando información completa...</div> : null}

        <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-4">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-950 min-h-[340px] sm:min-h-[460px] flex items-center justify-center">
              <img
                src={activa?.src}
                alt={p.nombre || 'Producto'}
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"><rect width="100%25" height="100%25" fill="%23111827"/><text x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%239ca3af" font-size="34" font-family="Arial">Sin imagen</text></svg>'; }}
                className="max-h-[460px] w-full object-contain"
              />
              <div className="absolute left-3 top-3"><BadgeEstado activo={activo} /></div>
            </div>
            {fotos.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {fotos.map((f, i) => (
                  <button key={f.key} type="button" onClick={() => setFotoActiva(i)} className={`shrink-0 rounded-xl border overflow-hidden ${i === fotoActiva ? 'border-rose-500 ring-2 ring-rose-500/25' : 'border-slate-200 dark:border-slate-700'}`}>
                    <img src={f.src} alt={`Foto ${i + 1}`} className="h-16 w-16 sm:h-20 sm:w-20 object-cover bg-white dark:bg-slate-950" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 min-w-0">
            <div className="rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/40">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">{txt(p.categoria || p.categoria_nombre)}</span>
                {p.subcategoria || p.subcategoria_nombre ? <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{txt(p.subcategoria || p.subcategoria_nombre)}</span> : null}
              </div>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{txt(p.descripcion)}</p>

              {(() => {
                const costos = filas.length ? filas.map((f) => Number(f.costo)).filter((n) => Number.isFinite(n)) : [Number(p.costo)].filter((n) => Number.isFinite(n));
                const precios = filas.length ? filas.map((f) => Number(f.precio)).filter((n) => Number.isFinite(n)) : [Number(p.precio)].filter((n) => Number.isFinite(n));
                const costoTxt = costos.length ? (Math.min(...costos) === Math.max(...costos) ? `Bs ${fmt(costos[0])}` : `Bs ${fmt(Math.min(...costos))} - ${fmt(Math.max(...costos))}`) : '—';
                const precioTxt = precios.length ? (Math.min(...precios) === Math.max(...precios) ? `Bs ${fmt(precios[0])}` : `Bs ${fmt(Math.min(...precios))} - ${fmt(Math.max(...precios))}`) : '—';
                return (
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950/30">
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Costo</p>
                      <p className="mt-1 text-sm font-black text-slate-900 dark:text-white">{costoTxt}</p>
                    </div>
                    <div className="rounded-2xl border border-sky-200 bg-sky-50 px-3 py-2.5 dark:border-sky-500/20 dark:bg-sky-500/10">
                      <p className="text-[10px] font-black uppercase tracking-wider text-sky-700 dark:text-sky-300">Precio</p>
                      <p className="mt-1 text-sm font-black text-sky-700 dark:text-sky-300">{precioTxt}</p>
                    </div>
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 dark:border-emerald-500/20 dark:bg-emerald-500/10">
                      <p className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">Stock</p>
                      <p className="mt-1 text-sm font-black text-emerald-700 dark:text-emerald-300">{stockTotal} <span className="text-[10px] font-bold">{txt(p.unidad_abreviatura || p.unidad_medida)}</span></p>
                    </div>
                  </div>
                );
              })()}

              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-950/30"><p className="text-slate-400 uppercase font-bold text-[10px]">Marca</p><p className="font-semibold">{txt(p.marca || p.marca_nombre)}</p></div>
                <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-950/30"><p className="text-slate-400 uppercase font-bold text-[10px]">Modelo</p><p className="font-semibold">{txt(p.modelo || p.modelo_nombre)}</p></div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/40">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-3">Presentaciones</p>
              {filas.length === 0 ? (
                <p className="text-xs text-slate-500">Sin presentaciones registradas.</p>
              ) : (
                <div className="overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-[11px]">
                    <thead className="bg-slate-50 dark:bg-slate-900/70 text-slate-500 dark:text-slate-400">
                      <tr>
                        <th className="px-3 py-2 text-left font-bold">Almacén</th>
                        <th className="px-3 py-2 text-left font-bold">Ubicación</th>
                        <th className="px-3 py-2 text-left font-bold">Color / Talla-Medida</th>
                        <th className="px-3 py-2 text-right font-bold">Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {grupos.flatMap((g) => g.items.map((f, i) => {
                        const ubics = Array.isArray(f.ubicaciones) ? f.ubicaciones : (f.ubicacion ? [f.ubicacion] : []);
                        const ubicCod = [...new Set(ubics.map((u) => u.ruta_nombre || u.ruta || u.ubicacion_codigo || u.codigo).filter(Boolean))].join(', ') || f.ubicacion_codigo || f.ubicacion?.codigo || '-';
                        const stockFila = Number(f.stock ?? 0);
                        const almLabel = g.almacen?.codigo || g.almacen?.almacen_codigo || f.almacen_codigo || g.almacen?.nombre || (g.key === 'sin' ? 'Sin almacén' : `Almacén ${g.key}`);
                        return (
                          <tr key={`${g.key}-${f.id || i}`} className="border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                            <td className="px-3 py-2 align-middle">
                              {i === 0 ? (
                                <span className="rounded-md bg-sky-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">{almLabel}</span>
                              ) : <span className="text-transparent select-none">.</span>}
                            </td>
                            <td className="px-3 py-2 align-middle font-mono text-[10px] text-slate-600 dark:text-slate-300">{ubicCod}</td>
                            <td className="px-3 py-2 align-middle">
                              <div className="flex items-center gap-1.5">
                                <span className="w-4 h-4 rounded-full border border-slate-300 shadow-sm dark:border-slate-600 shrink-0" style={{ background: f.color_hex || f.codigo_hex || '#d1d5db' }} title={f.color || f.color_nombre || ''} />
                                <span className="text-slate-700 dark:text-slate-200">{txt(f.color || f.color_nombre)}</span>
                                <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{txt(f.talla || f.talla_nombre)}</span>
                              </div>
                            </td>
                            <td className="px-3 py-2 align-middle text-right">
                              <span className={`font-bold ${stockFila <= 0 ? 'text-rose-500' : 'text-slate-900 dark:text-white'}`}>{stockFila}</span>
                              <span className="ml-1 text-[10px] text-slate-500">{txt(p.unidad_abreviatura || p.unidad_medida)}</span>
                            </td>
                          </tr>
                        );
                      }))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
