import { expect, test, type Page } from '@playwright/test'
import { sql } from './comandi.ts'

// Una prova per ogni esempio della specifica "percorso-delle-federazioni", con lo stesso nome.
// Pagina, servizio e database sono veri. I casi con risposte finte sono in web/prove/.

// Ogni prova comincia senza federazioni.
test.beforeEach(() => void sql('accessi', 'truncate accessi.federazioni'))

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
