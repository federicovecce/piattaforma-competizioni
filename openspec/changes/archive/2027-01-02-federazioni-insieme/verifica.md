Commit verificato: f32cdc798fa6108887a1b3d46ba9a2a786836b94
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica di federazioni-insieme

Verificatore: `verificatore-insieme`, che non ha scritto niente di questa change. Skill `openspec-verify-change` caricata con lo strumento `skill`.

| Aspetto | Esito |
|---|---|
| Completezza | 3 task su 3, 2 requisiti |
| Correttezza | 2 requisiti su 2, 4 esempi su 4 provati e coperti da una prova |
| Coerenza | le decisioni di `design.md` sono rispettate |

**Esito:** nessun problema critico o importante, 2 minori.

## Esempi provati a mano

Con un browser guidato passo per passo, sulla piattaforma avviata con `pnpm avvia` in un clone pulito. Pagina, servizio e database erano veri.

| Esempio | Che cosa ho visto |
|---|---|
| Crea e ritrova | "Federazione Nuoto: nuoto" nell'elenco, anche dopo aver ricaricato; la riga è nella tabella |
| Indirizzo già usato | "Questo indirizzo è già usato da un'altra federazione."; dopo aver ricaricato "Nuoto Due" non c'è. Lo stesso con `NUOTO` |
| Database spento | "Il servizio non riesce a usare i suoi dati. Riprova fra poco."; i due campi sono rimasti pieni |
| Il database torna | dopo `pnpm avvia` un solo clic salva; la federazione compare una volta; Accessi ha lo stesso container e la stessa ora di avvio |

"Il database torna" è riuscito 6 volte su 6. In 3 di queste avevo fatto prima 25 letture insieme, per lasciare più collegamenti aperti verso il database.

Casi storti:

- campi vuoti: un messaggio per campo;
- solo tastiera: la federazione si crea;
- doppio clic: una sola federazione;
- schermo largo 320 pixel: la pagina non scorre di lato;
- pagina aperta con il database spento: "Non riesco a leggere le federazioni. Ricarica la pagina per riprovare.";
- Accessi spento: "Non so se la federazione è stata salvata...", come deciso dall'autore.

## Prove automatiche

- `pnpm controlla` intero: riuscito. 38 prove su 38 sulla piattaforma intera, 42 su 42 sul sito.
- Le quattro prove nuove, ripetute 5 volte: 20 su 20.
- Nessuna risposta finta in `web/prove-insieme/`. In "Il database torna" c'è un solo clic dopo `avvia()`, senza tentativi ripetuti.
- La tabella si svuota solo nel progetto Docker `piattaforma-prove`. Con dei finti comandi `docker` e `pnpm` ho letto che cosa lanciano le prove quando chi lavora ha già impostato un altro progetto, un'altra porta e un'altra password: usano comunque `piattaforma-prove`, la porta 8081 e le password di esempio. Durante le prove Docker ha registrato eventi solo per quel progetto.

Nove guasti introdotti nella mia copia, tutti scoperti:

| Guasto | Prove che falliscono |
|---|---|
| il servizio risponde 201 senza salvare | Crea e ritrova, Indirizzo già usato, Il database torna |
| il doppione sostituisce il nome | Indirizzo già usato |
| indirizzo non unico nel database | Indirizzo già usato |
| si salvano due righe | Crea e ritrova, Indirizzo già usato, Il database torna |
| la pagina svuota i campi dopo un errore | Database spento, Il database torna |
| la pagina non riconosce il 503 | Database spento, Il database torna |
| il primo salvataggio dopo il guasto fallisce ancora | Il database torna |
| `pnpm avvia` riavvia Accessi | Il database torna, sull'elenco |
| `pnpm avvia` ricrea Accessi e aspetta che sia pronto | Il database torna, sull'ora di avvio |

## README

Ho seguito i comandi in un clone pulito. Per non toccare i dati dell'autore ho cambiato due cose: il nome del progetto in `compose.yaml` e la porta in `.env`.

- Ogni file e cartella nominati esistono. Gli indirizzi della tabella rispondono.
- Dopo l'avvio ci sono cinque parti accese e `accessi-migrazioni` in `Exited (0)`. La memoria era circa 1,1 GB.
- Dopo `pnpm ferma` e `pnpm avvia` le federazioni ci sono ancora.
- Una migrazione nuova e giusta si applica, le vecchie si saltano.
- **"Non modificare un file già applicato: la modifica non avrebbe effetto": provata, è vera.** Ho aggiunto una colonna in `001-federazioni.sql`: `pnpm avvia` è riuscito e la colonna non è nata. Su un database vuoto il file cambiato si applicherebbe: questo l'ho dedotto dal codice.
- Migrazione sbagliata, con la piattaforma accesa e poi spenta: `pnpm avvia` si ferma con `exit 1`, Accessi non parte, il registro nomina il file e il motivo. Anche la migrazione giusta che la precedeva è stata annullata. Corretto il file, `pnpm avvia` riesce e le 9 federazioni ci sono ancora.
- `pnpm sito` mostra le federazioni vere con la piattaforma accesa, e si apre anche con la piattaforma spenta.
- Cambio di `PORTA` in 8090 e `docker compose down --volumes`: funzionano.
- `pnpm ferma` senza `.env` non spegne niente e scrive il messaggio indicato. Se è impostata `COMPOSE_PROJECT_NAME` spegne lo stesso. Il README non nomina mai quella variabile, quindi per chi lo segue la frase è vera.

## Regole

- Le specifiche sono quelle approvate in `af1c5ce`: cambiano solo le tre spunte.
- Il commit con `Apply: ready 0/3` precede il primo codice. Seguono tre commit, uno per task, tutti di `implementatore-insieme`, che ha dichiarato di aver caricato la skill.
- I file toccati sono `README.md`, la prova nuova e `tasks.md`. `.github/`, `controlli/`, `.claude/` e `CLAUDE.md` sono uguali a `main`.
- `Prodotto` è verde su questo commit. `Procedura` è rosso per un solo motivo: mancava questo rapporto.
- Nessuna vulnerabilità nota in `pnpm audit`, `servizi/Accessi` e `servizi/Accessi.Prove`. Nessun segreto, email o percorso personale nei file cambiati.
- La change non aggiunge tabelle, query fra servizi o librerie.

## Problemi minori

1. **`README.md:126`: il registro delle migrazioni contiene altre righe che possono confondere.** Anche quando va tutto bene comincia con `Cannot load library libgssapi_krb5.so.2` e `Error: libgssapi_krb5.so.2: cannot open shared object file`. Chi cerca l'errore può fermarsi lì. Inoltre Docker scrive `accessi-migrazioni-1  |` davanti a ogni riga, quindi la riga da cercare non "comincia" proprio con quelle parole. Basterebbe una frase nel README.
2. **`servizi/Accessi/Migrazioni.cs:34`, fuori da questa change: il registro può dire "Migrazione applicata" per un file poi annullato.** Con `003` giusta e `004` sbagliata si legge `Migrazione applicata: 003-telefono.sql` e subito dopo `Migrazioni non riuscite, niente è cambiato`. Il database è corretto e il README lo spiega, ma le due righe sembrano contraddirsi.

## Che cosa non ho provato

Sono parti del capitolo 2.2 che questa change non cambia, quindi non contano fra i controlli non eseguiti: `lsof`, l'errore temporaneo di Keycloak dopo il ritorno del database, i messaggi di porta occupata per 5173 e 4173, l'avvio senza rete. Con un lettore di schermo vero non si prova, per scelta dell'autore.

## Da provare a mano in cinque minuti

1. `pnpm avvia`, apri `http://localhost:8080/federazioni`, crea "Federazione Nuoto" con `nuoto` e ricarica: c'è ancora.
2. Crea "Nuoto Due" con `nuoto`: leggi che l'indirizzo è già usato.
3. Scrivi un'altra federazione, lancia `docker compose stop database` e premi il pulsante: leggi il messaggio e i campi restano pieni.
4. Lancia `pnpm avvia` e premi una volta: la federazione compare una volta sola.
