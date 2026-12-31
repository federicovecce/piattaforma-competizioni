import { expect, test } from '@playwright/test'

test('la pagina si apre senza errori', async ({ page }) => {
  // Prima di aprire la pagina ci mettiamo in ascolto degli errori.
  const errori: string[] = []
  page.on('console', (messaggio) => {
    if (messaggio.type() === 'error') errori.push(messaggio.text())
  })
  page.on('pageerror', (errore) => errori.push(errore.message))

  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Piattaforma competizioni', exact: true })).toBeVisible()
  expect(errori).toEqual([])
})
