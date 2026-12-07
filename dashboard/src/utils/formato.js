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

// Formatea mientras se escribe: separador de miles (.) y decimal (,).
export function formatearNumeroEnVivo(valor, { decimales = 2 } = {}) {
  if (valor === null || valor === undefined) return '';
  let s = String(valor).trim();
  if (!s) return '';
  // permitir solo dígitos, puntos, comas y signo
  s = s.replace(/[^\d.,-]/g, '');
  const neg = s.startsWith('-') ? '-' : '';
  s = s.replace(/-/g, '');
  const tieneComa = s.includes(',');
  if (tieneComa) {
    // quitar puntos (miles) y usar coma como decimal
    s = s.replace(/\./g, '');
    const parts = s.split(',');
    const ent = parts[0].replace(/\D/g, '');
    const dec = parts.slice(1).join('').replace(/\D/g, '').slice(0, decimales);
    const entFmt = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return neg + entFmt + ',' + dec;
  }
  // sin coma: tratar como entero con miles
  const limpio = s.replace(/\./g, '').replace(/\D/g, '');
  if (!limpio) return neg;
  return neg + limpio.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

