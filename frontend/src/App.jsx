import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { CarritoProvider } from './context/CarritoContext';
import { TasasProvider } from './context/TasasContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppLayout from './components/layout/AppLayout';
import Tienda from './pages/Tienda';
import MisPedidos from './pages/MisPedidos';
import VendedorPedidos from './pages/VendedorPedidos';

function AppContent() {
  const { esCliente, esVendedor } = useAuth();
  const [vista, setVista] = useState('tienda'); // tienda | cuenta

  const vistaReal = vista === 'cuenta'
    ? (esVendedor ? 'vendedor-pedidos' : (esCliente ? 'mis-pedidos' : 'tienda'))
    : 'tienda';

  return (
    <AppLayout vista={vistaReal} onCambiarVista={setVista}>
      {vistaReal === 'mis-pedidos' && <MisPedidos />}
      {vistaReal === 'vendedor-pedidos' && <VendedorPedidos />}
      {vistaReal === 'tienda' && <Tienda />}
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
