# Spec Delta

## Purpose

Far entrare e uscire una persona con nome utente e password, riconoscerla finché il suo accesso vale e non consegnare mai al browser ciò che serve per agire al posto suo.

## ADDED Requirements

### Requirement: Area di accesso pronta all'avvio
`pnpm avvia` SHALL preparare in Keycloak l'area `piattaforma`, con il ruolo Super-Admin e due persone di prova: `superadmin`, che ha quel ruolo, e `persona`, che non ne ha. SHALL farlo anche se il database contiene già dei dati, senza cambiarli. Le password SHALL arrivare dal file `.env`.

#### Scenario: Persone di prova
- **GIVEN** la piattaforma avviata la prima volta
- **WHEN** una persona apre `http://localhost:8080/api/accessi/entra` ed entra come `superadmin`, con la password scritta in `.env`
- **THEN** arriva alla pagina iniziale

#### Scenario: Dati già presenti
- **GIVEN** un database con una federazione salvata e senza l'area `piattaforma`
- **WHEN** una persona lancia `pnpm avvia`
- **THEN** si può entrare come `superadmin`
- **AND** la federazione c'è ancora

#### Scenario: Manca una riga in .env
- **GIVEN** un file `.env` senza la password di `superadmin`
- **WHEN** una persona lancia `pnpm avvia`
- **THEN** il comando si ferma e nomina la riga che manca

### Requirement: Entrata con Keycloak
`GET /api/accessi/entra` SHALL portare alla pagina di accesso di Keycloak, in italiano, e dopo l'accesso SHALL riportare alla pagina indicata in `ritorno`. La password SHALL essere scritta solo nella pagina di Keycloak.

#### Scenario: Entra e torna
- **WHEN** una persona apre `/api/accessi/entra?ritorno=/stato`, scrive nome utente e password e preme "Accedi"
- **THEN** vede la pagina `/stato`

#### Scenario: Password sbagliata
- **WHEN** una persona scrive una password sbagliata
- **THEN** resta sulla pagina di Keycloak e legge "Nome utente o password non validi."
- **AND** Accessi non la riconosce

#### Scenario: Un'altra porta
- **GIVEN** la piattaforma già avviata una volta sulla porta 8080
- **WHEN** una persona cambia `PORTA` in `.env`, rilancia `pnpm avvia` ed entra dal nuovo indirizzo
- **THEN** torna alla pagina di partenza, sul nuovo indirizzo

### Requirement: Ritorno solo dentro il sito
Dopo l'entrata Accessi SHALL riportare solo a una pagina di questo sito. Se `ritorno` manca o indica un altro sito, SHALL portare alla pagina iniziale.

#### Scenario: Ritorno verso un altro sito
- **WHEN** una persona entra da un indirizzo con `ritorno` uguale a `https://example.com`, `//example.com` oppure `/\example.com`
- **THEN** arriva alla pagina iniziale del sito

### Requirement: Chi è entrato
`GET /api/accessi/sessione` SHALL rispondere come il contratto dell'accesso: nome e ruoli di chi è entrato, oppure nessuna persona. Fra i ruoli SHALL comparire solo quelli della piattaforma.

#### Scenario: Super-Admin entrato
- **GIVEN** una persona entrata come `superadmin`
- **WHEN** apre `/api/accessi/sessione`
- **THEN** legge la risposta dell'esempio `sessione-super-admin`

#### Scenario: Persona senza ruolo
- **GIVEN** una persona entrata come `persona`
- **WHEN** apre `/api/accessi/sessione`
- **THEN** legge la risposta dell'esempio `sessione-senza-ruolo`

#### Scenario: Nessuno è entrato
- **WHEN** apre `/api/accessi/sessione` chi non è entrato, oppure chi ha un cookie inventato
- **THEN** legge la risposta dell'esempio `sessione-assente`

### Requirement: Niente di prezioso nel browser
Accessi SHALL dare al browser solo un cookie senza significato, che il codice della pagina non può leggere e che non parte insieme ai moduli di un altro sito. I lasciapassare che Keycloak dà ad Accessi non SHALL arrivare al browser né finire nel registro del servizio.

#### Scenario: Che cosa riceve il browser
- **GIVEN** una persona appena entrata
- **WHEN** guarda i cookie del sito negli strumenti del browser
- **THEN** il cookie di Accessi è segnato `HttpOnly` e `SameSite=Lax`
- **AND** nessuna risposta di Accessi contiene un lasciapassare di Keycloak

#### Scenario: Registro pulito
- **GIVEN** una persona appena entrata
- **WHEN** si legge il registro di Accessi
- **THEN** non contiene né lasciapassare né il codice con cui Keycloak conferma l'entrata

#### Scenario: Sito in https
- **WHEN** una persona entra da un indirizzo https
- **THEN** i cookie di Accessi sono segnati anche `Secure`

### Requirement: Uscita completa
`POST /api/accessi/esci` SHALL chiudere l'accesso sia in Accessi sia in Keycloak, senza altre domande, e SHALL portare alla pagina iniziale. Solo se l'accesso è già scaduto e Keycloak si ricorda ancora della persona, Keycloak SHALL prima chiederle una conferma. Dopo l'uscita il vecchio cookie non SHALL valere più, nemmeno se qualcuno lo ha copiato.

#### Scenario: Esci
- **GIVEN** una persona entrata
- **WHEN** esce e poi prova a entrare di nuovo
- **THEN** Keycloak le chiede la password

#### Scenario: Esci con un accesso scaduto
- **GIVEN** un accesso scaduto e Keycloak che si ricorda della persona
- **WHEN** la persona esce e, alla domanda "Vuoi disconnetterti?", preme "Disconnessione"
- **THEN** arriva alla pagina iniziale
- **AND** se prova a entrare di nuovo, Keycloak le chiede la password

#### Scenario: Cookie copiato
- **GIVEN** una copia del cookie fatta prima di uscire
- **WHEN** la persona esce e qualcuno usa la copia
- **THEN** Accessi non riconosce nessuno

### Requirement: Scadenza e rinnovo
L'accesso SHALL scadere dopo 15 minuti, o dopo il tempo scritto in `.env`. Finché Keycloak si ricorda della persona, entrare di nuovo SHALL riuscire senza password. Keycloak SHALL dimenticarla dopo un'ora senza rinnovi, o comunque dopo 10 ore.

#### Scenario: Rinnovo
- **GIVEN** un accesso scaduto e Keycloak che si ricorda della persona
- **WHEN** la persona apre `/api/accessi/entra?ritorno=/stato`
- **THEN** arriva a `/stato` senza scrivere la password

#### Scenario: Scadenza definitiva
- **GIVEN** un accesso scaduto e Keycloak che non si ricorda più della persona
- **WHEN** la persona apre `/api/accessi/entra?ritorno=/stato`
- **THEN** Keycloak le chiede la password
- **AND** dopo averla scritta la persona arriva a `/stato`

#### Scenario: Ruolo tolto
- **GIVEN** una persona entrata, a cui viene tolto il ruolo Super-Admin in Keycloak
- **WHEN** il suo accesso scade e si rinnova
- **THEN** Accessi non riporta più quel ruolo

#### Scenario: Accessi si riavvia
- **GIVEN** una persona entrata
- **WHEN** Accessi si riavvia e la persona entra di nuovo
- **THEN** arriva alla pagina di partenza senza scrivere la password

### Requirement: Richieste solo dal nostro sito
Accessi SHALL rifiutare, con la risposta dell'esempio `altro-sito` del contratto, ogni richiesta che può cambiare qualcosa e che il browser dichiara partita da un altro sito.

#### Scenario: Modulo su un altro sito
- **GIVEN** una persona entrata, che apre la pagina di un altro sito
- **WHEN** quella pagina manda un modulo per farla uscire o per creare una federazione
- **THEN** la richiesta riceve il codice 403
- **AND** la persona è ancora dentro e nessuna federazione è stata creata

### Requirement: Entrata non riuscita
Se l'entrata non riesce, Accessi SHALL portare il browser a `/accesso-non-riuscito` entro 6 secondi e SHALL scrivere il motivo nel registro. Chi è già entrato SHALL restare riconosciuto anche con Keycloak spento.

#### Scenario: Keycloak spento
- **GIVEN** Keycloak spento
- **WHEN** una persona apre `/api/accessi/entra`
- **THEN** il browser arriva a `/accesso-non-riuscito`
- **AND** chi era già entrato è ancora riconosciuto

#### Scenario: Conferma ripetuta
- **GIVEN** una persona entrata
- **WHEN** riapre l'indirizzo con cui Keycloak aveva confermato la sua entrata
- **THEN** il browser arriva a `/accesso-non-riuscito`

### Requirement: Entrata dopo un riavvio del database
Quando il database torna dopo uno spegnimento, entrare SHALL riuscire al primo tentativo, senza riavviare Keycloak.

#### Scenario: Il database torna e si entra
- **GIVEN** alcune persone entrate e il database spento con `docker compose stop database`
- **WHEN** qualcuno lancia `pnpm avvia` e una persona entra con la password
- **THEN** arriva alla pagina di partenza al primo tentativo

### Requirement: Impostazioni obbligatorie
Accessi non SHALL avviarsi se manca l'indirizzo di Keycloak o il segreto con cui si presenta a Keycloak, e l'errore SHALL nominare l'impostazione che manca.

#### Scenario: Impostazione mancante
- **GIVEN** nessun segreto nella configurazione
- **WHEN** si avvia il servizio
- **THEN** il servizio si ferma con un errore che nomina `Accesso:Segreto`
