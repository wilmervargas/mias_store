p=r"dashboard/src/components/layout/EstadoServicios.jsx"
t=open(p,encoding="utf-8").read()
t=t.replace(
"""import { useCallback, useEffect, useRef, useState } from 'react';
import Icono from '../ui/Icono';""",
"""import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../../services/api';
import { obtenerEstadoWhatsApp } from '../../services/whatsappEstado';
import Icono from '../ui/Icono';""")
t=t.replace(
"""    const [backend, whatsapp, frontendPuerto] = await Promise.all([
      // El landing del backend responde sin tocar la base de datos.
      ping(`http://${HOST_API}:${PUERTO_BACKEND}/`, { mode: 'no-cors', acceptOpaque: true, timeout: 4000 }),
      api.get('whatsapp/estado').then((r) => Boolean(r?.success && r?.datos?.connected)).catch(() => false),
      detectarFrontend(),
    ]);""",
"""    const [backend, waRes, frontendPuerto] = await Promise.all([
      // El landing del backend responde sin tocar la base de datos.
      ping(`http://${HOST_API}:${PUERTO_BACKEND}/`, { mode: 'no-cors', acceptOpaque: true, timeout: 4000 }),
      obtenerEstadoWhatsApp(api, { silent: true }),
      detectarFrontend(),
    ]);
    const whatsapp = Boolean(waRes?.estado?.success && waRes?.estado?.datos?.connected);""")
t=t.replace("""    const t = setInterval(() => {
      if (document.visibilityState === 'visible') comprobar();
    }, 300000);""",
"""    const t = setInterval(() => {
      if (document.visibilityState === 'visible') comprobar();
    }, INTERVALO_COMPROBACION_MS);""")
open(p,'w',encoding='utf-8').write(t)
print('ok')