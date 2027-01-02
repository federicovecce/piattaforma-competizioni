# Proposal

## Why

Il controllo del ruolo e le pagine nascono separati, e le pagine sono provate con risposte finte. Prima di chiudere il capitolo bisogna entrare davvero dal sito, con Keycloak, e vedere che cosa succede quando l'accesso scade.

## What Changes

- Nuove prove percorrono tutta la strada in un browser: pagina riservata, Keycloak, ritorno, uscita, scadenza.
- Il README spiega come si entra, le persone di prova, le righe nuove di `.env` e che cosa fare se non si riesce a entrare. Sparisce l'avviso che chiunque può creare una federazione.

**Resta fuori da questa change:** ogni modifica al servizio o alle pagine. Se una prova fallisce, si corregge nella change che ha introdotto il difetto.

## Capabilities

### New Capabilities

- `percorso-dell-accesso`: che cosa succede, dal sito a Keycloak e ritorno, quando una persona entra, lavora, lascia scadere l'accesso ed esce.

### Modified Capabilities

- `percorso-delle-federazioni`: chi crea una federazione è entrato come Super-Admin.

## Impact

- File nuovi: `web/prove-insieme/percorso-dell-accesso.spec.ts`.
- File modificati: `README.md`.
- Dipende da `accesso-servizio` e da `accesso-pagine`.
