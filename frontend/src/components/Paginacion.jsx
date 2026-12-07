import React from 'react';

const paginasVisibles = (actual, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const paginas = new Set([1, total, actual - 1, actual, actual + 1, actual - 2, actual + 2]);
  const lista = [...paginas]
    .filter((n) => n >= 1 && n <= total)
    .sort((a, b) => a - b);

  const resultado = [];
  for (let i = 0; i < lista.length; i += 1) {
    const n = lista[i];
    const prev = lista[i - 1];
    if (i > 0 && n - prev > 1) resultado.push(`gap-${prev}-${n}`);
    resultado.push(n);
  }
  return resultado;
};

export default function Paginacion({
  pagina,
  totalPaginas,
  total,
  desde,
  hasta,
  etiqueta = 'artículos',
  onChange,
}) {
  if (totalPaginas <= 1) return null;

  const items = paginasVisibles(pagina, totalPaginas);
  const baseBtn = 'inline-flex min-w-9 h-9 items-center justify-center rounded-full border px-3 text-xs font-bold transition-all';
  const inactivo = 'border-cream-200 bg-white/85 text-plum-600 hover:border-blush-300 hover:text-blush-600 dark:border-plum-700 dark:bg-plum-800/70 dark:text-cream-100 dark:hover:border-blush-400/60 dark:hover:text-blush-300';
  const activo = 'border-transparent bg-gradient-to-r from-blush-500 to-blush-400 text-white shadow-md shadow-blush-500/25';
  const deshabilitado = 'disabled:pointer-events-none disabled:opacity-40';

  return (
    <div className="flex flex-col items-center gap-3 pt-2">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-plum-400 dark:text-cream-200/60">
        Mostrando {desde}–{hasta} de {total} {etiqueta}
      </p>
      <nav className="flex flex-wrap items-center justify-center gap-2" aria-label="Paginación">
        <button
          type="button"
          onClick={() => onChange(pagina - 1)}
          disabled={pagina <= 1}
          className={`${baseBtn} ${inactivo} ${deshabilitado} px-4`}
        >
          ‹ Anterior
        </button>

        {items.map((item) => (
          typeof item === 'string' ? (
            <span key={item} className="px-1 text-sm font-bold text-plum-400 dark:text-cream-200/50">…</span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onChange(item)}
              aria-current={item === pagina ? 'page' : undefined}
              className={`${baseBtn} ${item === pagina ? activo : inactivo}`}
            >
              {item}
            </button>
          )
        ))}

        <button
          type="button"
          onClick={() => onChange(pagina + 1)}
          disabled={pagina >= totalPaginas}
          className={`${baseBtn} ${inactivo} ${deshabilitado} px-4`}
        >
          Siguiente ›
        </button>
      </nav>
    </div>
  );
}
