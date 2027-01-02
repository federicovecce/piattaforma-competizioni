# Proposal

## Why

Una federazione si deve poter creare dal sito, senza scrivere richieste a mano. Chi sbaglia un campo deve capire subito quale e perché.

## What Changes

- Nasce la pagina `/federazioni`, con l'elenco delle federazioni e un modulo per crearne una.
- Gli errori del servizio compaiono accanto al campo che riguardano, e ciò che la persona ha scritto resta.
- Se il servizio non risponde, la pagina lo dice invece di restare ferma.

**Resta fuori da questa change:** il servizio (change `federazioni-servizio`), i collegamenti dalla pagina iniziale e il menu (capitolo 2.6: per ora la pagina si apre dal suo indirizzo), modificare o cancellare una federazione, chi può aprire la pagina (capitolo 2.4), l'aspetto definitivo (capitolo 2.6).

## Capabilities

### New Capabilities

- `pagina-federazioni`: che cosa si vede e che cosa si può fare nella pagina delle federazioni.

### Modified Capabilities

Nessuna.

## Impact

- File nuovi: `web/src/PaginaFederazioni.tsx`, `web/src/federazioni.ts`, `web/prove/pagina-federazioni.spec.ts`.
- File modificati: `web/src/App.tsx`, `web/src/stile.css`.
- Nessuna libreria nuova.
- Dipende da `federazioni-contratto`. Non aspetta il servizio: le prove usano le risposte del contratto.
