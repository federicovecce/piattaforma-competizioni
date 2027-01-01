# Piano del capitolo 2.2: il progetto parte

| Change | Dipende da | Implementatore | Verificatore |
|---|---|---|---|
| `avvio-comune` | nessuna | `implementatore-avvio` | `verificatore-avvio` |
| `servizio-accessi` | `avvio-comune` | `implementatore-accessi` | `verificatore-accessi` |
| `pagina-di-stato` | `avvio-comune` | `implementatore-stato` | `verificatore-stato` |
| `prova-insieme` | `servizio-accessi`, `pagina-di-stato` | `implementatore-insieme` | `verificatore-insieme` |

Verificatore del capitolo: `verificatore-capitolo`

## Che cosa procede insieme

`avvio-comune` va da sola: prepara i file che servono a tutti. Poi `servizio-accessi` e `pagina-di-stato` procedono insieme: la prima tocca `servizi/`, `compose.yaml`, i percorsi di Traefik e `package.json`, la seconda solo `web/src/`, `web/prove/` e `web/vite.config.ts`. Le unisce la risposta descritta in `stato-di-accessi`. `prova-insieme` chiude, con le parti vere, e aggiorna il README.

Le prove usano porte fisse: gli agenti che lavorano insieme lanciano `pnpm controlla` uno alla volta.

## Differenze dalla traccia

Keycloak entra in `avvio-comune` e non ha una change sua: toccherebbe gli stessi file del servizio, quindi non potrebbe procedere insieme. `prova-insieme` è in più, perché servizio e pagina nascono separati.

Specifiche approvate: 79e6e0f333e1deaef140997819375ce4cd72d55e
Specifiche approvate: 3efe52ed8498ea655e521b001fd8b500ae22b8b8
