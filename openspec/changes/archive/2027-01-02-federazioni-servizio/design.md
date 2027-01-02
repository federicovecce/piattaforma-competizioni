# Design

## Context

Accessi è un solo file, `Program.cs`, che usa Npgsql senza altre librerie e resta acceso anche con il database spento. Nel database ha già un utente e un'area, entrambi `accessi`.

La forma scelta qui è stata provata prima in una cartella temporanea: `docker compose up --build --wait` finisce bene con un container che si chiude dopo le migrazioni, Accessi non si riavvia quando il database torna, e due creazioni insieme danno un 201 e un 409.

## Goals / Non-Goals

**Goals:**

- Uno script transazionale: ogni operazione è una funzione che si legge dall'alto in basso, dai controlli alla risposta.

**Non-Goals:**

- Strati, interfacce o un modello di dominio: arrivano con Gare, dove servono.
- Annullare una migrazione già applicata.

## Decisions

- **Le due operazioni stanno in `Federazioni.cs`**, e `Program.cs` le collega agli indirizzi. SQL scritto a mano con Npgsql, sempre con parametri. Alternativa: Entity Framework Core, che arriva con Anagrafiche.
- **L'unicità la garantisce il database**, con un vincolo `unique`. Il servizio prova a inserire e traduce l'errore `23505` in un 409. Alternativa: cercare prima e inserire poi, che lascia passare due richieste contemporanee.
- **I controlli dei campi stanno solo nel servizio.** La pagina mostra ciò che il servizio risponde: una regola, un posto.
- **La tabella `federazioni`** ha `id bigint generated always as identity`, `nome text not null`, `indirizzo text not null unique`. È l'elenco delle federazioni, non un dato di una federazione: la prova che una non vede i dati dell'altra comincia nel capitolo 2.5.
- **Le migrazioni sono file `.sql` numerati, applicati da poche righe di C#** in `Migrazioni.cs`. La tabella `migrazioni` ricorda quelle fatte. Tutto avviene in una sola transazione: se un file sbaglia, non resta niente. Alternative: DbUp, uno strumento in più per un solo file; Entity Framework Core, come sopra.
- **Le applica un container a parte, `accessi-migrazioni`**, con la stessa immagine di Accessi e il comando `migra`. Accessi parte quando quello ha finito bene. Alternativa: applicarle all'avvio di Accessi, che però deve poter partire con il database spento. Il container a parte servirà anche nel capitolo 2.5, dove chi crea le tabelle e chi le usa saranno utenti diversi.
- **Una migrazione sbagliata finisce con codice 1 e un messaggio con il nome del file**, non con un errore di programma non gestito.
- **Gli errori usano `Results.ValidationProblem` e `Results.Problem`.** Le richieste che ASP.NET Core rifiuta da solo avrebbero un titolo in inglese: si sostituisce con quello del contratto.
- **Attesa massima di 2 secondi sul database**, come in `/stato`, annullando davvero la richiesta in corso.
- **Dove stanno le prove.** In xUnit ciò che non ha bisogno di un database: campi mancanti e sbagliati, richiesta incomprensibile, database spento. In `web/prove-insieme/federazioni-servizio.spec.ts` il resto, sulla piattaforma avviata. Entrambe leggono `contratti/federazioni.json`.

## Risks / Trade-offs

- [Chiunque può creare una federazione] → la piattaforma risponde solo al computer su cui gira; il controllo arriva nel capitolo 2.4. Il README lo dice.
- [Il database si ferma proprio mentre salva] → il servizio risponde 503 ma la federazione potrebbe esserci già. Riprovare non crea doppioni, perché l'indirizzo è unico.
- [Un file di migrazione già applicato viene modificato] → la modifica non ha effetto. Regola: si aggiunge un file nuovo.
