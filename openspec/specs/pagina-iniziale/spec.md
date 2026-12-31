# pagina-iniziale Specification

## Purpose

Far capire a chi apre il sito, senza aver fatto l'accesso, che cos'è la piattaforma e a che cosa serve.

## Requirements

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
- **WHEN** una persona apre l'indirizzo iniziale del sito
- **THEN** la pagina non mostra pulsanti o collegamenti verso funzioni che non esistono ancora

### Requirement: Lettura dal telefono
La pagina iniziale SHALL essere leggibile su uno schermo largo 360 pixel senza scorrere in orizzontale.

#### Scenario: Schermo piccolo
- **GIVEN** uno schermo largo 360 pixel
- **WHEN** una persona apre l'indirizzo iniziale del sito
- **THEN** titolo e frase sono visibili per intero
- **AND** la pagina non scorre in orizzontale

### Requirement: Lingua dichiarata
Le pagine del sito SHALL dichiarare la lingua italiana, così che un lettore di schermo le pronunci correttamente.

#### Scenario: Lettore di schermo
- **WHEN** un lettore di schermo apre l'indirizzo iniziale del sito
- **THEN** la pagina risulta in lingua italiana
