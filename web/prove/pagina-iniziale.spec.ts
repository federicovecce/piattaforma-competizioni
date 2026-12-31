import { expect, test } from '@playwright/test'

// Una prova per ogni esempio della specifica "pagina-iniziale", con lo stesso nome.

test('Apertura del sito', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Piattaforma competizioni')
  // "h1 + p" è il paragrafo che viene subito dopo il titolo.
  const frase = page.locator('h1 + p')
  await expect(frase).toBeVisible()
  await expect(frase).toHaveText(
    'La piattaforma aiuta le federazioni sportive a gestire atleti, gare e iscrizioni in un unico posto.',
  )
})

test('Nome nella scheda del browser', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle('Piattaforma competizioni')
})

test('Nessuna promessa di funzioni assenti', async ({ page }) => {
  await page.goto('/')

  // Prima aspettiamo il titolo: su una pagina ancora vuota la prova passerebbe sempre.
  await expect(page.getByRole('heading', { name: 'Piattaforma competizioni' })).toBeVisible()
  await expect(page.getByRole('link')).toHaveCount(0)
  await expect(page.getByRole('button')).toHaveCount(0)
})

test('Lettore di schermo', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('html')).toHaveAttribute('lang', 'it')
})

test('Schermo piccolo', async ({ browser }) => {
  // "isMobile" imita un telefono: una finestra stretta non basta, il telefono può rimpicciolire la pagina.
  const page = await browser.newPage({ viewport: { width: 360, height: 640 }, isMobile: true })
  await page.goto('/')

  // "ratio: 1" chiede che l'elemento sia tutto dentro lo schermo, non solo in parte.
  await expect(page.locator('h1')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('h1 + p')).toBeInViewport({ ratio: 1 })

  // Senza la riga "viewport" di index.html la pagina sarebbe larga 980 pixel, con il testo minuscolo.
  const larghezza = await page.locator('html').evaluate((e) => e.clientWidth)
  expect(larghezza, 'la pagina è larga quanto lo schermo').toBe(360)

  // Se il contenuto è più largo del suo spazio, la pagina scorre di lato o il testo è tagliato.
  for (const elemento of ['html', 'h1', 'p']) {
    const avanza = await page.locator(elemento).evaluate((e) => e.scrollWidth - e.clientWidth)
    expect(avanza, `"${elemento}" è più largo del suo spazio`).toBe(0)
  }
})
