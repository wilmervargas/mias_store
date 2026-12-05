import { useEffect, useMemo, useState } from 'react';
import Tabs from '../ui/Tabs';
import { useAuth } from '../../context/AuthContext';
import CrudPedidos from './CrudPedidos';
import CrudClientes from './CrudClientes';

const TABS = [
  { id: 'pedidos', label: 'Pedidos', icono: 'pedido', permiso: 'pedidos.ver' },
  { id: 'clientes', label: 'Clientes', icono: 'cliente', permiso: 'clientes.ver' },
];

const ModuloPedidos = ({ tabInicial = 'pedidos' }) => {
  const { puede } = useAuth();
  const tabs = useMemo(() => TABS.filter((t) => !t.permiso || puede(t.permiso)), [puede]);
  const [tab, setTab] = useState(tabInicial);

  useEffect(() => {
    if (tabInicial && tabs.some((t) => t.id === tabInicial)) setTab(tabInicial);
  }, [tabInicial, tabs]);

  useEffect(() => {
    if (!tabs.some((t) => t.id === tab)) setTab(tabs[0]?.id || 'pedidos');
  }, [tab, tabs]);

  return (
    <div className="space-y-4">
      <Tabs tabs={tabs} activa={tab} onChange={setTab} />

      <div>
        {tab === 'pedidos' && tabs.some((t) => t.id === 'pedidos') ? <CrudPedidos /> : null}
        {tab === 'clientes' && tabs.some((t) => t.id === 'clientes') ? <CrudClientes /> : null}
      </div>
    </div>
  );
};

export default ModuloPedidos;
