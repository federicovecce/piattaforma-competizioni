# Proposal

## Why

Il servizio e la pagina delle federazioni nascono insieme, scritti da agenti diversi. Serve prima un accordo su che cosa si chiede e che cosa si risponde, errori compresi, altrimenti le due parti non si capiscono.

## What Changes

- Nasce il contratto delle federazioni: un file con un esempio per ogni richiesta e per ogni risposta possibile.
- Il contratto stabilisce una volta per tutte com'è fatto un errore. Vale anche per le funzioni dei capitoli seguenti.
- `pnpm controlla` si ferma se nel contratto manca un esempio o se un errore ha una forma diversa.

**Resta fuori da questa change:** il servizio che risponde davvero (change `federazioni-servizio`), la pagina (change `federazioni-pagine`), modificare o cancellare una federazione.

## Capabilities

### New Capabilities

- `contratto-delle-federazioni`: che cosa si dicono la pagina e il servizio quando si leggono o si creano le federazioni.

### Modified Capabilities

Nessuna.

## Impact

- File nuovi: `contratti/federazioni.json`, `web/prove/contratto-delle-federazioni.spec.ts`.
- Nessuna dipendenza nuova.
- `federazioni-servizio` e `federazioni-pagine` leggono il contratto nelle loro prove e non lo modificano.
