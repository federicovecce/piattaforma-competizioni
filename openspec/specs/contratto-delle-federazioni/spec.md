# contratto-delle-federazioni Specification

## Purpose

Stabilire in un solo posto che cosa si dicono la pagina e il servizio sulle federazioni, così che le due parti possano nascere separate e funzionare insieme.

## Requirements

### Requirement: Un esempio per ogni risposta
Il contratto `contratti/federazioni.json` SHALL contenere un esempio per ognuno di questi casi: elenco, elenco vuoto, federazione creata, campi mancanti, campi sbagliati, indirizzo già usato, richiesta incomprensibile, dati non raggiungibili. Ogni esempio SHALL dire richiesta, codice e risposta.

#### Scenario: Federazione creata
- **WHEN** una persona apre il contratto e cerca la federazione creata
- **THEN** legge una richiesta `POST /api/accessi/federazioni` con `nome` e `indirizzo`
- **AND** legge il codice 201 e una risposta con `id`, `nome` e `indirizzo`

#### Scenario: Elenco
- **WHEN** una persona apre il contratto e cerca l'elenco
- **THEN** legge una richiesta `GET /api/accessi/federazioni`
- **AND** legge il codice 200 e un elenco di federazioni, ognuna con `id`, `nome` e `indirizzo`

#### Scenario: Manca un esempio
- **GIVEN** un contratto senza l'esempio dell'indirizzo già usato
- **WHEN** una persona lancia `pnpm controlla`
- **THEN** il comando si ferma e nomina l'esempio che manca

### Requirement: Ogni errore ha la stessa forma
Ogni risposta di errore SHALL avere `title`, una frase in italiano per chi usa il sito, e `status`, uguale al codice della risposta. Se l'errore riguarda dei campi SHALL avere anche `errors`, con il nome di ogni campo sbagliato e i suoi messaggi.

#### Scenario: Errore in un campo
- **WHEN** una persona apre il contratto e cerca l'indirizzo già usato
- **THEN** legge il codice 409, il `title` "Controlla i campi indicati."
- **AND** in `errors`, accanto a `indirizzo`, legge "Questo indirizzo è già usato da un'altra federazione."

#### Scenario: Errore che non riguarda un campo
- **WHEN** una persona apre il contratto e cerca i dati non raggiungibili
- **THEN** legge il codice 503 e il `title` "Il servizio non riesce a usare i suoi dati. Riprova fra poco."
- **AND** non trova `errors`

#### Scenario: Errore scritto in un altro modo
- **GIVEN** un contratto con un errore senza `title`, oppure con uno `status` diverso dal codice
- **WHEN** una persona lancia `pnpm controlla`
- **THEN** il comando si ferma e nomina l'esempio sbagliato
