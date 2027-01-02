# pagina-federazioni Specification

## Purpose

Permettere a una persona di vedere le federazioni della piattaforma e di aggiungerne una dal sito, capendo subito se qualcosa non va.

## Requirements

### Requirement: Elenco nella pagina
La pagina `/federazioni` SHALL avere il titolo "Federazioni" e SHALL mostrare nome e indirizzo di ogni federazione, nell'ordine ricevuto dal servizio. Se non ce ne sono, o se l'elenco non arriva entro 5 secondi, SHALL dirlo con una frase.

#### Scenario: Elenco delle federazioni
- **GIVEN** due federazioni salvate
- **WHEN** una persona apre `/federazioni`
- **THEN** legge nome e indirizzo di entrambe

#### Scenario: Nessuna federazione
- **GIVEN** nessuna federazione salvata
- **WHEN** una persona apre `/federazioni`
- **THEN** legge "Non c'è ancora nessuna federazione."

#### Scenario: Elenco non disponibile
- **GIVEN** il servizio che risponde con un errore, risponde in modo incomprensibile o non risponde entro 5 secondi
- **WHEN** una persona apre `/federazioni`
- **THEN** legge "Non riesco a leggere le federazioni. Ricarica la pagina per riprovare."
- **AND** non legge "Non c'è ancora nessuna federazione."

### Requirement: Creazione dal modulo
La pagina SHALL avere un modulo con i campi "Nome" e "Indirizzo web" e il pulsante "Crea federazione". Dopo il salvataggio la federazione SHALL comparire nell'elenco senza ricaricare la pagina, e i campi SHALL tornare vuoti.

#### Scenario: Federazione creata
- **WHEN** una persona scrive "Federazione Nuoto" e `nuoto` e preme "Crea federazione"
- **THEN** legge "Federazione creata: Federazione Nuoto."
- **AND** la trova nell'elenco
- **AND** i due campi sono vuoti

#### Scenario: Pulsante premuto due volte
- **GIVEN** un salvataggio in corso
- **WHEN** la persona preme di nuovo il pulsante
- **THEN** non parte una seconda richiesta

### Requirement: Errori accanto al campo
Quando il servizio rifiuta dei campi, la pagina SHALL mostrare ogni messaggio accanto al suo campo, SHALL conservare ciò che la persona ha scritto e SHALL portarla sul primo campo da correggere.

#### Scenario: Campi vuoti
- **WHEN** una persona preme "Crea federazione" senza scrivere niente
- **THEN** accanto a Nome legge "Scrivi il nome della federazione."
- **AND** accanto a Indirizzo web legge "Scrivi l'indirizzo web."
- **AND** il campo Nome è selezionato

#### Scenario: Indirizzo già usato
- **GIVEN** una federazione con indirizzo `nuoto`
- **WHEN** una persona scrive un altro nome e lo stesso indirizzo e preme "Crea federazione"
- **THEN** accanto a Indirizzo web legge "Questo indirizzo è già usato da un'altra federazione."
- **AND** i due campi contengono ancora ciò che ha scritto

#### Scenario: Errore corretto
- **GIVEN** un messaggio di errore accanto a un campo
- **WHEN** la persona corregge e il salvataggio riesce
- **THEN** il messaggio di errore non c'è più

### Requirement: Salvataggio che non riesce
Se il salvataggio non riesce per un guasto, la pagina SHALL dirlo con una frase e SHALL conservare ciò che la persona ha scritto. Se non sa com'è finito, non SHALL dire che la federazione non è stata salvata.

#### Scenario: Il servizio non può salvare
- **GIVEN** il servizio che risponde con l'esempio `dati-non-raggiungibili` del contratto
- **WHEN** una persona preme "Crea federazione"
- **THEN** legge "Il servizio non riesce a usare i suoi dati. Riprova fra poco."
- **AND** può premere di nuovo il pulsante

#### Scenario: Salvataggio senza risposta
- **GIVEN** il servizio che non risponde entro 5 secondi, oppure risponde in modo incomprensibile
- **WHEN** una persona preme "Crea federazione"
- **THEN** legge "Non so se la federazione è stata salvata. Ricarica la pagina e controlla l'elenco."

### Requirement: Modulo per tutti
La pagina SHALL potersi leggere su uno schermo largo 360 pixel, usare con la sola tastiera e seguire con un lettore di schermo.

#### Scenario: Schermo piccolo
- **GIVEN** uno schermo largo 360 pixel, una federazione con un nome di 100 caratteri senza spazi e gli errori visibili
- **WHEN** una persona apre la pagina e la scorre verso il basso
- **THEN** legge tutto senza scorrere in orizzontale

#### Scenario: Tastiera
- **WHEN** una persona compila i campi passando dall'uno all'altro con il tasto Tab e preme Invio
- **THEN** la federazione viene creata

#### Scenario: Lettore di schermo
- **WHEN** un campo ha un errore, oppure il salvataggio finisce
- **THEN** il campo risulta non valido e collegato al suo messaggio
- **AND** il risultato del salvataggio viene annunciato
