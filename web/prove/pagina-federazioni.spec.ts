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

// Le risposte finte: una per chi chiede l'elenco, una per chi crea una federazione.
// Dopo una creazione riuscita l'elenco diventa quello del contratto, che contiene "Federazione Nuoto".
async function fingi(page: Page, { elenco = esempio('elenco'), creazione = esempio('creata') }) {
  let risposta = elenco
  await page.route(FEDERAZIONI, async (richiesta) => {
    if (richiesta.request().method() === 'GET') return richiesta.fulfill(risposta)
    if (creazione.status === 201) risposta = esempio('elenco')
    await richiesta.fulfill(creazione)
  })
}

// Scrive nei due campi e preme il pulsante.
async function crea(page: Page, { nome, indirizzo }: { nome: string; indirizzo: string }) {
  await page.getByLabel('Nome').fill(nome)
  await page.getByLabel('Indirizzo web').fill(indirizzo)
  await page.getByRole('button', { name: 'Crea federazione' }).click()
}

// Ferma le creazioni finché la prova non chiama la funzione restituita.
// Così il salvataggio resta in corso.
async function trattieniCreazione(page: Page) {
  let rispondi = () => {}
  const via = new Promise<void>((pronto) => (rispondi = pronto))
  await page.route(FEDERAZIONI, async (richiesta) => {
    if (richiesta.request().method() === 'POST') await via
    await richiesta.fallback()
  })
  return rispondi
}

// Un campo con tutto ciò che gli sta accanto: etichetta, aiuto e messaggio di errore.
function campo(page: Page, etichetta: string) {
  return page.locator('form > div').filter({ has: page.getByLabel(etichetta) })
}

// Ciò che la pagina manda quando crea "Federazione Nuoto".
const nuoto = contratto['creata'].richiesta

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

test('Federazione creata', async ({ page }) => {
  let aperture = 0
  page.on('load', () => aperture++)
  await fingi(page, { elenco: esempio('elenco-vuoto') })
  await page.goto('/federazioni')
  await expect(page.getByText(NESSUNA, { exact: true })).toBeVisible()
  await expect(page.getByText('Un nome breve, per esempio: nuoto', { exact: true })).toBeVisible()

  const creazione = page.waitForRequest((richiesta) => richiesta.method() === 'POST')
  await crea(page, nuoto)

  expect((await creazione).postDataJSON()).toEqual(nuoto)
  await expect(page.getByText('Federazione creata: Federazione Nuoto.', { exact: true })).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveText([
    'Federazione Atletica: atletica',
    'Federazione Nuoto: nuoto',
  ])
  await expect(page.getByLabel('Nome')).toHaveValue('')
  await expect(page.getByLabel('Indirizzo web')).toHaveValue('')
  expect(aperture, 'la pagina non si è ricaricata').toBe(1)
})

// In più rispetto alla specifica: un elenco vecchio non deve coprire quello nuovo.
test('Federazione creata mentre il primo elenco tarda', async ({ page }) => {
  await fingi(page, {})
  // La prima lettura aspetta il via della prova e risponde con l'elenco di prima, vuoto.
  let rispondi = () => {}
  const via = new Promise<void>((pronto) => (rispondi = pronto))
  await page.route(
    FEDERAZIONI,
    async (richiesta) => {
      await via
      await richiesta.fulfill(esempio('elenco-vuoto'))
    },
    { times: 1 },
  )
  await page.goto('/federazioni')
  await crea(page, nuoto)
  await expect(page.getByRole('listitem')).toHaveCount(2)

  const primoElenco = page.waitForEvent('requestfinished')
  rispondi()
  await primoElenco
  // Il tempo di mostrare la risposta appena arrivata, se la pagina la usasse.
  await page.waitForTimeout(200)
  await expect(page.getByRole('listitem')).toHaveCount(2)
})

test('Pulsante premuto due volte', async ({ page }) => {
  let creazioni = 0
  page.on('request', (richiesta) => {
    if (richiesta.method() === 'POST') creazioni++
  })
  await fingi(page, {})
  const rispondi = await trattieniCreazione(page)
  await page.goto('/federazioni')
  const pulsante = page.getByRole('button', { name: 'Crea federazione' })
  await expect(pulsante).toHaveAttribute('aria-disabled', 'false')

  await crea(page, nuoto)
  await expect(pulsante).toHaveAttribute('aria-disabled', 'true')
  await expect(pulsante).toBeFocused()
  // "force": Playwright di solito aspetta che un pulsante con "aria-disabled" torni attivo.
  await pulsante.click({ force: true })
  // Anche Invio in un campo manda il modulo.
  await page.getByLabel('Nome').press('Enter')

  rispondi()
  await expect(page.getByText('Federazione creata: Federazione Nuoto.', { exact: true })).toBeVisible()
  expect(creazioni, 'una sola richiesta').toBe(1)

  // Finito il salvataggio, il pulsante funziona di nuovo.
  await crea(page, nuoto)
  await expect.poll(() => creazioni).toBe(2)
})

test('Campi vuoti', async ({ page }) => {
  await fingi(page, { creazione: esempio('campi-mancanti') })
  await page.goto('/federazioni')
  await expect(page.locator('.errore')).toHaveCount(0)

  const creazione = page.waitForRequest((richiesta) => richiesta.method() === 'POST')
  await page.getByRole('button', { name: 'Crea federazione' }).click()

  // Anche i campi vuoti li controlla il servizio: la pagina li manda come sono.
  expect((await creazione).postDataJSON()).toEqual(contratto['campi-mancanti'].richiesta)
  await expect(campo(page, 'Nome').getByText('Scrivi il nome della federazione.', { exact: true })).toBeVisible()
  await expect(campo(page, 'Indirizzo web').getByText("Scrivi l'indirizzo web.", { exact: true })).toBeVisible()
  await expect(page.locator('.errore')).toHaveCount(2)
  await expect(page.getByLabel('Nome')).toBeFocused()
})

test('Indirizzo già usato', async ({ page }) => {
  await fingi(page, { creazione: esempio('indirizzo-usato') })
  await page.goto('/federazioni')

  const { nome, indirizzo } = contratto['indirizzo-usato'].richiesta
  await crea(page, { nome, indirizzo })

  const messaggio = "Questo indirizzo è già usato da un'altra federazione."
  await expect(campo(page, 'Indirizzo web').getByText(messaggio, { exact: true })).toBeVisible()
  await expect(page.locator('.errore')).toHaveCount(1)
  await expect(page.getByLabel('Nome')).toHaveValue(nome)
  await expect(page.getByLabel('Indirizzo web')).toHaveValue(indirizzo)
  // Il nome va bene: il primo campo da correggere è l'indirizzo.
  await expect(page.getByLabel('Indirizzo web')).toBeFocused()
})

test('Errore corretto', async ({ page }) => {
  await fingi(page, { creazione: esempio('campi-mancanti') })
  await page.goto('/federazioni')
  await page.getByRole('button', { name: 'Crea federazione' }).click()
  await expect(page.locator('.errore')).toHaveCount(2)

  await fingi(page, {})
  await crea(page, nuoto)

  await expect(page.getByText('Federazione creata: Federazione Nuoto.', { exact: true })).toBeVisible()
  await expect(page.locator('.errore')).toHaveCount(0)
})

test('Il servizio non può salvare', async ({ page }) => {
  await fingi(page, { creazione: esempio('dati-non-raggiungibili') })
  await page.goto('/federazioni')
  await crea(page, nuoto)

  const frase = 'Il servizio non riesce a usare i suoi dati. Riprova fra poco.'
  await expect(page.getByText(frase, { exact: true })).toBeVisible()
  await expect(page.getByLabel('Nome')).toHaveValue(nuoto.nome)
  await expect(page.getByLabel('Indirizzo web')).toHaveValue(nuoto.indirizzo)

  // I dati tornano: basta premere di nuovo, senza riscrivere niente.
  await fingi(page, {})
  await page.getByRole('button', { name: 'Crea federazione' }).click()
  await expect(page.getByText('Federazione creata: Federazione Nuoto.', { exact: true })).toBeVisible()
  await expect(page.getByText(frase)).toHaveCount(0)
})

test('Salvataggio senza risposta', async ({ page }) => {
  const frase = "Non so se la federazione è stata salvata. Ricarica la pagina e controlla l'elenco."
  const risposte: Risposta[] = [
    spento,
    paginaDelSito,
    { status: 201, json: null },
    { status: 201, json: { messaggio: 'altro' } },
    { status: 400, json: { messaggio: 'altro' } },
    // Un guasto che il contratto non prevede: il servizio può essersi rotto dopo aver salvato.
    { status: 500, json: { title: 'An error occurred.', status: 500 } },
  ]
  for (const risposta of risposte) {
    await fingi(page, { creazione: risposta })
    await page.goto('/federazioni')
    await crea(page, nuoto)
    await expect(page.getByText(frase, { exact: true })).toBeVisible()
    await expect(page.getByLabel('Nome')).toHaveValue(nuoto.nome)
    await expect(page.getByLabel('Indirizzo web')).toHaveValue(nuoto.indirizzo)
  }

  // La creazione resta senza risposta. L'elenco invece arriva.
  await page.route(FEDERAZIONI, async (richiesta) => {
    if (richiesta.request().method() === 'GET') await richiesta.fallback()
  })
  await page.goto('/federazioni')
  await crea(page, nuoto)
  // Dopo 4 secondi la pagina aspetta ancora, dopo 5 smette.
  await page.waitForTimeout(4000)
  expect(await page.getByText(frase).count()).toBe(0)
  await expect(page.getByText(frase, { exact: true })).toBeVisible({ timeout: 2000 })
  await expect(page.getByLabel('Nome')).toHaveValue(nuoto.nome)
  await expect(page.getByLabel('Indirizzo web')).toHaveValue(nuoto.indirizzo)
})

test('Schermo piccolo', async ({ browser }) => {
  // "isMobile" imita un telefono, che può rimpicciolire la pagina.
  const page = await browser.newPage({ viewport: { width: 360, height: 640 }, isMobile: true })
  const lunga = { id: 1, nome: 'F'.repeat(100), indirizzo: 'f'.repeat(30) }
  // "campi-sbagliati" ha i messaggi più lunghi del contratto.
  await fingi(page, { elenco: { json: [lunga] }, creazione: esempio('campi-sbagliati') })
  await page.goto('/federazioni')
  await crea(page, contratto['campi-sbagliati'].richiesta)
  await expect(page.locator('.errore')).toHaveCount(2)
  await siLeggeTutto(page)

  // Il nome lungo compare anche nel risultato del salvataggio.
  await fingi(page, { creazione: { status: 201, json: lunga } })
  await page.getByRole('button', { name: 'Crea federazione' }).click()
  await expect(page.getByText(`Federazione creata: ${lunga.nome}.`, { exact: true })).toBeVisible()
  await siLeggeTutto(page)
})

// Ogni elemento si vede intero scorrendo solo verso il basso.
async function siLeggeTutto(page: Page) {
  const larghezza = await page.locator('html').evaluate((e) => e.clientWidth)
  expect(larghezza, 'la pagina è larga quanto lo schermo').toBe(360)

  // Se il contenuto è più largo del suo spazio, la pagina scorre di lato o il testo è tagliato.
  for (const elemento of await page.locator('html, h1, li, label, p, button').all()) {
    const avanza = await elemento.evaluate((e) => e.scrollWidth - e.clientWidth)
    // "label" e "p" occupano tutta la riga: se avanzano, sporgono dallo schermo.
    expect(avanza, `"${await elemento.innerText()}" è più largo del suo spazio`).toBe(0)
  }
  // "ratio: 1" chiede che l'elemento sia tutto dentro lo schermo, non solo in parte.
  for (const elemento of await page.locator('h1, li, label, input, form p, button').all()) {
    await elemento.scrollIntoViewIfNeeded()
    await expect(elemento).toBeInViewport({ ratio: 1 })
  }
}

test('Tastiera', async ({ page }) => {
  await fingi(page, { elenco: esempio('elenco-vuoto') })
  await page.goto('/federazioni')
  await expect(page.getByText(NESSUNA, { exact: true })).toBeVisible()

  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Nome')).toBeFocused()
  await page.keyboard.type(nuoto.nome)
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Indirizzo web')).toBeFocused()
  await page.keyboard.type(nuoto.indirizzo)
  const creazione = page.waitForRequest((richiesta) => richiesta.method() === 'POST')
  await page.keyboard.press('Enter')

  expect((await creazione).postDataJSON()).toEqual(nuoto)
  await expect(page.getByText('Federazione creata: Federazione Nuoto.', { exact: true })).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveCount(2)
  // Anche il pulsante si raggiunge con Tab.
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Crea federazione' })).toBeFocused()
})

test('Lettore di schermo', async ({ page }) => {
  // Il browser non ha un lettore di schermo: si controlla ciò che gli serve per leggere la pagina.
  await fingi(page, { creazione: esempio('campi-mancanti') })
  await page.goto('/federazioni')
  const nome = page.getByLabel('Nome')
  const indirizzo = page.getByLabel('Indirizzo web')
  const risultato = page.getByRole('status')
  const aiuto = 'Un nome breve, per esempio: nuoto'
  await expect(nome).toHaveAttribute('aria-invalid', 'false')
  await expect(nome).toHaveAccessibleDescription('')
  await expect(indirizzo).toHaveAttribute('aria-invalid', 'false')
  await expect(indirizzo).toHaveAccessibleDescription(aiuto)
  await expect(risultato).toHaveText('')
  const primaDelSalvataggio = await risultato.elementHandle()

  await page.getByRole('button', { name: 'Crea federazione' }).click()
  await expect(nome).toHaveAttribute('aria-invalid', 'true')
  await expect(nome).toHaveAccessibleDescription('Scrivi il nome della federazione.')
  await expect(indirizzo).toHaveAttribute('aria-invalid', 'true')
  await expect(indirizzo).toHaveAccessibleDescription(`${aiuto} Scrivi l'indirizzo web.`)
  await expect(risultato).toHaveText('Controlla i campi indicati.')

  await fingi(page, {})
  const rispondi = await trattieniCreazione(page)
  await crea(page, nuoto)
  // Durante il salvataggio si svuota: così anche una frase uguale alla precedente è un cambio.
  await expect(risultato).toHaveText('')
  rispondi()
  await expect(risultato).toHaveText('Federazione creata: Federazione Nuoto.')
  await expect(nome).toHaveAttribute('aria-invalid', 'false')
  await expect(indirizzo).toHaveAttribute('aria-invalid', 'false')

  // L'annuncio c'è solo se cambia il testo di un elemento già presente. Uno nuovo può restare muto.
  expect(await risultato.evaluate((e, prima) => e === prima, primaDelSalvataggio)).toBe(true)
})
