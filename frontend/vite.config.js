import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // 👈 Plugin oficial de Tailwind CSS v4
  ],
  css: {
    postcss: {}, // 👈 Blindaje: aísla PostCSS para que no herede la versión vieja de la carpeta superior
  },
  // Puerto fijo para la tienda: el dashboard usa 5173.
  // Así el panel de servicios (BK/DH/FR/WS) puede detectar el frontend
  // sin confundirlo con el propio dashboard.
  server: {
    host: true, // permite abrir desde el celular en la misma red (LAN)
    port: 5174,
    strictPort: true,
  },
  preview: {
    host: true,
    port: 4174,
    strictPort: true,
  },
})
