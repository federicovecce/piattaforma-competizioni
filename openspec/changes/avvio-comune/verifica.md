Commit verificato: a0eeb7590fe8ba92099ac5ca61e856eabc083a9c
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica di `avvio-comune`

Verificatore: `verificatore-avvio`, che non ha scritto né la change né il codice. Prove fatte il 31/12/2026 in un clone separato del ramo, su Linux, con Docker 29.10.2, Compose 5.8.1, Node.js 22.24.0, pnpm 10.28.0 e il Chromium di Playwright già presente.

## Due punti chiusi dopo la prima stesura

La prima stesura di questo rapporto (commit `3fd85ec`) contava due controlli non eseguiti. Il codice da allora non è cambiato.

1. **La skill `openspec-apply-change`.** L'implementatore ha dichiarato di averla caricata. Il coordinatore ne riporta le parole: «openspec-apply-change caricata con lo strumento Skill prima di toccare i file» e «instructions apply: all'inizio state: ready, 0/4; alla fine state: all_done, 4/4». La dichiarazione c'è e concorda con il commit vuoto `Apply: ready 0/4` e con i 4 task chiusi. Non ho visto il messaggio originale e non posso dimostrare che sia vera.
2. **Le vulnerabilità.** Il 31/12/2026 l'autore ha deciso che nella Parte 2 il controllo riguarda solo le librerie, di pnpm e di .NET. Questa change usa solo quelle di pnpm: `pnpm audit` non trova niente. **Le immagini Docker non sono state analizzate** (PostgreSQL 18.7, Keycloak 26.8.4, Traefik 3.8.3, `node:24-slim`): si controllano nella Parte 3, prima della messa online.

## Esito della skill `openspec-verify-change`

| Dimensione | Esito |
|---|---|
| Completezza | 4 task su 4, 4 requisiti |
| Correttezza | 4 requisiti su 4 realizzati, 10 esempi su 10 con una prova |
| Coerenza | decisioni del design rispettate |

**Non applicabile:** l'isolamento fra federazioni. Non ci sono ancora tabelle del prodotto.

## Gli esempi, provati a mano

Ho usato `pnpm avvia` e `pnpm ferma`, con un file `.env` copiato da `.env.example`, e ho guidato Chromium con uno script.

| Esempio | Che cosa ho visto |
|---|---|
| Primo avvio | Il comando finisce senza errori in 22 secondi, con le immagini già scaricate. Subito dopo la pagina mostra "Piattaforma competizioni" |
| Manca il file delle password | Senza `.env` il comando si ferma e dice "manca. Copia .env.example in .env". Nessun container |
| Porta occupata | Il comando si ferma con "failed to bind host port 127.0.0.1:8080/tcp: address already in use" |
| Keycloak dallo stesso indirizzo | La pagina di ingresso, con il suo stile. Con `admin` e la password di `.env` si entra nell'amministrazione |
| Indirizzo sbagliato | "Pagina non trovata" |
| Database chiuso verso l'esterno | Una sola porta aperta, `127.0.0.1:8080`. Dall'indirizzo di rete del computer la connessione è rifiutata |
| Ognuno nella propria area | `accessi` crea una tabella e ci scrive |
| Area di un altro | "permission denied" in tutte e due le direzioni, per lettura e scrittura |
| Spegni e riaccendi | La riga salvata prima di `pnpm ferma` c'è ancora |
| Sito spento | Connessione rifiutata, nessun container |

## I casi storti

| Prova | Esito |
|---|---|
| liberata la porta, `pnpm avvia` senza pulire | funziona |
| `pnpm avvia` con la piattaforma già accesa | funziona |
| database fermato a mano, poi `pnpm avvia` | si riaccende |
| `PORTA=8090` | sito e amministrazione di Keycloak funzionano sulla 8090 |
| `/keycloak` e `/keycloak/` | portano all'ingresso di Keycloak |
| `/keycloakxyz` | "Pagina non trovata" del sito, come chiede la specifica |
| `accessi` prova a creare un'area, a creare tabelle in `public` o in `keycloak`, a diventare `keycloak` o a cambiarne la password | rifiutato |
| `keycloak` prova a creare o cancellare tabelle in `accessi` | rifiutato |
| dove salva Keycloak | 101 tabelle nell'area `keycloak`, nessuna in `public` |
| password sbagliata per `accessi` | rifiutata |
| password con apostrofo e spazio in `.env` | funziona |
| password di Keycloak cambiata senza cancellare i dati | `pnpm avvia` fallisce in 17 secondi con "password authentication failed". Il README spiega come ripartire |
| `docker compose down --volumes` | container e dati cancellati, il nuovo avvio riesce |
| `pnpm controlla` con la piattaforma accesa | passa, e la piattaforma e i suoi dati restano intatti |
| `pnpm ferma` senza `.env` | non spegne: problema 1 |

Memoria usata dai quattro container: circa 906 MB, di cui 766 MB Keycloak.

## Il codice rotto di proposito

`pnpm controlla` passa in 76 secondi: 8 prove del sito e 10 della piattaforma. Poi ho introdotto 13 guasti, uno alla volta, lanciando `pnpm prova:insieme`. **Tutti e 13 fanno fallire una prova, e ognuno dei 10 esempi ha una prova che ho visto fallire.**

| Guasto | Prova che fallisce |
|---|---|
| password senza controllo | Manca il file delle password |
| porta scelta a caso da Docker | Porta occupata |
| titolo del sito cambiato | Primo avvio |
| `pnpm avvia` che non aspetta | Keycloak dallo stesso indirizzo |
| Keycloak su un altro percorso | Keycloak dallo stesso indirizzo |
| titolo di "Pagina non trovata" cambiato | Indirizzo sbagliato |
| porta d'ingresso aperta a tutta la rete | Database chiuso verso l'esterno |
| porta del database aperta sul computer | Database chiuso verso l'esterno |
| area `accessi` di un altro proprietario | Ognuno nella propria area |
| `accessi` legge l'area di Keycloak | Area di un altro |
| `keycloak` ha i permessi di `accessi` | Area di un altro |
| `pnpm ferma` che cancella i dati | Spegni e riaccendi |
| `pnpm ferma` che non fa niente | Sito spento |

Le prove vanno in ordine: dopo la prima che fallisce, le seguenti non partono. Un quattordicesimo guasto non è contato, perché rendeva illeggibile l'intero file di Traefik.

Ho lanciato `pnpm prova:insieme` anche sui commit dei task 1.1 e 1.2: passano 4 prove su 4 e 9 su 9.

## Le regole

- **File cambiati.** `.github/workflows/`, `controlli/`, `.claude/` e `CLAUDE.md` sono identici a `main`. Dei file cambiati solo `web/tsconfig.node.json` non è nella proposta: serve a controllare i tipi delle nuove prove.
- **Commit.** Il sì dell'autore è registrato alle 20:41:00, il commit vuoto con `Apply: ready 0/4` è delle 20:43:13, il primo codice delle 20:44:40. Seguono quattro commit, uno per task. Tutti hanno `Agente: implementatore-avvio`.
- **Database separabile.** Nessun legame fra le due aree. Ogni utente ha la propria password e non è amministratore.
- **Segreti e librerie.** Solo password dimostrative in `.env.example`. `.env` è ignorato da Git e non entra nel container del sito. Nessuna libreria nuova.
- **Codice in più.** Il secondo gruppo di prove in `web/playwright.insieme.config.ts` è vuoto: serve alle change seguenti.
- **GitHub.** Sul commit verificato `Prodotto` è verde, con le stesse 18 prove. `Procedura` era rosso perché mancava questo rapporto.

## Problemi

Nessuno critico, nessuno medio, tre lievi.

1. **Lieve: senza `.env`, `pnpm ferma` non spegne la piattaforma.** Se il file viene spostato o cancellato mentre tutto è acceso, il comando si ferma con lo stesso errore dell'avvio e i quattro container restano accesi. Il messaggio dice comunque come rimediare. Dove: `compose.yaml`, righe 46, 49 e da 72 a 74. Per rifarlo: `pnpm avvia`, `mv .env altro`, `pnpm ferma`.
2. **Lieve: con la porta occupata, il container del sito resta acceso.** La specifica chiede solo l'errore, e rilanciare `pnpm avvia` funziona. Il README non dice che chi rinuncia deve lanciare `pnpm ferma`. Dove: `README.md`, riga 93. Per rifarlo: occupa la 8080, `pnpm avvia`, `docker ps`.
3. **Lieve: `web/tsconfig.node.json` manca dall'elenco dei file nella proposta.** La pull request lo dichiara. Dove: `openspec/changes/avvio-comune/proposal.md`, sezione "Impact".

**Valutazione finale:** nessun problema critico, nessun avviso e tre suggerimenti da considerare. La change si può archiviare.

## Limiti

- Le immagini Docker non sono state analizzate, per decisione dell'autore.
- I container di questo ambiente non raggiungono la rete. Per costruire il sito ho aggiunto, con `COMPOSE_FILE`, un file che indica il proxy. Su GitHub la costruzione riesce senza aiuti.
- Le immagini erano già scaricate: il primo avvio da zero l'ho visto solo nell'esito di `Prodotto`.
- Dei comandi del README non ho lanciato lo scaricamento del browser né `lsof`.
- Ho usato solo Linux: niente macOS o Windows.

## Che cosa può provare l'autore in cinque minuti

1. In un clone pulito del ramo: `pnpm install`, poi `pnpm avvia`. Deve dire di copiare `.env.example`.
2. `cp .env.example .env` e di nuovo `pnpm avvia`. Quando finisce, apri `http://localhost:8080` e `http://localhost:8080/non-esiste`.
3. Apri `http://localhost:8080/keycloak/admin/` ed entra come `admin`, con la password `PASSWORD_ADMIN_KEYCLOAK` di `.env`.
4. `docker ps`: solo `ingresso` ha una porta aperta, su `127.0.0.1`.
5. `pnpm ferma`: la pagina non risponde più.
