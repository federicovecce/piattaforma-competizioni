# Piattaforma competizioni

Una piattaforma web per federazioni sportive: atleti e club, gare, iscrizioni, pagamenti e classifiche. Più federazioni usano la stessa piattaforma senza vedere i dati delle altre.

È il caso di studio della Parte 2 di *Da 0 a Enterprise con l'AI*. Il lettore la costruisce un capitolo alla volta.

## Dove siamo

**Capitolo 2.2.** La piattaforma si avvia con un comando. Ci sono il database, Keycloak per l'accesso delle persone, il servizio Accessi e il sito, tutti dietro un solo indirizzo. La pagina `/stato` dice quali parti funzionano.

Accessi, per ora, dice solo se risponde e se raggiunge il database. Le funzioni per atleti, gare e iscrizioni non ci sono ancora.

## Che cosa contiene

| Cartella o file | A che cosa serve |
|---|---|
| `CLAUDE.md` | le regole per Claude Code |
| `.claude/`, `.agents/` | i due ruoli degli agenti e le skill ufficiali di OpenSpec |
| `docs/prodotto.md` | che cosa fa la piattaforma, per chi e che cosa resta fuori |
| `web/` | il sito, in React e TypeScript: la prima pagina, la pagina di stato, "Pagina non trovata", le loro prove e quelle della piattaforma intera |
| `servizi/` | il servizio Accessi, in C#, e le sue prove |
| `global.json` | la versione di .NET da usare |
| `compose.yaml` | le parti della piattaforma, ognuna in un container |
| `infra/` | la configurazione del database e della porta d'ingresso |
| `.env.example` | le password e la porta di esempio, da copiare in `.env` |
| `openspec/` | le specifiche: prima le proposte, poi quelle realizzate |
| `docs/piani/` | come si divide ogni capitolo fra gli agenti |
| `controlli/` | il programma che blocca le pull request fuori dalle regole, con le sue prove |

## Per cominciare

Servono:

- Git, Node.js 22.20 o successivo e pnpm;
- Docker con Compose, che deve essere acceso: [come installarlo](https://docs.docker.com/get-started/get-docker/);
- .NET SDK 10, per lanciare i controlli: [come installarlo](https://dotnet.microsoft.com/it-it/download/dotnet/10.0).

Per vedere le versioni installate usa `docker compose version` e `dotnet --list-sdks`: nel secondo elenco deve esserci un numero che comincia con `10.0`.

```bash
pnpm install
pnpm --filter web exec playwright install chromium
cp .env.example .env
```

Il secondo comando scarica il browser usato dalle prove. Il terzo crea il file `.env`, con la porta e le password. Basta una volta.

Il file `.env` resta sul tuo computer: Git lo ignora. Le password di esempio vanno bene solo per provare la piattaforma sul proprio computer.

## Avviare la piattaforma

```bash
pnpm avvia
```

Il comando accende database, Keycloak, Accessi, sito e porta d'ingresso, e finisce quando sono tutti pronti. La prima volta scarica le immagini e può durare qualche minuto. Intanto scorrono i messaggi delle varie parti: al primo avvio il database scrive alcune righe `ERROR: relation ... does not exist`, perché Keycloak cerca le sue tabelle prima di crearle. È normale.

Il comando ha bisogno della rete anche dopo la prima volta, perché ricontrolla le immagini di partenza del sito e di Accessi. Se sei senza rete e non hai cambiato il codice, usa `docker compose up --wait`: accende le immagini già costruite.

| Indirizzo | Che cosa si apre |
|---|---|
| `http://localhost:8080` | il sito |
| `http://localhost:8080/stato` | la pagina che dice quali parti funzionano |
| `http://localhost:8080/api/accessi/stato` | la risposta del servizio Accessi, che la pagina di stato legge |
| `http://localhost:8080/keycloak/admin/` | l'amministrazione di Keycloak: utente `admin`, password `PASSWORD_ADMIN_KEYCLOAK` del file `.env` |

Le cinque parti appena avviate usano circa 1 GB di memoria, la maggior parte per Keycloak. È una misura di esempio, presa su Linux: sul tuo computer può cambiare. Per vedere la tua usa `docker stats --no-stream`.

Per spegnere tutto:

```bash
pnpm ferma
```

I dati del database restano: al prossimo `pnpm avvia` li ritrovi.

Anche `pnpm ferma` ha bisogno del file `.env`. Se lo hai spostato o cancellato, il comando non spegne niente e scrive `manca. Copia .env.example in .env`: rimetti il file e riprova.

### Spegnere una parte per prova

Con la piattaforma avviata apri `http://localhost:8080/stato`. Poi spegni il database:

```bash
docker compose stop database
```

Torna alla pagina e premi "Controlla di nuovo": accanto a Database leggi "Non risponde", mentre Accessi continua a funzionare. Anche Keycloak resta "Funziona": la pagina controlla solo che risponda, e senza database risponde ancora.

Per riaccendere ciò che è spento:

```bash
pnpm avvia
```

Premi di nuovo il pulsante: tutte le parti tornano a "Funziona".

Dopo aver riacceso il database, i primi tentativi di entrare in `http://localhost:8080/keycloak/admin/` possono mostrare "We are sorry... Unexpected error". Keycloak sta ancora usando i vecchi collegamenti al database, ormai chiusi. Riapri l'indirizzo: dopo qualche tentativo entri, senza riavviare niente.

Puoi fare la stessa prova con `accessi` e `keycloak` al posto di `database`. Con Accessi spento, accanto a Database leggi "Non si sa", perché solo Accessi può dirlo.

### Ripartire da zero

Questo comando spegne tutto e **cancella anche i dati**:

```bash
docker compose down --volumes
```

Serve anche se cambi le password in `.env`: il database e Keycloak le leggono solo al primo avvio.

## Avviare solo il sito

```bash
pnpm sito
```

È comodo mentre modifichi le pagine, perché mostra subito ogni cambiamento. Il comando stampa un indirizzo: aprilo nel browser. Le pagine si aprono anche con la piattaforma spenta. La pagina `/stato` invece mostra le parti vere solo se prima hai lanciato `pnpm avvia`.

Per fermare il sito premi Ctrl+C nel terminale. pnpm può scrivere alcune righe di errore in rosso, come `ELIFECYCLE`: è normale, il sito si è fermato.

## Lanciare i controlli

```bash
pnpm controlla
```

Il comando convalida le specifiche, prova il servizio Accessi, controlla lo stile del codice, costruisce il sito e lo prova in un browser. Poi avvia la piattaforma intera e prova anche quella: per questo Docker deve essere acceso. Usa container, dati e porte suoi, quindi non tocca i tuoi. Lancialo prima di ogni commit: GitHub fa gli stessi controlli.

Con `pnpm prova:controlli` puoi provare anche i controlli sulle pull request: dura qualche minuto e alla fine dice se è andato tutto come previsto.

## Se la porta è occupata

La piattaforma usa la porta 8080, il sito da solo la 5173, le prove la 4173, la 8081 e la 8082. Se la 8080, la 5173 o la 4173 è già in uso, il comando si ferma e lo dice con un messaggio come questi:

- `failed to bind host port 127.0.0.1:8080/tcp: address already in use`: la usa un altro programma.
- `Port 5173 is already in use`: la usa un altro programma.
- `Found another Vite dev process for this project`: il sito è già avviato in un altro terminale.
- `http://localhost:4173 is already used`: la usa un altro programma, oppure un sito di prova rimasto acceso.

Con la 8081 o la 8082 occupata fallisce invece una delle prove sulla piattaforma, e il suo errore contiene `address already in use`. Con la 8082 le altre prove continuano: trovi l'errore alla fine.

Chiudi il programma che occupa la porta e riprova. Se non sai quale sia, su macOS e Linux cercalo così, con il numero della porta che ti serve:

```bash
lsof -i :5173
```

Il numero nella colonna `PID` identifica il programma.

Se è occupata la 8080, una parte dei container resta accesa. Rilanciando `pnpm avvia` con la porta libera l'avvio si completa. Se invece rinunci, spegnili con `pnpm ferma`.

Se non puoi chiudere il programma che usa la 8080, scegli un'altra porta per la piattaforma: nel file `.env` cambia la riga `PORTA`, per esempio in `PORTA=8090`, e rilancia `pnpm avvia`. L'indirizzo diventa `http://localhost:8090`. Se usi anche `pnpm sito`, scrivi la stessa porta in `web/vite.config.ts`, nella riga `const piattaforma`: altrimenti la pagina `/stato` cerca le parti sulla 8080.

## Licenza

GPL v3, nel file `LICENSE`.
