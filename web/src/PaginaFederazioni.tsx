import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { creaFederazione, leggiFederazioni, type Federazione } from './federazioni.ts'

function PaginaFederazioni() {
  const [elenco, setElenco] = useState<Federazione[] | 'in attesa' | 'non disponibile'>('in attesa')
  const [nome, setNome] = useState('')
  const [indirizzo, setIndirizzo] = useState('')
  const [inCorso, setInCorso] = useState(false)
  const [risultato, setRisultato] = useState('')
  const ultimaLettura = useRef(0)

  // Se due letture sono in corso insieme vale l'ultima partita: una risposta vecchia,
  // arrivata tardi, farebbe sparire la federazione appena creata.
  async function aggiornaElenco() {
    const questaLettura = ++ultimaLettura.current
    const nuovo = await leggiFederazioni()
    if (questaLettura === ultimaLettura.current) setElenco(nuovo)
  }

  // Le parentesi quadre vuote dicono a React: solo quando la pagina si apre.
  useEffect(() => {
    aggiornaElenco()
  }, [])

  async function crea(evento: SubmitEvent) {
    // Senza questa riga il browser ricaricherebbe la pagina.
    evento.preventDefault()
    if (inCorso) return
    setInCorso(true)
    setRisultato('')

    const esito = await creaFederazione(nome, indirizzo)
    setInCorso(false)
    if (esito.tipo === 'creata') {
      setRisultato(`Federazione creata: ${esito.federazione.nome}.`)
      setNome('')
      setIndirizzo('')
      // L'ordine lo decide il servizio: si rilegge l'elenco invece di aggiungere una riga.
      aggiornaElenco()
    }
  }

  return (
    <main>
      <h1>Federazioni</h1>
      <Elenco elenco={elenco} />
      {/* "noValidate": il browser non aggiunge messaggi suoi, i campi li controlla il servizio. */}
      <form noValidate onSubmit={crea}>
        <label htmlFor="nome">Nome</label>
        <input id="nome" value={nome} onChange={(evento) => setNome(evento.target.value)} />

        <label htmlFor="indirizzo">Indirizzo web</label>
        <input
          id="indirizzo"
          value={indirizzo}
          onChange={(evento) => setIndirizzo(evento.target.value)}
        />
        <p>Un nome breve, per esempio: nuoto</p>

        {/* Come in PaginaStato: "aria-disabled" non blocca il pulsante, lo fa crea. */}
        <button type="submit" aria-disabled={inCorso}>
          Crea federazione
        </button>
      </form>
      <p>{risultato}</p>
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
