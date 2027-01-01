# Proposal

## Why

Servizio e pagina nascono separati e la pagina è provata con risposte finte. Prima di chiudere il capitolo bisogna spegnere davvero le parti e guardare che cosa mostra la pagina.

## What Changes

- Nuove prove aprono `/stato` sulla piattaforma avviata, spengono una parte alla volta e controllano la pagina.
- Il README descrive tutto ciò che c'è alla fine del capitolo: servizio, pagina di stato, memoria necessaria, come spegnere una parte per prova.

**Resta fuori da questa change:** ogni modifica al servizio o alla pagina. Se una prova fallisce, si corregge nella change che ha introdotto il difetto. Restano fuori anche i guasti durante un'operazione (capitolo 2.12).

## Capabilities

### New Capabilities

- `guasti-visibili`: che cosa succede al resto della piattaforma, e che cosa si vede, quando una parte si ferma.

### Modified Capabilities

Nessuna.

## Impact

- File nuovi: `web/prove-insieme/stato.spec.ts`.
- File modificati: `README.md`.
- Dipende da `servizio-accessi` e da `pagina-di-stato`.
