import { createServer } from 'node:net'
import { expect, test } from '@playwright/test'
import {
  avvia,
  cancellaTutto,
  compose,
  ferma,
  indirizzo,
  provaAdAvviare,
  provaAdAvviareSenzaEnv,
  provaSql,
  sql,
} from './comandi.ts'

// Una prova per ogni esempio della specifica "avvio-della-piattaforma", con lo stesso nome.
// Vanno in ordine: le prime partono da zero, le altre dalla piattaforma accesa.
// Se una fallisce, le seguenti non partono.
test.describe.configure({ mode: 'serial' })

test('Manca il file delle password', () => {
  const { riuscito, testo } = provaAdAvviareSenzaEnv()

  expect(riuscito).toBe(false)
  expect(testo).toContain('Copia .env.example in .env')
  // "ps --all --quiet" elenca i container, anche quelli spenti: non deve essercene nessuno.
  expect(compose('ps', '--all', '--quiet')).toBe('')
})

test('Porta occupata', async () => {
  const porta = new URL(indirizzo).port
  const altroProgramma = createServer()
  await new Promise<void>((pronto) => altroProgramma.listen(Number(porta), '127.0.0.1', pronto))

  const { riuscito, testo } = provaAdAvviare()
  altroProgramma.close()

  expect(riuscito).toBe(false)
  expect(testo).toContain(`:${porta}`)
  cancellaTutto()
})

test('Primo avvio', async ({ page }) => {
  avvia()

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Piattaforma competizioni')
})

test('Keycloak dallo stesso indirizzo', async ({ page }) => {
  await page.goto('/keycloak/admin/')

  await expect(page.getByRole('heading', { name: 'Sign in to your account' })).toBeVisible()
  await expect(page.getByLabel('Username')).toBeVisible()
  // Dopo i vari passaggi l'indirizzo è ancora quello della piattaforma.
  expect(page.url()).toContain(`${indirizzo}/keycloak/`)
})

test('Indirizzo sbagliato', async ({ page }) => {
  await page.goto('/non-esiste')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pagina non trovata')
})

test("Database chiuso verso l'esterno", () => {
  // Le porte aperte sul computer si riconoscono dalla freccia, per esempio "127.0.0.1:8080->80/tcp".
  const porte = compose('ps', '--format', '{{.Ports}}').split(/[\n,]/)
  const aperte = porte.map((porta) => porta.trim()).filter((porta) => porta.includes('->'))

  expect(aperte).toEqual([`127.0.0.1:${new URL(indirizzo).port}->80/tcp`])
})

test('Ognuno nella propria area', () => {
  sql('accessi', 'create table accessi.prova (testo text)')
  sql('accessi', "insert into accessi.prova values ('dato di prova')")

  expect(sql('accessi', 'select testo from accessi.prova')).toBe('dato di prova')
})

test('Area di un altro', () => {
  // Le due tabelle esistono: la prima è di Keycloak, la seconda l'ha creata la prova precedente.
  expect(sql('keycloak', 'select name from keycloak.realm')).toContain('master')
  const vietati = [
    provaSql('accessi', 'select * from keycloak.realm'),
    provaSql('accessi', "update keycloak.realm set name = 'intruso'"),
    provaSql('keycloak', 'select * from accessi.prova'),
    provaSql('keycloak', "insert into accessi.prova values ('intruso')"),
  ]

  for (const { riuscito, testo } of vietati) {
    expect(riuscito).toBe(false)
    expect(testo).toContain('permission denied')
  }
})

test('Spegni e riaccendi', () => {
  sql('accessi', "create table accessi.ricordo as select 'ci sono ancora' as testo")

  ferma()
  avvia()

  expect(sql('accessi', 'select testo from accessi.ricordo')).toBe('ci sono ancora')
})

test('Sito spento', async ({ page }) => {
  ferma()

  await expect(page.goto('/')).rejects.toThrow('ERR_CONNECTION_REFUSED')
  // La prova seguente deve trovare la piattaforma accesa.
  avvia()
})
