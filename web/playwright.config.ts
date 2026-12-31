import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './prove',
  // Un test.only dimenticato salterebbe le altre prove senza dirlo.
  forbidOnly: true,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4173' },
  // Playwright avvia il sito costruito prima delle prove e lo ferma alla fine.
  webServer: {
    command: 'vite preview',
    // Con `port` basta che un programma occupi la porta per fermarsi, anche se non risponde.
    port: 4173,
    reuseExistingServer: false,
    // Vite si chiude da solo, così un secondo lancio subito dopo trova la porta libera.
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
  },
})
