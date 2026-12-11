import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { API_BASE, api } from '../utils/api';

const TasasContext = createContext(null);

const STORAGE_KEY = 'mias_store_tasa_aplicada_v1';

export const MONEDAS = [
  { id: 'USD', label: 'Dolar BCV', fuenteDefecto: 'bcv', sufijo: 'USD' },
  { id: 'EUR', label: 'Euro BCV', fuenteDefecto: 'bcv', sufijo: 'EUR' },
  { id: 'USDT', label: 'USDT', fuenteDefecto: 'usdt', sufijo: 'USDT' },
  { id: 'AJU', label: 'Monto personalizado', fuenteDefecto: 'manual', sufijo: 'AJU' },
];

const FUENTE_LABEL = { bcv: 'BCV', usdt: 'USDT', manual: 'Manual', ajustada: 'Ajustada' };

const normalizarTasa = (v) => {
  const id = String(v || '').toUpperCase();
  return MONEDAS.some((m) => m.id === id) ? id : 'EUR';
};

const leerTasaAplicada = () => {
  try {
    const guardada = localStorage.getItem(STORAGE_KEY);
    if (guardada) return normalizarTasa(guardada);
  } catch { /* noop */ }
  return 'EUR';
};

const normalizarMonedas = (lista) => {
  const map = new Map();
  (Array.isArray(lista) ? lista : []).forEach((r) => {
    const moneda = String(r?.moneda || r?.moneda_base || '').toUpperCase();
    if (!MONEDAS.some((m) => m.id === moneda)) return;
    const tasa = r?.tasa !== null && r?.tasa !== undefined && r?.tasa !== '' ? Number(r.tasa) : null;
    map.set(moneda, {
      moneda,
      tasa: Number.isFinite(tasa) && tasa > 0 ? tasa : null,
      fuente: r?.fuente || null,
      vigente_desde: r?.vigente_desde || null,
      es_del_dia: Boolean(r?.es_del_dia),
    });
  });
  return map;
};

export const TasasProvider = ({ children }) => {
  const [resumen, setResumen] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [tasaAplicada, setTasaAplicadaState] = useState(leerTasaAplicada);
  const [puedeCambiarTasa, setPuedeCambiarTasa] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/index.php?url=tasas-cambio/resumen`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const monedas = data?.datos?.monedas || data?.datos?.resumen?.monedas || data?.datos || [];
      setResumen(Array.isArray(monedas) ? monedas : []);
    } catch {
      setResumen([]);
    } finally {
      setCargando(false);
    }
  }, []);

  const cargarEmpresa = useCallback(async () => {
    try {
      const res = await api.get('empresa');
      if (res?.success && res?.datos) {
        const tasa = normalizarTasa(res.datos.tasa_cobro);
        setTasaAplicadaState(tasa);
        try { localStorage.setItem(STORAGE_KEY, tasa); } catch { /* noop */ }
      }
    } catch { /* noop */ }
  }, []);

  useEffect(() => {
    cargar();
    cargarEmpresa();
    const refrescar = () => {
      cargar();
      cargarEmpresa();
    };
    const intervalo = setInterval(refrescar, 30000);
    const alVolver = () => {
      if (document.visibilityState === 'visible') refrescar();
    };
    window.addEventListener('visibilitychange', alVolver);
    window.addEventListener('focus', alVolver);
    return () => {
      clearInterval(intervalo);
      window.removeEventListener('visibilitychange', alVolver);
      window.removeEventListener('focus', alVolver);
    };
  }, [cargar, cargarEmpresa]);

  const mapa = useMemo(() => normalizarMonedas(resumen), [resumen]);

  const lista = useMemo(
    () => MONEDAS.map((cfg) => {
      const dato = mapa.get(cfg.id) || {};
      return {
        ...cfg,
        tasa: dato.tasa ?? null,
        fuente: dato.fuente ?? null,
        vigente_desde: dato.vigente_desde ?? null,
        es_del_dia: Boolean(dato.es_del_dia),
        fuenteLabel: FUENTE_LABEL[dato.fuente] || dato.fuente || '',
      };
    }),
    [mapa]
  );

  const setTasaAplicada = useCallback((id) => {
    const moneda = normalizarTasa(id);
    setTasaAplicadaState(moneda);
    try { localStorage.setItem(STORAGE_KEY, moneda); } catch { /* noop */ }
  }, []);

  // Persiste la tasa de cobro en backend (empresa). Solo debe llamarse si el usuario tiene permiso.
  const guardarTasaCobro = useCallback(async (id) => {
    const moneda = normalizarTasa(id);
    setTasaAplicada(moneda);
    try {
      const res = await api.put('empresa/tasa-cobro', { tasa_cobro: moneda });
      if (!res?.success) return { ok: false, error: res?.error || 'No se pudo guardar la tasa.' };
      return { ok: true };
    } catch {
      return { ok: false, error: 'No se pudo guardar la tasa.' };
    }
  }, [setTasaAplicada]);

  // Tasa de cobro seleccionada.
  const tasaActual = useMemo(() => {
    return lista.find((m) => m.id === tasaAplicada) || lista.find((m) => m.id === 'EUR') || lista[0];
  }, [lista, tasaAplicada]);

  const convertirBs = useCallback((precioUsd) => {
    const monto = Number(precioUsd);
    const tasa = Number(tasaActual?.tasa);
    if (!Number.isFinite(monto) || !Number.isFinite(tasa) || tasa <= 0) return null;
    return monto * tasa;
  }, [tasaActual]);

  const value = useMemo(() => ({
    lista,
    cargando,
    tasaAplicada,
    setTasaAplicada,
    guardarTasaCobro,
    puedeCambiarTasa,
    setPuedeCambiarTasa,
    tasaActual,
    convertirBs,
  }), [lista, cargando, tasaAplicada, setTasaAplicada, guardarTasaCobro, puedeCambiarTasa, tasaActual, convertirBs]);

  return <TasasContext.Provider value={value}>{children}</TasasContext.Provider>;
};

export const useTasas = () => {
  const context = useContext(TasasContext);
  if (!context) throw new Error('useTasas debe ser usado dentro de un TasasProvider');
  return context;
};
