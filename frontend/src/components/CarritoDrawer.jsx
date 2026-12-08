import React, { useEffect } from 'react';
import { useCarrito } from '../context/CarritoContext';
import { imagenProductoUrl, IMAGEN_SIN_FOTO } from '../utils/api';
import { formatearUSD } from '../utils/formato';
import TasasDelDia from './TasasDelDia';

export default function CarritoDrawer({ abierto, onCerrar, onPagar, modoVenta = false }) {
  const { carrito, actualizarCantidad, eliminarDelCarrito, vaciarCarrito, totalArticulos, totalPrecio } = useCarrito();

  useEffect(() => {
    if (!abierto) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onCerrar(); };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  const confirmarVaciar = () => {
    if (carrito.length === 0) return;
    if (window.confirm('¿Vaciar todo el carrito?')) vaciarCarrito();
  };

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Cerrar carrito"
        className="absolute inset-0 bg-plum-900/45 backdrop-blur-[2px]"
        onClick={onCerrar}
      />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-cream-200/80 bg-cream-50/95 shadow-2xl backdrop-blur-xl dark:border-plum-700/70 dark:bg-plum-900/95">
        <div className="flex items-start justify-between gap-4 border-b border-cream-200/80 px-5 py-5 dark:border-plum-700/70">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-plum-400 dark:text-cream-200/60">Tu selección</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-plum-800 dark:text-cream-50">Carrito</h2>
            <p className="mt-1 text-xs text-plum-500 dark:text-cream-200/65">
              {totalArticulos} {totalArticulos === 1 ? 'artículo' : 'artículos'}
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            className="grid h-10 w-10 place-items-center rounded-full border border-cream-200 bg-white/80 text-plum-600 transition hover:border-blush-300 hover:text-blush-600 dark:border-plum-700 dark:bg-plum-800/70 dark:text-cream-100"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div className="mb-4">
            <TasasDelDia compact />
          </div>
          {carrito.length === 0 ? (
            <div className="flex h-full min-h-56 flex-col items-center justify-center text-center">
              <div className="mb-3 grid h-14 w-14 place-items-center rounded-full bg-blush-100 text-2xl dark:bg-plum-700/60">🛒</div>
              <p className="font-display text-lg font-semibold text-plum-800 dark:text-cream-50">Tu carrito está vacío</p>
              <p className="mt-1 text-sm text-plum-500 dark:text-cream-200/65">Añade productos para verlos aquí.</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {carrito.map((item) => {
                const maxStock = Number(item.stock);
                const puedeSubir = !Number.isFinite(maxStock) || item.cantidad < maxStock;
                return (
                  <li key={item.id} className="flex gap-3 rounded-2xl border border-cream-200/80 bg-white/75 p-3 dark:border-plum-700/70 dark:bg-plum-800/50">
                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-cream-100 dark:bg-plum-900/40">
                      <img
                        src={imagenProductoUrl(item.imagen)}
                        alt={item.nombre || 'Producto'}
                        className="h-full w-full object-contain p-2"
                        onError={(e) => { e.target.onerror = null; e.target.src = IMAGEN_SIN_FOTO; }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-plum-800 dark:text-cream-50">{item.nombre}</p>
                          <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-plum-400 dark:text-cream-200/55">
                            {[item.color && item.color !== 'Sin color' ? item.color : null, item.talla && item.talla !== 'Sin talla' ? `Talla ${item.talla}` : null].filter(Boolean).join(' ? ') || 'Producto'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => eliminarDelCarrito(item.id)}
                          className="text-[11px] font-semibold text-plum-400 transition hover:text-blush-600 dark:text-cream-200/50 dark:hover:text-blush-300"
                          aria-label={`Eliminar ${item.nombre}`}
                          title="Eliminar"
                        >
                          Eliminar
                        </button>
                      </div>

                      <div className="mt-2 flex items-end justify-between gap-3">
                        <div className="inline-flex items-center rounded-full border border-cream-200 bg-cream-50/80 dark:border-plum-700 dark:bg-plum-900/40">
                          <button
                            type="button"
                            onClick={() => actualizarCantidad(item.id, item.cantidad - 1)}
                            className="px-2.5 py-1 text-sm font-bold text-plum-500 hover:text-blush-600 dark:text-cream-200/70"
                            aria-label="Disminuir cantidad"
                          >
                            −
                          </button>
                          <span className="min-w-8 px-1 text-center text-xs font-bold text-plum-800 dark:text-cream-50">{item.cantidad}</span>
                          <button
                            type="button"
                            onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}
                            disabled={!puedeSubir}
                            className="px-2.5 py-1 text-sm font-bold text-plum-500 hover:text-blush-600 disabled:opacity-40 dark:text-cream-200/70"
                            aria-label="Aumentar cantidad"
                          >
                            +
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-plum-800 dark:text-cream-50">{formatearUSD(item.precio * item.cantidad)}</p>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-cream-200/80 bg-white/60 px-5 py-5 dark:border-plum-700/70 dark:bg-plum-900/60">
          <div className="flex items-end justify-between gap-4">
            <span className="text-sm font-semibold text-plum-700 dark:text-cream-100">Total</span>
            <div className="text-right">
              <p className="font-display text-2xl font-semibold text-plum-800 dark:text-cream-50">{formatearUSD(totalPrecio)}</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={confirmarVaciar}
              disabled={carrito.length === 0}
              className="rounded-full border border-cream-200 bg-white/80 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-plum-600 transition hover:border-blush-300 hover:text-blush-600 disabled:opacity-40 dark:border-plum-700 dark:bg-plum-800/70 dark:text-cream-100"
            >
              Vaciar
            </button>
            <button
              type="button"
              onClick={onCerrar}
              className="rounded-full border border-cream-200 bg-white/80 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-plum-600 transition hover:border-blush-300 hover:text-blush-600 dark:border-plum-700 dark:bg-plum-800/70 dark:text-cream-100"
            >
              Seguir comprando
            </button>
            <button
              type="button"
              onClick={onPagar}
              disabled={carrito.length === 0}
              className="col-span-2 rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md shadow-blush-500/25 transition hover:-translate-y-0.5 disabled:opacity-40"
            >
              {modoVenta ? 'Enviar pedido' : 'Pagar'}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
