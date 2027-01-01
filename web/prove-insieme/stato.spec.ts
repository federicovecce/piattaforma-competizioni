import { execFileSync } from 'node:child_process'
import { expect, test, type Page } from '@playwright/test'
import { avvia, compose } from './comandi.ts'

// Una prova per ogni esempio della specifica "guasti-visibili", con lo stesso nome.
// Qui le parti sono vere e si spengono davvero. I casi con risposte finte sono in web/prove/.

// Anche se una prova fallisce, la seguente trova tutto acceso.
// Senza "--build", a differenza di "pnpm avvia": le immagini ci sono già e non si ricostruiscono.
test.afterEach(() => void compose('up', '--wait'))

const accese = () => compose('ps', '--services').trim().split('\n').sort()

// Lo stato scritto accanto a una parte. La pagina può aspettare una risposta fino a 5 secondi.
async function siLegge(page: Page, parte: string, stato: string) {
  await expect(page.getByRole('listitem').filter({ hasText: parte })).toHaveText(`${parte}: ${stato}`, {
    timeout: 10_000,
  })
}

test('Piattaforma appena avviata', async ({ page }) => {
  await page.goto('/stato')

  await siLegge(page, 'Accessi', 'Funziona')
  await siLegge(page, 'Database', 'Funziona')
  await siLegge(page, 'Keycloak', 'Funziona')
})

test('Si spegne il database', async ({ page }) => {
  compose('stop', 'database')
  await page.goto('/stato')

  await siLegge(page, 'Database', 'Non risponde')
  await siLegge(page, 'Accessi', 'Funziona')
  expect(accese()).toEqual(['accessi', 'ingresso', 'keycloak', 'sito'])
})

test('Si spegne Accessi', async ({ page }) => {
  compose('stop', 'accessi')
  await page.goto('/stato')

  await siLegge(page, 'Accessi', 'Non risponde')
  await siLegge(page, 'Database', 'Non si sa')
  await siLegge(page, 'Keycloak', 'Funziona')
  expect(accese()).toEqual(['database', 'ingresso', 'keycloak', 'sito'])
})

test('Si spegne Keycloak', async ({ page }) => {
  compose('stop', 'keycloak')
  await page.goto('/stato')

  await siLegge(page, 'Keycloak', 'Non risponde')
  await siLegge(page, 'Accessi', 'Funziona')
  await siLegge(page, 'Database', 'Funziona')
  expect(accese()).toEqual(['accessi', 'database', 'ingresso', 'sito'])
})

// Preme il pulsante e aspetta la nuova risposta di Accessi: così non si legge lo stato di prima.
async function controllaDiNuovo(page: Page) {
  const risposta = page.waitForResponse('**/api/accessi/stato', { timeout: 10_000 })
  await page.getByRole('button', { name: 'Controlla di nuovo' }).click()
  await risposta
}

test('Il database si riaccende', async ({ page }) => {
  // Il nome e l'ora di avvio dei due container: se uno si riavvia, l'ora cambia.
  const avvii = () => {
    const container = compose('ps', '--quiet', 'accessi', 'keycloak').trim().split('\n')
    return execFileSync('docker', ['inspect', '--format', '{{.Name}} {{.State.StartedAt}}', ...container]).toString()
  }
  const avviiPrima = avvii()
  compose('stop', 'database')
  await page.goto('/stato')
  await siLegge(page, 'Database', 'Non risponde')

  avvia()
  await controllaDiNuovo(page)

  await siLegge(page, 'Accessi', 'Funziona')
  await siLegge(page, 'Database', 'Funziona')
  await siLegge(page, 'Keycloak', 'Funziona')
  expect(avvii()).toBe(avviiPrima)
})

test('Il database è ancora spento', async ({ page }) => {
  compose('stop', 'database')
  await page.goto('/stato')
  await siLegge(page, 'Database', 'Non risponde')

  await controllaDiNuovo(page)

  await siLegge(page, 'Database', 'Non risponde')
})
