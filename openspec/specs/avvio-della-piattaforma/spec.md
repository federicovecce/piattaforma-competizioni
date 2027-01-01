# avvio-della-piattaforma Specification

## Purpose

Permettere a chi lavora al progetto di avviare, raggiungere e fermare l'intera piattaforma sul proprio computer con pochi comandi, senza installare ogni parte a mano.

## Requirements

### Requirement: Avvio con un comando
La piattaforma SHALL avviarsi per intero con il comando `pnpm avvia`, che finisce solo quando database, Keycloak, sito e porta d'ingresso sono pronti.

#### Scenario: Primo avvio
- **GIVEN** un computer con Docker e il file `.env` copiato da `.env.example`
- **WHEN** una persona lancia `pnpm avvia`
- **THEN** il comando finisce senza errori
- **AND** subito dopo `http://localhost:8080` mostra il titolo "Piattaforma competizioni"

#### Scenario: Manca il file delle password
- **GIVEN** un computer senza il file `.env`
- **WHEN** una persona lancia `pnpm avvia`
- **THEN** il comando si ferma con un errore che dice di copiare `.env.example` in `.env`
- **AND** nessuna parte viene avviata

#### Scenario: Porta occupata
- **GIVEN** un altro programma che usa la porta 8080
- **WHEN** una persona lancia `pnpm avvia`
- **THEN** il comando si ferma con un errore che nomina la porta 8080

### Requirement: Un solo indirizzo
Il sito e Keycloak SHALL rispondere dallo stesso indirizzo: Keycloak sotto `/keycloak`, il sito in tutti gli altri casi. Il database non SHALL essere raggiungibile da fuori.

#### Scenario: Keycloak dallo stesso indirizzo
- **GIVEN** la piattaforma avviata
- **WHEN** una persona apre `http://localhost:8080/keycloak/admin/`
- **THEN** vede la pagina di ingresso dell'amministrazione di Keycloak

#### Scenario: Indirizzo sbagliato
- **GIVEN** la piattaforma avviata
- **WHEN** una persona apre `http://localhost:8080/non-esiste`
- **THEN** vede il titolo "Pagina non trovata"

#### Scenario: Database chiuso verso l'esterno
- **GIVEN** la piattaforma avviata
- **WHEN** si guardano le porte aperte dalla piattaforma sul computer
- **THEN** l'unica è quella della porta d'ingresso, raggiungibile solo dal computer stesso

### Requirement: Aree separate nel database
Nel database, Keycloak e Accessi SHALL avere ciascuno la propria area e il proprio utente. Un utente non SHALL poter leggere o scrivere nell'area dell'altro.

#### Scenario: Ognuno nella propria area
- **GIVEN** la piattaforma avviata
- **WHEN** l'utente `accessi` crea una tabella nell'area `accessi`
- **THEN** l'operazione riesce

#### Scenario: Area di un altro
- **GIVEN** la piattaforma avviata
- **WHEN** l'utente `accessi` prova a leggere una tabella dell'area `keycloak`
- **THEN** il database rifiuta con "permission denied"
- **AND** lo stesso accade all'utente `keycloak` con una tabella dell'area `accessi`

### Requirement: Spegnimento senza perdere i dati
Il comando `pnpm ferma` SHALL spegnere tutte le parti e conservare i dati del database.

#### Scenario: Spegni e riaccendi
- **GIVEN** la piattaforma avviata, con un dato salvato nel database
- **WHEN** una persona lancia `pnpm ferma` e poi `pnpm avvia`
- **THEN** il dato c'è ancora

#### Scenario: Sito spento
- **GIVEN** la piattaforma avviata
- **WHEN** una persona lancia `pnpm ferma`
- **THEN** `http://localhost:8080` non risponde più
