# Proposal

## Why

Il repository contiene solo le regole di lavoro. Per far vedere una pagina serve un progetto React che si avvia, si controlla e si prova con pochi comandi.

## What Changes

- Nasce la cartella `web/` con un progetto React e TypeScript creato con Vite. La pagina iniziale è provvisoria: contiene solo la frase "Il sito funziona".
- Il sito si avvia con `pnpm sito`, dalla radice del repository.
- `pnpm controlla` controlla anche il sito: stile del codice, costruzione e prove nel browser.
- Il controllo `Prodotto` su GitHub esegue le stesse prove.
- Il `README.md` spiega come avviare il sito.

**Resta fuori da questa change:** il contenuto della prima pagina (change `prima-pagina`), i servizi, il database, l'accesso, la libreria per passare da una pagina all'altra e quella per i componenti grafici.

## Capabilities

### New Capabilities

Nessuna: è la preparazione degli strumenti, non un comportamento del prodotto (`skip_specs: true`).

### Modified Capabilities

Nessuna.

## Impact

- File nuovi: `web/`, `pnpm-workspace.yaml`.
- File modificati: `package.json`, `pnpm-lock.yaml`, `.github/workflows/prodotto.yml`, `README.md`.
- Dipendenze nuove, solo per `web/`: React, Vite, TypeScript, Oxlint, Playwright.
