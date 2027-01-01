import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

// Una prova per ogni esempio della specifica "pagina-federazioni", con lo stesso nome.
// Accessi qui non c'è: le sue risposte sono gli esempi del contratto.

const file = new URL('../../contratti/federazioni.json', import.meta.url)
const contratto = JSON.parse(readFileSync(file, 'utf8'))

type Risposta = { status?: number; json?: unknown; body?: string; contentType?: string }

// La risposta di un esempio del contratto.
function esempio(nome: string): Risposta {
  return { status: contratto[nome].codice, json: contratto[nome].risposta }
}

// Se Accessi è spento, risponde Traefik al suo posto con questo codice.
const spento: Risposta = { status: 502, body: 'Bad Gateway' }
// Il sito risponde così, con codice 200, agli indirizzi che non conosce.
const paginaDelSito: Risposta = { body: '<!doctype html><title>Piattaforma</title>', contentType: 'text/html' }

const FEDERAZIONI = '**/api/accessi/federazioni'

// Le risposte finte: una per chi chiede l'elenco.
async function fingi(page: Page, { elenco = esempio('elenco') }) {
  await page.route(FEDERAZIONI, (richiesta) => richiesta.fulfill(elenco))
}

const NESSUNA = "Non c'è ancora nessuna federazione."
const NON_LETTE = 'Non riesco a leggere le federazioni. Ricarica la pagina per riprovare.'

test('Elenco delle federazioni', async ({ page }) => {
  await fingi(page, {})
  await page.goto('/federazioni')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Federazioni')
  await expect(page.getByRole('listitem')).toHaveText([
    'Federazione Atletica: atletica',
    'Federazione Nuoto: nuoto',
  ])

  // L'ordine lo decide il servizio: se cambia nella risposta, cambia nella pagina.
  await fingi(page, { elenco: { json: contratto['elenco'].risposta.toReversed() } })
  await page.goto('/federazioni')
  await expect(page.getByRole('listitem')).toHaveText([
    'Federazione Nuoto: nuoto',
    'Federazione Atletica: atletica',
  ])
})

test('Nessuna federazione', async ({ page }) => {
  await fingi(page, { elenco: esempio('elenco-vuoto') })
  await page.goto('/federazioni')

  await expect(page.getByText(NESSUNA, { exact: true })).toBeVisible()
})

test('Elenco non disponibile', async ({ page }) => {
  const risposte: Risposta[] = [
    esempio('dati-non-raggiungibili'),
    spento,
    // Un errore resta un errore anche se contiene un elenco.
    { status: 500, json: [] },
    paginaDelSito,
    { json: null },
    { json: { messaggio: 'altro' } },
    { json: [{ messaggio: 'altro' }] },
  ]
  for (const risposta of risposte) {
    await fingi(page, { elenco: risposta })
    await page.goto('/federazioni')
    await expect(page.getByText(NON_LETTE, { exact: true })).toBeVisible()
    await expect(page.getByText(NESSUNA)).toHaveCount(0)
  }

  // Una funzione che non fa niente: la richiesta resta senza risposta.
  await page.route(FEDERAZIONI, () => {})
  await page.goto('/federazioni')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Federazioni')
  // Dopo 4 secondi la pagina aspetta ancora, dopo 5 smette.
  await page.waitForTimeout(4000)
  // "count" guarda una volta sola. "toHaveCount" aspetterebbe che la frase sbagliata sparisca.
  expect(await page.getByText(NON_LETTE).count()).toBe(0)
  expect(await page.getByText(NESSUNA).count()).toBe(0)
  await expect(page.getByText(NON_LETTE, { exact: true })).toBeVisible({ timeout: 2000 })
  await expect(page.getByText(NESSUNA)).toHaveCount(0)
})
