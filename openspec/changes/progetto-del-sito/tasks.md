# Tasks

## 1. Il progetto

- [x] 1.1 Crea `web/` dal modello `react-ts` di Vite, senza file dimostrativi, e `pnpm-workspace.yaml`; la pagina mostra "Il sito funziona". Verifica: `pnpm install` e `pnpm --filter web build` riescono dalla radice
- [x] 1.2 Aggiungi alla radice il comando `pnpm sito`. Verifica: il comando stampa l'indirizzo e la pagina si apre

## 2. I controlli

- [x] 2.1 Aggiungi Playwright e una prova che apre la pagina, trova "Il sito funziona" e non vede errori nella console. Verifica: la prova passa, e fallisce se si cambia la frase
- [ ] 2.2 Estendi `pnpm controlla` con stile del codice, costruzione e prove di `web/`. Verifica: il comando passa, e fallisce con una variabile non usata in `web/src`
- [ ] 2.3 Installa Chromium nel controllo `Prodotto` di `.github/workflows/prodotto.yml`. Verifica: `Prodotto` è verde sulla pull request della change
- [ ] 2.4 Aggiorna `README.md`: come avviare il sito, come lanciare i controlli, che cosa fare se la porta è occupata. Verifica: i comandi scritti funzionano in un clone pulito
