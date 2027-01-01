Commit verificato: 6b010d3763f5c891974ab836b890cbc310f8e99e
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica di `prova-insieme`

Verificatore: `verificatore-insieme`, che non ha scritto né la change né il codice. Prove fatte fra il 31/12/2026 e il 01/01/2027 in un clone pulito del ramo, su Linux, con il Chromium di Playwright già presente.

## Terza verifica

Dopo la verifica del capitolo è cambiato solo `README.md`, in due punti: la memoria usata e il rientro in Keycloak dopo aver riacceso il database.

**Rifatto su `6b010d3`:** le due affermazioni, `pnpm controlla` intero una volta, le regole sui commit, le skill ricaricate con lo strumento Skill.

**Non rifatto, perché codice e prove di questa change sono identici:** i sei esempi a mano, i casi storti, tutti i guasti, le altre parti del README, `pnpm prova:controlli`, il controllo delle librerie. Il capitolo contiene anche la correzione di `accessi.spec.ts` (pull request 13), già provata in una copia nella seconda verifica. I risultati delle sezioni seguenti vengono dalle verifiche precedenti, dove non è scritto altro.

- **Memoria: "circa 1 GB, la maggior parte per Keycloak".** Tre avvii da zero: 0,84, 0,93 e 0,70 GB in tutto, con Keycloak fra 532 e 731 MiB. Riavvio con i dati: 0,84 GB. Il verificatore del capitolo ha misurato circa 1,04 GB. Come misura arrotondata va bene, e Keycloak usa sempre più di due terzi del totale.
- **Rientro in Keycloak.** Ho spento il database, lanciato `pnpm avvia` e riaperto l'indirizzo finché sono entrato:

| Prima di spegnere il database | Tentativi falliti | Entrato al | Keycloak riavviato |
|---|---|---|---|
| nessun accesso | 3, "We are sorry... An internal server error has occurred" | quarto | no |
| un accesso | 1, "We are sorry... Unexpected error..." | secondo | no |
| sei accessi insieme, database spento per 60 secondi | 1, lo stesso messaggio | secondo | no |

La spiegazione del README sui vecchi collegamenti è coerente con ciò che ho visto, ma non ho controllato il registro di Keycloak.

## Seconda verifica

La prima stesura (commit `1aa24bb`) riguardava `3d129a0`. Da allora sono cambiati `web/prove-insieme/stato.spec.ts`, una riga, e `README.md`, quattro punti.

**Rifatto su `8d6033f`:**

- i sei esempi a mano;
- `pnpm controlla` intero, una volta;
- cinque guasti nel codice, nel comando di avvio e nelle prove;
- le frasi nuove del README su rete, Keycloak e porte;
- le regole sui commit e la skill.

**Non rifatto, perché i file interessati sono identici:** i casi storti, le rotture "Accessi dice sempre che il database funziona", "Accessi si chiude", "Il pulsante non fa niente" e "Il pulsante mostra sempre Funziona", le misure di memoria, le altre parti del README, i messaggi delle porte 8080, 5173 e 4173, `pnpm prova:controlli`, il controllo delle librerie. Nelle tabelle è indicato.

## Che cosa non ho provato di persona

Il numero zero in alto riguarda i controlli richiesti dalla specifica e dai task. Queste parti del README restano fuori dalle mie prove:

- **`playwright install chromium`.** Qui il browser c'era già. Nel registro di `Prodotto` su `3d129a0` ho letto che lo stesso comando scarica Chromium e che poi le prove passano.
- **Il primo scaricamento delle immagini** e la sua durata. Qui le immagini di base c'erano già: il mio primo avvio è durato 22 secondi.
- **Il collegamento alle istruzioni di Docker.** La rete di questo ambiente blocca `docs.docker.com`. L'indirizzo compare in un motore di ricerca con il titolo "Get Docker", ma non ho aperto la pagina. Quello di .NET risponde 200.
- **macOS e Windows**, compreso `lsof` su macOS. Su Linux `lsof` funziona.
- **Un computer davvero senza rete.** L'ho imitato rendendo irraggiungibile solo il registro dell'immagine di partenza del sito.

Le immagini del sito e di Accessi sono state costruite con un file aggiuntivo per il proxy dell'ambiente. Non cambia il prodotto.

## Esito della skill `openspec-verify-change`

| Dimensione | Esito |
|---|---|
| Completezza | 3 task su 3, 2 requisiti |
| Correttezza | 2 requisiti su 2 realizzati, 6 esempi su 6 con una prova |
| Coerenza | decisioni del design rispettate |

Nessun problema critico, nessuno da correggere, due suggerimenti.

**Come è stata caricata.** `parte2-verifica` e `openspec-verify-change` sono state ricaricate con lo strumento Skill prima della seconda e della terza verifica. OpenSpec risponde 3 task su 3, `all_done`, change valida.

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

## Casi storti (prima verifica)

| Caso | Che cosa ho visto |
|---|---|
| Database spento da 90 secondi | stessi stati, Keycloak ancora "Funziona" |
| Database, Accessi e Keycloak spenti insieme | "Non risponde", "Non si sa", "Non risponde". Con `pnpm avvia` tornano tutti |
| Database bloccato con `docker compose pause` | "Non risponde", poi "Funziona" appena si sblocca |
| Accessi chiuso di colpo con `kill` | "Non risponde" e "Non si sa". `pnpm avvia` lo riaccende |
| Sito spento | la pagina non si apre: codice 502 |

## Il codice rotto di proposito

Una modifica alla volta, ognuna annullata. Ho rilanciato ogni volta le sei prove della change.

| Modifica | Quando | Prove che falliscono |
|---|---|---|
| Keycloak mostrato sempre come "Funziona" | rifatta | Si spegne Keycloak. Le due seguenti passano: la riaccensione funziona anche dopo un fallimento |
| Database "Non risponde" invece di "Non si sa" | rifatta | Si spegne Accessi. Le seguenti passano |
| `pnpm avvia` ricrea tutti i container | rifatta | Il database si riaccende |
| Tolta la riaccensione dopo ogni prova | nuova | quattro su sei, a catena |
| Registro dell'immagine di partenza irraggiungibile | nuova | solo Il database si riaccende. Con la riaccensione di prima fallivano tutte e sei |
| Accessi dice sempre che il database funziona | prima verifica | Si spegne il database, Il database si riaccende, Il database è ancora spento |
| Accessi si chiude se manca il database | prima verifica | le stesse tre |
| Il pulsante non fa niente | prima verifica | Il database si riaccende, Il database è ancora spento |
| Il pulsante mostra sempre "Funziona" | prima verifica | Il database è ancora spento |

L'esempio "Piattaforma appena avviata" non è mai fallito per una modifica mirata alla pagina o al servizio. Un tentativo sbagliato della prima verifica, che non si compilava, aveva fatto fallire tutte e sei le prove.

## Il README

### Le frasi nuove

- **"Il comando ha bisogno della rete anche dopo la prima volta".** Vero per chi ha l'immagine di partenza solo nella memoria di costruzione, come succede seguendo il README. Con il registro irraggiungibile `pnpm avvia` si ferma con `failed to resolve source metadata` e Accessi, che avevo spento, resta spento. Se invece l'immagine è stata scaricata a parte con `docker pull`, il comando riesce.
- **`docker compose up --wait` senza rete.** Nella stessa situazione riaccende Accessi. Funziona anche dopo `pnpm ferma`.
- **"Se non hai cambiato il codice".** Vero: dopo una modifica al titolo della pagina `up --wait` mostra ancora quello vecchio, `pnpm avvia` quello nuovo.
- **Keycloak senza database.** Resta "Funziona", come scritto.
- **Porte 8081 e 8082**, provate in una copia unita a `capitolo/2.2` (`a057988`). Con la 8081 fallisce "Porta occupata" con `listen EADDRINUSE: address already in use 127.0.0.1:8081`; 18 prove non partono. Con la 8082 fallisce "Un altro database", le altre 19 passano e l'errore è alla fine. Liberata la porta, il lancio seguente passa: 20 su 20.

### Le altre parti (prima verifica)

Ho provato, nell'ordine in cui sono scritti, i comandi e i risultati descritti.

- **Avvio.** Senza `.env` si ferma e lo dice. Con `.env` si accende: due righe `ERROR: relation ... does not exist` al primo avvio, nessuna al secondo. I quattro indirizzi si aprono e l'utente `admin` entra in Keycloak.
- **Memoria.** Quattro misure di `docker stats`: totale fra 755 e 877 MiB, Keycloak fra 568 e 666. Il testo di allora diceva "circa 800 MB": ora vale la terza verifica.
- **`pnpm ferma`.** Spegne tutto e i dati restano. Senza `.env` non spegne niente: i cinque container restano accesi.
- **Ripartire da zero.** Con le password cambiate, senza `down --volumes` il database risulta "Non risponde" e la nuova password di `admin` è rifiutata. Dopo `down --volumes` tutto funziona.
- **`pnpm sito`.** Le pagine si aprono anche con la piattaforma spenta. Ctrl+C, imitato con lo stesso segnale, scrive `ELIFECYCLE`.
- **Porte 8080, 5173 e 4173 occupate.** I messaggi sono quelli scritti, compreso quello del sito già avviato. Liberata la 8080, `pnpm avvia` si completa. Se si rinuncia, `pnpm ferma` toglie tutto.
- **`PORTA=8090`.** Funziona con la 8080 occupata. `pnpm sito` trova le parti solo dopo la modifica a `web/vite.config.ts`, come scritto.
- **Controlli e dati di chi lavora.** Con la piattaforma accesa e una tabella mia, `pnpm prova:insieme` passa: i miei container non si riavviano e la tabella resta.
- **File nominati.** Esistono tutti; `.env` si crea con il comando indicato.

## Problemi, in ordine di gravità

1. **Suggerimento. Un errore di Docker Hub può ancora far fallire i controlli.** La prova "Il database si riaccende" lancia `pnpm avvia`, come chiede la specifica, e così fanno tre prove dell'avvio. Adesso però un errore passeggero non trascina più le prove seguenti di questa change. Se `Prodotto` fallisce con `failed to resolve source metadata`, basta rilanciarlo.
2. **Suggerimento. Il messaggio di Keycloak non è sempre quello citato.** `README.md`, "Spegnere una parte per prova": chi non era mai entrato prima legge "We are sorry... An internal server error has occurred", non "Unexpected error". È proprio il caso di chi segue il README nell'ordine. Basterebbe citare solo "We are sorry...". Il rimedio scritto funziona comunque.

**I tre problemi della prima verifica sono chiusi.** Il container lasciato dalla prova sulla porta 8082 non resta più: la correzione è nella pull request 13, già unita a `capitolo/2.2`, e adesso anche in questo ramo. Le frasi del README su porte e Keycloak sono corrette.

Un'osservazione senza richiesta: subito dopo un `pause` e `unpause` del database, `pnpm avvia` può fallire con `database-1 is unhealthy`, perché Docker ricontrolla la salute ogni 30 secondi. Mi è successo due volte. Nessun percorso del README usa `pause`.

## Regole

- **File cambiati.** `README.md`, `web/prove-insieme/stato.spec.ts` e le tre caselle di `tasks.md`: quelli dichiarati, oltre a questo rapporto. Le specifiche della change sono uguali a quelle approvate.
- **`.github/workflows/`, `controlli/`, `.claude/` e `CLAUDE.md`** sono identici a `main`.
- **Procedura.** Il primo commit, `d60b5dd`, è vuoto e contiene `Apply: ready 0/3`. Seguono tre commit, uno per task. Per la correzione: `36f9a97` riapre i task 1.1 e 2.1, `bca9216` è vuoto con `Apply: ready 1/3`, poi un commit per ogni task richiuso. Per il README: `0e3b267` riapre il task 2.1, `e4fe99e` è vuoto con `Apply: ready 2/3`, `6b010d3` lo richiude. Tutti hanno `Agente: implementatore-insieme`. L'implementatore ha dichiarato di aver caricato `openspec-apply-change` tutte e tre le volte: la dichiarazione mi è stata riferita dal coordinatore.
- **`pnpm controlla`:** riuscito su `6b010d3`, in poco più di 2 minuti. 6 elementi di OpenSpec, 8 prove di Accessi, 19 del sito, 20 sulla piattaforma. `pnpm prova:controlli`: 48 casi, come previsto (prima verifica).
- **Librerie.** Nessuna vulnerabilità nota da `pnpm audit` e da `dotnet list package --vulnerable`. La change non aggiunge librerie (prima verifica).
- **GitHub.** Sul commit verificato `Prodotto` è verde. `Procedura` è rosso in attesa di questo aggiornamento. Sul commit del primo rapporto `Prodotto` era fallito per un errore 502 di Docker Hub: da lì nasce la correzione della riaccensione.

## Che cosa l'autore può provare in cinque minuti

1. `cp .env.example .env`, poi `pnpm avvia`, e apri `http://localhost:8080/stato`.
2. `docker compose stop database`, premi "Controlla di nuovo": Database "Non risponde", Accessi "Funziona".
3. `pnpm avvia`, premi di nuovo: tutto "Funziona".
4. Ripeti con `accessi`: Database diventa "Non si sa".
5. `pnpm ferma`.
