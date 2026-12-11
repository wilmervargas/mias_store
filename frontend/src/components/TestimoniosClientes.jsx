import React, { useEffect, useRef, useState } from 'react';
import { api, API_BASE } from '../utils/api';
import { useAuth } from '../context/AuthContext';

function Estrellas({ valor = 5 }) {
  const v = Math.max(0, Math.min(5, Number(valor) || 0));
  return (
    <div className="inline-flex items-center gap-0.5 text-amber-400" aria-label={`${v} de 5`}>
      {[1,2,3,4,5].map((n) => <span key={n} className={n <= v ? '' : 'text-plum-200 dark:text-plum-600'}>★</span>)}
    </div>
  );
}

function urlMedia(archivo) {
  if (!archivo) return '';
  const v = String(archivo).trim();
  if (!v) return '';
  if (/^(https?:|data:|blob:)/i.test(v)) return v;
  return `${API_BASE}/imagenes/${v.replace(/^\/+/, '').replace(/^imagenes\//i, '')}`;
}

export default function TestimoniosClientes() {
  const { usuario } = useAuth();
  const puedeGestionar = !!usuario; // vendedor/admin/operador ingresan como usuario panel
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [enviando, setEnviando] = useState(false);

  const [nombre, setNombre] = useState('');
  const [opinion, setOpinion] = useState('');
  const [calificacion, setCalificacion] = useState(5);
  const [archivo, setArchivo] = useState(null);
  const [preview, setPreview] = useState('');
  const [tipoPreview, setTipoPreview] = useState('');
  const inputRef = useRef(null);

  const cargar = async () => {
    setCargando(true);
    try {
      const res = await api.get('testimonios');
      if (res?.success) setItems(Array.isArray(res.datos) ? res.datos : []);
      else setError(res?.error || 'No se pudieron cargar los testimonios.');
    } catch {
      setError('No se pudieron cargar los testimonios.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  useEffect(() => {
    return () => { if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview); };
  }, [preview]);

  const validarVideoDuracion = (file) => new Promise((resolve) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    const url = URL.createObjectURL(file);
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      const dur = Number(video.duration || 0);
      resolve(dur);
    };
    video.onerror = () => { URL.revokeObjectURL(url); resolve(0); };
    video.src = url;
  });

  const onArchivo = async (e) => {
    const file = e.target.files?.[0];
    setError(''); setOk('');
    if (!file) { setArchivo(null); setPreview(''); setTipoPreview(''); return; }

    const esVideo = file.type.startsWith('video/');
    const esImagen = file.type.startsWith('image/');
    if (!esVideo && !esImagen) {
      setError('Selecciona una imagen o un video.');
      e.target.value = '';
      return;
    }
    if (esVideo) {
      const dur = await validarVideoDuracion(file);
      if (!dur || dur > 3.2) {
        setError('El video debe durar máximo 3 segundos.');
        e.target.value = '';
        return;
      }
      if (file.size > 12 * 1024 * 1024) {
        setError('El video supera 12 MB.');
        e.target.value = '';
        return;
      }
      setTipoPreview('video');
    } else {
      if (file.size > 5 * 1024 * 1024) {
        setError('La imagen supera 5 MB.');
        e.target.value = '';
        return;
      }
      setTipoPreview('imagen');
    }
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
    setArchivo(file);
    setPreview(URL.createObjectURL(file));
  };

  const limpiarForm = () => {
    setNombre(''); setOpinion(''); setCalificacion(5); setArchivo(null);
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
    setPreview(''); setTipoPreview('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const guardar = async (e) => {
    e.preventDefault();
    setError(''); setOk('');
    if (!nombre.trim()) return setError('Indica el nombre del cliente.');
    if (!opinion.trim()) return setError('Escribe la opinión del cliente.');
    setEnviando(true);
    try {
      const fd = new FormData();
      fd.append('nombre_cliente', nombre.trim());
      fd.append('opinion', opinion.trim());
      fd.append('calificacion', String(calificacion));
      if (archivo) fd.append('archivo', archivo);
      const res = await api.postForm('testimonios', fd);
      if (!res?.success) { setError(res?.error || 'No se pudo guardar.'); return; }
      setOk('Testimonio publicado.');
      limpiarForm();
      await cargar();
    } catch {
      setError('No se pudo guardar el testimonio.');
    } finally {
      setEnviando(false);
    }
  };

  const eliminar = async (id) => {
    if (!window.confirm('¿Eliminar este testimonio?')) return;
    const res = await api.delete('testimonios', id);
    if (res?.success) {
      setItems((prev) => prev.filter((x) => x.id !== id));
    } else {
      setError(res?.error || 'No se pudo eliminar.');
    }
  };

  return (
    <section className="mt-10 rounded-[2rem] border border-cream-200/80 bg-white/70 p-6 shadow-sm backdrop-blur-sm dark:border-plum-700/70 dark:bg-plum-800/50 sm:p-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-blush-300/60 bg-white/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-blush-600 dark:border-blush-400/30 dark:bg-plum-900/40 dark:text-blush-300">
            ✦ Confianza real
          </span>
          <h2 className="mt-3 font-display text-2xl font-semibold text-plum-800 dark:text-cream-50 sm:text-3xl">Clientes satisfechos</h2>
          <p className="mt-2 max-w-2xl text-sm text-plum-500 dark:text-cream-200/70">
            Experiencias reales de quienes ya compraron en Mia&apos;s Store.
          </p>
        </div>
        <div className="rounded-full bg-sage-500/10 px-3 py-1.5 text-[11px] font-semibold text-sage-500 dark:text-emerald-300">
          {items.length} {items.length === 1 ? 'testimonio' : 'testimonios'}
        </div>
      </div>

      {puedeGestionar && (
        <form onSubmit={guardar} className="mt-6 rounded-2xl border border-cream-200 bg-cream-50/70 p-4 dark:border-plum-700 dark:bg-plum-900/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-plum-800 dark:text-cream-50">Agregar testimonio</p>
              <p className="text-[11px] text-plum-500 dark:text-cream-200/60">Visible para vendedor/admin/operador. Foto o video (máx. 3 segundos).</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-plum-400">Nombre del cliente *</span>
              <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={120} className="w-full rounded-xl border border-cream-200 bg-white/90 px-3 py-2 text-sm text-plum-800 outline-none focus:border-blush-400 dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50" placeholder="Ej. María G." />
            </label>
            <label className="block xl:col-span-2">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-plum-400">Opinión *</span>
              <input value={opinion} onChange={(e) => setOpinion(e.target.value)} maxLength={800} className="w-full rounded-xl border border-cream-200 bg-white/90 px-3 py-2 text-sm text-plum-800 outline-none focus:border-blush-400 dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50" placeholder="¿Qué opinó el cliente?" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-plum-400">Calificación</span>
              <select value={calificacion} onChange={(e) => setCalificacion(Number(e.target.value))} className="w-full rounded-xl border border-cream-200 bg-white/90 px-3 py-2 text-sm text-plum-800 outline-none focus:border-blush-400 dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50">
                {[5,4,3,2,1].map((n) => <option key={n} value={n}>{n} estrella{n===1?'':'s'}</option>)}
              </select>
            </label>
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="block flex-1">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-plum-400">Foto o video (máx. 3s)</span>
              <input ref={inputRef} type="file" accept="image/*,video/mp4,video/webm,video/quicktime" onChange={onArchivo} className="block w-full text-sm text-plum-600 file:mr-3 file:rounded-full file:border-0 file:bg-blush-100 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-blush-700 hover:file:bg-blush-200 dark:text-cream-200/70 dark:file:bg-plum-700 dark:file:text-cream-100" />
            </label>
            {preview && (
              <div className="h-20 w-20 overflow-hidden rounded-xl border border-cream-200 bg-white dark:border-plum-700">
                {tipoPreview === 'video'
                  ? <video src={preview} className="h-full w-full object-cover" muted playsInline autoPlay loop />
                  : <img src={preview} alt="Vista previa" className="h-full w-full object-cover" />}
              </div>
            )}
            <button type="submit" disabled={enviando} className="rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60">
              {enviando ? 'Publicando...' : 'Publicar testimonio'}
            </button>
          </div>
          {error && <p className="mt-2 text-[11px] font-semibold text-rose-600 dark:text-rose-300">{error}</p>}
          {ok && <p className="mt-2 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">{ok}</p>}
        </form>
      )}

      <div className="mt-6">
        {cargando ? (
          <p className="py-8 text-center text-sm text-plum-400 dark:text-cream-200/50">Cargando testimonios...</p>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-cream-300 bg-white/50 px-4 py-10 text-center dark:border-plum-700 dark:bg-plum-900/20">
            <p className="font-display text-lg font-semibold text-plum-700 dark:text-cream-100">Aún no hay testimonios</p>
            <p className="mt-1 text-sm text-plum-500 dark:text-cream-200/55">Cuando se publiquen, aparecerán aquí.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((t) => {
              const src = t.archivo_url || urlMedia(t.archivo);
              const esVideo = (t.tipo_media || '').toLowerCase() === 'video';
              return (
                <article key={t.id} className="overflow-hidden rounded-[1.5rem] border border-cream-200/90 bg-white/85 shadow-[0_18px_45px_-35px_rgba(74,47,59,0.45)] dark:border-plum-700/80 dark:bg-plum-800/70">
                  <div className="relative aspect-[4/5] bg-cream-100 dark:bg-plum-900/50">
                    {src ? (
                      esVideo ? (
                        <video src={src} className="h-full w-full object-cover" controls playsInline preload="metadata" />
                      ) : (
                        <img src={src} alt={`Cliente satisfecho ${t.nombre_cliente || ''}`} className="h-full w-full object-cover" loading="lazy" />
                      )
                    ) : (
                      <div className="grid h-full w-full place-items-center text-plum-300 dark:text-plum-600">
                        <span className="text-5xl">♡</span>
                      </div>
                    )}
                    {esVideo && <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-white">Video</span>}
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display text-base font-semibold text-plum-800 dark:text-cream-50">{t.nombre_cliente || 'Cliente'}</p>
                        <div className="mt-1"><Estrellas valor={t.calificacion ?? 5} /></div>
                      </div>
                      {puedeGestionar && (
                        <button type="button" onClick={() => eliminar(t.id)} className="rounded-full border border-rose-200 px-2.5 py-1 text-[10px] font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300">
                          Eliminar
                        </button>
                      )}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-plum-600 dark:text-cream-200/75">“{t.opinion}”</p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
