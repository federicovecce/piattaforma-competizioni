# Proposal

## Why

La piattaforma non conserva ancora niente. La prima cosa da salvare è la federazione, perché tutto il resto (club, atleti, gare) apparterrà a una federazione.

## What Changes

- Accessi crea una federazione, con nome e indirizzo web, e restituisce l'elenco di quelle salvate.
- Accessi rifiuta i dati mancanti o scritti male e gli indirizzi già usati, con le risposte del contratto.
- Il database riceve la sua prima tabella con una migrazione, cioè un file che descrive un cambiamento. `pnpm avvia` applica le migrazioni mancanti prima di accendere Accessi.

**Resta fuori da questa change:** la pagina (change `federazioni-pagine`), modificare o cancellare una federazione, chi può crearla (capitolo 2.4: **per ora può farlo chiunque apra il sito**), un sito per ogni federazione e la separazione dei dati (capitolo 2.5), logo e colori (capitolo 2.6).

## Capabilities

### New Capabilities

- `federazioni`: come si creano, si controllano e si elencano le federazioni, e come si conservano.

### Modified Capabilities

Nessuna.

## Impact

- File nuovi: `servizi/Accessi/Federazioni.cs`, `servizi/Accessi/Migrazioni.cs`, `servizi/Accessi/Migrazioni/001-federazioni.sql`, `servizi/Accessi.Prove/Federazioni.cs`, `web/prove-insieme/federazioni-servizio.spec.ts`.
- File modificati: `servizi/Accessi/Program.cs`, `servizi/Accessi/Accessi.csproj`, `compose.yaml`.
- Nessuna libreria nuova.
- Dipende da `federazioni-contratto`.
