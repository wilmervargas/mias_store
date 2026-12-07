import React from 'react';
import { useTasas } from '../context/TasasContext';
import { formatearNumero, formatearFecha } from '../utils/formato';

const estilos = {
  USD: { acento: 'bg-emerald-400', borde: 'hover:border-emerald-300/80', activa: 'border-emerald-400/70 ring-2 ring-emerald-300/30', etiqueta: 'text-emerald-700 dark:text-emerald-300' },
  EUR: { acento: 'bg-indigo-400', borde: 'hover:border-indigo-300/80', activa: 'border-indigo-400/70 ring-2 ring-indigo-300/30', etiqueta: 'text-indigo-700 dark:text-indigo-300' },
  USDT: { acento: 'bg-cyan-400', borde: 'hover:border-cyan-300/80', activa: 'border-cyan-400/70 ring-2 ring-cyan-300/30', etiqueta: 'text-cyan-700 dark:text-cyan-300' },
};

export default function TasasDelDia({ compact = false }) {
  const { lista, cargando, tasaAplicada, setTasaAplicada, tasaActual } = useTasas();

  return (
    <section className={compact ? '' : 'card-soft p-5'}>
      <div className={`mb-3 flex flex-wrap items-end justify-between gap-2 ${compact ? '' : 'mb-4 gap-3'}`}>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-plum-400 dark:text-cream-200/60">
            Tasas del día
          </p>
          <p className="mt-1 text-xs text-plum-500 dark:text-cream-200/65">
            Tasa aplicada: <span className="font-semibold text-blush-600 dark:text-blush-300">{tasaActual?.label || 'Dólar BCV'}</span>
          </p>
        </div>
        {!compact && (
          <p className="text-[10px] font-medium text-plum-400 dark:text-cream-200/50">
            Toca una tasa para cambiar el equivalente en bolívares
          </p>
        )}
      </div>

      <div className={compact ? 'grid grid-cols-3 gap-2' : 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4'}>
        {lista.map((r) => {
          const st = estilos[r.id] || estilos.USD;
          const seleccionada = tasaAplicada === r.id;
          const disponible = Number(r.tasa) > 0;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => disponible && setTasaAplicada(r.id)}
              disabled={!disponible}
              className={`relative overflow-hidden rounded-2xl border bg-white/80 text-left shadow-sm transition-all dark:bg-plum-900/35 ${
                compact ? 'p-2.5' : 'p-4'
              } ${
                seleccionada ? st.activa : 'border-cream-200/90 dark:border-plum-700/70'
              } ${disponible ? `hover:-translate-y-0.5 hover:shadow-md ${st.borde}` : 'cursor-not-allowed opacity-70'}`}
              title={disponible ? `Aplicar ${r.label}` : 'Sin tasa registrada'}
            >
              <div className={`absolute -right-3 -top-3 h-16 w-16 rounded-full ${st.acento} opacity-[0.10]`} />
              <div className="relative">
                <div className="flex items-start justify-between gap-1">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${st.acento}`} />
                      <p className={`truncate font-black uppercase tracking-wide ${st.etiqueta} ${compact ? 'text-[9px]' : 'text-[11px]'}`}>{r.label}</p>
                    </div>
                    <p className={`mt-1.5 font-black text-plum-800 dark:text-cream-50 ${compact ? 'text-base leading-tight' : 'text-2xl'}`}>
                      {disponible ? formatearNumero(r.tasa, 2) : '—'}
                    </p>
                    <p className={`text-plum-500 dark:text-cream-200/60 ${compact ? 'mt-0.5 text-[9px]' : 'mt-1 text-[11px]'}`}>
                      por 1 {r.id === 'AJU' ? 'unidad' : r.id}
                    </p>
                  </div>
                  {!compact && (
                    <div className="flex flex-col items-end gap-1">
                      {disponible ? (
                        <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${r.es_del_dia ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'}`}>
                          {r.es_del_dia ? 'Del día' : 'Anterior'}
                        </span>
                      ) : null}
                      {seleccionada && disponible ? (
                        <span className="rounded-full bg-blush-100 px-2 py-0.5 text-[9px] font-bold text-blush-700 dark:bg-blush-500/15 dark:text-blush-300">
                          Aplicada
                        </span>
                      ) : null}
                    </div>
                  )}
                </div>

                {compact ? (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {disponible ? (
                      <span className={`rounded-full px-1.5 py-0.5 text-[8px] font-bold ${r.es_del_dia ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'}`}>
                        {r.es_del_dia ? 'Del día' : 'Anterior'}
                      </span>
                    ) : null}
                    {seleccionada && disponible ? (
                      <span className="rounded-full bg-blush-100 px-1.5 py-0.5 text-[8px] font-bold text-blush-700 dark:bg-blush-500/15 dark:text-blush-300">
                        Aplicada
                      </span>
                    ) : null}
                  </div>
                ) : (
                  <div className="relative mt-3 text-[10px] text-plum-400 dark:text-cream-200/55">
                    {cargando && !disponible ? 'Cargando tasa...' : (disponible
                      ? `${r.fuenteLabel || r.fuente || '—'}${r.vigente_desde ? ` · ${formatearFecha(r.vigente_desde)}` : ''}`
                      : 'Sin tasa registrada')}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
