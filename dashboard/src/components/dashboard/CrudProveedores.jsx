import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useConfirm } from '../ui/ConfirmProvider';
import { useToast } from '../ui/ToastProvider';
import Boton from '../ui/Boton';
import PageHeader from '../ui/PageHeader';
import { BarraFiltros, Buscador } from '../ui/BarraFiltros';
import { Select } from '../ui/Campo';
import { Acciones, BadgeEstado, Tabla, Td, Th } from '../ui/Tabla';
import ModalProveedor from './ModalProveedor';
import { exportarExcel, exportarPDF } from '../../utils/reportes';
import { usePaginacion } from '../../hooks/usePaginacion';
import Paginacion from '../ui/Paginacion';

export default function CrudProveedores() {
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
    const res = await api.get('proveedores', params.toString());
    if (res.success) setItems(res.datos || []);
    else toast.error(res.error || 'No se pudieron cargar los proveedores');
    setCargando(false);
  }, [qDebounced, estatus, toast]);

  useEffect(() => { cargar(); }, [cargar]);

  const abrirCrear = () => { setEditar(null); setModal(true); };
  const abrirEditar = (p) => { setEditar(p); setModal(true); };

  const eliminar = async (p) => {
    const ok = await confirmar({
      titulo: 'Eliminar proveedor',
      mensaje: `Se eliminará o desactivará "${p.nombre}". Esta acción no se puede deshacer si tiene compras asociadas se desactivará.`,
      variante: 'peligro',
    });
    if (!ok) return;
    const res = await api.delete('proveedores', p.id);
    if (res.success) { toast.exito(res.datos?.mensaje || res.mensaje || 'Proveedor eliminado'); cargar(); }
    else toast.error(res.error || 'No se pudo eliminar');
  };

  const filtrosReporte = useMemo(() => {
    const f = [];
    if (qDebounced) f.push({ label: 'Búsqueda', value: qDebounced });
    if (estatus !== '') f.push({ label: 'Estatus', value: estatus === '1' ? 'Activo' : 'Inactivo' });
    return f;
  }, [qDebounced, estatus]);

  const exportar = (tipo) => {
    const filas = items.map((p) => ({
      codigo: p.codigo || '',
      nombre: p.nombre || '',
      rif: p.rif || '',
      telefono: p.telefono || '',
      email: p.email || '',
      contacto: p.contacto || '',
      direccion: p.direccion || '',
      total_compras: Number(p.total_compras || 0),
      estatus: Number(p.idestatus) === 1 ? 'Activo' : 'Inactivo',
    }));
    const columnas = [
      { header: 'Código', valor: (r) => r.codigo },
      { header: 'Proveedor', valor: (r) => r.nombre },
      { header: 'RIF', valor: (r) => r.rif },
      { header: 'Teléfono', valor: (r) => r.telefono },
      { header: 'Email', valor: (r) => r.email },
      { header: 'Contacto', valor: (r) => r.contacto },
      { header: 'Dirección', valor: (r) => r.direccion },
      { header: 'Compras', valor: (r) => r.total_compras },
      { header: 'Estatus', valor: (r) => r.estatus },
    ];
    const payload = { nombre: 'reporte_proveedores', titulo: 'Reporte de Proveedores', filtros: filtrosReporte, columnas, filas };
    if (tipo === 'excel') exportarExcel({ ...payload, hoja: 'Proveedores' });
    else exportarPDF(payload);
  };

  const hayFiltros = Boolean(q) || estatus !== '';

  const resetKeyPaginacion = JSON.stringify({ qDebounced, estatus });
  const { pagina, setPagina, totalPaginas, itemsPagina, total, desde, hasta, porPagina } = usePaginacion(items, 50, resetKeyPaginacion);

  return (
    <div className="space-y-4">
      <PageHeader
        icon="proveedor"
        title="Proveedores"
        description="Gestiona los proveedores para registrar compras y recepciones de mercancía."
        actions={
          <>
            <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
            <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
            <Boton variante="primario" icono="mas" onClick={abrirCrear}>Nuevo proveedor</Boton>
          </>
        }
      />

      <BarraFiltros total={items.length} etiqueta="proveedores" onLimpiar={() => { setQ(''); setEstatus(''); }} puedeLimpiar={hayFiltros}>
        <Buscador value={q} onChange={setQ} placeholder="Buscar por nombre, código, RIF, teléfono..." />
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
        textoVacio="No hay proveedores"
        cabecera={<>
          <Th>Código</Th>
          <Th>Proveedor</Th>
          <Th>RIF</Th>
          <Th>Teléfono</Th>
          <Th>Email</Th>
          <Th align="right">Compras</Th>
          <Th>Estatus</Th>
          <Th align="right">Acciones</Th>
        </>}
      >
        {itemsPagina.map((p) => (
          <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
            <Td><span className="font-mono text-[10px] text-sky-500">{p.codigo || '—'}</span></Td>
            <Td>
              <div className="font-semibold text-slate-900 dark:text-white">{p.nombre}</div>
              {p.contacto ? <div className="text-[10px] text-slate-500">{p.contacto}</div> : null}
            </Td>
            <Td>{p.rif || '—'}</Td>
            <Td>{p.telefono || '—'}</Td>
            <Td><span className="text-[11px]">{p.email || '—'}</span></Td>
            <Td className="text-right">{Number(p.total_compras || 0)}</Td>
            <Td><BadgeEstado activo={Number(p.idestatus) === 1} /></Td>
            <Td>
              <Acciones>
                <Boton variante="neutral" tamano="sm" icono="editar" onClick={() => abrirEditar(p)} aria-label="Editar" title="Editar" />
                <Boton variante="peligro" tamano="sm" icono="papelera" onClick={() => eliminar(p)} aria-label="Eliminar" title="Eliminar" />
              </Acciones>
            </Td>
          </tr>
        ))}
      </Tabla>
      <Paginacion pagina={pagina} totalPaginas={totalPaginas} total={total} desde={desde} hasta={hasta} porPagina={porPagina} onChange={setPagina} />

      {modal && (
        <ModalProveedor
          proveedorEditar={editar}
          onClose={() => { setModal(false); setEditar(null); }}
          onGuardado={cargar}
        />
      )}
    </div>
  );
}
