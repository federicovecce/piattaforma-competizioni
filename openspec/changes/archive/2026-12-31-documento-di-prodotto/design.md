# Design

## Context

Il documento lo leggono due pubblici: chi impara e gli agenti che scrivono le specifiche seguenti. I motivi sono in `proposal.md`, sezione Why.

## Goals / Non-Goals

**Goals:**
- Un solo file che si legge in cinque minuti e a cui le specifiche possono rimandare.

**Non-Goals:**
- Decidere i dettagli di una funzione: li decide la specifica del capitolo che la realizza.

## Decisions

- **Un file Markdown nel repository**, `docs/prodotto.md`, e non un documento esterno: agenti e persone leggono la stessa versione, e ogni modifica passa da una pull request.
- **Una frase di presentazione in cima**, che dice a che cosa serve la piattaforma: la riusa la pagina iniziale. L'alternativa, scriverla di nuovo nella pagina, darebbe due versioni.
- **Tabelle per ruoli e percorso, elenchi per regole ed esclusioni.** Le regole sono numerate, così una specifica può citarne una.

## Risks / Trade-offs

- [Il documento invecchia mentre l'applicazione cresce] → Contiene solo ruoli, percorso, regole ed esclusioni, che cambiano di rado e solo con una decisione dell'autore.
