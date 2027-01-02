# Design

## Context

`web/prove-insieme/` contiene le prove sulla piattaforma avviata, che la usano una alla volta. `entraCome`, in `comandi.ts`, entra senza aprire pagine. Le prove di `percorso-delle-federazioni.spec.ts` entrano già come `superadmin`: qui cambia solo la loro specifica.

## Goals / Non-Goals

**Goals:**

- Provare ciò che le prove separate non vedono: sito, Accessi e Keycloak che si passano il browser.

**Non-Goals:**

- Ripetere i casi già provati in `accesso-sessione` e `accesso-servizio`, come i cookie o le intestazioni false.

## Decisions

- **Qui si entra dalla pagina di Keycloak, come una persona**, e non con `entraCome`: il passaggio fra le pagine è ciò che si prova. Alternativa: usare sempre la scorciatoia, più veloce ma cieca proprio su questo.
- **Per la scadenza Accessi riparte con una durata di pochi secondi**, e alla fine della prova torna a quella normale. Alternativa: spostare l'orologio, che nei container non si può fare senza altri strumenti.
- **La sessione di Keycloak si chiude dalla sua amministrazione**, con una richiesta fatta come `admin`, perché il tempo vero sarebbe un'ora.
- **Il README racconta anche i problemi che la prova tecnica ha mostrato:** la riga che manca in `.env`, il segreto cambiato dopo il primo avvio, l'area che non si aggiorna se si modifica il file, chi aveva già dati del capitolo 2.3. Toglie la spiegazione su "We are sorry", che non succede più dopo un riavvio del database.

## Risks / Trade-offs

- [Le prove che aspettano una scadenza sono lente o instabili] → la durata è abbastanza lunga da compilare il modulo, e si aspetta il rifiuto del servizio, non un tempo fisso.
