p=r"dashboard/src/components/dashboard/CrudPedidos.jsx"
t=open(p,encoding="utf-8").read()

# import
t=t.replace("import { api } from '../../services/api';","import { api, imagenUrl } from '../../services/api';",1)

# state
old = "  const [pagoForm, setPagoForm] = useState({ estado: 'pagado', monto_pagado: '', forma_pago: 'efectivo', banco: '', cedula: '', titular: '', correo: '', referencia: '', fecha_pago: '', notas: '', tipo_persona: 'natural' });"
new = """  const [pagoForm, setPagoForm] = useState({ estado: 'pagado', monto_pagado: '', forma_pago: 'efectivo', banco: '', cedula: '', titular: '', correo: '', referencia: '', fecha_pago: '', notas: '', comprobante: '', quitar_comprobante: false, tipo_persona: 'natural' });
  const [pagoArchivo, setPagoArchivo] = useState(null);
  const [pagoArchivoPreview, setPagoArchivoPreview] = useState('');"""
if old in t: t=t.replace(old,new); print('state ok')
else: print('state not found')

# abrirPagoContado
old = """      setPagoForm({
        estado: 'pagado',
        monto_pagado: String((deuda.monto_pagado && Number(deuda.monto_pagado) > 0) ? deuda.monto_pagado : monto),
        forma_pago: deuda.forma_pago || 'efectivo',
        banco: deuda.banco || '',
        cedula: deuda.cedula || '',
        titular: deuda.titular || '',
        correo: deuda.correo || '',
        referencia: deuda.referencia || '',
        fecha_pago: (deuda.fecha_pago || '').slice(0, 10) || new Date().toISOString().slice(0, 10),
        notas: deuda.notas || '',
        tipo_persona: (deuda.cedula || '').match(/^[JGVEP]-?/i) ? 'comercio' : 'natural',
      });
      setPagoDe({ pedido, deuda, monto });"""
new = """      setPagoArchivo(null);
      setPagoArchivoPreview('');
      setPagoForm({
        estado: 'pagado',
        monto_pagado: String((deuda.monto_pagado && Number(deuda.monto_pagado) > 0) ? deuda.monto_pagado : monto),
        forma_pago: deuda.forma_pago || 'efectivo',
        banco: deuda.banco || '',
        cedula: deuda.cedula || '',
        titular: deuda.titular || '',
        correo: deuda.correo || '',
        referencia: deuda.referencia || '',
        fecha_pago: (deuda.fecha_pago || '').slice(0, 10) || new Date().toISOString().slice(0, 10),
        notas: deuda.notas || '',
        comprobante: deuda.comprobante || '',
        quitar_comprobante: false,
        tipo_persona: (deuda.cedula || '').match(/^[JGVEP]-?/i) ? 'comercio' : 'natural',
      });
      setPagoDe({ pedido, deuda, monto });"""
if old in t: t=t.replace(old,new); print('abrirPago ok')
else: print('abrirPago not found')

# guardarPagoContado
old = """  const guardarPagoContado = async () => {
    if (!pagoDe?.deuda?.id) return;
    setGuardandoPago(true);
    const res = await api.post(`deudas-cobros/${pagoDe.deuda.id}/pago`, {
      ...pagoForm,
      monto_pagado: pagoForm.estado === 'pagado' ? (pagoDe.monto ?? pagoForm.monto_pagado) : (pagoForm.monto_pagado === '' ? 0 : Number(pagoForm.monto_pagado)),
    });
    setGuardandoPago(false);
    if (res.success) {
      toast.exito(res.datos?.mensaje || res.mensaje || 'Pago registrado');
      setPagoDe(null);
      cargar();
    } else {
      toast.error(res.error || 'No se pudo registrar el pago');
    }
  };"""
new = """  const guardarPagoContado = async () => {
    if (!pagoDe?.deuda?.id) return;
    setGuardandoPago(true);
    try {
      const form = new FormData();
      form.append('estado', pagoForm.estado);
      form.append('forma_pago', pagoForm.forma_pago || '');
      form.append('banco', pagoForm.banco || '');
      form.append('cedula', pagoForm.cedula || '');
      form.append('titular', pagoForm.titular || '');
      form.append('correo', pagoForm.correo || '');
      form.append('referencia', pagoForm.referencia || '');
      form.append('notas', pagoForm.notas || '');
      form.append('monto_pagado', String(pagoForm.estado === 'pagado' ? (pagoDe.monto ?? pagoForm.monto_pagado) : (pagoForm.monto_pagado === '' ? 0 : Number(pagoForm.monto_pagado))));
      if (pagoForm.estado !== 'pendiente') form.append('fecha_pago', pagoForm.fecha_pago || '');
      if (pagoForm.quitar_comprobante) form.append('quitar_comprobante', '1');
      if (pagoArchivo) form.append('comprobante', pagoArchivo);
      const res = await fetch(`http://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:8000/index.php?url=deudas-cobros/${pagoDe.deuda.id}/pago`, { method: 'POST', credentials: 'include', body: form });
      const data = await res.json().catch(() => ({ success: false, error: 'Respuesta invalida del servidor' }));
      if (data.success) {
        toast.exito(data.datos?.mensaje || data.mensaje || 'Pago registrado');
        setPagoDe(null); setPagoArchivo(null); setPagoArchivoPreview('');
        cargar();
      } else { toast.error(data.error || 'No se pudo registrar el pago'); }
    } catch { toast.error('No se pudo conectar con el servidor.'); }
    finally { setGuardandoPago(false); }
  };"""
if old in t: t=t.replace(old,new); print('guardar ok')
else: print('guardar not found')

open(p,'w',encoding='utf-8').write(t)
print('done')