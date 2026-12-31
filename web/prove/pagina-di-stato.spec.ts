import { expect, test, type Page } from '@playwright/test'

// Una prova per ogni esempio della specifica "pagina-di-stato", con lo stesso nome.
// Accessi e Keycloak qui non ci sono: le loro risposte sono finte.

type Risposta = { status?: number; json?: unknown; body?: string; contentType?: string }

const tuttoBene: Risposta = { json: { servizio: 'funziona', database: 'funziona' } }
const senzaDatabase: Risposta = { json: { servizio: 'funziona', database: 'non risponde' } }
const keycloakAcceso: Risposta = { json: { realm: 'master' } }
// Se una parte è spenta, risponde Traefik al suo posto con questo codice.
const spento: Risposta = { status: 502, body: 'Bad Gateway' }

const ACCESSI = '**/api/accessi/stato'
const KEYCLOAK = '**/keycloak/realms/master'

async function fingi(page: Page, { accessi = tuttoBene, keycloak = keycloakAcceso }) {
  await page.route(ACCESSI, (richiesta) => richiesta.fulfill(accessi))
  await page.route(KEYCLOAK, (richiesta) => richiesta.fulfill(keycloak))
}

// Le tre righe dell'elenco, nell'ordine previsto.
async function siLegge(page: Page, accessi: string, database: string, keycloak: string, timeout = 5000) {
  await expect(page.getByRole('listitem')).toHaveText(
    [`Accessi: ${accessi}`, `Database: ${database}`, `Keycloak: ${keycloak}`],
    { timeout },
  )
}

test('Tutto funziona', async ({ page }) => {
  await fingi(page, {})
  await page.goto('/stato')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Stato della piattaforma')
  await siLegge(page, 'Funziona', 'Funziona', 'Funziona')
})

test('Database spento', async ({ page }) => {
  await fingi(page, { accessi: senzaDatabase })
  await page.goto('/stato')

  await siLegge(page, 'Funziona', 'Non risponde', 'Funziona')
})

test('Keycloak spento', async ({ page }) => {
  await fingi(page, { keycloak: spento })
  await page.goto('/stato')

  await siLegge(page, 'Funziona', 'Funziona', 'Non risponde')
})

test('Accessi spento', async ({ page }) => {
  await fingi(page, { accessi: spento })
  await page.goto('/stato')

  await siLegge(page, 'Non risponde', 'Non si sa', 'Funziona')
})

test('Risposta incomprensibile', async ({ page }) => {
  const incomprensibili: Risposta[] = [
    // Il sito risponde così, con codice 200, agli indirizzi che non conosce.
    { body: '<!doctype html><title>Piattaforma competizioni</title>', contentType: 'text/html' },
    { json: { messaggio: 'altro' } },
    { json: { servizio: 'funziona', database: 'altro', realm: 'altro' } },
    { json: null },
  ]
  for (const risposta of incomprensibili) {
    await fingi(page, { accessi: risposta })
    await page.goto('/stato')
    await siLegge(page, 'Non risponde', 'Non si sa', 'Funziona')

    await fingi(page, { keycloak: risposta })
    await page.goto('/stato')
    await siLegge(page, 'Funziona', 'Funziona', 'Non risponde')
  }
})

test('Risposta che non arriva', async ({ page }) => {
  await fingi(page, {})
  // Una funzione che non fa niente: la richiesta resta senza risposta.
  await page.route(KEYCLOAK, () => {})
  await page.goto('/stato')

  await siLegge(page, 'Funziona', 'Funziona', 'Controllo in corso…')
  // Dopo 4 secondi la pagina aspetta ancora, dopo 5 smette.
  await page.waitForTimeout(4000)
  await siLegge(page, 'Funziona', 'Funziona', 'Controllo in corso…')
  await siLegge(page, 'Funziona', 'Funziona', 'Non risponde', 2000)
})

test('Una parte torna', async ({ page }) => {
  await fingi(page, { accessi: senzaDatabase })
  await page.goto('/stato')
  await siLegge(page, 'Funziona', 'Non risponde', 'Funziona')

  await fingi(page, {})
  await page.getByRole('button', { name: 'Controlla di nuovo' }).click()

  await siLegge(page, 'Funziona', 'Funziona', 'Funziona')
})

test('Pulsante premuto due volte', async ({ page }) => {
  let richieste = 0
  page.on('request', (richiesta) => {
    if (/accessi|keycloak/.test(richiesta.url())) richieste++
  })
  await fingi(page, {})
  await page.goto('/stato')
  await siLegge(page, 'Funziona', 'Funziona', 'Funziona')
  expect(richieste, "due richieste all'apertura").toBe(2)

  // Accessi risponde e Keycloak no: il controllo resta in corso.
  await page.route(KEYCLOAK, () => {})
  const pulsante = page.getByRole('button', { name: 'Controlla di nuovo' })
  await pulsante.click()
  await siLegge(page, 'Funziona', 'Funziona', 'Controllo in corso…')
  // "force": Playwright di solito aspetta che un pulsante con "aria-disabled" torni attivo.
  await pulsante.click({ force: true })

  // Un secondo controllo cancellerebbe subito gli stati già arrivati.
  await siLegge(page, 'Funziona', 'Funziona', 'Controllo in corso…')
  await siLegge(page, 'Funziona', 'Funziona', 'Non risponde', 6000)
  expect(richieste, 'altre due per il solo controllo ripetuto').toBe(4)
})

test('Tastiera', async ({ page }) => {
  await fingi(page, { accessi: senzaDatabase })
  await page.goto('/stato')
  await siLegge(page, 'Funziona', 'Non risponde', 'Funziona')
  const pulsante = page.getByRole('button', { name: 'Controlla di nuovo' })

  await page.keyboard.press('Tab')
  await expect(pulsante).toBeFocused()

  // La risposta di Accessi aspetta il via della prova, così si vede il controllo in corso.
  let rispondi = () => {}
  const via = new Promise<void>((pronto) => (rispondi = pronto))
  await page.route(ACCESSI, async (richiesta) => {
    await via
    await richiesta.fulfill(tuttoBene)
  })
  await page.keyboard.press('Enter')
  await siLegge(page, 'Controllo in corso…', 'Controllo in corso…', 'Funziona')
  await expect(pulsante).toBeFocused()

  rispondi()
  await siLegge(page, 'Funziona', 'Funziona', 'Funziona')
  await expect(pulsante).toBeFocused()
})

test('Schermo piccolo', async ({ browser }) => {
  // "isMobile" imita un telefono, che può rimpicciolire la pagina.
  const page = await browser.newPage({ viewport: { width: 360, height: 640 }, isMobile: true })
  await fingi(page, { accessi: spento })
  // Keycloak non risponde subito: si vede anche "Controllo in corso…", lo stato più lungo.
  await page.route(KEYCLOAK, () => {})
  await page.goto('/stato')
  await siLegge(page, 'Non risponde', 'Non si sa', 'Controllo in corso…')

  const larghezza = await page.locator('html').evaluate((e) => e.clientWidth)
  expect(larghezza, 'la pagina è larga quanto lo schermo').toBe(360)

  // "ratio: 1" chiede che l'elemento sia tutto dentro lo schermo, non solo in parte.
  for (const elemento of await page.locator('h1, li, button').all()) {
    await expect(elemento).toBeInViewport({ ratio: 1 })
  }
  // Se il contenuto è più largo del suo spazio, la pagina scorre di lato o il testo è tagliato.
  for (const elemento of await page.locator('html, h1, li, button').all()) {
    const avanza = await elemento.evaluate((e) => e.scrollWidth - e.clientWidth)
    expect(avanza, `"${await elemento.innerText()}" è più largo del suo spazio`).toBe(0)
  }
})

test('Lettore di schermo', async ({ page }) => {
  // Il browser non ha un lettore di schermo: si controlla ciò che gli serve per annunciare i cambi.
  await fingi(page, { accessi: senzaDatabase })
  await page.goto('/stato')
  await siLegge(page, 'Funziona', 'Non risponde', 'Funziona')

  const elenco = page.getByRole('list')
  await expect(elenco).toHaveAttribute('aria-live', 'polite')
  for (const riga of await page.getByRole('listitem').all()) {
    await expect(riga).toHaveAttribute('aria-atomic', 'true')
  }

  // L'annuncio c'è solo se cambia il testo di un elenco già presente. Un elenco nuovo resta muto.
  const primaDelControllo = await elenco.elementHandle()
  await fingi(page, {})
  await page.getByRole('button', { name: 'Controlla di nuovo' }).click()
  await siLegge(page, 'Funziona', 'Funziona', 'Funziona')
  expect(await elenco.evaluate((e, prima) => e === prima, primaDelControllo)).toBe(true)
})
