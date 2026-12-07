import React from 'react';
import { useEmpresa, nombreEmpresa } from '../hooks/useEmpresa';

export default function Footer() {
  const empresa = useEmpresa();
  const nombre = nombreEmpresa(empresa);
  const year = new Date().getFullYear();
  const telefono = empresa?.whatsapp || empresa?.telefono || '';
  const email = empresa?.email || '';
  const direccion = empresa?.direccion || '';
  const instagram = empresa?.instagram || '';

  const contacto = [
    telefono ? { label: 'WhatsApp', value: telefono, href: `https://wa.me/${String(telefono).replace(/\D/g, '')}` } : null,
    email ? { label: 'Correo', value: email, href: `mailto:${email}` } : null,
    instagram ? { label: 'Instagram', value: instagram.startsWith('@') ? instagram : `@${instagram}`, href: instagram.startsWith('http') ? instagram : `https://instagram.com/${instagram.replace(/^@/, '')}` } : null,
  ].filter(Boolean);

  return (
    <footer className="border-t border-cream-200/80 bg-gradient-to-b from-cream-50/60 to-peach-100/60 py-10 transition-colors duration-300 dark:border-plum-700/70 dark:from-plum-900 dark:to-plum-800/80">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 text-xs text-plum-500 sm:px-6 md:flex-row md:justify-between lg:px-8 dark:text-cream-200/60">
        <div className="text-center md:text-left">
          <span className="block font-display text-base font-semibold text-plum-800 dark:text-cream-50">
            {nombre}
          </span>
          <p className="mt-1 text-[11px]">
            {empresa?.eslogan || 'Calidad y confianza en cada compra.'}
          </p>
          {direccion && <p className="mt-1 text-[11px] text-plum-400 dark:text-cream-200/50">{direccion}</p>}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px]">
          {contacto.length > 0 ? (
            contacto.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-blush-600 dark:hover:text-blush-300"
              >
                <span className="font-semibold text-plum-600 dark:text-cream-100">{item.label}:</span> {item.value}
              </a>
            ))
          ) : (
            <>
              <span>Catálogo seleccionado</span>
              <span className="text-blush-300 dark:text-blush-500">•</span>
              <span>Atención personalizada</span>
              <span className="text-blush-300 dark:text-blush-500">•</span>
              <span>Compra segura</span>
            </>
          )}
        </div>

        <div className="text-center text-[10px] text-plum-400 md:text-right dark:text-cream-200/55">
          <p>© {year} {nombre}</p>
          <p className="mt-1">Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
