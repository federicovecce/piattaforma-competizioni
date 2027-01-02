# Spec Delta

## MODIFIED Requirements

### Requirement: Presentazione della piattaforma
La pagina iniziale SHALL mostrare come titolo principale il nome "Piattaforma competizioni" e, sotto, una frase che dice che serve alle federazioni sportive per gestire atleti, gare e iscrizioni.

#### Scenario: Apertura del sito
- **WHEN** una persona apre l'indirizzo iniziale del sito
- **THEN** vede il titolo "Piattaforma competizioni"
- **AND** sotto il titolo legge una frase che nomina federazioni sportive, atleti, gare e iscrizioni

#### Scenario: Nome nella scheda del browser
- **WHEN** una persona apre l'indirizzo iniziale del sito
- **THEN** la scheda del browser mostra "Piattaforma competizioni"

#### Scenario: Nessuna promessa di funzioni assenti
- **WHEN** chi non è entrato apre l'indirizzo iniziale del sito
- **THEN** l'unico collegamento è "Entra" e non ci sono pulsanti
- **AND** la pagina non mostra pulsanti o collegamenti verso funzioni che non esistono ancora
