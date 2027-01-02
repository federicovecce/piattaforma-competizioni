# Piano del capitolo 2.4: l'accesso

| Change | Dipende da | Implementatore | Verificatore |
|---|---|---|---|
| `accesso-contratto` | nessuna | `implementatore-contratto` | `verificatore-contratto` |
| `accesso-sessione` | `accesso-contratto` | `implementatore-sessione` | `verificatore-sessione` |
| `accesso-servizio` | `accesso-sessione` | `implementatore-servizio` | `verificatore-servizio` |
| `accesso-pagine` | `accesso-sessione` | `implementatore-pagine` | `verificatore-pagine` |
| `accesso-insieme` | `accesso-servizio`, `accesso-pagine` | `implementatore-insieme` | `verificatore-insieme` |

Verificatore del capitolo: `verificatore-capitolo`

## Che cosa procede insieme

`accesso-contratto` va da sola: scrive gli esempi di richieste e risposte che servono alle altre. `accesso-sessione` prepara ciò che è comune: Keycloak, l'entrata, l'uscita e la sessione. Poi `accesso-servizio` e `accesso-pagine` procedono insieme: la prima tocca solo `servizi/` e `web/prove-insieme/federazioni-servizio.spec.ts`, la seconda solo `web/src/` e `web/prove/`. Nessuna delle due modifica i contratti o `comandi.ts`. `accesso-insieme` chiude, con le parti vere, e aggiorna il README.

Le prove usano porte fisse: gli agenti che lavorano insieme lanciano `pnpm controlla` uno alla volta.

## Differenze dalla traccia

- **`accesso-sessione` è in più.** Nella traccia entrare e uscire fanno parte di `accesso-servizio`, che procede insieme alle pagine. Ma `pnpm controlla` prova anche la pagina delle federazioni con le parti vere: senza una sessione funzionante, sul ramo delle pagine quelle prove fallirebbero. Inoltre tutte e due le change dovrebbero cambiare le stesse prove.
- **`accesso-insieme` è in più**, come `federazioni-insieme` nel capitolo 2.3, perché servizio e pagine nascono separati e il README toccherebbe entrambi.
- **Traefik non chiede ad Accessi chi sta entrando.** Era la prima ipotesi della traccia. Provata, funziona, ma oggi l'unico servizio è Accessi, che lo sa già. Serve dal capitolo 2.7, e si potrà aggiungere senza cambiare la sessione.
- **Anche l'elenco delle federazioni è riservato al Super-Admin**, non solo la creazione: una regola sola per tutta la pagina.

Specifiche approvate: 1a62e15b55e3a9d11959aad376018ecddd4c54cd
Specifiche approvate: 8d34ab659347f663e15951a22b59ba816133c9e2
