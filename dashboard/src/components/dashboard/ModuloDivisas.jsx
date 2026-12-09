import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { useConfirm } from '../ui/ConfirmProvider';
import { useToast } from '../ui/ToastProvider';
import Boton from '../ui/Boton';
import Modal from '../ui/Modal';
import { BarraFiltros } from '../ui/BarraFiltros';
import { Campo, Input, Select } from '../ui/Campo';
import { Acciones, Tabla, Td, Th } from '../ui/Tabla';
import { exportarExcel, exportarPDF } from '../../utils/reportes';
import { parsearNumeroEs, formatearInputNumero } from '../../utils/formato';
import { usePaginacion } from '../../hooks/usePaginacion';
import Paginacion from '../ui/Paginacion';

const MONEDAS = [
  { id: 'USD', label: 'Dólar BCV', fuente: 'bcv' },
  { id: 'EUR', label: 'Euro BCV', fuente: 'bcv' },
  { id: 'USDT', label: 'USDT', fuente: 'usdt' },
  { id: 'AJU', label: 'Monto personalizado', fuente: 'ajustada' },
];

const FUENTE_LABEL = { bcv: 'BCV', usdt: 'USDT', manual: 'Manual', ajustada: 'Ajustada' };

const fmtMonto = (v) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return '—';
  return new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
};

const fmtFecha = (v) => {
  if (!v) return '—';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleString('es-VE', { dateStyle: 'short', timeStyle: 'short' });
};

const nowLocalInput = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const toLocalInput = (iso) => {
  if (!iso) return nowLocalInput();
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return nowLocalInput();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const formVacio = (previas = []) => {
  const usd = previas.find((p) => p.moneda === 'USD');
  return {
    moneda_base: 'USD',
    tasa: usd?.tasa !== undefined && usd?.tasa !== null && usd?.tasa !== '' ? formatearInputNumero(usd.tasa, { decimales: 2 }) : '',
    fuente: 'bcv',
    vigente_desde: nowLocalInput(),
  };
};

const ModuloDivisas = () => {
  const confirmar = useConfirm();
  const toast = useToast();

  const [resumen, setResumen] = useState([]);
  const [tasas, setTasas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(formVacio());
  const [guardando, setGuardando] = useState(false);
  const [sincronizando, setSincronizando] = useState(false);
  const [filtros, setFiltros] = useState({ moneda_base: '', fuente: '', desde: '', hasta: '' });
  const [tasaCobro, setTasaCobro] = useState('EUR');
  const [puedeCambiarTasa, setPuedeCambiarTasa] = useState(false);

  const cargarResumen = useCallback(async () => {
    const res = await api.get('tasas-cambio/resumen');
    if (res.success) setResumen(res.datos?.monedas || res.datos?.resumen?.monedas || []);
  }, []);

  const cargarTasas = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams();
    if (filtros.moneda_base) params.append('moneda_base', filtros.moneda_base);
    if (filtros.fuente) params.append('fuente', filtros.fuente);
    if (filtros.desde) params.append('desde', filtros.desde);
    if (filtros.hasta) params.append('hasta', filtros.hasta);
    const res = await api.get('tasas-cambio', params.toString());
    if (res.success) setTasas(res.datos || []);
    else toast.error(res.error || 'No se pudieron cargar las tasas');
    setCargando(false);
  }, [filtros, toast]);

  useEffect(() => { cargarResumen(); }, [cargarResumen]);
  useEffect(() => { cargarTasas(); }, [cargarTasas]);

  useEffect(() => {
    (async () => {
      try {
        const [rEmp, rMe] = await Promise.all([api.get('empresa'), api.get('auth/me')]);
        if (rEmp?.success && rEmp?.datos?.tasa_cobro) {
          const t = String(rEmp.datos.tasa_cobro).toUpperCase();
          if (['USD','EUR','USDT'].includes(t)) setTasaCobro(t);
        }
        if (rMe?.success) {
          const u = rMe.datos?.usuario || {};
          const roles = Array.isArray(u.roles) ? u.roles : [];
          const rolOk = roles.some((rol) => ['ADMIN','ADMINISTRADOR','VENDEDOR','OPERADOR'].includes(String(rol?.name || '').toUpperCase()));
          const permisos = Array.isArray(rMe.datos?.permisos) ? rMe.datos.permisos : [];
          const puedeEmpresa = permisos.includes('empresa.editar') || Number(u.is_superuser) === 1;
          setPuedeCambiarTasa(rolOk || puedeEmpresa);
        }
      } catch { /* noop */ }
    })();
  }, []);

  const resumenPorMoneda = useMemo(() => {
    const map = new Map(resumen.map((r) => [r.moneda, r]));
    return MONEDAS.map((m) => ({ ...m, ...(map.get(m.id) || {}) }));
  }, [resumen]);

  const seleccionarTasaCobro = async (moneda) => {
    if (!['USD','EUR','USDT','AJU'].includes(moneda)) return;
    if (!puedeCambiarTasa) {
      return toast.error('No tienes permisos para cambiar la tasa de cobro.');
    }
    const anterior = tasaCobro;
    setTasaCobro(moneda);
    const res = await api.post('empresa/tasa-cobro', { tasa_cobro: moneda });
    if (!res?.success) {
      setTasaCobro(anterior);
      return toast.error(res?.error || 'No se pudo cambiar la tasa de cobro.');
    }
    toast.exito(`Tasa de cobro actualizada a ${moneda}.`);
  };

  const abrirCrear = (monedaBase) => {
    const previa = resumen.find((r) => r.moneda === monedaBase);
    const base = monedaBase || 'USD';
    const cfg = MONEDAS.find((m) => m.id === base);
    setEditando(null);
    setForm({
      moneda_base: base,
      tasa: previa?.tasa !== undefined && previa?.tasa !== null && previa?.tasa !== '' ? formatearInputNumero(previa.tasa, { decimales: 2 }) : '',
      fuente: cfg?.fuente || 'manual',
      vigente_desde: nowLocalInput(),
    });
    setModalAbierto(true);
  };

  const abrirEditar = (tasa) => {
    setEditando(tasa);
    setForm({
      moneda_base: tasa.moneda_base,
      tasa: tasa.tasa !== undefined && tasa.tasa !== null && tasa.tasa !== '' ? formatearInputNumero(tasa.tasa, { decimales: 2 }) : '',
      fuente: tasa.fuente || 'manual',
      vigente_desde: toLocalInput(tasa.vigente_desde),
    });
    setModalAbierto(true);
  };

  const onChangeMoneda = (moneda_base) => {
    const cfg = MONEDAS.find((m) => m.id === moneda_base);
    const previa = resumen.find((r) => r.moneda === moneda_base);
    setForm((prev) => ({
      ...prev,
      moneda_base,
      fuente: cfg?.fuente || prev.fuente || 'manual',
      tasa: (previa?.tasa !== undefined && previa?.tasa !== null && previa?.tasa !== '') ? formatearInputNumero(previa.tasa, { decimales: 2 }) : (prev.tasa ?? ''),
    }));
  };

  const guardar = async (e) => {
    e.preventDefault();
    const tasaNum = parsearNumeroEs(form.tasa);
    if (!form.moneda_base) return toast.error('Selecciona una moneda.');
    if (!Number.isFinite(tasaNum) || tasaNum <= 0) return toast.error('La tasa debe ser mayor que cero.');
    if (!form.vigente_desde) return toast.error('Indica la fecha y hora de vigencia.');

    setGuardando(true);
    const payload = {
      moneda: 'VES',
      moneda_base: form.moneda_base,
      tasa: tasaNum,
      fuente: form.fuente,
      vigente_desde: new Date(form.vigente_desde).toISOString(),
    };
    const res = editando
      ? await api.put('tasas-cambio', editando.id, payload)
      : await api.post('tasas-cambio', payload);
    setGuardando(false);

    if (!res.success) return toast.error(res.error || 'No se pudo guardar la tasa');
    toast.exito(editando ? 'Tasa actualizada' : 'Tasa registrada');
    setModalAbierto(false);
    setEditando(null);
    cargarResumen();
    cargarTasas();
  };

  const eliminar = async (tasa) => {
    const ok = await confirmar({
      titulo: 'Eliminar tasa',
      mensaje: `¿Eliminar la tasa ${tasa.moneda_base} de Bs ${fmtMonto(tasa.tasa)}?`,
      variante: 'peligro',
      textoConfirmar: 'Sí, eliminar',
      detalle: ['Esta acción no se puede deshacer.', 'Los documentos ya registrados conservan su tasa congelada.'],
    });
    if (!ok) return;
    const res = await api.delete('tasas-cambio', tasa.id);
    if (!res.success) return toast.error(res.error || 'No se pudo eliminar la tasa');
    toast.exito('Tasa eliminada');
    cargarResumen();
    cargarTasas();
  };

  const limpiar = () => setFiltros({ moneda_base: '', fuente: '', desde: '', hasta: '' });
  const hayFiltros = Object.values(filtros).some(Boolean);
  const resetKeyPaginacion = JSON.stringify(filtros);
  const { pagina, setPagina, totalPaginas, itemsPagina, total, desde, hasta, porPagina } = usePaginacion(tasas, 50, resetKeyPaginacion);

  const exportar = (tipo) => {
    const cols = [
      { header: 'Moneda', valor: (r) => r.moneda_base || '' },
      { header: 'Tasa (Bs)', valor: (r) => r.tasa ?? '' },
      { header: 'Fuente', valor: (r) => FUENTE_LABEL[r.fuente] || r.fuente || '' },
      { header: 'Vigente desde', valor: (r) => fmtFecha(r.vigente_desde) },
      { header: 'Registrado', valor: (r) => fmtFecha(r.created_at) },
    ];
    const filtrosRep = [];
    if (filtros.moneda_base) filtrosRep.push({ label: 'Moneda', value: filtros.moneda_base });
    if (filtros.fuente) filtrosRep.push({ label: 'Fuente', value: FUENTE_LABEL[filtros.fuente] || filtros.fuente });
    if (filtros.desde) filtrosRep.push({ label: 'Desde', value: filtros.desde });
    if (filtros.hasta) filtrosRep.push({ label: 'Hasta', value: filtros.hasta });
    if (tipo === 'excel') exportarExcel({ nombre: 'reporte_tasas', hoja: 'Tasas', titulo: 'Reporte de Tasas de Cambio', filtros: filtrosRep, columnas: cols, filas: tasas });
    else exportarPDF({ nombre: 'reporte_tasas', titulo: 'Reporte de Tasas de Cambio', filtros: filtrosRep, columnas: cols, filas: tasas });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Divisas y tasas de cambio</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Actualiza diariamente el dólar, euro, USDT y un monto personalizado.</p>
        </div>
        <div className="flex items-center gap-2">
          <Boton variante="info" icono="refrescar" cargando={sincronizando} onClick={async () => {
            setSincronizando(true);
            const res = await api.post('tasas-cambio/sincronizar', {});
            setSincronizando(false);
            if (!res.success) return toast.error(res.error || 'No se pudo sincronizar');
            const monedas = res.datos?.resumen?.monedas;
            if (monedas) setResumen(monedas);
            toast.exito(res.datos?.mensaje || 'Tasas sincronizadas');
            cargarTasas();
          }}>Sincronizar</Boton>
          <Boton variante="primario" icono="mas" onClick={() => abrirCrear('USD')}>Registrar tasa</Boton>
        </div>
      </div>

      <div className="grid gap-2.5 grid-cols-2 xl:grid-cols-4">
                {resumenPorMoneda.map((r) => {
          const estilos = {
            USD: { card: 'bg-gradient-to-br from-emerald-50 via-white to-teal-100/70 dark:from-emerald-950/40 dark:via-slate-900/40 dark:to-teal-900/20 border-emerald-200/80 dark:border-emerald-800/50', acento: 'bg-emerald-500', label: 'text-emerald-700 dark:text-emerald-300', monto: 'text-emerald-950 dark:text-emerald-50' },
            EUR: { card: 'bg-gradient-to-br from-indigo-50 via-white to-blue-100/70 dark:from-indigo-950/40 dark:via-slate-900/40 dark:to-blue-900/20 border-indigo-200/80 dark:border-indigo-800/50', acento: 'bg-indigo-500', label: 'text-indigo-700 dark:text-indigo-300', monto: 'text-indigo-950 dark:text-indigo-50' },
            USDT:{ card: 'bg-gradient-to-br from-cyan-50 via-white to-sky-100/70 dark:from-cyan-950/40 dark:via-slate-900/40 dark:to-sky-900/20 border-cyan-200/80 dark:border-cyan-800/50', acento: 'bg-cyan-500', label: 'text-cyan-700 dark:text-cyan-300', monto: 'text-cyan-950 dark:text-cyan-50' },
            AJU: { card: 'bg-gradient-to-br from-amber-50 via-white to-orange-100/70 dark:from-amber-950/40 dark:via-slate-900/40 dark:to-orange-900/20 border-amber-200/80 dark:border-amber-800/50', acento: 'bg-amber-500', label: 'text-amber-700 dark:text-amber-300', monto: 'text-amber-950 dark:text-amber-50' },
          };
          const st = estilos[r.id] || estilos.USD;
          const seleccionable = !!r.tasa && puedeCambiarTasa;
          const activaCobro = tasaCobro === r.id;
          return (
          <div
            key={r.id}
            onClick={seleccionable ? () => seleccionarTasaCobro(r.id) : undefined}
            onKeyDown={seleccionable ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); seleccionarTasaCobro(r.id); } } : undefined}
            role={seleccionable ? 'button' : undefined}
            tabIndex={seleccionable ? 0 : undefined}
            title={seleccionable ? `Usar ${r.label} como tasa de cobro` : ''}
            className={`relative overflow-hidden rounded-xl border p-3 shadow-sm ${st.card} ${seleccionable ? 'cursor-pointer transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-400/40' : ''} ${activaCobro ? 'ring-2 ring-indigo-400/60' : ''}`}
          >
            <div className={`absolute -right-3 -top-3 h-14 w-14 rounded-full ${st.acento} opacity-[0.07]`} />
            <div className="relative flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={`inline-block h-1.5 w-1.5 rounded-full ${st.acento}`} />
                  <p className={`truncate text-[10px] font-black uppercase tracking-wider ${st.label}`}>{r.label}</p>
                </div>
                <p className={`mt-1.5 text-xl font-black leading-tight ${st.monto}`}>
                  <span className="mr-1 text-sm font-bold opacity-70">Bs</span>{fmtMonto(r.tasa)}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">por 1 {r.id === 'AJU' ? 'unidad' : r.id}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {r.tasa ? (
                  <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${r.es_del_dia ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'}`}>
                    {r.es_del_dia ? 'Del día' : 'Anterior'}
                  </span>
                ) : null}
                {activaCobro ? (
                  <span className="rounded-full bg-indigo-100 px-1.5 py-0.5 text-[9px] font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
                    Tasa de cobro
                  </span>
                ) : null}
              </div>
            </div>
            <div className="relative mt-3 flex items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400">
              <span className="min-w-0 truncate">{r.tasa ? `${FUENTE_LABEL[r.fuente] || r.fuente} · ${fmtFecha(r.vigente_desde)}` : 'Sin tasa registrada'}</span>
              <Boton tamano="sm" variante="info" icono="refrescar" onClick={(e) => { e.stopPropagation(); abrirCrear(r.id); }}>{r.tasa ? 'Actualizar' : 'Registrar'}</Boton>
            </div>
          </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Historial de tasas</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Registro de tasas de cambio aplicadas</p>
        </div>
        <div className="flex items-center gap-2">
          <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
          <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
        </div>
      </div>

      <BarraFiltros total={tasas.length} etiqueta="tasas" onLimpiar={limpiar} puedeLimpiar={hayFiltros}>
        <Select value={filtros.moneda_base} onChange={(e) => setFiltros({ ...filtros, moneda_base: e.target.value })} className="md:w-44">
          <option value="">Todas las monedas</option>
          {MONEDAS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
        </Select>
        <Select value={filtros.fuente} onChange={(e) => setFiltros({ ...filtros, fuente: e.target.value })} className="md:w-40">
          <option value="">Todas las fuentes</option>
          <option value="bcv">BCV</option>
          <option value="usdt">USDT</option>
          <option value="manual">Manual</option>
          <option value="ajustada">Ajustada</option>
        </Select>
        <Input type="date" value={filtros.desde} onChange={(e) => setFiltros({ ...filtros, desde: e.target.value })} className="md:w-40" />
        <Input type="date" value={filtros.hasta} onChange={(e) => setFiltros({ ...filtros, hasta: e.target.value })} className="md:w-40" />
      </BarraFiltros>

      <Tabla
        colSpan={6}
        cargando={cargando}
        vacio={total === 0}
        textoVacio="No hay tasas registradas."
        cabecera={<><Th>Vigencia</Th><Th>Moneda</Th><Th align="right">Tasa (Bs)</Th><Th>Fuente</Th><Th>Registrada</Th><Th align="center">Acciones</Th></>}
      >
        {itemsPagina.map((t) => (
          <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
            <Td className="text-slate-500">{fmtFecha(t.vigente_desde)}</Td>
            <Td className="font-bold text-slate-900 dark:text-white">{MONEDAS.find((m) => m.id === t.moneda_base)?.label || t.moneda_base}</Td>
            <Td align="right" className="font-mono font-bold text-slate-900 dark:text-white">Bs {fmtMonto(t.tasa)}</Td>
            <Td><span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">{FUENTE_LABEL[t.fuente] || t.fuente}</span></Td>
            <Td className="text-slate-500 text-[11px]">{fmtFecha(t.created_at)}</Td>
            <Td align="center"><Acciones>
                <Boton tamano="sm" variante="neutral" icono="editar" onClick={() => abrirEditar(t)} title="Editar" aria-label="Editar"></Boton>
                <Boton tamano="sm" variante="peligro" icono="papelera" onClick={() => eliminar(t)} title="Eliminar" aria-label="Eliminar"></Boton>
              </Acciones>
            </Td>
          </tr>
        ))}
      </Tabla>
      <Paginacion pagina={pagina} totalPaginas={totalPaginas} total={total} desde={desde} hasta={hasta} porPagina={porPagina} onChange={setPagina} />

      {modalAbierto && (
        <Modal
          titulo={editando ? 'Editar tasa' : 'Registrar tasa'}
          subtitulo="La tasa se guarda como bolívares por 1 unidad."
          icono="dinero"
          onClose={() => { setModalAbierto(false); setEditando(null); }}
          footer={<>
            <Boton variante="neutral" onClick={() => { setModalAbierto(false); setEditando(null); }}>Cancelar</Boton>
            <Boton type="submit" form="form-tasa" variante="exito" icono="guardar" cargando={guardando}>Guardar</Boton>
          </>}
        >
          <form id="form-tasa" onSubmit={guardar} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Campo label="Moneda" required>
                <Select required value={form.moneda_base} onChange={(e) => onChangeMoneda(e.target.value)}>
                  {MONEDAS.map((m) => <option key={m.id} value={m.id}>{m.label} ({m.id})</option>)}
                </Select>
              </Campo>
              <Campo label="Tasa (Bs por 1 unidad)" required>
                <Input
                  required
                  type="text"
                  inputMode="decimal"
                  value={form.tasa}
                  onFocus={(e) => {
                    const v = String(e.target.value || '');
                    if (v) setForm((p) => ({ ...p, tasa: v.replace(/\./g, '') }));
                  }}
                  onChange={(e) => setForm({ ...form, tasa: e.target.value })}
                  onBlur={(e) => setForm((p) => ({ ...p, tasa: formatearInputNumero(e.target.value, { decimales: 2 }) }))}
                  placeholder="0,00"
                />
              </Campo>
              <Campo label="Fuente" required>
                <Select required value={form.fuente} onChange={(e) => setForm({ ...form, fuente: e.target.value })}>
                  {form.moneda_base !== 'USDT' && form.moneda_base !== 'AJU' ? <option value="bcv">BCV</option> : null}
                  <option value="usdt">USDT / paralelo</option>
                  <option value="manual">Manual</option>
                  <option value="ajustada">Ajustada</option>
                </Select>
              </Campo>
              <Campo label="Vigente desde" required>
                <Input required type="datetime-local" value={form.vigente_desde} onChange={(e) => setForm({ ...form, vigente_desde: e.target.value })} />
              </Campo>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-[11px] text-sky-800 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-200">
              Se guardará <strong>1 {form.moneda_base} = Bs {fmtMonto(parsearNumeroEs(form.tasa))}</strong> ({FUENTE_LABEL[form.fuente] || form.fuente}).
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default ModuloDivisas;
