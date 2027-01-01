# Proposal

## Why

La piattaforma ha più parti. Se una si ferma, oggi non si vede: serve una pagina che dica quali funzionano.

## What Changes

- Nasce la pagina `/stato`, "Stato della piattaforma". Mostra tre parti: Accessi, Database, Keycloak.
- Accanto a ogni parte c'è una parola: "Funziona", "Non risponde" oppure "Non si sa".
- Il pulsante "Controlla di nuovo" ripete il controllo senza ricaricare la pagina.
- La pagina si legge dal telefono e si usa da tastiera.
- La pagina funziona anche con `pnpm sito`, se il resto della piattaforma è avviato.

**Resta fuori da questa change:** il controllo automatico ogni pochi secondi, la storia dei guasti, gli avvisi, il motivo del guasto, un collegamento dalla pagina iniziale, il menu e l'aspetto grafico (capitolo 2.6). La pagina è aperta a tutti, perché l'accesso arriva nel 2.4.

## Capabilities

### New Capabilities

- `pagina-di-stato`: che cosa vede chi vuole sapere quali parti della piattaforma funzionano.

### Modified Capabilities

Nessuna.

## Impact

- Solo `web/src/`, `web/prove/` e `web/vite.config.ts`.
- Si basa sulla risposta descritta nella specifica `stato-di-accessi` (change `servizio-accessi`). Le prove di questa change usano risposte finte con quella forma, così le due change procedono insieme. La prova con le parti vere sta in `prova-insieme`.
- Nessuna dipendenza nuova.
