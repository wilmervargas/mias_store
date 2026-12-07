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
import ModalCliente from './ModalCliente';
import { exportarExcel, exportarPDF } from '../../utils/reportes';
import { usePaginacion } from '../../hooks/usePaginacion';
import Paginacion from '../ui/Paginacion';

export default function CrudClientes() {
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
    const res = await api.get('clientes', params.toString());
    if (res.success) setItems(res.datos || []);
    else toast.error(res.error || 'No se pudieron cargar los clientes');
    setCargando(false);
  }, [qDebounced, estatus, toast]);

  useEffect(() => { cargar(); }, [cargar]);

  const abrirCrear = () => { setEditar(null); setModal(true); };
  const abrirEditar = (p) => { setEditar(p); setModal(true); };

  const eliminar = async (p) => {
    const ok = await confirmar({
      titulo: 'Eliminar cliente',
      mensaje: `Se eliminará o desactivará "${p.nombre}". Esta acción no se puede deshacer; si tiene pedidos asociados se desactivará.`,
      variante: 'peligro',
    });
    if (!ok) return;
    const res = await api.delete('clientes', p.id);
    if (res.success) { toast.exito(res.datos?.mensaje || res.mensaje || 'Cliente eliminado'); cargar(); }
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
      tipo_cliente: Number(p.credito_aprobado) === 1 ? 'Con crédito' : 'Nuevo',
      contacto: p.contacto || '',
      direccion: p.direccion || '',
      giftcard: Number(p.tiene_giftcard) === 1 ? 'Sí' : 'No',
      descuento_giftcard: Number(p.tiene_giftcard) === 1 ? `${Number(p.descuento_giftcard || 0).toFixed(2)}%` : '-',
      total_compras: Number(p.total_pedidos || p.total_compras || 0),
      estatus: Number(p.idestatus) === 1 ? 'Activo' : 'Inactivo',
    }));
    const columnas = [
      { header: 'Código', valor: (r) => r.codigo },
      { header: 'Cliente', valor: (r) => r.nombre },
      { header: 'RIF', valor: (r) => r.rif },
      { header: 'Teléfono', valor: (r) => r.telefono },
      { header: 'Correo electrónico cliente web', valor: (r) => r.email },
      { header: 'Tipo cliente', valor: (r) => r.tipo_cliente },
      { header: 'Contacto', valor: (r) => r.contacto },
      { header: 'Dirección', valor: (r) => r.direccion },
      { header: 'GiftCard', valor: (r) => r.giftcard },
      { header: 'Porcentaje', valor: (r) => r.descuento_giftcard },
      { header: 'Pedidos', valor: (r) => r.total_compras },
      { header: 'Estatus', valor: (r) => r.estatus },
    ];
    const payload = { nombre: 'reporte_clientes', titulo: 'Reporte de Clientes', filtros: filtrosReporte, columnas, filas };
    if (tipo === 'excel') exportarExcel({ ...payload, hoja: 'Clientes' });
    else exportarPDF(payload);
  };

  const hayFiltros = Boolean(q) || estatus !== '';
  const resetKeyPaginacion = JSON.stringify({ qDebounced, estatus });
  const { pagina, setPagina, totalPaginas, itemsPagina, total, desde, hasta, porPagina } = usePaginacion(items, 50, resetKeyPaginacion);

  return (
    <div className="space-y-4">
      <PageHeader
        icon="cliente"
        title="Clientes"
        description="Gestiona los clientes para registrar compras y recepciones de mercancía."
        actions={
          <>
            <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
            <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
            <Boton variante="primario" icono="mas" onClick={abrirCrear}>Nuevo cliente</Boton>
          </>
        }
      />

      <BarraFiltros total={items.length} etiqueta="clientes" onLimpiar={() => { setQ(''); setEstatus(''); }} puedeLimpiar={hayFiltros}>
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
        colSpan={9}
        textoVacio="No hay clientes"
        cabecera={<>
          <Th>Código</Th>
          <Th>Cliente</Th>
          <Th>RIF</Th>
          <Th>Teléfono</Th>
          <Th>Correo electrónico cliente web</Th>
          <Th>Tipo cliente</Th>
          <Th align="right">Pedidos</Th>
          <Th>Estatus</Th>
          <Th align="right">Acciones</Th>
        </>}
      >
        {itemsPagina.map((p) => (
          <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
            <Td><span className="font-mono text-[10px] text-sky-500">{p.codigo || '—'}</span></Td>
            <Td>
              <div className="font-semibold text-slate-900 dark:text-white">{p.nombre}</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                {p.contacto ? <span className="text-[10px] text-slate-500">{p.contacto}</span> : null}
                {String(p.origen || '').toUpperCase() === 'CLIENTEWEB' && (
                  <span className="inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">WEB</span>
                )}
              </div>
            </Td>
            <Td>{p.rif || '—'}</Td>
            <Td>{p.telefono || '—'}</Td>
            <Td><span className="text-[11px]">{p.email || '—'}</span></Td>
            <Td>
              {Number(p.credito_aprobado) === 1 ? (
                <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">Con crédito</span>
              ) : (
                <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">Nuevo</span>
              )}
            </Td>
            <Td className="text-right">{Number(p.total_pedidos || p.total_compras || 0)}</Td>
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
        <ModalCliente
          clienteEditar={editar}
          onClose={() => { setModal(false); setEditar(null); }}
          onGuardado={cargar}
        />
      )}
    </div>
  );
}
