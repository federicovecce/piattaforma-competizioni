import PaginaIniziale from './PaginaIniziale.tsx'
import PaginaNonTrovata from './PaginaNonTrovata.tsx'

function App() {
  // "pathname" è la parte dell'indirizzo dopo il nome del sito: "/" è la pagina iniziale.
  if (window.location.pathname === '/') {
    return <PaginaIniziale />
  }
  return <PaginaNonTrovata />
}

export default App
