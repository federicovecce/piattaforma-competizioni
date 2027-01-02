# Proposal

## Why

Servizio e pagina nascono separati e la pagina è provata con risposte finte. Prima di chiudere il capitolo bisogna creare una federazione dalla pagina e ritrovarla davvero nel database.

## What Changes

- Nuove prove percorrono tutta la strada, dalla pagina al database e ritorno, anche con il database spento.
- Il README descrive la pagina delle federazioni, le migrazioni e ciò che ancora manca.

**Resta fuori da questa change:** ogni modifica al servizio o alla pagina. Se una prova fallisce, si corregge nella change che ha introdotto il difetto.

## Capabilities

### New Capabilities

- `percorso-delle-federazioni`: che cosa succede, dalla pagina al database, quando una persona crea una federazione.

### Modified Capabilities

Nessuna.

## Impact

- File nuovi: `web/prove-insieme/percorso-delle-federazioni.spec.ts`.
- File modificati: `README.md`.
- Dipende da `federazioni-servizio` e da `federazioni-pagine`.
