import { useEffect, useMemo, useState } from 'react';
import Icono from '../ui/Icono';
import { useAuth } from '../../context/AuthContext';
import CrudCompras from './CrudCompras';
import CrudProveedores from './CrudProveedores';

const TABS = [
  { id: 'compras', label: 'Compras', icono: 'compra', permiso: 'compras.ver' },
  { id: 'proveedores', label: 'Proveedores', icono: 'proveedor', permiso: 'proveedores.ver' },
];

const ModuloCompras = ({ tabInicial = 'compras' }) => {
  const { puede } = useAuth();
  const tabs = useMemo(() => TABS.filter((t) => !t.permiso || puede(t.permiso)), [puede]);
  const [tab, setTab] = useState(tabInicial);

  useEffect(() => {
    if (tabInicial && tabs.some((t) => t.id === tabInicial)) setTab(tabInicial);
  }, [tabInicial, tabs]);

  useEffect(() => {
    if (!tabs.some((t) => t.id === tab)) setTab(tabs[0]?.id || 'compras');
  }, [tab, tabs]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              tab === t.id
                ? 'bg-rose-600 text-white shadow-sm shadow-rose-600/20'
                : 'bg-gray-900 text-gray-400 hover:text-white border border-gray-800'
            }`}
          >
            <Icono nombre={t.icono} className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      <div>
        {tab === 'compras' && tabs.some((t) => t.id === 'compras') ? <CrudCompras /> : null}
        {tab === 'proveedores' && tabs.some((t) => t.id === 'proveedores') ? <CrudProveedores /> : null}
      </div>
    </div>
  );
};

export default ModuloCompras;
