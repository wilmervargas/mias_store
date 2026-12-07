import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { CarritoProvider } from './context/CarritoContext';
import { TasasProvider } from './context/TasasContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppLayout from './components/layout/AppLayout';
import NotificacionCliente from './components/NotificacionCliente';
import NotificacionVendedor from './components/NotificacionVendedor';
import Tienda from './pages/Tienda';
import MisPedidos from './pages/MisPedidos';
import VendedorPedidos from './pages/VendedorPedidos';

function AppContent() {
  const { esCliente, esVendedor } = useAuth();
  const [vista, setVista] = useState('tienda'); // tienda | cuenta
  const [cuentaTick, setCuentaTick] = useState(0);

  const cambiarVista = (v) => {
    setVista(v);
    if (v === 'cuenta') setCuentaTick((n) => n + 1);
  };

  const vistaReal = vista === 'cuenta'
    ? (esVendedor ? 'vendedor-pedidos' : (esCliente ? 'mis-pedidos' : 'tienda'))
    : 'tienda';

  return (
    <AppLayout vista={vistaReal} onCambiarVista={cambiarVista}>
      {vistaReal === 'mis-pedidos' && <MisPedidos key={`mis-${cuentaTick}`} />}
      {vistaReal === 'vendedor-pedidos' && <VendedorPedidos key={`ven-${cuentaTick}`} />}
      {vistaReal === 'tienda' && <Tienda />}
      <NotificacionCliente onVerPedidos={() => cambiarVista('cuenta')} />
      <NotificacionVendedor />
    </AppLayout>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <TasasProvider>
        <AuthProvider>
          <CarritoProvider>
            <AppContent />
          </CarritoProvider>
        </AuthProvider>
      </TasasProvider>
    </ThemeProvider>
  );
}
