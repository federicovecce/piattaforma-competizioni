import { readFileSync } from 'node:fs'
import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import {
  avvia,
  cancellaTutto,
  entraCome,
  ferma,
  indirizzo,
  kcadm,
  passwordDi,
  provaAdAvviareSenza,
  sql,
} from './comandi.ts'

// Una prova per ogni esempio della specifica "entrata-e-uscita" che ha bisogno di Keycloak, con lo stesso nome.
// Gli altri sono in servizi/Accessi.Prove/EntrataEUscita.cs.

// Le risposte attese si leggono dal contratto, non si riscrivono qui.
const file = new URL('../../contratti/accesso.json', import.meta.url)
const contratto = JSON.parse(readFileSync(file, 'utf8'))

// Chiede ad Accessi chi è entrato, e confronta la risposta con un esempio del contratto.
async function siRiconosce(request: APIRequestContext, esempio: string) {
  const ricevuta = await request.get('/api/accessi/sessione')
  expect(ricevuta.status()).toBe(contratto[esempio].codice)
  expect(await ricevuta.json()).toEqual(contratto[esempio].risposta)
}

// Scrive nella pagina di Keycloak, come farebbe una persona.
async function scriviPassword(page: Page, nome: string, password: string) {
  await page.getByLabel('Nome utente').fill(nome)
  await page.getByRole('textbox', { name: 'Password' }).fill(password)
  await page.getByRole('button', { name: 'Accedi' }).click()
}

test('Persone di prova', async ({ page }) => {
  cancellaTutto()
  avvia()

  await page.goto('/api/accessi/entra')
  await scriviPassword(page, 'superadmin', passwordDi('superadmin'))

  await expect(page).toHaveURL(`${indirizzo}/`)
})

test('Dati già presenti', async ({ request }) => {
  // Come chi arriva dal capitolo precedente: i dati ci sono, l'area "piattaforma" no.
  kcadm('delete realms/piattaforma')
  sql('accessi', 'truncate accessi.federazioni')
  sql('accessi', "insert into accessi.federazioni (nome, indirizzo) values ('Federazione Nuoto', 'nuoto')")
  ferma()

  avvia()

  await entraCome(request, 'superadmin')
  expect(sql('accessi', 'select nome from accessi.federazioni')).toBe('Federazione Nuoto')
})

test('Manca una riga in .env', () => {
  const { riuscito, testo } = provaAdAvviareSenza('PASSWORD_SUPERADMIN')

  expect(riuscito).toBe(false)
  expect(testo).toContain('PASSWORD_SUPERADMIN')
  expect(testo).toContain('aggiungi la riga che manca')
})

test('Entra e torna', async ({ page }) => {
  await page.goto('/api/accessi/entra?ritorno=/stato')
  await scriviPassword(page, 'superadmin', passwordDi('superadmin'))

  await expect(page).toHaveURL(`${indirizzo}/stato`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Stato della piattaforma')
})

test('Password sbagliata', async ({ page }) => {
  await page.goto('/api/accessi/entra')
  await scriviPassword(page, 'superadmin', 'sbagliata')

  await expect(page.getByText('Nome utente o password non validi.')).toBeVisible()
  expect(page.url()).toContain(`${indirizzo}/keycloak/`)
  await siRiconosce(page.request, 'sessione-assente')
})

test("Un'altra porta", async ({ playwright, request }) => {
  // Accessi chiede a Keycloak i suoi indirizzi alla prima entrata, e poi li ricorda.
  await entraCome(request, 'superadmin')
  const nuovoIndirizzo = 'http://localhost:8082'
  const altrove = await playwright.request.newContext({ baseURL: nuovoIndirizzo })

  try {
    avvia({ PORTA: '8082' })

    const arrivo = await entraCome(altrove, 'superadmin', '/stato')
    expect(arrivo.url()).toBe(`${nuovoIndirizzo}/stato`)
  } finally {
    await altrove.dispose()
    // La prova seguente deve trovare la piattaforma alla porta di prima.
    avvia()
  }
})

// La terza è scritta "/\example.com": il browser legge la barra rovesciata come una barra.
for (const ritorno of ['https://example.com', '//example.com', '/\\example.com']) {
  test(`Ritorno verso un altro sito: ${ritorno}`, async ({ request }) => {
    const arrivo = await entraCome(request, 'superadmin', ritorno)

    expect(arrivo.url()).toBe(`${indirizzo}/`)
  })
}

test('Super-Admin entrato', async ({ request }) => {
  await entraCome(request, 'superadmin')

  await siRiconosce(request, 'sessione-super-admin')
})

test('Persona senza ruolo', async ({ request }) => {
  await entraCome(request, 'persona')

  await siRiconosce(request, 'sessione-senza-ruolo')
})
