import { readFileSync } from 'node:fs'
import { expect, test, type APIRequestContext } from '@playwright/test'
import { avvia, cancellaTutto, compose, ferma, provaAdAvviare, provaSql, sql } from './comandi.ts'

// Gli esempi della specifica "federazioni" che hanno bisogno di un database vero, con lo stesso nome.
// Gli altri sono in servizi/Accessi.Prove/Federazioni.cs.

// Le richieste e le risposte attese si leggono dal contratto, non si riscrivono qui.
const file = new URL('../../contratti/federazioni.json', import.meta.url)
const contratto = JSON.parse(readFileSync(file, 'utf8'))
const federazioni = '/api/accessi/federazioni'

const crea = (request: APIRequestContext, data: { nome: string; indirizzo: string }) =>
  request.post(federazioni, { data })
const leggiElenco = async (request: APIRequestContext) => (await request.get(federazioni)).json()

// Ogni prova comincia senza federazioni, e la prima creata ha di nuovo il numero 1.
test.beforeEach(() => void sql('accessi', 'truncate accessi.federazioni restart identity'))

test('Primo avvio', async ({ request }) => {
  cancellaTutto()

  avvia()

  expect((await request.get(federazioni)).status()).toBe(200)
})

test('Migrazione che non riesce', () => {
  sql('accessi', "insert into accessi.federazioni (nome, indirizzo) values ('Federazione Nuoto', 'nuoto')")
  // La prima istruzione è giusta, la seconda no: non deve restare nemmeno la prima.
  const sbagliata = 'create table a_meta (testo text); alter table non_esiste add nome text;'
  // Il file si scrive solo dentro un container che alla fine sparisce. Serve l'utente root per scriverlo.
  const comando = `echo '${sbagliata}' > Migrazioni/002-sbagliata.sql && dotnet Accessi.dll migra`

  const applica = () => compose('run', '--rm', '--user', 'root', 'accessi-migrazioni', 'bash', '-c', comando)

  expect(applica).toThrow('002-sbagliata.sql: 42P01')
  expect(sql('accessi', 'select nome from accessi.federazioni')).toBe('Federazione Nuoto')
  expect(provaSql('accessi', 'select * from accessi.a_meta').testo).toContain('does not exist')
  expect(sql('accessi', 'select nome from accessi.migrazioni')).toBe('001-federazioni.sql')
})

test("Migrazione che non riesce: l'avvio si ferma", () => {
  compose('stop', 'accessi')
  // Senza questo ricordo la migrazione si ripete, e sbaglia perché la tabella c'è già.
  sql('accessi', 'delete from accessi.migrazioni')

  const { riuscito, testo } = provaAdAvviare()
  const accese = compose('ps', '--services').trim().split('\n')
  // La prova seguente deve trovare la piattaforma accesa.
  sql('accessi', "insert into accessi.migrazioni values ('001-federazioni.sql')")
  avvia()

  expect(riuscito).toBe(false)
  expect(testo).toContain('exit 1')
  expect(accese).not.toContain('accessi')
})

test('Nessuna federazione', async ({ request }) => {
  const { codice, risposta } = contratto['elenco-vuoto']

  const ricevuta = await request.get(federazioni)

  expect(ricevuta.status()).toBe(codice)
  expect(await ricevuta.json()).toEqual(risposta)
})

test('Elenco in ordine', async ({ request }) => {
  const { codice, risposta } = contratto['elenco']
  // "Nuoto" si salva per prima, ma nell'elenco viene dopo.
  sql(
    'accessi',
    `insert into accessi.federazioni (nome, indirizzo)
     values ('Federazione Nuoto', 'nuoto'), ('Federazione Atletica', 'atletica')`,
  )

  const ricevuta = await request.get(federazioni)

  expect(ricevuta.status()).toBe(codice)
  expect(await ricevuta.json()).toEqual(risposta)
})

test('Federazione creata', async ({ request }) => {
  const { richiesta, codice, risposta } = contratto['creata']

  const ricevuta = await crea(request, richiesta)

  expect(ricevuta.status()).toBe(codice)
  expect(await ricevuta.json()).toEqual(risposta)
  expect(await leggiElenco(request)).toEqual([risposta])
})

test('Spazi e maiuscole', async ({ request }) => {
  await crea(request, { nome: ' Federazione Nuoto ', indirizzo: ' Nuoto ' })

  expect(await leggiElenco(request)).toEqual([{ id: 1, nome: 'Federazione Nuoto', indirizzo: 'nuoto' }])
})

test('Valori al limite', async ({ request }) => {
  const nome = 'N'.repeat(100)
  const corto = 'abc'
  const lungo = 'abcdefghijklmnopqrstuvwxyz-123'
  expect(lungo).toHaveLength(30)

  for (const indirizzo of [corto, lungo]) {
    expect((await crea(request, { nome, indirizzo })).status()).toBe(201)
  }

  // Hanno anche lo stesso nome: due federazioni possono averlo.
  expect(await leggiElenco(request)).toEqual([
    { id: 1, nome, indirizzo: corto },
    { id: 2, nome, indirizzo: lungo },
  ])
})

test('Avvio ripetuto', async ({ request }) => {
  const { richiesta, risposta } = contratto['creata']
  await crea(request, richiesta)

  ferma()
  avvia()

  expect(await leggiElenco(request)).toEqual([risposta])
})

test('Indirizzo già usato', async ({ request }) => {
  const { richiesta, codice, risposta } = contratto['indirizzo-usato']
  await crea(request, contratto['creata'].richiesta)

  // Con le maiuscole l'indirizzo è lo stesso.
  for (const indirizzo of [richiesta.indirizzo, 'NUOTO']) {
    const ricevuta = await crea(request, { nome: richiesta.nome, indirizzo })

    expect(ricevuta.status()).toBe(codice)
    // ASP.NET Core aggiunge altre voci, che il contratto non prevede.
    const { title, status, errors } = await ricevuta.json()
    expect({ title, status, errors }).toEqual(risposta)
  }
})

test('Nello stesso momento', async ({ request }) => {
  // Si ripete con indirizzi diversi: una volta sola potrebbe andare bene per caso.
  for (let volta = 1; volta <= 10; volta++) {
    const indirizzo = `nuoto-${volta}`

    const ricevute = await Promise.all([
      crea(request, { nome: 'Federazione Nuoto', indirizzo }),
      crea(request, { nome: 'Nuoto Italia', indirizzo }),
    ])

    expect(ricevute.map((ricevuta) => ricevuta.status()).sort()).toEqual([201, 409])
    const salvate = (await leggiElenco(request)).filter((salvata: any) => salvata.indirizzo === indirizzo)
    expect(salvate).toHaveLength(1)
  }
})

test('Creazione rifiutata', async ({ request }) => {
  await crea(request, contratto['creata'].richiesta)
  const prima = await leggiElenco(request)
  expect(prima).toHaveLength(1)

  for (const nome of ['campi-mancanti', 'campi-sbagliati', 'indirizzo-usato']) {
    expect((await crea(request, contratto[nome].richiesta)).status()).toBe(contratto[nome].codice)
  }

  expect(await leggiElenco(request)).toEqual(prima)
})

test('Database spento: si blocca dopo aver già risposto', async ({ request }) => {
  const { richiesta, codice, risposta } = contratto['dati-non-raggiungibili']
  // Il servizio ha già una connessione aperta quando il database si blocca.
  expect(await leggiElenco(request)).toEqual([])
  // "pause" congela il container: le connessioni restano aperte ma nessuno risponde.
  compose('pause', 'database')

  try {
    for (const ricevuta of [
      await request.get(federazioni, { timeout: 3000 }),
      await request.post(federazioni, { data: richiesta, timeout: 3000 }),
    ]) {
      expect(ricevuta.status()).toBe(codice)
      const { title, status, errors } = await ricevuta.json()
      expect({ title, status, errors }).toEqual(risposta)
    }
  } finally {
    compose('unpause', 'database')
    // Durante la pausa anche il controllo di salute è fallito: si riparte da un database sano.
    compose('restart', 'database')
    compose('up', '--wait', 'database')
  }
})

test('Database spento: la richiesta in corso si annulla', async ({ request }) => {
  const { richiesta, codice } = contratto['dati-non-raggiungibili']
  // Se il database è appena ripartito, la prima richiesta può trovare una connessione vecchia e fallire subito.
  await expect.poll(async () => (await request.get(federazioni)).status()).toBe(200)
  // Per 10 secondi un altro tiene la tabella tutta per sé, e chi vuole scriverci aspetta.
  const blocca = 'begin; lock table accessi.federazioni; select pg_sleep(10)'
  compose('exec', '--detach', 'database', 'psql', '--username', 'postgres', 'piattaforma', '-c', blocca)
  const blocchi = "select count(*) from pg_locks where relation = 'accessi.federazioni'::regclass and granted"
  await expect.poll(() => sql('accessi', blocchi)).toBe('1')
  const salvataggi = () =>
    sql('accessi', "select count(*) from pg_stat_activity where state = 'active' and query like 'insert%'")

  const inviata = crea(request, richiesta)
  await expect.poll(salvataggi).toBe('1')

  expect((await inviata).status()).toBe(codice)
  // Il database non sta più provando a salvare: la federazione non comparirà dopo.
  expect(salvataggi()).toBe('0')
})
