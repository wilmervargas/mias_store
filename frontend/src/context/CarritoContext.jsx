import React, { createContext, useContext, useEffect, useState } from 'react';

const CarritoContext = createContext();

const STORAGE_KEY = 'mias_store_carrito_v1';

const normalizarItem = (item) => {
    if (!item || typeof item !== 'object') return null;
    const id = item.id ?? item.producto_id;
    if (id === undefined || id === null || id === '') return null;
    const cantidad = Math.max(1, Math.trunc(Number(item.cantidad) || 1));
    const precio = Number(item.precio);
    return {
        ...item,
        id,
        cantidad,
        precio: Number.isFinite(precio) ? precio : 0,
        stock: item.stock !== undefined && item.stock !== null ? Number(item.stock) : item.stock,
    };
};

const leerCarrito = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const data = JSON.parse(raw);
        if (!Array.isArray(data)) return [];
        return data.map(normalizarItem).filter(Boolean);
    } catch {
        return [];
    }
};

export const CarritoProvider = ({ children }) => {
    const [carrito, setCarrito] = useState(leerCarrito);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
        } catch {
            // ignorar errores de storage (cuota, modo privado, etc.)
        }
    }, [carrito]);

    // Sincroniza entre pestañas/ventanas.
    useEffect(() => {
        const onStorage = (e) => {
            if (e.key !== STORAGE_KEY) return;
            setCarrito(leerCarrito());
        };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);

    // Añadir producto o incrementar cantidad si ya existe
    const agregarAlCarrito = (producto, cantidad = 1) => {
        const item = normalizarItem({ ...producto, cantidad });
        if (!item) return;
        const maxStock = Number(producto?.stock);
        setCarrito((prev) => {
            const existe = prev.find((p) => p.id === item.id);
            if (existe) {
                return prev.map((p) => {
                    if (p.id !== item.id) return p;
                    const nueva = p.cantidad + item.cantidad;
                    const limite = Number.isFinite(maxStock) && maxStock >= 0 ? maxStock : (Number.isFinite(Number(p.stock)) && Number(p.stock) >= 0 ? Number(p.stock) : nueva);
                    return { ...p, ...item, cantidad: Math.min(nueva, Math.max(limite, p.cantidad)) };
                });
            }
            const limite = Number.isFinite(maxStock) && maxStock >= 0 ? maxStock : item.cantidad;
            return [...prev, { ...item, cantidad: Math.min(item.cantidad, Math.max(limite, 1)) }];
        });
    };

    const actualizarCantidad = (id, cantidad) => {
        setCarrito((prev) => prev.map((item) => {
            if (item.id !== id) return item;
            const maxStock = Number(item.stock);
            const tope = Number.isFinite(maxStock) && maxStock >= 0 ? maxStock : Infinity;
            const nueva = Math.max(1, Math.min(Math.trunc(Number(cantidad) || 1), tope));
            return { ...item, cantidad: nueva };
        }));
    };

    // Eliminar producto por ID
    const eliminarDelCarrito = (id) => {
        setCarrito((prev) => prev.filter((item) => item.id !== id));
    };

    // Vaciar carrito
    const vaciarCarrito = () => setCarrito([]);

    // Cálculos reactivos
    const totalArticulos = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    const totalPrecio = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

    return (
        <CarritoContext.Provider
            value={{
                carrito,
                agregarAlCarrito,
                actualizarCantidad,
                eliminarDelCarrito,
                vaciarCarrito,
                totalArticulos,
                totalPrecio
            }}
        >
            {children}
        </CarritoContext.Provider>
    );
};

export const useCarrito = () => {
    const context = useContext(CarritoContext);
    if (!context) {
        throw new Error('useCarrito debe ser usado dentro de un CarritoProvider');
    }
    return context;
};
