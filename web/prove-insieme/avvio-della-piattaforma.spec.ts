import { createServer } from 'node:net'
import { expect, test } from '@playwright/test'
import { avvia, cancellaTutto, ferma, indirizzo, provaAdAvviare } from './comandi.ts'

// Una prova per ogni esempio della specifica "avvio-della-piattaforma", con lo stesso nome.
// Vanno in ordine: le prime partono da zero, le altre dalla piattaforma accesa.
// Se una fallisce, le seguenti non partono.
test.describe.configure({ mode: 'serial' })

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

test('Indirizzo sbagliato', async ({ page }) => {
  await page.goto('/non-esiste')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pagina non trovata')
})

test('Sito spento', async ({ page }) => {
  ferma()

  await expect(page.goto('/')).rejects.toThrow('ERR_CONNECTION_REFUSED')
  // La prova seguente deve trovare la piattaforma accesa.
  avvia()
})
