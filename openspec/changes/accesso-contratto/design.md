# Design

## Context

`contratti/federazioni.json` è già il contratto fra la pagina e il servizio delle federazioni. Le funzioni che ne cercano gli sbagli stanno dentro `web/prove/contratto-delle-federazioni.spec.ts`, quindi un secondo contratto non può usarle.

## Goals / Non-Goals

**Goals:**

- Un solo file per tutto ciò che riguarda l'accesso, con le stesse regole di quello delle federazioni.

**Non-Goals:**

- Descrivere che cosa si dicono Accessi e Keycloak: è uno standard, OpenID Connect, e lo gestisce una libreria.

## Decisions

- **Un file nuovo, `contratti/accesso.json`.** I rifiuti 401 e 403 varranno per ogni servizio, non solo per le federazioni. Alternativa: aggiungerli a `federazioni.json`, e ricopiarli poi in ogni contratto.
- **"Chi sono?" risponde sempre 200**, anche quando nessuno è entrato: in quel caso `persona` è `null`. Alternativa: 401. Non essere entrati non è un errore se si sta solo chiedendo, e il browser scriverebbe un errore nella console a ogni visita della pagina iniziale.
- **`ruoli` è un elenco**, anche se oggi il ruolo è uno solo, `super-admin`. Nel capitolo 2.5 i ruoli diventano di più e la forma non cambia. Alternativa: un campo vero o falso `superAdmin`, da sostituire subito dopo.
- **Le entrate e le uscite sono passaggi del browser, non risposte da leggere:** `risposta` è `null` e il codice è 302. L'esempio dell'entrata non riuscita ha in più `destinazione`, la pagina su cui si finisce.
- **I controlli comuni passano in `web/prove/contratto.ts`.** Cambia il posto, non il comportamento: le prove del contratto delle federazioni restano le stesse.

## Gli esempi

| Nome | Richiesta | Codice | Risposta |
|---|---|---|---|
| `sessione-super-admin` | `GET /api/accessi/sessione` | 200 | `{"persona":{"nome":"Ada Prova","ruoli":["super-admin"]}}` |
| `sessione-senza-ruolo` | `GET /api/accessi/sessione` | 200 | `{"persona":{"nome":"Piero Prova","ruoli":[]}}` |
| `sessione-assente` | `GET /api/accessi/sessione` | 200 | `{"persona":null}` |
| `entrata` | `GET /api/accessi/entra?ritorno=/federazioni` | 302 | `null` |
| `entrata-non-riuscita` | `GET /api/accessi/entra?ritorno=/federazioni` | 302 | `null`, con `destinazione` `/accesso-non-riuscito` |
| `uscita` | `POST /api/accessi/esci`, `richiesta` `null` | 302 | `null` |
| `accesso-mancante` | `GET /api/accessi/federazioni` | 401 | `title`: Per continuare devi entrare. |
| `ruolo-mancante` | `POST /api/accessi/federazioni`, come l'esempio `creata` | 403 | `title`: Solo il Super-Admin può farlo. |
| `altro-sito` | `POST /api/accessi/federazioni`, come l'esempio `creata` | 403 | `title`: La richiesta non arriva dal nostro sito. |

## Risks / Trade-offs

- [Due rifiuti hanno lo stesso codice 403] → la pagina mostra il `title`, che è diverso.
- [Spostare i controlli può indebolire le prove che ci sono] → gli esempi rovinati di `contratto-delle-federazioni.spec.ts` restano e devono passare senza modifiche.
