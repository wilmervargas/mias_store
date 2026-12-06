p=r"dashboard/src/components/dashboard/CrudPedidos.jsx"
t=open(p,encoding="utf-8").read()

# capture field in form
old = """            <Campo label=\"Notas\">
              <TextArea value={pagoForm.notas} onChange={(e) => setPagoForm((p) => ({ ...p, notas: e.target.value }))} rows={2} placeholder=\"Opcional\" />
            </Campo>"""
new = """            <Campo label=\"Captura del pago\" hint=\"Opcional. Imagen JPG, PNG, WEBP o GIF (max. 5 MB).\">
              <div className=\"space-y-2\">
                <input type=\"file\" accept=\"image/*\" onChange={(e) => { const file = e.target.files?.[0] || null; if (pagoArchivoPreview) URL.revokeObjectURL(pagoArchivoPreview); setPagoArchivo(file); setPagoArchivoPreview(file ? URL.createObjectURL(file) : ''); if (file) setPagoForm((p) => ({ ...p, quitar_comprobante: false })); }} className=\"block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200 dark:text-slate-300 dark:file:bg-slate-800 dark:file:text-slate-200\" />
                {(pagoArchivoPreview || (pagoForm.comprobante && !pagoForm.quitar_comprobante)) && (
                  <div className=\"flex items-start gap-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2\">
                    <a href={pagoArchivoPreview || imagenUrl(pagoForm.comprobante)} target=\"_blank\" rel=\"noreferrer\" className=\"shrink-0\" title=\"Ver captura\"><img src={pagoArchivoPreview || imagenUrl(pagoForm.comprobante)} alt=\"Captura del pago\" className=\"h-20 w-20 rounded-md object-cover border border-slate-200 dark:border-slate-700\" /></a>
                    <div className=\"min-w-0 flex-1\">
                      <div className=\"text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate\">{pagoArchivo ? pagoArchivo.name : 'Captura guardada'}</div>
                      <div className=\"text-[10px] text-slate-500 mt-0.5\">{pagoArchivo ? 'Lista para subir al guardar.' : 'Haz clic en la imagen para verla.'}</div>
                      <button type=\"button\" onClick={() => { if (pagoArchivoPreview) URL.revokeObjectURL(pagoArchivoPreview); setPagoArchivo(null); setPagoArchivoPreview(''); setPagoForm((p) => ({ ...p, comprobante: '', quitar_comprobante: true })); }} className=\"mt-2 text-[11px] font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400\">Quitar captura</button>
                    </div>
                  </div>
                )}
              </div>
            </Campo>
            <Campo label=\"Notas\">
              <TextArea value={pagoForm.notas} onChange={(e) => setPagoForm((p) => ({ ...p, notas: e.target.value }))} rows={2} placeholder=\"Opcional\" />
            </Campo>"""
if old in t:
    t=t.replace(old,new); print('capture ok')
else:
    print('capture not found')

# WA message includes payment details
old = """const construirMensajePago = ({ empresa, pedido }) => {
  const nombreEmpresa = (empresa?.nombre_comercial || empresa?.razon_social || 'Nuestra empresa').trim();
  const cliente = pedido?.cliente_nombre || '-';
  const numero = pedido?.numero_pedido || '-';
  const factura = pedido?.factura_numero || '-';
  const fecha = fmtFecha(pedido?.fecha_pedido);
  const total = fmtUSD(pedido?.total);
  const tipoPago = pedido?.tipo_pago === 'credito' ? 'Crédito' : 'Contado';
  const tipoEntrega = pedido?.tipo_entrega || (Number(pedido?.es_delivery) ? 'Delivery Pago' : 'Local');

  return [
    `*${nombreEmpresa}*`,
    '',
    'Hola *' + cliente + '*,',
    'Le confirmamos que ya registramos su pago. ¡Gracias por su pago!',
    '',
    '*Datos del pedido:*',
    `• *Cliente:* ${cliente}`,
    `• *Pedido:* ${numero}`,
    `• *Factura:* ${factura}`,
    `• *Fecha:* ${fecha}`,
    `• *Tipo de pago:* ${tipoPago}`,
    `• *Tipo de entrega:* ${tipoEntrega}`,
    `• *Monto pagado:* ${total}`,
    '',
    'Quedamos atentos para cualquier consulta.',
  ].join('\\n');
};"""
new = r"""const construirMensajePago = ({ empresa, pedido, pago }) => {
  const nombreEmpresa = (empresa?.nombre_comercial || empresa?.razon_social || 'Nuestra empresa').trim();
  const cliente = pedido?.cliente_nombre || '-';
  const numero = pedido?.numero_pedido || '-';
  const factura = pedido?.factura_numero || '-';
  const fecha = fmtFecha(pedido?.fecha_pedido);
  const total = fmtUSD(pedido?.total);
  const tipoPago = pedido?.tipo_pago === 'credito' ? 'Crédito' : 'Contado';
  const tipoEntrega = pedido?.tipo_entrega || (Number(pedido?.es_delivery) ? 'Delivery Pago' : 'Local');

  const lineas = [
    `*${nombreEmpresa}*`,
    '',
    `Hola *${cliente}*,`,
    'Le confirmamos que ya registramos su pago. ¡Gracias por su pago!',
    '',
    '*Datos del pedido:*',
    `• *Cliente:* ${cliente}`,
    `• *Pedido:* ${numero}`,
    `• *Factura:* ${factura}`,
    `• *Fecha:* ${fecha}`,
    `• *Tipo de pago:* ${tipoPago}`,
    `• *Tipo de entrega:* ${tipoEntrega}`,
    `• *Monto pagado:* ${total}`,
  ];

  if (pago) {
    lineas.push('', '*Detalle del pago:*');
    if (pago.fecha_pago) lineas.push(`• *Fecha de pago:* ${fmtFecha(pago.fecha_pago)}`);
    if (pago.forma_pago) lineas.push(`• *Forma de pago:* ${pago.forma_pago}`);
    if (pago.banco) lineas.push(`• *Banco:* ${pago.banco}`);
    if (pago.referencia) lineas.push(`• *Referencia:* ${pago.referencia}`);
    if (pago.cedula) lineas.push(`• *CI/RIF:* ${pago.cedula}`);
    if (pago.titular) lineas.push(`• *Titular:* ${pago.titular}`);
    if (pago.correo) lineas.push(`• *Correo:* ${pago.correo}`);
    if (pago.notas) lineas.push(`• *Notas:* ${pago.notas}`);
  }

  lineas.push('', 'Quedamos atentos para cualquier consulta.');
  return lineas.join('\n');
};"""
if old in t:
    t=t.replace(old,new); print('msg ok')
else:
    print('msg not found')

# abrirWhatsApp fetch pago
old = """  const abrirWhatsApp = async (pedido) => {
    let p = pedido;
    if (!p?.cliente_telefono) {
      const res = await api.get(`pedidos/${pedido.id}`);
      if (res?.success && res.datos) p = { ...p, ...res.datos };
    }
    setWaDe(p);
    setWaTelefono(normalizarTelefonoWa(p?.cliente_telefono));
    setWaMensaje(construirMensajePago({ empresa, pedido: p }));
    setWaModo('auto');
    setWaResultado(null);
  };"""
new = """  const abrirWhatsApp = async (pedido) => {
    let p = pedido;
    if (!p?.cliente_telefono) {
      const res = await api.get(`pedidos/${pedido.id}`);
      if (res?.success && res.datos) p = { ...p, ...res.datos };
    }
    setWaDe(p);
    setWaTelefono(normalizarTelefonoWa(p?.cliente_telefono));
    setWaMensaje(construirMensajePago({ empresa, pedido: p }));
    setWaModo('auto');
    setWaResultado(null);
    try {
      const res = await api.get(`deudas-cobros/pedido/${p.id}/cuotas`);
      const cuotas = res?.success ? (res.datos?.items || []) : [];
      const conPago = cuotas.filter((c) => {
        const estado = String(c.estado || '').toLowerCase();
        return estado === 'pagado' || estado === 'parcial' || Number(c.monto_pagado || 0) > 0 || String(c.fecha_pago || '').trim() !== '';
      });
      const pago = [...conPago].sort((a, b) => {
        const fa = String(a.fecha_pago || a.updated_at || '').slice(0, 10);
        const fb = String(b.fecha_pago || b.updated_at || '').slice(0, 10);
        if (fa !== fb) return fb.localeCompare(fa);
        return Number(b.id || b.numero_cuota || 0) - Number(a.id || a.numero_cuota || 0);
      })[0] || null;
      if (pago) setWaMensaje(construirMensajePago({ empresa, pedido: p, pago }));
    } catch { /* se conserva el mensaje base */ }
  };"""
if old in t:
    t=t.replace(old,new); print('wa ok')
else:
    print('wa not found')

open(p,'w',encoding='utf-8').write(t)
print('done')