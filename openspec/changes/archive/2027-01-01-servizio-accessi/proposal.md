# Proposal

## Why

La piattaforma ha un database ma nessun servizio che lo usa. Serve il primo servizio in C#, con il compito più piccolo possibile: dire se lui e il suo database funzionano.

## What Changes

- Nasce il servizio Accessi, che parte insieme al resto con `pnpm avvia`.
- Il servizio risponde a una sola richiesta, `GET /api/accessi/stato`, dallo stesso indirizzo del sito.
- Se il database è spento, il servizio resta acceso e lo dice. Quando il database torna, se ne accorge da solo.
- Il servizio trova il suo database da una stringa di connessione, che si cambia dalla configurazione.
- `pnpm controlla` controlla anche il servizio.

**Resta fuori da questa change:** federazioni, persone e ruoli (dal capitolo 2.3), tabelle e migrazioni (capitolo 2.3), il controllo di chi fa la richiesta (capitolo 2.4), lo stato di Keycloak, che la pagina chiede direttamente a lui, e il README (change `prova-insieme`).

## Capabilities

### New Capabilities

- `stato-di-accessi`: che cosa risponde il servizio Accessi a chi gli chiede se funziona.

### Modified Capabilities

Nessuna.

## Impact

- File nuovi: `servizi/`, `global.json`, `web/prove-insieme/accessi.spec.ts`.
- File modificati: `compose.yaml`, `infra/traefik/percorsi.yaml`, `package.json`.
- Per lavorare al progetto ora serve anche .NET 10.
- Dipendenze nuove, solo per `servizi/`: Npgsql, xUnit, `Microsoft.AspNetCore.Mvc.Testing`.
- `.github/workflows/` non cambia: .NET 10 è già presente nelle macchine di GitHub.
