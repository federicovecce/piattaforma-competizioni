import { cancellaTutto } from './comandi.ts'

export default function preparazione() {
  cancellaTutto()
  // Playwright esegue la funzione restituita quando le prove sono finite.
  return cancellaTutto
}
