// Chiede ad Accessi le federazioni della piattaforma e gli chiede di crearne una.

export type Federazione = { id: number; nome: string; indirizzo: string }

// Il messaggio di ogni campo da correggere. Un campo giusto non c'è.
export type Errori = { nome?: string; indirizzo?: string }

// Come può finire una creazione.
export type Esito =
  | { tipo: 'creata'; federazione: Federazione }
  | { tipo: 'rifiutata'; motivo: string; errori: Errori }
  | { tipo: 'non si sa' }

const FEDERAZIONI = '/api/accessi/federazioni'
const ATTESA_MASSIMA = 5000 // millisecondi
// Gli errori del contratto. Con un altro codice non ha risposto il servizio, oppure si è rotto a metà.
const RIFIUTI = [400, 409, 503]

// La risposta arriva da fuori: prima di usarla si controlla che sia una federazione.
function eUnaFederazione(valore: any) {
  return (
    typeof valore?.id === 'number' &&
    typeof valore.nome === 'string' &&
    typeof valore.indirizzo === 'string'
  )
}

export async function leggiFederazioni(): Promise<Federazione[] | 'non disponibile'> {
  try {
    const risposta = await fetch(FEDERAZIONI, {
      signal: AbortSignal.timeout(ATTESA_MASSIMA),
      // Serve l'elenco di adesso, non una risposta conservata dal browser.
      cache: 'no-store',
    })
    const elenco = await risposta.json()
    if (risposta.ok && Array.isArray(elenco) && elenco.every(eUnaFederazione)) return elenco
  } catch {
    // Nessuna risposta in tempo, oppure non è JSON: vale la riga in fondo.
  }
  return 'non disponibile'
}

// Per ogni campo il servizio manda un elenco di messaggi.
// "errors" manca quando l'errore non riguarda un campo.
function leggiErrori(errors: any): Errori {
  return { nome: errors?.nome?.join(' '), indirizzo: errors?.indirizzo?.join(' ') }
}

// Manda i campi come sono stati scritti: le regole stanno solo nel servizio.
export async function creaFederazione(nome: string, indirizzo: string): Promise<Esito> {
  try {
    const risposta = await fetch(FEDERAZIONI, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, indirizzo }),
      signal: AbortSignal.timeout(ATTESA_MASSIMA),
    })
    const corpo = await risposta.json()
    if (risposta.status === 201 && eUnaFederazione(corpo)) {
      return { tipo: 'creata', federazione: corpo }
    }
    if (RIFIUTI.includes(risposta.status) && typeof corpo.title === 'string') {
      return { tipo: 'rifiutata', motivo: corpo.title, errori: leggiErrori(corpo.errors) }
    }
  } catch {
    // Come sopra: vale la riga in fondo.
  }
  // La richiesta può essere arrivata lo stesso: non si può dire "non salvata".
  return { tipo: 'non si sa' }
}
