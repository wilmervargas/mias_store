import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { API_BASE } from '../utils/api';

const TasasContext = createContext(null);

const STORAGE_KEY = 'mias_store_tasa_aplicada_v1';

export const MONEDAS = [
  { id: 'USD', label: 'Dólar BCV', fuenteDefecto: 'bcv', sufijo: 'USD' },
  { id: 'EUR', label: 'Euro BCV', fuenteDefecto: 'bcv', sufijo: 'EUR' },
  { id: 'USDT', label: 'USDT', fuenteDefecto: 'usdt', sufijo: 'USDT' },
];

const FUENTE_LABEL = { bcv: 'BCV', usdt: 'USDT', manual: 'Manual', ajustada: 'Ajustada' };

const leerTasaAplicada = () => {
  // La tasa de cobro es referencial y fija en Euro.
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

  useEffect(() => { cargar(); }, [cargar]);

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
    const moneda = MONEDAS.some((m) => m.id === id) ? id : 'USD';
    setTasaAplicadaState(moneda);
    try { localStorage.setItem(STORAGE_KEY, moneda); } catch { /* noop */ }
  }, []);

  // Tasa de cobro referencial: por defecto Euro.
  const tasaActual = useMemo(() => {
    return lista.find((m) => m.id === 'EUR') || lista.find((m) => m.id === tasaAplicada) || lista[0];
  }, [lista, tasaAplicada]);

  // Mantener seleccionada en EUR (referencial, no seleccionable por el cliente).
  useEffect(() => {
    if (cargando) return;
    if (tasaAplicada !== 'EUR') setTasaAplicada('EUR');
  }, [cargando, lista, tasaAplicada, setTasaAplicada]);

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
    tasaActual,
    convertirBs,
  }), [lista, cargando, tasaAplicada, setTasaAplicada, tasaActual, convertirBs]);

  return <TasasContext.Provider value={value}>{children}</TasasContext.Provider>;
};

export const useTasas = () => {
  const context = useContext(TasasContext);
  if (!context) throw new Error('useTasas debe ser usado dentro de un TasasProvider');
  return context;
};
