import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { creaFederazione, leggiFederazioni, type Errori, type Federazione } from './federazioni.ts'

function PaginaFederazioni() {
  const [elenco, setElenco] = useState<Federazione[] | 'in attesa' | 'non disponibile'>('in attesa')
  const [nome, setNome] = useState('')
  const [indirizzo, setIndirizzo] = useState('')
  const [errori, setErrori] = useState<Errori>({})
  const [inCorso, setInCorso] = useState(false)
  const [risultato, setRisultato] = useState('')
  const ultimaLettura = useRef(0)
  const campoNome = useRef<HTMLInputElement>(null)
  const campoIndirizzo = useRef<HTMLInputElement>(null)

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

  // Quando arrivano degli errori porta la persona sul primo campo da correggere.
  // Succede dopo che React li ha mostrati, così il messaggio è già accanto al campo.
  useEffect(() => {
    if (errori.nome) campoNome.current?.focus()
    else if (errori.indirizzo) campoIndirizzo.current?.focus()
  }, [errori])

  async function crea(evento: SubmitEvent) {
    // Senza questa riga il browser ricaricherebbe la pagina.
    evento.preventDefault()
    if (inCorso) return
    setInCorso(true)
    setRisultato('')
    setErrori({})

    const esito = await creaFederazione(nome, indirizzo)
    setInCorso(false)
    if (esito.tipo === 'creata') {
      setRisultato(`Federazione creata: ${esito.federazione.nome}.`)
      setNome('')
      setIndirizzo('')
      // L'ordine lo decide il servizio: si rilegge l'elenco invece di aggiungere una riga.
      aggiornaElenco()
    }
    if (esito.tipo === 'rifiutata') {
      setRisultato(esito.motivo)
      setErrori(esito.errori)
    }
    if (esito.tipo === 'non si sa') {
      setRisultato(
        "Non so se la federazione è stata salvata. Ricarica la pagina e controlla l'elenco.",
      )
    }
  }

  return (
    <main>
      <h1>Federazioni</h1>
      <Elenco elenco={elenco} />
      {/* "noValidate": il browser non aggiunge messaggi suoi, i campi li controlla il servizio. */}
      <form noValidate onSubmit={crea}>
        <div>
          <label htmlFor="nome">Nome</label>
          <input
            id="nome"
            ref={campoNome}
            value={nome}
            onChange={(evento) => setNome(evento.target.value)}
          />
          {errori.nome && <p className="errore">{errori.nome}</p>}
        </div>

        <div>
          <label htmlFor="indirizzo">Indirizzo web</label>
          <input
            id="indirizzo"
            ref={campoIndirizzo}
            value={indirizzo}
            onChange={(evento) => setIndirizzo(evento.target.value)}
          />
          <p>Un nome breve, per esempio: nuoto</p>
          {errori.indirizzo && <p className="errore">{errori.indirizzo}</p>}
        </div>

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
