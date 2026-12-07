import React from 'react';

/**
 * Renderiza el texto de confirmacion (mismo formato que WhatsApp) con estilos.
 * Soporta *negrita*, lineas tipo "- campo: valor" y encabezados *Seccion*.
 */
const textoConEstilos = (texto, clave) => {
  const partes = String(texto).split(/(\*[^*]+\*)/g).filter(Boolean);
  return partes.map((parte, i) => {
    if (parte.length > 2 && parte.startsWith('*') && parte.endsWith('*')) {
      return (
        <strong key={`${clave}-${i}`} className="font-semibold text-plum-800 dark:text-cream-50">
          {parte.slice(1, -1)}
        </strong>
      );
    }
    return <span key={`${clave}-${i}`}>{parte}</span>;
  });
};

export default function NotaWhatsApp({ mensaje, compacto = false }) {
  const lineas = String(mensaje || '').split('\n');
  let primeraLinea = true;

  return (
    <div className={compacto ? 'space-y-0.5' : 'space-y-1'}>
      {lineas.map((linea, i) => {
        const limpia = linea.trim();
        if (!limpia) return <div key={i} className={compacto ? 'h-1' : 'h-1.5'} aria-hidden="true" />;

        const esSeccion = limpia.length > 2 && limpia.startsWith('*') && limpia.endsWith('*') && limpia.indexOf('*', 1) === limpia.length - 1;
        if (esSeccion) {
          const esMarca = primeraLinea;
          primeraLinea = false;
          return (
            <p
              key={i}
              className={esMarca
                ? 'font-display text-sm font-semibold tracking-wide text-blush-600 dark:text-blush-300'
                : `${compacto ? 'pt-0.5 text-[9px]' : 'pt-1 text-[10px]'} font-bold uppercase tracking-[0.18em] text-blush-500 dark:text-blush-300`}
            >
              {limpia.slice(1, -1)}
            </p>
          );
        }

        primeraLinea = false;
        if (limpia.startsWith('- ')) {
          return (
            <div key={i} className="flex gap-2">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-blush-400 dark:bg-blush-300" />
              <p className="min-w-0 flex-1">{textoConEstilos(limpia.slice(2), i)}</p>
            </div>
          );
        }

        return <p key={i}>{textoConEstilos(limpia, i)}</p>;
      })}
    </div>
  );
}
