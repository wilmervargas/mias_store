import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useToast } from '../ui/ToastProvider';
import Boton from '../ui/Boton';
import { Campo, Input, Select, TextArea } from '../ui/Campo';
import Modal from '../ui/Modal';

const VACIO = {
  codigo: '',
  nombre: '',
  rif: '',
  telefono: '',
  email: '',
  direccion: '',
  contacto: '',
  observaciones: '',
  idestatus: 1,
};

export default function ModalProveedor({ proveedorEditar, onClose, onGuardado }) {
  const toast = useToast();
  const [form, setForm] = useState(VACIO);
  const [guardando, setGuardando] = useState(false);
  const esEdicion = Boolean(proveedorEditar?.id);

  useEffect(() => {
    if (proveedorEditar) {
      setForm({
        codigo: proveedorEditar.codigo || '',
        nombre: proveedorEditar.nombre || '',
        rif: proveedorEditar.rif || '',
        telefono: proveedorEditar.telefono || '',
        email: proveedorEditar.email || '',
        direccion: proveedorEditar.direccion || '',
        contacto: proveedorEditar.contacto || '',
        observaciones: proveedorEditar.observaciones || '',
        idestatus: Number(proveedorEditar.idestatus ?? 1),
      });
    } else {
      setForm(VACIO);
    }
  }, [proveedorEditar]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const guardar = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) return toast.error('El nombre es obligatorio');
    setGuardando(true);
    const payload = { ...form, idestatus: Number(form.idestatus) };
    const res = esEdicion
      ? await api.put('proveedores', proveedorEditar.id, payload)
      : await api.post('proveedores', payload);
    setGuardando(false);
    if (res.success) {
      toast.exito(res.datos?.mensaje || res.mensaje || (esEdicion ? 'Proveedor actualizado' : 'Proveedor creado'));
      onGuardado?.();
      onClose?.();
    } else {
      toast.error(res.error || 'No se pudo guardar');
    }
  };

  return (
    <Modal
      titulo={esEdicion ? 'Editar proveedor' : 'Nuevo proveedor'}
      subtitulo="Registra los datos del proveedor para usarlo en compras."
      icono="proveedor"
      onClose={onClose}
      maxW="max-w-2xl"
      footer={
        <>
          <Boton variante="neutral" onClick={onClose} type="button">Cancelar</Boton>
          <Boton variante="primario" type="submit" form="form-proveedor" cargando={guardando} icono="guardar">
            {esEdicion ? 'Guardar cambios' : 'Crear proveedor'}
          </Boton>
        </>
      }
    >
      <form id="form-proveedor" onSubmit={guardar} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Campo label="Código">
            <Input value={form.codigo} onChange={(e) => set('codigo', e.target.value)} placeholder="PROV-001 (automático si se deja vacío)" />
          </Campo>
          <Campo label="Nombre" required>
            <Input value={form.nombre} onChange={(e) => set('nombre', e.target.value)} required />
          </Campo>
          <Campo label="RIF / Documento">
            <Input value={form.rif} onChange={(e) => set('rif', e.target.value)} />
          </Campo>
          <Campo label="Teléfono">
            <Input value={form.telefono} onChange={(e) => set('telefono', e.target.value)} />
          </Campo>
          <Campo label="Email">
            <Input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
          </Campo>
          <Campo label="Contacto">
            <Input value={form.contacto} onChange={(e) => set('contacto', e.target.value)} />
          </Campo>
        </div>
        <Campo label="Dirección">
          <Input value={form.direccion} onChange={(e) => set('direccion', e.target.value)} />
        </Campo>
        <Campo label="Observaciones">
          <TextArea value={form.observaciones} onChange={(e) => set('observaciones', e.target.value)} rows={3} />
        </Campo>
        <Campo label="Estatus">
          <Select value={form.idestatus} onChange={(e) => set('idestatus', Number(e.target.value))}>
            <option value={1}>Activo</option>
            <option value={2}>Inactivo</option>
          </Select>
        </Campo>
      </form>
    </Modal>
  );
}
