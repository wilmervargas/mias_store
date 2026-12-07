import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useConfirm } from '../ui/ConfirmProvider';
import { useToast } from '../ui/ToastProvider';
import Boton from '../ui/Boton';
import PageHeader from '../ui/PageHeader';
import { BarraFiltros, Buscador } from '../ui/BarraFiltros';
import { Select } from '../ui/Campo';
import { Acciones, Tabla, Td, Th } from '../ui/Tabla';
import ModalCompra from './ModalCompra';
import Modal from '../ui/Modal';
import { Campo, Input, TextArea } from '../ui/Campo';
import { exportarExcel, exportarPDF } from '../../utils/reportes';
import { usePaginacion } from '../../hooks/usePaginacion';
import Paginacion from '../ui/Paginacion';

const fmtUSD = (v) => { const n = Number(v); return Number.isFinite(n) ? `USD ${new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}` : '—'; };
const fmtBs = (v) => { const n = Number(v); return Number.isFinite(n) ? `Bs ${new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}` : '-'; };

const estadoBadge = (estado) => {
  if (estado === 'procesada') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300';
  if (estado === 'anulada') return 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300';
  return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
};

const estadoLabel = (estado) => estado === 'procesada' ? 'Procesada' : estado === 'anulada' ? 'Anulada' : 'Borrador';

export default function CrudCompras() {
  const confirmar = useConfirm();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [tasasDia, setTasasDia] = useState({ USD: null, EUR: null, USDT: null });
  const [modal, setModal] = useState(false);
  const [editar, setEditar] = useState(null);
  const [modoModal, setModoModal] = useState('crear'); // crear|editar|ver
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState('');
  const qDebounced = useDebounce(q);
  const [revertirDe, setRevertirDe] = useState(null);
  const [motivoReversion, setMotivoReversion] = useState('');
  const [claveReversion, setClaveReversion] = useState('');
  const [revirtiendo, setRevirtiendo] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams();
    if (qDebounced) params.append('q', qDebounced);
    if (estado) params.append('estado', estado);
    const res = await api.get('compras', params.toString());
    if (res.success) {
      const data = res.datos || [];
      setItems(estado ? data : data.filter((x) => x.estado !== 'anulada'));
    }
    else toast.error(res.error || 'No se pudieron cargar las compras');
    setCargando(false);
  }, [qDebounced, estado, toast]);

  useEffect(() => { cargar(); }, [cargar]);

  useEffect(() => {
    (async () => {
      const res = await api.get('tasas-cambio/resumen');
      if (res.success) {
        const list = res.datos?.monedas || res.datos?.resumen?.monedas || res.datos || [];
        const map = { USD: null, EUR: null, USDT: null };
        (Array.isArray(list) ? list : []).forEach((r) => {
          if (r && map[r.moneda] !== undefined && r.tasa != null && r.tasa !== '') map[r.moneda] = Number(r.tasa);
        });
        setTasasDia(map);
      }
    })();
  }, []);

  const abrirCrear = () => { setEditar(null); setModoModal('crear'); setModal(true); };
  const abrirVer = async (c) => {
    const res = await api.get(`compras/${c.id}`);
    setEditar(res.success ? res.datos : c);
    setModoModal('ver');
    setModal(true);
  };
  const abrirEditar = async (c) => {
    const res = await api.get(`compras/${c.id}`);
    setEditar(res.success ? res.datos : c);
    setModoModal('editar');
    setModal(true);
  };

  const procesar = async (c) => {
    const ok = await confirmar({
      titulo: 'Procesar compra',
      mensaje: `¿Procesar la compra ${c.numero_compra}? Esta acción aumentará el inventario y no se podrá editar.`,
      variante: 'exito',
      textoConfirmar: 'Sí, procesar',
      icono: 'check',
    });
    if (!ok) return;
    const res = await api.post(`compras/${c.id}/procesar`, {});
    if (res.success) { toast.exito(res.datos?.mensaje || res.mensaje || 'Compra procesada'); cargar(); }
    else toast.error(res.error || 'No se pudo procesar');
  };

  const pedirReversion = (c) => {
    setRevertirDe(c);
    setMotivoReversion('');
    setClaveReversion('');
  };

  const confirmarReversion = async () => {
    if (!revertirDe) return;
    if (revertirDe.estado === 'procesada' && !motivoReversion.trim()) {
      toast.error('El motivo es obligatorio para revertir una compra procesada');
      return;
    }
    if (!claveReversion.trim()) {
      toast.error('Debes ingresar la contraseña de superusuario para revertir');
      return;
    }
    setRevirtiendo(true);
    const res = await api.post(`compras/${revertirDe.id}/revertir`, { motivo: motivoReversion.trim(), password: claveReversion });
    setRevirtiendo(false);
    if (res.success) {
      toast.exito(res.datos?.mensaje || res.mensaje || 'Compra revertida');
      setRevertirDe(null);
      setMotivoReversion('');
      setClaveReversion('');
      cargar();
    } else {
      toast.error(res.error || 'No se pudo revertir');
    }
  };

  const eliminar = async (c) => {
    const ok = await confirmar({
      titulo: 'Eliminar compra',
      mensaje: `Se eliminará la compra ${c.numero_compra}. Esta acción no se puede deshacer.`,
      variante: 'peligro',
    });
    if (!ok) return;
    const res = await api.delete('compras', c.id);
    if (res.success) { toast.exito(res.datos?.mensaje || res.mensaje || 'Compra eliminada'); cargar(); }
    else toast.error(res.error || 'No se pudo eliminar');
  };

  const hayFiltros = Boolean(q) || estado !== '';

  const kpis = useMemo(() => {
    const totalMonto = items.reduce((s, x) => s + (Number(x.total) || 0), 0);
    const borradores = items.filter((x) => x.estado === 'borrador');
    const procesadas = items.filter((x) => x.estado === 'procesada');
    const anuladas = items.filter((x) => x.estado === 'anulada');
    return {
      total: items.length,
      totalMonto,
      borradores: borradores.length,
      procesadas: procesadas.length,
      montoProcesado: procesadas.reduce((s, x) => s + (Number(x.total) || 0), 0),
      anuladas: anuladas.length,
    };
  }, [items]);

  const cards = [
    { label: 'Compras', value: kpis.total, cls: 'text-slate-900 dark:text-white', sub: fmtUSD(kpis.totalMonto), subInline: true, usd: kpis.totalMonto },
    { label: 'Borradores', value: kpis.borradores, cls: 'text-amber-600 dark:text-amber-400', sub: 'Por procesar' },
    { label: 'Procesadas', value: kpis.procesadas, cls: 'text-emerald-600 dark:text-emerald-400', sub: 'Inventario ingresado' },
    { label: 'Monto procesado', value: fmtUSD(kpis.montoProcesado), usd: kpis.montoProcesado, cls: 'text-sky-600 dark:text-sky-400' },
    { label: 'Anuladas', value: kpis.anuladas, cls: 'text-rose-600 dark:text-rose-400', sub: 'En el listado actual' },
  ];

  const filtrosReporte = useMemo(() => {
    const f = [];
    if (qDebounced) f.push({ label: 'Búsqueda', value: qDebounced });
    if (estado) f.push({ label: 'Estado', value: estadoLabel(estado) });
    return f;
  }, [qDebounced, estado]);

  const exportar = async (tipo) => {
    if (!items.length) { toast.error('No hay compras para exportar'); return; }

    // Una sola peticion con los detalles incluidos (sin N+1 por compra).
    const params = new URLSearchParams({ con_detalle: '1' });
    if (qDebounced) params.append('q', qDebounced);
    if (estado) params.append('estado', estado);
    const res = await api.get('compras', params.toString());
    const detalles = (res.success ? (res.datos || []) : [])
      .filter((c) => estado || c.estado !== 'anulada');
    if (!detalles.length) { toast.error('No hay compras para exportar'); return; }

    const fmtFecha = (v) => {
      if (!v) return '-';
      const s = String(v).slice(0, 10);
      const [y, m, d] = s.split('-');
      return (y && m && d) ? `${d}/${m}/${y}` : s;
    };

    const filas = [];
    detalles.forEach((c) => {
      const det = Array.isArray(c.detalle) ? c.detalle : [];
      const base = {
        numero: c.numero_compra || '',
        fecha: c.fecha_compra || '',
        proveedor: c.proveedor_nombre || '',
        factura: c.factura_numero || '',
        almacen: c.almacen_nombre || '',
        estado: estadoLabel(c.estado),
        total_compra: Number(c.total || 0),
      };

      if (det.length === 0) {
        filas.push({ ...base, codigo: '', producto: 'Sin Ítems', cantidad: '', costo: '', subtotal: '' });
        return;
      }

      det.forEach((d, idx) => {
        const encabezado = idx === 0;
        const codigo = d.codigo_producto || d.sku_base || d.codigo_detalle || '';
        const nombre = d.producto_nombre || 'Producto';
        const color = d.color || '';
        const talla = d.talla || '';
        const variante = [color, talla].filter(Boolean).join(' / ');
        const cantidad = Number(d.cantidad || 0);
        const costo = Number(d.costo_unitario ?? d.costo ?? 0);
        const subtotal = cantidad * costo;
        filas.push({
          numero: encabezado ? base.numero : '',
          fecha: encabezado ? base.fecha : '',
          proveedor: encabezado ? base.proveedor : '',
          factura: encabezado ? base.factura : '',
          almacen: encabezado ? base.almacen : '',
          estado: encabezado ? base.estado : '',
          total_compra: encabezado ? base.total_compra : '',
          codigo,
          producto: variante ? `${nombre} (${variante})` : nombre,
          cantidad,
          costo,
          subtotal,
        });
      });
    });

    const columnas = [
      { header: 'Nro. Compra', valor: (r) => r.numero, alinear: 'center' },
      { header: 'Fecha', valor: (r) => r.fecha, formato: 'fecha', alinear: 'center' },
      { header: 'Proveedor', valor: (r) => r.proveedor },
      { header: 'Factura', valor: (r) => r.factura, alinear: 'center' },
      { header: 'Almacén', valor: (r) => r.almacen, alinear: 'center' },
      { header: 'Estado', valor: (r) => r.estado, alinear: 'center' },
      { header: 'Total compra', valor: (r) => r.total_compra, formato: 'moneda' },
      { header: 'Código', valor: (r) => r.codigo, alinear: 'center' },
      { header: 'Producto', valor: (r) => r.producto },
      { header: 'Cantidad', valor: (r) => r.cantidad, alinear: 'center' },
      { header: 'Costo USD', valor: (r) => r.costo, formato: 'moneda' },
      { header: 'Subtotal USD', valor: (r) => r.subtotal, formato: 'moneda' },
    ];

    const payload = { nombre: 'reporte_compras', titulo: 'Reporte de Compras', filtros: filtrosReporte, columnas, filas, orientacion: 'landscape' };
    if (tipo === 'excel') exportarExcel({ ...payload, hoja: 'Compras' });
    else exportarPDF(payload);
  };

  const resetKeyPaginacion = JSON.stringify({ qDebounced, estado });
  const { pagina, setPagina, totalPaginas, itemsPagina, total, desde, hasta, porPagina } = usePaginacion(items, 50, resetKeyPaginacion);

  return (
    <div className="space-y-4">
      <PageHeader
        icon="compra"
        title="Compras"
        description="Registra compras en borrador, procésalas para aumentar inventario y revierte cuando sea necesario."
        actions={
          <>
            <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
            <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
            <Boton variante="primario" icono="mas" onClick={abrirCrear}>Nueva compra</Boton>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        {cards.map((c) => {
          const usd = Number(c.usd);
          const lineasBs = c.usd !== undefined
            ? [
                { label: 'Dólar BCV', tasa: tasasDia.USD },
                { label: 'Euro BCV', tasa: tasasDia.EUR },
                { label: 'USDT', tasa: tasasDia.USDT },
              ].filter((x) => Number(x.tasa) > 0)
            : [];
          const destacado = c.usd !== undefined;
          return (
          <div key={c.label} className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 ${destacado ? 'p-3' : 'px-3 py-2'}`}>
            <div className="text-[10px] uppercase tracking-wide text-slate-500">{c.label}</div>
            <div className={`${destacado ? 'text-xl mt-1' : 'text-lg mt-0.5 leading-tight'} font-black ${c.cls}`}>
              {c.value}
              {c.subInline && c.sub ? <span> / {c.sub}</span> : null}
            </div>
            {c.sub && !c.subInline ? <div className={`text-[10px] text-slate-500 truncate ${destacado ? 'mt-1' : 'mt-0.5 leading-tight'}`} title={String(c.sub)}>{c.sub}</div> : null}
            {lineasBs.length > 0 && (
              <div className="mt-1.5 space-y-0.5 border-t border-slate-100 dark:border-slate-800 pt-1.5">
                {lineasBs.map((x) => (
                  <div key={x.label} className="flex items-baseline justify-between gap-2 text-[10px] leading-tight">
                    <span className="text-slate-400 dark:text-slate-500 truncate">{x.label}</span>
                    <span className="font-medium text-slate-600 dark:text-slate-300 tabular-nums">{fmtBs(usd * Number(x.tasa))}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          );
        })}
      </div>

      <BarraFiltros total={items.length} etiqueta="compras" onLimpiar={() => { setQ(''); setEstado(''); }} puedeLimpiar={hayFiltros}>
        <Buscador value={q} onChange={setQ} placeholder="Buscar por número, factura o proveedor..." className="w-full md:flex-1" />
        <Select value={estado} onChange={(e) => setEstado(e.target.value)} className="w-full sm:w-24">
          <option value="">Todos</option>
          <option value="borrador">Borrador</option>
          <option value="procesada">Procesada</option>
          <option value="anulada">Anulada</option>
        </Select>
      </BarraFiltros>

      <Tabla
        cargando={cargando}
        vacio={items.length === 0}
        colSpan={9}
        textoVacio="No hay compras registradas"
        cabecera={<>
          <Th>Nº Compra</Th>
          <Th>Fecha</Th>
          <Th>Proveedor</Th>
          <Th>Factura</Th>
          <Th align="right">Items</Th>
          <Th align="right">Total</Th>
          <Th>Estado</Th>
          <Th>Observaciones</Th>
          <Th align="right">Acciones</Th>
        </>}
      >
        {itemsPagina.map((c) => (
          <tr key={c.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
            <Td><span className="font-mono text-[10px] text-sky-500">{c.numero_compra}</span></Td>
            <Td>{c.fecha_compra || '—'}</Td>
            <Td><span className="font-semibold text-slate-900 dark:text-white">{c.proveedor_nombre}</span></Td>
            <Td>{c.factura_numero || '—'}</Td>
            <Td className="text-right">{Number(c.total_items || 0)}</Td>
            <Td className="text-right font-mono">{fmtUSD(c.total)}</Td>
            <Td>
              <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${estadoBadge(c.estado)}`}>
                {estadoLabel(c.estado)}
              </span>
            </Td>
            <Td>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 max-w-[260px]">
                <span className="line-clamp-2">{c.observaciones || '—'}</span>
                {c.estado === 'anulada' && c.motivo_anulacion ? (
                  <div className="mt-0.5 text-rose-600 dark:text-rose-400"><span className="font-semibold">Motivo:</span> {c.motivo_anulacion}</div>
                ) : null}
              </div>
            </Td>
            <Td>
              <Acciones>
                <Boton variante="neutral" tamano="sm" icono="ojo" onClick={() => abrirVer(c)} aria-label="Ver" title="Ver" />
                {c.estado === 'borrador' && (
                  <>
                    <Boton variante="neutral" tamano="sm" icono="editar" onClick={() => abrirEditar(c)} aria-label="Editar" title="Editar" />
                    <Boton variante="exito" tamano="sm" icono="check" onClick={() => procesar(c)} aria-label="Procesar" title="Procesar" />
                    <Boton variante="advertencia" tamano="sm" icono="deshacer" onClick={() => pedirReversion(c)} aria-label="Revertir" title="Revertir" />
                    <Boton variante="peligro" tamano="sm" icono="papelera" onClick={() => eliminar(c)} aria-label="Eliminar" title="Eliminar" />
                  </>
                )}
                {c.estado === 'procesada' && (
                  <Boton variante="advertencia" tamano="sm" icono="deshacer" onClick={() => pedirReversion(c)} aria-label="Revertir" title="Revertir" />
                )}
              </Acciones>
            </Td>
          </tr>
        ))}
      </Tabla>
      <Paginacion pagina={pagina} totalPaginas={totalPaginas} total={total} desde={desde} hasta={hasta} porPagina={porPagina} onChange={setPagina} />

      {modal && (
        <ModalCompra
          compraEditar={editar}
          modo={modoModal}
          onClose={() => { setModal(false); setEditar(null); }}
          onGuardado={cargar}
        />
      )}

      {revertirDe && (
        <Modal
          titulo="Revertir compra"
          subtitulo={revertirDe.estado === 'procesada'
            ? 'La compra procesada revertirá el inventario. Esta acción no se puede deshacer.'
            : 'La compra en borrador quedará anulada sin afectar inventario.'}
          icono="deshacer"
          tono="advertencia"
          onClose={() => { if (!revirtiendo) { setRevertirDe(null); setMotivoReversion(''); setClaveReversion(''); } }}
          maxW="max-w-lg"
          footer={
            <>
              <Boton variante="neutral" onClick={() => setRevertirDe(null)} disabled={revirtiendo}>Cancelar</Boton>
              <Boton variante="advertencia" icono="deshacer" onClick={confirmarReversion} cargando={revirtiendo}>
                Revertir compra
              </Boton>
            </>
          }
        >
          <div className="space-y-3">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Compra: <span className="font-semibold">{revertirDe.numero_compra}</span> — {revertirDe.proveedor_nombre}
            </p>
            <Campo label={`Motivo ${revertirDe.estado === 'procesada' ? '(obligatorio)' : '(opcional)'}`}>
              <TextArea
                value={motivoReversion}
                onChange={(e) => setMotivoReversion(e.target.value)}
                rows={3}
                placeholder="Indica el motivo de la reversión..."
              />
            </Campo>
          </div>
        </Modal>
      )}
    </div>
  );
}
