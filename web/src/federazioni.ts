// Chiede ad Accessi le federazioni della piattaforma.

export type Federazione = { id: number; nome: string; indirizzo: string }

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
