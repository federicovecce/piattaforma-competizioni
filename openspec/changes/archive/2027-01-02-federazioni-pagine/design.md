# Design

## Context

Il sito ha tre pagine, scelte in `App.tsx` dall'indirizzo, e nessuna libreria oltre a React. `PaginaStato.tsx` e `stato.ts` mostrano già la divisione fra pagina e richieste al servizio.

## Goals / Non-Goals

**Goals:**

- Un modulo che si capisce leggendo un solo componente.

**Non-Goals:**

- Componenti riusabili per i moduli: arrivano nel capitolo 2.6, quando i moduli saranno più di uno.

## Decisions

- **Stessa divisione di `/stato`:** `federazioni.ts` parla con il servizio, `PaginaFederazioni.tsx` mostra. Le funzioni di `federazioni.ts` restituiscono un risultato fra pochi casi previsti e non lasciano uscire errori.
- **La pagina non ricontrolla i campi.** Manda ciò che la persona ha scritto e mostra gli errori ricevuti. Il modulo ha `noValidate`, così il browser non aggiunge messaggi suoi. Alternativa: ripetere le regole nella pagina, con il rischio di due versioni diverse.
- **Dopo la creazione la pagina rilegge l'elenco**, invece di aggiungere la riga da sola: l'ordine lo decide il servizio.
- **Attesa massima di 5 secondi**, come nella pagina di stato.
- **"Non so se è stata salvata" quando la risposta manca.** La richiesta può essere arrivata: dire "non salvata" sarebbe una risposta inventata. Lo stesso vale per il 502 di Traefik, che non è una risposta del contratto.
- **Il pulsante usa `aria-disabled` durante il salvataggio**, come "Controlla di nuovo", così chi usa la tastiera non perde la posizione.
- **Errori collegati al campo con `aria-invalid` e `aria-describedby`; risultato in un elemento `role="status"`** sempre presente.
- **Sotto "Indirizzo web" c'è un esempio breve:** "Un nome breve, per esempio: nuoto".
- **Le prove usano `contratti/federazioni.json`** come risposte finte. Le regole dei campi si provano nel servizio, non qui.

## Risks / Trade-offs

- [Le risposte sono finte] → `federazioni-insieme` ripete il percorso con il servizio vero.
- [Nessun collegamento porta alla pagina] → il README e il capitolo danno l'indirizzo; il menu arriva nel 2.6.
