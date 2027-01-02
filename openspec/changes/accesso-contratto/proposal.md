# Proposal

## Why

Nel capitolo 2.4 si entra nel sito con nome utente e password, e solo il Super-Admin crea una federazione. Servizio e pagine lo realizzano agenti diversi: serve prima un accordo su come si chiede "chi sono?", dove si va per entrare e uscire, e che cosa si risponde a chi non può.

## What Changes

- Nasce il contratto dell'accesso: un file con un esempio per ogni richiesta e per ogni risposta possibile.
- Le regole sulla forma degli errori, già usate per il contratto delle federazioni, valgono anche per questo.
- `pnpm controlla` si ferma se nel contratto dell'accesso manca un esempio o se un errore ha una forma diversa.

**Resta fuori da questa change:** Keycloak e la sessione (change `accesso-sessione`), il controllo del ruolo (change `accesso-servizio`), le pagine (change `accesso-pagine`), i ruoli diversi dal Super-Admin (capitolo 2.5).

## Capabilities

### New Capabilities

- `contratto-dell-accesso`: che cosa si dicono le pagine e il servizio su chi è entrato, su come si entra e si esce, e sui rifiuti.

### Modified Capabilities

Nessuna. Il contratto delle federazioni non cambia.

## Impact

- File nuovi: `contratti/accesso.json`, `web/prove/contratto.ts`, `web/prove/contratto-dell-accesso.spec.ts`.
- File modificati: `web/prove/contratto-delle-federazioni.spec.ts`, che usa i controlli spostati in `contratto.ts`.
- Nessuna dipendenza nuova.
- Le altre change leggono il contratto e non lo modificano.
