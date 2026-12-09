import React from 'react';
import { useTasas } from '../context/TasasContext';
import { useAuth } from '../context/AuthContext';
import { formatearNumero, formatearFecha } from '../utils/formato';

const estilos = {
  USD: { acento: 'bg-emerald-400', borde: 'hover:border-emerald-300/80', activa: 'border-emerald-400/70 ring-2 ring-emerald-300/30', etiqueta: 'text-emerald-700 dark:text-emerald-300' },
  EUR: { acento: 'bg-indigo-400', borde: 'hover:border-indigo-300/80', activa: 'border-indigo-400/70 ring-2 ring-indigo-300/30', etiqueta: 'text-indigo-700 dark:text-indigo-300' },
  USDT: { acento: 'bg-cyan-400', borde: 'hover:border-cyan-300/80', activa: 'border-cyan-400/70 ring-2 ring-cyan-300/30', etiqueta: 'text-cyan-700 dark:text-cyan-300' },
  AJU: { acento: 'bg-amber-400', borde: 'hover:border-amber-300/80', activa: 'border-amber-400/70 ring-2 ring-amber-300/30', etiqueta: 'text-amber-700 dark:text-amber-300' },
};

export default function TasasDelDia({ compact = false }) {
  const { lista, cargando, tasaAplicada, guardarTasaCobro } = useTasas();
  const { usuario } = useAuth();
  const puedeCambiar = !!usuario; // solo personal (admin/vendedor/operador) inicia sesion como usuario; backend valida rol

  const onSelect = async (moneda) => {
    if (!puedeCambiar) return;
    const res = await guardarTasaCobro(moneda);
    if (!res?.ok && res?.error) {
      // feedback minimo sin depender de toast global en storefront
      window.alert(res.error);
    }
  };

  return (
    <section className={compact ? '' : 'card-soft p-5'}>
      <div className={`mb-3 flex flex-wrap items-end justify-between gap-2 ${compact ? '' : 'mb-4 gap-3'}`}>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-plum-400 dark:text-cream-200/60">
            Tasas del día
          </p>
          <p className="mt-1 text-xs text-plum-500 dark:text-cream-200/65">
            Tasa de cobro: <span className="font-semibold text-blush-600 dark:text-blush-300">{(lista.find((m) => m.id === tasaAplicada)?.label) || 'Euro BCV'}</span>
          </p>
        </div>
        {!compact && (
          <p className="text-[10px] font-medium text-plum-400 dark:text-cream-200/50">
            {puedeCambiar ? 'Haz clic en una tarjeta para elegir la tasa de cobro' : 'Tasa seleccionada por la tienda'}
          </p>
        )}
      </div>

      <div className={compact ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-2 gap-2.5 xl:grid-cols-4'}>
        {lista.map((r) => {
          const st = estilos[r.id] || estilos.USD;
          const esReferencia = r.id === tasaAplicada;
          const disponible = Number(r.tasa) > 0;
          const seleccionable = puedeCambiar && disponible;
          return (
            <div
              key={r.id}
              onClick={seleccionable ? () => onSelect(r.id) : undefined}
              onKeyDown={seleccionable ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(r.id); } } : undefined}
              role={seleccionable ? 'button' : undefined}
              tabIndex={seleccionable ? 0 : undefined}
              className={`relative overflow-hidden rounded-2xl border bg-white/80 text-left shadow-sm dark:bg-plum-900/35 ${
                compact ? 'p-2.5' : 'p-4'
              } ${
                esReferencia ? st.activa : 'border-cream-200/90 dark:border-plum-700/70'
              } ${disponible ? '' : 'opacity-70'} ${seleccionable ? `cursor-pointer transition hover:-translate-y-0.5 hover:shadow-md ${st.borde}` : ''}`}
              title={seleccionable ? `Usar ${r.label} como tasa de cobro` : (disponible ? `${r.label}` : 'Sin tasa registrada')}
            >
              <div className={`absolute -right-3 -top-3 h-16 w-16 rounded-full ${st.acento} opacity-[0.10]`} />
              <div className="relative">
                <div className="flex items-start justify-between gap-1">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${st.acento}`} />
                      <p className={`truncate font-black uppercase tracking-wide ${st.etiqueta} ${compact ? 'text-[9px]' : 'text-[11px]'}`}>{r.label}</p>
                    </div>
                    <p className={`mt-1 font-black leading-tight text-plum-800 dark:text-cream-50 ${compact ? 'text-sm' : 'text-xl'}`}>
                      {disponible ? formatearNumero(r.tasa, 2) : '?'}
                    </p>
                    <p className={`text-plum-500 dark:text-cream-200/60 ${compact ? 'mt-0.5 text-[9px]' : 'mt-0.5 text-[10px]'}`}>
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
                      {esReferencia && disponible ? (
                        <span className="rounded-full bg-blush-100 px-2 py-0.5 text-[9px] font-bold text-blush-700 dark:bg-blush-500/15 dark:text-blush-300">
                          Tasa de cobro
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
                    {esReferencia && disponible ? (
                      <span className="rounded-full bg-blush-100 px-1.5 py-0.5 text-[8px] font-bold text-blush-700 dark:bg-blush-500/15 dark:text-blush-300">
                        Cobro
                      </span>
                    ) : null}
                  </div>
                ) : (
                  <div className="relative mt-3 text-[10px] text-plum-400 dark:text-cream-200/55">
                    {cargando && !disponible ? 'Cargando tasa...' : (disponible
                      ? `${r.fuenteLabel || r.fuente || '-'}${r.vigente_desde ? ` · ${formatearFecha(r.vigente_desde)}` : ''}`
                      : 'Sin tasa registrada')}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
