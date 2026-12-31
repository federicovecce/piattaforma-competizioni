# Proposal

## Why

Chi apre il sito deve capire subito dove si trova. È anche il primo risultato visibile del progetto: una pagina nata da una specifica.

## What Changes

- La pagina iniziale mostra il nome "Piattaforma competizioni" e una frase che dice a che cosa serve.
- Un indirizzo che non esiste mostra una pagina che lo dice e riporta all'inizio.
- Le due pagine si leggono anche dal telefono e si usano da tastiera.
- Il README dice che ci sono la prima pagina e il documento di prodotto.

**Resta fuori da questa change:** l'elenco delle funzioni e dei ruoli, il menu, l'accesso, logo e colori delle federazioni, altre lingue oltre all'italiano.

## Capabilities

### New Capabilities

- `pagina-iniziale`: che cosa vede chi apre il sito senza aver fatto l'accesso.
- `indirizzi-del-sito`: come risponde il sito a un indirizzo che non esiste.

### Modified Capabilities

Nessuna.

## Impact

- Codice: solo `web/src/`, `web/index.html` e `web/prove/`.
- Documenti: `README.md`, solo "Dove siamo" e la tabella delle cartelle.
- Dipende da `progetto-del-sito`, che crea il progetto, e da `documento-di-prodotto`, da cui viene la frase di presentazione.
- Nessuna dipendenza nuova.
