import { execFileSync } from 'node:child_process'
import { expect, test } from '@playwright/test'
import { compose, sql } from './comandi.ts'

// Gli esempi della specifica "stato-di-accessi" che hanno bisogno di un database vero, con lo stesso nome.
// Gli altri sono in servizi/Accessi.Prove/.
const stato = '/api/accessi/stato'
const tuttoFunziona = '{"servizio":"funziona","database":"funziona"}'
const databaseNonRisponde = '{"servizio":"funziona","database":"non risponde"}'

const spegniDatabase = () => compose('stop', 'database')
const accendiDatabase = () => compose('up', '--wait', 'database')

// Anche se una prova fallisce, la seguente trova il database acceso.
test.afterEach(() => void accendiDatabase())

test('Tutto acceso', async ({ request }) => {
  const risposta = await request.get(stato)

  expect(risposta.status()).toBe(200)
  expect(await risposta.text()).toBe(tuttoFunziona)
})

test('Database spento', async ({ request }) => {
  spegniDatabase()

  const risposta = await request.get(stato, { timeout: 3000 })

  expect(risposta.status()).toBe(200)
  expect(await risposta.text()).toBe(databaseNonRisponde)
})

test('Il database torna', async ({ request }) => {
  // Il servizio scrive questa riga nel registro ogni volta che parte.
  const avvii = () => compose('logs', 'accessi').split('Application started').length - 1
  const avviiPrima = avvii()
  spegniDatabase()
  expect(await (await request.get(stato)).text()).toBe(databaseNonRisponde)

  accendiDatabase()

  expect(await (await request.get(stato)).text()).toBe(tuttoFunziona)
  expect(avvii()).toBe(avviiPrima)
})

test('Un altro database', async ({ request }) => {
  const nome = 'piattaforma-prove-altro-accessi'
  // La stessa stringa di connessione del servizio acceso, con il nome di un altro database.
  const collegamento = compose('exec', '-T', 'accessi', 'printenv', 'ConnectionStrings__Accessi').trim()
  const altroCollegamento = collegamento.replace('Database=piattaforma;', 'Database=altro;')
  compose('exec', '-T', 'database', 'createdb', '--username', 'postgres', 'altro')

  // Un secondo container del servizio, sulla porta 8082, con la stessa immagine e un'altra configurazione.
  const configurazione = `ConnectionStrings__Accessi=${altroCollegamento}`
  try {
    // Se la porta è occupata Docker lascia un container spento: anche quello va tolto.
    compose('run', '--detach', '--name', nome, '--publish', '127.0.0.1:8082:8080', '--env', configurazione, 'accessi')
    await expect(async () => {
      const risposta = await request.get(`http://localhost:8082${stato}`)
      expect(await risposta.text()).toBe(tuttoFunziona)
    }).toPass({ timeout: 30_000 })
    // Il database conferma che la connessione è arrivata a lui.
    expect(sql('accessi', "select distinct usename from pg_stat_activity where datname = 'altro'")).toBe('accessi')
  } finally {
    execFileSync('docker', ['rm', '--force', nome])
  }
})
