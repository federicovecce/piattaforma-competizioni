import { defineConfig } from '@playwright/test'
import { indirizzo } from './prove-insieme/comandi.ts'

// Le prove sulla piattaforma avviata davvero, con tutti i suoi container.
const avvio = 'avvio-della-piattaforma.spec.ts'

export default defineConfig({
  testDir: './prove-insieme',
  forbidOnly: true,
  reporter: 'list',
  use: { baseURL: indirizzo },
  // La piattaforma è una sola: le prove la usano una alla volta.
  workers: 1,
  // Il primo avvio scarica le immagini e può durare qualche minuto.
  timeout: 5 * 60_000,
  // Prima e dopo tutte le prove cancella i container e i dati di prova.
  globalSetup: './prove-insieme/preparazione.ts',
  // Prima si prova l'avvio. Le prove negli altri file trovano la piattaforma accesa.
  projects: [
    { name: 'avvio', testMatch: avvio },
    { name: 'insieme', testIgnore: avvio, dependencies: ['avvio'] },
  ],
})
