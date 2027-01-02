# Proposal

## Why

Accessi sa far entrare e uscire una persona, ma dal sito non c'è modo di chiederglielo. Chi apre la pagina delle federazioni senza poterle gestire deve capire perché, e chi lavora deve sapere con quale nome è entrato.

## What Changes

- La pagina iniziale e `/federazioni` mostrano chi è entrato, con il ruolo e il pulsante "Esci". Se non è entrato nessuno, sulla pagina iniziale c'è il collegamento "Entra".
- `/federazioni` diventa riservata: chi non è entrato passa dall'accesso e poi torna lì, chi non è Super-Admin legge una frase.
- Se l'accesso scade mentre si salva una federazione, la pagina lo dice, conserva ciò che si è scritto e permette di entrare di nuovo senza perderlo.
- Una pagina nuova, `/accesso-non-riuscito`, spiega che non si è entrati e fa riprovare.

**Resta fuori da questa change:** il controllo vero, che sta nel servizio (change `accesso-servizio`), il menu, i componenti e l'aspetto (capitolo 2.6), altre pagine riservate, il nome in `/stato` e in "Pagina non trovata", che restano com'erano.

## Capabilities

### New Capabilities

- `accesso-nelle-pagine`: come il sito mostra chi è entrato, protegge una pagina riservata e spiega un'entrata non riuscita.

### Modified Capabilities

- `pagina-federazioni`: l'elenco è per il Super-Admin, e il salvataggio prevede un accesso scaduto.
- `pagina-iniziale`: compare il collegamento "Entra", o il nome di chi è entrato.

## Impact

- File nuovi: `web/src/accesso.ts`, `web/src/ChiSei.tsx`, `web/src/PaginaAccessoNonRiuscito.tsx`, `web/prove/accesso-nelle-pagine.spec.ts`.
- File modificati: `web/src/App.tsx`, `web/src/PaginaIniziale.tsx`, `web/src/PaginaFederazioni.tsx`, `web/src/federazioni.ts`, `web/src/stile.css`, `web/prove/pagina-federazioni.spec.ts`, `web/prove/pagina-iniziale.spec.ts`, `web/prove/sito.spec.ts`.
- Nessuna libreria nuova.
- Dipende da `accesso-sessione`. Non aspetta `accesso-servizio`.
