import { expect, test } from '@playwright/test'
import { provaAdAvviareSenza } from './comandi.ts'

// Una prova per ogni esempio della specifica "entrata-e-uscita" che ha bisogno di Keycloak, con lo stesso nome.
// Gli altri sono in servizi/Accessi.Prove/EntrataEUscita.cs.

test('Manca una riga in .env', () => {
  const { riuscito, testo } = provaAdAvviareSenza('PASSWORD_SUPERADMIN')

  expect(riuscito).toBe(false)
  expect(testo).toContain('PASSWORD_SUPERADMIN')
  expect(testo).toContain('aggiungi la riga che manca')
})
