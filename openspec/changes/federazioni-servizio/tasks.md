# Tasks

## 1. La tabella

- [x] 1.1 Crea la migrazione `001-federazioni.sql`, il comando `migra` e il container `accessi-migrazioni`. Verifica: passano sulla piattaforma avviata le prove "Primo avvio" (con la tabella al posto dell'elenco) e "Migrazione che non riesce", e quelle del capitolo 2.2

## 2. Le operazioni

- [x] 2.1 Rispondi a `GET /api/accessi/federazioni`. Verifica: passano "Elenco in ordine", con righe inserite dalla prova, "Nessuna federazione" e "Primo avvio" con l'elenco
- [x] 2.2 Controlla i campi di `POST /api/accessi/federazioni`. Verifica: passano in xUnit "Campi mancanti", "Solo spazi", "Campi sbagliati" e "Indirizzo scritto male"
- [ ] 2.3 Salva la federazione. Verifica: passano "Federazione creata", "Spazi e maiuscole", "Valori al limite" e "Avvio ripetuto"
- [ ] 2.4 Rifiuta un indirizzo già usato. Verifica: passano "Indirizzo già usato", "Nello stesso momento" e "Creazione rifiutata"

## 3. I guasti

- [ ] 3.1 Rispondi con gli errori del contratto quando la richiesta non si capisce o il database non risponde. Verifica: passano in xUnit "Richiesta incomprensibile" e "Database spento", anche con un database che accetta la connessione e tace
