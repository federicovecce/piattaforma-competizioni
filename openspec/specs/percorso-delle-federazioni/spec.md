# percorso-delle-federazioni Specification

## Purpose

Garantire che una federazione creata dalla pagina sia davvero conservata e che un guasto durante il salvataggio si capisca e si possa superare.

## Requirements

### Requirement: Dalla pagina al database
Una federazione creata da `/federazioni` SHALL restare nell'elenco anche dopo aver ricaricato la pagina. Una federazione rifiutata non SHALL comparire.

#### Scenario: Crea e ritrova
- **GIVEN** la piattaforma avviata con `pnpm avvia`
- **WHEN** una persona apre `http://localhost:8080/federazioni`, crea "Federazione Nuoto" con indirizzo `nuoto` e ricarica la pagina
- **THEN** trova "Federazione Nuoto" nell'elenco

#### Scenario: Indirizzo già usato
- **GIVEN** "Federazione Nuoto" creata con indirizzo `nuoto`
- **WHEN** una persona prova a creare "Nuoto Due" con indirizzo `nuoto`
- **THEN** legge "Questo indirizzo è già usato da un'altra federazione."
- **AND** dopo aver ricaricato la pagina "Nuoto Due" non c'è

### Requirement: Guasto durante il salvataggio
Se il database è spento, la pagina SHALL dirlo e conservare ciò che la persona ha scritto. Quando il database torna, lo stesso salvataggio SHALL riuscire senza riavviare Accessi.

#### Scenario: Database spento
- **GIVEN** la pagina `/federazioni` aperta e i campi compilati
- **WHEN** una persona lancia `docker compose stop database` e preme "Crea federazione"
- **THEN** legge "Il servizio non riesce a usare i suoi dati. Riprova fra poco."
- **AND** i campi contengono ancora ciò che ha scritto

#### Scenario: Il database torna
- **GIVEN** il salvataggio appena fallito perché il database è spento
- **WHEN** una persona lancia `pnpm avvia` e preme di nuovo "Crea federazione"
- **THEN** la federazione compare nell'elenco una volta sola
- **AND** Accessi non è stato riavviato
