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
  limite_credito: 0,
  tiene_giftcard: 0,
  descuento_giftcard: 0,
  credito_aprobado: 0,
  max_cuotas_credito: 1,
  idestatus: 1,
};

export default function ModalCliente({ clienteEditar, onClose, onGuardado }) {
  const toast = useToast();
  const [form, setForm] = useState(VACIO);
  const [guardando, setGuardando] = useState(false);
  const esEdicion = Boolean(clienteEditar?.id);

  useEffect(() => {
    if (clienteEditar) {
      setForm({
        codigo: clienteEditar.codigo || '',
        nombre: clienteEditar.nombre || '',
        rif: clienteEditar.rif || '',
        telefono: clienteEditar.telefono || '',
        email: clienteEditar.email || '',
        direccion: clienteEditar.direccion || '',
        contacto: clienteEditar.contacto || '',
        observaciones: clienteEditar.observaciones || '',
        limite_credito: Number(clienteEditar.limite_credito ?? 0),
        tiene_giftcard: Number(clienteEditar.tiene_giftcard ?? 0) ? 1 : 0,
        descuento_giftcard: Number(clienteEditar.descuento_giftcard ?? 0),
        credito_aprobado: Number(clienteEditar.credito_aprobado ?? 0) ? 1 : 0,
        max_cuotas_credito: Math.max(1, Number(clienteEditar.max_cuotas_credito ?? 1)),
        idestatus: Number(clienteEditar.idestatus ?? 1),
      });
    } else {
      setForm(VACIO);
    }
  }, [clienteEditar]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const guardar = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) return toast.error('El nombre es obligatorio');
    setGuardando(true);
    const payload = {
      ...form,
      idestatus: Number(form.idestatus),
      tiene_giftcard: form.tiene_giftcard ? 1 : 0,
      descuento_giftcard: form.tiene_giftcard ? Math.max(0, Math.min(100, Number(form.descuento_giftcard || 0))) : 0,
      limite_credito: Math.max(0, Number(form.limite_credito || 0)),
      credito_aprobado: form.credito_aprobado ? 1 : 0,
      max_cuotas_credito: Math.max(1, Number(form.max_cuotas_credito || 1)),
    };
    const res = esEdicion
      ? await api.put('clientes', clienteEditar.id, payload)
      : await api.post('clientes', payload);
    setGuardando(false);
    if (res.success) {
      toast.exito(res.datos?.mensaje || res.mensaje || (esEdicion ? 'Cliente actualizado' : 'Cliente creado'));
      onGuardado?.();
      onClose?.();
    } else {
      toast.error(res.error || 'No se pudo guardar');
    }
  };

  return (
    <Modal
      titulo={esEdicion ? 'Editar cliente' : 'Nuevo cliente'}
      subtitulo="Registra los datos del cliente para usarlo en pedidos."
      icono="cliente"
      onClose={onClose}
      maxW="max-w-2xl"
      footer={
        <>
          <Boton variante="neutral" onClick={onClose} type="button">Cancelar</Boton>
          <Boton variante="exito" type="submit" form="form-cliente" cargando={guardando} icono="guardar">
            {esEdicion ? 'Guardar cambios' : 'Crear cliente'}
          </Boton>
        </>
      }
    >
      <form id="form-cliente" onSubmit={guardar} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Campo label="Código">
            <Input value={form.codigo} onChange={(e) => set('codigo', e.target.value)} placeholder="CLI-001 (automático si se deja vacío)" />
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
          <Campo label="Correo electrónico cliente web">
            <Input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
          </Campo>
          <Campo label="Contacto">
            <Input value={form.contacto} onChange={(e) => set('contacto', e.target.value)} />
          </Campo>
          <Campo label="Límite de crédito">
            <Input type="number" min="0" step="0.01" value={form.limite_credito} onChange={(e) => set('limite_credito', e.target.value)} />
          </Campo>
          <Campo label="¿Tiene GiftCard?">
            <Select value={form.tiene_giftcard ? 1 : 0} onChange={(e) => set('tiene_giftcard', Number(e.target.value) ? 1 : 0)}>
              <option value={0}>No</option>
              <option value={1}>Sí</option>
            </Select>
          </Campo>
          <Campo label="Descuento GiftCard (%)">
            <Input type="number" min="0" max="100" step="0.01" value={form.descuento_giftcard} onChange={(e) => set('descuento_giftcard', e.target.value)} disabled={!form.tiene_giftcard} />
          </Campo>
        </div>
        <Campo label="Dirección">
          <Input value={form.direccion} onChange={(e) => set('direccion', e.target.value)} />
        </Campo>
        <Campo label="Observaciones">
          <TextArea value={form.observaciones} onChange={(e) => set('observaciones', e.target.value)} rows={3} />
        </Campo>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Campo label="Tipo cliente">
            <Select value={form.credito_aprobado ? 1 : 0} onChange={(e) => set('credito_aprobado', Number(e.target.value) ? 1 : 0)}>
              <option value={0}>Nuevo (solo contado)</option>
              <option value={1}>Con credito</option>
            </Select>
          </Campo>
          <Campo label="Numero de cuotas (max.)">
            <Input type="number" min="1" step="1" value={form.max_cuotas_credito} onChange={(e) => set('max_cuotas_credito', e.target.value)} disabled={!form.credito_aprobado} />
          </Campo>
        </div>
        <Campo label="Estatus">
          <Select value={form.idestatus} onChange={(e) => set('idestatus', Number(e.target.value))}>
            <option value={1}>Activo</option>
            <option value={2}>Inactivo</option>
          </Select>
        </Campo>
        {Number(form.credito_aprobado) !== 1 && (
          <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            Este cliente está marcado como <strong>Nuevo</strong>: solo podrá comprar de contado hasta que un vendedor o administrador lo apruebe para crédito.
          </p>
        )}
      </form>
    </Modal>
  );
}
