# Spec Delta

## MODIFIED Requirements

### Requirement: Dalla pagina al database
Una federazione creata dal Super-Admin in `/federazioni` SHALL restare nell'elenco anche dopo aver ricaricato la pagina. Una federazione rifiutata non SHALL comparire.

#### Scenario: Crea e ritrova
- **GIVEN** la piattaforma avviata con `pnpm avvia` e una persona entrata come Super-Admin
- **WHEN** apre `http://localhost:8080/federazioni`, crea "Federazione Nuoto" con indirizzo `nuoto` e ricarica la pagina
- **THEN** trova "Federazione Nuoto" nell'elenco

#### Scenario: Indirizzo già usato
- **GIVEN** una persona entrata come Super-Admin e "Federazione Nuoto" creata con indirizzo `nuoto`
- **WHEN** prova a creare "Nuoto Due" con indirizzo `nuoto`
- **THEN** legge "Questo indirizzo è già usato da un'altra federazione."
- **AND** dopo aver ricaricato la pagina "Nuoto Due" non c'è
