import { useState } from 'react';
import Boton from '../ui/Boton';
import CampoPassword from '../ui/CampoPassword';
import Icono from '../ui/Icono';
import { useToast } from '../ui/ToastProvider';
import { useConfirm } from '../ui/ConfirmProvider';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

const CONSERVADOS = [
  'Usuarios y accesos (usuarios, roles, permisos)',
  'Empresa y documentos de empresa',
  'Unidades de medida',
  'Colores, tallas, marcas y modelos',
  'Divisas y tasas de cambio',
  'Categorías y subcategorías',
  'Catálogos base (estatus, tipos de ubicación)',
  'Solo el almacén "Almacen Principal" y sus ubicaciones',
];

const LIMPIADOS = [
  'Productos, imágenes, combos y presentaciones',
  'Inventario, movimientos/kardex y stock por almacén',
  'Clientes, carritos, pedidos e items',
  'Almacenes y ubicaciones distintos de "Almacen Principal"',
  'Cualquier otra tabla operativa no incluida en la lista de conservación',
];

export default function ModuloLimpiezaDatos() {
  const { esSuperusuario } = useAuth();
  const toast = useToast();
  const confirmar = useConfirm();
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [cargando, setCargando] = useState(false);
  const [resultado, setResultado] = useState(null);

  if (!esSuperusuario) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
        <div className="flex items-center gap-3">
          <Icono nombre="candado" className="h-5 w-5" />
          <p className="text-sm font-bold">Solo un superusuario puede acceder a esta sección.</p>
        </div>
      </div>
    );
  }

  const puedeEnviar = password.trim() !== '' && confirmacion.trim() === 'LIMPIAR' && !cargando;

  const ejecutarLimpieza = async () => {
    if (!puedeEnviar) return;

    const ok = await confirmar({
      titulo: 'Confirmar limpieza de datos',
      mensaje: 'Esta acción eliminará los datos operativos del sistema. Los catálogos y configuraciones indicados se conservarán. ¿Deseas continuar?',
      textoConfirmar: 'Sí, limpiar datos',
      textoCancelar: 'Cancelar',
      variante: 'peligro',
    });
    if (!ok) return;

    setCargando(true);
    setResultado(null);
    try {
      const res = await api.post('seguridad/limpiar-datos', {
        password,
        confirmacion: confirmacion.trim(),
      });

      if (!res.success) {
        toast.error(res.error || 'No se pudo completar la limpieza.');
        return;
      }

      const datos = res.datos || {};
      setResultado(datos);
      setPassword('');
      setConfirmacion('');
      toast.exito(datos.mensaje || 'Limpieza completada correctamente.');
    } catch (e) {
      toast.error(e?.message || 'No se pudo completar la limpieza.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 dark:border-rose-500/30 dark:bg-rose-500/10">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
            <Icono nombre="alerta" className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-black text-rose-800 dark:text-rose-200">Acción delicada: limpieza de datos</h2>
            <p className="mt-1 text-[12px] leading-relaxed text-rose-700 dark:text-rose-300/90">
              Esta herramienta elimina datos operativos del sistema. Úsala solo cuando estés completamente seguro.
              Debes confirmar con tu contraseña de superusuario.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 dark:border-emerald-500/30 dark:bg-slate-900">
          <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">
            <Icono nombre="check" className="h-4 w-4" />
            Se conservará
          </h3>
          <ul className="mt-3 space-y-2 text-[12px] text-slate-700 dark:text-slate-300">
            {CONSERVADOS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-white p-5 dark:border-rose-500/30 dark:bg-slate-900">
          <h3 className="flex items-center gap-2 text-sm font-bold text-rose-700 dark:text-rose-300">
            <Icono nombre="papelera" className="h-4 w-4" />
            Se limpiará
          </h3>
          <ul className="mt-3 space-y-2 text-[12px] text-slate-700 dark:text-slate-300">
            {LIMPIADOS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Confirmación de seguridad</h3>
        <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
          Ingresa tu contraseña y escribe <span className="font-black text-rose-600 dark:text-rose-300">LIMPIAR</span> para habilitar el botón.
        </p>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-bold text-slate-700 dark:text-slate-300">Contraseña del usuario</span>
            <CampoPassword
              value={password}
              onChange={setPassword}
              placeholder="Tu contraseña actual"
              autoComplete="current-password"
              disabled={cargando}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-bold text-slate-700 dark:text-slate-300">Escribe LIMPIAR para confirmar</span>
            <input
              type="text"
              value={confirmacion}
              onChange={(e) => setConfirmacion(e.target.value)}
              placeholder="LIMPIAR"
              disabled={cargando}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-400/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              autoComplete="off"
              spellCheck={false}
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Boton
            variante="peligro"
            icono="papelera"
            onClick={ejecutarLimpieza}
            disabled={!puedeEnviar}
            cargando={cargando}
          >
            Limpiar datos operativos
          </Boton>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Solo superusuario. Esta acción no se puede deshacer.
          </span>
        </div>
      </div>

      {resultado ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-200">Limpieza completada</h3>
          <p className="mt-1 text-[12px] text-emerald-700 dark:text-emerald-300">{resultado.mensaje}</p>
          <div className="mt-3 grid gap-2 text-[12px] text-emerald-800 dark:text-emerald-200 sm:grid-cols-3">
            <div className="rounded-xl bg-white/70 px-3 py-2 dark:bg-black/10">
              <span className="font-bold">{Array.isArray(resultado.tablas_limpiadas) ? resultado.tablas_limpiadas.length : 0}</span> tablas limpiadas
            </div>
            <div className="rounded-xl bg-white/70 px-3 py-2 dark:bg-black/10">
              <span className="font-bold">{resultado.almacenes_conservados ?? 0}</span> almacén(es) conservado(s)
            </div>
            <div className="rounded-xl bg-white/70 px-3 py-2 dark:bg-black/10">
              <span className="font-bold">{resultado.ubicaciones_conservadas ?? 0}</span> ubicación(es) conservada(s)
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
