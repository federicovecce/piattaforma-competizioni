import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { expect, test, type APIRequestContext, type Page, type Response } from '@playwright/test'
import {
  avvia,
  cancellaTutto,
  compose,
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

// I lasciapassare di Keycloak cominciano tutti così.
const LASCIAPASSARE = 'eyJ'

test('Che cosa riceve il browser', async ({ page }) => {
  const risposte: Response[] = []
  page.on('response', (risposta) => {
    if (risposta.url().includes('/api/accessi/')) risposte.push(risposta)
  })
  await page.goto('/api/accessi/entra?ritorno=/api/accessi/sessione')
  await scriviPassword(page, 'superadmin', passwordDi('superadmin'))
  await expect(page.getByText('Ada Prova')).toBeVisible()

  const cookie = (await page.context().cookies()).find(({ name }) => name === 'accesso')!
  expect(cookie).toMatchObject({ httpOnly: true, sameSite: 'Lax' })
  // Un lasciapassare ha più di mille caratteri: qui non ci sta, nemmeno cifrato.
  expect(cookie.value.length).toBeLessThan(500)
  // L'entrata, il ritorno da Keycloak e la sessione.
  expect(risposte).toHaveLength(3)
  for (const risposta of risposte) expect(JSON.stringify(await risposta.headersArray())).not.toContain(LASCIAPASSARE)
  expect(await risposte[2].text()).not.toContain(LASCIAPASSARE)
})

test('Registro pulito', async ({ page }) => {
  await page.goto('/api/accessi/entra')
  const conferma = page.waitForRequest('**/api/accessi/ritorno?**')
  await scriviPassword(page, 'superadmin', passwordDi('superadmin'))
  const codice = new URL((await conferma).url()).searchParams.get('code')!
  await expect(page).toHaveURL(`${indirizzo}/`)

  const registro = compose('logs', 'accessi')

  expect(registro).toContain('Application started')
  expect(registro).not.toContain(codice)
  expect(registro).not.toContain(LASCIAPASSARE)
})

test('Sito in https', () => {
  // Un altro container chiama Accessi come farebbe Traefik per un sito in https.
  const programma = `
    const intestazioni = { 'X-Forwarded-Proto': 'https' }
    fetch('http://accessi:8080/api/accessi/entra', { redirect: 'manual', headers: intestazioni })
      .then((risposta) => risposta.headers.getSetCookie().forEach((cookie) => console.log(cookie)))`

  const cookie = compose('exec', '-T', 'sito', 'node', '-e', programma).trim().split('\n')

  // I due cookie temporanei dell'entrata. Quello di chi è entrato si prova in EntrataEUscita.cs.
  expect(cookie).toHaveLength(2)
  for (const testo of cookie) expect(testo).toContain('; secure')
})

test('Esci', async ({ page }) => {
  await entraCome(page.request, 'superadmin')
  await page.goto('/stato')
  // Il pulsante del sito arriva con le pagine di "accesso-pagine": qui se ne mette uno uguale nella pagina aperta.
  await page.setContent('<form method="post" action="/api/accessi/esci"><button>Esci</button></form>')

  await page.getByRole('button', { name: 'Esci' }).click()

  await expect(page).toHaveURL(`${indirizzo}/`)
  await siRiconosce(page.request, 'sessione-assente')
  await page.goto('/api/accessi/entra')
  await expect(page.getByRole('textbox', { name: 'Password' })).toBeVisible()
})

test('Cookie copiato', async ({ playwright, request }) => {
  await entraCome(request, 'superadmin')
  const copia = await playwright.request.newContext({ baseURL: indirizzo, storageState: await request.storageState() })
  await siRiconosce(copia, 'sessione-super-admin')

  // Basta la risposta di Accessi, prima ancora di passare da Keycloak.
  const uscita = await request.post('/api/accessi/esci', { maxRedirects: 0 })

  expect(uscita.status()).toBe(contratto['uscita'].codice)
  await siRiconosce(copia, 'sessione-assente')
  await copia.dispose()
})

// Per il browser "127.0.0.1" è un altro sito. Un'altra porta di "localhost" invece è lo stesso sito, e il cookie parte.
for (const nome of ['127.0.0.1', 'localhost']) {
  test(`Modulo su un altro sito: ${nome}`, async ({ page }) => {
    await entraCome(page.request, 'superadmin')
    sql('accessi', 'truncate accessi.federazioni')
    const modulo = (azione: string) =>
      `<form method="post" action="${indirizzo}/api/accessi/${azione}"><button>${azione}</button></form>`
    const altroSito = createServer((_, risposta) => {
      risposta.setHeader('Content-Type', 'text/html').end(modulo('esci') + modulo('federazioni'))
    })
    // Con 0 il sistema sceglie una porta libera.
    await new Promise<void>((pronto) => altroSito.listen(0, pronto))
    const { port } = altroSito.address() as AddressInfo

    try {
      for (const azione of ['esci', 'federazioni']) {
        await page.goto(`http://${nome}:${port}`)
        const risposta = page.waitForResponse(`${indirizzo}/api/accessi/${azione}`)
        await page.getByRole('button', { name: azione }).click()
        expect((await risposta).status()).toBe(contratto['altro-sito'].codice)
      }
    } finally {
      altroSito.close()
    }

    await siRiconosce(page.request, 'sessione-super-admin')
    expect(sql('accessi', 'select count(*) from accessi.federazioni')).toBe('0')
  })
}

test.describe('Con un accesso di 5 secondi', () => {
  test.beforeAll(() => void avvia({ DURATA_ACCESSO: '00:00:05' }))
  test.afterAll(() => void avvia())

  // Chiede ogni secondo chi è entrato: se usare il sito allungasse l'accesso, non scadrebbe mai.
  const scade = (request: APIRequestContext) =>
    expect
      .poll(async () => (await request.get('/api/accessi/sessione')).json(), { intervals: [1000], timeout: 10_000 })
      .toEqual(contratto['sessione-assente'].risposta)

  test('Rinnovo', async ({ page }) => {
    await entraCome(page.request, 'superadmin')
    await siRiconosce(page.request, 'sessione-super-admin')
    await scade(page.request)

    await page.goto('/api/accessi/entra?ritorno=/stato')

    await expect(page).toHaveURL(`${indirizzo}/stato`)
    await siRiconosce(page.request, 'sessione-super-admin')
  })

  test('Scadenza definitiva', async ({ page }) => {
    await entraCome(page.request, 'superadmin')
    // Chiude tutte le sessioni di Keycloak, come succede da solo dopo un'ora senza rinnovi.
    kcadm('create logout-all -r piattaforma')
    await scade(page.request)

    await page.goto('/api/accessi/entra?ritorno=/stato')
    await scriviPassword(page, 'superadmin', passwordDi('superadmin'))

    await expect(page).toHaveURL(`${indirizzo}/stato`)
  })

  // Capita a chi lascia la pagina aperta e preme "Esci" più tardi.
  test('Esci con un accesso scaduto', async ({ page }) => {
    await entraCome(page.request, 'superadmin')
    await siRiconosce(page.request, 'sessione-super-admin')
    await page.goto('/stato')
    await scade(page.request)
    await page.setContent('<form method="post" action="/api/accessi/esci"><button>Esci</button></form>')

    await page.getByRole('button', { name: 'Esci' }).click()
    await expect(page.getByText('Vuoi disconnetterti?')).toBeVisible()
    await page.getByRole('button', { name: 'Disconnessione' }).click()

    await expect(page).toHaveURL(`${indirizzo}/`)
    await page.goto('/api/accessi/entra')
    await expect(page.getByRole('textbox', { name: 'Password' })).toBeVisible()
  })

  test('Ruolo tolto', async ({ request }) => {
    await entraCome(request, 'superadmin')
    await siRiconosce(request, 'sessione-super-admin')
    const ruolo = '-r piattaforma --uusername superadmin --rolename super-admin'
    kcadm(`remove-roles ${ruolo}`)

    try {
      await scade(request)
      await entraCome(request, 'superadmin')
      const { persona } = await (await request.get('/api/accessi/sessione')).json()
      expect(persona).toEqual({ nome: 'Ada Prova', ruoli: [] })
    } finally {
      kcadm(`add-roles ${ruolo}`)
    }
  })
})

test('Accessi si riavvia', async ({ page }) => {
  await entraCome(page.request, 'superadmin')

  compose('restart', 'accessi')
  compose('up', '--wait', 'accessi')

  await siRiconosce(page.request, 'sessione-assente')
  await page.goto('/api/accessi/entra?ritorno=/stato')
  await expect(page).toHaveURL(`${indirizzo}/stato`)
})

test('Keycloak spento', async ({ page, request }) => {
  await entraCome(request, 'superadmin')
  compose('stop', 'keycloak')

  try {
    const inizio = Date.now()
    await page.goto('/api/accessi/entra')

    expect(Date.now() - inizio).toBeLessThan(6000)
    await expect(page).toHaveURL(`${indirizzo}/accesso-non-riuscito`)
    await siRiconosce(request, 'sessione-super-admin')
  } finally {
    compose('up', '--wait', 'keycloak')
  }
})

test('Conferma ripetuta', async ({ page }) => {
  await page.goto('/api/accessi/entra')
  const conferma = page.waitForRequest('**/api/accessi/ritorno?**')
  await scriviPassword(page, 'superadmin', passwordDi('superadmin'))
  const indirizzoDellaConferma = (await conferma).url()
  await expect(page).toHaveURL(`${indirizzo}/`)

  await page.goto(indirizzoDellaConferma)

  await expect(page).toHaveURL(`${indirizzo}/accesso-non-riuscito`)
})

test('Il database torna e si entra', async ({ playwright, request }) => {
  // Entrano in otto nello stesso momento, così Keycloak apre più collegamenti al database.
  const persone = await Promise.all(Array.from({ length: 8 }, () => playwright.request.newContext({ baseURL: indirizzo })))
  await Promise.all(persone.map((persona) => entraCome(persona, 'persona')))
  await Promise.all(persone.map((persona) => persona.dispose()))
  compose('stop', 'database')

  avvia()

  // Un tentativo solo: se Keycloak usasse un collegamento di prima, mostrerebbe un errore.
  const arrivo = await entraCome(request, 'superadmin', '/stato')
  expect(arrivo.url()).toBe(`${indirizzo}/stato`)
})
