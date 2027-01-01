# Design

## Context

Il sito sceglie la pagina guardando l'indirizzo, in `App.tsx`. È la prima pagina che chiede dati ad altre parti della piattaforma.

## Goals / Non-Goals

**Goals:**

- Mostrare a chi vede React per la prima volta come una pagina chiede dati e che cosa fa se non arrivano.

**Non-Goals:**

- Una libreria per le richieste o per la navigazione: con due richieste e tre pagine non serve.

## Decisions

- **Due richieste indipendenti con `fetch`:** `/api/accessi/stato` per Accessi e Database, `/keycloak/realms/master` per Keycloak. Alternativa: chiedere tutto ad Accessi. Ma se Accessi fosse spento, non si saprebbe niente neanche di Keycloak.
- **`/keycloak/realms/master`** è un indirizzo pubblico di Keycloak e non contiene segreti. La risposta è valida se il campo `realm` vale `master`.
- **Si controlla il contenuto della risposta, non solo il codice.** Il sito risponde con la pagina iniziale agli indirizzi che non conosce, quindi un codice 200 da solo non basta.
- **Attesa massima di 5 secondi** con `AbortSignal.timeout`: più dei 3 che Accessi può impiegare.
- **Pulsante con `aria-disabled` durante il controllo**, non `disabled`: così chi usa la tastiera non perde la posizione.
- **Elenco con `aria-live="polite"`** per il lettore di schermo.
- **`pnpm sito` inoltra `/api` e `/keycloak` a `http://localhost:8080`**, con l'impostazione `server.proxy` di Vite. Così si modifica la pagina vedendo subito il risultato con le parti vere.
- **Prove con risposte finte** (`page.route` di Playwright), una per ogni esempio e con lo stesso nome.

## Risks / Trade-offs

- [Le risposte finte possono essere diverse da quelle vere] → la change `prova-insieme` ripete i casi principali con le parti vere.
- [Con il database spento Keycloak risponde ancora, anche se nessuno potrebbe entrare] → la pagina mostra "Funziona" per Keycloak e "Non risponde" per il database: dice chi risponde, non che cosa si può fare.
