import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null); // vendedor/admin (users)
  const [cliente, setCliente] = useState(null); // cliente
  const [cargando, setCargando] = useState(true);

  const refrescar = useCallback(async () => {
    setCargando(true);
    try {
      const [rUser, rCliente] = await Promise.all([api.get('auth/me'), api.get('cliente-auth/me')]);
      setUsuario(rUser?.success ? (rUser.datos?.usuario || rUser.datos || null) : null);
      setCliente(rCliente?.success ? (rCliente.datos?.cliente || null) : null);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { refrescar(); }, [refrescar]);

  const loginVendedor = async (email, password) => {
    const res = await api.post('auth/login', { email, password });
    if (res?.success) {
      setUsuario(res.datos?.usuario || null);
      setCliente(null);
      return { ok: true };
    }
    return { ok: false, error: res?.error || 'No se pudo iniciar sesión.' };
  };

  const loginCliente = async (email, password) => {
    const res = await api.post('cliente-auth/login', { email, password });
    if (res?.success) {
      setCliente(res.datos?.cliente || null);
      setUsuario(null);
      return { ok: true };
    }
    return { ok: false, error: res?.error || 'No se pudo iniciar sesión.' };
  };

  const registrarCliente = async (payload) => {
    const res = await api.post('cliente-auth/registrar', payload);
    if (res?.success) {
      setCliente(res.datos?.cliente || null);
      setUsuario(null);
      return { ok: true };
    }
    return { ok: false, error: res?.error || 'No se pudo registrar.' };
  };

  const obtenerPreguntaSeguridad = async (email) => {
    const res = await api.post('cliente-auth/pregunta-seguridad', { email });
    if (res?.success) return { ok: true, pregunta: res.datos?.pregunta_seguridad || '' };
    return { ok: false, error: res?.error || 'No se pudo consultar la pregunta.' };
  };

  const recuperarClave = async (payload) => {
    const res = await api.post('cliente-auth/recuperar-clave', payload);
    if (res?.success) return { ok: true, mensaje: res.datos?.mensaje || 'Contraseña actualizada.' };
    return { ok: false, error: res?.error || 'No se pudo recuperar la clave.' };
  };

  const solicitarCodigoTelefono = async (telefono) => {
    const res = await api.post('cliente-auth/recuperar-telefono', { telefono });
    if (res?.success) return { ok: true, mensaje: res.datos?.mensaje || 'Código enviado por WhatsApp.' };
    return { ok: false, error: res?.error || 'No se pudo enviar el código.' };
  };

  const confirmarRecuperacionTelefono = async (payload) => {
    const res = await api.post('cliente-auth/confirmar-recuperacion-telefono', payload);
    if (res?.success) return { ok: true, mensaje: res.datos?.mensaje || 'Contraseña actualizada.' };
    return { ok: false, error: res?.error || 'No se pudo recuperar la clave.' };
  };

  const logout = async () => {
    if (cliente) await api.post('cliente-auth/logout', {});
    if (usuario) await api.post('auth/logout', {});
    setCliente(null);
    setUsuario(null);
  };

  const value = useMemo(() => ({
    usuario,
    cliente,
    cargando,
    esVendedor: !!usuario,
    esCliente: !!cliente,
    sesion: usuario ? { tipo: 'vendedor', nombre: usuario.full_name || usuario.email } : (cliente ? { tipo: 'cliente', nombre: cliente.nombre || cliente.email } : null),
    loginVendedor,
    loginCliente,
    registrarCliente,
    obtenerPreguntaSeguridad,
    recuperarClave,
    solicitarCodigoTelefono,
    confirmarRecuperacionTelefono,
    logout,
    refrescar,
  }), [usuario, cliente, cargando, refrescar]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
};
