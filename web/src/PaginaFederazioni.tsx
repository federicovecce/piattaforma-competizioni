import { useEffect, useState } from 'react'
import { leggiFederazioni, type Federazione } from './federazioni.ts'

function PaginaFederazioni() {
  const [elenco, setElenco] = useState<Federazione[] | 'in attesa' | 'non disponibile'>('in attesa')

  function aggiornaElenco() {
    leggiFederazioni().then(setElenco)
  }

  // Le parentesi quadre vuote dicono a React: solo quando la pagina si apre.
  useEffect(aggiornaElenco, [])

  return (
    <main>
      <h1>Federazioni</h1>
      <Elenco elenco={elenco} />
    </main>
  )
}

function Elenco({ elenco }: { elenco: Federazione[] | 'in attesa' | 'non disponibile' }) {
  if (elenco === 'in attesa') return null
  if (elenco === 'non disponibile') {
    return <p>Non riesco a leggere le federazioni. Ricarica la pagina per riprovare.</p>
  }
  if (elenco.length === 0) return <p>Non c'è ancora nessuna federazione.</p>
  return (
    <ul>
      {elenco.map((federazione) => (
        <li key={federazione.id}>
          {federazione.nome}: {federazione.indirizzo}
        </li>
      ))}
    </ul>
  )
}

export default PaginaFederazioni
