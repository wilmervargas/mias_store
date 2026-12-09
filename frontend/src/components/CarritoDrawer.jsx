import React, { useEffect, useState } from 'react';
import { useCarrito } from '../context/CarritoContext';
import { imagenProductoUrl, IMAGEN_SIN_FOTO } from '../utils/api';
import { formatearUSD } from '../utils/formato';
import TasasDelDia from './TasasDelDia';

export default function CarritoDrawer({ abierto, onCerrar, onPagar, modoVenta = false }) {
  const { carrito, actualizarCantidad, eliminarDelCarrito, vaciarCarrito, totalArticulos, totalPrecio } = useCarrito();
  const [confirmVaciar, setConfirmVaciar] = useState(false);
  const [itemAEliminar, setItemAEliminar] = useState(null);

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
    setConfirmVaciar(true);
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
            className="grid h-10 w-10 place-items-center rounded-full border border-cream-200 bg-white/80 text-plum-600 transition hover:border-orange-300 hover:text-orange-600 dark:border-plum-700 dark:bg-plum-800/70 dark:text-cream-100"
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
              <div className="mb-3 grid h-14 w-14 place-items-center rounded-full bg-orange-100 text-2xl dark:bg-plum-700/60">🛒</div>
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
                          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-plum-400 dark:text-cream-200/55">
                            {item.color && item.color !== 'Sin color' && (
                              <span
                                className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-plum-300/40 dark:ring-cream-200/30"
                                style={{ background: item.color_hex || '#cbb4bd' }}
                                title={item.color}
                                aria-label={`Color ${item.color}`}
                              />
                            )}
                            {item.talla && item.talla !== 'Sin talla' ? <span>Talla {item.talla}</span> : (!item.color || item.color === 'Sin color' ? <span>Producto</span> : null)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setItemAEliminar(item)}
                          className="text-[11px] font-semibold text-plum-400 transition hover:text-orange-600 dark:text-cream-200/50 dark:hover:text-orange-300"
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
                            className="px-2.5 py-1 text-sm font-bold text-plum-500 hover:text-orange-600 dark:text-cream-200/70"
                            aria-label="Disminuir cantidad"
                          >
                            −
                          </button>
                          <span className="min-w-8 px-1 text-center text-xs font-bold text-plum-800 dark:text-cream-50">{item.cantidad}</span>
                          <button
                            type="button"
                            onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}
                            disabled={!puedeSubir}
                            className="px-2.5 py-1 text-sm font-bold text-plum-500 hover:text-orange-600 disabled:opacity-40 dark:text-cream-200/70"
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
              className="rounded-full border border-cream-200 bg-white/80 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-plum-600 transition hover:border-orange-300 hover:text-orange-600 disabled:opacity-40 dark:border-plum-700 dark:bg-plum-800/70 dark:text-cream-100"
            >
              Vaciar
            </button>
            <button
              type="button"
              onClick={onCerrar}
              className="rounded-full border border-cream-200 bg-white/80 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-plum-600 transition hover:border-orange-300 hover:text-orange-600 dark:border-plum-700 dark:bg-plum-800/70 dark:text-cream-100"
            >
              Seguir comprando
            </button>
            <button
              type="button"
              onClick={onPagar}
              disabled={carrito.length === 0}
              className="col-span-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md shadow-orange-500/25 transition hover:-translate-y-0.5 disabled:opacity-40"
            >
              {modoVenta ? 'Enviar pedido' : 'Pagar'}
            </button>
          </div>
        </div>
      </aside>

      {confirmVaciar && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center p-4">
          <button type="button" aria-label="Cerrar confirmación" className="absolute inset-0 bg-plum-900/35" onClick={() => setConfirmVaciar(false)} />
          <div className="relative w-full max-w-sm rounded-[1.75rem] border border-cream-200/80 bg-cream-50/95 p-6 shadow-2xl backdrop-blur-xl dark:border-plum-700/70 dark:bg-plum-800/95">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </div>
            <h3 className="text-center font-display text-xl font-semibold text-plum-800 dark:text-cream-50">Vaciar carrito</h3>
            <p className="mt-2 text-center text-sm text-plum-500 dark:text-cream-200/70">¿Quieres eliminar todos los productos del carrito? Esta acción no se puede deshacer.</p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setConfirmVaciar(false)} className="rounded-full border border-cream-200 bg-white/80 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-plum-600 transition hover:border-orange-300 hover:text-orange-600 dark:border-plum-700 dark:bg-plum-900/40 dark:text-cream-100">Cancelar</button>
              <button type="button" onClick={() => { vaciarCarrito(); setConfirmVaciar(false); }} className="rounded-full bg-gradient-to-r from-orange-500 to-amber-400 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white shadow-md shadow-orange-500/25 transition hover:-translate-y-0.5">Sí, vaciar</button>
            </div>
          </div>
        </div>
      )}

      {itemAEliminar && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center p-4">
          <button type="button" aria-label="Cerrar confirmación" className="absolute inset-0 bg-plum-900/35" onClick={() => setItemAEliminar(null)} />
          <div className="relative w-full max-w-sm rounded-[1.75rem] border border-cream-200/80 bg-cream-50/95 p-6 shadow-2xl backdrop-blur-xl dark:border-plum-700/70 dark:bg-plum-800/95">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </div>
            <h3 className="text-center font-display text-xl font-semibold text-plum-800 dark:text-cream-50">Eliminar producto</h3>
            <p className="mt-2 text-center text-sm text-plum-500 dark:text-cream-200/70">
              ¿Seguro que deseas eliminar <span className="font-semibold text-plum-700 dark:text-cream-100">{itemAEliminar.nombre || 'este producto'}</span> del carrito?
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setItemAEliminar(null)} className="rounded-full border border-cream-200 bg-white/80 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-plum-600 transition hover:border-orange-300 hover:text-orange-600 dark:border-plum-700 dark:bg-plum-900/40 dark:text-cream-100">Cancelar</button>
              <button type="button" onClick={() => { eliminarDelCarrito(itemAEliminar.id); setItemAEliminar(null); }} className="rounded-full bg-gradient-to-r from-orange-500 to-amber-400 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white shadow-md shadow-orange-500/25 transition hover:-translate-y-0.5">Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
