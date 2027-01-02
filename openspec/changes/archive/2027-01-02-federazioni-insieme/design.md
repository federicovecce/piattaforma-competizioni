# Design

## Context

`web/prove-insieme/` contiene già le prove sulla piattaforma avviata, che la usano una alla volta. Questa change aggiunge un file di prove e non tocca servizio e pagina.

## Goals / Non-Goals

**Goals:**

- Provare solo ciò che le prove separate non possono vedere: le due parti che si parlano davvero.

**Non-Goals:**

- Ripetere i casi sui singoli campi, già provati nel servizio.

## Decisions

- **Ogni prova parte da un elenco vuoto**, svuotando la tabella nel database delle prove. Così l'ordine delle prove non conta. I dati di chi lavora non si toccano, perché le prove usano container e dati propri.
- **Il database si spegne e si riaccende con gli stessi comandi del README**, `docker compose stop database` e `pnpm avvia`.

## Risks / Trade-offs

- [Le prove sulla piattaforma intera sono lente] → sono solo quattro; il resto si prova senza container.
