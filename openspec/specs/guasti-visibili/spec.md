# guasti-visibili Specification

## Purpose

Garantire che il guasto di una parte si veda nella pagina di stato e non fermi le altre parti della piattaforma.

## Requirements

### Requirement: Un guasto si vede e non si allarga
Quando una parte si ferma, la pagina `/stato` SHALL continuare ad aprirsi e SHALL indicare quella parte. Le altre parti SHALL restare accese.

#### Scenario: Piattaforma appena avviata
- **GIVEN** la piattaforma avviata con `pnpm avvia`
- **WHEN** una persona apre `http://localhost:8080/stato`
- **THEN** legge "Funziona" accanto ad Accessi, Database e Keycloak

#### Scenario: Si spegne il database
- **GIVEN** la piattaforma avviata
- **WHEN** una persona lancia `docker compose stop database` e apre `/stato`
- **THEN** legge "Non risponde" accanto a Database e "Funziona" accanto ad Accessi

#### Scenario: Si spegne Accessi
- **GIVEN** la piattaforma avviata
- **WHEN** una persona lancia `docker compose stop accessi` e apre `/stato`
- **THEN** legge "Non risponde" accanto ad Accessi, "Non si sa" accanto a Database e "Funziona" accanto a Keycloak

#### Scenario: Si spegne Keycloak
- **GIVEN** la piattaforma avviata
- **WHEN** una persona lancia `docker compose stop keycloak` e apre `/stato`
- **THEN** legge "Non risponde" accanto a Keycloak e "Funziona" accanto ad Accessi e Database

### Requirement: Ritorno alla normalità
Quando la parte ferma si riaccende, la pagina SHALL tornare a mostrare "Funziona" senza riavviare le altre.

#### Scenario: Il database si riaccende
- **GIVEN** la pagina `/stato` aperta, con "Non risponde" accanto a Database
- **WHEN** una persona lancia `pnpm avvia` e poi preme "Controlla di nuovo"
- **THEN** legge "Funziona" accanto a tutte e tre le parti
- **AND** Accessi e Keycloak non sono stati riavviati

#### Scenario: Il database è ancora spento
- **GIVEN** la pagina `/stato` aperta, con il database spento
- **WHEN** una persona preme "Controlla di nuovo"
- **THEN** legge ancora "Non risponde" accanto a Database
