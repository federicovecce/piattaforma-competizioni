// I controlli comuni a tutti i contratti della cartella "contratti".

// "richiesta" manca quando non si manda niente, come per leggere l'elenco.
export type Esempio = { metodo: string; percorso: string; richiesta?: unknown; codice: number; risposta: any }
export type Contratto = Record<string, Esempio>

const TITOLO_DEI_CAMPI = 'Controlla i campi indicati.'

// Restituisce una frase per ogni sbaglio, con il nome dell'esempio. Nessuna frase: va tutto bene.
// "nomi" è l'elenco degli esempi che il contratto deve contenere.
export function cercaSbagliNelContratto(contratto: Contratto, nomi: string[]) {
  const sbagli: string[] = []
  for (const nome of nomi) {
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
