import { useEffect, useMemo, useState } from 'react';

export function usePaginacion(items = [], porPagina = 50, resetKey = '') {
  const [pagina, setPagina] = useState(1);

  const total = Array.isArray(items) ? items.length : 0;
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));

  useEffect(() => {
    setPagina(1);
  }, [resetKey, porPagina]);

  useEffect(() => {
    if (pagina > totalPaginas) setPagina(totalPaginas);
  }, [pagina, totalPaginas]);

  const itemsPagina = useMemo(() => {
    const lista = Array.isArray(items) ? items : [];
    const inicio = (pagina - 1) * porPagina;
    return lista.slice(inicio, inicio + porPagina);
  }, [items, pagina, porPagina]);

  const desde = total === 0 ? 0 : (pagina - 1) * porPagina + 1;
  const hasta = Math.min(total, pagina * porPagina);

  return { pagina, setPagina, totalPaginas, itemsPagina, total, desde, hasta, porPagina };
}
