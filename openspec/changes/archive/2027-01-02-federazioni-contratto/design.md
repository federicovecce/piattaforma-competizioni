# Design

## Context

Nel capitolo 2.2 servizio e pagina erano uniti solo da una risposta di due campi, scritta nella specifica. Qui le risposte sono otto e tre riguardano errori nei campi: copiarle a mano in due gruppi di prove porterebbe presto a due versioni diverse.

## Goals / Non-Goals

**Goals:**

- Un solo file, leggibile senza strumenti, usato dalle prove del servizio e da quelle della pagina.

**Non-Goals:**

- Generare codice dal contratto.
- Descrivere le altre richieste di Accessi, come `/stato`.

## Decisions

- **Un file JSON di esempi in `contratti/`.** La pagina lo usa per le risposte finte, il servizio per controllare quelle vere: se una parte si allontana dall'accordo, la sua prova fallisce. Alternativa: OpenAPI, il formato più diffuso per descrivere un servizio. Aggiunge uno strumento e molte righe per due sole richieste.
- **Ogni voce ha un nome e quattro parti:** `metodo`, `percorso`, `richiesta` (assente se non si manda niente), `codice` e `risposta`. I nomi sono `elenco`, `elenco-vuoto`, `creata`, `campi-mancanti`, `campi-sbagliati`, `indirizzo-usato`, `richiesta-incomprensibile`, `dati-non-raggiungibili`.
- **Gli errori seguono lo standard RFC 9457 (Problem Details).** ASP.NET Core lo produce da solo, quindi il servizio non inventa una forma sua. Alternativa: un formato nostro, più corto ma da spiegare e mantenere.
- **Contano solo `title`, `status` ed `errors`.** ASP.NET Core aggiunge `type` e `traceId`: la pagina li ignora e le prove del servizio non li confrontano.
- **Il codice 409 per l'indirizzo usato, 400 per i campi scritti male.** Nel primo caso la richiesta è giusta ma è in conflitto con un dato che c'è già.
- **L'`id` è un numero dato dal database.** Nelle prove sulla piattaforma vera non si confronta il suo valore, solo che sia un numero.
- **Il controllo del contratto è una prova di Playwright che non apre pagine.** Gira già in `pnpm controlla` e non serve un altro programma. La funzione che cerca gli sbagli si prova anche su copie rovinate del contratto.

## Testi

| Voce | `title` | `errors` |
|---|---|---|
| `campi-mancanti` | Controlla i campi indicati. | `nome`: Scrivi il nome della federazione. `indirizzo`: Scrivi l'indirizzo web. |
| `campi-sbagliati` | Controlla i campi indicati. | `nome`: Il nome può avere al massimo 100 caratteri. `indirizzo`: Usa da 3 a 30 caratteri: lettere senza accenti, numeri e trattini. Comincia con una lettera e non finire con un trattino. |
| `indirizzo-usato` | Controlla i campi indicati. | `indirizzo`: Questo indirizzo è già usato da un'altra federazione. |
| `richiesta-incomprensibile` | La richiesta non è scritta nel modo previsto. | nessuno |
| `dati-non-raggiungibili` | Il servizio non riesce a usare i suoi dati. Riprova fra poco. | nessuno |

## Risks / Trade-offs

- [Un esempio non descrive tutti i valori ammessi] → le regole stanno nella specifica `federazioni` e hanno le loro prove.
- [Cambiare il contratto tocca due parti] → è voluto: le prove di entrambe se ne accorgono.
