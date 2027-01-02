# Spec Delta

## Purpose

Far sapere a chi usa il sito se è entrato, con quale nome e con quale ruolo, e accompagnare all'accesso chi apre una pagina riservata.

## ADDED Requirements

### Requirement: Nome e ruolo in pagina
La pagina iniziale e `/federazioni` SHALL mostrare il nome e il ruolo di chi è entrato, con il pulsante "Esci". Se non è entrato nessuno, la pagina iniziale SHALL mostrare il collegamento "Entra". Se entro 5 secondi non si sa chi è entrato, la pagina SHALL dirlo.

#### Scenario: Super-Admin
- **GIVEN** una persona entrata come Super-Admin
- **WHEN** apre la pagina iniziale
- **THEN** legge "Ada Prova, Super-Admin" e vede il pulsante "Esci"
- **AND** non vede "Entra"

#### Scenario: Persona senza ruolo
- **GIVEN** una persona entrata senza nessun ruolo
- **WHEN** apre la pagina iniziale
- **THEN** legge "Piero Prova, nessun ruolo"

#### Scenario: Nessuno è entrato
- **WHEN** chi non è entrato apre la pagina iniziale
- **THEN** vede il collegamento "Entra", che dopo l'accesso riporta alla pagina iniziale
- **AND** non vede "Esci"

#### Scenario: Non si sa chi è entrato
- **GIVEN** il servizio che non risponde entro 5 secondi, o risponde in modo incomprensibile
- **WHEN** una persona apre la pagina iniziale
- **THEN** legge "Non riesco a sapere chi è entrato. Ricarica la pagina per riprovare."
- **AND** legge ancora titolo e presentazione

### Requirement: Uscita dalla pagina
Il pulsante "Esci" SHALL mandare la richiesta di uscita del contratto dell'accesso, con un passaggio del browser.

#### Scenario: Pulsante Esci
- **GIVEN** una persona entrata
- **WHEN** preme "Esci"
- **THEN** il browser manda `POST /api/accessi/esci`

### Requirement: Pagina riservata
`/federazioni` SHALL mostrare elenco e modulo solo al Super-Admin. Chi non è entrato SHALL passare dall'accesso e poi tornare lì. Chi è entrato senza quel ruolo SHALL leggere che la pagina è riservata.

#### Scenario: Senza accesso
- **WHEN** chi non è entrato apre `/federazioni`
- **THEN** il browser va a `/api/accessi/entra`, con `/federazioni` come pagina a cui tornare

#### Scenario: Accesso scaduto all'apertura
- **GIVEN** una persona riconosciuta all'apertura della pagina, il cui accesso scade prima di leggere l'elenco
- **WHEN** il servizio risponde all'elenco con l'esempio `accesso-mancante`
- **THEN** il browser va a `/api/accessi/entra`, con `/federazioni` come pagina a cui tornare

#### Scenario: Senza il ruolo
- **GIVEN** una persona entrata senza il ruolo Super-Admin
- **WHEN** apre `/federazioni`
- **THEN** legge "Questa pagina è riservata al Super-Admin."
- **AND** non vede né l'elenco né il modulo, ma vede il suo nome e "Esci"

#### Scenario: Pagina riservata, ma non si sa chi è entrato
- **GIVEN** il servizio che non risponde
- **WHEN** una persona apre `/federazioni`
- **THEN** legge "Non riesco a sapere chi è entrato. Ricarica la pagina per riprovare."
- **AND** resta sulla pagina, senza elenco né modulo

### Requirement: Entrata non riuscita spiegata
La pagina `/accesso-non-riuscito` SHALL dire che non si è entrati e SHALL permettere di riprovare, senza dettagli tecnici.

#### Scenario: Riprova
- **WHEN** una persona arriva a `/accesso-non-riuscito`
- **THEN** legge il titolo "Non sei entrato" e la frase "L'accesso non ha funzionato. Riprova fra poco."
- **AND** il collegamento "Riprova" porta di nuovo all'accesso

### Requirement: Accesso per tutti
Nome, ruolo, "Entra", "Esci" e i messaggi sull'accesso SHALL potersi leggere su uno schermo largo 360 pixel, usare con la sola tastiera e seguire con un lettore di schermo.

#### Scenario: Schermo piccolo
- **GIVEN** uno schermo largo 360 pixel e un nome di 100 caratteri senza spazi
- **WHEN** una persona apre `/federazioni`
- **THEN** legge nome, ruolo ed "Esci" senza scorrere in orizzontale

#### Scenario: Tastiera
- **WHEN** una persona raggiunge "Entra" o "Esci" con il tasto Tab e preme Invio
- **THEN** succede ciò che succede con il mouse

#### Scenario: Lettore di schermo
- **WHEN** la pagina scopre che non si sa chi è entrato, o che l'accesso è scaduto
- **THEN** il messaggio viene annunciato
