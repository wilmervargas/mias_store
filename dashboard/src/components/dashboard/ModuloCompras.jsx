import { useEffect, useMemo, useState } from 'react';
import Tabs from '../ui/Tabs';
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
      <Tabs tabs={tabs} activa={tab} onChange={setTab} />

      <div>
        {tab === 'compras' && tabs.some((t) => t.id === 'compras') ? <CrudCompras /> : null}
        {tab === 'proveedores' && tabs.some((t) => t.id === 'proveedores') ? <CrudProveedores /> : null}
      </div>
    </div>
  );
};

export default ModuloCompras;
