Commit verificato: 2806f20e1f795735f5e9e61796022ec2e10dc3e9
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica del capitolo 2.3

Verificatore: `verificatore-capitolo`, che non ha scritto niente di questo capitolo. Prove fatte l'1/1/2027 in un clone pulito di `capitolo/2.3`, su Linux, con Node.js 24.24.0, pnpm 12.31.0, .NET SDK 10.0.405, Docker 29.7.2, Compose 5.5.0 e Chromium. Skill `parte2-verifica` e `openspec-verify-change` caricate con lo strumento `skill`.

**Esito:** nessun problema critico, due importanti, quattro minori. Dalla pagina si crea una federazione, la si ritrova e si capiscono gli errori. Manca il secondo sì dell'autore, che arriva dopo questo rapporto.

## Problemi

### Critici

Nessuno.

### Importanti

1. **Una federazione può essere salvata anche se la pagina ha detto "Riprova fra poco".**
   - **Quando succede:** il database si blocca senza spegnersi (`docker compose pause database`) e Accessi ha già un collegamento aperto. La pagina mostra "Il servizio non riesce a usare i suoi dati. Riprova fra poco.". Quando il database riparte, la federazione viene salvata lo stesso. Chi preme di nuovo legge "Questo indirizzo è già usato da un'altra federazione.", anche se è la sua.
   - **Quante volte:** 12 su 12 con richieste dirette e 4 su 4 dalla pagina. Non succede con il database spento (`stop`), con la tabella bloccata da un altro (0 su 3), senza un collegamento già aperto (0 su 3) o dopo una lettura già fallita (0 su 3).
   - **Perché non è critico:** nessun esempio della specifica è violato e non nascono doppioni. Il design approvato lo dice: "risponde 503 ma la federazione potrebbe esserci già" (`openspec/changes/federazioni-servizio/design.md:36`). È però un caso che nessuna verifica aveva visto: quella del servizio scrive che nessuna creazione rifiutata è comparsa dopo (`openspec/changes/federazioni-servizio/verifica.md:65`), e vale solo in alcune condizioni.
   - **Dove:** `servizi/Accessi/Program.cs:42` e `:76`, `web/src/federazioni.ts:17`. La prova `web/prove-insieme/federazioni-servizio.spec.ts:169` blocca il database, ma non guarda se la federazione compare dopo.
   - **Da decidere:** lasciare così e spiegarlo nel capitolo, oppure cambiare la frase.
2. **Il primo sì dell'autore si conosce solo per dichiarazione.** La pull request 15 dice commit e intervallo di tempo, e spiega che la sessione non ha un indirizzo pubblico. Non riporta le parole dell'autore. Inoltre fino alle 22:14:07, cioè dopo l'unione di tutto il codice, la descrizione era solo "Agente: coordinatore". Il rimando ora c'è, quindi la prova non manca, ma nessun altro può controllarla. Rimedio semplice: un commento dell'autore sulla 15 che confermi il primo sì e dia il secondo.

### Minori

1. **Dopo un blocco del database `pnpm avvia` può fallire per un po'.** Visto una volta, dopo molti blocchi di seguito: `container ... database-1 is unhealthy`. Docker ricontrolla la salute del database ogni 30 secondi (`compose.yaml:107`), e fino ad allora lo considera guasto. Il comando seguente è riuscito. Con `docker compose stop database`, il comando del README, non è mai successo.
2. **Gli indirizzi e i metodi non previsti ricevono una risposta vuota:** 404 per `/api/accessi/altro`, 405 per `DELETE /api/accessi/federazioni`. La pagina non li usa e il contratto non ne parla (`servizi/Accessi/Program.cs`).
3. **Il registro può dire "Migrazione applicata" per un file poi annullato** (`servizi/Accessi/Migrazioni.cs:34`). Lo riferisce il rapporto di `federazioni-insieme`, io non l'ho riprovato.
4. **Due comportamenti giusti non hanno una prova:** la frase di `richiesta-incomprensibile` nella pagina (`web/prove/pagina-federazioni.spec.ts`) e la lettera accentata in mezzo all'indirizzo (`servizi/Accessi.Prove/Federazioni.cs`). Lo riferiscono i rapporti delle change. Che `nuàto` venga rifiutato l'ho visto dalla pagina.

**Già decisi dall'autore, quindi non contati:** la prima richiesta dopo un riavvio del solo database, il carattere `\u0000` nel nome, il testo scritto durante il salvataggio, le righe su `libgssapi_krb5` nel registro, l'aspetto delle pagine, il commit `eed9d0f` non vuoto.

## Le pull request delle change

Orari UTC dell'1/1/2027, presi dai commit. L'orologio di questo ambiente può sbagliare di circa mezzo minuto.

| Pull request | Change | Implementatore | Verificatore | Primo commit | Ultimo commit | Unione |
|---|---|---|---|---|---|---|
| 16 | `federazioni-contratto` | `implementatore-contratto` | `verificatore-contratto` | 12:24:59 | 16:56:15 | `8d40793` |
| 17 | `federazioni-pagine` | `implementatore-pagine` | `verificatore-pagine` | 17:04:53 | 20:08:29 | `40c1a22` |
| 18 | `federazioni-servizio` | `implementatore-servizio` | `verificatore-servizio` | 17:05:09 | 20:33:07 | `cd6ed6b` |
| 19 | `federazioni-insieme` | `implementatore-insieme` | `verificatore-insieme` | 20:40:54 | 22:07:33 | `2806f20` |

Su tutte e quattro `Prodotto` e `Procedura` erano verdi prima dell'unione.

## Le cinque prove della Spec-Driven Orchestration

1. **Prima il sì, poi il codice: presente, con il limite dell'importante 2.** Le specifiche sono delle 12:13:04 (`af1c5ce`), la riga `Specifiche approvate:` delle 12:18:25 (`d0f0458`), il primo codice delle 12:33:53 (`cc7af40`). Il coordinatore non ha scritto codice: i suoi commit sono specifiche, piano e quattro unioni. Ho ripetuto le unioni con Git e danno lo stesso risultato, senza modifiche a mano.
2. **Un ramo, una pull request e un implementatore per change: presente.** È la tabella precedente.
3. **Lavoro in parallelo: presente.** `federazioni-pagine` e `federazioni-servizio` cominciano a 16 secondi di distanza e i loro commit di codice si alternano dalle 17:18 alle 19:36. Le altre due hanno dipendenze vere: il contratto serve a entrambe, e `federazioni-insieme` ha bisogno delle parti finite.
4. **Un rapporto di chi non ha scritto: presente.** Quattro rapporti, ognuno sull'ultimo commit di codice della sua change, con zero problemi critici e zero controlli non eseguiti.
5. **Specifiche e piano approvati dall'autore: presente, per dichiarazione.** Ho visto la riga nel piano e la descrizione della 15, non il messaggio dell'autore. Il testo approvato non è cambiato: dopo `af1c5ce` ci sono solo le spunte, i rapporti e la riga del sì.

**Nomi degli agenti.** I nomi nei commit sono quelli del piano e quelli dell'elenco di agenti lanciati che mi ha dato il coordinatore: quattro implementatori e quattro verificatori, in sessioni separate. Non ho visto il registro delle sessioni.

## Esito della skill `openspec-verify-change`

| Change | Completezza | Correttezza | Coerenza |
|---|---|---|---|
| `federazioni-contratto` | 2 task su 2, 2 requisiti | 2 su 2, 6 esempi su 6 con una prova | design rispettato |
| `federazioni-servizio` | 6 task su 6, 7 requisiti | 7 su 7, 17 esempi su 17 con una prova | design rispettato |
| `federazioni-pagine` | 5 task su 5, 5 requisiti | 5 su 5, 13 esempi su 13 con una prova | design rispettato |
| `federazioni-insieme` | 3 task su 3, 2 requisiti | 2 su 2, 4 esempi su 4 con una prova | design rispettato |

## Provato

La piattaforma vera, con la pagina aperta in Chromium. Per non toccare i dati dell'autore ho usato un altro nome di progetto Docker e la porta 8081.

### Dal 2.2 al 2.3

Ho avviato la versione 2.2, salvato un dato, spento, e avviato la 2.3 sugli stessi dati. L'avvio riesce, il dato c'è ancora e la tabella delle federazioni viene creata. È il caso di chi ha seguito il capitolo precedente.

### La pagina delle federazioni

| Che cosa ho fatto | Che cosa ho visto |
|---|---|
| Aperta senza federazioni | "Non c'è ancora nessuna federazione." |
| Campi vuoti, poi solo spazi | un messaggio per campo, cursore in Nome |
| "Federazione Nuoto" e `nuoto`, poi ricaricata | "Federazione creata: Federazione Nuoto.", campi vuoti; dopo la ricarica c'è ancora |
| "Nuoto Due" con ` NUOTO ` | "Questo indirizzo è già usato da un'altra federazione.", testi conservati, cursore sull'indirizzo |
| Corretto in `nuoto-due` | creata, l'errore sparisce |
| ` Federazione Atletica ` e ` Atletica ` | salvata senza spazi e in minuscolo, prima di Nuoto |
| Nome di 101 caratteri e `nuoto italia` | i due messaggi insieme |
| `ab`, `1nuoto`, `-nuoto`, `nuoto-`, `città`, `nuàto`, `nuoto.it`, 31 caratteri | solo l'indirizzo è segnalato, ogni volta |
| Nome di 100 caratteri; indirizzo di 3 e di 30 | create |
| Stesso nome con un altro indirizzo | creata |
| Codice HTML nel nome | resta testo |
| Doppio clic | una sola richiesta |
| Solo tastiera | creata |
| Schermo di 360 pixel con gli errori | niente scorre di lato |

### I guasti

| Parte spenta | `/stato` | `/federazioni` |
|---|---|---|
| Database | Database "Non risponde", il resto funziona | "Il servizio non riesce a usare i suoi dati. Riprova fra poco.", testi conservati. Dopo `pnpm avvia` un solo clic salva, senza riavviare Accessi |
| Accessi | Accessi "Non risponde", Database "Non si sa" | "Non so se la federazione è stata salvata…", testi conservati |
| Keycloak | Keycloak "Non risponde" | si crea lo stesso |
| Database bloccato | non provato | risposta entro 3 secondi; poi vedi l'importante 1 |

Aperta con il database o con Accessi spento, la pagina dice "Non riesco a leggere le federazioni. Ricarica la pagina per riprovare.". Nessun errore JavaScript in tutto il percorso.

### Ciò che c'era nel 2.2

Prima pagina, "Pagina non trovata", `/stato` con tutto acceso e ingresso in Keycloak come `admin`: funzionano.

### Il README

- Dopo l'avvio ci sono cinque parti accese e `accessi-migrazioni` in `Exited (0)`. Usano circa 0,9 GB di memoria.
- Dopo `pnpm ferma` e `pnpm avvia` le federazioni ci sono ancora.
- Una migrazione giusta si applica. Con una sbagliata `pnpm avvia` si ferma con `exit 1`, Accessi non parte e il registro nomina il file. Tolto il file sbagliato, l'avvio riesce e la federazione c'è ancora.
- Un'altra porta in `.env`, `pnpm sito` con la porta cambiata in `web/vite.config.ts` e `docker compose down --volumes` funzionano.
- I file e le cartelle che nomina esistono. README e `CLAUDE.md` concordano con il codice.

### I controlli

- `pnpm controlla` intero: riuscito in 5 minuti e mezzo. 10 elementi di OpenSpec, 28 prove del servizio, 42 del sito, 38 sulla piattaforma.
- `pnpm prova:controlli`: riuscito, 48 casi.
- `pnpm audit` e `dotnet list package --vulnerable`, per Accessi e per le sue prove: nessuna vulnerabilità nota.

Poi ho rotto il codice in tre punti dove le parti si incontrano:

| Guasto | Chi se ne accorge |
|---|---|
| nel contratto cambia la frase del 503 | 4 prove del servizio e 2 del sito |
| il servizio chiama il campo `Indirizzo` invece di `indirizzo` | 10 prove del servizio |
| Accessi non aspetta le migrazioni | "Primo avvio", e le prove seguenti non partono |

### Le regole

- `.github/`, `controlli/`, `.claude/`, `.agents/`, `CLAUDE.md` e l'elenco delle librerie sono identici a `main`.
- **Database separabile:** le query usano solo le tabelle di Accessi, con una sola stringa di connessione.
- **Isolamento fra federazioni:** non applicabile. La tabella è l'elenco delle federazioni; l'isolamento comincia nel 2.5.
- **Sicurezza:** nessuna libreria vietata, email o percorso personale nelle righe aggiunte. Nel registro di Accessi le password non compaiono.

### GitHub, sul commit verificato

`Prodotto` è verde. `Procedura` è rosso per cinque motivi: le quattro change non sono archiviate e mancava questo rapporto. Le archiviazioni si fanno alla chiusura.

## Solo letto, o provato da altri

Non sono controlli richiesti e saltati, ma limiti da conoscere.

- Lettore di schermo: controllati gli attributi nel codice, come deciso dall'autore.
- Messaggi di porta occupata, avvio senza rete e `pnpm ferma` senza `.env`: li hanno provati i verificatori precedenti. Il capitolo non li cambia.
- Windows, macOS e altri browser: non provati.

## Che cosa può provare l'autore in cinque minuti

Il nome `prova-2-3` crea container e dati separati: quelli della versione 2.2 non vengono toccati. I comandi vanno scritti in una shell `bash`, nello stesso ambiente in cui si usa la piattaforma, e **tutti nello stesso terminale**. Ho provato la stessa sequenza con un altro nome e la porta 8081. Il primo avvio può durare di più.

1. Prepara una cartella nuova e avvia:

   ```bash
   git clone --branch capitolo/2.3 https://github.com/federicovecce/piattaforma-competizioni.git prova-2.3
   cd prova-2.3
   export COMPOSE_PROJECT_NAME=prova-2-3
   pnpm install
   cp .env.example .env
   pnpm avvia
   ```

2. Apri `http://localhost:8080/federazioni`. Premi "Crea federazione" senza scrivere niente: un messaggio per campo.
3. Crea "Federazione Nuoto" con `nuoto` e ricarica la pagina: c'è ancora.
4. Crea "Nuoto Due" con `nuoto`: leggi che l'indirizzo è già usato.
5. Cambia l'indirizzo in `nuoto-due`, ma non premere ancora. Lancia `docker compose stop database`, poi premi il pulsante: leggi "Riprova fra poco" e i campi restano pieni.
6. Lancia `pnpm avvia` e premi una volta: la federazione compare.
7. Apri `http://localhost:8080/stato`: tre volte "Funziona".
8. Lancia `pnpm ferma`. Non usare `docker compose down --volumes`: in un terminale senza il nome `prova-2-3` cancellerebbe i dati della 2.2.
