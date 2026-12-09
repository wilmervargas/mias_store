import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useCarrito } from '../context/CarritoContext';
import { useEmpresa, nombreEmpresa } from '../hooks/useEmpresa';

export default function Navbar() {
    const { isDark, toggleTheme } = useTheme();
    const { totalArticulos, totalPrecio } = useCarrito();
    const empresa = useEmpresa();
    const nombre = nombreEmpresa(empresa);
    const [logoError, setLogoError] = useState(false);
    const logo = !logoError && empresa?.logo_url ? empresa.logo_url : null;

    return (
        <nav className={`sticky top-0 z-40 px-6 py-4 border-b backdrop-blur-md transition-colors duration-300 ${isDark ? 'bg-slate-900/90 border-slate-800 text-white' : 'bg-white/90 border-slate-200 text-slate-800'
            }`}>
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    {logo ? (
                        <img src={logo} alt={nombre} onError={() => setLogoError(true)} className="w-10 h-10 rounded-xl object-contain bg-white" />
                    ) : (
                        <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-indigo-500/25">
                            {String(nombre).trim().charAt(0).toUpperCase() || 'M'}
                        </div>
                    )}
                    <div>
                        <span className="text-xl font-black tracking-wider block">{nombre}</span>
                        <span className="text-[10px] text-indigo-500 font-mono font-bold">
                            {empresa?.eslogan || 'Tienda online'}
                        </span>
                    </div>
                </div>

                {/* Acciones: Toggle de Tema & Carrito */}
                <div className="flex items-center gap-3">
                    {/* Botón Switch Modo Claro / Oscuro */}
                    <button
                        onClick={toggleTheme}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${isDark
                                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                                : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                            }`}
                        title={isDark ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
                    >
                        <span>{isDark ? '☀️ Claro' : '🌙 Oscuro'}</span>
                    </button>

                    {/* Total de Monto */}
                    <div className="hidden sm:block text-right">
                        <span className={`text-[10px] block font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                            Total
                        </span>
                        <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">${Number(totalPrecio).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>

                    {/* Botón Carrito con Badge */}
                    <button
                        className={`p-2.5 rounded-xl border transition-all flex items-center gap-2 cursor-pointer ${isDark ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 hover:bg-slate-200'
                            }`}
                    >
                        <span className="text-base">🛒</span>
                        <span className="text-xs font-bold font-mono bg-orange-500 text-white px-2 py-0.5 rounded-full">
                            {totalArticulos}
                        </span>
                    </button>
                </div>
            </div>
        </nav>
    );
}
