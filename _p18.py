p=r"dashboard/src/components/layout/EstadoServicios.jsx"
t=open(p,encoding="utf-8").read()

old = """import { api } from '../../services/api';
import Icono from '../ui/Icono';"""
new = """import { api } from '../../services/api';
import { obtenerEstadoWhatsApp } from '../../services/whatsappEstado';
import Icono from '../ui/Icono';"""
if old in t:
    t=t.replace(old,new)
    print('import ok')
else:
    print('import not found')

old = """// Puertos donde puede vivir la tienda (frontend). El dashboard usa 5173,
// por eso se prueba primero 5174 (puerto fijo de la tienda).
const PUERTOS_FRONTEND = [5174, 5173, 4174, 4173];"""
new = """// Puertos donde puede vivir la tienda (frontend). El dashboard usa 5173,
// por eso se prueba primero 5174 (puerto fijo de la tienda).
const PUERTOS_FRONTEND = [5174, 5173, 4174, 4173];

// Revision automatica del panel superior: cada 30 minutos o al hacer clic.
const INTERVALO_COMPROBACION_MS = 30 * 60 * 1000;"""
if old in t:
    t=t.replace(old,new)
    print('interval ok')
else:
    print('interval not found')

old = """  const comprobar = useCallback(async () => {
    setComprobando(true);
    try {
      const resultados = await Promise.allSettled([
        fetch(`http://localhost:${puertos.backend}/`, { mode: 'cors', cache: 'no-store' }),
        fetch(`http://localhost:${puertos.frontend}/`, { mode: 'cors', cache: 'no-store' }),
        fetch(`http://localhost:${puertos.whatsapp}/health`, { mode: 'cors', cache: 'no-store' }),
      ]);

      const backendOk = resultados[0].status === 'fulfilled';
      const frontendOk = resultados[1].status === 'fulfilled';
      const whatsappHealthOk = resultados[2].status === 'fulfilled';

      let whatsappOk = false;
      if (whatsappHealthOk) {
        try {
          const res = await api.get('whatsapp/estado');
          whatsappOk = Boolean(res?.success && res?.datos?.connected);
        } catch {
          whatsappOk = false;
        }
      }

      setEstado({
        backend: backendOk,
        frontend: frontendOk,
        whatsapp: whatsappOk,
      });

      setPuertos((prev) => ({ ...prev, frontend: prev.frontend }));
    } finally {
      setComprobando(false);
    }
  }, [puertos.backend, puertos.frontend, puertos.whatsapp]);"""
new = """  const comprobar = useCallback(async () => {
    setComprobando(true);
    try {
      const resultados = await Promise.allSettled([
        fetch(`http://localhost:${puertos.backend}/`, { mode: 'cors', cache: 'no-store' }),
        fetch(`http://localhost:${puertos.frontend}/`, { mode: 'cors', cache: 'no-store' }),
        fetch(`http://localhost:${puertos.whatsapp}/health`, { mode: 'cors', cache: 'no-store' }),
      ]);

      const backendOk = resultados[0].status === 'fulfilled';
      const frontendOk = resultados[1].status === 'fulfilled';
      const whatsappHealthOk = resultados[2].status === 'fulfilled';

      let whatsappOk = false;
      if (whatsappHealthOk) {
        const { estado: waEstado } = await obtenerEstadoWhatsApp(api, { silent: true });
        whatsappOk = Boolean(waEstado?.success && waEstado?.datos?.connected);
      }

      setEstado({
        backend: backendOk,
        frontend: frontendOk,
        whatsapp: whatsappOk,
      });

      setPuertos((prev) => ({ ...prev, frontend: prev.frontend }));
    } finally {
      setComprobando(false);
    }
  }, [puertos.backend, puertos.frontend, puertos.whatsapp]);"""
if old in t:
    t=t.replace(old,new)
    print('comprobar ok')
else:
    print('comprobar not found')

old = """    // Comprobacion en segundo plano cada 5 minutos.
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') comprobar();
    }, 300000);"""
new = """    // Comprobacion en segundo plano (menos frecuente) para no consumir recursos.
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') comprobar();
    }, INTERVALO_COMPROBACION_MS);"""
if old in t:
    t=t.replace(old,new)
    print('timer ok')
else:
    print('timer not found')

open(p,'w',encoding='utf-8').write(t)