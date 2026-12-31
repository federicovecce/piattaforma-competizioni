import { useEffect, useState } from 'react'
import { chiediAdAccessi, chiediAKeycloak, type Stato } from './stato.ts'

const inAttesa: Record<'accessi' | 'database' | 'keycloak', Stato> = {
  accessi: 'Controllo in corso…',
  database: 'Controllo in corso…',
  keycloak: 'Controllo in corso…',
}

function PaginaStato() {
  const [stati, setStati] = useState(inAttesa)

  // Le due richieste partono insieme. Ognuna aggiorna le proprie parti appena arriva,
  // senza aspettare l'altra e senza toccare le altre parti.
  function controlla() {
    chiediAdAccessi().then((nuovi) => setStati((prima) => ({ ...prima, ...nuovi })))
    chiediAKeycloak().then((nuovi) => setStati((prima) => ({ ...prima, ...nuovi })))
  }

  // Il controllo è in corso finché almeno una parte aspetta la risposta.
  const inCorso = Object.values(stati).includes('Controllo in corso…')

  function controllaDiNuovo() {
    if (inCorso) return
    setStati(inAttesa)
    controlla()
  }

  // Le parentesi quadre vuote dicono a React: solo quando la pagina si apre.
  useEffect(controlla, [])

  return (
    <main>
      <h1>Stato della piattaforma</h1>
      {/* "aria-live": il lettore di schermo annuncia ciò che cambia qui dentro, senza interrompere.
          "aria-atomic": legge la riga intera, quindi anche il nome della parte. */}
      <ul aria-live="polite">
        <li aria-atomic="true">Accessi: {stati.accessi}</li>
        <li aria-atomic="true">Database: {stati.database}</li>
        <li aria-atomic="true">Keycloak: {stati.keycloak}</li>
      </ul>
      {/* "aria-disabled" dice che il pulsante è fermo, ma non lo blocca: lo fa controllaDiNuovo.
          Con "disabled" chi usa la tastiera perderebbe la posizione. */}
      <button type="button" aria-disabled={inCorso} onClick={controllaDiNuovo}>
        Controlla di nuovo
      </button>
    </main>
  )
}

export default PaginaStato
