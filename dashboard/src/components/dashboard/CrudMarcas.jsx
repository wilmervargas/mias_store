import { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from 'react';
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
import { usePaginacion } from '../../hooks/usePaginacion';
import Paginacion from '../ui/Paginacion';

const formVacio = { nombre: '' };

const CrudMarcas = forwardRef(({ embebido = false }, ref) => {
  const confirmar = useConfirm();
  const toast = useToast();

  const [marcas, setMarcas] = useState([]);
  const [modelosPorMarca, setModelosPorMarca] = useState({});
  const [cargando, setCargando] = useState(true);
  const [filtros, setFiltros] = useState({ q: '', estatus: '' });
  const [modalAbierto, setModalAbierto] = useState(false);
  const [marcaEditar, setMarcaEditar] = useState(null);
  const [form, setForm] = useState(formVacio);
  const [guardando, setGuardando] = useState(false);

  const qDebounced = useDebounce(filtros.q);

  const cargar = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams({ todos: '1' });
    if (qDebounced) params.append('q', qDebounced);
    if (filtros.estatus !== '') params.append('estatus', filtros.estatus);

    const [res, resMod] = await Promise.all([
      api.get('marcas', params.toString()),
      api.get('modelos'),
    ]);
    if (res.success) {
      setMarcas(res.datos || []);
    } else {
      toast.error(res.error || 'No se pudieron cargar las marcas');
    }
    if (resMod?.success && Array.isArray(resMod.datos)) {
      const map = resMod.datos.reduce((acc, m) => {
        const k = String(m.idmarca ?? m.marca_id ?? '');
        if (!k) return acc;
        (acc[k] ||= []).push(m.nombre || m.modelo || '');
        return acc;
      }, {});
      setModelosPorMarca(map);
    } else {
      setModelosPorMarca({});
    }
    setCargando(false);
  }, [qDebounced, filtros.estatus, toast]);

  useEffect(() => { cargar(); }, [cargar]);

  const abrirCrear = () => {
    setMarcaEditar(null);
    setForm(formVacio);
    setModalAbierto(true);
  };

  const abrirEditar = (marca) => {
    setMarcaEditar(marca);
    setForm({ nombre: marca.nombre || '' });
    setModalAbierto(true);
  };

  const guardar = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) {
      toast.error('El nombre de la marca es obligatorio');
      return;
    }

    setGuardando(true);
    const res = marcaEditar
      ? await api.put('marcas', marcaEditar.id, { nombre: form.nombre.trim() })
      : await api.post('marcas', { nombre: form.nombre.trim() });
    setGuardando(false);

    if (!res.success) {
      toast.error(res.error || 'No se pudo guardar la marca');
      return;
    }

    toast.exito(marcaEditar ? 'Marca actualizada correctamente' : 'Marca creada correctamente');
    setModalAbierto(false);
    setForm(formVacio);
    setMarcaEditar(null);
    cargar();
  };

  const desactivar = async (marca) => {
    if (!marca.puede_desactivar) {
      toast.error('No se puede desactivar: la marca tiene productos vinculados.');
      return;
    }

    const ok = await confirmar({
      titulo: 'Desactivar marca',
      mensaje: `Â¿Deseas desactivar la marca "${marca.nombre}"?`,
      variante: 'advertencia',
      textoConfirmar: 'SÃ­, desactivar',
      detalle: ['DejarÃ¡ de mostrarse en la tienda.', 'PodrÃ¡s reactivarla mÃ¡s adelante.'],
    });
    if (!ok) return;

    const res = await api.delete('marcas', marca.id);
    if (!res.success) {
      toast.error(res.error || 'No se pudo desactivar la marca');
      return;
    }
    toast.exito('Marca desactivada');
    cargar();
  };

  const reactivar = async (marca) => {
    const ok = await confirmar({
      titulo: 'Reactivar marca',
      mensaje: `Â¿Deseas reactivar la marca "${marca.nombre}"?`,
      variante: 'exito',
      textoConfirmar: 'SÃ­, reactivar',
    });
    if (!ok) return;

    const res = await api.put('marcas', marca.id, { idestatus: 1 });
    if (!res.success) {
      toast.error(res.error || 'No se pudo reactivar la marca');
      return;
    }
    toast.exito('Marca reactivada');
    cargar();
  };

  const eliminar = async (marca) => {
    if (!marca.puede_eliminar) {
      toast.error('No se puede eliminar: la marca tiene productos o modelos vinculados.');
      return;
    }

    const ok = await confirmar({
      titulo: 'Eliminar marca definitivamente',
      mensaje: `Esta acciÃ³n eliminarÃ¡ la marca "${marca.nombre}" de forma permanente.`,
      variante: 'peligro',
      textoConfirmar: 'SÃ­, eliminar',
      detalle: [
        'No se puede deshacer.',
        'Solo se permite porque no tiene productos ni modelos vinculados.',
      ],
      checkLabel: 'Entiendo que esta acciÃ³n es permanente y no se puede deshacer.',
    });
    if (!ok) return;

    const res = await api.delete('marcas', marca.id, 'fisico=1');
    if (!res.success) {
      toast.error(res.error || 'No se pudo eliminar la marca');
      return;
    }
    toast.exito('Marca eliminada definitivamente');
    cargar();
  };

  const limpiar = () => setFiltros({ q: '', estatus: '' });
  const hayFiltros = filtros.q !== '' || filtros.estatus !== '';

  const exportar = async (tipo) => {
    let modPorMarca = modelosPorMarca;
    try {
      const resMod = await api.get('modelos');
      if (resMod?.success && Array.isArray(resMod.datos)) {
        modPorMarca = resMod.datos.reduce((acc, m) => {
          const k = String(m.idmarca ?? m.marca_id ?? '');
          if (!k) return acc;
          (acc[k] ||= []).push(m.nombre || m.modelo || '');
          return acc;
        }, {});
      }
    } catch {}

    const cols = [
      { header: 'ID', valor: (r) => r.id },
      { header: 'Nombre', valor: (r) => r.nombre },
      { header: 'Modelos', valor: (r) => (modPorMarca[String(r.id)] || []).filter(Boolean).join(', ') },
      { header: 'Productos', valor: (r) => r.total_productos ?? 0 },
      { header: 'Estatus', valor: (r) => Number(r.idestatus) === 1 ? 'Activo' : 'Inactivo' },
    ];
    const filtrosRep = [];
    if (filtros.q) filtrosRep.push({ label: 'BÃºsqueda', value: filtros.q });
    if (filtros.estatus !== '') filtrosRep.push({ label: 'Estatus', value: filtros.estatus === '1' ? 'Activo' : 'Inactivo' });
    const opts = { nombre: 'reporte_marcas', titulo: 'Reporte de Marcas', filtros: filtrosRep, columnas: cols, filas: marcas };
    if (tipo === 'excel') await exportarExcel({ ...opts, hoja: 'Marcas' });
    else await exportarPDF(opts);
  };

  useImperativeHandle(ref, () => ({ exportar, abrirCrear }), [exportar, abrirCrear]);

  const resetKeyPaginacion = JSON.stringify({ qDebounced, estatus: filtros.estatus });
  const { pagina, setPagina, totalPaginas, itemsPagina, total, desde, hasta, porPagina } = usePaginacion(marcas, 50, resetKeyPaginacion);

  return (
    <div className="space-y-4">
      {!embebido ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Marcas</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Nombres de marca para organizar los productos</p>
          </div>
          <div className="flex items-center gap-2">
            <Boton variante="exito" icono="excel" onClick={() => exportar('excel')}>Excel</Boton>
            <Boton variante="peligro" icono="pdf" onClick={() => exportar('pdf')}>PDF</Boton>
            <Boton variante="primario" icono="mas" onClick={abrirCrear}>Nueva Marca</Boton>
          </div>
        </div>
      ) : null}

      <BarraFiltros
        total={marcas.length}
        etiqueta="marcas"
        onLimpiar={limpiar}
        puedeLimpiar={hayFiltros}
      >
        <Buscador
          valor={filtros.q}
          onChange={(q) => setFiltros({ ...filtros, q })}
          placeholder="Buscar marca por nombre..."
          className="col-span-2 md:w-72"
        />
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
        colSpan={6}
        cargando={cargando}
        vacio={marcas.length === 0}
        textoVacio="No hay marcas para los filtros seleccionados."
        cabecera={
          <>
            <Th>ID</Th>
            <Th>Marca</Th>
            <Th>Modelos</Th>
            <Th align="right">Productos</Th>
            <Th>Estado</Th>
            <Th align="center">Acciones</Th>
          </>
        }
      >
        {itemsPagina.map((marca) => {
          const activa = Number(marca.idestatus) === 1;
          return (
            <tr key={marca.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
              <Td className="font-mono text-slate-500">#{marca.id}</Td>
              <Td className="font-bold text-slate-900 dark:text-white text-sm">{marca.nombre}</Td>
              <Td className="text-slate-500 dark:text-slate-400 max-w-[260px] truncate" title={(modelosPorMarca[String(marca.id)] || []).join(', ')}>{(modelosPorMarca[String(marca.id)] || []).join(', ') || <span className="text-slate-400">Sin modelos</span>}</Td>
              <Td align="right" className="text-sky-400 font-bold">{marca.total_productos}</Td>
              <Td><BadgeEstado activo={activa} activoLabel="Activa" inactivoLabel="Inactiva" /></Td>
              <Td align="center"><Acciones>
                  <Boton tamano="sm" variante="neutral" icono="editar" onClick={() => abrirEditar(marca)} title="Editar" aria-label="Editar"></Boton>
                  {activa ? (
                    <Boton
                      tamano="sm"
                      variante="advertencia"
                      icono="poder"
                      disabled={!marca.puede_desactivar}
                      title={!marca.puede_desactivar ? 'Tiene productos vinculados. ReasÃ­gnalos primero.' : undefined}
                      onClick={() => desactivar(marca)}
                     aria-label="Desactivar"></Boton>
                  ) : (
                    <Boton tamano="sm" variante="exito" icono="refrescar" onClick={() => reactivar(marca)} title="Reactivar" aria-label="Reactivar"></Boton>
                  )}
                  <Boton
                    tamano="sm"
                    variante="peligro"
                    icono="papelera"
                    disabled={!marca.puede_eliminar}
                    title={!marca.puede_eliminar ? 'Solo se puede eliminar si no tiene productos ni modelos vinculados.' : 'Eliminar'}
                    onClick={() => eliminar(marca)}
                   aria-label="Eliminar"></Boton>
                </Acciones>
              </Td>
            </tr>
          );
        })}
      </Tabla>
      <Paginacion pagina={pagina} totalPaginas={totalPaginas} total={total} desde={desde} hasta={hasta} porPagina={porPagina} onChange={setPagina} />

      {modalAbierto && (
        <Modal
          titulo={marcaEditar ? 'Editar marca' : 'Nueva marca'}
          subtitulo={marcaEditar ? `ID #${marcaEditar.id}` : 'Registra una marca en el catÃ¡logo'}
          icono="marca"
          onClose={() => setModalAbierto(false)}
          footer={
            <>
              <Boton variante="neutral" onClick={() => setModalAbierto(false)}>
                Cancelar
              </Boton>
              <Boton type="submit" form="form-marca" variante="exito" icono="guardar" cargando={guardando}>
                {marcaEditar ? 'Guardar cambios' : 'Crear marca'}
              </Boton>
            </>
          }
        >
          <form id="form-marca" onSubmit={guardar} className="space-y-4">
            <Campo label="Nombre comercial" required>
              <Input
                autoFocus
                required
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                placeholder="Ej. Nike, Adidas, Zara..."
              />
            </Campo>
          </form>
        </Modal>
      )}
    </div>
  );
});

export default CrudMarcas;

