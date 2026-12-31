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
| `web/` | il sito, in React e TypeScript: la prima pagina, "Pagina non trovata" e le loro prove |
| `openspec/` | le specifiche: prima le proposte, poi quelle realizzate |
| `docs/piani/` | come si divide ogni capitolo fra gli agenti |
| `controlli/` | il programma che blocca le pull request fuori dalle regole, con le sue prove |

## Per cominciare

Servono Git, Node.js 22.20 o successivo e pnpm.

```bash
pnpm install
pnpm --filter web exec playwright install chromium
```

Il secondo comando scarica il browser usato dalle prove. Basta una volta.

## Avviare il sito

```bash
pnpm sito
```

Il comando stampa un indirizzo: aprilo nel browser. Per fermare il sito premi Ctrl+C nel terminale. pnpm può scrivere alcune righe di errore in rosso, come `ELIFECYCLE`: è normale, il sito si è fermato.

## Lanciare i controlli

```bash
pnpm controlla
```

Il comando convalida le specifiche, controlla lo stile del codice, costruisce il sito e lo prova in un browser. Lancialo prima di ogni commit: GitHub fa gli stessi controlli.

Con `pnpm prova:controlli` puoi provare anche i controlli sulle pull request: dura qualche minuto e alla fine dice se è andato tutto come previsto.

## Se la porta è occupata

Il sito usa la porta 5173, le prove la 4173. Se una delle due è già in uso il comando si ferma e lo dice, con un messaggio come questi:

- `Port 5173 is already in use`: la usa un altro programma.
- `Found another Vite dev process for this project`: il sito è già avviato in un altro terminale.
- `http://localhost:4173 is already used`: la usa un altro programma, oppure un sito di prova rimasto acceso.

Chiudi il programma che occupa la porta e riprova. Se non sai quale sia, su macOS e Linux cercalo così, con il numero della porta che ti serve:

```bash
lsof -i :5173
```

Il numero nella colonna `PID` identifica il programma.

## Licenza

GPL v3, nel file `LICENSE`.
