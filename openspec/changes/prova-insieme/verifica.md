Commit verificato: 3d129a08c63166b6e9567b6cdd572585f4e7ae10
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica di `prova-insieme`

Verificatore: `verificatore-insieme`, che non ha scritto né la change né il codice. Prove fatte il 31/12/2026 in un clone pulito del ramo, su Linux, con il Chromium di Playwright già presente.

## Che cosa non ho provato di persona

Il numero zero in alto riguarda i controlli richiesti dalla specifica e dai task. Queste parti del README restano fuori dalle mie prove:

- **`playwright install chromium`.** Qui il browser c'era già. Nel registro di `Prodotto` su questo commit ho letto che lo stesso comando scarica Chromium e che poi le prove passano.
- **Il primo scaricamento delle immagini** e la sua durata. Qui le immagini di base c'erano già: il mio primo avvio è durato 22 secondi.
- **Il collegamento alle istruzioni di Docker.** La rete di questo ambiente blocca `docs.docker.com`. L'indirizzo compare in un motore di ricerca con il titolo "Get Docker", ma non ho aperto la pagina. Quello di .NET risponde 200.
- **macOS e Windows**, compreso `lsof` su macOS. Su Linux `lsof` funziona.

Le immagini del sito e di Accessi sono state costruite con un file aggiuntivo per il proxy dell'ambiente. Non cambia il prodotto.

## Esito della skill `openspec-verify-change`

| Dimensione | Esito |
|---|---|
| Completezza | 3 task su 3, 2 requisiti |
| Correttezza | 2 requisiti su 2 realizzati, 6 esempi su 6 con una prova |
| Coerenza | decisioni del design rispettate |

Nessun problema critico, un problema da correggere, due suggerimenti.

**Come è stata caricata.** Le istruzioni erano già presenti all'avvio. L'ho anche caricata con lo strumento Skill prima di scrivere il rapporto: sono le stesse. `parte2-verifica` è stata caricata all'inizio.

**Non applicabile:** database separabile e isolamento fra federazioni. La change aggiunge solo prove e README.

## Gli esempi, provati a mano

Piattaforma accesa con `pnpm avvia`, container spenti con i comandi della specifica, pagina letta con Chromium guidato da uno script mio.

| Esempio | Accessi | Database | Keycloak |
|---|---|---|---|
| Piattaforma appena avviata | Funziona | Funziona | Funziona |
| Si spegne il database | Funziona | Non risponde | Funziona |
| Si spegne Accessi | Non risponde | Non si sa | Funziona |
| Si spegne Keycloak | Funziona | Funziona | Non risponde |
| Il database è ancora spento (stessa pagina, pulsante) | Funziona | Non risponde | Funziona |
| Il database si riaccende (stessa pagina, `pnpm avvia`, pulsante) | Funziona | Funziona | Funziona |

Dopo ogni spegnimento le altre quattro parti erano accese. Nell'ultimo esempio l'ora di avvio di Accessi e Keycloak è rimasta identica: è cambiata solo quella del database.

## Casi storti

| Caso | Che cosa ho visto |
|---|---|
| Database spento da 90 secondi | stessi stati, Keycloak ancora "Funziona" |
| Database, Accessi e Keycloak spenti insieme | "Non risponde", "Non si sa", "Non risponde". Con `pnpm avvia` tornano tutti |
| Database bloccato con `docker compose pause` | "Non risponde", poi "Funziona" appena si sblocca |
| Accessi chiuso di colpo con `kill` | "Non risponde" e "Non si sa". `pnpm avvia` lo riaccende |
| Sito spento | la pagina non si apre: codice 502 |

## Il codice rotto di proposito

Sette modifiche, una alla volta, ognuna annullata. Ho rilanciato le sei prove della change, che senza modifiche passano tutte.

| Modifica | Prove che falliscono |
|---|---|
| Keycloak mostrato sempre come "Funziona" | Si spegne Keycloak |
| Database "Non risponde" invece di "Non si sa" | Si spegne Accessi |
| Accessi dice sempre che il database funziona | Si spegne il database, Il database si riaccende, Il database è ancora spento |
| Accessi si chiude se manca il database | le stesse tre |
| `pnpm avvia` ricrea tutti i container | Il database si riaccende |
| Il pulsante non fa niente | Il database si riaccende, Il database è ancora spento |
| Il pulsante mostra sempre "Funziona" | Il database è ancora spento |

L'esempio "Piattaforma appena avviata" non è mai fallito per una modifica mirata. Un primo tentativo sbagliato, che non si compilava, ha fatto fallire tutte e sei le prove.

## Il README

Ho provato, nell'ordine in cui sono scritti, i comandi e i risultati descritti.

- **Avvio.** Senza `.env` si ferma e lo dice. Con `.env` si accende: due righe `ERROR: relation ... does not exist` al primo avvio, nessuna al secondo. I quattro indirizzi si aprono e l'utente `admin` entra in Keycloak.
- **Memoria.** Quattro misure di `docker stats`: totale fra 755 e 877 MiB, Keycloak fra 568 e 666. "Circa 800" e "quasi 700" vanno bene come esempio.
- **`pnpm ferma`.** Spegne tutto e i dati restano. Senza `.env` non spegne niente: i cinque container restano accesi.
- **Ripartire da zero.** Con le password cambiate, senza `down --volumes` il database risulta "Non risponde" e la nuova password di `admin` è rifiutata. Dopo `down --volumes` tutto funziona.
- **`pnpm sito`.** Le pagine si aprono anche con la piattaforma spenta. Ctrl+C, imitato con lo stesso segnale, scrive `ELIFECYCLE`.
- **Porte 8080, 5173 e 4173 occupate.** I messaggi sono quelli scritti, compreso quello del sito già avviato. Liberata la 8080, `pnpm avvia` si completa. Se si rinuncia, `pnpm ferma` toglie tutto.
- **`PORTA=8090`.** Funziona con la 8080 occupata. `pnpm sito` trova le parti solo dopo la modifica a `web/vite.config.ts`, come scritto.
- **Controlli e dati di chi lavora.** Con la piattaforma accesa e una tabella mia, `pnpm prova:insieme` passa: i miei container non si riavviano e la tabella resta.
- **File nominati.** Esistono tutti; `.env` si crea con il comando indicato.

Con la porta 8082 occupata il README non basta: è il problema 1.

## Problemi, in ordine di gravità

1. **Da correggere. Dopo la porta 8082 occupata, "chiudi il programma e riprova" non funziona.** Le prove lasciano un container, `piattaforma-prove-altro-accessi`, e ogni lancio seguente fallisce subito sulla prima prova, "Manca il file delle password", con un messaggio che non parla della porta. Vale anche per `pnpm controlla`.
   - **Dove:** `web/prove-insieme/accessi.spec.ts:55`. `compose('run', ...)` è fuori dal `try`, quindi il container creato e mai partito non viene tolto; nemmeno la pulizia di `web/prove-insieme/preparazione.ts` lo toglie. Il codice è della change `servizio-accessi`; il README che promette la ripresa è di questa change.
   - **Come rifarlo:** occupa la 8082, per esempio con `node -e "require('net').createServer().listen(8082,'127.0.0.1')"`; lancia `pnpm prova:insieme` (1 fallita, 19 passate); chiudi il programma e rilancia (1 fallita, 19 non eseguite).
   - **Come uscirne oggi:** `docker rm --force piattaforma-prove-altro-accessi`.
   - **Perché non è critico:** nessun esempio della specifica è violato, la piattaforma e i dati non sono toccati e serve una porta occupata.
2. **Suggerimento.** `README.md`, "Se la porta è occupata": con la 8081 il messaggio è `listen EADDRINUSE: address already in use 127.0.0.1:8081`, dentro una prova fallita. Con la 8082 le altre prove continuano e l'errore arriva alla fine. "Il comando si ferma e lo dice" è impreciso per queste due porte.
3. **Suggerimento.** `README.md`, "Spegnere una parte per prova": con il database spento Keycloak resta "Funziona", perché la pagina gli chiede solo un indirizzo pubblico. Una frase eviterebbe di credere che tutto l'accesso funzioni ancora. L'accesso con il database spento non l'ho provato.

Un'osservazione senza richiesta: subito dopo un `pause` e `unpause` del database, `pnpm avvia` può fallire con `database-1 is unhealthy`, perché Docker ricontrolla la salute ogni 30 secondi. Mi è successo due volte. Nessun percorso del README usa `pause`.

## Regole

- **File cambiati.** `README.md`, `web/prove-insieme/stato.spec.ts` e le tre caselle di `tasks.md`: quelli dichiarati. Le specifiche della change sono uguali a quelle approvate.
- **`.github/workflows/`, `controlli/`, `.claude/` e `CLAUDE.md`** sono identici a `main`.
- **Procedura.** Il primo commit, `d60b5dd`, è vuoto e contiene `Apply: ready 0/3`. Seguono tre commit, uno per task, tutti con `Agente: implementatore-insieme`. L'implementatore ha dichiarato di aver caricato `openspec-apply-change`: la dichiarazione mi è stata riferita dal coordinatore.
- **`pnpm controlla`:** riuscito, in 2 minuti. 6 elementi di OpenSpec, 8 prove di Accessi, 19 del sito, 20 sulla piattaforma. `pnpm prova:controlli`: 48 casi, come previsto.
- **Librerie.** Nessuna vulnerabilità nota da `pnpm audit` e da `dotnet list package --vulnerable`. La change non aggiunge librerie.
- **GitHub.** Sul commit verificato `Prodotto` è verde. `Procedura` è rosso per un solo motivo: mancava questo rapporto.

## Che cosa l'autore può provare in cinque minuti

1. `cp .env.example .env`, poi `pnpm avvia`, e apri `http://localhost:8080/stato`.
2. `docker compose stop database`, premi "Controlla di nuovo": Database "Non risponde", Accessi "Funziona".
3. `pnpm avvia`, premi di nuovo: tutto "Funziona".
4. Ripeti con `accessi`: Database diventa "Non si sa".
5. `pnpm ferma`.
