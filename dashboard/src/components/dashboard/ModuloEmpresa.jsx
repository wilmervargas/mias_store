import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import Boton from '../ui/Boton';
import { Card, CardBody } from '../ui/Card';
import { Campo, Input, TextArea } from '../ui/Campo';
import PageHeader from '../ui/PageHeader';
import Icono from '../ui/Icono';
import Tabs from '../ui/Tabs';
import Modal from '../ui/Modal';
import { useToast } from '../ui/ToastProvider';
import { useConfirm } from '../ui/ConfirmProvider';
import { exportarExcel, exportarPDF } from '../../utils/reportes';
import { parsearNumeroEs, formatearInputNumero } from '../../utils/formato';

const API_BASE = `http://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:8000/index.php?url=`;

const VACIO = {
  razon_social: '',
  nombre_comercial: '',
  rif: '',
  representante: '',
  direccion: '',
  email: '',
  eslogan: '',
  logo: '',
  logo_url: null,
  moneda_base: 'USD',
  iva_rate: '16.00',
  igtf_rate: '0.00',
  telefonos: ['', ''],
  banco_nombre: '',
  banco_tipo_cuenta: 'Corriente',
  banco_numero_cuenta: '',
  banco_titular: '',
  banco_rif: '',
  pago_movil_banco: '',
  pago_movil_telefono: '',
  pago_movil_cedula: '',
  zelle: '',
  paypal: '',
  binance: '',
};

const REG_VACIO = {
  registro_mercantil: '',
  fecha_auto: '',
  numero: '',
  tomo: '',
  protocolo: '',
  concepto: '',
  observaciones: '',
};

const BANCOS_VE = [
  'Banco de Venezuela (BDV)',
  'Banesco',
  'Banco Mercantil',
  'BBVA Provincial',
  'Banco Nacional de Crédito (BNC)',
  'Banco Bicentenario del Pueblo',
  'Banco del Tesoro',
  'Banco Exterior',
  'Bancamiga',
  'Banplus',
  'Banco Plaza',
  'Banco Activo',
  'Bancrecer',
  'Banco Fondo Común (BFC)',
  'Banco Caron?',
  'Banco Venezolano de Crédito',
  'Mi Banco',
  '100% Banco',
  'Banco Sofitasa',
  'Banco Agrícola de Venezuela',
  'Instituto Municipal de Crédito Popular',
  'Otro',
];


function normalizarTelefono(v) {
  let d = String(v || '').replace(/\D+/g, '');
  if (/^0\d{10}$/.test(d)) d = '58' + d.slice(1);
  else if (/^\d{10}$/.test(d)) d = '58' + d;
  return d;
}

function telefonoValido(v) {
  return /^58\d{10}$/.test(normalizarTelefono(v));
}

function formatearTelefono(v) {
  const d = normalizarTelefono(v);
  if (!d) return '';
  // 58 + 3 dígitos de operadora + 7 dígitos => 0XXX-XXXXXXX
  if (/^58(\d{10})$/.test(d)) {
    const local = '0' + d.slice(2); // 0XXXXXXXXXX
    return local.replace(/^(0\d{3})(\d{7})$/, '$1-$2');
  }
  return String(v || '').trim();
}

function fmtBytes(bytes) {
  const n = Number(bytes || 0);
  if (n < 1024) return `${n.toLocaleString('es-VE')} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toLocaleString('es-VE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} KB`;
  return `${(n / (1024 * 1024)).toLocaleString('es-VE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB`;
}

function fmtFecha(fecha) {
  if (!fecha) return '—';
  const d = new Date(`${fecha}T00:00:00`);
  if (Number.isNaN(d.getTime())) return fecha;
  return d.toLocaleDateString('es-VE');
}

function DocumentosLista({ docs, onEliminar, puedeEditar }) {
  if (!docs?.length) {
    return <p className="text-[11px] text-slate-500 dark:text-slate-400">No hay documentos adjuntos.</p>;
  }
  return (
    <div className="space-y-2">
      {docs.map((doc) => (
        <div key={doc.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/60">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
            <Icono nombre={doc.mime === 'application/pdf' ? 'pdf' : 'imagen'} className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold text-slate-800 dark:text-slate-100">{doc.nombre_original || doc.archivo}</p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">{fmtBytes(doc.tamano)}</p>
          </div>
          <div className="flex items-center gap-1.5">
            {doc.url && (
              <a href={doc.url} target="_blank" rel="noreferrer" className="rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-600 hover:bg-white dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700">Ver</a>
            )}
            {puedeEditar && (
              <button type="button" onClick={() => onEliminar(doc)} className="rounded-lg border border-rose-200 px-2 py-1 text-[10px] font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-500/10">Quitar</button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ModuloEmpresa() {
  const toast = useToast();
  const confirmar = useConfirm();
  const [tab, setTab] = useState('general');
  const [form, setForm] = useState(VACIO);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [subiendoLogo, setSubiendoLogo] = useState(false);

  const [registros, setRegistros] = useState([]);
  const [cargandoReg, setCargandoReg] = useState(false);
  const [modalReg, setModalReg] = useState(false);
  const [editandoReg, setEditandoReg] = useState(null);
  const [formReg, setFormReg] = useState(REG_VACIO);
  const [guardandoReg, setGuardandoReg] = useState(false);
  const [subiendoDocReg, setSubiendoDocReg] = useState(null);

  const [docsRif, setDocsRif] = useState([]);
  const [cargandoRif, setCargandoRif] = useState(false);
  const [subiendoRif, setSubiendoRif] = useState(false);

  const cargar = async () => {
    setCargando(true);
    const res = await api.get('empresa');
    if (res.success) {
      const d = res.datos || {};
      const tels = Array.isArray(d.telefonos) ? d.telefonos : [];
      setForm({ ...VACIO, ...d, banco_tipo_cuenta: d.banco_tipo_cuenta || 'Corriente', iva_rate: formatearInputNumero(d.iva_rate ?? VACIO.iva_rate, { decimales: 2, permitirVacio: false }), igtf_rate: formatearInputNumero(d.igtf_rate ?? VACIO.igtf_rate, { decimales: 2, permitirVacio: false }), telefonos: [tels[0] || '', tels[1] || ''] });
    } else {
      toast.error(res.error || 'No se pudo cargar la empresa.');
    }
    setCargando(false);
  };

  const cargarRegistros = async () => {
    setCargandoReg(true);
    const res = await api.get('empresa/registros-mercantiles');
    if (res.success) setRegistros(Array.isArray(res.datos) ? res.datos : []);
    else toast.error(res.error || 'No se pudieron cargar los registros mercantiles.');
    setCargandoReg(false);
  };

  const cargarDocsRif = async () => {
    setCargandoRif(true);
    const res = await api.get('empresa/documentos-rif');
    if (res.success) setDocsRif(Array.isArray(res.datos) ? res.datos : []);
    else toast.error(res.error || 'No se pudieron cargar los documentos del RIF.');
    setCargandoRif(false);
  };

  useEffect(() => { cargar(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (tab === 'registro') cargarRegistros(); }, [tab]); // eslint-disable-line
  useEffect(() => { if (tab === 'rif') cargarDocsRif(); }, [tab]); // eslint-disable-line

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));
  const setTelefono = (idx, valor) => {
    setForm((prev) => {
      const telefonos = [...(prev.telefonos || ['', ''])];
      telefonos[idx] = valor;
      return { ...prev, telefonos };
    });
  };

  const validar = () => {
    if (!String(form.razon_social || '').trim()) return 'La razón social es obligatoria.';
    const moneda = String(form.moneda_base || '').trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(moneda)) return 'La moneda base debe ser un código ISO de 3 letras.';
    const email = String(form.email || '').trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'El correo no tiene un formato válido.';
    const telefonos = (form.telefonos || []).slice(0, 2).map(normalizarTelefono).filter(Boolean);
    const invalidos = telefonos.filter((t) => !telefonoValido(t));
    if (invalidos.length) return 'Hay teléfonos inválidos. Usa formato 0424 4032682 o 584244032682; se guardarán como 58XXXXXXXXXX.';
    return null;
  };

  const guardar = async () => {
    const error = validar();
    if (error) { toast.error(error); return; }
    setGuardando(true);
    const payload = {
      razon_social: form.razon_social,
      nombre_comercial: form.nombre_comercial,
      rif: form.rif,
      representante: form.representante,
      direccion: form.direccion,
      email: form.email,
      eslogan: form.eslogan,
      moneda_base: String(form.moneda_base || 'USD').toUpperCase(),
      iva_rate: parsearNumeroEs(form.iva_rate) ?? 0,
      igtf_rate: parsearNumeroEs(form.igtf_rate) ?? 0,
      telefonos: (form.telefonos || []).slice(0, 2).map(normalizarTelefono).filter(Boolean),
      banco_nombre: form.banco_nombre || '',
      banco_tipo_cuenta: form.banco_tipo_cuenta || 'Corriente',
      banco_numero_cuenta: form.banco_numero_cuenta || '',
      banco_titular: form.banco_titular || '',
      banco_rif: form.banco_rif || '',
      pago_movil_banco: form.pago_movil_banco || '',
      pago_movil_telefono: normalizarTelefono(form.pago_movil_telefono || ''),
      pago_movil_cedula: form.pago_movil_cedula || '',
      zelle: form.zelle || '',
      paypal: form.paypal || '',
      binance: form.binance || '',
    };
    const res = await api.put('empresa', '', payload);
    let resultado = res;
    if (!res.success && res.error) {
      resultado = await fetch(`${API_BASE}empresa`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).then((r) => r.json()).catch(() => ({ success: false, error: 'No se pudo guardar.' }));
    }
    setGuardando(false);
    if (!resultado.success) { toast.error(resultado.error || 'No se pudo guardar la empresa.'); return; }
    const d = resultado.datos || {};
    const tels = Array.isArray(d.telefonos) ? d.telefonos : [];
    setForm({ ...VACIO, ...d, banco_tipo_cuenta: d.banco_tipo_cuenta || 'Corriente', iva_rate: formatearInputNumero(d.iva_rate ?? VACIO.iva_rate, { decimales: 2, permitirVacio: false }), igtf_rate: formatearInputNumero(d.igtf_rate ?? VACIO.igtf_rate, { decimales: 2, permitirVacio: false }), telefonos: [tels[0] || '', tels[1] || ''] });
    window.dispatchEvent(new CustomEvent('mias:empresa-actualizada'));
    toast.exito('Configuración de empresa guardada.');
  };

  const subirLogo = async (file) => {
    if (!file) return;
    setSubiendoLogo(true);
    const fd = new FormData();
    fd.append('logo', file);
    try {
      const res = await fetch(`${API_BASE}empresa/logo`, { method: 'POST', credentials: 'include', body: fd });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'No se pudo subir el logo.');
      const d = data.datos || {};
      setForm((prev) => ({ ...prev, ...d, banco_tipo_cuenta: d.banco_tipo_cuenta || prev.banco_tipo_cuenta || 'Corriente', telefonos: Array.isArray(d.telefonos) && d.telefonos.length ? d.telefonos : prev.telefonos }));
      window.dispatchEvent(new CustomEvent('mias:empresa-actualizada'));
      toast.exito('Logo actualizado.');
    } catch (e) { toast.error(e.message || 'No se pudo subir el logo.'); }
    finally { setSubiendoLogo(false); }
  };

  const quitarLogo = async () => {
    if (!await confirmar({ titulo: 'Quitar logo', mensaje: '¿Quitar el logo actual?', variante: 'peligro', textoConfirmar: 'Quitar' })) return;
    setSubiendoLogo(true);
    try {
      const res = await fetch(`${API_BASE}empresa/logo`, { method: 'DELETE', credentials: 'include' });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'No se pudo quitar el logo.');
      const d = data.datos || {};
      setForm((prev) => ({ ...prev, ...d, banco_tipo_cuenta: d.banco_tipo_cuenta || prev.banco_tipo_cuenta || 'Corriente', logo: '', logo_url: null, telefonos: Array.isArray(d.telefonos) && d.telefonos.length ? d.telefonos : prev.telefonos }));
      window.dispatchEvent(new CustomEvent('mias:empresa-actualizada'));
      toast.exito('Logo eliminado.');
    } catch (e) { toast.error(e.message || 'No se pudo quitar el logo.'); }
    finally { setSubiendoLogo(false); }
  };

  const exportar = async (tipo) => {
    let regs = registros;
    try {
      const res = await api.get('empresa/registros-mercantiles');
      if (res.success && Array.isArray(res.datos)) regs = res.datos;
    } catch {}

    const secciones = [
      {
        titulo: 'Datos generales',
        columnas: [
          { header: 'Razón social', valor: (r) => r.razon_social },
          { header: 'Nombre comercial', valor: (r) => r.nombre_comercial },
          { header: 'RIF / Documento fiscal', valor: (r) => r.rif },
          { header: 'Representante', valor: (r) => r.representante },
          { header: 'Correo', valor: (r) => r.email },
          { header: 'Moneda base', valor: (r) => r.moneda_base },
          { header: 'IVA (%)', valor: (r) => r.iva_rate === '' ? '' : Number(parsearNumeroEs(r.iva_rate)) },
          { header: 'IGTF (%)', valor: (r) => r.igtf_rate === '' ? '' : Number(parsearNumeroEs(r.igtf_rate)) },
        ],
        filas: [{ ...form }],
      },
      {
        titulo: 'Ubicación y contacto',
        columnas: [
          { header: 'Dirección', valor: (r) => r.direccion },
          { header: 'Eslogan', valor: (r) => r.eslogan },
          { header: 'Teléfono 1', valor: (r) => formatearTelefono(r.telefonos?.[0] || '') },
          { header: 'Teléfono 2', valor: (r) => formatearTelefono(r.telefonos?.[1] || '') },
        ],
        filas: [{ ...form }],
      },
      {
        titulo: 'Registro mercantil',
        columnas: [
          { header: 'Registro mercantil', valor: (r) => r.registro_mercantil || '' },
          { header: 'Fecha del auto', valor: (r) => r.fecha_auto || '' },
          { header: 'Número', valor: (r) => r.numero || '' },
          { header: 'Tomo', valor: (r) => r.tomo || '' },
          { header: 'Protocolo', valor: (r) => r.protocolo || '' },
          { header: 'Concepto', valor: (r) => r.concepto || '' },
          { header: 'Observaciones', valor: (r) => r.observaciones || '' },
          { header: 'Documentos', valor: (r) => (Array.isArray(r.archivos) ? r.archivos.length : 0) },
        ],
        filas: regs.length ? regs : [{ registro_mercantil: 'Sin registros mercantiles cargados', fecha_auto: '', numero: '', tomo: '', protocolo: '', concepto: '', observaciones: '', archivos: [] }],
      },
    ];

    const opts = { nombre: 'reporte_empresa', titulo: 'Reporte de Empresa', secciones, orientacion: 'landscape' };
    if (tipo === 'excel') await exportarExcel({ ...opts, hoja: 'Empresa' });
    else await exportarPDF(opts);
  };

  const abrirNuevoReg = () => { setEditandoReg(null); setFormReg(REG_VACIO); setModalReg(true); };
  const abrirEditarReg = (r) => {
    setEditandoReg(r);
    setFormReg({
      registro_mercantil: r.registro_mercantil || '',
      fecha_auto: r.fecha_auto || '',
      numero: r.numero || '',
      tomo: r.tomo || '',
      protocolo: r.protocolo || '',
      concepto: r.concepto || '',
      observaciones: r.observaciones || '',
    });
    setModalReg(true);
  };

  const guardarReg = async () => {
    setGuardandoReg(true);
    const url = editandoReg ? `${API_BASE}empresa/registros-mercantiles/${editandoReg.id}` : `${API_BASE}empresa/registros-mercantiles`;
    const method = editandoReg ? 'PUT' : 'POST';
    try {
      const res = await fetch(url, { method, credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formReg) });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'No se pudo guardar el registro mercantil.');
      toast.exito(editandoReg ? 'Registro mercantil actualizado.' : 'Registro mercantil creado.');
      setModalReg(false);
      cargarRegistros();
    } catch (e) { toast.error(e.message || 'No se pudo guardar.'); }
    finally { setGuardandoReg(false); }
  };

  const eliminarReg = async (r) => {
    if (!await confirmar({ titulo: 'Eliminar registro mercantil', mensaje: '¿Eliminar este registro mercantil y sus documentos adjuntos?', variante: 'peligro', textoConfirmar: 'Eliminar' })) return;
    const res = await fetch(`${API_BASE}empresa/registros-mercantiles/${r.id}`, { method: 'DELETE', credentials: 'include' });
    const data = await res.json().catch(() => ({}));
    if (!data.success) { toast.error(data.error || 'No se pudo eliminar.'); return; }
    toast.exito('Registro mercantil eliminado.');
    cargarRegistros();
  };

  const subirArchivosReg = async (registroId, files) => {
    if (!files?.length) return;
    setSubiendoDocReg(registroId);
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append('archivos[]', f));
    try {
      const res = await fetch(`${API_BASE}empresa/registros-mercantiles/${registroId}/archivos`, { method: 'POST', credentials: 'include', body: fd });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'No se pudieron subir los archivos.');
      toast.exito('Documentos adjuntados.');
      cargarRegistros();
    } catch (e) { toast.error(e.message || 'No se pudieron subir los archivos.'); }
    finally { setSubiendoDocReg(null); }
  };

  const subirDocsRif = async (files) => {
    if (!files?.length) return;
    setSubiendoRif(true);
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append('archivos[]', f));
    try {
      const res = await fetch(`${API_BASE}empresa/documentos-rif`, { method: 'POST', credentials: 'include', body: fd });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'No se pudieron subir los documentos.');
      toast.exito('Documentos del RIF adjuntados.');
      cargarDocsRif();
    } catch (e) { toast.error(e.message || 'No se pudieron subir los documentos.'); }
    finally { setSubiendoRif(false); }
  };

  const eliminarDoc = async (doc, recargar) => {
    if (!await confirmar({ titulo: 'Eliminar documento', mensaje: `¿Eliminar "${doc.nombre_original || 'documento'}"?`, variante: 'peligro', textoConfirmar: 'Eliminar' })) return;
    const res = await fetch(`${API_BASE}empresa/documentos/${doc.id}`, { method: 'DELETE', credentials: 'include' });
    const data = await res.json().catch(() => ({}));
    if (!data.success) { toast.error(data.error || 'No se pudo eliminar el documento.'); return; }
    toast.exito('Documento eliminado.');
    recargar();
  };

  if (cargando) {
    return <div className="text-sm text-slate-500 dark:text-slate-400">Cargando configuración...</div>;
  }

  const tabs = [
    { id: 'general', label: 'Datos generales', icono: 'ajustes' },
    { id: 'registro', label: 'Registro Mercantil', icono: 'catalogo' },
    { id: 'rif', label: 'RIF y documentos', icono: 'pdf' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        icon="ajustes"
        title="Empresa"
        description="Configura la identidad del negocio, registros mercantiles y documentos fiscales."
        actions={
          <div className="flex items-center gap-2">
            <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
            <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
            {tab === 'general' && <Boton variante="exito" icono="guardar" onClick={guardar} cargando={guardando}>Guardar cambios</Boton>}
          </div>
        }
      />

      <Tabs tabs={tabs} activa={tab} onChange={setTab} />

      {tab === 'general' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="xl:col-span-2">
            <CardBody className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Datos generales</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Campo label="Razón social *"><Input value={form.razon_social} onChange={(e) => set('razon_social', e.target.value)} placeholder="Nombre legal de la empresa" /></Campo>
                <Campo label="Nombre comercial"><Input value={form.nombre_comercial} onChange={(e) => set('nombre_comercial', e.target.value)} placeholder="Nombre visible" /></Campo>
                <Campo label="RIF / Documento fiscal"><Input value={form.rif} onChange={(e) => set('rif', e.target.value)} placeholder="J-12345678-9" /></Campo>
                <Campo label="Representante"><Input value={form.representante} onChange={(e) => set('representante', e.target.value)} placeholder="Nombre del representante" /></Campo>
                <Campo label="Correo"><Input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="empresa@correo.com" /></Campo>
                <Campo label="Moneda base"><Input value={form.moneda_base} onChange={(e) => set('moneda_base', e.target.value.toUpperCase())} maxLength={3} placeholder="USD" /></Campo>
                <Campo label="IVA (%)"><Input type="text" inputMode="decimal" value={form.iva_rate} onChange={(e) => set('iva_rate', e.target.value)} onBlur={(e) => set('iva_rate', formatearInputNumero(e.target.value, { decimales: 2, permitirVacio: false }))} placeholder="0,00" /></Campo>
                <Campo label="IGTF (%)"><Input type="text" inputMode="decimal" value={form.igtf_rate} onChange={(e) => set('igtf_rate', e.target.value)} onBlur={(e) => set('igtf_rate', formatearInputNumero(e.target.value, { decimales: 2, permitirVacio: false }))} placeholder="0,00" /></Campo>
              </div>
              <Campo label="Dirección"><TextArea rows={3} value={form.direccion} onChange={(e) => set('direccion', e.target.value)} placeholder="Dirección fiscal o comercial" /></Campo>
              <Campo label="Eslogan"><Input value={form.eslogan} onChange={(e) => set('eslogan', e.target.value)} placeholder="Frase corta de la marca" /></Campo>
            </CardBody>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardBody className="space-y-4">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Logo</h2>
                <div className="flex flex-col items-center gap-3">
                  <div className="grid h-28 w-28 place-items-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                    {form.logo_url ? <img src={form.logo_url} alt="Logo empresa" className="h-full w-full object-contain" /> : <Icono nombre="imagen" className="h-10 w-10 text-slate-400" />}
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <label className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 ${subiendoLogo ? 'opacity-60 pointer-events-none' : ''}`}>
                      <Icono nombre="subir" className="h-4 w-4" />
                      {subiendoLogo ? 'Subiendo...' : 'Subir logo'}
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => { subirLogo(e.target.files?.[0]); e.target.value = ''; }} />
                    </label>
                    {form.logo_url ? <Boton variante="peligro" tamano="sm" icono="papelera" onClick={quitarLogo} disabled={subiendoLogo}>Quitar</Boton> : null}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">Cualquier imagen. Máximo 5 MB.</p>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Teléfonos</h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Registra los teléfonos de contacto de la empresa. Se guardan como 58XXXXXXXXXX.</p>
                </div>
                <div className="space-y-3">
                  {[0, 1].map((idx) => (
                    <Campo key={idx} label={`Teléfono ${idx + 1}`}>
                      <Input value={form.telefonos?.[idx] || ''} onChange={(e) => setTelefono(idx, e.target.value)} onBlur={(e) => setTelefono(idx, normalizarTelefono(e.target.value))} placeholder="0424 4032682" inputMode="tel" />
                    </Campo>
                  ))}
                </div>
              </CardBody>
            </Card>
          </div>

          <Card className="xl:col-span-3">
            <CardBody className="space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Formas de pago</h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Datos para transferencias y pagos digitales que se mostrarán a los clientes.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                <Campo label="Banco (transferencia)">
                  <select
                    value={form.banco_nombre || ''}
                    onChange={(e) => set('banco_nombre', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="">Selecciona un banco</option>
                    {BANCOS_VE.map((b) => <option key={b} value={b}>{b}</option>)}
                    {form.banco_nombre && !BANCOS_VE.includes(form.banco_nombre) && <option value={form.banco_nombre}>{form.banco_nombre}</option>}
                  </select>
                </Campo>
                <Campo label="Tipo de cuenta">
                  <select value={form.banco_tipo_cuenta || 'Corriente'} onChange={(e) => set('banco_tipo_cuenta', e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                    <option value="Corriente">Corriente</option>
                    <option value="Ahorro">Ahorro</option>
                    <option value="Jurídica">Jurídica</option>
                  </select>
                </Campo>
                <Campo label="Número de cuenta">
                  <Input value={form.banco_numero_cuenta || ''} onChange={(e) => set('banco_numero_cuenta', e.target.value)} placeholder="0102-0000-00-0000000000" />
                </Campo>
                <Campo label="Titular de la cuenta">
                  <Input value={form.banco_titular || ''} onChange={(e) => set('banco_titular', e.target.value)} placeholder="Nombre del titular" />
                </Campo>
                <Campo label="RIF / Cédula (transferencia)">
                  <Input value={form.banco_rif || ''} onChange={(e) => set('banco_rif', e.target.value)} placeholder="J-12345678-9 / V-12345678" />
                </Campo>

                <Campo label="Pago Móvil - Banco">
                  <select
                    value={form.pago_movil_banco || ''}
                    onChange={(e) => set('pago_movil_banco', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="">Selecciona un banco</option>
                    {BANCOS_VE.map((b) => <option key={`pm-${b}`} value={b}>{b}</option>)}
                    {form.pago_movil_banco && !BANCOS_VE.includes(form.pago_movil_banco) && <option value={form.pago_movil_banco}>{form.pago_movil_banco}</option>}
                  </select>
                </Campo>
                <Campo label="Pago Móvil - Teléfono">
                  <Input value={form.pago_movil_telefono || ''} onChange={(e) => set('pago_movil_telefono', e.target.value)} onBlur={(e) => set('pago_movil_telefono', normalizarTelefono(e.target.value))} placeholder="0424 4032682" />
                </Campo>
                <Campo label="Pago Móvil - Cédula/RIF">
                  <Input value={form.pago_movil_cedula || ''} onChange={(e) => set('pago_movil_cedula', e.target.value)} placeholder="V-12345678" />
                </Campo>

                <Campo label="Zelle">
                  <Input value={form.zelle || ''} onChange={(e) => set('zelle', e.target.value)} placeholder="correo@zelle.com" />
                </Campo>
                <Campo label="PayPal">
                  <Input value={form.paypal || ''} onChange={(e) => set('paypal', e.target.value)} placeholder="correo@paypal.com" />
                </Campo>
                <Campo label="Binance Pay / ID">
                  <Input value={form.binance || ''} onChange={(e) => set('binance', e.target.value)} placeholder="Correo / Pay ID / Binance" />
                </Campo>
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {tab === 'registro' && (
        <div className="space-y-4">
          <Card>
            <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Registro Mercantil</h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Registra la creación y las modificaciones del registro mercantil. Puedes adjuntar actas, libros y otros documentos en PDF o imagen.</p>
              </div>
              <Boton variante="primario" icono="mas" onClick={abrirNuevoReg}>Agregar registro</Boton>
            </CardBody>
          </Card>

          {cargandoReg ? (
            <div className="text-sm text-slate-500 dark:text-slate-400">Cargando registros...</div>
          ) : registros.length === 0 ? (
            <Card><CardBody><p className="text-sm text-slate-500 dark:text-slate-400">No hay registros mercantiles cargados. Esta sección es opcional.</p></CardBody></Card>
          ) : (
            <div className="space-y-4">
              {registros.map((r) => (
                <Card key={r.id}>
                  <CardBody className="space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{r.concepto || 'Registro mercantil'}</h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{r.registro_mercantil || '—'}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Boton variante="neutral" tamano="sm" icono="editar" onClick={() => abrirEditarReg(r)}>Editar</Boton>
                        <Boton variante="peligro" tamano="sm" icono="papelera" onClick={() => eliminarReg(r)}>Eliminar</Boton>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 text-[11px]">
                      <div><span className="text-slate-500 dark:text-slate-400">Fecha del auto:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{fmtFecha(r.fecha_auto)}</span></div>
                      <div><span className="text-slate-500 dark:text-slate-400">Número:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{r.numero || '—'}</span></div>
                      <div><span className="text-slate-500 dark:text-slate-400">Tomo:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{r.tomo || '—'}</span></div>
                      <div><span className="text-slate-500 dark:text-slate-400">Protocolo:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{r.protocolo || '—'}</span></div>
                      <div className="sm:col-span-2"><span className="text-slate-500 dark:text-slate-400">Concepto:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{r.concepto || '—'}</span></div>
                    </div>
                    {r.observaciones ? <div className="text-[11px]"><span className="text-slate-500 dark:text-slate-400">Observaciones:</span> <span className="text-slate-700 dark:text-slate-200">{r.observaciones}</span></div> : null}

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-[11px] font-bold text-slate-700 dark:text-slate-200">Documentos / actas</h4>
                        <label className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 ${subiendoDocReg === r.id ? 'opacity-60 pointer-events-none' : ''}`}>
                          <Icono nombre="subir" className="h-3.5 w-3.5" />
                          {subiendoDocReg === r.id ? 'Subiendo...' : 'Adjuntar archivos'}
                          <input type="file" multiple accept="application/pdf,image/*" className="hidden" onChange={(e) => { subirArchivosReg(r.id, e.target.files); e.target.value = ''; }} />
                        </label>
                      </div>
                      <DocumentosLista docs={r.archivos} puedeEditar onEliminar={(doc) => eliminarDoc(doc, cargarRegistros)} />
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'rif' && (
        <div className="space-y-4">
          <Card>
            <CardBody className="space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">RIF y documentos fiscales</h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Guarda el RIF de la empresa y adjunta los documentos PDF o imágenes que lo acompañan.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Campo label="RIF / Documento fiscal">
                  <Input value={form.rif} onChange={(e) => set('rif', e.target.value)} placeholder="J-12345678-9" />
                </Campo>
                <div className="flex items-end">
                  <Boton variante="exito" icono="guardar" onClick={guardar} cargando={guardando}>Guardar RIF</Boton>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Documentos del RIF</h3>
                <label className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 ${subiendoRif ? 'opacity-60 pointer-events-none' : ''}`}>
                  <Icono nombre="subir" className="h-3.5 w-3.5" />
                  {subiendoRif ? 'Subiendo...' : 'Adjuntar archivos'}
                  <input type="file" multiple accept="application/pdf,image/*" className="hidden" onChange={(e) => { subirDocsRif(e.target.files); e.target.value = ''; }} />
                </label>
              </div>
              {cargandoRif ? <p className="text-sm text-slate-500 dark:text-slate-400">Cargando documentos...</p> : <DocumentosLista docs={docsRif} puedeEditar onEliminar={(doc) => eliminarDoc(doc, cargarDocsRif)} />}
            </CardBody>
          </Card>
        </div>
      )}

      {modalReg && (
        <Modal onClose={() => setModalReg(false)} titulo={editandoReg ? 'Editar registro mercantil' : 'Nuevo registro mercantil'} maxW="max-w-3xl">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Campo label="Registro Mercantil"><Input value={formReg.registro_mercantil} onChange={(e) => setFormReg((p) => ({ ...p, registro_mercantil: e.target.value }))} placeholder="Ej: Registro Mercantil Primero de..." /></Campo>
              <Campo label="Fecha del auto"><Input type="date" value={formReg.fecha_auto || ''} onChange={(e) => setFormReg((p) => ({ ...p, fecha_auto: e.target.value }))} /></Campo>
              <Campo label="Número"><Input value={formReg.numero} onChange={(e) => setFormReg((p) => ({ ...p, numero: e.target.value }))} /></Campo>
              <Campo label="Tomo"><Input value={formReg.tomo} onChange={(e) => setFormReg((p) => ({ ...p, tomo: e.target.value }))} /></Campo>
              <Campo label="Protocolo"><Input value={formReg.protocolo} onChange={(e) => setFormReg((p) => ({ ...p, protocolo: e.target.value }))} /></Campo>
              <Campo label="Concepto"><Input value={formReg.concepto} onChange={(e) => setFormReg((p) => ({ ...p, concepto: e.target.value }))} placeholder="Creación, modificación de actas, actualización de junta directiva..." /></Campo>
            </div>
            <Campo label="Observaciones"><TextArea rows={3} value={formReg.observaciones} onChange={(e) => setFormReg((p) => ({ ...p, observaciones: e.target.value }))} placeholder="Detalles adicionales..." /></Campo>
            <div className="flex justify-end gap-2">
              <Boton variante="neutral" onClick={() => setModalReg(false)}>Cancelar</Boton>
              <Boton variante="exito" icono="guardar" onClick={guardarReg} cargando={guardandoReg}>{editandoReg ? 'Guardar cambios' : 'Crear registro'}</Boton>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
