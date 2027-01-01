import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

// Una prova per ogni esempio della specifica "contratto-delle-federazioni", con lo stesso nome.
// Qui non si apre nessuna pagina: si controlla un file.

// "richiesta" manca quando non si manda niente, come per leggere l'elenco.
type Esempio = { metodo: string; percorso: string; richiesta?: unknown; codice: number; risposta: any }
type Contratto = Record<string, Esempio>

// Il file si legge durante la prova. Con "import" servirebbe anche per costruire il container
// del sito, che contiene solo la cartella "web".
const file = new URL('../../contratti/federazioni.json', import.meta.url)
const contratto: Contratto = JSON.parse(readFileSync(file, 'utf8'))

const NOMI = [
  'elenco',
  'elenco-vuoto',
  'creata',
  'campi-mancanti',
  'campi-sbagliati',
  'indirizzo-usato',
  'richiesta-incomprensibile',
  'dati-non-raggiungibili',
]

const TITOLO_DEI_CAMPI = 'Controlla i campi indicati.'

// Restituisce una frase per ogni sbaglio, con il nome dell'esempio. Nessuna frase: va tutto bene.
function cercaSbagli(contratto: Contratto) {
  const sbagli: string[] = []
  for (const nome of NOMI) {
    const esempio = contratto[nome]
    if (!esempio) {
      sbagli.push(`${nome}: manca l'esempio`)
      continue
    }
    const parti = ['metodo', 'percorso', 'codice', 'risposta']
    if (esempio.metodo === 'POST') parti.push('richiesta')
    for (const parte of parti) {
      if (!(parte in esempio)) sbagli.push(`${nome}: manca "${parte}"`)
    }
    // Da 400 in su il codice indica un errore.
    if (esempio.codice >= 400) {
      for (const sbaglio of cercaSbagliErrore(esempio)) sbagli.push(`${nome}: ${sbaglio}`)
    }
  }
  return sbagli
}

// La forma che ogni risposta di errore deve avere.
function cercaSbagliErrore({ codice, risposta }: Esempio) {
  const sbagli: string[] = []
  if (!risposta?.title) sbagli.push('manca "title"')
  if (risposta?.status !== codice) sbagli.push(`"status" è diverso dal codice ${codice}`)
  if (risposta?.title === TITOLO_DEI_CAMPI && !risposta.errors) sbagli.push('manca "errors"')
  // Ogni campo ha un elenco di messaggi, anche quando il messaggio è uno solo.
  for (const [campo, messaggi] of Object.entries(risposta?.errors ?? {})) {
    if (!Array.isArray(messaggi) || messaggi.length === 0) sbagli.push(`mancano i messaggi di "${campo}"`)
  }
  return sbagli
}

test('il contratto non ha sbagli', () => {
  expect(cercaSbagli(contratto)).toEqual([])
})

test('Federazione creata', () => {
  expect(contratto['creata']).toEqual({
    metodo: 'POST',
    percorso: '/api/accessi/federazioni',
    richiesta: { nome: 'Federazione Nuoto', indirizzo: 'nuoto' },
    codice: 201,
    risposta: { id: 1, nome: 'Federazione Nuoto', indirizzo: 'nuoto' },
  })
})

test('Elenco', () => {
  const { metodo, percorso, codice, risposta } = contratto['elenco']

  expect(`${metodo} ${percorso}`).toBe('GET /api/accessi/federazioni')
  expect(codice).toBe(200)
  // Un elenco vuoto passerebbe il ciclo qui sotto senza controllare niente.
  expect(risposta.length).toBeGreaterThan(0)
  for (const federazione of risposta) {
    expect(federazione).toEqual({
      id: expect.any(Number),
      nome: expect.any(String),
      indirizzo: expect.any(String),
    })
  }
})

test('Manca un esempio', () => {
  // Si rovina una copia: il contratto vero resta com'è.
  const senzaEsempio = structuredClone(contratto)
  delete senzaEsempio['indirizzo-usato']
  expect(cercaSbagli(senzaEsempio)).toEqual(["indirizzo-usato: manca l'esempio"])

  const senzaCodice: any = structuredClone(contratto)
  delete senzaCodice['creata'].codice
  expect(cercaSbagli(senzaCodice)).toEqual(['creata: manca "codice"'])
})

test('Errore in un campo', () => {
  const { codice, risposta } = contratto['indirizzo-usato']

  expect(codice).toBe(409)
  expect(risposta).toEqual({
    title: 'Controlla i campi indicati.',
    status: 409,
    errors: { indirizzo: ["Questo indirizzo è già usato da un'altra federazione."] },
  })
})

test('Errore che non riguarda un campo', () => {
  const { codice, risposta } = contratto['dati-non-raggiungibili']

  expect(codice).toBe(503)
  // "toEqual" rifiuta anche le parti in più: se ci fosse "errors", la prova fallirebbe.
  expect(risposta).toEqual({
    title: 'Il servizio non riesce a usare i suoi dati. Riprova fra poco.',
    status: 503,
  })
})

test('Errore scritto in un altro modo', () => {
  const senzaTitolo = structuredClone(contratto)
  delete senzaTitolo['dati-non-raggiungibili'].risposta.title
  expect(cercaSbagli(senzaTitolo)).toEqual(['dati-non-raggiungibili: manca "title"'])

  const altroStatus = structuredClone(contratto)
  altroStatus['indirizzo-usato'].risposta.status = 400
  expect(cercaSbagli(altroStatus)).toEqual(['indirizzo-usato: "status" è diverso dal codice 409'])

  const senzaCampi = structuredClone(contratto)
  delete senzaCampi['campi-mancanti'].risposta.errors
  expect(cercaSbagli(senzaCampi)).toEqual(['campi-mancanti: manca "errors"'])

  const senzaMessaggi = structuredClone(contratto)
  senzaMessaggi['campi-sbagliati'].risposta.errors.nome = []
  expect(cercaSbagli(senzaMessaggi)).toEqual(['campi-sbagliati: mancano i messaggi di "nome"'])
})
