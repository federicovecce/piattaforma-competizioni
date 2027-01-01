// Chiede alle parti della piattaforma se funzionano.

export type Stato = 'Controllo in corso…' | 'Funziona' | 'Non risponde' | 'Non si sa'

const ATTESA_MASSIMA = 5000 // millisecondi

// Restituisce il contenuto della risposta. Dà errore se la risposta non arriva in tempo,
// se il codice segnala un guasto o se il contenuto non è JSON.
async function chiedi(indirizzo: string) {
  const risposta = await fetch(indirizzo, {
    signal: AbortSignal.timeout(ATTESA_MASSIMA),
    // Serve lo stato di adesso, non una risposta conservata dal browser.
    cache: 'no-store',
  })
  if (!risposta.ok) throw new Error(`Codice ${risposta.status}`)
  return risposta.json()
}

// Accessi parla di sé e del proprio database.
export async function chiediAdAccessi(): Promise<{ accessi: Stato; database: Stato }> {
  try {
    const { servizio, database } = await chiedi('/api/accessi/stato')
    if (servizio === 'funziona' && database === 'funziona') {
      return { accessi: 'Funziona', database: 'Funziona' }
    }
    if (servizio === 'funziona' && database === 'non risponde') {
      return { accessi: 'Funziona', database: 'Non risponde' }
    }
  } catch {
    // Accessi non ha risposto: vale la riga in fondo, come per una risposta diversa dal previsto.
  }
  return { accessi: 'Non risponde', database: 'Non si sa' }
}

export async function chiediAKeycloak(): Promise<{ keycloak: Stato }> {
  try {
    // Un indirizzo pubblico di Keycloak. "master" è l'area che esiste sempre.
    const { realm } = await chiedi('/keycloak/realms/master')
    if (realm === 'master') return { keycloak: 'Funziona' }
  } catch {
    // Come sopra: vale la riga in fondo.
  }
  return { keycloak: 'Non risponde' }
}
