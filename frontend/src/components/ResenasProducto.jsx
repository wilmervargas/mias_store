import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { nombreEmpresa, useEmpresa } from '../hooks/useEmpresa';

const TIPOS = [
  { id: 'resena', label: 'Reseña' },
  { id: 'pregunta', label: 'Pregunta' },
  { id: 'recomendacion', label: 'Recomendación' },
];

function Estrellas({ valor = 0, max = 5, tam = 'text-base', interactivo = false, onChange }) {
  const v = Math.max(0, Math.min(max, Number(valor) || 0));
  return (
    <div className={`inline-flex items-center gap-0.5 ${interactivo ? 'cursor-pointer' : ''}`} aria-label={`${v} de ${max} estrellas`}>
      {Array.from({ length: max }).map((_, i) => {
        const n = i + 1;
        const llena = n <= Math.round(v);
        return (
          <button
            key={n}
            type="button"
            disabled={!interactivo}
            onClick={() => interactivo && onChange?.(n)}
            className={`${tam} leading-none ${interactivo ? 'transition hover:scale-110' : 'cursor-default'} ${llena ? 'text-amber-400' : 'text-plum-200 dark:text-plum-600'}`}
            aria-label={`${n} estrella${n === 1 ? '' : 's'}`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}

function fechaCorta(valor) {
  if (!valor) return '';
  const d = new Date(String(valor).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('es-VE', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function ResumenEstrellas({ resumen, compacto = false }) {
  const promedio = Number(resumen?.promedio || 0);
  const total = Number(resumen?.total_calificaciones || 0);
  if (compacto) {
    return (
      <div className="inline-flex items-center gap-1.5">
        <Estrellas valor={promedio} tam="text-sm" />
        <span className="text-[11px] font-semibold text-plum-600 dark:text-cream-100/80">
          {promedio > 0 ? promedio.toFixed(1) : 'Nuevo'}
        </span>
        {total > 0 && <span className="text-[10px] text-plum-400 dark:text-cream-200/50">({total})</span>}
      </div>
    );
  }
  const dist = resumen?.distribucion || {};
  const maxDist = Math.max(1, ...[5,4,3,2,1].map((n) => Number(dist[n] || 0)));
  return (
    <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-start">
      <div className="rounded-2xl border border-cream-200 bg-white/70 px-4 py-3 text-center dark:border-plum-700 dark:bg-plum-900/40">
        <div className="font-display text-3xl font-semibold text-plum-800 dark:text-cream-50">{promedio > 0 ? promedio.toFixed(1) : '—'}</div>
        <Estrellas valor={promedio} tam="text-lg" />
        <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-plum-400 dark:text-cream-200/50">
          {total} {total === 1 ? 'calificación' : 'calificaciones'}
        </div>
      </div>
      <div className="space-y-1.5">
        {[5,4,3,2,1].map((n) => {
          const cant = Number(dist[n] || 0);
          const pct = Math.round((cant / maxDist) * 100);
          return (
            <div key={n} className="flex items-center gap-2 text-[10px]">
              <span className="w-6 font-semibold text-plum-500 dark:text-cream-200/60">{n}★</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-cream-200/80 dark:bg-plum-700">
                <div className="h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
              </div>
              <span className="w-5 text-right text-plum-400 dark:text-cream-200/50">{cant}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ResenasProducto({ productoBaseId, nombreProducto }) {
  const { cliente } = useAuth();
  const empresa = useEmpresa();
  const [data, setData] = useState({ resumen: { promedio: 0, total: 0, total_calificaciones: 0, distribucion: {} }, items: [] });
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [filtro, setFiltro] = useState('todas');

  const [tipo, setTipo] = useState('resena');
  const [calificacion, setCalificacion] = useState(5);
  const [comentario, setComentario] = useState('');
  const [nombreAutor, setNombreAutor] = useState('');

  const cargar = async () => {
    if (!productoBaseId) return;
    setCargando(true);
    try {
      const res = await api.get('resenas', `producto_id=${encodeURIComponent(productoBaseId)}`);
      if (res?.success && res.datos) setData({ resumen: res.datos.resumen || data.resumen, items: res.datos.items || [] });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); /* eslint-disable-next-line */ }, [productoBaseId]);

  useEffect(() => {
    if (cliente?.nombre && !nombreAutor) setNombreAutor(cliente.nombre);
  }, [cliente, nombreAutor]);

  const itemsFiltrados = useMemo(() => {
    const items = Array.isArray(data.items) ? data.items : [];
    if (filtro === 'todas') return items;
    return items.filter((i) => i.tipo === filtro);
  }, [data.items, filtro]);

  const enviar = async (e) => {
    e.preventDefault();
    setError(''); setOk('');
    if (!comentario.trim()) { setError('Escribe un comentario.'); return; }
    if (tipo === 'resena' && (!calificacion || calificacion < 1)) { setError('Selecciona una calificación.'); return; }
    setEnviando(true);
    try {
      const res = await api.post('resenas', {
        producto_id: productoBaseId,
        tipo,
        calificacion: tipo === 'resena' ? calificacion : (calificacion || null),
        comentario: comentario.trim(),
        nombre_autor: nombreAutor.trim() || cliente?.nombre || 'Cliente',
      });
      if (!res?.success) { setError(res?.error || 'No se pudo publicar.'); return; }
      setComentario('');
      if (tipo === 'resena') setCalificacion(5);
      setOk(tipo === 'pregunta' ? 'Tu pregunta fue publicada.' : '¡Gracias por tu opinión!');
      if (res.datos?.resumen) setData((prev) => ({ ...prev, resumen: res.datos.resumen, items: res.datos?.item ? [res.datos.item, ...(prev.items || [])] : prev.items }));
      else cargar();
    } catch {
      setError('No se pudo publicar. Intenta de nuevo.');
    } finally {
      setEnviando(false);
    }
  };

  const resumen = data.resumen || {};

  return (
    <div className="mt-5 border-t border-cream-200 pt-5 dark:border-plum-700">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-blush-600 dark:text-blush-300">Opiniones de la comunidad</p>
          <h3 className="mt-1 font-display text-lg font-semibold text-plum-800 dark:text-cream-50">Calificaciones y foro</h3>
          <p className="mt-1 text-[11px] text-plum-500 dark:text-cream-200/60">Comparte tu experiencia, haz una pregunta o deja una recomendación sobre este producto.</p>
        </div>
        <div className="rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
          ★ {Number(resumen.promedio || 0) > 0 ? Number(resumen.promedio).toFixed(1) : 'Nuevo'} / 5
        </div>
      </div>

      <ResumenEstrellas resumen={resumen} />

      {/* Formulario */}
      <form onSubmit={enviar} className="mt-5 rounded-2xl border border-cream-200 bg-cream-50/70 p-4 dark:border-plum-700 dark:bg-plum-900/30">
        <div className="flex flex-wrap gap-2">
          {TIPOS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTipo(t.id)}
              className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide transition ${tipo === t.id ? 'bg-blush-500 text-white' : 'border border-cream-200 bg-white/80 text-plum-600 hover:border-blush-300 dark:border-plum-700 dark:bg-plum-800/60 dark:text-cream-200/80'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-[auto_1fr] sm:items-start">
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-plum-400 dark:text-cream-200/50">
              {tipo === 'resena' ? 'Tu calificación' : 'Calificación (opcional)'}
            </p>
            <Estrellas valor={calificacion} tam="text-2xl" interactivo onChange={setCalificacion} />
            <p className="mt-1 text-[10px] text-plum-400 dark:text-cream-200/45">{calificacion}/5 estrellas</p>
          </div>
          <div className="space-y-2">
            {!cliente && (
              <input
                value={nombreAutor}
                onChange={(e) => setNombreAutor(e.target.value)}
                placeholder="Tu nombre (opcional)"
                maxLength={120}
                className="w-full rounded-xl border border-cream-200 bg-white/90 px-3 py-2 text-sm text-plum-800 outline-none focus:border-blush-400 dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50"
              />
            )}
            <textarea
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder={tipo === 'pregunta' ? `¿Tienes una pregunta sobre ${nombreProducto || 'este producto'}?` : tipo === 'recomendacion' ? 'Comparte una recomendación para otros compradores...' : 'Cuéntanos tu experiencia con este producto...'}
              rows={3}
              maxLength={1200}
              className="w-full rounded-xl border border-cream-200 bg-white/90 px-3 py-2 text-sm text-plum-800 outline-none focus:border-blush-400 dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10px] text-plum-400 dark:text-cream-200/45">
                {cliente ? `Publicando como ${cliente.nombre || 'cliente'}.` : 'Puedes publicar como invitado o iniciar sesión para identificarte.'}
              </p>
              <button
                type="submit"
                disabled={enviando}
                className="rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-2 text-[11px] font-bold text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                {enviando ? 'Publicando...' : 'Publicar'}
              </button>
            </div>
            {error && <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-300">{error}</p>}
            {ok && <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">{ok}</p>}
          </div>
        </div>
      </form>

      {/* Listado / foro */}
      <div className="mt-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-plum-400 dark:text-cream-200/50">Ver:</span>
          {[
            { id: 'todas', label: `Todas (${resumen.total || 0})` },
            { id: 'resena', label: 'Reseñas' },
            { id: 'pregunta', label: `Preguntas (${resumen.preguntas || 0})` },
            { id: 'recomendacion', label: 'Recomendaciones' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFiltro(f.id)}
              className={`rounded-full px-3 py-1 text-[10px] font-semibold transition ${filtro === f.id ? 'bg-plum-700 text-white dark:bg-blush-500' : 'bg-cream-100 text-plum-600 hover:bg-cream-200 dark:bg-plum-800 dark:text-cream-200/70'}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {cargando ? (
          <p className="py-4 text-center text-[11px] text-plum-400 dark:text-cream-200/50">Cargando opiniones...</p>
        ) : itemsFiltrados.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-cream-300 bg-white/50 px-4 py-6 text-center dark:border-plum-700 dark:bg-plum-900/20">
            <p className="font-display text-sm font-semibold text-plum-700 dark:text-cream-100">Aún no hay opiniones aquí</p>
            <p className="mt-1 text-[11px] text-plum-500 dark:text-cream-200/55">Sé la primera persona en calificar o hacer una pregunta sobre este producto.</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
            {itemsFiltrados.map((item) => (
              <article key={item.id} className="rounded-2xl border border-cream-200 bg-white/75 p-3.5 dark:border-plum-700 dark:bg-plum-900/35">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-blush-100 text-[11px] font-bold text-blush-700 dark:bg-blush-500/20 dark:text-blush-200">
                      {(item.nombre_autor || 'C').trim().charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-plum-800 dark:text-cream-50">{item.nombre_autor || 'Cliente'}</p>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${item.tipo === 'pregunta' ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300' : item.tipo === 'recomendacion' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'}`}>
                          {item.tipo === 'pregunta' ? 'Pregunta' : item.tipo === 'recomendacion' ? 'Recomendación' : 'Reseña'}
                        </span>
                        {item.calificacion ? <Estrellas valor={item.calificacion} tam="text-[11px]" /> : null}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] text-plum-400 dark:text-cream-200/45">{fechaCorta(item.created_at)}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-plum-600 dark:text-cream-200/80">{item.comentario}</p>

                {item.respuesta && (
                  <div className="mt-3 rounded-xl border border-blush-100 bg-blush-50/70 px-3 py-2.5 dark:border-blush-500/20 dark:bg-blush-500/10">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-blush-600 dark:text-blush-300">
                      Respuesta de {item.respuesta_nombre || nombreEmpresa(empresa)}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-[12px] leading-relaxed text-plum-600 dark:text-cream-200/75">{item.respuesta}</p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export { Estrellas };
