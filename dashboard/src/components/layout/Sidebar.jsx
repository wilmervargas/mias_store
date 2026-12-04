import { useEffect, useState } from 'react';
import Icono from '../ui/Icono';
import { useAuth } from '../../context/AuthContext';
import { ACCESO_MODULO, GRUPOS_MENU } from '../../config/navegacion';
import { api } from '../../services/api';

const iniciales = (nombre = '') => {
  const partes = String(nombre).trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return partes.map((parte) => parte[0]?.toUpperCase() || '').join('') || 'MS';
};

export default function Sidebar({ open, onClose, moduloActivo, onSelect }) {
  const { puede, puedeSeguridad, usuario, esSuperusuario, logout } = useAuth();
  const [empresa, setEmpresa] = useState(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const res = await api.get('empresa');
        if (res.success) setEmpresa(res.datos || null);
      } catch { /* ignore */ }
    };
    cargar();
    window.addEventListener('mias:empresa-actualizada', cargar);
    return () => window.removeEventListener('mias:empresa-actualizada', cargar);
  }, []);

  const groups = GRUPOS_MENU
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (item.soloSuperusuario) return esSuperusuario;
        if (item.id === 'seguridad') return puedeSeguridad;
        const codigo = ACCESO_MODULO[item.id];
        if (Array.isArray(codigo)) return codigo.some((c) => puede(c));
        return codigo ? puede(codigo) : true;
      }),
    }))
    .filter((group) => group.items.length > 0);

  const nombreEmpresa = empresa?.nombre_comercial || empresa?.razon_social || 'Empresa';
  const logoEmpresa = empresa?.logo_url || null;

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-[14rem] transform flex-col bg-slate-100 text-slate-700 border-r border-slate-200 transition-transform duration-200 lg:translate-x-0 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-800 ${open ? 'translate-x-0' : '-translate-x-full'}`}
      aria-label="Navegación principal"
    >
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          {logoEmpresa ? (
            <img src={logoEmpresa} alt={nombreEmpresa} className="h-9 w-9 shrink-0 rounded-xl object-contain bg-white ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700" />
          ) : (
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm">
              {iniciales(nombreEmpresa)}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{nombreEmpresa}</p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">Panel administrativo</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 lg:hidden dark:hover:bg-slate-800 dark:hover:text-white"
          aria-label="Cerrar menú"
        >
          <Icono nombre="cerrar" className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {groups.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white p-3 text-[10px] leading-relaxed text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            Tu cuenta aún no tiene módulos habilitados. Pide a un superusuario que asigne un rol.
          </p>
        ) : null}

        {groups.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-500">
              {group.title}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const activo = moduloActivo === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.hint}
                    onClick={() => { onSelect(item.id); onClose?.(); }}
                    className={`flex w-full items-start gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                      activo
                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-white'
                        : 'text-slate-700 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                    }`}
                  >
                    <Icono nombre={item.icono} className={`mt-0.5 h-4 w-4 shrink-0 ${activo ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-500 dark:text-slate-400'}`} />
                    <span className="text-left leading-snug whitespace-normal break-words">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <div className="flex items-center gap-2.5 rounded-xl bg-white border border-slate-200 p-2.5 dark:bg-slate-900 dark:border-slate-800">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-600 text-[11px] font-black text-white">
            {iniciales(usuario?.full_name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-bold text-slate-900 dark:text-white">{usuario?.full_name}</p>
            <p className="flex items-center gap-1 truncate text-[9px] font-semibold text-indigo-600 dark:text-indigo-300">
              <Icono nombre={esSuperusuario ? 'escudo' : 'usuario'} className="h-2.5 w-2.5 shrink-0" />
              <span className="truncate">{usuario?.role_label || 'Sin rol'}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/20 dark:hover:text-rose-300"
          >
            <Icono nombre="salir" className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 truncate text-center text-[9px] text-slate-500 dark:text-slate-500">
          Gestión de inventario y tienda
        </p>
      </div>
    </aside>
  );
}
