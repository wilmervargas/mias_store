export function fmtNumero(valor, decimales = 0) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return '0';
  return new Intl.NumberFormat('es-VE', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  }).format(n);
}

export function fmtDecimal(valor, decimales = 2) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return fmtNumero(0, decimales);
  return fmtNumero(n, decimales);
}

export function fmtMoneda(valor, simbolo = 'Bs') {
  return `${simbolo} ${fmtDecimal(valor, 2)}`;
}

// Parsea "1.234,56" / "1234,56" / "1234.56" a número JS
export function parsearNumeroEs(valor) {
  if (valor === null || valor === undefined || valor === '') return NaN;
  if (typeof valor === 'number') return valor;
  let s = String(valor).trim();
  if (!s) return NaN;
  // quitar espacios
  s = s.replace(/\s/g, '');
  // si tiene coma, asumimos formato es: punto miles, coma decimal
  if (s.includes(',')) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else {
    // sin coma: si tiene más de un punto, los primeros son miles
    const parts = s.split('.');
    if (parts.length > 2) {
      const dec = parts.pop();
      s = parts.join('') + '.' + dec;
    }
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

export function formatearInputNumero(valor, { decimales = 2, permitirVacio = true } = {}) {
  if (valor === null || valor === undefined || valor === '') return permitirVacio ? '' : fmtNumero(0, decimales);
  const n = typeof valor === 'number' ? valor : parsearNumeroEs(valor);
  if (!Number.isFinite(n)) return permitirVacio ? '' : fmtNumero(0, decimales);
  return fmtNumero(n, decimales);
}
