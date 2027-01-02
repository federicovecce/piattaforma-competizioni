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
  'accesso-mancante',
  'ruolo-mancante',
  'altro-sito',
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

// "toEqual" rifiuta anche le parti in più: se in un rifiuto ci fosse "errors", la prova fallirebbe.

test('Accesso mancante', () => {
  expect(contratto['accesso-mancante']).toEqual({
    metodo: 'GET',
    percorso: '/api/accessi/federazioni',
    codice: 401,
    risposta: { title: 'Per continuare devi entrare.', status: 401 },
  })
})

// La stessa richiesta che crea una federazione, ma rifiutata.
const creazione = {
  metodo: 'POST',
  percorso: '/api/accessi/federazioni',
  richiesta: { nome: 'Federazione Nuoto', indirizzo: 'nuoto' },
}

test('Ruolo mancante', () => {
  expect(contratto['ruolo-mancante']).toEqual({
    ...creazione,
    codice: 403,
    risposta: { title: 'Solo il Super-Admin può farlo.', status: 403 },
  })
})

test('Richiesta da un altro sito', () => {
  expect(contratto['altro-sito']).toEqual({
    ...creazione,
    codice: 403,
    risposta: { title: 'La richiesta non arriva dal nostro sito.', status: 403 },
  })
})

test("Manca un esempio dell'accesso", () => {
  // Si rovina una copia: il contratto vero resta com'è.
  const senzaEsempio = structuredClone(contratto)
  delete senzaEsempio['ruolo-mancante']
  expect(cercaSbagli(senzaEsempio)).toEqual(["ruolo-mancante: manca l'esempio"])
})

test('Rifiuto scritto in un altro modo', () => {
  for (const nome of ['accesso-mancante', 'ruolo-mancante', 'altro-sito']) {
    const { codice } = contratto[nome]

    const senzaTitolo = structuredClone(contratto)
    delete senzaTitolo[nome].risposta.title
    expect(cercaSbagli(senzaTitolo)).toEqual([`${nome}: manca una frase in "title"`])

    const altroStatus = structuredClone(contratto)
    altroStatus[nome].risposta.status = 400
    expect(cercaSbagli(altroStatus)).toEqual([`${nome}: "status" è diverso dal codice ${codice}`])
  }
})
