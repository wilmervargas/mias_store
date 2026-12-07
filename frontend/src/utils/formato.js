export const formatearUSD = (valor) => {
  const n = Number(valor);
  if (!Number.isFinite(n)) return 'USD 0,00';
  return `USD ${n.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const formatearBs = (valor) => {
  const n = Number(valor);
  if (!Number.isFinite(n)) return null;
  return `Bs ${n.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const formatearNumero = (valor, decimales = 2) => {
  const n = Number(valor);
  if (!Number.isFinite(n)) return '—';
  return n.toLocaleString('es-VE', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
};

export const formatearFecha = (valor) => {
  if (!valor) return '—';
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return String(valor);
  return d.toLocaleString('es-VE', { dateStyle: 'short', timeStyle: 'short' });
};
