import { useCallback, useEffect, useState } from 'react';
import { api } from '../../services/api';
import Modal from '../ui/Modal';
import Boton from '../ui/Boton';
import Icono from '../ui/Icono';

const formatearFecha = (valor) => {
  if (!valor) return '';
  const texto = String(valor).trim();
  const fecha = new Date(texto.includes('T') ? texto : texto.replace(' ', 'T'));
  if (Number.isNaN(fecha.getTime())) return texto;
  return fecha.toLocaleString('es-VE', { dateStyle: 'short', timeStyle: 'short' });
};

const esWhatsApp = (n) => String(n?.data?.canal || '').toLowerCase() === 'whatsapp'
  || /whatsapp/i.test(String(n?.tipo || ''));

/**
 * Carga el mapa { pedido_id: cantidad } de notificaciones sin leer.
 * Se refresca cada 30 s y expone recargar() para refrescar al instante.
 */
export function usePendientesNotificaciones(intervaloMs = 30000) {
  const [porPedido, setPorPedido] = useState({});

  const recargar = useCallback(async () => {
    const res = await api.get('notificaciones-panel/pendientes-por-pedido');
    if (res?.success) {
      const mapa = res.datos?.por_pedido;
      setPorPedido(mapa && typeof mapa === 'object' ? mapa : {});
    }
  }, []);

  useEffect(() => {
    recargar();
    const t = window.setInterval(recargar, intervaloMs);
    return () => window.clearInterval(t);
  }, [recargar, intervaloMs]);

  return { porPedido, recargar };
}

/**
 * Burbuja con la cantidad de notificaciones pendientes de un pedido.
 * Al hacer clic abre el historial (mensajes de WhatsApp y avisos del sistema).
 */
export default function BurbujaNotificaciones({ pedidoId, numeroPedido, cantidad = 0, onLeidas }) {
  const [abierto, setAbierto] = useState(false);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [cargando, setCargando] = useState(false);

  const cargarHistorial = useCallback(async () => {
    if (!pedidoId) return;
    setCargando(true);
    const res = await api.get(`notificaciones-panel/pedido/${pedidoId}`);
    if (res?.success) {
      setItems(Array.isArray(res.datos?.items) ? res.datos.items : []);
      setTotal(Number(res.datos?.total || 0));
    } else {
      setItems([]);
      setTotal(0);
    }
    setCargando(false);

    // Al abrir el historial se consideran vistas por este usuario.
    try {
      await api.post(`notificaciones-panel/pedido/${pedidoId}/leer`, {});
      setItems((prev) => prev.map((n) => ({ ...n, leida: 1 })));
      onLeidas?.();
    } catch { /* noop */ }
  }, [pedidoId, onLeidas]);

  useEffect(() => {
    if (abierto) cargarHistorial();
  }, [abierto, cargarHistorial]);

  const n = Number(cantidad) || 0;
  const titulo = n > 0
    ? `${n} notificación${n === 1 ? '' : 'es'} pendiente${n === 1 ? '' : 's'}`
    : 'Historial de notificaciones del pedido';

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        title={titulo}
        aria-label={titulo}
        className={`relative inline-flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${n > 0
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
          : 'border-slate-200 bg-white text-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500 dark:hover:bg-slate-700'}`}
      >
        <Icono nombre="whatsapp" className="h-3.5 w-3.5" />
        {n > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold leading-4 text-center">
            {n > 9 ? '9+' : n}
          </span>
        )}
      </button>

      {abierto && (
        <Modal
          titulo={`Notificaciones - ${numeroPedido || `Pedido #${pedidoId}`}`}
          subtitulo="Historial de mensajes de WhatsApp y avisos generados para este pedido"
          icono="whatsapp"
          tono="exito"
          onClose={() => setAbierto(false)}
          maxW="max-w-2xl"
          footer={<Boton variante="neutral" onClick={() => setAbierto(false)}>Cerrar</Boton>}
        >
          {cargando ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">Cargando historial...</p>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center dark:border-slate-700">
              <Icono nombre="whatsapp" className="mx-auto h-7 w-7 text-slate-300 dark:text-slate-600" />
              <p className="mt-2 text-xs font-semibold text-slate-600 dark:text-slate-300">Sin notificaciones para este pedido.</p>
              <p className="mt-1 text-[11px] text-slate-400">Los avisos de WhatsApp aparecerán aquí cuando se envíen.</p>
            </div>
          ) : (
            <>
              <p className="mb-3 text-[11px] text-slate-500 dark:text-slate-400">
                {total} notificación{total === 1 ? '' : 'es'} en el historial.
              </p>
              <div className="space-y-2.5">
                {items.map((item) => {
                  const wa = esWhatsApp(item);
                  return (
                    <article
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-700 dark:bg-slate-800/40"
                    >
                      <header className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${wa
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'}`}>
                            <Icono nombre={wa ? 'whatsapp' : 'alerta'} className="h-3 w-3" />
                            {wa ? 'WhatsApp' : 'Sistema'}
                          </span>
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{item.titulo || 'Notificación'}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">{formatearFecha(item.created_at)}</span>
                      </header>
                      <pre className="mt-2 whitespace-pre-wrap break-words font-sans text-[11px] leading-relaxed text-slate-700 dark:text-slate-200">
                        {item.mensaje}
                      </pre>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
