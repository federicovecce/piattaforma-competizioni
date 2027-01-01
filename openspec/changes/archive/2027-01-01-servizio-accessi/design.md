# Design

## Context

`avvio-comune` ha già preparato il database con l'area e l'utente `accessi`, la porta d'ingresso e le prove dell'insieme. Questa change aggiunge un container e il primo progetto C#.

La stessa forma è stata provata prima in una cartella temporanea, con .NET 10 e Npgsql 10: con il database spento il servizio risponde in pochi millesimi di secondo e, quando il database torna, si ricollega da solo.

## Goals / Non-Goals

**Goals:**

- Un servizio che si legge in un solo file.

**Non-Goals:**

- La struttura per le operazioni future: arriva con la prima, nel capitolo 2.3.

## Decisions

- **Minimal API di ASP.NET Core in `servizi/Accessi/Program.cs`.** È la forma più corta. Alternativa: i controller, più file per una sola risposta.
- **Una risposta scritta da noi invece dei controlli di salute di ASP.NET Core.** Quelli rispondono con un codice d'errore se il database è spento; qui la pagina deve distinguere il servizio dal database.
- **Npgsql direttamente, con una richiesta `select 1` e al massimo 2 secondi di attesa.** Entity Framework Core non serve senza tabelle.
- **Controllo di salute del container solo sul servizio, non sul database.** Altrimenti un database spento farebbe sembrare guasto anche Accessi.
- **Percorso `/api/accessi`.** Ogni servizio avrà il suo sotto `/api/`.
- **La stringa di connessione si controlla all'avvio, senza ripeterla nell'errore.** Il messaggio di Npgsql può contenere un pezzo della password, quindi non si mostra. La prova "Stringa scritta male" sta in xUnit, nel task 1.1 insieme a "Stringa mancante".
- **xUnit v3 in `servizi/Accessi.Prove/`**, con il servizio avviato dentro il test. Copre database irraggiungibile, dettagli nascosti e stringa mancante, senza Docker. I casi con un database vero stanno in `web/prove-insieme/accessi.spec.ts`.
- **`global.json` fissa .NET 10** e sceglie Microsoft Testing Platform, che `dotnet test` richiede con questa versione di xUnit. Serve anche su GitHub, dove è installato .NET 11.
- **`pnpm controlla:servizi`** costruisce il servizio, con gli avvisi trattati come errori, e lancia le sue prove. Entra in `pnpm controlla`.

## Risks / Trade-offs

- [Chiunque può leggere lo stato senza accesso] → dice solo "funziona" o "non risponde"; non mostra dettagli.
- [Ogni richiesta interroga il database] → è una richiesta minima e la pagina la fa solo quando una persona la apre o preme il pulsante.
- [Se il database si riavvia fra due richieste, la prima dice ancora `non risponde`] → la seconda è giusta: basta premere "Controlla di nuovo".
