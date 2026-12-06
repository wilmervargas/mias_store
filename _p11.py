p=r"dashboard/src/components/dashboard/CrudPedidos.jsx"
t=open(p,encoding="utf-8").read()

old = """  const confirmarEntrega = async () => {"""
if old not in t:
    print('not found')
    raise SystemExit(1)
new = r"""  const abrirWhatsApp = async (pedido) => {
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
  };

  const telefonoWa = normalizarTelefonoWa(waTelefono);
  const puedeEnviarWa = Boolean(waDe) && telefonoWa.length >= 8 && waMensaje.trim().length > 0 && !waEnviando;
  const abrirWhatsAppWeb = () => {
    if (telefonoWa.length < 8 || !waMensaje.trim()) { toast.error('Indica un telefono valido y un mensaje antes de abrir WhatsApp Web.'); return; }
    const url = `https://wa.me/${telefonoWa}?text=${encodeURIComponent(waMensaje)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setWaResultado({ tipo: 'ok', texto: 'Se abrio WhatsApp Web con el mensaje listo para enviar.' });
  };
  const enviarWhatsApp = async () => {
    if (!puedeEnviarWa) { if (telefonoWa.length < 8) toast.error('Indica un telefono valido (ej. 584244032682).'); else if (!waMensaje.trim()) toast.error('El mensaje no puede estar vacio.'); return; }
    if (waModo === 'manual') { abrirWhatsAppWeb(); return; }
    setWaEnviando(true); setWaResultado(null);
    try {
      const res = await api.post('whatsapp/enviar', { to: telefonoWa, message: waMensaje });
      if (res?.success) { const texto = res.datos?.message || 'Mensaje enviado por WhatsApp.'; setWaResultado({ tipo: 'ok', texto }); toast.exito(texto); }
      else { setWaResultado({ tipo: 'error', texto: res?.error || 'No se pudo enviar por WhatsApp.' }); }
    } finally { setWaEnviando(false); }
  };
  const copiarMensajeWa = async () => { try { await navigator.clipboard.writeText(waMensaje); toast.exito('Mensaje copiado'); } catch { toast.error('No se pudo copiar el mensaje'); } };

  const confirmarEntrega = async () => {"""
t=t.replace(old,new,1)
open(p,'w',encoding='utf-8').write(t)
print('ok')