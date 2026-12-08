import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useEmpresa, nombreEmpresa } from '../hooks/useEmpresa';

const inputCls = 'w-full rounded-2xl border border-cream-200 bg-white/90 px-4 py-3 text-sm text-plum-800 outline-none transition placeholder:text-plum-400/70 focus:border-blush-400 focus:ring-4 focus:ring-blush-300/20 dark:border-plum-700 dark:bg-plum-900/50 dark:text-cream-50';

const PREGUNTAS = [
  '¿Cuál es el nombre de tu mascota?',
  '¿En qué ciudad naciste?',
  '¿Cuál es tu comida favorita?',
  '¿Cuál es el nombre de tu mejor amigo/a?',
  '¿Cuál fue tu primera escuela?',
];

export default function ModalAuth({ abierto, onCerrar, onExito, modoInicial = 'login', contexto = '' }) {
  const { loginCliente, loginVendedor, registrarCliente, obtenerPreguntaSeguridad, recuperarClave, solicitarCodigoTelefono, confirmarRecuperacionTelefono } = useAuth();
  const empresa = useEmpresa();
  const [registroOk, setRegistroOk] = useState(false);
  const [tipo, setTipo] = useState('cliente'); // cliente | vendedor
  const [modo, setModo] = useState(modoInicial); // login | registro | recuperar
  const [metodoRecuperacion, setMetodoRecuperacion] = useState('pregunta'); // pregunta | whatsapp
  const [pasoWA, setPasoWA] = useState(1); // 1 pedir codigo, 2 confirmar
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [pregunta, setPregunta] = useState('');
  const [form, setForm] = useState({
    nombre: '', email: '', password: '', telefono: '', codigo: '',
    pregunta_seguridad: PREGUNTAS[0], respuesta_seguridad: '', nueva_clave: '', nuevo_telefono: '',
  });

  useEffect(() => {
    if (abierto) { setModo(modoInicial || 'login'); setTipo('cliente'); setError(''); setInfo(''); }
  }, [abierto, modoInicial]);

  if (!abierto) return null;

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const limpiarMsgs = () => { setError(''); setInfo(''); };
  const cerrar = () => { limpiarMsgs(); setCargando(false); setModo('login'); setPregunta(''); setPasoWA(1); setMetodoRecuperacion('pregunta'); setRegistroOk(false); onCerrar(); };

  const entrarVendedor = async (e) => {
    e.preventDefault(); limpiarMsgs(); setCargando(true);
    const r = await loginVendedor(form.email, form.password);
    setCargando(false);
    if (!r.ok) return setError(r.error);
    onExito?.('vendedor');
    cerrar();
  };

  const entrarCliente = async (e) => {
    e.preventDefault(); limpiarMsgs(); setCargando(true);
    const r = await loginCliente(form.email, form.password);
    setCargando(false);
    if (!r.ok) return setError(r.error);
    onExito?.('cliente');
    cerrar();
  };

  const registrar = async (e) => {
    e.preventDefault(); limpiarMsgs();
    if (!form.nombre.trim()) return setError('Ingresa tu nombre.');
    if (!form.email.trim()) return setError('Ingresa tu correo.');
    if (!form.telefono.trim()) return setError('Ingresa tu número de teléfono.');
    if (form.password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.');
    if (!form.respuesta_seguridad.trim()) return setError('Responde la pregunta de seguridad.');
    setCargando(true);
    const r = await registrarCliente({
      nombre: form.nombre,
      email: form.email,
      telefono: form.telefono,
      password: form.password,
      pregunta_seguridad: form.pregunta_seguridad,
      respuesta_seguridad: form.respuesta_seguridad,
    });
    setCargando(false);
    if (!r.ok) return setError(r.error);
    setRegistroOk(true);
    onExito?.('cliente');
  };

  const buscarPregunta = async (e) => {
    e.preventDefault(); limpiarMsgs();
    if (!form.email.trim()) return setError('Ingresa tu correo.');
    setCargando(true);
    const r = await obtenerPreguntaSeguridad(form.email);
    setCargando(false);
    if (!r.ok) return setError(r.error);
    setPregunta(r.pregunta);
    setInfo('Responde tu pregunta de seguridad para crear una nueva contraseña.');
  };

  const cambiarClave = async (e) => {
    e.preventDefault(); limpiarMsgs();
    if (!form.respuesta_seguridad.trim()) return setError('Ingresa tu respuesta.');
    if (form.nueva_clave.length < 6) return setError('La nueva contraseña debe tener al menos 6 caracteres.');
    setCargando(true);
    const r = await recuperarClave({ email: form.email, respuesta_seguridad: form.respuesta_seguridad, password: form.nueva_clave, nuevo_telefono: form.nuevo_telefono });
    setCargando(false);
    if (!r.ok) return setError(r.error);
    setInfo('Contraseña actualizada. Ya puedes iniciar sesión.');
    setModo('login'); setPregunta('');
    setForm((f) => ({ ...f, password: '', respuesta_seguridad: '', nueva_clave: '' }));
  };

  const pedirCodigoWA = async (e) => {
    e.preventDefault(); limpiarMsgs();
    if (!form.telefono.trim()) return setError('Ingresa tu número de teléfono.');
    setCargando(true);
    const r = await solicitarCodigoTelefono(form.telefono);
    setCargando(false);
    if (!r.ok) return setError(r.error);
    setInfo(r.mensaje);
    setPasoWA(2);
  };

  const confirmarWA = async (e) => {
    e.preventDefault(); limpiarMsgs();
    if (!form.codigo.trim()) return setError('Ingresa el código.');
    if (form.nueva_clave.length < 6) return setError('La nueva contraseña debe tener al menos 6 caracteres.');
    setCargando(true);
    const r = await confirmarRecuperacionTelefono({ telefono: form.telefono, codigo: form.codigo, password: form.nueva_clave, nuevo_telefono: form.nuevo_telefono });
    setCargando(false);
    if (!r.ok) return setError(r.error);
    setInfo('Contraseña actualizada. Ya puedes iniciar sesión.');
    setModo('login'); setPasoWA(1);
    setForm((f) => ({ ...f, password: '', codigo: '', nueva_clave: '' }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-plum-900/60 p-4 backdrop-blur-md">
      <div className="w-full max-w-md overflow-hidden rounded-[2rem] border border-cream-200/80 bg-cream-50/95 shadow-2xl dark:border-plum-700/70 dark:bg-plum-800/95">
        <div className="flex items-center justify-between border-b border-cream-200/80 px-6 py-5 dark:border-plum-700/70">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-blush-500 dark:text-blush-300">Mi cuenta</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-plum-800 dark:text-cream-50">
              {tipo === 'vendedor' ? 'Acceso vendedor' : (modo === 'login' ? 'Iniciar sesión' : modo === 'registro' ? 'Crear cuenta' : 'Recuperar clave')}
            </h2>
          </div>
          <button onClick={cerrar} className="grid h-9 w-9 place-items-center rounded-full border border-cream-200 bg-white/80 text-plum-600 dark:border-plum-700 dark:bg-plum-900/60 dark:text-cream-100">✕</button>
        </div>

        <div className="px-6 py-5">
          <div className="mb-4 grid grid-cols-2 gap-2 rounded-2xl bg-cream-100/80 p-1 dark:bg-plum-900/40">
            {['cliente', 'vendedor'].map((t) => (
              <button key={t} type="button" onClick={() => { setTipo(t); setModo('login'); limpiarMsgs(); setPregunta(''); setPasoWA(1); }}
                className={`rounded-xl px-3 py-2 text-xs font-bold uppercase tracking-wide transition ${tipo === t ? 'bg-white text-blush-600 shadow-sm dark:bg-plum-700 dark:text-blush-300' : 'text-plum-500 dark:text-cream-200/60'}`}>
                {t === 'cliente' ? 'Cliente' : 'Vendedor'}
              </button>
            ))}
          </div>

          {contexto === 'pago' && modo === 'login' && tipo === 'cliente' && (
            <div className="mb-3 rounded-xl border border-blush-200 bg-blush-50 px-3 py-2 text-xs text-blush-700 dark:border-blush-500/30 dark:bg-blush-500/10 dark:text-blush-200">
              Para pagar necesitas iniciar sesión con tu cuenta de cliente.
            </div>
          )}
          {error && <div className="mb-3 rounded-xl border border-blush-200 bg-blush-50 px-3 py-2 text-xs text-blush-700 dark:border-blush-500/30 dark:bg-blush-500/10 dark:text-blush-200">{error}</div>}
          {info && <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">{info}</div>}

          {tipo === 'vendedor' ? (
            <form onSubmit={entrarVendedor} className="space-y-3">
              <p className="text-xs text-plum-500 dark:text-cream-200/65">Usa tu cuenta de vendedor/administrador para gestionar pedidos por teléfono.</p>
              <input className={inputCls} type="email" placeholder="Correo" value={form.email} onChange={(e) => set('email', e.target.value)} required />
              <input className={inputCls} type="password" placeholder="Contraseña" value={form.password} onChange={(e) => set('password', e.target.value)} required />
              <button disabled={cargando} className="w-full rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md disabled:opacity-60">{cargando ? 'Entrando...' : 'Entrar como vendedor'}</button>
            </form>
          ) : modo === 'login' ? (
            <form onSubmit={entrarCliente} className="space-y-3">
              <input className={inputCls} type="email" placeholder="Correo" value={form.email} onChange={(e) => set('email', e.target.value)} required />
              <input className={inputCls} type="password" placeholder="Contraseña" value={form.password} onChange={(e) => set('password', e.target.value)} required />
              <button disabled={cargando} className="w-full rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md disabled:opacity-60">{cargando ? 'Entrando...' : 'Iniciar sesión'}</button>
              <div className="flex items-center justify-between gap-2 text-xs">
                <button type="button" onClick={() => { setModo('registro'); limpiarMsgs(); }} className="font-semibold text-blush-600 dark:text-blush-300">Crear cuenta</button>
                <button type="button" onClick={() => { setModo('recuperar'); limpiarMsgs(); setPregunta(''); setPasoWA(1); }} className="font-semibold text-plum-500 dark:text-cream-200/65">Olvidé mi clave</button>
              </div>
            </form>
          ) : modo === 'registro' ? (
            registroOk ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
                  <p className="font-bold">Cuenta creada correctamente.</p>
                  <p className="mt-2 text-[13px] leading-relaxed">
                    Como eres un <strong>cliente nuevo</strong>, por favor comunícate con la empresa{nombreEmpresa(empresa) ? ` ${nombreEmpresa(empresa)}` : ''} al número de teléfono
                    {(empresa?.whatsapp || empresa?.telefono) ? <> <strong>{empresa?.whatsapp || empresa?.telefono}</strong></> : ' registrado de la empresa'} para confirmar tu registro y coordinar los detalles de tu compra/crédito.
                  </p>
                </div>
                <button type="button" onClick={cerrar} className="w-full rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md">Continuar</button>
              </div>
            ) : (
            <form onSubmit={registrar} className="space-y-3">
              <input className={inputCls} placeholder="Nombre completo" value={form.nombre} onChange={(e) => set('nombre', e.target.value)} required />
              <input className={inputCls} type="email" placeholder="Correo" value={form.email} onChange={(e) => set('email', e.target.value)} required />
              <input className={inputCls} placeholder="Número de teléfono" value={form.telefono} onChange={(e) => set('telefono', e.target.value)} required />
              <input className={inputCls} type="password" placeholder="Crear contraseña" value={form.password} onChange={(e) => set('password', e.target.value)} required />
              <select className={inputCls} value={form.pregunta_seguridad} onChange={(e) => set('pregunta_seguridad', e.target.value)}>
                {PREGUNTAS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              <input className={inputCls} type="password" placeholder="Respuesta de seguridad" value={form.respuesta_seguridad} onChange={(e) => set('respuesta_seguridad', e.target.value)} required />
              <button disabled={cargando} className="w-full rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md disabled:opacity-60">{cargando ? 'Creando cuenta...' : 'Crear cuenta'}</button>
              <p className="text-center text-xs text-plum-500 dark:text-cream-200/65">¿Ya tienes cuenta? <button type="button" onClick={() => { setModo('login'); limpiarMsgs(); }} className="font-semibold text-blush-600 dark:text-blush-300">Iniciar sesión</button></p>
            </form>
            )
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-cream-100/80 p-1 dark:bg-plum-900/40">
                <button type="button" onClick={() => { setMetodoRecuperacion('pregunta'); limpiarMsgs(); setPasoWA(1); }} className={`rounded-xl px-3 py-2 text-[11px] font-bold transition ${metodoRecuperacion === 'pregunta' ? 'bg-white text-blush-600 shadow-sm dark:bg-plum-700 dark:text-blush-300' : 'text-plum-500 dark:text-cream-200/60'}`}>Pregunta</button>
                <button type="button" onClick={() => { setMetodoRecuperacion('whatsapp'); limpiarMsgs(); setPregunta(''); }} className={`rounded-xl px-3 py-2 text-[11px] font-bold transition ${metodoRecuperacion === 'whatsapp' ? 'bg-white text-blush-600 shadow-sm dark:bg-plum-700 dark:text-blush-300' : 'text-plum-500 dark:text-cream-200/60'}`}>WhatsApp</button>
              </div>

              {metodoRecuperacion === 'pregunta' ? (
                <form onSubmit={pregunta ? cambiarClave : buscarPregunta} className="space-y-3">
                  <p className="text-xs text-plum-500 dark:text-cream-200/65">Recupera con tu correo y pregunta de seguridad.</p>
                  <input className={inputCls} type="email" placeholder="Correo" value={form.email} onChange={(e) => set('email', e.target.value)} required />
                  {pregunta && (
                    <>
                      <div className="rounded-xl border border-cream-200 bg-white/70 px-4 py-3 text-sm text-plum-700 dark:border-plum-700 dark:bg-plum-900/40 dark:text-cream-100">
                        <span className="block text-[10px] font-bold uppercase tracking-wide text-plum-400 dark:text-cream-200/60">Pregunta de seguridad</span>
                        {pregunta}
                      </div>
                      <input className={inputCls} type="password" placeholder="Tu respuesta" value={form.respuesta_seguridad} onChange={(e) => set('respuesta_seguridad', e.target.value)} required />
                      <input className={inputCls} type="password" placeholder="Nueva contraseña" value={form.nueva_clave} onChange={(e) => set('nueva_clave', e.target.value)} required />
                      <input className={inputCls} placeholder="Nuevo número de teléfono (opcional)" value={form.nuevo_telefono} onChange={(e) => set('nuevo_telefono', e.target.value)} />
                    </>
                  )}
                  <button disabled={cargando} className="w-full rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md disabled:opacity-60">
                    {cargando ? 'Procesando...' : (pregunta ? 'Cambiar contraseña' : 'Continuar')}
                  </button>
                </form>
              ) : (
                <form onSubmit={pasoWA === 1 ? pedirCodigoWA : confirmarWA} className="space-y-3">
                  <p className="text-xs text-plum-500 dark:text-cream-200/65">Si perdiste tus datos, te enviaremos un código por WhatsApp al teléfono registrado.</p>
                  <input className={inputCls} placeholder="Número de teléfono registrado" value={form.telefono} onChange={(e) => set('telefono', e.target.value)} required />
                  {pasoWA === 2 && (
                    <>
                      <input className={inputCls} placeholder="Código de 6 dígitos" value={form.codigo} onChange={(e) => set('codigo', e.target.value.replace(/\D/g, '').slice(0, 6))} required />
                      <input className={inputCls} type="password" placeholder="Nueva contraseña" value={form.nueva_clave} onChange={(e) => set('nueva_clave', e.target.value)} required />
                      <input className={inputCls} placeholder="Nuevo número de teléfono (opcional)" value={form.nuevo_telefono} onChange={(e) => set('nuevo_telefono', e.target.value)} />
                    </>
                  )}
                  <button disabled={cargando} className="w-full rounded-full bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-md disabled:opacity-60">
                    {cargando ? 'Procesando...' : (pasoWA === 1 ? 'Enviar código por WhatsApp' : 'Cambiar contraseña')}
                  </button>
                  {pasoWA === 2 && <button type="button" onClick={() => setPasoWA(1)} className="w-full text-center text-xs font-semibold text-plum-500 dark:text-cream-200/65">Reenviar / cambiar teléfono</button>}
                </form>
              )}

              <p className="text-center text-[11px] text-plum-400 dark:text-cream-200/55">Si olvidaste tus datos, comunícate con la administración del sistema.</p>
              <p className="text-center text-xs text-plum-500 dark:text-cream-200/65"><button type="button" onClick={() => { setModo('login'); limpiarMsgs(); setPregunta(''); setPasoWA(1); }} className="font-semibold text-blush-600 dark:text-blush-300">Volver a iniciar sesión</button></p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
