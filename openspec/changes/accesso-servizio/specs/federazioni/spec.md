# Spec Delta

## ADDED Requirements

### Requirement: Federazioni riservate al Super-Admin
Il servizio SHALL leggere e creare federazioni solo per chi è entrato e ha il ruolo Super-Admin. Chi non è entrato SHALL ricevere la risposta dell'esempio `accesso-mancante` del contratto dell'accesso, chi non ha il ruolo quella dell'esempio `ruolo-mancante`. Il rifiuto SHALL venire prima di ogni controllo sui dati.

#### Scenario: Senza accesso
- **WHEN** chi non è entrato chiede l'elenco o prova a creare una federazione, chiamando direttamente il servizio
- **THEN** riceve il codice 401
- **AND** nessuna federazione è stata creata

#### Scenario: Senza il ruolo
- **GIVEN** una persona entrata come `persona`
- **WHEN** chiede l'elenco o prova a creare una federazione, chiamando direttamente il servizio
- **THEN** riceve il codice 403
- **AND** nessuna federazione è stata creata

#### Scenario: Rifiuto prima dei controlli
- **WHEN** chi non è entrato manda una richiesta di creazione senza nome, oppure la manda con il database spento
- **THEN** riceve il codice 401 e nessun messaggio sui campi o sul database

### Requirement: Identità mai presa da chi chiama
Il servizio SHALL riconoscere una persona solo dalla sessione aperta con Keycloak. Nome, ruolo o lasciapassare scritti nella richiesta non SHALL avere effetto, nemmeno se la richiesta non passa dalla porta d'ingresso.

#### Scenario: Ruolo inventato
- **GIVEN** una persona entrata come `persona`
- **WHEN** aggiunge alla richiesta intestazioni che la dichiarano Super-Admin
- **THEN** riceve il codice 403

#### Scenario: Porta d'ingresso saltata
- **WHEN** un altro container della piattaforma chiama direttamente Accessi, con intestazioni che lo dichiarano Super-Admin
- **THEN** riceve il codice 401

## MODIFIED Requirements

### Requirement: Creazione di una federazione
Il servizio SHALL salvare una federazione quando riceve dal Super-Admin `POST /api/accessi/federazioni` con nome e indirizzo validi, e SHALL rispondere come l'esempio `creata` del contratto. Prima di salvare SHALL togliere gli spazi all'inizio e alla fine e SHALL scrivere l'indirizzo in minuscolo.

#### Scenario: Federazione creata
- **GIVEN** la piattaforma avviata e una persona entrata come Super-Admin
- **WHEN** chiede di creare la federazione "Federazione Nuoto" con indirizzo `nuoto`
- **THEN** la risposta ha codice 201 e contiene `id`, nome e indirizzo

#### Scenario: Spazi e maiuscole
- **WHEN** si chiede di creare la federazione " Federazione Nuoto " con indirizzo " Nuoto "
- **THEN** la federazione salvata ha nome "Federazione Nuoto" e indirizzo `nuoto`

#### Scenario: Creazione rifiutata
- **WHEN** una richiesta di creazione viene rifiutata
- **THEN** l'elenco delle federazioni resta com'era

### Requirement: Elenco delle federazioni
Il servizio SHALL rispondere al Super-Admin che chiede `GET /api/accessi/federazioni` con tutte le federazioni salvate, in ordine alfabetico di nome.

#### Scenario: Elenco in ordine
- **GIVEN** la federazione "Nuoto" creata prima della federazione "Atletica"
- **WHEN** il Super-Admin chiede l'elenco
- **THEN** la risposta ha codice 200 e contiene "Atletica" e poi "Nuoto"

#### Scenario: Nessuna federazione
- **GIVEN** nessuna federazione salvata
- **WHEN** il Super-Admin chiede l'elenco
- **THEN** la risposta ha codice 200 e un elenco vuoto
