import React, { useCallback, useEffect, useState } from 'react';
import { api } from '../utils/api';

const VACIO = {
  codigo: '',
  nombre: '',
  rif: '',
  telefono: '',
  email: '',
  direccion: '',
  contacto: '',
  observaciones: '',
  limite_credito: 0,
  tiene_giftcard: 0,
  descuento_giftcard: 0,
  credito_aprobado: 0,
  max_cuotas_credito: 1,
  idestatus: 1,
};

const inputCls = 'w-full rounded-2xl border border-cream-200 bg-white/90 px-4 py-3 text-sm text-plum-800 outline-none transition placeholder:text-plum-400/70 focus:border-blush-400 focus:ring-4 focus:ring-blush-300/20 dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50';

export default function Clientes() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [q, setQ] = useState('');
  const [estatus, setEstatus] = useState('');
  const [modal, setModal] = useState(false);
  const [editar, setEditar] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [guardando, setGuardando] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams();
    if (q.trim()) params.append('q', q.trim());
    if (estatus !== '') params.append('idestatus', estatus);
    const res = await api.get('clientes', params.toString());
    if (res?.success) setItems(Array.isArray(res.datos) ? res.datos : []);
    else setError(res?.error || 'No se pudieron cargar los clientes.');
    setCargando(false);
  }, [q, estatus]);

  useEffect(() => { cargar(); }, [cargar]);

  const abrirCrear = () => { setEditar(null); setForm(VACIO); setMsg(''); setError(''); setModal(true); };
  const abrirEditar = (c) => {
    setEditar(c);
    setForm({
      codigo: c.codigo || '',
      nombre: c.nombre || '',
      rif: c.rif || '',
      telefono: c.telefono || '',
      email: c.email || '',
      direccion: c.direccion || '',
      contacto: c.contacto || '',
      observaciones: c.observaciones || '',
      limite_credito: Number(c.limite_credito ?? 0),
      tiene_giftcard: Number(c.tiene_giftcard ?? 0) ? 1 : 0,
      descuento_giftcard: Number(c.descuento_giftcard ?? 0),
      credito_aprobado: Number(c.credito_aprobado ?? 0) ? 1 : 0,
      max_cuotas_credito: Math.max(1, Number(c.max_cuotas_credito ?? 1)),
      idestatus: Number(c.idestatus ?? 1),
    });
    setMsg(''); setError(''); setModal(true);
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const guardar = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) { setError('El nombre es obligatorio.'); return; }
    setGuardando(true); setError(''); setMsg('');
    const payload = {
      ...form,
      idestatus: Number(form.idestatus),
      tiene_giftcard: form.tiene_giftcard ? 1 : 0,
      descuento_giftcard: form.tiene_giftcard ? Math.max(0, Math.min(100, Number(form.descuento_giftcard || 0))) : 0,
      limite_credito: Math.max(0, Number(form.limite_credito || 0)),
      credito_aprobado: form.credito_aprobado ? 1 : 0,
      max_cuotas_credito: Math.max(1, Number(form.max_cuotas_credito || 1)),
    };
    const res = editar?.id
      ? await api.put('clientes', editar.id, payload)
      : await api.post('clientes', payload);
    setGuardando(false);
    if (!res?.success) { setError(res?.error || 'No se pudo guardar el cliente.'); return; }
    setMsg(res?.datos?.mensaje || res?.mensaje || (editar ? 'Cliente actualizado.' : 'Cliente creado.'));
    setModal(false); setEditar(null); setForm(VACIO);
    cargar();
  };

  const eliminar = async (c) => {
    if (!window.confirm(`¿Eliminar o desactivar "${c.nombre}"?`)) return;
    setError(''); setMsg('');
    const res = await api.delete('clientes', c.id);
    if (!res?.success) { setError(res?.error || 'No se pudo eliminar.'); return; }
    setMsg(res?.datos?.mensaje || res?.mensaje || 'Cliente eliminado.');
    cargar();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-blush-500 dark:text-blush-300">Portal vendedor</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-plum-800 dark:text-cream-50">Clientes</h1>
          <p className="mt-1 text-sm text-plum-500 dark:text-cream-200/70">Registra y gestiona clientes para tomar pedidos a crédito.</p>
        </div>
        <button onClick={abrirCrear} className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-5 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md hover:from-blush-600 hover:to-blush-500">
          + Nuevo cliente
        </button>
      </div>

      {msg && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{msg}</div>}
      {error && <div className="rounded-2xl border border-blush-200 bg-blush-50 px-4 py-3 text-sm text-blush-700">{error}</div>}

      <div className="card-soft p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre, código, RIF, teléfono..." className={inputCls} />
          <select value={estatus} onChange={(e) => setEstatus(e.target.value)} className={`${inputCls} sm:max-w-[180px]`}>
            <option value="">Todos</option>
            <option value="1">Activos</option>
            <option value="2">Inactivos</option>
          </select>
        </div>

        {cargando ? <p className="text-sm text-plum-500">Cargando...</p> : items.length === 0 ? (
          <p className="text-sm text-plum-500">No hay clientes.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-cream-200 text-left text-[11px] font-bold uppercase tracking-wide text-plum-400 dark:border-plum-700 dark:text-cream-200/60">
                  <th className="px-3 py-2">Código</th>
                  <th className="px-3 py-2">Cliente</th>
                  <th className="px-3 py-2">Teléfono</th>
                  <th className="px-3 py-2">Correo</th>
                  <th className="px-3 py-2">Tipo</th>
                  <th className="px-3 py-2">Estatus</th>
                  <th className="px-3 py-2 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c.id} className="border-b border-cream-100 align-top dark:border-plum-700/50">
                    <td className="px-3 py-3 font-mono text-[11px] text-blush-600 dark:text-blush-300">{c.codigo || '—'}</td>
                    <td className="px-3 py-3">
                      <p className="font-semibold text-plum-800 dark:text-cream-50">{c.nombre}</p>
                      <p className="mt-0.5 text-[11px] text-plum-400 dark:text-cream-200/55">{[c.rif, c.contacto].filter(Boolean).join(' / ') || '—'}</p>
                    </td>
                    <td className="px-3 py-3 text-plum-700 dark:text-cream-100">{c.telefono || '—'}</td>
                    <td className="px-3 py-3 text-[12px] text-plum-600 dark:text-cream-200/80">{c.email || '—'}</td>
                    <td className="px-3 py-3">
                      {Number(c.credito_aprobado) === 1
                        ? <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">Con crédito</span>
                        : <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">Nuevo</span>}
                    </td>
                    <td className="px-3 py-3">
                      {Number(c.idestatus) === 1
                        ? <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">Activo</span>
                        : <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">Inactivo</span>}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => abrirEditar(c)} className="rounded-full border border-cream-200 bg-white/80 px-3 py-1.5 text-[11px] font-bold text-plum-700 hover:border-blush-300 hover:text-blush-600 dark:border-plum-700 dark:bg-plum-900/40 dark:text-cream-100">Editar</button>
                        <button onClick={() => eliminar(c)} className="rounded-full border border-rose-200 bg-white/80 px-3 py-1.5 text-[11px] font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:bg-plum-900/40 dark:text-rose-300">Eliminar</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-plum-900/60 p-4 backdrop-blur-md">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-hidden rounded-[2rem] border border-cream-200/80 bg-cream-50/95 shadow-2xl dark:border-plum-700/70 dark:bg-plum-800/95">
            <div className="flex items-center justify-between border-b border-cream-200/80 px-6 py-5 dark:border-plum-700/70">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-blush-500 dark:text-blush-300">Clientes</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-plum-800 dark:text-cream-50">{editar ? 'Editar cliente' : 'Nuevo cliente'}</h2>
              </div>
              <button onClick={() => { setModal(false); setEditar(null); }} className="grid h-9 w-9 place-items-center rounded-full border border-cream-200 bg-white/80 text-plum-600 dark:border-plum-700 dark:bg-plum-900/60 dark:text-cream-100">X</button>
            </div>
            <form onSubmit={guardar} className="max-h-[calc(92vh-88px)] overflow-y-auto px-6 py-5 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block"><span className="mb-1 block text-[11px] font-semibold text-plum-600 dark:text-cream-100">Código</span><input className={inputCls} value={form.codigo} onChange={(e) => set('codigo', e.target.value)} placeholder="CLI-001 (automático si vacío)" /></label>
                <label className="block"><span className="mb-1 block text-[11px] font-semibold text-plum-600 dark:text-cream-100">Nombre *</span><input className={inputCls} value={form.nombre} onChange={(e) => set('nombre', e.target.value)} required /></label>
                <label className="block"><span className="mb-1 block text-[11px] font-semibold text-plum-600 dark:text-cream-100">RIF / Documento</span><input className={inputCls} value={form.rif} onChange={(e) => set('rif', e.target.value)} /></label>
                <label className="block"><span className="mb-1 block text-[11px] font-semibold text-plum-600 dark:text-cream-100">Teléfono</span><input className={inputCls} value={form.telefono} onChange={(e) => set('telefono', e.target.value)} /></label>
                <label className="block"><span className="mb-1 block text-[11px] font-semibold text-plum-600 dark:text-cream-100">Correo electrónico</span><input type="email" className={inputCls} value={form.email} onChange={(e) => set('email', e.target.value)} /></label>
                <label className="block"><span className="mb-1 block text-[11px] font-semibold text-plum-600 dark:text-cream-100">Contacto</span><input className={inputCls} value={form.contacto} onChange={(e) => set('contacto', e.target.value)} /></label>
              </div>
              <label className="block"><span className="mb-1 block text-[11px] font-semibold text-plum-600 dark:text-cream-100">Dirección</span><input className={inputCls} value={form.direccion} onChange={(e) => set('direccion', e.target.value)} /></label>
              <label className="block"><span className="mb-1 block text-[11px] font-semibold text-plum-600 dark:text-cream-100">Observaciones</span><textarea className={inputCls} rows={2} value={form.observaciones} onChange={(e) => set('observaciones', e.target.value)} /></label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block"><span className="mb-1 block text-[11px] font-semibold text-plum-600 dark:text-cream-100">Tipo cliente</span>
                  <select className={inputCls} value={form.credito_aprobado ? 1 : 0} onChange={(e) => set('credito_aprobado', Number(e.target.value) ? 1 : 0)}>
                    <option value={0}>Nuevo (solo contado)</option>
                    <option value={1}>Con crédito</option>
                  </select>
                </label>
                <label className="block"><span className="mb-1 block text-[11px] font-semibold text-plum-600 dark:text-cream-100">Máx. cuotas</span>
                  <input type="number" min="1" className={inputCls} value={form.max_cuotas_credito} onChange={(e) => set('max_cuotas_credito', e.target.value)} disabled={!form.credito_aprobado} />
                </label>
                <label className="block"><span className="mb-1 block text-[11px] font-semibold text-plum-600 dark:text-cream-100">¿Tiene GiftCard?</span>
                  <select className={inputCls} value={form.tiene_giftcard ? 1 : 0} onChange={(e) => set('tiene_giftcard', Number(e.target.value) ? 1 : 0)}>
                    <option value={0}>No</option>
                    <option value={1}>Sí</option>
                  </select>
                </label>
                <label className="block"><span className="mb-1 block text-[11px] font-semibold text-plum-600 dark:text-cream-100">Descuento GiftCard (%)</span>
                  <input type="number" min="0" max="100" step="0.01" className={inputCls} value={form.descuento_giftcard} onChange={(e) => set('descuento_giftcard', e.target.value)} disabled={!form.tiene_giftcard} />
                </label>
                <label className="block"><span className="mb-1 block text-[11px] font-semibold text-plum-600 dark:text-cream-100">Estatus</span>
                  <select className={inputCls} value={form.idestatus} onChange={(e) => set('idestatus', Number(e.target.value))}>
                    <option value={1}>Activo</option>
                    <option value={2}>Inactivo</option>
                  </select>
                </label>
              </div>
              {Number(form.credito_aprobado) !== 1 && (
                <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">Cliente marcado como <strong>Nuevo</strong>: solo contado hasta que se apruebe crédito.</p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => { setModal(false); setEditar(null); }} className="rounded-full border border-cream-200 bg-white/80 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-plum-600 dark:border-plum-700 dark:bg-plum-900/40 dark:text-cream-100">Cancelar</button>
                <button type="submit" disabled={guardando} className="rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white shadow-md disabled:opacity-60">{guardando ? 'Guardando...' : (editar ? 'Guardar cambios' : 'Crear cliente')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
