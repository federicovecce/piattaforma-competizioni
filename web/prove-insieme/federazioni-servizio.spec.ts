import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { avvia, cancellaTutto, compose, provaAdAvviare, provaSql, sql } from './comandi.ts'

// Gli esempi della specifica "federazioni" che hanno bisogno di un database vero, con lo stesso nome.
// Gli altri sono in servizi/Accessi.Prove/Federazioni.cs.

// Le richieste e le risposte attese si leggono dal contratto, non si riscrivono qui.
const file = new URL('../../contratti/federazioni.json', import.meta.url)
const contratto = JSON.parse(readFileSync(file, 'utf8'))
const federazioni = '/api/accessi/federazioni'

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
