import { execFileSync } from 'node:child_process'
import { expect, test, type Page } from '@playwright/test'
import { avvia, compose, entraCome, sql } from './comandi.ts'

// Una prova per ogni esempio della specifica "percorso-delle-federazioni", con lo stesso nome.
// Pagina, servizio e database sono veri. I casi con risposte finte sono in web/prove/.

// Ogni prova comincia senza federazioni, con il Super-Admin già entrato.
test.beforeEach(async ({ page }) => {
  sql('accessi', 'truncate accessi.federazioni')
  await entraCome(page.request, 'superadmin')
})

// Anche se una prova fallisce, la seguente trova il database acceso.
test.afterEach(() => void compose('up', '--wait', 'database'))

// Scrive nei due campi e preme il pulsante, come farebbe una persona.
async function crea(page: Page, nome: string, indirizzo: string) {
  await page.getByLabel('Nome').fill(nome)
  await page.getByLabel('Indirizzo web').fill(indirizzo)
  await page.getByRole('button', { name: 'Crea federazione' }).click()
}

// Tutte le righe dell'elenco: se ce n'è una in più o in meno la prova fallisce.
const siLeggeElenco = (page: Page, righe: string[]) => expect(page.getByRole('listitem')).toHaveText(righe)

test('Crea e ritrova', async ({ page }) => {
  await page.goto('/federazioni')
  await crea(page, 'Federazione Nuoto', 'nuoto')
  await expect(page.getByRole('status')).toHaveText('Federazione creata: Federazione Nuoto.')

  await page.reload()

  await siLeggeElenco(page, ['Federazione Nuoto: nuoto'])
})

test('Indirizzo già usato', async ({ page }) => {
  await page.goto('/federazioni')
  await crea(page, 'Federazione Nuoto', 'nuoto')
  await expect(page.getByRole('status')).toHaveText('Federazione creata: Federazione Nuoto.')

  await crea(page, 'Nuoto Due', 'nuoto')

  await expect(page.getByText("Questo indirizzo è già usato da un'altra federazione.")).toBeVisible()
  await page.reload()
  await siLeggeElenco(page, ['Federazione Nuoto: nuoto'])
})

const databaseSpento = 'Il servizio non riesce a usare i suoi dati. Riprova fra poco.'

test('Database spento', async ({ page }) => {
  await page.goto('/federazioni')
  compose('stop', 'database')

  await crea(page, 'Federazione Nuoto', 'nuoto')

  await expect(page.getByRole('status')).toHaveText(databaseSpento)
  await expect(page.getByLabel('Nome')).toHaveValue('Federazione Nuoto')
  await expect(page.getByLabel('Indirizzo web')).toHaveValue('nuoto')
})

test('Il database torna', async ({ page }) => {
  // Il codice e l'ora di avvio del container: se Accessi si riavvia, l'ora cambia.
  const avvio = () => {
    const container = compose('ps', '--quiet', 'accessi').trim()
    return execFileSync('docker', ['inspect', '--format', '{{.Id}} {{.State.StartedAt}}', container]).toString()
  }
  const avvioPrima = avvio()
  await page.goto('/federazioni')
  compose('stop', 'database')
  await crea(page, 'Federazione Nuoto', 'nuoto')
  await expect(page.getByRole('status')).toHaveText(databaseSpento)

  avvia()
  // Una volta sola, e senza riscrivere i campi.
  await page.getByRole('button', { name: 'Crea federazione' }).click()

  await siLeggeElenco(page, ['Federazione Nuoto: nuoto'])
  expect(avvio()).toBe(avvioPrima)
})
