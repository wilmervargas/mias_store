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
import Clientes from './pages/Clientes';

function AppContent() {
  const { esCliente, esVendedor } = useAuth();
  const [vista, setVista] = useState('tienda'); // tienda | cuenta
  const [cuentaTick, setCuentaTick] = useState(0);
  const [modoVenta, setModoVenta] = useState(false); // vendedor tomando pedido en tienda
  const [clienteVenta, setClienteVenta] = useState(null);

  const cambiarVista = (v) => {
    setVista(v);
    if (v === 'cuenta' || v === 'clientes') setCuentaTick((n) => n + 1);
  };

  const iniciarVenta = () => {
    setClienteVenta(null);
    setModoVenta(true);
    setVista('tienda');
  };

  const salirModoVenta = () => {
    setModoVenta(false);
    setClienteVenta(null);
  };

  const vistaReal = vista === 'clientes' && esVendedor
    ? 'clientes'
    : vista === 'cuenta'
      ? (esVendedor ? 'vendedor-pedidos' : (esCliente ? 'mis-pedidos' : 'tienda'))
      : 'tienda';

  return (
    <AppLayout vista={vistaReal} onCambiarVista={cambiarVista} modoVenta={modoVenta} clienteVenta={clienteVenta} onClienteVenta={setClienteVenta}>
      {vistaReal === 'mis-pedidos' && <MisPedidos key={`mis-${cuentaTick}`} />}
      {vistaReal === 'vendedor-pedidos' && <VendedorPedidos key={`ven-${cuentaTick}`} onTomarPedido={iniciarVenta} />}
      {vistaReal === 'clientes' && <Clientes key={`cli-${cuentaTick}`} />}
      {vistaReal === 'tienda' && (
        <Tienda
          modoVenta={esVendedor && modoVenta}
          clienteVenta={clienteVenta}
          onClienteVenta={setClienteVenta}
          onSalirModoVenta={salirModoVenta}
          onIrPedidos={() => cambiarVista('cuenta')}
        />
      )}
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
