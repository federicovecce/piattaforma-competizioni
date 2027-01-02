import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// La piattaforma accesa con "pnpm avvia".
const piattaforma = 'http://localhost:8080'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Se la porta è occupata Vite si ferma e lo dice, invece di cambiarla in silenzio.
  server: {
    port: 5173,
    strictPort: true,
    // Con "pnpm sito" le richieste alle altre parti passano alla piattaforma accesa.
    proxy: {
      // Accessi deve vedere l'indirizzo del browser, che è questo: dopo l'entrata riporta qui e non sulla 8080.
      '/api': { target: piattaforma, changeOrigin: false },
      '/keycloak': piattaforma,
    },
  },
  // "preview" copierebbe il "proxy" di "server". Nel container non serve: ci pensa Traefik.
  preview: { port: 4173, strictPort: true, proxy: {} },
})
