# Tasks

## 1. La pagina

- [x] 1.1 Crea la pagina `/stato` con le tre parti e il loro stato. Verifica: passano le prove "Tutto funziona", "Database spento", "Keycloak spento", "Accessi spento", "Risposta incomprensibile" e "Risposta che non arriva"
- [x] 1.2 Aggiungi il pulsante "Controlla di nuovo". Verifica: passano le prove "Una parte torna", "Pulsante premuto due volte" e "Tastiera"
- [x] 1.3 Rendi la pagina leggibile a 360 pixel e annuncia i cambi di stato. Verifica: passano le prove "Schermo piccolo" e "Lettore di schermo"

## 2. Lo sviluppo

- [x] 2.1 Inoltra `/api` e `/keycloak` a `http://localhost:8080` quando il sito parte con `pnpm sito`. Verifica: con `pnpm avvia` già lanciato, `http://localhost:5173/stato` mostra "Funziona" accanto a Keycloak
