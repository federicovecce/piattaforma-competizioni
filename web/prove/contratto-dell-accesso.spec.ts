import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { cercaSbagliNelContratto, type Contratto } from './contratto.ts'

// Una prova per ogni esempio della specifica "contratto-dell-accesso", con lo stesso nome.
// Qui non si apre nessuna pagina: si controlla un file.

const file = new URL('../../contratti/accesso.json', import.meta.url)
const contratto: Contratto = JSON.parse(readFileSync(file, 'utf8'))

const NOMI = [
  'sessione-super-admin',
  'sessione-senza-ruolo',
  'sessione-assente',
  'entrata',
  'entrata-non-riuscita',
  'uscita',
]

// Le prove qui sotto cercano sempre gli stessi esempi.
function cercaSbagli(contratto: Contratto) {
  return cercaSbagliNelContratto(contratto, NOMI)
}

test("il contratto dell'accesso non ha sbagli", () => {
  expect(cercaSbagli(contratto)).toEqual([])
})

test('Chi è entrato', () => {
  const richiesta = { metodo: 'GET', percorso: '/api/accessi/sessione', codice: 200 }

  expect(contratto['sessione-super-admin']).toEqual({
    ...richiesta,
    risposta: { persona: { nome: 'Ada Prova', ruoli: ['super-admin'] } },
  })
  // Chi non ha un ruolo riceve la stessa forma, con l'elenco vuoto.
  expect(contratto['sessione-senza-ruolo']).toEqual({
    ...richiesta,
    risposta: { persona: { nome: 'Piero Prova', ruoli: [] } },
  })
})

test('Nessuno è entrato', () => {
  expect(contratto['sessione-assente']).toEqual({
    metodo: 'GET',
    percorso: '/api/accessi/sessione',
    codice: 200,
    risposta: { persona: null },
  })
})

test('Entrata e uscita', () => {
  // Il codice 302 manda il browser a un'altra pagina: non c'è una risposta da leggere.
  const entrata = {
    metodo: 'GET',
    percorso: '/api/accessi/entra?ritorno=/federazioni',
    codice: 302,
    risposta: null,
  }

  expect(contratto['entrata']).toEqual(entrata)
  expect(contratto['entrata-non-riuscita']).toEqual({ ...entrata, destinazione: '/accesso-non-riuscito' })
  expect(contratto['uscita']).toEqual({
    metodo: 'POST',
    percorso: '/api/accessi/esci',
    richiesta: null,
    codice: 302,
    risposta: null,
  })
})
