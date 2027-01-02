Commit verificato: 8b82080e917b2b401b8620734b745ecb5a38bc6f
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica di `federazioni-servizio`

Verificatore: `verificatore-servizio`, che non ha scritto né la specifica né il codice. Prove fatte l'1/1/2027 in un clone pulito del ramo, su Linux, con .NET SDK 10.0.405 e PostgreSQL 18.7.

**Esito:** il servizio fa ciò che la specifica chiede. Nessun problema critico, un avviso, cinque suggerimenti.

## Esito della skill `openspec-verify-change`

| Dimensione | Esito |
|---|---|
| Completezza | 6 task su 6, 7 requisiti |
| Correttezza | 7 requisiti su 7 realizzati, 17 esempi su 17 con una prova |
| Coerenza | decisioni del design rispettate |

`parte2-verifica` e `openspec-verify-change` sono state caricate con lo strumento Skill prima di cominciare.

**Non applicabile:** pagina e accessibilità (la change non ha pagine), isolamento fra federazioni (la tabella è l'elenco delle federazioni, l'isolamento comincia nel 2.5).

## Gli esempi, provati con richieste HTTP vere

Piattaforma accesa con `pnpm avvia`, richieste alla porta d'ingresso.

| Esempio | Che cosa ho visto |
|---|---|
| Federazione creata | 201 con `id`, nome e indirizzo |
| Spazi e maiuscole | " Federazione Sci " e " Sci " diventano "Federazione Sci" e `sci` |
| Creazione rifiutata | dopo i rifiuti l'elenco contiene solo le federazioni accettate |
| Campi mancanti | 400 come nel contratto, anche con `{}` e con `null` nei campi |
| Solo spazi | 400, solo il campo vuoto; valgono anche tabulazione e a capo |
| Campi sbagliati | 400 con i due messaggi insieme |
| Indirizzo scritto male | 400 solo sull'indirizzo, per tutti e sette i valori |
| Valori al limite | 201 con nome di 100 caratteri e indirizzo di 3 e di 30 |
| Indirizzo già usato | `NUOTO` riceve 409 |
| Nello stesso momento | 20 richieste insieme, 5 volte: sempre un 201, 19 volte 409 e una riga sola |
| Elenco in ordine | "Atletica" prima di "Nuoto"; maiuscole e accenti non spostano l'ordine |
| Nessuna federazione | 200 con `[]` |
| Richiesta incomprensibile | 400 con numero al posto del nome, testo non JSON, corpo vuoto, `null`, `[]`, JSON a metà, tipo sbagliato |
| Database spento | 503 come nel contratto in 0,01-0,03 secondi, per elenco e creazione, con il motivo nel registro |
| Primo avvio | esito 0 con il volume vuoto, elenco subito disponibile |
| Avvio ripetuto | dopo `pnpm ferma` e `pnpm avvia` l'elenco è identico |
| Migrazione che non riesce | con un secondo file sbagliato `pnpm avvia` finisce con 1, Accessi non parte, la federazione c'è ancora e della migrazione non resta niente; corretto il file, riparte |

L'esempio "Migrazione che non riesce" è vero per il comando `migra`, che nomina il file. `pnpm avvia` no: vedi l'avviso 1.

`pnpm controlla` intero: verde in 4 minuti e 34 secondi (28 prove del servizio, 28 del sito, 34 sulla piattaforma avviata). Verde anche `pnpm prova:controlli`.

## Le prove si accorgono dei guasti?

In una copia ho introdotto 32 guasti validi, uno alla volta: **31 scoperti, 1 no** (suggerimento 1).

- 21 con le sole prove xUnit: controlli sui campi, errori di ASP.NET Core, dettagli tecnici nella risposta, password nel registro, tempi, testi del contratto. Due non li vedono: la "à" in mezzo all'indirizzo e l'annullamento dopo 5 secondi.
- 12 sulla piattaforma avviata, compreso di nuovo l'annullamento dopo 5 secondi, che qui viene scoperto. Gli altri: senza `unique`, ordine di arrivo, senza minuscole, 409 non tradotto, rifiuto che salva lo stesso, migrazioni senza transazione, migrazione fallita con codice 0, quattro risposte del contratto.

Un altro tentativo di togliere la transazione era sbagliato, perché impediva ogni avvio: l'ho rifatto e non l'ho contato.

**Tutti gli otto esempi del contratto sono legati al servizio.** Cambiando nel contratto la risposta di uno qualsiasi, una prova fallisce. Vale anche per `elenco-vuoto`, `campi-mancanti`, `campi-sbagliati` e `richiesta-incomprensibile`, che prima erano controllati solo nella forma.

## I guasti del database

- **Congelato** (`docker compose pause`): 503 in 2,51-2,52 secondi, per elenco e creazione. Anche 150 richieste insieme ricevono tutte 503, in 2,8 secondi in totale.
- **Dopo lo scongelamento:** la prima richiesta funziona, nel database resta una sola connessione di Accessi, ferma, e nessuna delle creazioni rifiutate è comparsa dopo. Subito dopo, 150 richieste insieme: un 201 e 149 volte 409.
- **Tabella bloccata da un altro:** 503 in 2,02 secondi, richiesta annullata davvero, niente salvato dopo.
- **Riavvio del solo database:** 11 volte su 11 la prima richiesta riceve 503 e la seconda 200, anche con più connessioni già aperte. Con `stop`, una richiesta durante il guasto e poi `up`, la prima dopo il ritorno riceve già 200.
- **Nome con `\u0000`:** 503 con la risposta del contratto, niente salvato. Nell'indirizzo riceve invece 400.

Gli ultimi due comportamenti sono quelli descritti all'autore, che li ha accettati così.

**Password e dettagli tecnici.** Nessuna risposta contiene indirizzo, utente, password o testo dell'errore. Nel registro di Accessi e delle migrazioni le tre password del database non compaiono mai, nemmeno con una password sbagliata o una stringa di connessione scritta male.

## Il fallimento di "Spegni e riaccendi" nel task 1.1

L'implementatore ha visto una volta `accessi-migrazioni ... exit 1`, senza salvare il registro.

**Dimostrato:**

- L'orologio del container di lavoro salta in avanti di circa 27 secondi, e poi indietro, ogni mezzo minuto circa.
- Un salto in avanti fa fallire `migra`. Su 3200 esecuzioni, 8 alla volta, 14 sono finite con 1. Tutte nell'istante di uno degli 8 salti in avanti, dopo meno di mezzo secondo vero, con il messaggio `collegamento al database: The operation has timed out`.
- Lo spegnimento e l'accensione interi non falliscono spesso: 28 giri, 20 con i dati e 8 con il volume vuoto, tutti riusciti, con il registro salvato ogni volta.

**Supposto:** che il fallimento di allora avesse questa causa. Il sintomo è lo stesso, ma il registro non c'è più. Nel codice non ho trovato un'altra causa: `migra` si collega una volta sola, quando il database si è già dichiarato pronto.

È un difetto dell'ambiente, non della change. Se ricapita basta ripetere `pnpm avvia`: le migrazioni non lasciano niente a metà.

## Problemi

**Critici:** nessuno.

**Avviso**

1. **`pnpm avvia` non dice perché una migrazione è fallita** (`compose.yaml:32-40`). Si legge solo `service "accessi-migrazioni" didn't complete successfully: exit 1`. Il file e il motivo sono nel registro del container. La specifica chiede che "il comando" nomini il file, e `migra` lo fa: chi usa `pnpm avvia` però deve sapere di lanciare `docker compose logs accessi-migrazioni`. Consiglio: scriverlo nel README, che tocca a `federazioni-insieme`.

**Suggerimenti**

1. **Una lettera accentata in mezzo all'indirizzo** (`servizi/Accessi/Federazioni.cs:31`). Il servizio la rifiuta: provato con `nuàto`. Nessuna prova però se ne accorgerebbe se smettesse, perché `città` ha l'accento in fondo. Basta una riga in `servizi/Accessi.Prove/Federazioni.cs:59`.
2. **Richiesta di oltre 30 MB** (`servizi/Accessi/Program.cs:33`). Riceve 413 con il corpo vuoto, non un errore del contratto.
3. **Messaggi su `libgssapi_krb5`** nel registro delle migrazioni, anche quando va tutto bene. Chi cerca l'errore vede prima quelli. Il README può dire di ignorarli.
4. **Emoji nel nome** (`servizi/Accessi/Federazioni.cs:28`). Molte contano per due caratteri: 51 emoji vengono rifiutate come più di 100.
5. **I numeri delle federazioni saltano**: ogni 409 ne consuma uno. È il comportamento normale di PostgreSQL, utile da dire al lettore.

## Regole

- **Specifica:** uguale a quella approvata (`af1c5ce`), cambiano solo le spunte.
- **Commit:** il primo è vuoto, con `Apply: ready 0/6`, e precede il codice. Poi sei commit, uno per task, tutti firmati `implementatore-servizio`. File toccati: solo quelli previsti dalla proposta, più le spunte.
- **`.github/workflows`, `controlli`, `CLAUDE.md`, `.claude`:** identici a `main`.
- **Controlli su GitHub:** `Prodotto` verde su questo commit. `Procedura` rosso per un solo motivo, la mancanza di questo rapporto.
- **Dichiarazione dell'implementatore:** ha caricato `parte2-esecuzione` e `openspec-apply-change` con lo strumento Skill prima di modificare i file, con `apply` a `ready` 0/6 all'inizio e `all_done` 6/6 alla fine. I commit sono coerenti, ma il caricamento non si può dimostrare da qui. Dei suoi 28 guasti ho confermato solo l'unico non scoperto, la "à".
- **Sicurezza:** nessun segreto nei file, nessuna libreria nuova o vietata, nessuna vulnerabilità nota in `servizi/Accessi`, `servizi/Accessi.Prove` e nel sito.
- **Database separabile:** solo letto, per la parte nuova. Le query usano solo le tabelle di Accessi e una sola stringa di connessione. Lo stesso utente crea e usa le tabelle: il design rimanda la separazione al 2.5.

## Che cosa può provare l'autore in cinque minuti

1. `pnpm avvia`, poi aprire `http://localhost:8080/api/accessi/federazioni`: si legge `[]` se non c'è ancora nessuna federazione.
2. Creare una federazione due volte con lo stesso comando: prima 201, poi 409.

   ```bash
   curl -i -H 'Content-Type: application/json' -d '{"nome":"Federazione Nuoto","indirizzo":"nuoto"}' http://localhost:8080/api/accessi/federazioni
   ```

3. `docker compose stop database` e ricaricare la pagina: compare "Il servizio non riesce a usare i suoi dati. Riprova fra poco."
4. `pnpm avvia` e ricaricare: la federazione c'è ancora.
