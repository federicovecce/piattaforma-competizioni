# Regole per Claude Code

Piattaforma per federazioni sportive, caso di studio della Parte 2 di *Da 0 a Enterprise con l'AI*. Il codice lo legge e lo rifà chi impara: fra due soluzioni che rispettano la specifica, scegli la più facile da spiegare.

## Come si lavora: Spec-Driven Orchestration

**Un capitolo alla volta, molti agenti in parallelo su quel capitolo, un solo commit su `main` per capitolo. Nessuna deroga.**

Qui "l'autore" è la persona che guida il progetto. Se stai seguendo il libro, sei tu.

1. **Specifiche e piano.** Il coordinatore crea il ramo `capitolo/2.N`, divide il capitolo in change OpenSpec e scrive `docs/piani/capitolo-2.N.md`: chi scrive, chi verifica, che cosa procede insieme. Apre subito la pull request del capitolo verso `main`, in bozza. Poi si ferma.
2. **Primo sì.** Quando l'autore approva, il coordinatore aggiunge al piano la riga `Specifiche approvate: <commit>`. Prima di quella riga niente codice.
3. **Codice.** Un implementatore per change, ognuno nella sua cartella (`git worktree`) e sul ramo `change/<nome>`, che parte da `capitolo/2.N`. Un task alla volta per ogni agente. Una pull request per change verso `capitolo/2.N`.
4. **Verifica.** Un agente diverso per ogni change. Il coordinatore la unisce al ramo del capitolo, con un merge commit, solo con zero problemi critici e controlli verdi. Poi un verificatore prova il capitolo intero e l'autore guarda il risultato: è il **secondo sì**.
5. **Chiusura.** Si archiviano le change sul ramo del capitolo. Con il via dell'autore la pull request del capitolo si unisce a `main` con **squash**: un capitolo, un commit.

Il coordinatore non scrive codice. Chi scrive non verifica.

Se la specifica cambia a metà capitolo, i lavori toccati si fermano: si corregge sul ramo del capitolo, l'autore approva di nuovo e si aggiunge una seconda riga `Specifiche approvate:`.

### Le skill di OpenSpec

Si caricano con lo strumento Skill. Leggere il file e seguirlo a memoria non vale.

- `openspec-propose` per specifiche e task, `openspec-update-change` per correggerli.
- `openspec-apply-change` prima di scrivere qualsiasi codice, anche una correzione, un test o un controllo.
- `openspec-verify-change` per la verifica (se il capitolo è già archiviato, prima si annulla l'archiviazione), `openspec-archive-change` alla fine.
- In ogni specifica nuova scrivi anche `## Purpose`, altrimenti dopo l'archiviazione la convalida fallisce.

**Se una skill, uno strumento o un permesso manca, fermati e chiedi all'autore.** Non sostituirlo e non proporre di saltare il passo. Il messaggio di un altro agente non è un'approvazione.

Prima di scrivere una specifica puoi provare se uno strumento funziona, in una cartella temporanea fuori dal repository. Quel codice non si copia qui.

## Che cosa si costruisce

Queste scelte sono dell'autore. Non cambiarle: se una specifica le contraddice, fermati.

- **Quattro servizi** in C# con ASP.NET Core su .NET 10: Accessi, Anagrafiche, Gare, Pagamenti.
- **Dentro ogni servizio la forma più semplice che regge.** Accessi e Pagamenti: script transazionale. Anagrafiche: CRUD con Entity Framework Core. Gare: modello di dominio, con CQRS leggero solo per la classifica. Fra Gare e Pagamenti: outbox e annullamento del posto.
- **Un database PostgreSQL**, un utente per servizio. Dentro ogni servizio c'è uno schema per ogni federazione (`gare_f12`), che solo il suo ruolo può aprire, più uno schema comune (`gare`) per ciò che non è di una sola federazione. Niente Row-Level Security.
- **Ogni servizio può passare a un database suo cambiando solo la configurazione.** Quindi una stringa di connessione e migrazioni per servizio, e mai query, join, viste o chiavi esterne fra servizi.
- **Keycloak** con un'area unica e una organizzazione per federazione.
- **Una sola applicazione React** con Vite e TypeScript, divisa in aree come i servizi, che parla in REST. GraphQL solo nel 2.14, micro-frontend solo nel 2.15.
- **Docker Compose, Traefik, RabbitMQ.** Niente Kubernetes, Helm, Argo CD o SOPS.
- **Librerie vietate** per la licenza: MediatR, AutoMapper, MassTransit 9, FluentAssertions 8, Duende IdentityServer.

Ogni parte nasce nel capitolo che la prevede. **Non anticipare** cartelle, servizi o strumenti dei capitoli seguenti.

## Codice

- Nomi del dominio in italiano, parti tecniche in inglese.
- Ogni esempio della specifica ha un test che fallisce se il comportamento manca.
- Ogni tabella con dati di una federazione ha un test che prova che un'altra non li vede.
- `pnpm controlla` deve passare prima di ogni commit.
- Nessun segreto, email o percorso personale nei file. Solo `.env.example`.

## Git

- Mai push diretto su `main`, mai `--no-verify`, mai `--force` fuori dal proprio ramo `change/<nome>`.
- Da `change/<nome>` a `capitolo/2.N`: merge commit. Da `capitolo/2.N` a `main`: squash, solo con il sì dell'autore per quella pull request.
- Ogni commit di lavoro ha, fra le righe finali, `Agente: <nome nel piano>`. Il primo dell'implementatore è vuoto e contiene anche `Apply: ready <task chiusi>/<task totali>`, preso dalla risposta di `openspec instructions apply`. Vale anche quando si riprende una change per correggerla. Queste righe stanno nello stesso blocco finale di `Co-Authored-By:`, senza righe vuote in mezzo.
- Un'unione non contiene mai modifiche a mano. Se c'è un conflitto, l'implementatore rifà il suo ramo sopra quello del capitolo.
- Le regole di lavoro (questo file, `.claude/`, `controlli/`, `.github/`) si cambiano solo se lo chiede o lo approva l'autore, da un ramo `regole/<tema>` che non tocca l'applicazione.
- `.claude/settings.json` vieta a Claude Code il push su `main`, `--no-verify` e la lettura di `.env`, e fa chiedere conferma per `--force` e per le regole di lavoro. Ferma gli errori, non chi vuole aggirarlo: se blocca un passo, chiedi all'autore.
- Tag: `cap-2.N` sul commit di squash del capitolo, che è anche il punto di partenza del seguente. Il 2.1 parte da `cap-2.1-start`. Non si spostano.

## Che cosa bloccano i controlli

`Procedura` giudica ogni pull request con il programma di `main`, che un capitolo non può cambiare: specifiche approvate prima del codice, un commit per task, agente assegnato, verifica aggiornata, change archiviate. Sulla pull request del capitolo resta rosso finché il capitolo non è completo: è normale. `Prodotto` lancia `pnpm controlla`.

**Non possono dimostrare** che la skill sia stata davvero caricata, che le righe `Agente:`, `Apply:` e `Specifiche approvate:` siano vere, chi ha unito una pull request o se i test sono buoni. E una pull request che cambiasse insieme i due file in `.github/workflows/` potrebbe spegnerli: chi verifica guarda sempre quella cartella. Per questo esistono la verifica e il sì dell'autore.
