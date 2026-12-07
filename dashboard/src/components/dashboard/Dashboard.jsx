import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import AppLayout from '../layout/AppLayout';
import Icono from '../ui/Icono';
import { useAuth } from '../../context/AuthContext';
import { ACCESO_MODULO } from '../../config/navegacion';
import { useEmpresa } from '../../hooks/useEmpresa';

// Modulos con carga diferida: el dashboard inicial solo descarga lo necesario.
const ModuloDivisas = lazy(() => import('./ModuloDivisas'));
const ModuloProductos = lazy(() => import('./ModuloProductos'));
const ModuloCompras = lazy(() => import('./ModuloCompras'));
const ModuloPedidos = lazy(() => import('./ModuloPedidos'));
const ModuloDeudasCobros = lazy(() => import('./ModuloDeudasCobros'));
const CrudClasificacion = lazy(() => import('./CrudClasificacion'));
const CrudAlmacenes = lazy(() => import('./CrudAlmacenes'));
const CrudUbicaciones = lazy(() => import('./CrudUbicaciones'));
const CrudCatalogos = lazy(() => import('./CrudCatalogos'));
const PanelReportes = lazy(() => import('./PanelReportes'));
const ModuloWhatsApp = lazy(() => import('./ModuloWhatsApp'));
const ModuloEmpresa = lazy(() => import('./ModuloEmpresa'));
const ModuloLimpiezaDatos = lazy(() => import('./ModuloLimpiezaDatos'));
const ModuloSeguridad = lazy(() => import('../seguridad/ModuloSeguridad'));

const CrudUnidades = () => <CrudCatalogos tabFijo="unidades" />;

const MODULOS = {
  divisas: {
    componente: ModuloDivisas,
    titulo: 'Divisas y tasas de cambio',
    descripcion: 'Consulta y actualiza diariamente el dólar, euro, USDT y un monto personalizado.',
    grupo: 'Panel de control',
  },
  productos: {
    componente: ModuloProductos,
    titulo: 'Productos y operaciones',
    descripcion: 'Gestiona productos, combos, inventario y movimientos/kardex desde un solo módulo.',
    grupo: 'Operación',
  },
  compras: {
    componente: ModuloCompras,
    titulo: 'Compras',
    descripcion: 'Registra compras a proveedores, gestiona borradores y procesa recepciones a inventario.',
    grupo: 'Operación',
  },
  pedidos: {
    componente: ModuloPedidos,
    titulo: 'Pedidos',
    descripcion: 'Registra pedidos de clientes, gestiona borradores, procesa salidas de inventario y controla reversiones.',
    grupo: 'Operación',
  },
  deudas: {
    componente: ModuloDeudasCobros,
    titulo: 'Deudas y Cobros',
    descripcion: 'Controla cuentas por cobrar, cuotas de crédito, pagos de contado y cobranzas pendientes.',
    grupo: 'Operación',
  },
  almacenes: {
    componente: CrudAlmacenes,
    titulo: 'Almacenes',
    descripcion: 'Administra los almacenes donde se resguarda la mercancía.',
    grupo: 'Almacén',
  },
  ubicaciones: {
    componente: CrudUbicaciones,
    titulo: 'Ubicaciones físicas',
    descripcion: 'Define pasillos, estantes y zonas para ubicar el inventario con precisión.',
    grupo: 'Almacén',
  },
  clasificacion: {
    componente: CrudClasificacion,
    titulo: 'Categorías y subcategorías',
    descripcion: 'Gestiona categorías y subcategorías desde una sola pantalla con pestañas.',
    grupo: 'Catálogos',
  },
  catalogos: {
    componente: CrudCatalogos,
    titulo: 'Marcas, modelos, colores y tallas/medidas',
    descripcion: 'Gestiona marcas y atributos que definen las variantes de tus productos.',
    grupo: 'Catálogos',
  },
  unidades: {
    componente: CrudUnidades,
    titulo: 'Unidades de medida',
    descripcion: 'Gestiona las unidades usadas por los productos: pieza, docena, paquete, kilogramo, etc.',
    grupo: 'Catálogos',
  },
  reportes: {
    componente: PanelReportes,
    titulo: 'Reportes',
    descripcion: 'Visualiza indicadores clave de inventario, stock y valorización.',
    grupo: 'Análisis',
  },
  empresa: {
    componente: ModuloEmpresa,
    titulo: 'Configuración de empresa',
    descripcion: 'Define la identidad, contacto, logo y parámetros fiscales de la empresa.',
    grupo: 'Sistema',
  },
  whatsapp: {
    componente: ModuloWhatsApp,
    titulo: 'WhatsApp Web',
    descripcion: 'Conecta el servicio WhatsApp y envía mensajes desde la empresa.',
    grupo: 'Sistema',
  },
  limpieza: {
    componente: ModuloLimpiezaDatos,
    titulo: 'Limpiar datos del sistema',
    descripcion: 'Elimina datos operativos y conserva catálogos y configuración base. Solo para superusuarios.',
    grupo: 'Sistema',
  },
  seguridad: {
    componente: ModuloSeguridad,
    titulo: 'Seguridad y Accesos',
    descripcion: 'Usuarios, roles, permisos y protección de claves.',
    grupo: 'Seguridad',
  },
};

const Dashboard = () => {
  const { puede, puedeSeguridad, esSuperusuario } = useAuth();

  const puedeModulo = useCallback((id) => {
    if (id === 'limpieza') return esSuperusuario;
    if (id === 'seguridad') return puedeSeguridad;
    if (id === 'clasificacion') return puede('categorias.ver') || puede('marcas.ver');
    const codigo = ACCESO_MODULO[id];
    if (Array.isArray(codigo)) return codigo.some((c) => puede(c));
    return codigo ? puede(codigo) : true;
  }, [puede, puedeSeguridad, esSuperusuario]);

  const [moduloActivo, setModuloActivo] = useState(() => (
    Object.keys(MODULOS).find((id) => puedeModulo(id)) || ''
  ));
  const empresa = useEmpresa();
  const nombreEmpresa = empresa?.nombre_comercial || empresa?.razon_social || 'Empresa';

  useEffect(() => {
    if (moduloActivo === 'inventario' || moduloActivo === 'movimientos') {
      setModuloActivo('productos');
      return;
    }
    if (!moduloActivo || !puedeModulo(moduloActivo)) {
      const primero = Object.keys(MODULOS).find((id) => puedeModulo(id)) || '';
      if (primero !== moduloActivo) setModuloActivo(primero);
    }
  }, [moduloActivo, puedeModulo]);

  const actual = moduloActivo && puedeModulo(moduloActivo) ? MODULOS[moduloActivo] : null;
  const ComponenteActivo = actual?.componente || null;

  return (
    <AppLayout
      moduloActivo={moduloActivo}
      onSelect={setModuloActivo}
      moduloActual={actual || { titulo: 'Panel administrativo', grupo: nombreEmpresa }}
    >
      {ComponenteActivo ? (
        <div className="space-y-6">
          <section className="min-w-0">
            <Suspense fallback={
              <div className="grid min-h-[40vh] place-items-center rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-sm font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
                Cargando módulo…
              </div>
            }>
              <ComponenteActivo />
            </Suspense>
          </section>
        </div>
      ) : (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/50">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
            <Icono nombre="candado" className="h-7 w-7" />
          </span>
          <h2 className="text-sm font-black text-slate-900 dark:text-white">
            Tu cuenta no tiene módulos habilitados
          </h2>
          <p className="max-w-md text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            Pide a un superusuario que asigne un rol con permisos de acceso. Mientras tanto,
            puedes cambiar tu contraseña desde el menú de tu perfil.
          </p>
        </div>
      )}
    </AppLayout>
  );
};

export default Dashboard;
