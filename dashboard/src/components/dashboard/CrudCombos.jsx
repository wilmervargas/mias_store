import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useConfirm } from '../ui/ConfirmProvider';
import { useToast } from '../ui/ToastProvider';
import Boton from '../ui/Boton';
import Icono from '../ui/Icono';
import PageHeader from '../ui/PageHeader';
import { BarraFiltros, Buscador } from '../ui/BarraFiltros';
import { Select } from '../ui/Campo';
import { Acciones, BadgeEstado, Tabla, Td, Th } from '../ui/Tabla';
import ModalCombo from './ModalCombo';
import { exportarExcel, exportarPDF } from '../../utils/reportes';
import { usePaginacion } from '../../hooks/usePaginacion';
import Paginacion from '../ui/Paginacion';

const fmtBs = (v) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return '—';
  return `Bs ${new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;
};

export default function CrudCombos() {
  const confirmar = useConfirm();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(false);
  const [editar, setEditar] = useState(null);
  const [q, setQ] = useState('');
  const [estatus, setEstatus] = useState('');
  const qDebounced = useDebounce(q);

  const cargar = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams();
    if (qDebounced) params.append('q', qDebounced);
    if (estatus !== '') params.append('idestatus', estatus);
    const res = await api.get('combos', params.toString());
    if (res.success) setItems(res.datos || []);
    else toast.error(res.error || 'No se pudieron cargar los combos');
    setCargando(false);
  }, [qDebounced, estatus, toast]);

  useEffect(() => { cargar(); }, [cargar]);

  const abrirCrear = () => { setEditar(null); setModal(true); };
  const abrirEditar = async (c) => {
    const res = await api.get(`combos/${c.id}`);
    setEditar(res.success ? res.datos : c);
    setModal(true);
  };

  const eliminar = async (c) => {
    const ok = await confirmar({
      titulo: 'Eliminar combo',
      mensaje: `Se eliminará "${c.nombre}" (${c.sku}). Esta acción no se puede deshacer.`,
      variante: 'peligro',
    });
    if (!ok) return;
    const res = await api.delete('combos', c.id);
    if (res.success) { toast.exito('Combo eliminado'); cargar(); }
    else toast.error(res.error || 'No se pudo eliminar');
  };

  const filtrosReporte = useMemo(() => {
    const f = [];
    if (qDebounced) f.push({ label: 'Búsqueda', value: qDebounced });
    if (estatus !== '') f.push({ label: 'Estatus', value: estatus === '1' ? 'Activo' : 'Inactivo' });
    return f;
  }, [qDebounced, estatus]);

  const exportar = (tipo) => {
    // Una fila por componente; los datos del combo se muestran una sola vez.
    const filas = [];
    items.forEach((c) => {
      const detalle = Array.isArray(c.detalle) ? c.detalle : [];
      const base = {
        sku: c.sku || '',
        nombre: c.nombre || '',
        precio: Number(c.precio || 0),
        disponibilidad: Number(c.disponibilidad || 0),
        estatus: Number(c.idestatus) === 1 ? 'Activo' : 'Inactivo',
      };

      if (detalle.length === 0) {
        filas.push({ ...base, cantidad: '', componente: 'Sin componentes', stock_comp: '' });
        return;
      }

      detalle.forEach((d, idx) => {
        const encabezado = idx === 0;
        const skuComp = d.codigo_producto || d.sku_base || '';
        const desc = d.producto_nombre || 'Producto';
        filas.push({
          sku: encabezado ? base.sku : '',
          nombre: encabezado ? base.nombre : '',
          precio: encabezado ? base.precio : '',
          disponibilidad: encabezado ? base.disponibilidad : '',
          estatus: encabezado ? base.estatus : '',
          cantidad: Number(d.cantidad || 0),
          componente: skuComp ? `${skuComp} - ${desc}` : desc,
          stock_comp: d.stock ?? '',
        });
      });
    });

    const columnas = [
      { header: 'SKU', valor: (r) => r.sku },
      { header: 'Combo', valor: (r) => r.nombre },
      { header: 'Precio', valor: (r) => r.precio },
      { header: 'Disponibilidad', valor: (r) => r.disponibilidad },
      { header: 'Estatus', valor: (r) => r.estatus },
      { header: 'Cant.', valor: (r) => r.cantidad },
      { header: 'Componente', valor: (r) => r.componente },
      { header: 'Stock comp.', valor: (r) => r.stock_comp },
    ];

    const payload = { nombre: 'reporte_combos', titulo: 'Reporte de Combos', filtros: filtrosReporte, columnas, filas, orientacion: 'landscape' };
    if (tipo === 'excel') exportarExcel({ ...payload, hoja: 'Combos' });
    else exportarPDF(payload);
  };

  const hayFiltros = Boolean(q) || estatus !== '';

  const resetKeyPaginacion = JSON.stringify({ qDebounced, estatus });
  const { pagina, setPagina, totalPaginas, itemsPagina, total, desde, hasta, porPagina } = usePaginacion(items, 50, resetKeyPaginacion);

  return (
    <div className="space-y-4">
      <PageHeader
        icon="capas"
        title="Combos"
        description="Combos con precio propio; la disponibilidad depende del stock de sus componentes."
        actions={
          <>
            <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
            <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
            <Boton variante="primario" icono="mas" onClick={abrirCrear}>Nuevo combo</Boton>
          </>
        }
      />

      <BarraFiltros total={items.length} etiqueta="combos" onLimpiar={() => { setQ(''); setEstatus(''); }} puedeLimpiar={hayFiltros}>
        <Buscador value={q} onChange={setQ} placeholder="Buscar por SKU o nombre..." />
        <Select value={estatus} onChange={(e) => setEstatus(e.target.value)} className="w-full sm:w-40">
          <option value="">Todos</option>
          <option value="1">Activos</option>
          <option value="2">Inactivos</option>
        </Select>
      </BarraFiltros>

      <Tabla
        cargando={cargando}
        vacio={items.length === 0}
        colSpan={8}
        textoVacio="No hay combos"
        cabecera={<>
          <Th>Img</Th>
          <Th>SKU</Th>
          <Th>Combo</Th>
          <Th>Componentes</Th>
          <Th align="right">Precio</Th>
          <Th align="right">Disp.</Th>
          <Th>Estatus</Th>
          <Th align="right">Acciones</Th>
        </>}
      >
        {itemsPagina.map((c) => (
          <tr key={c.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
            <Td>
              {c.imagen_url ? (
                <img src={c.imagen_url} alt="" className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700" />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center"><Icono nombre="capas" className="w-4 h-4 text-slate-400" /></div>
              )}
            </Td>
            <Td><span className="font-mono text-[10px] text-sky-500">{c.sku}</span></Td>
            <Td><span className="font-semibold text-slate-900 dark:text-white">{c.nombre}</span></Td>
            <Td>
              <div className="space-y-0.5 text-[10px] text-slate-500 dark:text-slate-400 max-w-[320px]">
                {(c.detalle || []).slice(0, 4).map((d) => {
                  const sku = d.codigo_producto || d.sku_base || '';
                  return (
                    <div key={d.id || d.producto_id} className="truncate">
                      {Number(d.cantidad)} x {sku ? `${sku} - ` : ''}{d.producto_nombre || 'Producto'}
                    </div>
                  );
                })}
                {(c.detalle || []).length > 4 ? <div>+{(c.detalle || []).length - 4} más</div> : null}
              </div>
            </Td>
            <Td className="text-right font-mono">{fmtBs(c.precio)}</Td>
            <Td className="text-right"><span className={`font-bold ${Number(c.disponibilidad) > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>{c.disponibilidad ?? 0}</span></Td>
            <Td><BadgeEstado activo={Number(c.idestatus) === 1} /></Td>
            <Td>
              <Acciones>
                <Boton variante="neutral" tamano="sm" icono="editar" onClick={() => abrirEditar(c)} aria-label="Editar" title="Editar" />
                <Boton variante="peligro" tamano="sm" icono="papelera" onClick={() => eliminar(c)} aria-label="Eliminar" title="Eliminar" />
              </Acciones>
            </Td>
          </tr>
        ))}
      </Tabla>
      <Paginacion pagina={pagina} totalPaginas={totalPaginas} total={total} desde={desde} hasta={hasta} porPagina={porPagina} onChange={setPagina} />

      {modal && (
        <ModalCombo
          comboEditar={editar}
          onClose={() => { setModal(false); setEditar(null); }}
          onGuardado={cargar}
        />
      )}
    </div>
  );
}
