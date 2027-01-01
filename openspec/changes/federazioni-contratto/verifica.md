Commit verificato: 2f8a46dff5ad03527b363135ccf7cd8f1f1f9579
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica di `federazioni-contratto`

Verificatore: `verificatore-contratto`, che non ha scritto né la change né il codice. Prove fatte l'1/1/2027 in un clone pulito del ramo, su Linux, con Node.js 24.24.0 e .NET SDK 10.0.405.

**Esito:** il contratto dice ciò che la specifica chiede e il controllo trova gli errori scritti male. Nessun problema critico, un avviso sulla procedura, quattro suggerimenti.

## Seconda verifica

La prima (commit `4240496`) riguardava `ac5f57d`. Da allora è cambiata solo la prova, `web/prove/contratto-delle-federazioni.spec.ts`. Il contratto è identico.

**Chiusi:**

1. **Esempi fuori dall'elenco dei nomi.** Ora si controlla ogni voce del file: un nono esempio di errore senza `title` ferma `pnpm controlla`.
2. **Valori vuoti in `title` ed `errors`.** Ora il comando si ferma con `errors` vuoto, un messaggio vuoto, un `title` di soli spazi o numerico.
3. **La dichiarazione dell'implementatore**, che mancava. È descritta in "Regole".

**Rifatto su `2f8a46d`:** `pnpm controlla` intero, i due esempi della specifica che rovinano il contratto, tutti i guasti, il controllo dei commit, delle specifiche e delle regole di lavoro.

**Non rifatto, perché i file interessati sono identici:** la lettura dei quattro esempi nel contratto, il confronto dei testi con il design, il controllo delle vulnerabilità, `controlli/prova.sh`. Quei risultati vengono da `ac5f57d`.

## Esito della skill `openspec-verify-change`

| Dimensione | Esito |
|---|---|
| Completezza | 2 task su 2, 2 requisiti |
| Correttezza | 2 requisiti su 2 realizzati, 6 esempi su 6 con una prova |
| Coerenza | decisioni del design rispettate |

La skill è stata ricaricata con lo strumento Skill prima di questa verifica. `parte2-verifica` era stata caricata prima della prima.

**Non applicabile:** prova dalla pagina, accessibilità, database separabile, isolamento fra federazioni. La change aggiunge un file di esempi e una prova che lo legge: niente pagine, servizi o tabelle.

## Gli esempi della specifica

| Esempio | Che cosa ho visto | Quando |
|---|---|---|
| Federazione creata | `POST /api/accessi/federazioni` con `nome` e `indirizzo`; 201 con `id`, `nome` e `indirizzo` | prima verifica |
| Elenco | `GET /api/accessi/federazioni`; 200 e due federazioni, ognuna con i tre dati | prima verifica |
| Errore in un campo | 409, "Controlla i campi indicati.", e in `errors` il messaggio previsto accanto a `indirizzo` | prima verifica |
| Errore che non riguarda un campo | 503, il `title` previsto, nessun `errors` | prima verifica |
| Manca un esempio | tolto `indirizzo-usato`, `pnpm controlla` si ferma: `indirizzo-usato: manca l'esempio` | rifatto |
| Errore scritto in un altro modo | senza `title`: `richiesta-incomprensibile: manca una frase in "title"`. Con `status` 422 e codice 400: `campi-sbagliati: "status" è diverso dal codice 400` | rifatto |

Con `pnpm controlla` intero ho provato anche due casi in più. Un nono esempio di errore senza `title`: `nuovo: manca una frase in "title"`. `errors` vuoto: `campi-mancanti: mancano i campi in "errors"`.

I testi dei cinque errori sono uguali alla tabella del design. Il nome in `campi-sbagliati` ha 101 caratteri, come chiede la specifica di `federazioni-servizio`.

## Le prove si accorgono dei guasti

56 guasti su `2f8a46d`, uno alla volta e sempre annullati, rilanciando solo le nove prove della change: 49 trovati, 7 no. In più, un nono esempio scritto bene, che passa come deve.

**Guasti nel contratto, trovati (33):**

- tolto uno qualsiasi degli otto esempi;
- `creata` senza `richiesta` o con codice 200; una federazione dell'elenco senza `id`; altro testo in `indirizzo-usato`; `errors` aggiunto a `dati-non-raggiungibili`; file JSON non valido;
- `title` vuoto, di soli spazi o numerico;
- `errors` vuoto, nullo o scritto come testo; un messaggio vuoto, numerico, oppure vuoto accanto a uno buono;
- `campi-mancanti` con codice 200 e `status` 400; `campi-sbagliati` con codice 200, senza `title` e `status`; `campi-mancanti` con un altro `title` e senza `errors`;
- risposta nulla in un errore;
- un nono esempio senza `title`, con `status` diverso, con `errors` vuoto, senza codice, di tipo `POST` senza `richiesta`, oppure nullo.

**Guasti nel controllo, trovati (16):** ho tolto o indebolito ogni condizione di `cercaSbagli`, `haTesto` e `cercaSbagliErrore`, compresi il ritorno ai soli otto nomi e la soglia dei codici di errore. Ogni volta fallisce almeno una prova.

**Guasti non trovati (7)**, tutte e nove le prove passano:

| Guasto | Dove se ne parla |
|---|---|
| `title` in inglese | suggerimento 1 |
| `campi-mancanti` con codice e `status` 422 | suggerimento 1 |
| `campi-mancanti` con un altro percorso | suggerimento 1 |
| `campi-sbagliati` con un nome di 100 caratteri, che è valido | suggerimento 1 |
| `elenco-vuoto` con due federazioni | suggerimento 1 |
| Un messaggio accanto a un campo senza nome | suggerimento 2 |
| Codice e `status` scritti come testo, `"400"` | suggerimento 2 |

## Problemi

### Critici

Nessuno.

### Avvisi

1. **Il commit che riprende la change non è vuoto.** `eed9d0f` contiene `Apply: ready 1/2` e insieme riapre il task 1.2 in `tasks.md`. `CLAUDE.md` chiede che il primo commit sia vuoto anche quando si riprende una change. Non contiene codice, precede la correzione e il programma di `Procedura` lo accetta. Dalla prossima volta: prima la riapertura, poi il commit vuoto.

### Suggerimenti

1. **Quattro esempi sono controllati solo nella forma:** `elenco-vuoto`, `campi-mancanti`, `campi-sbagliati` e `richiesta-incomprensibile`. La specifica non chiede di più, e il design affida il confronto alle prove di servizio e pagina: chi verifica quelle change controlli che li leggano tutti.
2. **Due forme strane passano ancora**, `web/prove/contratto-delle-federazioni.spec.ts:59` e `:66`: codice e `status` scritti come testo, e un campo senza nome. Sono sbagli improbabili e il contratto non li ha.
3. **Un esempio nullo ferma il comando senza dire quale**, stesso file, riga 38: si legge `Cannot read properties of null (reading 'metodo')`.
4. **La pull request 16 non ha descrizione** e il titolo è quello proposto da GitHub, "Change/federazioni contratto".

## Regole

- **Dichiarazione dell'implementatore.** Dichiara di aver caricato `openspec-apply-change` con lo strumento Skill tre volte, sempre prima di modificare file: all'inizio, alla ripresa e per la correzione. Me l'ha riferito il coordinatore: non posso dimostrare che sia vero. Concorda con i due commit `Apply: ready`, che precedono il codice.
- **Una lettura in ritardo.** L'implementatore dice anche di aver letto `references/context-and-guidance.md`, che la skill chiede, solo dopo l'ultimo commit. Il file spiega come trattare il `context` del progetto: seguirlo e non copiarlo nei file. Il `context` chiede l'italiano, le regole di `CLAUDE.md` e la soluzione più facile da spiegare. Non ho trovato contrasti nel codice, quindi non è un problema critico.
- **Versione delle skill.** Gli strumenti le caricano da un'altra copia del progetto. Ho letto le due versioni di `openspec-verify-change`, con i suoi tre file in `references/`, e di `context-and-guidance.md`: il testo è lo stesso. Per `SKILL.md` di `openspec-apply-change` il confronto l'ha fatto il coordinatore.
- **File cambiati:** `contratti/federazioni.json`, `web/prove/contratto-delle-federazioni.spec.ts` e le caselle di `tasks.md`, oltre a questo rapporto. Sono quelli dichiarati. Nessun codice che i requisiti non chiedono.
- **Specifiche:** rispetto al commit approvato, `af1c5ce`, sono cambiate solo le due caselle di questa change e, nel piano, la riga `Specifiche approvate:`.
- **Commit:** `8e3b058` è vuoto, con `Apply: ready 0/2`. Seguono `cc7af40` e `ac5f57d`, uno per task. Per la correzione: `eed9d0f` riapre il task 1.2, `2f8a46d` lo richiude. Tutti hanno `Agente: implementatore-contratto`.
- **`.github/workflows/`, `controlli/`, `.claude/`, `.agents/` e `CLAUDE.md`** sono identici a `main`.
- **`pnpm controlla`** intero su `2f8a46d`, una volta: passa. 10 elementi di OpenSpec, 8 prove di Accessi, 28 del sito, 20 sulla piattaforma. Rovinando il contratto: 5 volte, si ferma sempre.
- **Prova dei controlli** (`controlli/prova.sh`): 48 casi, come previsto (prima verifica).
- **GitHub:** `Prodotto` è verde sul commit verificato. `Procedura` è rosso. Non ho letto il suo registro; lo stesso programma, lanciato qui, dava come soli motivi il rapporto non aggiornato e il controllo che allora mancava.
- **Librerie:** nessuna aggiunta, nessuna vietata. Nessuna vulnerabilità nota da `pnpm audit` e da `dotnet list package --vulnerable`, per Accessi e per le sue prove (prima verifica).
- **Segreti, email e percorsi personali:** nessuno nelle righe aggiunte.

## Che cosa l'autore può provare in cinque minuti

1. Apri `contratti/federazioni.json` e leggi gli otto esempi.
2. Cancella il `title` di `richiesta-incomprensibile` e lancia `pnpm controlla:sito`: si ferma e nomina l'esempio.
3. Rimetti il file com'era con `git restore contratti/federazioni.json`.
4. Aggiungi un nono esempio di errore senza `title` e rilancia: ora si ferma e nomina anche quello. Poi rimetti il file com'era.
