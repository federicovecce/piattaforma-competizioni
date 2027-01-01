// Chiede ad Accessi le federazioni della piattaforma e gli chiede di crearne una.

export type Federazione = { id: number; nome: string; indirizzo: string }

// Il messaggio di ogni campo da correggere. Un campo giusto non c'è.
export type Errori = { nome?: string; indirizzo?: string }

// Come può finire una creazione.
export type Esito =
  | { tipo: 'creata'; federazione: Federazione }
  | { tipo: 'rifiutata'; errori: Errori }
  | { tipo: 'non si sa' }

const FEDERAZIONI = '/api/accessi/federazioni'
const ATTESA_MASSIMA = 5000 // millisecondi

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
function leggiErrori(errors: any): Errori {
  return { nome: errors.nome?.join(' '), indirizzo: errors.indirizzo?.join(' ') }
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
    if ([400, 409].includes(risposta.status) && corpo.errors) {
      return { tipo: 'rifiutata', errori: leggiErrori(corpo.errors) }
    }
  } catch {
    // Come sopra: vale la riga in fondo.
  }
  // La richiesta può essere arrivata lo stesso: non si può dire "non salvata".
  return { tipo: 'non si sa' }
}
