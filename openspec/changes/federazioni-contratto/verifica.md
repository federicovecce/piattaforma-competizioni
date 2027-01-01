Commit verificato: ac5f57d67ed853d1f766068d59c0451c82e69afc
Problemi critici: 0
Controlli non eseguiti: 1

# Verifica di `federazioni-contratto`

Verificatore: `verificatore-contratto`, che non ha scritto né la change né il codice. Prove fatte l'1/1/2027 in un clone pulito del ramo, su Linux, con Node.js 24.24.0 e .NET SDK 10.0.405.

**Esito:** il contratto dice ciò che la specifica chiede. Nessun problema critico, due avvisi, due suggerimenti. Resta aperto un controllo che non posso fare da solo.

## Il controllo non eseguito

**La dichiarazione dell'implementatore di aver caricato `openspec-apply-change`.** Non l'ho trovata nei commit, nella pull request 16, che non ha descrizione, né nei suoi commenti. Nessuno me l'ha riferita. Il commit `Apply: ready 0/2` c'è, ma non la sostituisce.

Il coordinatore può riferirla, se l'ha ricevuta: basta allora aggiornare questo rapporto. Se la dichiarazione non esiste, per le regole del passo 2 è un problema critico.

## Esito della skill `openspec-verify-change`

| Dimensione | Esito |
|---|---|
| Completezza | 2 task su 2, 2 requisiti |
| Correttezza | 2 requisiti su 2 realizzati, 6 esempi su 6 con una prova. Due avvisi sul controllo della forma |
| Coerenza | decisioni del design rispettate |

`parte2-verifica` e `openspec-verify-change` sono state caricate con lo strumento Skill.

**Non applicabile:** prova dalla pagina, accessibilità, database separabile, isolamento fra federazioni. La change aggiunge un file di esempi e una prova che lo legge: niente pagine, servizi o tabelle.

## Gli esempi della specifica

Per i primi quattro ho letto le voci del contratto. Per gli ultimi due ho rovinato il file e lanciato `pnpm controlla` intero.

| Esempio | Che cosa ho visto |
|---|---|
| Federazione creata | `POST /api/accessi/federazioni` con `nome` e `indirizzo`; 201 con `id`, `nome` e `indirizzo` |
| Elenco | `GET /api/accessi/federazioni`; 200 e due federazioni, ognuna con i tre dati |
| Errore in un campo | 409, "Controlla i campi indicati.", e in `errors` il messaggio previsto accanto a `indirizzo` |
| Errore che non riguarda un campo | 503, il `title` previsto, nessun `errors` |
| Manca un esempio | tolto `indirizzo-usato`, il comando si ferma: `indirizzo-usato: manca l'esempio` |
| Errore scritto in un altro modo | senza `title`: `richiesta-incomprensibile: manca "title"`. Con `status` 422 e codice 400: `campi-sbagliati: "status" è diverso dal codice 400` |

Ho confrontato con uno script i testi dei cinque errori con la tabella del design: sono uguali. Il nome in `campi-sbagliati` ha 101 caratteri, come chiede la specifica di `federazioni-servizio`.

## Le prove si accorgono dei guasti

Un guasto alla volta, sempre annullato. Ho rilanciato solo le sette prove della change.

**Guasti trovati:**

| Guasto | Prova che fallisce |
|---|---|
| Tolto uno qualsiasi degli otto esempi (8 casi) | il contratto non ha sbagli, e altre |
| `creata` senza `richiesta` | il contratto non ha sbagli, e altre |
| `creata` con codice 200 | Federazione creata |
| Una federazione dell'elenco senza `id` | Elenco |
| Altro testo in `indirizzo-usato` | Errore in un campo |
| `errors` aggiunto a `dati-non-raggiungibili` | Errore che non riguarda un campo |
| `title` vuoto | il contratto non ha sbagli, e altre |
| File JSON non valido | le prove non partono e il comando si ferma |
| `campi-mancanti` con codice 200 e `status` 400 | solo Errore scritto in un altro modo |
| `campi-sbagliati` con codice 200, senza `title` e `status` | solo Errore scritto in un altro modo |
| `campi-mancanti` con un altro `title` e senza `errors` | solo Errore scritto in un altro modo |
| Tolto dalla prova uno dei controlli: esempio, parti, `title`, `status`, `errors`, messaggi (6 casi) | Manca un esempio per i primi due, Errore scritto in un altro modo per gli altri |

**Guasti non trovati**, tutte e sette le prove passano:

| Guasto | Dove se ne parla |
|---|---|
| Un nono esempio, di errore, senza `title` | avviso 1 |
| `campi-mancanti` con `errors` vuoto, `{}` | avviso 2 |
| `campi-mancanti` con un messaggio vuoto | avviso 2 |
| `title` di soli spazi, oppure un numero | avviso 2 |
| `title` in inglese | suggerimento 1 |
| `campi-mancanti` con codice e `status` 422 | suggerimento 1 |
| `campi-mancanti` con un altro percorso | suggerimento 1 |
| `campi-sbagliati` con un nome di 100 caratteri, che è valido | suggerimento 1 |
| `elenco-vuoto` con due federazioni | suggerimento 1 |

## Problemi

### Critici

Nessuno.

### Avvisi

1. **Un esempio fuori dall'elenco dei nomi non viene controllato.** `web/prove/contratto-delle-federazioni.spec.ts:32`: il ciclo passa sugli otto `NOMI`, non sulle voci del file. Un errore nuovo senza `title` passa, mentre la specifica dice "ogni risposta di errore". Oggi le voci sono solo otto, quindi il contratto è giusto. Basta controllare la forma di tutte le voci del file.
2. **Il controllo di `errors` e `title` accetta valori vuoti.** Stesso file, righe 54-59: passano `errors` senza campi, un messaggio vuoto, un `title` di soli spazi o numerico. Il requisito chiede una frase e i messaggi di ogni campo. Il contratto attuale non ha questi sbagli.

### Suggerimenti

1. **Quattro esempi sono controllati solo nella forma:** `elenco-vuoto`, `campi-mancanti`, `campi-sbagliati` e `richiesta-incomprensibile`. Codici, testi e richieste possono cambiare senza che queste prove se ne accorgano. La specifica non chiede di più, e il design affida il confronto alle prove di servizio e pagina: chi verifica quelle change controlli che li leggano tutti.
2. **La pull request 16 non ha descrizione** e il titolo è quello proposto da GitHub, "Change/federazioni contratto".

## Regole

- **File cambiati:** `contratti/federazioni.json`, `web/prove/contratto-delle-federazioni.spec.ts` e le caselle di `tasks.md`. Sono quelli dichiarati. Nessun codice che i requisiti non chiedono.
- **Specifiche:** rispetto al commit approvato, `af1c5ce`, sono cambiate solo le due caselle di questa change e, nel piano, la riga `Specifiche approvate:`.
- **Commit:** `8e3b058` è vuoto, con `Apply: ready 0/2`. Seguono `cc7af40` e `ac5f57d`, uno per task. Tutti hanno `Agente: implementatore-contratto`, il nome scritto nel piano.
- **`.github/workflows/`, `controlli/`, `.claude/`, `.agents/` e `CLAUDE.md`** sono identici a `main`.
- **`pnpm controlla`** intero sul commit verificato, una volta: passa. 10 elementi di OpenSpec, 8 prove di Accessi, 26 del sito, 20 sulla piattaforma. `pnpm controlla` rovinando il contratto: 3 volte, si ferma sempre.
- **Prova dei controlli** (`controlli/prova.sh`): 48 casi, come previsto.
- **GitHub:** `Prodotto` è verde sul commit verificato. `Procedura` è rosso. Non ho letto il suo registro; lo stesso programma, lanciato qui prima del rapporto, dava un solo motivo: mancava questa verifica.
- **Librerie:** nessuna aggiunta. Nessuna vulnerabilità nota da `pnpm audit` e da `dotnet list package --vulnerable`, sia per Accessi sia per le sue prove. Nessuna libreria vietata.
- **Segreti, email e percorsi personali:** nessuno nelle righe aggiunte.

## Che cosa l'autore può provare in cinque minuti

1. Apri `contratti/federazioni.json` e leggi gli otto esempi.
2. Cancella il `title` di `richiesta-incomprensibile` e lancia `pnpm controlla:sito`: si ferma e nomina l'esempio.
3. Rimetti il file com'era con `git restore contratti/federazioni.json`.
4. Aggiungi un nono esempio di errore senza `title` e rilancia: passa. È l'avviso 1. Poi rimetti il file com'era.
