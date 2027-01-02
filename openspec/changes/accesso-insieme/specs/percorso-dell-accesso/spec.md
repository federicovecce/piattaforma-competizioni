# Spec Delta

## Purpose

Garantire che una persona entri dal sito, arrivi dove voleva andare, lavori finché il suo accesso vale e capisca che cosa fare quando scade.

## ADDED Requirements

### Requirement: Dalla pagina riservata e ritorno
Chi apre una pagina riservata senza essere entrato SHALL passare dall'accesso e tornare a quella pagina. Chi non ha il ruolo SHALL essere rifiutato sia dalla pagina sia dal servizio.

#### Scenario: Entra e torna alle federazioni
- **GIVEN** la piattaforma avviata con `pnpm avvia` e nessuno entrato
- **WHEN** una persona apre `http://localhost:8080/federazioni` ed entra come `superadmin`
- **THEN** si trova su `/federazioni`, legge "Ada Prova, Super-Admin" e può creare una federazione

#### Scenario: Persona senza ruolo
- **GIVEN** nessuno entrato
- **WHEN** una persona apre `/federazioni` ed entra come `persona`
- **THEN** legge "Questa pagina è riservata al Super-Admin."
- **AND** se dalla stessa finestra chiede direttamente al servizio di creare una federazione, riceve il codice 403

### Requirement: Uscita dal sito
Dopo "Esci" la pagina riservata SHALL chiedere di nuovo la password.

#### Scenario: Esci e riprova
- **GIVEN** una persona entrata come `superadmin`
- **WHEN** preme "Esci" e riapre `/federazioni`
- **THEN** Keycloak le chiede nome utente e password

### Requirement: Scadenza mentre si lavora
Quando l'accesso scade e Keycloak si ricorda della persona, ricaricare la pagina SHALL bastare per continuare. Ciò che si stava scrivendo SHALL potersi salvare dopo essere entrati di nuovo.

#### Scenario: Rinnovo senza password
- **GIVEN** la pagina `/federazioni` aperta e l'accesso scaduto
- **WHEN** la persona ricarica la pagina
- **THEN** rivede `/federazioni` con il suo nome, senza scrivere la password

#### Scenario: Scaduto durante il salvataggio
- **GIVEN** i campi compilati e l'accesso scaduto
- **WHEN** la persona preme "Crea federazione", entra in un'altra scheda, torna e preme di nuovo il pulsante
- **THEN** la federazione compare nell'elenco una volta sola, senza aver riscritto i campi

#### Scenario: Keycloak non ricorda più
- **GIVEN** la pagina `/federazioni` aperta, l'accesso scaduto e la sessione chiusa anche in Keycloak
- **WHEN** la persona ricarica la pagina
- **THEN** Keycloak le chiede nome utente e password
- **AND** dopo averli scritti torna a `/federazioni`

### Requirement: Keycloak spento
Con Keycloak spento chi è già entrato SHALL poter continuare, e chi vuole entrare SHALL leggere che l'accesso non ha funzionato.

#### Scenario: Entrare con Keycloak spento
- **GIVEN** una persona entrata come `superadmin` e poi Keycloak spento con `docker compose stop keycloak`
- **WHEN** lei crea una federazione e un'altra persona preme "Entra"
- **THEN** la federazione viene creata
- **AND** l'altra persona legge "Non sei entrato"
