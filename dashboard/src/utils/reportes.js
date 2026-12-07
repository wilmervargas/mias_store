import { getEmpresa } from '../hooks/useEmpresa';

const limpiar = (v) => (v === null || v === undefined ? '' : String(v));

async function obtenerEmpresa() {
  return getEmpresa();
}

function resolverLogoUrl(raw) {
  const v = String(raw || '').trim();
  if (!v) return null;
  if (/^data:image\//i.test(v)) return v;
  if (/^https?:\/\//i.test(v)) return v;
  const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  if (v.startsWith('/')) return `http://${host}:8000${v}`;
  // filename or relative path like imagenes/...
  const clean = v.replace(/^imagenes[\\/]/i, '');
  return `http://${host}:8000/imagenes/${encodeURIComponent(clean)}`;
}

async function fetchComoBlob(url) {
  if (!url) return null;
  if (/^data:image\//i.test(url)) {
    try { const r = await fetch(url); return r.ok ? await r.blob() : null; } catch { return null; }
  }
  for (const credentials of ['omit', 'include']) {
    try {
      const res = await fetch(url, { credentials, cache: 'no-store' });
      if (res.ok) return await res.blob();
    } catch {}
  }
  return null;
}

async function blobAPngDataUrl(blob) {
  if (!blob) return null;
  const dataUrl = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });
  if (!dataUrl) return null;
  // normalizar a PNG para compatibilidad con jsPDF/exceljs
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = dataUrl;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width || 200;
    canvas.height = img.naturalHeight || img.height || 200;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    return canvas.toDataURL('image/png');
  } catch {
    return dataUrl;
  }
}

async function cargarLogoDataUrl(raw) {
  const url = resolverLogoUrl(raw);
  const blob = await fetchComoBlob(url);
  return blobAPngDataUrl(blob);
}

async function cargarLogoBuffer(raw) {
  const dataUrl = await cargarLogoDataUrl(raw);
  if (!dataUrl) return null;
  try {
    const res = await fetch(dataUrl);
    const buf = await res.arrayBuffer();
    return { buffer: buf, extension: 'png' };
  } catch { return null; }
}

function nombreEmpresa(e) { return e?.nombre_comercial || e?.razon_social || "Mia's Store"; }
function lineaFiltros(filtros = []) {
  if (!filtros.length) return 'Filtros: Sin filtros adicionales';
  return 'Filtros: ' + filtros.map((f) => `${f.label}: ${limpiar(f.value)}`).join('  ·  ');
}

function esNumero(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return true;
  if (typeof v === 'string') {
    const s = v.trim();
    if (!s) return false;
    // Acepta números con punto decimal (formato raw/API), sin separadores de miles.
    // Evita códigos con ceros a la izquierda como "00123".
    if (!/^-?(0|[1-9]\d*)(\.\d+)?$/.test(s)) return false;
    const n = Number(s);
    return Number.isFinite(n);
  }
  return false;
}

function aNumero(v) {
  if (typeof v === 'number') return v;
  const s = String(v).trim();
  return Number(s);
}

function colHeader(c) {
  return c?.header || c?.label || c?.key || '';
}

function colRaw(c, fila) {
  if (!c) return '';
  if (typeof c.valor === 'function') return c.valor(fila);
  if (c.key) return fila?.[c.key];
  return '';
}

function colDisplay(c, fila) {
  const raw = colRaw(c, fila);
  const fmt = c?.formato;
  if (typeof fmt === 'function') return { raw, display: fmt(raw, fila), numerico: esNumero(raw) };
  if (fmt === 'moneda') {
    if (raw === null || raw === undefined || raw === '') return { raw, display: '', numerico: false };
    const n = Number(raw);
    return { raw: n, display: Number.isFinite(n) ? new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) : String(raw), numerico: Number.isFinite(n) };
  }
  if (fmt === 'fecha') {
    if (!raw) return { raw, display: '', numerico: false };
    const s = String(raw).slice(0, 10);
    const [y, m, d] = s.split('-');
    return { raw, display: (y && m && d) ? `${d}/${m}/${y}` : String(raw), numerico: false };
  }
  const numerico = esNumero(raw);
  return { raw, display: numerico ? formatearNumero(raw) : (raw === null || raw === undefined ? '' : raw), numerico };
}

function formatearNumero(n) {
  const num = Number(n);
  const rawStr = typeof n === 'string' ? n.trim() : String(num);
  const partes = rawStr.split('.');
  const decLen = partes.length > 1 ? partes[1].length : 0;
  const esEntero = Number.isInteger(num) && decLen === 0;
  const minDec = esEntero ? 0 : Math.min(8, Math.max(2, decLen));
  const maxDec = esEntero ? 0 : Math.min(8, Math.max(2, decLen));
  return new Intl.NumberFormat('es-VE', {
    minimumFractionDigits: minDec,
    maximumFractionDigits: maxDec,
  }).format(num);
}

function formatearValorReporte(v) {
  if (v === null || v === undefined || v === '') return '';
  if (esNumero(v)) return formatearNumero(aNumero(v));
  return limpiar(v);
}

/** Normaliza un color hex (#abc, #aabbcc, aabbcc) a ARGB para ExcelJS. */
function hexAArgb(hex) {
  let s = String(hex || '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(s)) s = s.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(s)) return null;
  return 'FF' + s.toUpperCase();
}

/** Normaliza un color hex a [r, g, b] para jsPDF. */
function hexARgbPdf(hex) {
  const argb = hexAArgb(hex);
  if (!argb) return null;
  const s = argb.slice(2);
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}

function descargarBlob(blob, nombre) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

let _ultimoExcel = 0;
export async function exportarExcel({ nombre = 'reporte', hoja = 'Datos', titulo = 'Reporte', filtros = [], columnas = [], filas = [], secciones = null, orientacion = 'portrait' }) {
  const ahora = Date.now();
  if (ahora - _ultimoExcel < 1200) return;
  _ultimoExcel = ahora;
  // Carga diferida: ExcelJS solo se descarga al exportar.
  const { default: ExcelJS } = await import('exceljs');
  const emp = await obtenerEmpresa();
  const empNombre = nombreEmpresa(emp);
  const empRif = emp?.rif ? `RIF: ${emp.rif}` : 'RIF: —';
  const fecha = new Date().toLocaleString('es-VE');
  const secs = Array.isArray(secciones) && secciones.length
    ? secciones.map((s) => ({ titulo: s.titulo || '', columnas: s.columnas || [], filas: s.filas || [] }))
    : [{ titulo: '', columnas, filas }];
  const totalCols = Math.max(1, ...secs.map((s) => Math.max(1, (s.columnas || []).length)));
  const totalRegistros = secs.reduce((a, s) => a + (s.filas?.length || 0), 0);

  const wb = new ExcelJS.Workbook();
  wb.creator = empNombre;
  wb.created = new Date();
  const ws = wb.addWorksheet((hoja || 'Datos').slice(0, 31), {
    views: [{ state: 'frozen', ySplit: 7 }],
    pageSetup: { fitToPage: true, fitToWidth: 1, orientation: orientacion },
  });

  ws.columns = Array.from({ length: totalCols }, () => ({ width: 16 }));

  let logoCols = 0;
  try {
    const logo = await cargarLogoBuffer(emp?.logo_data_url || emp?.logo_url || emp?.logo);
    if (logo) {
      ws.getColumn(1).width = Math.max(ws.getColumn(1).width || 12, 18);
      ws.getRow(1).height = 30;
      ws.getRow(2).height = 24;
      const imgId = wb.addImage({ buffer: logo.buffer, extension: logo.extension });
      ws.addImage(imgId, { tl: { col: 0.1, row: 0.1 }, ext: { width: 68, height: 68 } });
      logoCols = 1;
    }
  } catch {}

  const startCol = logoCols ? 2 : 1;
  const mergeSafe = (r, from = startCol) => { if (from <= totalCols) ws.mergeCells(r, from, r, totalCols); };

  mergeSafe(1, startCol);
  const r1 = ws.getCell(1, startCol);
  r1.value = empNombre;
  r1.font = { name: 'Calibri', size: 13, bold: true, color: { argb: 'FF1E293B' } };
  r1.alignment = { vertical: 'bottom', horizontal: 'left' };
  ws.getRow(1).height = Math.max(ws.getRow(1).height || 0, 18);

  mergeSafe(2, startCol);
  const r2 = ws.getCell(2, startCol);
  r2.value = empRif;
  r2.font = { name: 'Calibri', size: 9, color: { argb: 'FF64748B' } };
  r2.alignment = { vertical: 'top', horizontal: 'left' };
  ws.getRow(2).height = Math.max(ws.getRow(2).height || 0, 16);

  mergeSafe(3, 1);
  const r3 = ws.getCell(3, 1);
  r3.value = titulo;
  r3.font = { name: 'Calibri', size: 12, bold: true, color: { argb: 'FFBE123C' } };
  r3.alignment = { vertical: 'middle', horizontal: 'left' };
  ws.getRow(3).height = 18;

  mergeSafe(4, 1);
  const r4 = ws.getCell(4, 1);
  r4.value = `Generado: ${fecha}   ·   Registros: ${totalRegistros}`;
  r4.font = { name: 'Calibri', size: 9, color: { argb: 'FF64748B' } };
  r4.alignment = { vertical: 'middle', horizontal: 'left' };
  ws.getRow(4).height = 15;

  mergeSafe(5, 1);
  const r5 = ws.getCell(5, 1);
  r5.value = lineaFiltros(filtros);
  r5.font = { name: 'Calibri', size: 9, italic: true, color: { argb: 'FF64748B' } };
  r5.alignment = { vertical: 'middle', horizontal: 'left' };
  ws.getRow(5).height = 15;

  ws.getRow(6).height = 4;

  let rowNum = 7;
  secs.forEach((sec, secIdx) => {
    const cols = sec.columnas || [];
    const rows = sec.filas || [];
    if (secIdx > 0) { ws.getRow(rowNum).height = 8; rowNum += 1; }

    if (sec.titulo) {
      if (1 <= totalCols) ws.mergeCells(rowNum, 1, rowNum, totalCols);
      const st = ws.getCell(rowNum, 1);
      st.value = sec.titulo;
      st.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF1E293B' } };
      st.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
      st.alignment = { vertical: 'middle', horizontal: 'left' };
      ws.getRow(rowNum).height = 20;
      rowNum += 1;
    }

    const headerRow = ws.getRow(rowNum);
    headerRow.height = 24;
    for (let i = 0; i < totalCols; i++) {
      const c = cols[i];
      const cell = headerRow.getCell(i + 1);
      cell.value = colHeader(c);
      cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: c ? 'FF1E293B' : 'FF334155' } };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FF1E293B' } },
        bottom: { style: 'thin', color: { argb: 'FF1E293B' } },
        left: { style: 'thin', color: { argb: 'FF334155' } },
        right: { style: 'thin', color: { argb: 'FF334155' } },
      };
    }
    rowNum += 1;

    rows.forEach((fila, idx) => {
      const row = ws.getRow(rowNum);
      row.height = 20;
      const zebra = idx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF';
      for (let i = 0; i < totalCols; i++) {
        const c = cols[i];
        const { raw, display, numerico } = c ? colDisplay(c, fila) : { raw: '', display: '', numerico: false };
        const cell = row.getCell(i + 1);
        cell.value = display;
        cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF0F172A' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebra } };
        if (c?.fondo) {
          const hex = typeof c.fondo === 'function' ? c.fondo(fila) : c.fondo;
          const argb = hexAArgb(hex);
          if (argb) {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb } };
            cell.value = '';
          }
        }
        cell.alignment = { vertical: 'middle', horizontal: c?.alinear || (numerico ? 'right' : 'left') };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        };
      }
      rowNum += 1;
    });

    // auto width for this section's columns
    cols.forEach((c, i) => {
      let max = String(c.header || '').length;
      rows.slice(0, 150).forEach((fila) => {
        const raw = typeof c.valor === 'function' ? c.valor(fila) : fila[c.key];
        const display = esNumero(raw) ? formatearNumero(raw) : limpiar(raw);
        max = Math.max(max, display.length);
      });
      const current = ws.getColumn(i + 1).width || 12;
      ws.getColumn(i + 1).width = Math.min(42, Math.max(current, max + 3));
    });
  });

  const buffer = await wb.xlsx.writeBuffer();
  descargarBlob(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${nombre}.xlsx`);
}

let _ultimoPdf = 0;
export async function exportarPDF({ nombre = 'reporte', titulo = 'Reporte', filtros = [], columnas = [], filas = [], orientacion = 'portrait', secciones = null }) {
  const ahora = Date.now();
  if (ahora - _ultimoPdf < 1200) return;
  _ultimoPdf = ahora;
  // Carga diferida: jsPDF solo se descarga al exportar.
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);
  const emp = await obtenerEmpresa();
  const logo = await cargarLogoDataUrl(emp?.logo_data_url || emp?.logo_url || emp?.logo);
  const doc = new jsPDF({ orientation: orientacion, unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 36;
  const fecha = new Date().toLocaleString('es-VE');
  const empNombre = nombreEmpresa(emp);
  const empRif = emp?.rif ? `RIF: ${emp.rif}` : 'RIF: —';
  const secs = Array.isArray(secciones) && secciones.length
    ? secciones.map((s) => ({
        titulo: s.titulo || '',
        columnas: s.columnas || [],
        filas: s.filas || [],
        columnStyles: s.columnStyles || null,
      }))
    : [{ titulo: '', columnas, filas, columnStyles: null }];
  const totalRegistros = secs.reduce((a, s) => a + (s.filas?.length || 0), 0);

  // Anchos de columna unicos para todas las secciones: se calculan con el
  // contenido mas largo de cada campo en TODAS las secciones, de modo que
  // las columnas no cambien de tamano cuando hay rupturas de control.
  const usableW = pageW - margin * 2;
  let anchosGlobales = null;
  const primera = secs[0]?.columnas || [];
  if (secs.length > 1 && primera.length > 0 && secs.every((s) => (s.columnas || []).length === primera.length)) {
    const largos = new Array(primera.length).fill(0);
    secs.forEach((s) => {
      (s.columnas || []).forEach((c, i) => {
        largos[i] = Math.max(largos[i], String(c.header || '').length);
      });
      (s.filas || []).forEach((fila) => {
        (s.columnas || []).forEach((c, i) => {
          const raw = typeof c.valor === 'function' ? c.valor(fila) : fila?.[c.key];
          const txt = formatearValorReporte(raw);
          largos[i] = Math.max(largos[i], String(txt ?? '').length);
        });
      });
    });
    const pesos = largos.map((l) => Math.min(Math.max(l, 8), 60));
    const totalPeso = pesos.reduce((a, b) => a + b, 0) || 1;
    const anchos = pesos.map((p) => Math.max(34, (p / totalPeso) * usableW));
    const suma = anchos.reduce((a, b) => a + b, 0) || 1;
    anchosGlobales = anchos.map((a) => (a / suma) * usableW);
  }

  const drawHeader = () => {
    doc.setFillColor(190, 18, 60);
    doc.rect(0, 0, pageW, 4, 'F');

    let x = margin;
    const logoSize = 80;
    if (logo) {
      try { doc.addImage(logo, 'PNG', margin, 12, logoSize, logoSize, undefined, 'FAST'); }
      catch { try { doc.addImage(logo, 'JPEG', margin, 12, logoSize, logoSize, undefined, 'FAST'); } catch {} }
      x = margin + logoSize + 10;
    }
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(empNombre, x, 30);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(empRif, x, 44);

    const topY = logo ? 100 : 72;
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(titulo, margin, topY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Generado: ${fecha}   ·   Registros: ${totalRegistros}`, margin, topY + 14);
    const lf = lineaFiltros(filtros);
    const split = doc.splitTextToSize(lf, pageW - margin * 2);
    doc.text(split, margin, topY + 26);
    const y = topY + 26 + split.length * 10 + 6;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.8);
    doc.line(margin, y, pageW - margin, y);
    return y + 10;
  };

  let startY = drawHeader();
  secs.forEach((sec, idx) => {
    const cols = sec.columnas || [];
    const rows = sec.filas || [];

    if (sec.titulo) {
      if (startY > pageH - 90) { doc.addPage(); startY = drawHeader(); }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(30, 41, 59);
      doc.text(sec.titulo, margin, startY);
      startY += 12;
    }

    const head = [cols.map((c) => colHeader(c))];
    const body = rows.map((fila) => cols.map((c) => String(colDisplay(c, fila).display ?? '')));

    let resolvedColumnStyles = sec.columnStyles ? { ...sec.columnStyles } : undefined;
    if (anchosGlobales) {
      const base = sec.columnStyles || {};
      resolvedColumnStyles = {};
      anchosGlobales.forEach((w, i) => {
        resolvedColumnStyles[i] = { ...(base[i] || {}), cellWidth: w };
      });
    } else if (resolvedColumnStyles) {
      let fixed = 0;
      let autoIdx = [];
      for (let i = 0; i < cols.length; i++) {
        const cs = resolvedColumnStyles[i];
        if (cs && typeof cs.cellWidth === 'number') fixed += cs.cellWidth;
        else if (cs && cs.cellWidth === 'auto') autoIdx.push(i);
      }
      if (autoIdx.length > 0) {
        const remaining = Math.max(40, usableW - fixed);
        const each = remaining / autoIdx.length;
        autoIdx.forEach((i) => { resolvedColumnStyles[i] = { ...resolvedColumnStyles[i], cellWidth: each }; });
      }
    }

    autoTable(doc, {
      startY,
      head,
      body,
      theme: 'grid',
      tableWidth: usableW,
      styles: { font: 'helvetica', fontSize: 7.5, cellPadding: 4, overflow: 'linebreak', lineColor: [226, 232, 240], lineWidth: 0.5, textColor: [15, 23, 42], valign: 'middle' },
      headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.5, halign: 'center', lineColor: [30, 41, 59] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      bodyStyles: { fillColor: [255, 255, 255] },
      margin: { left: margin, right: margin, top: 115, bottom: 42 },
      columnStyles: resolvedColumnStyles,
      didParseCell: (data) => {
        if (data.section !== 'body') return;
        const col = cols[data.column.index];
        const fila = rows[data.row.index];
        const info = col ? colDisplay(col, fila) : null;
        if (col?.alinear) data.cell.styles.halign = col.alinear;
        else if (info?.numerico) data.cell.styles.halign = 'right';
        if (col?.fondo) {
          const hex = typeof col.fondo === 'function' ? col.fondo(fila) : col.fondo;
          const rgb = hexARgbPdf(hex);
          if (rgb) {
            data.cell.styles.fillColor = rgb;
            data.cell.text = [];
            data.cell.styles.minCellHeight = 16;
          }
        }
      },
      didDrawPage: (data) => {
        if (data.pageNumber > 1) drawHeader();
        doc.setDrawColor(226, 232, 240);
        doc.line(margin, pageH - 28, pageW - margin, pageH - 28);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        doc.text(`${empNombre}  ·  ${empRif}`, margin, pageH - 16);
      },
    });

    startY = (doc.lastAutoTable?.finalY || startY) + 18;
  });

  const total = doc.internal.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Página ${i} de ${total}`, pageW - margin, pageH - 16, { align: 'right' });
  }

  doc.save(`${nombre}.pdf`);
}
