import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { api } from '../../services/api';
import Boton from '../ui/Boton';
import CampoPassword from '../ui/CampoPassword';
import { Campo, Input } from '../ui/Campo';
import Icono from '../ui/Icono';

const iniciales = (nombre = '') => {
  const partes = String(nombre).trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return partes.map((parte) => parte[0]?.toUpperCase() || '').join('') || 'MS';
};

const Login = () => {
  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [empresa, setEmpresa] = useState(null);

  useEffect(() => {
    api.get('empresa').then((res) => {
      if (res?.success) setEmpresa(res.datos || null);
    }).catch(() => {});
  }, []);

  const nombreEmpresa = empresa?.nombre_comercial || empresa?.razon_social || "Mia's Store";
  const logoEmpresa = empresa?.logo_url || empresa?.logo || null;

  const enviar = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Ingresa tu correo electrónico y tu contraseña.');
      return;
    }

    setEnviando(true);
    const resultado = await login(email, password);
    setEnviando(false);

    if (!resultado.ok) {
      setError(resultado.error);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10 dark:bg-slate-950">

      <button
        type="button"
        onClick={toggleTheme}
        className="absolute right-4 top-4 z-10 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      >
        <Icono nombre={isDark ? 'sol' : 'luna'} className="h-4 w-4" />
        <span className="hidden sm:inline">{isDark ? 'Modo claro' : 'Modo oscuro'}</span>
      </button>

      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-7 flex flex-col items-center text-center">
            {logoEmpresa ? (
              <img
                src={logoEmpresa}
                alt={nombreEmpresa}
                className="h-16 w-16 rounded-2xl object-contain bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700"
              />
            ) : (
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-indigo-600 text-lg font-black text-white shadow-sm">
                {iniciales(nombreEmpresa)}
              </div>
            )}
            <h1 className="mt-4 text-2xl font-black text-slate-900 dark:text-white">{nombreEmpresa}</h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Panel administrativo · Acceso seguro
            </p>
          </div>

          <form onSubmit={enviar} className="space-y-4">
            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-[11px] font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
              >
                <Icono nombre="alerta" className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            <Campo label="Correo electrónico" required>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
                  <Icono nombre="correo" className="h-4 w-4" />
                </span>
                <Input
                  type="email"
                  autoFocus
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="pl-9"
                />
              </div>
            </Campo>

            <Campo label="Contraseña" required>
              <CampoPassword
                value={password}
                onChange={setPassword}
                autoComplete="current-password"
                placeholder="Tu contraseña"
                required
              />
            </Campo>

            <Boton
              type="submit"
              variante="primario"
              tamano="lg"
              icono="poder"
              cargando={enviando}
              className="w-full"
            >
              {enviando ? 'Verificando...' : 'Iniciar sesión'}
            </Boton>
          </form>

          <div className="mt-6 flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-[10px] leading-relaxed text-sky-800 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-300">
            <Icono nombre="escudo" className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Sesión protegida con cookie HttpOnly. Si olvidaste tu clave, pide a un superusuario
              que la restablezca.
            </p>
          </div>
        </div>

        <p className="mt-5 text-center text-[10px] text-slate-500 dark:text-slate-500">
          {nombreEmpresa} · Gestión de inventario y tienda
        </p>
      </div>
    </div>
  );
};

export default Login;
