# Proposal

## Why

Oggi si avvia solo il sito. Dal prossimo servizio in poi servono anche un database e il programma che gestirà gli accessi: installarli e avviarli uno per uno è lungo e dà risultati diversi su ogni computer.

## What Changes

- `pnpm avvia` avvia tutto e finisce quando ogni parte è pronta. `pnpm ferma` spegne tutto e conserva i dati.
- Si avviano quattro parti, ognuna in un container: database (PostgreSQL), accessi delle persone (Keycloak), sito e porta d'ingresso (Traefik).
- Il sito e Keycloak rispondono dallo stesso indirizzo, `http://localhost:8080`.
- Nel database, Keycloak e il futuro servizio Accessi hanno ciascuno la propria area e il proprio utente.
- Le password stanno nel file `.env`, che non si pubblica. Il repository contiene solo `.env.example`.
- `pnpm prova:insieme` prova la piattaforma avviata davvero; fa parte di `pnpm controlla`.
- Il README spiega che cosa installare, come avviare e come fermare.

**Resta fuori da questa change:** il servizio Accessi (change `servizio-accessi`), la pagina che mostra lo stato (change `pagina-di-stato`), RabbitMQ (capitolo 2.10), persone, ruoli e pagina di accesso in Keycloak (capitolo 2.4), le tabelle del prodotto (capitolo 2.3), il blocco delle righe fra federazioni (capitolo 2.5), la messa online (Parte 3).

## Capabilities

### New Capabilities

- `avvio-della-piattaforma`: come si avvia, si raggiunge e si ferma la piattaforma sul proprio computer.

### Modified Capabilities

Nessuna.

## Impact

- File nuovi: `compose.yaml`, `.env.example`, `.dockerignore`, `infra/`, `web/Dockerfile`, `web/playwright.insieme.config.ts`, `web/prove-insieme/`.
- File modificati: `package.json`, `web/package.json`, `README.md`.
- Per lavorare al progetto ora serve anche Docker.
- Il sito da solo si avvia ancora con `pnpm sito`.
- `.github/workflows/` non cambia: Docker è già presente nelle macchine di GitHub.
