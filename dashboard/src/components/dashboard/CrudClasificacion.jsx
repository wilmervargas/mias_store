import { useEffect, useMemo, useRef, useState } from 'react';
import Tabs from '../ui/Tabs';
import Boton from '../ui/Boton';
import { useAuth } from '../../context/AuthContext';
import CrudCategorias from './CrudCategorias';
import CrudSubcategorias from './CrudSubcategorias';

const TABS = [
  { id: 'categorias', label: 'Categorías', icono: 'categoria', permiso: 'categorias.ver' },
  { id: 'subcategorias', label: 'Subcategorías', icono: 'categoria', permiso: 'categorias.ver' },
];

const CrudClasificacion = ({ tabInicial = 'categorias' }) => {
  const { puede } = useAuth();
  const tabs = useMemo(() => TABS.filter((t) => !t.permiso || puede(t.permiso)), [puede]);
  const [tab, setTab] = useState(tabInicial);
  const catRef = useRef(null);
  const subRef = useRef(null);

  useEffect(() => {
    if (tabInicial && tabs.some((t) => t.id === tabInicial)) setTab(tabInicial);
  }, [tabInicial, tabs]);

  useEffect(() => {
    if (!tabs.some((t) => t.id === tab)) setTab(tabs[0]?.id || 'categorias');
  }, [tab, tabs]);

  const refActual = tab === 'subcategorias' ? subRef : catRef;
  const labelNuevo = tab === 'subcategorias' ? 'Nueva Subcategoría' : 'Nueva Categoría';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Clasificación</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Gestiona categorías y subcategorías desde una sola pantalla.</p>
        </div>
        <div className="flex items-center gap-2">
          <Boton variante="exito" icono="excel" onClick={() => refActual.current?.exportar('excel')}>Excel</Boton>
          <Boton variante="peligro" icono="pdf" onClick={() => refActual.current?.exportar('pdf')}>PDF</Boton>
          <Boton variante="primario" icono="mas" onClick={() => refActual.current?.abrirCrear()}>{labelNuevo}</Boton>
        </div>
      </div>

      <Tabs tabs={tabs} activa={tab} onChange={setTab} />

      <div>
        {tab === 'categorias' && tabs.some((t) => t.id === 'categorias') ? <CrudCategorias ref={catRef} embebido /> : null}
        {tab === 'subcategorias' && tabs.some((t) => t.id === 'subcategorias') ? <CrudSubcategorias ref={subRef} embebido /> : null}
      </div>
    </div>
  );
};

export default CrudClasificacion;
