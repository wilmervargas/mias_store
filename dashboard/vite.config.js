import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  css: {
    postcss: {},
  },
  // Puerto fijo para el dashboard: la tienda (frontend) usa 5174.
  // strictPort evita que Vite cambie de puerto en silencio y rompa el
  // detector de servicios del panel (EstadoServicios.jsx).
  server: {
    port: 5173,
    strictPort: true,
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
})
