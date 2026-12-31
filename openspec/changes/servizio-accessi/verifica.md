Commit verificato: 93485cd95cc17b93a75833319a03ee1b8ebad285
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica di `servizio-accessi`

Verificatore: `verificatore-accessi`, che non ha scritto né la change né il codice. Prove fatte il 31/12/2026 in un clone separato del ramo, su Linux, con .NET SDK 10.0.116.

## Esito della skill `openspec-verify-change`

| Dimensione | Esito |
|---|---|
| Completezza | 3 task su 3, 3 requisiti |
| Correttezza | 3 requisiti su 3 realizzati, 6 esempi su 6 con una prova |
| Coerenza | decisioni del design rispettate |

Nessun problema critico, 2 avvisi, 1 suggerimento.

**Non applicabile:** l'isolamento fra federazioni. Non ci sono ancora tabelle del prodotto.

## Gli esempi, provati a mano

Piattaforma accesa con `pnpm avvia` e un file `.env` copiato da `.env.example`. Ho aperto l'indirizzo con Chromium per "Tutto acceso" e con `curl` per gli altri.

| Esempio | Che cosa ho visto |
|---|---|
| Tutto acceso | `{"servizio":"funziona","database":"funziona"}`, codice 200 |
| Database spento | `"database":"non risponde"`, codice 200, in 8 millesimi di secondo. Con il database in pausa, che non risponde affatto: 2,0 secondi |
| Il database torna | `"database":"funziona"` alla prima richiesta. Il container è lo stesso e non è ripartito |
| Guasto senza dettagli | Solo i due campi. Nel registro: "Il database non risponde: Name or service not known" |
| Un altro database | Un secondo container con `Database=altro` risponde `"database":"funziona"` |
| Stringa mancante | Il programma si ferma: "Manca ConnectionStrings:Accessi, la stringa di connessione al database." Lo stesso con la stringa vuota |

## Casi storti

- 150 richieste insieme con il database in pausa: tutte 200, la più lenta in 2,04 secondi. Tolta la pausa, la prima richiesta dice `funziona`.
- Password sbagliata, database inesistente, indirizzo inesistente: `non risponde`, codice 200. La password non compare nel registro.
- Accessi avviato senza database: parte, risulta sano e dice `non risponde`. Resta sano anche se il database si spegne dopo.
- `POST` sullo stato: 405. `/api/accessi/altro`: 404.
- Accessi non apre porte sul computer e nel container non è amministratore.

## Problemi

### Critici

Nessuno.

### Avvisi

1. **Una stringa di connessione scritta male dà 500, non la risposta prevista.** `servizi/Accessi/Program.cs`, righe 11 e 15: la stringa si legge solo alla prima richiesta, fuori dal `try`. Il servizio parte e risulta sano, poi ogni richiesta di stato riceve 500 senza testo. Succede, per esempio, se `PASSWORD_ACCESSI` contiene un punto e virgola. Nel registro può finire un pezzo della password: con `Password=abc;segreto2=ghi` si legge "Couldn't set segreto2". Nessun esempio descrive questo caso, ma il requisito dice che la risposta è 200 e che il registro non contiene la password.
   Per rifarlo: avvia il servizio con `ConnectionStrings__Accessi='Host=x;Password=abc;segreto2=ghi'` e chiedi lo stato.
   Consiglio: creare il collegamento prima di `builder.Build()`, così il servizio si ferma subito, e non scrivere il testo dell'errore originale.
2. **Dopo un riavvio del database, la prima risposta è sbagliata.** Se il database si riavvia fra due richieste, la prima dice `non risponde` anche se è acceso; la seconda dice `funziona`. Visto due volte su due. `Program.cs`, righe 20-22: la richiesta usa una connessione ormai chiusa. L'esempio "Il database torna" parla solo di un servizio che ha già risposto `non risponde`, quindi la specifica è rispettata. L'implementatore lo dichiara nella pull request.
   Per rifarlo: chiedi lo stato, `docker compose restart database`, aspetta che sia sano, chiedi due volte lo stato.
   Consiglio: decidere se accettarlo e scriverlo nella specifica, o riprovare una volta.

### Suggerimenti

1. Alla prima connessione il registro del container scrive "Cannot load library libgssapi_krb5.so.2", anche quando tutto funziona. Può far pensare a un guasto: basta una frase nel capitolo.

## Le prove si accorgono dei guasti

Ho rotto il codice nella mia copia, un guasto alla volta tranne dove indicato, poi l'ho rimesso com'era.

| Guasto | Che cosa è fallito |
|---|---|
| Nessun controllo sulla stringa | Stringa mancante |
| Errore che non nomina `ConnectionStrings:Accessi` | Stringa mancante |
| Variabile non usata | la costruzione, con CS0219 |
| Nessuna attesa massima | Database spento: accetta la connessione ma non risponde |
| Codice 503 a database spento | Database spento, in entrambe le forme |
| Motivo dell'errore nella risposta | Guasto senza dettagli e Database spento |
| Nessuna riga nel registro | Guasto senza dettagli |
| Stringa di connessione nel registro | Guasto senza dettagli |
| Guasto mai dimenticato e nome del database fisso, insieme | Il database torna, Un altro database |
| `funziona` anche a database spento | Database spento, Il database torna |
| Testo sbagliato a database acceso | Tutto acceso, Il database torna, Un altro database |

## Controlli e regole

- `pnpm controlla` intero: passa. 4 prove del servizio, 8 del sito, 14 della piattaforma. Su GitHub `Prodotto` è verde sul commit verificato.
- `Procedura` era rosso prima di questo rapporto, come previsto.
- `.github/workflows/`, `controlli/`, `.claude/` e `CLAUDE.md` sono uguali a `main`.
- I file cambiati sono quelli dichiarati nella proposta. Nessun codice che i requisiti non chiedono.
- Il commit vuoto `Apply: ready 0/3` precede il codice. I tre commit con codice sono firmati `implementatore-accessi`, uno per task.
- L'implementatore dichiara di aver caricato `openspec-apply-change` con lo strumento Skill prima di toccare i file. Me lo ha riferito il coordinatore: non posso dimostrare che sia vero.
- Vulnerabilità: nessuna nota nelle librerie .NET, comprese quelle indirette, né in quelle di pnpm. Le immagini Docker non sono state analizzate, per decisione dell'autore del 31/12/2026.
- Nessuna libreria vietata e nessun segreto. Accessi ha la sua stringa di connessione e usa l'utente `accessi`, non l'amministratore. Non legge dati di altri servizi.

Per costruire le immagini ho usato un file Compose in più, solo per il proxy di questo ambiente. Le prove a mano usavano un nome di progetto Compose diverso, per non toccare i dati degli altri.

## Che cosa provare in cinque minuti

1. `pnpm avvia`, poi apri `http://localhost:8080/api/accessi/stato`.
2. `docker compose stop database` e ricarica: `non risponde`.
3. `docker compose up --wait database` e ricarica: `funziona`.
4. `docker compose logs accessi`: c'è la riga con il motivo del guasto.
