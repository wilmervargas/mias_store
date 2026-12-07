export default function Paginacion({ pagina, totalPaginas, total, desde, hasta, onChange, porPagina = 50 }) {
  if (total <= 0) return null;

  const puedePrev = pagina > 1;
  const puedeNext = pagina < totalPaginas;

  const paginas = [];
  const inicio = Math.max(1, pagina - 2);
  const fin = Math.min(totalPaginas, pagina + 2);
  for (let i = inicio; i <= fin; i += 1) paginas.push(i);

  const btn = 'min-w-8 h-8 px-2 rounded-lg border text-xs font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed';

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between px-3 py-2.5 border-t border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/40">
      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        Mostrando <span className="font-semibold text-slate-700 dark:text-slate-200">{desde}-{hasta}</span> de{' '}
        <span className="font-semibold text-slate-700 dark:text-slate-200">{total}</span> ( {porPagina} por página )
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onChange(pagina - 1)}
          disabled={!puedePrev}
          className={`${btn} border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800`}
          aria-label="Página anterior"
        >
          ‹
        </button>
        {inicio > 1 && (
          <>
            <button type="button" onClick={() => onChange(1)} className={`${btn} border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800`}>1</button>
            {inicio > 2 && <span className="px-1 text-xs text-slate-400">…</span>}
          </>
        )}
        {paginas.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`${btn} ${n === pagina
              ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'}`}
            aria-current={n === pagina ? 'page' : undefined}
          >
            {n}
          </button>
        ))}
        {fin < totalPaginas && (
          <>
            {fin < totalPaginas - 1 && <span className="px-1 text-xs text-slate-400">…</span>}
            <button type="button" onClick={() => onChange(totalPaginas)} className={`${btn} border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800`}>{totalPaginas}</button>
          </>
        )}
        <button
          type="button"
          onClick={() => onChange(pagina + 1)}
          disabled={!puedeNext}
          className={`${btn} border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800`}
          aria-label="Página siguiente"
        >
          ›
        </button>
      </div>
    </div>
  );
}
