p=r"dashboard/src/components/dashboard/CrudPedidos.jsx"
t=open(p,encoding="utf-8").read()
old = """    try {
      const res = await api.get(`deudas-cobros/pedido/${p.id}/cuotas`);
      const cuotas = res?.success ? (res.datos?.items || []) : [];
      const conPago = cuotas.filter((c) => {
        const estado = String(c.estado || '').toLowerCase();
        return estado === 'pagado' || estado === 'parcial' || Number(c.monto_pagado || 0) > 0
          || String(c.fecha_pago || '').trim() !== ''
          || String(c.forma_pago || '').trim() !== ''
          || String(c.referencia || '').trim() !== ''
          || String(c.banco || '').trim() !== '';
      });
      const pago = [...conPago].sort((a, b) => {
        const fa = String(a.fecha_pago || a.updated_at || '').slice(0, 10);
        const fb = String(b.fecha_pago || b.updated_at || '').slice(0, 10);
        if (fa !== fb) return fb.localeCompare(fa);
        return Number(b.id || b.numero_cuota || 0) - Number(a.id || a.numero_cuota || 0);
      })[0] || cuotas[0] || null;
      if (pago) setWaMensaje(construirMensajePago({ empresa, pedido: p, pago }));
    } catch { /* se conserva el mensaje base */ }"""
new = """    // Solo mostrar detalle del pago para pedidos de contado.
    if ((p.tipo_pago || 'contado') !== 'credito') {
      try {
        const res = await api.get(`deudas-cobros/pedido/${p.id}/cuotas`);
        const cuotas = res?.success ? (res.datos?.items || []) : [];
        const conPago = cuotas.filter((c) => {
          const estado = String(c.estado || '').toLowerCase();
          return estado === 'pagado' || estado === 'parcial' || Number(c.monto_pagado || 0) > 0
            || String(c.fecha_pago || '').trim() !== ''
            || String(c.forma_pago || '').trim() !== ''
            || String(c.referencia || '').trim() !== ''
            || String(c.banco || '').trim() !== '';
        });
        const pago = [...conPago].sort((a, b) => {
          const fa = String(a.fecha_pago || a.updated_at || '').slice(0, 10);
          const fb = String(b.fecha_pago || b.updated_at || '').slice(0, 10);
          if (fa !== fb) return fb.localeCompare(fa);
          return Number(b.id || b.numero_cuota || 0) - Number(a.id || a.numero_cuota || 0);
        })[0] || cuotas[0] || null;
        if (pago) setWaMensaje(construirMensajePago({ empresa, pedido: p, pago }));
      } catch { /* se conserva el mensaje base */ }
    }"""
if old not in t:
    print('not found')
else:
    open(p,'w',encoding='utf-8').write(t.replace(old,new))
    print('ok')