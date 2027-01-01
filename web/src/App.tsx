import PaginaIniziale from './PaginaIniziale.tsx'
import PaginaNonTrovata from './PaginaNonTrovata.tsx'
import PaginaStato from './PaginaStato.tsx'

function App() {
  // "pathname" è la parte dell'indirizzo dopo il nome del sito: "/" è la pagina iniziale.
  if (window.location.pathname === '/') {
    return <PaginaIniziale />
  }
  if (window.location.pathname === '/stato') {
    return <PaginaStato />
  }
  return <PaginaNonTrovata />
}

export default App
