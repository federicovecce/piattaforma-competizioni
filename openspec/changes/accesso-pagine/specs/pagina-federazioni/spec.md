# Spec Delta

## ADDED Requirements

### Requirement: Accesso scaduto durante il salvataggio
Se il servizio rifiuta il salvataggio perché l'accesso è scaduto, la pagina SHALL dirlo, SHALL conservare ciò che la persona ha scritto e SHALL permettere di entrare di nuovo in un'altra scheda. Se lo rifiuta perché manca il ruolo, SHALL mostrare la frase del servizio.

#### Scenario: Accesso scaduto
- **GIVEN** il servizio che risponde con l'esempio `accesso-mancante` del contratto dell'accesso
- **WHEN** la persona preme "Crea federazione"
- **THEN** legge "Il tuo accesso è scaduto. Entra di nuovo in un'altra scheda, poi torna qui e premi ancora il pulsante."
- **AND** il collegamento "Entra in un'altra scheda" apre l'accesso senza chiudere questa pagina
- **AND** i campi contengono ancora ciò che ha scritto

#### Scenario: Salvataggio dopo essere rientrati
- **GIVEN** il messaggio di accesso scaduto e una persona che è entrata di nuovo in un'altra scheda
- **WHEN** torna alla prima scheda e preme "Crea federazione"
- **THEN** la federazione viene creata e il messaggio non c'è più

#### Scenario: Ruolo tolto mentre si lavora
- **GIVEN** il servizio che risponde con l'esempio `ruolo-mancante` del contratto dell'accesso
- **WHEN** la persona preme "Crea federazione"
- **THEN** legge "Solo il Super-Admin può farlo."
- **AND** i campi contengono ancora ciò che ha scritto

## MODIFIED Requirements

### Requirement: Elenco nella pagina
La pagina `/federazioni` SHALL avere il titolo "Federazioni" e SHALL mostrare al Super-Admin nome e indirizzo di ogni federazione, nell'ordine ricevuto dal servizio. Se non ce ne sono, o se l'elenco non arriva entro 5 secondi, SHALL dirlo con una frase.

#### Scenario: Elenco delle federazioni
- **GIVEN** due federazioni salvate e una persona entrata come Super-Admin
- **WHEN** apre `/federazioni`
- **THEN** legge nome e indirizzo di entrambe

#### Scenario: Nessuna federazione
- **GIVEN** nessuna federazione salvata e una persona entrata come Super-Admin
- **WHEN** apre `/federazioni`
- **THEN** legge "Non c'è ancora nessuna federazione."

#### Scenario: Elenco non disponibile
- **GIVEN** una persona entrata come Super-Admin e il servizio che alla richiesta dell'elenco risponde con un errore diverso da un accesso mancante, risponde in modo incomprensibile o non risponde entro 5 secondi
- **WHEN** apre `/federazioni`
- **THEN** legge "Non riesco a leggere le federazioni. Ricarica la pagina per riprovare."
- **AND** non legge "Non c'è ancora nessuna federazione."
