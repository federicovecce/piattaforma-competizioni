# Design

## Context

Il repository contiene solo il sito in `web/`, con le sue prove sul sito costruito. La motivazione è in `proposal.md`.

La combinazione è stata provata prima in una cartella temporanea fuori dal repository, con PostgreSQL 18.7, Keycloak 26.8.4 e Traefik 3.8.3. Con le immagini già scaricate tutto è pronto in circa 22 secondi. Con il servizio Accessi compreso, i container usano circa 1 GB di memoria, di cui 740 MB Keycloak.

## Goals / Non-Goals

**Goals:**

- Un solo file `compose.yaml`, che si legge dall'alto in basso.
- Lo stesso avvio sul proprio computer e nelle prove.

**Non-Goals:**

- Un avvio adatto a un sito pubblico: Keycloak gira in modalità di sviluppo e l'indirizzo è `http`.

## Decisions

- **Docker Compose con `up --build --wait`.** Ogni parte ha un controllo di salute e il comando finisce quando sono tutte pronte. Alternativa: uno script che aspetta, cioè codice in più da spiegare.
- **Versioni fissate** in `compose.yaml`: PostgreSQL 18.7, Keycloak 26.8.4, Traefik 3.8.3.
- **Le regole di Traefik in un file, `infra/traefik/percorsi.yaml`.** Alternativa: le etichette sui container, che obbligano a dare a Traefik il controllo di Docker.
- **Porta d'ingresso su `127.0.0.1:8080`.** La porta si cambia con la variabile `PORTA`, usata anche dalle prove. Nessun'altra parte apre porte.
- **Keycloak sotto `/keycloak`** (`KC_HTTP_RELATIVE_PATH`), così il sito lo raggiunge dallo stesso indirizzo.
- **Il sito nel container usa `vite preview`**, come le prove del 2.1. Alternativa: un server web dedicato, cioè uno strumento in più. Si sceglie nella Parte 3, con la messa online.
- **Aree e utenti nascono da `infra/database/utenti.sql`**, eseguito da PostgreSQL al primo avvio. Le password arrivano dalle variabili con `\getenv`, senza uno script di shell. L'area di Accessi si prepara qui, così la change del servizio non tocca il database.
- **Volume del database su `/var/lib/postgresql`**, come richiede PostgreSQL 18.
- **Password obbligatorie** con `${NOME:?messaggio}`: se manca `.env`, Compose si ferma e dice che cosa fare. In `.env.example` ci sono valori dimostrativi, validi solo sul proprio computer.
- **Prove della piattaforma con Playwright, in `web/prove-insieme/`**, una alla volta. Usano `.env.example`, un progetto Compose separato (`piattaforma-prove`) e la porta 8081: non toccano i dati di chi lavora. Prima e dopo cancellano i propri dati.
- **I comandi lanciati dalle prove non usano `docker compose -f`**: così un ambiente con una rete particolare può aggiungere le sue impostazioni con la variabile `COMPOSE_FILE`.

## Risks / Trade-offs

- [`utenti.sql` si esegue solo quando il database è vuoto] → in questo capitolo basta; il README dice come ripartire da zero, cancellando i dati.
- [`pnpm controlla` diventa più lento e richiede Docker acceso] → un solo avvio per tutte le prove dell'insieme.
- [Il primo avvio scarica le immagini] → il README lo dice.
