# indirizzi-del-sito Specification

## Purpose

Fare in modo che chi segue un indirizzo sbagliato capisca che cosa è successo e possa ripartire dalla pagina iniziale.

## Requirements

### Requirement: Indirizzo inesistente
Il sito SHALL mostrare una pagina "Pagina non trovata" quando l'indirizzo non corrisponde a nessuna pagina, con un collegamento alla pagina iniziale.

#### Scenario: Indirizzo sbagliato
- **WHEN** una persona apre l'indirizzo `/non-esiste`
- **THEN** vede il titolo "Pagina non trovata"
- **AND** non vede il contenuto della pagina iniziale

#### Scenario: Ritorno all'inizio con la tastiera
- **GIVEN** una persona sulla pagina "Pagina non trovata"
- **WHEN** raggiunge il collegamento "Torna alla pagina iniziale" con il tasto Tab e preme Invio
- **THEN** vede il titolo "Piattaforma competizioni"
