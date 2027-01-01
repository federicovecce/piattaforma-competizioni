# stato-di-accessi Specification

## Purpose

Far sapere a chi usa la piattaforma, e alle altre sue parti, se il servizio Accessi risponde e se raggiunge il proprio database.

## Requirements

### Requirement: Stato del servizio e del database
Il servizio SHALL rispondere a `GET /api/accessi/stato` con codice 200 e con due campi: `servizio`, sempre `funziona`, e `database`, che vale `funziona` oppure `non risponde`.

#### Scenario: Tutto acceso
- **GIVEN** la piattaforma avviata
- **WHEN** una persona apre `http://localhost:8080/api/accessi/stato`
- **THEN** legge `{"servizio":"funziona","database":"funziona"}`

#### Scenario: Database spento
- **GIVEN** la piattaforma avviata e il database spento
- **WHEN** una persona apre `http://localhost:8080/api/accessi/stato`
- **THEN** entro 3 secondi legge `{"servizio":"funziona","database":"non risponde"}`

#### Scenario: Il database torna
- **GIVEN** il servizio che ha risposto `non risponde` per il database
- **WHEN** il database si riaccende e una persona riapre lo stesso indirizzo
- **THEN** legge `"database":"funziona"` senza aver riavviato il servizio

### Requirement: Nessun dettaglio nella risposta
La risposta SHALL contenere solo i due campi previsti. Il motivo del guasto SHALL finire nel registro del servizio, senza la password.

#### Scenario: Guasto senza dettagli
- **GIVEN** il database spento
- **WHEN** una persona chiede lo stato
- **THEN** la risposta non contiene indirizzo, utente, password o testo dell'errore
- **AND** il registro del servizio contiene una riga che dice che il database non risponde

### Requirement: Database scelto dalla configurazione
Il servizio SHALL collegarsi al database indicato dalla stringa di connessione `Accessi`. Senza quella stringa, o se è scritta male, non SHALL avviarsi.

#### Scenario: Un altro database
- **GIVEN** un secondo database con un nome diverso
- **WHEN** il servizio si avvia con la stringa di connessione di quel database, senza modifiche al codice
- **THEN** lo stato dice `"database":"funziona"`

#### Scenario: Stringa mancante
- **GIVEN** nessuna stringa di connessione `Accessi`
- **WHEN** si avvia il servizio
- **THEN** il servizio si ferma con un errore che nomina `ConnectionStrings:Accessi`

#### Scenario: Stringa scritta male
- **GIVEN** una stringa di connessione `Accessi` che non si può leggere
- **WHEN** si avvia il servizio
- **THEN** il servizio si ferma con un errore che nomina `ConnectionStrings:Accessi`
- **AND** né l'errore né il registro contengono la stringa o la password
