import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Se la porta è occupata Vite si ferma e lo dice, invece di cambiarla in silenzio.
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
})
