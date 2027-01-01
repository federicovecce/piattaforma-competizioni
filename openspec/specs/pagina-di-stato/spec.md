# pagina-di-stato Specification

## Purpose

Mostrare a chi usa la piattaforma quali delle sue parti funzionano in questo momento, con parole semplici e senza dettagli tecnici.

## Requirements

### Requirement: Stato di ogni parte
La pagina `/stato` SHALL avere il titolo "Stato della piattaforma" e l'elenco di Accessi, Database e Keycloak, in quest'ordine. Accanto a ogni parte SHALL esserci una parola che ne dice lo stato, senza affidarsi al solo colore.

#### Scenario: Tutto funziona
- **GIVEN** tutte le parti accese
- **WHEN** una persona apre `/stato`
- **THEN** accanto ad Accessi, Database e Keycloak legge "Funziona"

#### Scenario: Database spento
- **GIVEN** Accessi che dice che il database non risponde
- **WHEN** una persona apre `/stato`
- **THEN** accanto a Database legge "Non risponde"
- **AND** accanto ad Accessi legge "Funziona"

#### Scenario: Keycloak spento
- **GIVEN** Keycloak spento
- **WHEN** una persona apre `/stato`
- **THEN** accanto a Keycloak legge "Non risponde"
- **AND** le altre due parti mostrano il proprio stato

### Requirement: Nessuna risposta inventata
La pagina SHALL mostrare "Funziona" solo dopo una risposta valida di quella parte. Se Accessi non risponde, lo stato del database SHALL essere "Non si sa", perché solo Accessi può dirlo.

#### Scenario: Accessi spento
- **GIVEN** Accessi spento
- **WHEN** una persona apre `/stato`
- **THEN** accanto ad Accessi legge "Non risponde"
- **AND** accanto a Database legge "Non si sa"

#### Scenario: Risposta incomprensibile
- **GIVEN** una parte che risponde con un contenuto diverso da quello previsto
- **WHEN** una persona apre `/stato`
- **THEN** accanto a quella parte legge "Non risponde"

#### Scenario: Risposta che non arriva
- **GIVEN** una parte che non risponde entro 5 secondi
- **WHEN** una persona apre `/stato`
- **THEN** accanto a quella parte legge "Controllo in corso…" e, passati i 5 secondi, "Non risponde"
- **AND** le parti che hanno già risposto mostrano subito il proprio stato

### Requirement: Controllo ripetuto
La pagina SHALL avere un pulsante "Controlla di nuovo" che ripete il controllo di tutte le parti. Durante un controllo il pulsante non SHALL avviarne un altro.

#### Scenario: Una parte torna
- **GIVEN** la pagina che mostra "Non risponde" accanto a Database
- **WHEN** il database torna e la persona preme "Controlla di nuovo"
- **THEN** accanto a Database legge "Funziona"

#### Scenario: Pulsante premuto due volte
- **GIVEN** un controllo in corso
- **WHEN** la persona preme di nuovo il pulsante
- **THEN** non parte un secondo controllo

### Requirement: Pagina per tutti
La pagina SHALL potersi leggere su uno schermo largo 360 pixel, usare con la sola tastiera e seguire con un lettore di schermo.

#### Scenario: Schermo piccolo
- **GIVEN** uno schermo largo 360 pixel
- **WHEN** una persona apre `/stato`
- **THEN** legge nomi e stati per intero, senza scorrere in orizzontale

#### Scenario: Tastiera
- **WHEN** una persona raggiunge "Controlla di nuovo" con il tasto Tab e preme Invio
- **THEN** il controllo si ripete
- **AND** il pulsante resta selezionato

#### Scenario: Lettore di schermo
- **WHEN** lo stato di una parte cambia
- **THEN** il lettore di schermo annuncia il nuovo stato
