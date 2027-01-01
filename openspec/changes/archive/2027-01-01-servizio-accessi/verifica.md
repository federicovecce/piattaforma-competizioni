Commit verificato: c300f70bed3488a5e15ce17d9e693e7a3e2e6819
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica di `servizio-accessi`

Verificatore: `verificatore-accessi`, che non ha scritto né la change né il codice. Prove fatte il 31/12/2026 e l'1/1/2027 in un clone separato del ramo, su Linux, con .NET SDK 10.0.116.

## Terza verifica

Dal commit `9af86bf`, controllato nella seconda verifica, è cambiata solo la prova "Un altro database", in `web/prove-insieme/accessi.spec.ts`. Il difetto era nella prova, non nel servizio: con la porta 8082 occupata lasciava un container spento, che bloccava i lanci seguenti. Ho rifatto il caso con la prova vecchia e con quella nuova.

| Prova | Porta 8082 occupata | Lancio seguente, porta libera |
|---|---|---|
| Vecchia | fallisce solo "Un altro database". Resta il container `piattaforma-prove-altro-accessi` | fallisce la prima prova, le altre 13 non partono |
| Nuova | fallisce solo "Un altro database", con "failed to bind host port 127.0.0.1:8082/tcp: address already in use". Nessun container, rete o volume rimasto | 14 prove passate, dentro `pnpm controlla` |

La prova nuova riconosce ancora il guasto che deve trovare: con il nome del database fisso nel codice fallisce, e non lascia container.

**Rifatto:** la prova cambiata, tutte le prove dell'insieme, `pnpm controlla` intero, il controllo delle librerie, le regole sui commit.

**Non rifatto**, perché servizio, specifica, `compose.yaml` e percorsi sono identici a `9af86bf`: gli esempi a mano, i casi storti e gli altri guasti. Le sezioni più avanti riportano ciò che ho visto nelle prime due verifiche.

## Seconda verifica

La prima (commit `20963d2`) riguardava il codice `93485cd` e segnalava due avvisi. Sono chiusi tutti e due:

1. **Stringa di connessione scritta male.** Dava 500 e poteva scrivere un pezzo della password nel registro. L'autore ha approvato l'esempio "Stringa scritta male" e il codice è stato corretto. Ora il servizio non parte e l'errore non ripete niente.
2. **Prima risposta dopo un riavvio del database.** L'autore ha accettato che dica ancora `non risponde`. Il design lo scrive fra i rischi. Il comportamento c'è ancora: la prima richiesta dice `non risponde`, la seconda `funziona`.

Ho rifatto tutti gli esempi, `pnpm controlla` intero, il controllo delle librerie e i guasti legati al codice cambiato. **Non ho ripetuto**, perché quella parte del codice è identica: `POST` e indirizzi vicini, l'avvio di Accessi senza database, l'utente del container, e i quattro guasti indicati come "prima verifica" nella tabella.

## Esito della skill `openspec-verify-change`

| Dimensione | Esito |
|---|---|
| Completezza | 3 task su 3, 3 requisiti |
| Correttezza | 3 requisiti su 3 realizzati, 7 esempi su 7 con una prova |
| Coerenza | decisioni del design rispettate |

Nessun problema critico, nessun avviso, 3 suggerimenti, gli stessi della seconda verifica.

**Non applicabile:** l'isolamento fra federazioni. Non ci sono ancora tabelle del prodotto.

## Gli esempi, provati a mano

Piattaforma accesa con `pnpm avvia` e un file `.env` copiato da `.env.example`. Ho aperto l'indirizzo con Chromium per "Tutto acceso" e "Database spento", con `curl` per gli altri.

| Esempio | Che cosa ho visto |
|---|---|
| Tutto acceso | `{"servizio":"funziona","database":"funziona"}`. Anche la pagina `/stato` dice "Funziona" per le tre parti |
| Database spento | `"database":"non risponde"`, codice 200, in 8 millesimi di secondo. Con il database in pausa: 2,0 secondi. La pagina `/stato` dice "Database: Non risponde" |
| Il database torna | `"database":"funziona"` alla prima richiesta. Il container è lo stesso e non è ripartito |
| Guasto senza dettagli | Solo i due campi. Nel registro: "Il database non risponde: Name or service not known" |
| Un altro database | Un secondo container con `Database=altro` risponde `"database":"funziona"` |
| Stringa mancante | Il programma si ferma: "ConnectionStrings:Accessi, la stringa di connessione al database, manca o è scritta male." Lo stesso con la stringa vuota |
| Stringa scritta male | Otto stringhe diverse, fra cui un punto e virgola nella password, una porta scritta a lettere e l'indirizzo assente: il programma si ferma con lo stesso errore. La password non compare mai nel registro del container |

## Casi storti

- Con `PASSWORD_ACCESSI=abc;segreto2=ghi` in `.env`, `pnpm avvia` si ferma in 5 secondi e dice che il container di Accessi è uscito. `docker compose logs accessi` mostra il motivo. Nessuno dei due mostra la password.
- 150 richieste insieme con il database in pausa: tutte 200, la più lenta in 2,03 secondi. Tolta la pausa, la prima richiesta dice `funziona`.
- Password sbagliata, utente mancante: il servizio parte e dice `non risponde`, codice 200. La password non compare nel registro.

## Problemi

### Critici

Nessuno.

### Avvisi

Nessuno.

### Suggerimenti

1. Una porta impossibile ma leggibile, come `Port=99999`, non ferma l'avvio. Il servizio parte e dice `non risponde`; il registro nomina la porta e non la password. La specifica chiede di fermarsi solo se la stringa "non si può leggere".
2. `servizi/Accessi.Prove/StatoDiAccessi.cs`, prova "Stringa scritta male": il servizio si ferma prima che il registro esista, quindi il controllo sul registro non può mai fallire. Se il codice scrive l'errore originale direttamente sulla console, la prova passa lo stesso: l'ho provato. Oggi il codice non lo fa, e l'ho controllato nel registro del container.
3. Alla prima connessione il registro del container scrive "Cannot load library libgssapi_krb5.so.2", anche quando tutto funziona. Basta una frase nel capitolo.

## Le prove si accorgono dei guasti

Ho rotto il codice nella mia copia, un guasto alla volta tranne dove indicato, poi l'ho rimesso com'era.

| Guasto | Che cosa è fallito |
|---|---|
| Stringa letta solo alla prima richiesta | Stringa scritta male, 4 casi su 4 |
| Errore originale lasciato passare | Stringa mancante, Stringa scritta male |
| Errore originale allegato al nostro | Stringa scritta male, il caso del punto e virgola |
| Errore che non nomina `ConnectionStrings:Accessi` | Stringa mancante, Stringa scritta male |
| Errore originale scritto sulla console | **nessuna prova**: suggerimento 2 |
| Stringa di connessione nel registro | Guasto senza dettagli |
| Motivo dell'errore nella risposta | Guasto senza dettagli e Database spento |
| Nessuna riga nel registro | Guasto senza dettagli |
| Nessuna attesa massima | Database spento: accetta la connessione ma non risponde |
| Guasto mai dimenticato e nome del database fisso, insieme | Il database torna, Un altro database |
| Nome del database fisso, da solo (terza verifica) | Un altro database |
| Variabile non usata (prima verifica) | la costruzione, con CS0219 |
| Codice 503 a database spento (prima verifica) | Database spento, in entrambe le forme |
| `funziona` anche a database spento (prima verifica) | Database spento, Il database torna |
| Testo sbagliato a database acceso (prima verifica) | Tutto acceso, Il database torna, Un altro database |

## Controlli e regole

- `pnpm controlla` intero: passa. 8 prove del servizio, 19 del sito, 14 della piattaforma. Su GitHub `Prodotto` è verde sul commit verificato.
- `Procedura` era rosso prima di questo rapporto. Il suo programma, lanciato qui, dava un solo motivo: la verifica riguardava il codice precedente.
- La seconda riga `Specifiche approvate:` indica `3efe52e`, che contiene la correzione alla specifica, e precede il nuovo codice.
- Un commit vuoto `Apply: ready 2/3` precede ognuna delle due correzioni. Tutti i commit con codice della change sono firmati `implementatore-accessi`.
- Le unioni nel ramo non contengono modifiche a mano: rifacendole si ottiene lo stesso risultato.
- L'implementatore dichiara di aver caricato `openspec-apply-change` con lo strumento Skill prima di toccare il codice, sia la prima volta sia per le due correzioni. Me lo ha riferito il coordinatore: non posso dimostrare che sia vero.
- `.github/workflows/`, `controlli/`, `.claude/` e `CLAUDE.md` sono uguali a `main`.
- I file cambiati sono quelli dichiarati nella proposta. Nessun codice che i requisiti non chiedono.
- Vulnerabilità: nessuna nota nelle librerie .NET, comprese quelle indirette, né in quelle di pnpm. Le immagini Docker non sono state analizzate, per decisione dell'autore del 31/12/2026.
- Nessuna libreria vietata e nessun segreto. Accessi ha la sua stringa di connessione e usa l'utente `accessi`, non l'amministratore. Non legge dati di altri servizi.

Per costruire le immagini ho usato un file Compose in più, solo per il proxy di questo ambiente. Le prove a mano usavano un nome di progetto Compose diverso, per non toccare i dati degli altri.

## Che cosa provare in cinque minuti

1. `pnpm avvia`, poi apri `http://localhost:8080/api/accessi/stato`.
2. `docker compose stop database` e ricarica: `non risponde`.
3. `docker compose up --wait database` e ricarica: `funziona`.
4. In `.env` aggiungi `;prova` alla fine di `PASSWORD_ACCESSI` e lancia `pnpm avvia`: si ferma. `docker compose logs accessi` dice quale impostazione correggere, senza mostrare la password. Poi rimetti il valore di prima.
