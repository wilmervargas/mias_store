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
import ModalPedido from './ModalPedido';
import Modal from '../ui/Modal';
import { Campo, Input, TextArea } from '../ui/Campo';

const fmtUSD = (v) => { const n = Number(v); return Number.isFinite(n) ? `USD ${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}` : '—'; };
const fmtFecha = (v) => {
  if (!v) return '—';
  const s = String(v).slice(0, 10);
  const [y, m, d] = s.split('-');
  return y && m && d ? `${d}/${m}/${y}` : s;
};

const estadoBadge = (estado) => {
  if (estado === 'procesada') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300';
  if (estado === 'cancelada') return 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300';
  if (estado === 'anulada') return 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300';
  return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
};

const estadoLabel = (estado) => estado === 'procesada' ? 'Procesada' : estado === 'cancelada' ? 'Cancelada' : estado === 'anulada' ? 'Anulada' : 'Borrador';

export default function CrudPedidos() {
  const confirmar = useConfirm();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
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
  const [deudasDe, setDeudasDe] = useState(null);
  const [cuotas, setCuotas] = useState([]);
  const [cargandoCuotas, setCargandoCuotas] = useState(false);
  const [guardandoCuotas, setGuardandoCuotas] = useState(false);
  const [pagoDe, setPagoDe] = useState(null);
  const [pagoForm, setPagoForm] = useState({ forma_pago: 'Efectivo', referencia: '', banco: '', titular: '', fecha_pago: new Date().toISOString().slice(0,10), nota: '' });
  const [guardandoPago, setGuardandoPago] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    const params = new URLSearchParams();
    if (qDebounced) params.append('q', qDebounced);
    if (estado) params.append('estado', estado);
    const res = await api.get('pedidos', params.toString());
    if (res.success) {
      const data = res.datos || [];
      setItems(estado ? data : data.filter((x) => x.estado !== 'anulada'));
    }
    else toast.error(res.error || 'No se pudieron cargar las pedidos');
    setCargando(false);
  }, [qDebounced, estado, toast]);

  useEffect(() => { cargar(); }, [cargar]);

  const abrirCrear = () => { setEditar(null); setModoModal('crear'); setModal(true); };
  const abrirVer = async (c) => {
    const res = await api.get(`pedidos/${c.id}`);
    setEditar(res.success ? res.datos : c);
    setModoModal('ver');
    setModal(true);
  };
  const abrirEditar = async (c) => {
    const res = await api.get(`pedidos/${c.id}`);
    setEditar(res.success ? res.datos : c);
    setModoModal('editar');
    setModal(true);
  };

  const procesar = async (c) => {
    const ok = await confirmar({
      titulo: 'Procesar pedido',
      mensaje: `¿Procesar la pedido ${c.numero_pedido}? Esta acción aumentará el inventario y no se podrá editar.`,
      variante: 'exito',
      textoConfirmar: 'Sí, procesar',
      icono: 'check',
    });
    if (!ok) return;
    const res = await api.post(`pedidos/${c.id}/procesar`, {});
    if (res.success) { toast.exito(res.datos?.mensaje || res.mensaje || 'Pedido procesado'); cargar(); }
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
      toast.error('El motivo es obligatorio para revertir un pedido procesado');
      return;
    }
    if (!claveReversion.trim()) {
      toast.error('Debes ingresar la contraseña de superusuario para revertir');
      return;
    }
    setRevirtiendo(true);
    const res = await api.post(`pedidos/${revertirDe.id}/revertir`, { motivo: motivoReversion.trim(), password: claveReversion });
    setRevirtiendo(false);
    if (res.success) {
      toast.exito(res.datos?.mensaje || res.mensaje || 'Pedido revertido');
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
      titulo: 'Eliminar pedido',
      mensaje: `Se eliminará la pedido ${c.numero_pedido}. Esta acción no se puede deshacer.`,
      variante: 'peligro',
    });
    if (!ok) return;
    const res = await api.delete('pedidos', c.id);
    if (res.success) { toast.exito(res.datos?.mensaje || res.mensaje || 'Pedido eliminada'); cargar(); }
    else toast.error(res.error || 'No se pudo eliminar');
  };

  const abrirDeudas = async (c) => {
    setDeudasDe(c);
    setCargandoCuotas(true);
    const res = await api.get(`pedidos/${c.id}/cuotas`);
    setCuotas(res.success ? (res.datos || []) : []);
    setCargandoCuotas(false);
    if (!res.success) toast.error(res.error || 'No se pudieron cargar las cuotas');
  };

  const setCuota = (id, k, v) => setCuotas((prev) => prev.map((x) => x.id === id ? { ...x, [k]: v } : x));

  const guardarCuotas = async () => {
    if (!deudasDe) return;
    setGuardandoCuotas(true);
    const res = await api.post(`pedidos/${deudasDe.id}/cuotas`, { cuotas });
    setGuardandoCuotas(false);
    if (res.success) {
      toast.exito(res.datos?.mensaje || res.mensaje || 'Cuotas actualizadas');
      setDeudasDe(null);
      cargar();
    } else toast.error(res.error || 'No se pudieron guardar las cuotas');
  };

  const pagarCuota = async (cuota) => {
    if (!deudasDe) return;
    const estadoPago = cuota.estado === 'pagado' ? 'pendiente' : 'pagado';
    const payload = {
      estado: estadoPago,
      forma_pago: cuota.forma_pago || 'Efectivo',
      referencia: cuota.referencia || '',
      fecha_pago: estadoPago === 'pagado' ? (cuota.fecha_pago || new Date().toISOString().slice(0, 10)) : null,
      notas: cuota.notas || '',
    };
    const res = await api.post(`pedidos/${deudasDe.id}/cuotas/${cuota.id}/pagar`, payload);
    if (res.success) {
      setCuotas(res.datos?.cuotas || res.datos || []);
      toast.exito(res.datos?.mensaje || 'Cuota actualizada');
    } else toast.error(res.error || 'No se pudo actualizar la cuota');
  };

  const abrirPago = (c) => {
    let det = {};
    try { det = c.pago_detalle ? (typeof c.pago_detalle === 'string' ? JSON.parse(c.pago_detalle) : c.pago_detalle) : {}; } catch { det = {}; }
    setPagoDe(c);
    setPagoForm({
      forma_pago: c.forma_pago || 'Efectivo',
      referencia: det.referencia || '',
      banco: det.banco || '',
      titular: det.titular || '',
      fecha_pago: det.fecha_pago || new Date().toISOString().slice(0,10),
      nota: det.nota || '',
    });
  };

  const guardarPago = async () => {
    if (!pagoDe) return;
    setGuardandoPago(true);
    const res = await api.post(`pedidos/${pagoDe.id}/pago`, {
      forma_pago: pagoForm.forma_pago,
      pago_detalle: {
        referencia: pagoForm.referencia,
        banco: pagoForm.banco,
        titular: pagoForm.titular,
        fecha_pago: pagoForm.fecha_pago,
        nota: pagoForm.nota,
      },
    });
    setGuardandoPago(false);
    if (res.success) {
      toast.exito(res.datos?.mensaje || res.mensaje || 'Pago registrado');
      setPagoDe(null);
      cargar();
    } else toast.error(res.error || 'No se pudo registrar el pago');
  };

  const hayFiltros = Boolean(q) || estado !== '';

  return (
    <div className="space-y-4">
      <PageHeader
        icon="pedido"
        title="Pedidos"
        description="Registra pedidos en borrador, procésalas para aumentar inventario y revierte cuando sea necesario."
        actions={<Boton variante="primario" icono="mas" onClick={abrirCrear}>Nuevo pedido</Boton>}
      />

      <BarraFiltros total={items.length} etiqueta="pedidos" onLimpiar={() => { setQ(''); setEstado(''); }} puedeLimpiar={hayFiltros}>
        <Buscador value={q} onChange={setQ} placeholder="Buscar por número, factura o cliente..." className="w-full md:flex-1" />
        <Select value={estado} onChange={(e) => setEstado(e.target.value)} className="w-full sm:w-24">
          <option value="">Todos</option>
          <option value="borrador">Borrador</option>
          <option value="procesada">Procesada</option>
          <option value="cancelada">Cancelada</option>
          <option value="anulada">Anulada</option>
        </Select>
      </BarraFiltros>

      <Tabla
        cargando={cargando}
        vacio={items.length === 0}
        colSpan={9}
        textoVacio="No hay pedidos registradas"
        cabecera={<>
          <Th>Nº Orden/Pedido</Th>
          <Th>Cliente</Th>
          <Th>Factura</Th>
          <Th>Tipo pago</Th>
          <Th>Pago</Th>
          <Th align="right">Ítems</Th>
          <Th align="right">Total</Th>
          <Th>Estado</Th>
          <Th align="right">Acciones</Th>
        </>}
      >
        {items.map((c) => (
          <tr key={c.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
            <Td>
              {Number(c.cuotas_vencidas || 0) > 0 && <div className="text-[10px] font-bold text-red-600 dark:text-red-400 mb-0.5">Tiene pago vencido</div>}
              <div className="font-mono text-[10px] text-cyan-500">{c.numero_pedido}</div>
              <div className="text-[10px] text-gray-500">{fmtFecha(c.fecha_pedido)}</div>
            </Td>
            <Td><span className="font-semibold text-gray-900 dark:text-white">{c.cliente_nombre}</span></Td>
            <Td>
              <div>{c.factura_numero || '—'}</div>
              <div className="text-[10px] text-gray-500">{fmtFecha(c.fecha_factura)}</div>
            </Td>
            <Td>
              <div>
                <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${c.tipo_pago === 'credito' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' : 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'}`}>
                  {c.tipo_pago === 'credito' ? 'Crédito' : 'Contado'}
                </span>
              </div>
              <div className="text-[10px] text-gray-500 mt-0.5">{c.tipo_pago === 'credito' ? `${Number(c.cuotas_total || c.num_cuotas || 0)} cuotas` : '—'}</div>
            </Td>
            <Td>
              {(() => {
                if (c.estado === 'anulada') return <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300">Anulada</span>;
                if (c.tipo_pago !== 'credito') {
                  const pagadoContado = Boolean(c.forma_pago || c.pago_detalle);
                  return <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${pagadoContado ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'}`}>{pagadoContado ? 'Pagado' : 'Pendiente por pagar'}</span>;
                }
                const totalC = Number(c.cuotas_total || 0);
                const pagadas = Number(c.cuotas_pagadas || 0);
                const pagado = totalC > 0 && pagadas >= totalC;
                return <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${pagado ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'}`}>{pagado ? 'Cancelado' : `Pendiente (${pagadas}/${totalC})`}</span>;
              })()}
            </Td>
            <Td className="text-right">{Number(c.total_items || 0)}</Td>
            <Td className="text-right font-mono">{fmtUSD(c.total)}</Td>
            <Td>
              <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${estadoBadge(c.estado)}`}>
                {estadoLabel(c.estado)}
              </span>
            </Td>
            <Td>
              <Acciones>
                <Boton variante="neutral" tamano="sm" icono="ojo" onClick={() => abrirVer(c)} aria-label="Ver" />
                {c.estado === 'procesada' && (c.tipo_pago === 'credito' ? (
                  <>
                    <Boton variante="neutral" tamano="sm" icono="calculadora" onClick={() => abrirDeudas(c)} aria-label="Reprogramar cuotas" title="Reprogramar cuotas" />
                    <Boton variante="neutral" tamano="sm" icono="pago" onClick={() => abrirPago(c)} aria-label="Procesar pagos" title="Procesar pagos" />
                  </>
                ) : (
                  <Boton variante="neutral" tamano="sm" icono="pago" onClick={() => abrirPago(c)} aria-label="Procesar pagos" title="Procesar pagos" />
                ))}
                {c.estado === 'borrador' && (
                  <>
                    <Boton variante="neutral" tamano="sm" icono="editar" onClick={() => abrirEditar(c)} aria-label="Editar" />
                    <Boton variante="exito" tamano="sm" icono="check" onClick={() => procesar(c)} aria-label="Procesar" />
                    <Boton variante="advertencia" tamano="sm" icono="deshacer" onClick={() => pedirReversion(c)} aria-label="Revertir" />
                    <Boton variante="peligro" tamano="sm" icono="papelera" onClick={() => eliminar(c)} aria-label="Eliminar" />
                  </>
                )}
                {c.estado === 'procesada' && (
                  <Boton variante="advertencia" tamano="sm" icono="deshacer" onClick={() => pedirReversion(c)} aria-label="Revertir" />
                )}
              </Acciones>
            </Td>
          </tr>
        ))}
      </Tabla>

      {modal && (
        <ModalPedido
          pedidoEditar={editar}
          modo={modoModal}
          onClose={() => { setModal(false); setEditar(null); }}
          onGuardado={cargar}
        />
      )}

      {revertirDe && (
        <Modal
          titulo="Revertir pedido"
          subtitulo={revertirDe.estado === 'procesada'
            ? 'La pedido procesado revertirá el inventario. Esta acción no se puede deshacer.'
            : 'La pedido en borrador quedará anulada sin afectar inventario.'}
          icono="deshacer"
          tono="advertencia"
          onClose={() => { if (!revirtiendo) { setRevertirDe(null); setMotivoReversion(''); setClaveReversion(''); } }}
          maxW="max-w-lg"
          footer={
            <>
              <Boton variante="neutral" onClick={() => setRevertirDe(null)} disabled={revirtiendo}>Cancelar</Boton>
              <Boton variante="advertencia" icono="deshacer" onClick={confirmarReversion} cargando={revirtiendo}>
                Revertir pedido
              </Boton>
            </>
          }
        >
          <div className="space-y-3">
            <p className="text-xs text-gray-600 dark:text-gray-300">
              Pedido: <span className="font-semibold">{revertirDe.numero_pedido}</span> — {revertirDe.cliente_nombre}
            </p>
            <Campo label={`Motivo ${revertirDe.estado === 'procesada' ? '(obligatorio)' : '(opcional)'}`}>
              <TextArea
                value={motivoReversion}
                onChange={(e) => setMotivoReversion(e.target.value)}
                rows={3}
                placeholder="Indica el motivo de la reversión..."
              />
            </Campo>
            <Campo label="Contraseña de superusuario" required>
              <Input type="password" value={claveReversion} onChange={(e) => setClaveReversion(e.target.value)} placeholder="Ingresa tu contraseña de superusuario" autoComplete="current-password" />
            </Campo>
          </div>
        </Modal>
      )}

      {deudasDe && (
        <Modal
          titulo="Reprogramar cuotas"
          subtitulo={`Pedido ${deudasDe.numero_pedido} — ${deudasDe.cliente_nombre}`}
          icono="calculadora"
          onClose={() => { if (!guardandoCuotas) setDeudasDe(null); }}
          maxW="max-w-2xl"
          footer={
            <>
              <Boton variante="neutral" onClick={() => setDeudasDe(null)} disabled={guardandoCuotas}>Cerrar</Boton>
              <Boton variante="primario" icono="guardar" onClick={guardarCuotas} cargando={guardandoCuotas}>Guardar</Boton>
            </>
          }
        >
          {cargandoCuotas ? (
            <div className="py-8 text-center text-sm text-gray-500">Cargando cuotas...</div>
          ) : cuotas.length === 0 ? (
            <div className="py-8 text-center text-sm text-gray-500">Este pedido no tiene cuotas registradas.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="text-gray-500 bg-gray-50 dark:bg-gray-900/40">
                  <tr>
                    <th className="text-left px-2 py-2">#</th>
                    <th className="text-left px-2 py-2">Vencimiento</th>
                    <th className="text-right px-2 py-2">Monto</th>
                    <th className="text-left px-2 py-2">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {cuotas.map((c) => {
                    const pagada = c.estado === 'pagado';
                    const vencida = !pagada && String(c.fecha_vencimiento || '').slice(0, 10) < new Date().toISOString().slice(0, 10);
                    return (
                      <tr key={c.id} className="border-t border-gray-100 dark:border-gray-800">
                        <td className="px-2 py-1.5">{c.numero_cuota}</td>
                        <td className="px-2 py-1.5">
                          <input type="date" className="rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-1.5 py-1 text-xs disabled:opacity-60" value={String(c.fecha_vencimiento || '').slice(0,10)} disabled={pagada} onChange={(e) => setCuota(c.id, 'fecha_vencimiento', e.target.value)} />
                        </td>
                        <td className="px-2 py-1.5 text-right font-mono text-gray-700 dark:text-gray-200">{fmtUSD(c.monto)}</td>
                        <td className="px-2 py-1.5">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${pagada ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : vencida ? 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'}`}>
                            {pagada ? 'Pagada' : vencida ? 'Vencida' : 'Pendiente'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Modal>
      )}

      {pagoDe && (
        <Modal
          titulo="Procesar pagos"
          subtitulo={`Pedido ${pagoDe.numero_pedido} — ${pagoDe.cliente_nombre} · Total ${fmtUSD(pagoDe.total)}`}
          icono="pago"
          onClose={() => { if (!guardandoPago) setPagoDe(null); }}
          maxW="max-w-lg"
          footer={
            <>
              <Boton variante="neutral" onClick={() => setPagoDe(null)} disabled={guardandoPago}>Cancelar</Boton>
              <Boton variante="primario" icono="guardar" onClick={guardarPago} cargando={guardandoPago}>Registrar pago</Boton>
            </>
          }
        >
          <div className="space-y-3">
            <Campo label="Forma de pago">
              <Select value={pagoForm.forma_pago} onChange={(e) => setPagoForm((f) => ({ ...f, forma_pago: e.target.value }))}>
                <option>Pago Móvil</option>
                <option>Transferencia</option>
                <option>Zelle</option>
                <option>PayPal</option>
                <option>Binance</option>
                <option>Efectivo</option>
                <option>Otra forma de pago</option>
              </Select>
            </Campo>
            <Campo label="Fecha de pago">
              <Input type="date" value={pagoForm.fecha_pago} onChange={(e) => setPagoForm((f) => ({ ...f, fecha_pago: e.target.value }))} />
            </Campo>
            <Campo label="Referencia / Nº operación">
              <Input value={pagoForm.referencia} onChange={(e) => setPagoForm((f) => ({ ...f, referencia: e.target.value }))} />
            </Campo>
            <Campo label="Banco / Plataforma">
              <Input value={pagoForm.banco} onChange={(e) => setPagoForm((f) => ({ ...f, banco: e.target.value }))} />
            </Campo>
            <Campo label="Titular / Email / Tel.">
              <Input value={pagoForm.titular} onChange={(e) => setPagoForm((f) => ({ ...f, titular: e.target.value }))} />
            </Campo>
            <Campo label="Nota">
              <TextArea rows={2} value={pagoForm.nota} onChange={(e) => setPagoForm((f) => ({ ...f, nota: e.target.value }))} />
            </Campo>
          </div>
        </Modal>
      )}
    </div>
  );
}
