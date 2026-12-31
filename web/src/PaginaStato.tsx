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

  // Le parentesi quadre vuote dicono a React: solo quando la pagina si apre.
  useEffect(controlla, [])

  return (
    <main>
      <h1>Stato della piattaforma</h1>
      <ul>
        <li>Accessi: {stati.accessi}</li>
        <li>Database: {stati.database}</li>
        <li>Keycloak: {stati.keycloak}</li>
      </ul>
    </main>
  )
}

export default PaginaStato
