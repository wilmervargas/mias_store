import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Icono from './Icono';

const ToastContext = createContext(null);

const ESTILOS = {
  exito: {
    icono: 'check',
    borde: 'border-emerald-200 dark:border-emerald-500/30',
    fondo: 'bg-emerald-50 dark:bg-emerald-500/10',
    texto: 'text-emerald-700 dark:text-emerald-300',
  },
  error: {
    icono: 'alerta',
    borde: 'border-rose-200 dark:border-rose-500/30',
    fondo: 'bg-rose-50 dark:bg-rose-500/10',
    texto: 'text-rose-700 dark:text-rose-300',
  },
  info: {
    icono: 'alerta',
    borde: 'border-sky-200 dark:border-sky-500/30',
    fondo: 'bg-sky-50 dark:bg-sky-500/10',
    texto: 'text-sky-700 dark:text-sky-300',
  },
};

let contador = 0;

const esDuplicado = (msg = '') => /duplicad|ya existe|ya se encuentra|ya está registrado|ya esta registrado|unique|repetid|c[oó]digo.*existe|existe.*c[oó]digo|duplicate entry|integrity constraint violation|sqlstate\[23000\]|1062/i.test(String(msg));

const mensajeAmigable = (msg = '', conservar = false) => {
  const raw = String(msg || '');
  if (!conservar && esDuplicado(raw)) {
    const m = raw.match(/Duplicate entry '([^']+)'/i);
    const valor = m?.[1] ? ` ("${m[1]}")` : '';
    return `Ya existe un registro con ese valor${valor}. Verifica los datos e inténtalo de nuevo con un valor diferente.`;
  }
  return raw;
};

const TONOS = {
  error: {
    borde: 'border-rose-200 dark:border-rose-500/30',
    icono: 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
    boton: 'bg-rose-600 hover:bg-rose-700',
  },
  advertencia: {
    borde: 'border-amber-200 dark:border-amber-500/30',
    icono: 'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
    boton: 'bg-amber-600 hover:bg-amber-700',
  },
  info: {
    borde: 'border-sky-200 dark:border-sky-500/30',
    icono: 'bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
    boton: 'bg-sky-600 hover:bg-sky-700',
  },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [dialogo, setDialogo] = useState(null);

  const quitar = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const agregar = useCallback((tipo, mensaje) => {
    const msg = String(mensaje ?? '');
    if (tipo === 'error' && esDuplicado(msg)) {
      const esPresentacion = /presentaci[oó]n/i.test(msg);
      setDialogo({
        mensaje: mensajeAmigable(msg, esPresentacion),
        tono: esPresentacion ? 'advertencia' : 'error',
        titulo: esPresentacion ? 'Advertencia' : 'No se pudo guardar',
        nota: esPresentacion
          ? 'Ya existe una presentación con esos mismos datos. Cambia el almacén, la ubicación, el color o la talla, o edita la presentación existente.'
          : 'Verifica el código o dato ingresado. Si ya existe otro registro con el mismo valor, usa uno diferente o edita el registro existente.',
      });
      return;
    }
    const id = ++contador;
    setToasts((prev) => [...prev.slice(-3), { id, tipo, mensaje: msg }]);
    window.setTimeout(() => quitar(id), 4200);
  }, [quitar]);

  const abrirDialogo = useCallback((cfg = {}) => {
    const opts = typeof cfg === 'string' ? { mensaje: cfg } : (cfg || {});
    setDialogo({
      mensaje: String(opts.mensaje ?? ''),
      titulo: opts.titulo || (opts.tono === 'error' ? 'Ocurrió un problema' : 'Aviso'),
      tono: opts.tono || 'advertencia',
      nota: opts.nota,
    });
  }, []);

  const valor = useMemo(() => ({
    exito: (mensaje) => agregar('exito', mensaje),
    error: (mensaje) => agregar('error', mensaje),
    info: (mensaje) => agregar('info', mensaje),
    dialogo: abrirDialogo,
  }), [agregar, abrirDialogo]);

  return (
    <ToastContext.Provider value={valor}>
      {children}

      <div className="fixed top-4 right-4 z-[70] flex flex-col gap-2 w-[min(360px,calc(100vw-2rem))]">
        {toasts.map((t) => {
          const estilo = ESTILOS[t.tipo] || ESTILOS.info;
          return (
            <div
              key={t.id}
              role="status"
              className={`flex items-start gap-3 rounded-2xl border ${estilo.borde} ${estilo.fondo} bg-white/95 dark:bg-slate-900/95 backdrop-blur px-4 py-3 shadow-2xl`}
            >
              <span className={`mt-0.5 ${estilo.texto}`}>
                <Icono nombre={estilo.icono} className="w-4 h-4" />
              </span>
              <p className="flex-1 text-[11px] leading-relaxed text-slate-700 dark:text-slate-200">{t.mensaje}</p>
              <button
                type="button"
                onClick={() => quitar(t.id)}
                aria-label="Cerrar aviso"
                className="text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-white transition-colors"
              >
                <Icono nombre="cerrar" className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {dialogo && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4" onClick={() => setDialogo(null)}>
          <div className={`w-full max-w-md rounded-2xl border ${(TONOS[dialogo.tono] || TONOS.error).borde} bg-white dark:bg-slate-900 shadow-2xl`} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-3 p-5">
              <div className={`shrink-0 grid h-11 w-11 place-items-center rounded-xl ${(TONOS[dialogo.tono] || TONOS.error).icono}`}>
                <Icono nombre="alerta" className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{dialogo.titulo || 'Aviso'}</h3>
                <p className="mt-1 whitespace-pre-line text-[12px] leading-relaxed text-slate-600 dark:text-slate-300">{dialogo.mensaje}</p>
                {dialogo.nota && (
                  <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
                    {dialogo.nota}
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800 px-5 py-3">
              <button type="button" onClick={() => setDialogo(null)} className={`rounded-xl px-4 py-2 text-[11px] font-bold text-white transition-colors ${(TONOS[dialogo.tono] || TONOS.error).boton}`}>Entendido</button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const contexto = useContext(ToastContext);
  if (!contexto) throw new Error('useToast debe usarse dentro de ToastProvider');
  return contexto;
};
