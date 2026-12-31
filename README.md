# Piattaforma competizioni

Una piattaforma web per federazioni sportive: atleti e club, gare, iscrizioni, pagamenti e classifiche. Più federazioni usano la stessa piattaforma senza vedere i dati delle altre.

È il caso di studio della Parte 2 di *Da 0 a Enterprise con l'AI*. Il lettore la costruisce un capitolo alla volta.

## Dove siamo

**Capitolo 2.1.** Ci sono le regole di lavoro, OpenSpec, i controlli sulle pull request, il documento di prodotto e la prima pagina del sito. La pagina dice che cos'è la piattaforma; un indirizzo sbagliato mostra "Pagina non trovata". Le funzioni per atleti, gare e iscrizioni non ci sono ancora.

## Che cosa contiene

| Cartella o file | A che cosa serve |
|---|---|
| `CLAUDE.md` | le regole per Claude Code |
| `.claude/`, `.agents/` | i due ruoli degli agenti e le skill ufficiali di OpenSpec |
| `docs/prodotto.md` | che cosa fa la piattaforma, per chi e che cosa resta fuori |
| `web/` | il sito, in React e TypeScript: la prima pagina, "Pagina non trovata", le loro prove e quelle della piattaforma intera |
| `compose.yaml` | le parti della piattaforma, ognuna in un container |
| `infra/` | la configurazione del database e della porta d'ingresso |
| `.env.example` | le password e la porta di esempio, da copiare in `.env` |
| `openspec/` | le specifiche: prima le proposte, poi quelle realizzate |
| `docs/piani/` | come si divide ogni capitolo fra gli agenti |
| `controlli/` | il programma che blocca le pull request fuori dalle regole, con le sue prove |

## Per cominciare

Servono Git, Node.js 22.20 o successivo, pnpm e Docker con Compose. Docker deve essere acceso.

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

Il comando accende database, Keycloak, sito e porta d'ingresso, e finisce quando sono tutti pronti. La prima volta scarica le immagini e può durare qualche minuto. Intanto scorrono i messaggi delle varie parti: al primo avvio il database scrive alcune righe `ERROR: relation ... does not exist`, perché Keycloak cerca le sue tabelle prima di crearle. È normale.

| Indirizzo | Che cosa si apre |
|---|---|
| `http://localhost:8080` | il sito |
| `http://localhost:8080/keycloak/admin/` | l'amministrazione di Keycloak: utente `admin`, password `PASSWORD_ADMIN_KEYCLOAK` del file `.env` |

Per spegnere tutto:

```bash
pnpm ferma
```

I dati del database restano: al prossimo `pnpm avvia` li ritrovi.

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

Non usa Docker ed è comodo mentre modifichi le pagine, perché mostra subito ogni cambiamento. Il comando stampa un indirizzo: aprilo nel browser. Per fermare il sito premi Ctrl+C nel terminale. pnpm può scrivere alcune righe di errore in rosso, come `ELIFECYCLE`: è normale, il sito si è fermato.

## Lanciare i controlli

```bash
pnpm controlla
```

Il comando convalida le specifiche, controlla lo stile del codice, costruisce il sito e lo prova in un browser. Poi avvia la piattaforma intera e prova anche quella: per questo Docker deve essere acceso. Usa container, dati e porta suoi, quindi non tocca i tuoi. Lancialo prima di ogni commit: GitHub fa gli stessi controlli.

Con `pnpm prova:controlli` puoi provare anche i controlli sulle pull request: dura qualche minuto e alla fine dice se è andato tutto come previsto.

## Se la porta è occupata

La piattaforma usa la porta 8080, il sito da solo la 5173, le prove la 4173 e la 8081. Se una di queste è già in uso il comando si ferma e lo dice, con un messaggio come questi:

- `failed to bind host port 127.0.0.1:8080/tcp: address already in use`: la usa un altro programma.
- `Port 5173 is already in use`: la usa un altro programma.
- `Found another Vite dev process for this project`: il sito è già avviato in un altro terminale.
- `http://localhost:4173 is already used`: la usa un altro programma, oppure un sito di prova rimasto acceso.

Chiudi il programma che occupa la porta e riprova. Se non sai quale sia, su macOS e Linux cercalo così, con il numero della porta che ti serve:

```bash
lsof -i :5173
```

Il numero nella colonna `PID` identifica il programma.

Se non puoi chiudere il programma che usa la 8080, scegli un'altra porta per la piattaforma: nel file `.env` cambia la riga `PORTA`, per esempio in `PORTA=8090`, e rilancia `pnpm avvia`. L'indirizzo diventa `http://localhost:8090`.

## Licenza

GPL v3, nel file `LICENSE`.
