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
    if (!contratto[nome]) sbagli.push(`${nome}: manca l'esempio`)
  }
  // Si controllano tutti gli esempi del file, anche quelli aggiunti dopo.
  for (const [nome, esempio] of Object.entries(contratto)) {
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

// Un testo vuoto o di soli spazi non dice niente a chi legge.
function haTesto(valore: unknown) {
  return typeof valore === 'string' && valore.trim() !== ''
}

// La forma che ogni risposta di errore deve avere.
function cercaSbagliErrore({ codice, risposta }: Esempio) {
  const sbagli: string[] = []
  if (!haTesto(risposta?.title)) sbagli.push('manca una frase in "title"')
  if (risposta?.status !== codice) sbagli.push(`"status" è diverso dal codice ${codice}`)

  // "errors" c'è solo se l'errore riguarda dei campi, e allora ne nomina almeno uno.
  const campi = Object.entries(risposta?.errors ?? {})
  const riguardaCampi = risposta?.title === TITOLO_DEI_CAMPI || risposta?.errors !== undefined
  if (riguardaCampi && campi.length === 0) sbagli.push('mancano i campi in "errors"')
  // Ogni campo ha un elenco di messaggi, anche quando il messaggio è uno solo.
  for (const [campo, messaggi] of campi) {
    if (!Array.isArray(messaggi) || messaggi.length === 0 || !messaggi.every(haTesto)) {
      sbagli.push(`mancano i messaggi di "${campo}"`)
    }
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
  // Ogni volta si rovina una copia nuova, in un punto solo.
  const senzaTitolo = structuredClone(contratto)
  delete senzaTitolo['dati-non-raggiungibili'].risposta.title
  expect(cercaSbagli(senzaTitolo)).toEqual(['dati-non-raggiungibili: manca una frase in "title"'])

  for (const title of ['', '   ', 5]) {
    const altroTitolo = structuredClone(contratto)
    altroTitolo['dati-non-raggiungibili'].risposta.title = title
    expect(cercaSbagli(altroTitolo)).toEqual(['dati-non-raggiungibili: manca una frase in "title"'])
  }

  const altroStatus = structuredClone(contratto)
  altroStatus['indirizzo-usato'].risposta.status = 400
  expect(cercaSbagli(altroStatus)).toEqual(['indirizzo-usato: "status" è diverso dal codice 409'])
})

test('Errore in un campo senza campi o messaggi', () => {
  const senzaErrors = structuredClone(contratto)
  delete senzaErrors['campi-mancanti'].risposta.errors
  expect(cercaSbagli(senzaErrors)).toEqual(['campi-mancanti: mancano i campi in "errors"'])

  // Con un altro titolo, "errors" vuoto resta uno sbaglio.
  for (const nome of ['campi-mancanti', 'dati-non-raggiungibili']) {
    const senzaCampi = structuredClone(contratto)
    senzaCampi[nome].risposta.errors = {}
    expect(cercaSbagli(senzaCampi)).toEqual([`${nome}: mancano i campi in "errors"`])
  }

  for (const messaggi of [[], [''], ['   '], 'Un testo fuori da un elenco']) {
    const senzaMessaggi = structuredClone(contratto)
    senzaMessaggi['campi-sbagliati'].risposta.errors.nome = messaggi
    expect(cercaSbagli(senzaMessaggi)).toEqual(['campi-sbagliati: mancano i messaggi di "nome"'])
  }
})

test('Errore in un esempio aggiunto dopo', () => {
  const conUnoInPiu = structuredClone(contratto)
  conUnoInPiu['nuovo'] = { metodo: 'GET', percorso: '/api/accessi/federazioni', codice: 500, risposta: { status: 500 } }
  expect(cercaSbagli(conUnoInPiu)).toEqual(['nuovo: manca una frase in "title"'])
})
