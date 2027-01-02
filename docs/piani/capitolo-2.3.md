# Piano del capitolo 2.3: la prima funzione completa

| Change | Dipende da | Implementatore | Verificatore |
|---|---|---|---|
| `federazioni-contratto` | nessuna | `implementatore-contratto` | `verificatore-contratto` |
| `federazioni-servizio` | `federazioni-contratto` | `implementatore-servizio` | `verificatore-servizio` |
| `federazioni-pagine` | `federazioni-contratto` | `implementatore-pagine` | `verificatore-pagine` |
| `federazioni-insieme` | `federazioni-servizio`, `federazioni-pagine` | `implementatore-insieme` | `verificatore-insieme` |

Verificatore del capitolo: `verificatore-capitolo`

## Che cosa procede insieme

`federazioni-contratto` va da sola: scrive gli esempi di richieste e risposte che servono alle altre. Poi `federazioni-servizio` e `federazioni-pagine` procedono insieme: la prima tocca `servizi/`, `compose.yaml` e un file nuovo in `web/prove-insieme/`, la seconda solo `web/src/` e `web/prove/`. Nessuna delle due modifica il contratto. `federazioni-insieme` chiude, con le parti vere, e aggiorna il README.

Le prove usano porte fisse: gli agenti che lavorano insieme lanciano `pnpm controlla` uno alla volta.

## Differenze dalla traccia

`federazioni-insieme` è in più, come `prova-insieme` nel capitolo 2.2, perché servizio e pagina nascono separati e il README toccherebbe entrambi.

Specifiche approvate: af1c5ce660be4069f58c24d777a47474c970b483
