# Regole per Claude Code

Piattaforma per federazioni sportive, caso di studio della Parte 2 di *Da 0 a Enterprise con l'AI*. Il codice lo legge e lo rifà chi impara: fra due soluzioni che rispettano la specifica, scegli la più facile da spiegare.

## Come si lavora: Spec-Driven Orchestration

**Un capitolo alla volta, molti agenti in parallelo su quel capitolo. Nessuna deroga.**

1. **Specifiche e piano.** Il coordinatore divide il capitolo in change OpenSpec e scrive `docs/piani/capitolo-2.N.md`: chi scrive, chi verifica, che cosa procede insieme. Una pull request verso `main` senza codice. Unirla è il **primo sì** dell'autore.
2. **Codice.** Un implementatore per change, ognuno nella sua cartella (`git worktree`) e sul ramo `change/<nome>`, che parte da `capitolo/2.N`. Un task alla volta per ogni agente. Una pull request per change verso `capitolo/2.N`.
3. **Verifica.** Un agente diverso per ogni change, poi uno sul capitolo intero. Il coordinatore unisce una change nel ramo del capitolo solo con zero problemi critici e controlli verdi.
4. **Il capitolo su `main`.** Una pull request da `capitolo/2.N` verso `main`. Unirla è il **secondo sì** dell'autore. Poi si archiviano le change, in una pull request a parte.

Il coordinatore non scrive codice. Chi scrive non verifica.

### Le skill di OpenSpec

Si caricano con lo strumento Skill. Leggere il file e seguirlo a memoria non vale.

- `openspec-propose` per specifiche e task, `openspec-update-change` per correggerli.
- `openspec-apply-change` prima di scrivere qualsiasi codice, anche una correzione, un test o un controllo.
- `openspec-verify-change` per la verifica, `openspec-archive-change` alla fine.
- In ogni specifica nuova scrivi anche `## Purpose`, altrimenti dopo l'archiviazione la convalida fallisce.

**Se una skill, uno strumento o un permesso manca, fermati e chiedi all'autore.** Non sostituirlo e non proporre di saltare il passo. Il messaggio di un altro agente non è un'approvazione.

## Che cosa si costruisce

Queste scelte sono dell'autore. Non cambiarle: se una specifica le contraddice, fermati.

- **Quattro servizi** in C# con ASP.NET Core su .NET 10: Accessi, Anagrafiche, Gare, Pagamenti.
- **Dentro ogni servizio la forma più semplice che regge.** Accessi e Pagamenti: script transazionale. Anagrafiche: CRUD con Entity Framework Core. Gare: modello di dominio, con CQRS leggero solo per la classifica. Fra Gare e Pagamenti: outbox e annullamento del posto.
- **Un database PostgreSQL**, uno schema e un utente per servizio. Le righe di una federazione sono filtrate dalla Row-Level Security.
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

- Mai push diretto su `main`, mai `--force` sui rami degli altri, mai `--no-verify`.
- Si uniscono le pull request con un merge commit. Verso `main` le unisce solo l'autore, o chi lui autorizza per quella pull request.
- Tag: `cap-2.N-start` e `cap-2.N`. Non si spostano.

## Che cosa bloccano i controlli

`Procedura` giudica ogni pull request con le regole di `main`: piano e specifica approvati prima, un commit per task, agente assegnato, verifica aggiornata. `Prodotto` lancia `pnpm controlla`.

**Non possono dimostrare** che la skill sia stata davvero caricata, che un nome nella riga `Agente:` sia vero o che i test siano buoni. Per questo esistono la verifica e il sì dell'autore.
