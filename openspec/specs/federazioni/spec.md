# federazioni Specification

## Purpose

Conservare le federazioni che usano la piattaforma, ognuna con un nome e un indirizzo web tutto suo, e rifiutare con un messaggio chiaro i dati che non vanno bene.

## Requirements

### Requirement: Creazione di una federazione
Il servizio SHALL salvare una federazione quando riceve `POST /api/accessi/federazioni` con nome e indirizzo validi, e SHALL rispondere come l'esempio `creata` del contratto. Prima di salvare SHALL togliere gli spazi all'inizio e alla fine e SHALL scrivere l'indirizzo in minuscolo.

#### Scenario: Federazione creata
- **GIVEN** la piattaforma avviata
- **WHEN** si chiede di creare la federazione "Federazione Nuoto" con indirizzo `nuoto`
- **THEN** la risposta ha codice 201 e contiene `id`, nome e indirizzo

#### Scenario: Spazi e maiuscole
- **WHEN** si chiede di creare la federazione " Federazione Nuoto " con indirizzo " Nuoto "
- **THEN** la federazione salvata ha nome "Federazione Nuoto" e indirizzo `nuoto`

#### Scenario: Creazione rifiutata
- **WHEN** una richiesta di creazione viene rifiutata
- **THEN** l'elenco delle federazioni resta com'era

### Requirement: Nome e indirizzo obbligatori
Il servizio SHALL rifiutare con codice 400 una federazione senza nome o senza indirizzo, e SHALL segnalare insieme tutti i campi che non vanno.

#### Scenario: Campi mancanti
- **WHEN** si chiede di creare una federazione senza nome e senza indirizzo
- **THEN** la risposta è quella dell'esempio `campi-mancanti` del contratto

#### Scenario: Solo spazi
- **WHEN** il nome o l'indirizzo contiene solo spazi
- **THEN** il servizio lo tratta come mancante

### Requirement: Forma del nome e dell'indirizzo
Il nome SHALL avere al massimo 100 caratteri. L'indirizzo SHALL avere da 3 a 30 caratteri, solo lettere dalla "a" alla "z", numeri e trattini, SHALL cominciare con una lettera e non SHALL finire con un trattino. Altrimenti il servizio SHALL rifiutare con codice 400.

#### Scenario: Campi sbagliati
- **WHEN** si chiede di creare una federazione con un nome di 101 caratteri e l'indirizzo `nuoto italia`
- **THEN** la risposta è quella dell'esempio `campi-sbagliati` del contratto

#### Scenario: Indirizzo scritto male
- **WHEN** l'indirizzo è `ab`, `1nuoto`, `-nuoto`, `nuoto-`, `città`, `nuoto.it` oppure ha 31 caratteri
- **THEN** il servizio rifiuta e segnala solo l'indirizzo

#### Scenario: Valori al limite
- **WHEN** il nome ha 100 caratteri e l'indirizzo ne ha 3, oppure 30
- **THEN** la federazione viene creata

### Requirement: Un indirizzo per una sola federazione
Due federazioni non SHALL avere lo stesso indirizzo, nemmeno se vengono create nello stesso momento. Due federazioni possono avere lo stesso nome.

#### Scenario: Indirizzo già usato
- **GIVEN** una federazione con indirizzo `nuoto`
- **WHEN** si chiede di crearne un'altra con indirizzo `NUOTO`
- **THEN** la risposta è quella dell'esempio `indirizzo-usato` del contratto, con codice 409

#### Scenario: Nello stesso momento
- **WHEN** arrivano insieme due richieste di creazione con lo stesso indirizzo
- **THEN** una riceve il codice 201 e l'altra il codice 409
- **AND** l'elenco contiene una sola federazione con quell'indirizzo

### Requirement: Elenco delle federazioni
Il servizio SHALL rispondere a `GET /api/accessi/federazioni` con tutte le federazioni salvate, in ordine alfabetico di nome.

#### Scenario: Elenco in ordine
- **GIVEN** la federazione "Nuoto" creata prima della federazione "Atletica"
- **WHEN** si chiede l'elenco
- **THEN** la risposta ha codice 200 e contiene "Atletica" e poi "Nuoto"

#### Scenario: Nessuna federazione
- **GIVEN** nessuna federazione salvata
- **WHEN** si chiede l'elenco
- **THEN** la risposta ha codice 200 e un elenco vuoto

### Requirement: Errori senza dettagli tecnici
Quando non può fare ciò che gli si chiede, il servizio SHALL rispondere entro 3 secondi con un errore del contratto. La risposta non SHALL contenere indirizzo del database, utente, password o testo dell'errore originale. Il motivo di un guasto SHALL finire nel registro del servizio, senza la password.

#### Scenario: Richiesta incomprensibile
- **WHEN** la richiesta di creazione non è scritta in JSON, oppure ha un numero al posto del nome
- **THEN** la risposta è quella dell'esempio `richiesta-incomprensibile` del contratto, con codice 400

#### Scenario: Database spento
- **GIVEN** il database spento
- **WHEN** si chiede l'elenco, oppure di creare una federazione
- **THEN** la risposta è quella dell'esempio `dati-non-raggiungibili` del contratto, con codice 503
- **AND** il registro del servizio contiene una riga con il motivo

### Requirement: Tabelle pronte all'avvio
`pnpm avvia` SHALL preparare le tabelle di Accessi prima di accendere il servizio, applicando una volta sola ogni migrazione che manca. Se una migrazione non riesce, l'avvio SHALL fermarsi e il database SHALL restare com'era.

#### Scenario: Primo avvio
- **GIVEN** un database vuoto
- **WHEN** una persona lancia `pnpm avvia`
- **THEN** il comando finisce senza errori e l'elenco delle federazioni è subito disponibile

#### Scenario: Avvio ripetuto
- **GIVEN** la federazione "Federazione Nuoto" salvata
- **WHEN** una persona lancia `pnpm ferma` e poi `pnpm avvia`
- **THEN** l'elenco contiene ancora "Federazione Nuoto"

#### Scenario: Migrazione che non riesce
- **GIVEN** una federazione salvata e una migrazione nuova con un errore
- **WHEN** si applicano le migrazioni
- **THEN** il comando fallisce e nomina il file della migrazione
- **AND** la federazione c'è ancora e niente della migrazione sbagliata è rimasto
