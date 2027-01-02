# Tasks

## 1. Entrare

- [x] 1.1 Crea l'area `piattaforma` in `infra/keycloak/`, importala all'avvio e aggiungi le variabili a `compose.yaml` e `.env.example`. Verifica: passano "Manca una riga in .env" e le prove di `avvio-della-piattaforma`, con "Area di un altro" adattata; l'area risponde a `/keycloak/realms/piattaforma`
- [x] 1.2 Collega Accessi a Keycloak: impostazioni obbligatorie, `GET /api/accessi/entra`, ritorno alla pagina di partenza, e `entraCome` in `comandi.ts`. Verifica: passano "Persone di prova", "Entra e torna", "Password sbagliata", "Un'altra porta", "Dati già presenti" e, in xUnit, "Impostazione mancante"
- [x] 1.3 Rispondi a `GET /api/accessi/sessione`. Verifica: passano "Super-Admin entrato", "Persona senza ruolo" e "Nessuno è entrato", confrontate con `contratti/accesso.json`
- [x] 1.4 Riporta solo a pagine di questo sito. Verifica: passa "Ritorno verso un altro sito"

## 2. Proteggere la sessione

- [x] 2.1 Conserva le sessioni nella memoria di Accessi e dai al browser il solo cookie protetto; porta il registro di ASP.NET Core a `Warning`. Verifica: passano "Che cosa riceve il browser", "Registro pulito" e, in xUnit, "Sito in https"
- [x] 2.2 Rispondi a `POST /api/accessi/esci`. Verifica: passano "Esci", "Esci con un accesso scaduto" e "Cookie copiato"
- [x] 2.3 Rifiuta le richieste che partono da un altro sito. Verifica: passa "Modulo su un altro sito", con una pagina servita da `127.0.0.1` e una da un'altra porta di `localhost`, e in xUnit ogni valore di `Sec-Fetch-Site`

## 3. Scadenza e guasti

- [x] 3.1 Fai scadere l'accesso dopo il tempo di `DURATA_ACCESSO`. Verifica: con una durata di pochi secondi passano "Rinnovo", "Scadenza definitiva" e "Ruolo tolto"; passa "Accessi si riavvia"
- [x] 3.2 Porta a `/accesso-non-riuscito` ogni entrata che non riesce. Verifica: passano "Keycloak spento" e "Conferma ripetuta"
- [ ] 3.3 Fai controllare a Keycloak i collegamenti al database. Verifica: passa "Il database torna e si entra", che fallisce se si toglie l'impostazione; prima dello spegnimento entrano più persone insieme, perché Keycloak apra più collegamenti

## 4. Ciò che c'è già

- [ ] 4.1 Fai entrare come `superadmin` le prove di `percorso-delle-federazioni.spec.ts` e conserva l'indirizzo del browser in `web/vite.config.ts`. Verifica: `pnpm controlla` passa; a mano, con la piattaforma avviata e `pnpm sito`, si entra e si esce restando sulla porta 5173
