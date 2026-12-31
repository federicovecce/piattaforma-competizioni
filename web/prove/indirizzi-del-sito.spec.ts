import { expect, test } from '@playwright/test'

// Una prova per ogni esempio della specifica "indirizzi-del-sito", con lo stesso nome.

test('Indirizzo sbagliato', async ({ page }) => {
  await page.goto('/non-esiste')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pagina non trovata')
  // Nessuna parte della pagina iniziale: né il nome, né la frase di presentazione.
  await expect(page.getByText('Piattaforma competizioni')).toHaveCount(0)
  await expect(page.getByText('federazioni sportive')).toHaveCount(0)
})

test("Ritorno all'inizio con la tastiera", async ({ page }) => {
  await page.goto('/non-esiste')
  const collegamento = page.getByRole('link', { name: 'Torna alla pagina iniziale', exact: true })
  await expect(collegamento).toBeVisible()

  await page.keyboard.press('Tab')
  await expect(collegamento).toBeFocused()
  await page.keyboard.press('Enter')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Piattaforma competizioni')
})
