# Spec Delta

## Purpose

Stabilire in un solo posto che cosa si dicono le pagine e il servizio su chi è entrato, su come si entra e si esce e sui rifiuti, così che le due parti possano nascere separate.

## ADDED Requirements

### Requirement: Un esempio per ogni caso dell'accesso
Il contratto `contratti/accesso.json` SHALL contenere un esempio per ognuno di questi casi: sessione del Super-Admin, sessione senza ruolo, nessuna sessione, entrata, entrata non riuscita, uscita, accesso mancante, ruolo mancante, richiesta da un altro sito. Ogni esempio SHALL dire richiesta, codice e risposta.

#### Scenario: Chi è entrato
- **WHEN** una persona apre il contratto e cerca la sessione del Super-Admin
- **THEN** legge una richiesta `GET /api/accessi/sessione` e il codice 200
- **AND** legge una risposta con `persona`, che contiene il `nome` e l'elenco dei `ruoli`

#### Scenario: Nessuno è entrato
- **WHEN** una persona apre il contratto e cerca il caso senza sessione
- **THEN** legge lo stesso codice 200 e `persona` uguale a `null`

#### Scenario: Entrata e uscita
- **WHEN** una persona apre il contratto e cerca come si entra e come si esce
- **THEN** legge `GET /api/accessi/entra` con la pagina a cui tornare, e `POST /api/accessi/esci`
- **AND** legge che, se l'entrata non riesce, il browser finisce su `/accesso-non-riuscito`

#### Scenario: Manca un esempio dell'accesso
- **GIVEN** un contratto senza l'esempio del ruolo mancante
- **WHEN** una persona lancia `pnpm controlla`
- **THEN** il comando si ferma e nomina l'esempio che manca

### Requirement: Rifiuti distinti
Chi non è entrato SHALL ricevere il codice 401. Chi è entrato ma non ha il ruolo, e chi manda la richiesta da un altro sito, SHALL ricevere il codice 403. Ogni rifiuto SHALL avere la forma di errore già usata dal contratto delle federazioni, senza `errors`.

#### Scenario: Accesso mancante
- **WHEN** una persona apre il contratto e cerca l'accesso mancante
- **THEN** legge il codice 401 e il `title` "Per continuare devi entrare."

#### Scenario: Ruolo mancante
- **WHEN** una persona apre il contratto e cerca il ruolo mancante
- **THEN** legge il codice 403 e il `title` "Solo il Super-Admin può farlo."

#### Scenario: Richiesta da un altro sito
- **WHEN** una persona apre il contratto e cerca la richiesta da un altro sito
- **THEN** legge il codice 403 e il `title` "La richiesta non arriva dal nostro sito."

#### Scenario: Rifiuto scritto in un altro modo
- **GIVEN** un contratto dell'accesso con un rifiuto senza `title`, oppure con uno `status` diverso dal codice
- **WHEN** una persona lancia `pnpm controlla`
- **THEN** il comando si ferma e nomina l'esempio sbagliato
