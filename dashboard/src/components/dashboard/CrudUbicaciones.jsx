import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useConfirm } from '../ui/ConfirmProvider';
import { useToast } from '../ui/ToastProvider';
import Boton from '../ui/Boton';
import Modal from '../ui/Modal';
import { BarraFiltros, Buscador } from '../ui/BarraFiltros';
import { Campo, Input, Select } from '../ui/Campo';
import { Acciones, BadgeEstado, Tabla, Td, Th } from '../ui/Tabla';
import { exportarExcel, exportarPDF } from '../../utils/reportes';
import { fmtNumero } from '../../utils/formato';
import { usePaginacion } from '../../hooks/usePaginacion';
import Paginacion from '../ui/Paginacion';

const CAMPOS = ['general', 'area', 'zona', 'sector', 'pasillo', 'estante', 'nivel', 'posicion', 'caja', 'vitrina'];
const ORDEN = ['area', 'zona', 'sector', 'pasillo', 'estante', 'nivel', 'posicion', 'caja', 'vitrina'];

const vacio = {
  almacen_id: '',
  general: '',
  area: '',
  zona: '',
  sector: '',
  pasillo: '',
  estante: '',
  nivel: '',
  posicion: '',
  caja: '',
  vitrina: '',
  codigo: '',
  nivel_final: 'area',
};

const valor = (u, campo) => String(u?.[campo] ?? '').trim();

const esGeneral = (u) => Boolean(u?.es_general) || valor(u, 'general') !== '';

const nivelFinalDe = (u) => {
  if (!u) return '';
  if (valor(u, 'general')) return 'general';
  for (let i = ORDEN.length - 1; i >= 0; i--) {
    if (valor(u, ORDEN[i])) return ORDEN[i];
  }
  return '';
};

const etiquetaDe = (tipos, campo) =>
  tipos.find((t) => t.campo === campo)?.nombre || (campo ? campo.charAt(0).toUpperCase() + campo.slice(1) : '');

const camposHasta = (final) => {
  if (!final) return [];
  if (final === 'general') return ['general'];
  const i = ORDEN.indexOf(final);
  return i < 0 ? [] : ORDEN.slice(0, i + 1);
};

const rutaDe = (form) => CAMPOS.map((c) => String(form[c] || '').trim()).filter(Boolean);

const CrudUbicaciones = () => {
  const confirmar = useConfirm();
  const toast = useToast();

  const [almacenes, setAlmacenes] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [ubicacionesAlmacen, setUbicacionesAlmacen] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtros, setFiltros] = useState({ q: '', almacen: '', tipo: '', estatus: '' });
  const [form, setForm] = useState(vacio);
  const [editando, setEditando] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [paso, setPaso] = useState(0);
  const [codigoAuto, setCodigoAuto] = useState(true);

  const qDebounced = useDebounce(filtros.q);

  useEffect(() => {
    Promise.all([
      api.get('almacenes'),
      api.get('ubicaciones/tipos'),
    ]).then(([resAlmacenes, resTipos]) => {
      setAlmacenes(resAlmacenes.datos || []);
      setTipos(resTipos.datos || []);
    });
  }, []);

  const cargar = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams({ todos: '1' });
    if (qDebounced) params.append('q', qDebounced);
    if (filtros.almacen !== '') params.append('almacen', filtros.almacen);
    if (filtros.tipo !== '') params.append('tipo', filtros.tipo);
    if (filtros.estatus !== '') params.append('estatus', filtros.estatus);

    const res = await api.get('ubicaciones', params.toString());
    if (res.success) {
      setUbicaciones(res.datos || []);
    } else {
      toast.error(res.error || 'No se pudieron cargar las ubicaciones');
    }
    setCargando(false);
  }, [qDebounced, filtros.almacen, filtros.tipo, filtros.estatus, toast]);

  useEffect(() => { cargar(); }, [cargar]);

  // Ubicaciones del almacén del formulario: sirve para saber si ya existe una General.
  useEffect(() => {
    if (!modalAbierto || !form.almacen_id) {
      setUbicacionesAlmacen([]);
      return;
    }

    let activo = true;
    api.get('ubicaciones', `almacen=${form.almacen_id}&todos=1`).then((res) => {
      if (activo && res.success) setUbicacionesAlmacen(res.datos || []);
    });

    return () => { activo = false; };
  }, [modalAbierto, form.almacen_id]);

  const tiposOrdenados = useMemo(
    () => [...tipos].sort((a, b) => Number(a.orden ?? 999) - Number(b.orden ?? 999)),
    [tipos]
  );
  const nivelesDisponibles = useMemo(
    () => tiposOrdenados.filter((t) => Boolean(t.campo)),
    [tiposOrdenados]
  );

  const hayOtraGeneral = ubicacionesAlmacen.some(
    (u) => esGeneral(u) && String(u.id) !== String(editando?.id)
  );

  const resetKeyPaginacion = JSON.stringify({ q: qDebounced, ...filtros });
  const { pagina, setPagina, totalPaginas, itemsPagina, total, desde, hasta, porPagina } = usePaginacion(ubicaciones, 50, resetKeyPaginacion);

  // Filas consecutivas del mismo almacen: se combina la celda Almacen para no repetirla.
  const gruposAlmacen = useMemo(() => {
    const mapa = new Map();
    let i = 0;
    while (i < itemsPagina.length) {
      let j = i + 1;
      while (j < itemsPagina.length && String(itemsPagina[j].almacen_id) === String(itemsPagina[i].almacen_id)) j++;
      mapa.set(i, j - i);
      i = j;
    }
    return mapa;
  }, [itemsPagina]);

  const abrirCrear = (base = null) => {
    const almacenInicial = base?.almacen_id || filtros.almacen || almacenes[0]?.id || '';
    if (!almacenInicial) {
      toast.error('Primero debes crear un almacén');
      return;
    }

    const valores = {};
    CAMPOS.forEach((campo) => { valores[campo] = base ? valor(base, campo) : ''; });

    let final = nivelesDisponibles.find((t) => t.campo !== 'general')?.campo || 'area';
    if (base) {
      const campoBase = nivelFinalDe(base);
      const indice = ORDEN.indexOf(campoBase);
      final = indice >= 0 && indice < ORDEN.length - 1 ? ORDEN[indice + 1] : campoBase;
    }

    setEditando(null);
    setCodigoAuto(true);
    setForm({ ...vacio, almacen_id: String(almacenInicial), ...valores, codigo: '', nivel_final: final });
    setPaso(0);
    setModalAbierto(true);
  };

  const abrirEditar = (ubicacion) => {
    const valores = {};
    CAMPOS.forEach((campo) => { valores[campo] = valor(ubicacion, campo); });

    setEditando(ubicacion);
    setCodigoAuto(false);
    setForm({
      ...vacio,
      almacen_id: String(ubicacion.almacen_id),
      ...valores,
      codigo: ubicacion.codigo || '',
      nivel_final: nivelFinalDe(ubicacion) || 'area',
    });
    setPaso(0);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setEditando(null);
    setForm(vacio);
    setPaso(0);
  };

  const cambiarNivelFinal = (campo) => {
    setForm((prev) => {
      const permitidos = camposHasta(campo);
      const nuevo = { ...prev, nivel_final: campo };
      CAMPOS.forEach((c) => {
        if (!permitidos.includes(c)) nuevo[c] = '';
      });
      if (campo === 'general' && !String(nuevo.general || '').trim()) nuevo.general = 'General';
      return nuevo;
    });
  };

  // Pasos del asistente: almacen -> nivel -> un dato por nivel -> codigo.
  // Al editar una General no se permite cambiar el nivel.
  const pasos = useMemo(() => {
    const lista = [];
    if (!editando) lista.push({ tipo: 'almacen', titulo: 'Almacén' });
    if (!(editando && esGeneral(editando))) {
      lista.push({ tipo: 'nivel', titulo: 'Nivel final' });
    }
    camposHasta(form.nivel_final).forEach((campo) => {
      lista.push({ tipo: 'dato', campo, titulo: etiquetaDe(tipos, campo) });
    });
    lista.push({ tipo: 'codigo', titulo: 'Código y resumen' });
    return lista;
  }, [editando, form.nivel_final, tipos]);

  useEffect(() => {
    setPaso((p) => Math.min(p, Math.max(0, pasos.length - 1)));
  }, [pasos.length]);

  const pasoActual = pasos[Math.min(paso, Math.max(0, pasos.length - 1))];
  const esUltimoPaso = paso >= pasos.length - 1;

  const pasoValido = useCallback((p) => {
    if (!p) return false;
    if (p.tipo === 'almacen') return Boolean(form.almacen_id);
    if (p.tipo === 'nivel') return Boolean(form.nivel_final);
    if (p.tipo === 'dato') return String(form[p.campo] || '').trim().length > 0;
    return true;
  }, [form]);

  const irAPaso = (indice) => {
    if (indice < 0 || indice >= pasos.length) return;
    for (let i = 0; i < indice; i++) {
      if (!pasoValido(pasos[i])) {
        toast.error(`Completa primero: ${pasos[i].titulo}`);
        setPaso(i);
        return;
      }
    }
    setPaso(indice);
  };

  const siguiente = () => {
    if (!pasoValido(pasoActual)) {
      toast.error(`Completa el dato de «${pasoActual?.titulo || 'este paso'}»`);
      return;
    }
    irAPaso(paso + 1);
  };

  const anterior = () => setPaso((p) => Math.max(0, p - 1));

  // Codigo sugerido para el nivel final elegido.
  useEffect(() => {
    if (!modalAbierto || editando || !form.almacen_id || !form.nivel_final) return;
    const tipo = tipos.find((t) => t.campo === form.nivel_final);
    if (!tipo) return;

    let activo = true;
    api.get('ubicaciones/sugerir', `almacen=${form.almacen_id}&tipo=${tipo.id}`).then((res) => {
      if (!activo || !res.success) return;
      if (codigoAuto && res.datos?.codigo) {
        setForm((prev) => ({ ...prev, codigo: res.datos.codigo }));
      }
    });

    return () => { activo = false; };
  }, [modalAbierto, editando, form.almacen_id, form.nivel_final, tipos, codigoAuto]);

  const guardar = async () => {
    if (!form.almacen_id) {
      toast.error('Debes indicar el almacén');
      setPaso(0);
      return;
    }

    const payload = { almacen_id: Number(form.almacen_id), codigo: String(form.codigo || '').trim().toUpperCase() };
    CAMPOS.forEach((campo) => { payload[campo] = String(form[campo] || '').trim(); });

    const llenos = CAMPOS.filter((campo) => payload[campo] !== '');
    if (llenos.length === 0) {
      toast.error('Debes indicar al menos el nivel General o el Área');
      return;
    }
    if (payload.general && llenos.length > 1) {
      toast.error('El nivel General no puede combinarse con otros niveles');
      return;
    }
    if (!payload.general) {
      const ultimo = ORDEN.reduce((acc, campo, i) => (payload[campo] !== '' ? i : acc), -1);
      for (let i = 0; i <= ultimo; i++) {
        if (payload[ORDEN[i]] === '') {
          toast.error(`Completa los niveles en orden: falta ${etiquetaDe(tipos, ORDEN[i])}`);
          return;
        }
      }
    }

    setGuardando(true);
    const res = editando
      ? await api.put('ubicaciones', editando.id, payload)
      : await api.post('ubicaciones', payload);
    setGuardando(false);

    if (!res.success) {
      toast.error(res.error || (res.errores || []).join('. ') || 'No se pudo guardar la ubicación');
      return;
    }

    toast.exito(editando ? 'Ubicación actualizada correctamente' : 'Ubicación creada correctamente');
    cerrarModal();
    cargar();
  };

  const desactivar = async (ubicacion) => {
    if (!ubicacion.puede_desactivar) {
      toast.error('No se puede desactivar: tiene inventario o referencias vinculadas.');
      return;
    }

    const ok = await confirmar({
      titulo: 'Desactivar ubicación',
      mensaje: `¿Deseas desactivar la ubicación "${ubicacion.ruta_nombre || ubicacion.ruta}"?`,
      variante: 'advertencia',
      textoConfirmar: 'Sí, desactivar',
      detalle: [
        'Solo se permite si no tiene inventario ni referencias en uso.',
        'Podrás reactivarla más adelante.',
      ],
    });
    if (!ok) return;

    const res = await api.delete('ubicaciones', ubicacion.id);
    if (!res.success) {
      toast.error(res.error || 'No se pudo desactivar la ubicación');
      return;
    }
    toast.exito('Ubicación desactivada');
    cargar();
  };

  const reactivar = async (ubicacion) => {
    const ok = await confirmar({
      titulo: 'Reactivar ubicación',
      mensaje: `¿Deseas reactivar la ubicación "${ubicacion.ruta_nombre || ubicacion.ruta}"?`,
      variante: 'exito',
      textoConfirmar: 'Sí, reactivar',
    });
    if (!ok) return;

    const res = await api.put('ubicaciones', ubicacion.id, { idestatus: 1 });
    if (!res.success) {
      toast.error(res.error || 'No se pudo reactivar la ubicación');
      return;
    }
    toast.exito('Ubicación reactivada');
    cargar();
  };

  const eliminar = async (ubicacion) => {
    if (!ubicacion.puede_eliminar) {
      toast.error('No se puede eliminar: tiene stock o referencias en uso.');
      return;
    }

    const derivadas = Number(ubicacion.total_derivadas || 0);

    const ok = await confirmar({
      titulo: 'Eliminar ubicación definitivamente',
      mensaje: `Esta acción eliminará la ubicación "${ubicacion.ruta_nombre || ubicacion.ruta}" de forma permanente.`,
      variante: 'peligro',
      textoConfirmar: 'Sí, eliminar',
      detalle: [
        'No se puede deshacer.',
        derivadas > 0
          ? `Hay ${derivadas} ubicación(es) más específicas que comparten esta ruta y no se eliminarán.`
          : 'Solo se eliminará esta ubicación.',
        'Solo se permite porque no tiene stock ni referencias en uso.',
      ].filter(Boolean),
      checkLabel: 'Entiendo que esta acción es permanente y no se puede deshacer.',
    });
    if (!ok) return;

    const res = await api.delete('ubicaciones', ubicacion.id, 'fisico=1');
    if (!res.success) {
      toast.error(res.error || 'No se pudo eliminar la ubicación');
      return;
    }
    toast.exito('Ubicación eliminada definitivamente');
    cargar();
  };

  const limpiar = () => setFiltros({ q: '', almacen: '', tipo: '', estatus: '' });
  const hayFiltros = filtros.q !== '' || filtros.almacen !== '' || filtros.tipo !== '' || filtros.estatus !== '';

  const exportar = (tipo) => {
    const cols = [
      { header: 'Almacén', valor: (r) => [r.almacen_codigo, r.almacen].filter(Boolean).join(' · ') },
      { header: 'Ubicación', valor: (r) => r.ruta_nombre || r.ruta },
      { header: 'Nivel', valor: (r) => r.tipo_ubicacion || '' },
      { header: 'Código', valor: (r) => r.codigo },
      { header: 'Stock directo', valor: (r) => Number(r.unidades || 0) },
      { header: 'Stock acumulado', valor: (r) => Number(r.unidades_acumuladas || 0) },
      { header: 'Productos', valor: (r) => Number(r.productos_acumulados || 0) },
      { header: 'Estado', valor: (r) => Number(r.idestatus) === 1 ? 'Activa' : 'Inactiva' },
    ];
    const filtrosRep = [];
    if (filtros.q) filtrosRep.push({ label: 'Búsqueda', value: filtros.q });
    if (filtros.almacen) filtrosRep.push({ label: 'Almacén', value: almacenes.find((a) => String(a.id) === String(filtros.almacen))?.codigo || filtros.almacen });
    if (filtros.tipo) filtrosRep.push({ label: 'Nivel', value: tipos.find((t) => String(t.id) === String(filtros.tipo))?.nombre || filtros.tipo });
    if (filtros.estatus !== '') filtrosRep.push({ label: 'Estatus', value: filtros.estatus === '1' ? 'Activa' : 'Inactiva' });
    if (tipo === 'excel') exportarExcel({ nombre: 'reporte_ubicaciones', hoja: 'Ubicaciones', titulo: 'Reporte de Ubicaciones', filtros: filtrosRep, columnas: cols, filas: ubicaciones, orientacion: 'landscape' });
    else exportarPDF({ nombre: 'reporte_ubicaciones', titulo: 'Reporte de Ubicaciones', filtros: filtrosRep, columnas: cols, filas: ubicaciones, orientacion: 'landscape' });
  };

  const almacenSeleccionado = almacenes.find((a) => String(a.id) === String(form.almacen_id));
  const rutaPreview = [almacenSeleccionado?.nombre, ...rutaDe(form)].filter(Boolean).join(' › ');
  const tipoFinal = tipos.find((t) => t.campo === form.nivel_final);

  const renderPaso = () => {
    if (!pasoActual) return null;

    if (pasoActual.tipo === 'almacen') {
      return (
        <div className="space-y-4">
          <Campo label="Almacén" required hint="La ubicación pertenece a un almacén y no se puede mover después.">
            <Select
              value={form.almacen_id}
              onChange={(e) => setForm({ ...form, almacen_id: e.target.value, codigo: '' })}
            >
              <option value="">Selecciona...</option>
              {almacenes.map((a) => <option key={a.id} value={a.id}>{a.codigo} · {a.nombre}</option>)}
            </Select>
          </Campo>
          <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-2.5 dark:border-sky-500/20 dark:bg-sky-500/5">
            <span className="text-[9px] font-black uppercase tracking-wider text-sky-700 dark:text-sky-400">Vista previa</span>
            <p className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5 break-words">{rutaPreview || '…'}</p>
          </div>
        </div>
      );
    }

    if (pasoActual.tipo === 'nivel') {
      return (
        <div className="space-y-4">
          <Campo
            label="¿Hasta qué nivel llega esta ubicación?"
            required
            hint="General es terminal: solo usa su propio campo. Para los demás niveles se pedirán los datos en orden."
          >
            <Select value={form.nivel_final} onChange={(e) => cambiarNivelFinal(e.target.value)}>
              {nivelesDisponibles.map((t) => {
                const bloqueada = t.campo === 'general' && hayOtraGeneral;
                return (
                  <option key={t.id} value={t.campo} disabled={bloqueada}>
                    {t.nombre}{bloqueada ? ' (ya existe)' : ''}
                  </option>
                );
              })}
            </Select>
          </Campo>

          <div className="flex flex-wrap items-center gap-1.5">
            {nivelesDisponibles.map((t, idx) => {
              const activo = t.campo === form.nivel_final;
              const incluido = camposHasta(form.nivel_final).includes(t.campo);
              return (
                <span key={t.id} className="inline-flex items-center gap-1.5">
                  {idx > 0 && <span className="text-slate-300 dark:text-slate-700">›</span>}
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    activo
                      ? 'bg-sky-600 text-white'
                      : incluido
                        ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}>
                    {t.nombre}
                  </span>
                </span>
              );
            })}
          </div>

          {editando && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2.5 dark:border-amber-500/20 dark:bg-amber-500/5">
              <p className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                Al cambiar el nivel se recalculan la ruta y el código del nivel. El inventario y las referencias se mantienen ligados a esta ubicación.
              </p>
            </div>
          )}
        </div>
      );
    }

    if (pasoActual.tipo === 'dato') {
      const campo = pasoActual.campo;
      const rutaPrevia = rutaDe({ ...form, [campo]: '' }).join(' › ');
      return (
        <div className="space-y-4">
          {rutaPrevia && (
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Ruta hasta ahora: <span className="font-semibold text-slate-700 dark:text-slate-200">{rutaPrevia}</span>
            </div>
          )}

          <Campo
            label={etiquetaDe(tipos, campo)}
            required
            hint={campo === 'general'
              ? 'Escribe el nombre de la ubicación General. No se pedirán más niveles.'
              : `Dato del nivel ${etiquetaDe(tipos, campo)}. Se guarda en su propio campo.`}
          >
            <Input
              autoFocus
              value={form[campo]}
              onChange={(e) => setForm({ ...form, [campo]: e.target.value })}
              placeholder={campo === 'general' ? 'General' : `${etiquetaDe(tipos, campo)}...`}
              maxLength={60}
            />
          </Campo>

          <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-2.5 dark:border-sky-500/20 dark:bg-sky-500/5">
            <span className="text-[9px] font-black uppercase tracking-wider text-sky-700 dark:text-sky-400">Vista previa</span>
            <p className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5 break-words">{rutaPreview || '…'}</p>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <Campo
          label="Código"
          hint={codigoAuto ? 'Generado automáticamente según el nivel. Puedes editarlo.' : 'Código personalizado.'}
        >
          <div className="flex items-center gap-2">
            <Input
              value={form.codigo}
              onChange={(e) => { setCodigoAuto(false); setForm({ ...form, codigo: e.target.value.toUpperCase() }); }}
              placeholder="PAS-01"
              className="font-mono uppercase"
              maxLength={50}
            />
            <Boton
              type="button"
              variante="neutral"
              tamano="sm"
              onClick={() => setCodigoAuto(true)}
              title="Generar el código automático"
            >
              Auto
            </Boton>
          </div>
        </Campo>

        <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-3 dark:border-sky-500/20 dark:bg-sky-500/5">
          <span className="text-[9px] font-black uppercase tracking-wider text-sky-700 dark:text-sky-400">Resumen</span>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-1 break-words">{rutaPreview || '…'}</p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {CAMPOS.map((campo) => {
              if (!String(form[campo] || '').trim()) return null;
              return (
                <span key={campo} className="px-2 py-0.5 rounded-full bg-white/70 text-[10px] font-semibold text-sky-800 border border-sky-200 dark:bg-slate-900/40 dark:text-sky-300 dark:border-sky-500/30">
                  {etiquetaDe(tipos, campo)}: {form[campo]}
                </span>
              );
            })}
          </div>
          <p className="text-[10px] text-sky-700/80 dark:text-sky-400/80 mt-2">
            Nivel final: <span className="font-bold">{tipoFinal?.nombre || '—'}</span>
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Ubicaciones</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Un campo independiente por cada nivel físico</p>
        </div>
        <div className="flex items-center gap-2">
          <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
          <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
          <Boton variante="primario" icono="mas" onClick={() => abrirCrear()}>Nueva Ubicación</Boton>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Niveles</span>
          {nivelesDisponibles.map((t, idx) => (
            <span key={t.id} className="inline-flex items-center gap-1.5">
              {idx > 0 && <span className="text-slate-400 dark:text-slate-600">›</span>}
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                t.campo === 'general'
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}>
                {t.nombre}
              </span>
            </span>
          ))}
        </div>
        <p className="text-[10px] text-slate-500 mt-2">
          General es un nivel terminal: solo llena su campo. Los demás niveles se llenan en orden desde Área.
        </p>
      </div>

      <BarraFiltros
        total={ubicaciones.length}
        etiqueta="ubicaciones"
        onLimpiar={limpiar}
        puedeLimpiar={hayFiltros}
      >
        <Buscador
          valor={filtros.q}
          onChange={(q) => setFiltros({ ...filtros, q })}
          placeholder="Buscar por ruta, nivel o código..."
          className="col-span-2 md:w-64"
        />
        <Select
          value={filtros.almacen}
          onChange={(e) => setFiltros({ ...filtros, almacen: e.target.value })}
          className="md:w-48"
        >
          <option value="">Todos los almacenes</option>
          {almacenes.map((a) => <option key={a.id} value={a.id}>{a.codigo} · {a.nombre}</option>)}
        </Select>
        <Select
          value={filtros.tipo}
          onChange={(e) => setFiltros({ ...filtros, tipo: e.target.value })}
          className="md:w-40"
        >
          <option value="">Todos los niveles</option>
          {nivelesDisponibles.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
        </Select>
        <Select
          value={filtros.estatus}
          onChange={(e) => setFiltros({ ...filtros, estatus: e.target.value })}
          className="md:w-40"
        >
          <option value="">Todos los estados</option>
          <option value="1">Activas</option>
          <option value="2">Inactivas</option>
        </Select>
      </BarraFiltros>

      <Tabla
        colSpan={7}
        cargando={cargando}
        vacio={ubicaciones.length === 0}
        textoVacio="No hay ubicaciones para los filtros seleccionados."
        minWidth="min-w-[760px]"
        cabecera={
          <>
            <Th>Almacén</Th>
            <Th>Ubicación</Th>
            <Th>Nivel</Th>
            <Th>Código</Th>
            <Th align="right">Productos</Th>
            <Th>Estado</Th>
            <Th align="center">Acciones</Th>
          </>
        }
      >
        {itemsPagina.map((ubicacion, index) => {
          const activa = Number(ubicacion.idestatus) === 1;
          const general = esGeneral(ubicacion);
          const filasGrupo = gruposAlmacen.get(index) || 0;
          return (
            <tr key={ubicacion.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
              {filasGrupo > 0 && (
                <Td rowSpan={filasGrupo} className="align-top whitespace-nowrap border-r border-slate-100 bg-slate-50/60 dark:border-slate-800/60 dark:bg-slate-950/40">
                  <div className="font-semibold text-slate-700 dark:text-slate-300">{ubicacion.almacen_codigo}</div>
                  <div className="text-[10px] text-slate-400 truncate">{ubicacion.almacen}</div>
                </Td>
              )}
              <Td>
                <div className="flex items-start gap-2">
                  <span className={`mt-1 w-1.5 h-1.5 rounded-full shrink-0 ${general ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`} />
                  <div className="min-w-0">
                    {general ? (
                      <div className="font-bold text-slate-900 dark:text-white break-words" title={ubicacion.ruta_nombre || ubicacion.ruta}>
                        {ubicacion.ruta_nombre || ubicacion.ruta}
                      </div>
                    ) : (
                      <div className="space-y-0.5">
                        {(ubicacion.niveles || []).map((n) => (
                          <div key={n.campo || n.label} className="flex items-baseline gap-1 text-[10px] leading-tight">
                            <span className="w-16 shrink-0 text-right font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">{n.label}</span>
                            <span className="break-words font-semibold text-slate-700 dark:text-slate-300">{n.valor}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {general && (
                      <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Predeterminada</span>
                    )}
                  </div>
                </div>
              </Td>
              <Td className="text-slate-400 whitespace-nowrap">{ubicacion.tipo_ubicacion}</Td>
              <Td className="font-mono text-[10px] text-sky-500">{ubicacion.codigo}</Td>
              <Td align="right" className="text-slate-400">{fmtNumero(ubicacion.productos_acumulados || 0)}</Td>
              <Td><BadgeEstado activo={activa} activoLabel="Activa" inactivoLabel="Inactiva" /></Td>
              <Td align="center"><Acciones>
                  <Boton tamano="sm" variante="neutral" icono="editar" onClick={() => abrirEditar(ubicacion)} title="Editar" aria-label="Editar"></Boton>
                  <Boton
                    tamano="sm"
                    variante="info"
                    icono="mas"
                    disabled={!ubicacion.puede_crear_dentro}
                    onClick={() => abrirCrear(ubicacion)}
                    title={ubicacion.puede_crear_dentro
                      ? 'Crear una ubicación más específica partiendo de esta ruta'
                      : (general ? 'La General no tiene niveles más profundos.' : 'Ya está en el nivel más profundo.')}
                    aria-label="Crear más específica"></Boton>
                  {activa ? (
                    <Boton
                      tamano="sm"
                      variante="advertencia"
                      icono="poder"
                      disabled={!ubicacion.puede_desactivar}
                      title={!ubicacion.puede_desactivar
                        ? 'Tiene inventario o referencias vinculadas.'
                        : 'Desactivar'}
                      onClick={() => desactivar(ubicacion)}
                      aria-label="Desactivar"
                    ></Boton>
                  ) : (
                    <Boton tamano="sm" variante="exito" icono="refrescar" onClick={() => reactivar(ubicacion)} title="Reactivar" aria-label="Reactivar"></Boton>
                  )}
                  <Boton
                    tamano="sm"
                    variante="peligro"
                    icono="papelera"
                    disabled={!ubicacion.puede_eliminar}
                    title={!ubicacion.puede_eliminar
                      ? 'Tiene stock o referencias en uso.'
                      : 'Eliminar definitivamente'}
                    onClick={() => eliminar(ubicacion)}
                    aria-label="Eliminar" title="Eliminar"></Boton>
                </Acciones>
              </Td>
            </tr>
          );
        })}
      </Tabla>
      <Paginacion pagina={pagina} totalPaginas={totalPaginas} total={total} desde={desde} hasta={hasta} porPagina={porPagina} onChange={setPagina} />

      {modalAbierto && (
        <Modal
          titulo={editando ? 'Editar ubicación' : (form.nivel_final === 'general' ? 'Nueva ubicación General' : 'Nueva ubicación')}
          subtitulo={
            editando
              ? `${almacenSeleccionado?.codigo || ''} · Ruta actual: ${editando.ruta_nombre || editando.ruta}`
              : 'El asistente te pedirá los datos de cada nivel'
          }
          icono="ubicacion"
          onClose={cerrarModal}
          maxW="max-w-2xl"
          footer={
            <>
              <Boton variante="neutral" type="button" onClick={cerrarModal}>
                Cancelar
              </Boton>
              {paso > 0 && (
                <Boton variante="neutral" type="button" onClick={anterior}>
                  Anterior
                </Boton>
              )}
              {esUltimoPaso ? (
                <Boton
                  type="submit"
                  form="form-ubicacion"
                  variante="exito"
                  icono="guardar"
                  cargando={guardando}
                >
                  {editando ? 'Guardar cambios' : 'Crear ubicación'}
                </Boton>
              ) : (
                <Boton type="submit" form="form-ubicacion" variante="primario">
                  Siguiente
                </Boton>
              )}
            </>
          }
        >
          <form
            id="form-ubicacion"
            onSubmit={(e) => {
              e.preventDefault();
              if (esUltimoPaso) guardar();
              else siguiente();
            }}
            className="space-y-5"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {pasos.map((p, i) => {
                const activo = i === paso;
                const completo = i < paso && pasoValido(p);
                return (
                  <button
                    key={`${p.tipo}-${p.campo || p.titulo}-${i}`}
                    type="button"
                    onClick={() => irAPaso(i)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors ${
                      activo
                        ? 'bg-sky-600 text-white border-sky-600'
                        : completo
                          ? 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/30'
                          : 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                    }`}
                  >
                    {i + 1}. {p.titulo}
                  </button>
                );
              })}
            </div>

            <div className="h-1 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-sky-500 transition-all"
                style={{ width: `${pasos.length ? ((paso + 1) / pasos.length) * 100 : 0}%` }}
              />
            </div>

            {renderPaso()}
          </form>
        </Modal>
      )}
    </div>
  );
};

export default CrudUbicaciones;
