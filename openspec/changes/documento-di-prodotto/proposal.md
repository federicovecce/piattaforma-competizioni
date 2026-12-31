# Proposal

## Why

Prima di costruire serve un accordo su che cosa fa la piattaforma, per chi e che cosa resta fuori. Senza, ogni specifica seguente dovrebbe reinventarlo e gli agenti farebbero ipotesi diverse.

## What Changes

- Nasce `docs/prodotto.md`, al massimo due pagine, con:
  - il problema: oggi le federazioni usano fogli di calcolo e moduli, senza una visione unica;
  - chi usa la piattaforma e che cosa può fare: Super-Admin, amministratore della federazione, organizzatore di gara, responsabile di club, atleta, giudice;
  - il percorso principale, dalla nuova federazione alla classifica;
  - le regole del prodotto già decise;
  - che cosa resta fuori.
- Le regole del prodotto da scrivere:
  - più federazioni usano la stessa piattaforma e nessuna vede i dati delle altre;
  - ogni atleta può avere il suo account, vede le gare in programma, si iscrive e paga da solo, e agisce solo per sé;
  - anche un club può iscrivere i propri atleti;
  - un atleta sta in una sola federazione, con un solo account, e il passaggio a un'altra non è previsto;
  - per un minorenne agisce il tutore.

**Resta fuori da questa change:** qualsiasi codice, le scelte tecniche (stanno in `CLAUDE.md`) e il dettaglio delle funzioni, che nasce nella specifica di ogni capitolo.

## Capabilities

### New Capabilities

Nessuna: è un documento, non cambia il comportamento del sistema (`skip_specs: true`).

### Modified Capabilities

Nessuna.

## Impact

Solo il file nuovo `docs/prodotto.md`.
