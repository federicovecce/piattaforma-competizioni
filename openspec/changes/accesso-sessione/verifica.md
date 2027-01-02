Commit verificato: 138a8bff1c7578f853444a191df5b2283f7ba017
Problemi critici: 2
Controlli non eseguiti: 0

# Verifica di `accesso-sessione`

Verificatore: `verificatore-sessione`, che non ha scritto né il codice né la specifica. Lavoro fatto in un clone pulito, il 2 gennaio 2027.

**Esito: la change non si può ancora unire.** Tutti gli esempi della specifica riescono e le prove sono buone, ma ci sono due problemi di sicurezza che nessuna prova vede.

| Dimensione | Stato |
|---|---|
| Completezza | 11 task su 11, 11 requisiti su 11 hanno codice |
| Correttezza | 25 esempi su 25 riescono; 2 requisiti sono veri solo in parte (problemi 2 e 3) |
| Coerenza | il codice segue `design.md`; una decisione del design contraddice la specifica (problema 2) |

## Problemi critici

### 1. Chi conosce il cookie di prima diventa la persona che entra dopo

`servizi/Accessi/Accesso.cs:25`, `servizi/Accessi/Sessioni.cs`

Se il browser ha già un cookie `accesso` valido, entrare di nuovo non crea una sessione nuova: i dati della nuova persona finiscono sotto la stessa chiave. È il difetto noto come "fissazione della sessione" (session fixation).

Provato per intero, con due browser separati:

1. L'attaccante entra come `persona` e copia il proprio cookie.
2. La vittima apre una pagina servita da un'altra porta di `localhost`. Il codice di quella pagina le scrive il cookie dell'attaccante.
3. La vittima apre `/api/accessi/entra` ed entra come `superadmin`.
4. L'attaccante chiede `/api/accessi/sessione` con il suo vecchio cookie e riceve `{"persona":{"nome":"Ada Prova","ruoli":["super-admin"]}}`.

Quindi chi non ha ruoli ottiene la sessione del Super-Admin. Serve una pagina che possa scrivere un cookie per il sito: oggi un'altra porta di `localhost`, domani un altro nome dello stesso dominio. Un accesso già scaduto invece non torna valido: provato.

**Che cosa serve:** a ogni entrata una chiave nuova, e quella di prima non vale più. Serve anche un esempio nella specifica con la sua prova.

### 2. All'uscita il lasciapassare di identità arriva al browser

`servizi/Accessi/Accesso.cs:60` e `:112`, `design.md:55`, `specs/entrata-e-uscita/spec.md:70` e `:76`

La specifica dice che i lasciapassare "non SHALL arrivare al browser" e che "nessuna risposta di Accessi contiene un lasciapassare di Keycloak". La risposta a `POST /api/accessi/esci` è invece un rinvio a `/keycloak/…/logout?…&id_token_hint=eyJhbGciO…`. Succede a ogni uscita normale, e il lasciapassare sta dentro un indirizzo.

La prova "Che cosa riceve il browser" guarda solo l'entrata, quindi non se ne accorge. La decisione di `design.md` ("L'uscita manda a Keycloak l'identità di chi esce") rende il requisito impossibile da rispettare così com'è scritto.

Il danno pratico è piccolo: è il lasciapassare di identità, non quello di accesso, e parte mentre la sessione si chiude. È critico perché un requisito di sicurezza è falso. **Decide l'autore:** chiudere la sessione di Keycloak da Accessi senza passare dal browser, oppure correggere la specifica e dichiarare questa eccezione.

## Altri problemi, dal più grave

3. **Dopo un riavvio del database l'entrata può fallire per alcuni secondi.** `compose.yaml:82`, requisito "Entrata dopo un riavvio del database". L'esempio della specifica riesce 12 volte su 12. Se però qualcuno scrive la password **mentre il database è spento**, il primo tentativo dopo `pnpm avvia` può mostrare "Siamo spiacenti…": 12 volte su 12 con due tentativi durante il guasto, non sempre con uno. Passa da solo: negli altri giri falliscono fino a 8 tentativi consecutivi, e dopo 60 secondi riesce sempre. Causa probabile: Keycloak scrive `UnknownHostException: database`, e la sua macchina Java ricorda per 10 secondi che un nome non esiste (`networkaddress.cache.negative.ttl=10`). Non lo conto critico perché l'esempio scritto riesce e il guasto si ripara da solo, ma il requisito dice "al primo tentativo".
4. **Le durate di Keycloak non hanno una prova.** `infra/keycloak/piattaforma-realm.json:8-9`. Con 10 minuti al posto di un'ora e di 10 ore passano tutte e tre le prove che ho rilanciato ("Rinnovo", "Scadenza definitiva", "Persona senza ruolo"), e nessun'altra prova legge quei valori. Sotto i 15 minuti il rinnovo senza password non ci sarebbe più.
5. **`DURATA_ACCESSO` sbagliata non ferma l'avvio.** `Accesso.cs:33`. Con `pippo` la piattaforma parte e poi ogni richiesta di accesso risponde 503, "Il servizio non riesce a usare i suoi dati". Con `15` l'accesso dura 15 **giorni** (così .NET legge quel valore; visto solo che si entra). Con `00:00:00` o un valore negativo si entra ma non si è mai riconosciuti.
6. **Un `ritorno` con una lettera accentata finisce in un errore.** `Accesso.cs:92`. Con `/stato?città=1` la persona entra, ma vede la risposta 503 in JSON all'indirizzo `/api/accessi/ritorno`. Oggi nessuna pagina ha accenti nell'indirizzo.
7. **Il limite di 6 secondi ha poco margine.** `Accesso.cs:56`, `EntrataEUscita.cs:150`. Con Keycloak bloccato la risposta arriva in 5,5-5,7 secondi. I 5 secondi valgono per ogni richiesta a Keycloak, e la prima entrata ne fa tre: con un Keycloak finto che risponde dopo 3 secondi, la prima entrata è durata 10 secondi (ed è riuscita).
8. **Uscire con Keycloak o il database spento** mostra "Bad Gateway" o "Siamo spiacenti…". Con Keycloak spento Accessi dimentica comunque la persona. Se Accessi è appena ripartito risponde 503. La specifica non ne parla.
9. **Il tasto Indietro dopo l'entrata** porta a `/accesso-non-riuscito` anche se la persona è dentro. È coerente con "Conferma ripetuta": ne tenga conto il testo della pagina in `accesso-pagine`.
10. **Dettagli.** La prova "Che cosa riceve il browser" controlla che il cookie sia corto, ma passa anche se tutta la sessione sta nel cookie, perché ASP.NET Core lo divide in pezzi: la rottura la trova solo "Cookie copiato". `ritorno=~/stato` porta a `/api/accessi/~/stato`. `/api/accessi/uscita` aperta a mano è una pagina bianca. Da `http://127.0.0.1:8080` non si entra, solo da `localhost`.

Nessun codice che la specifica non chieda.

## Che cosa ho provato

**Nel browser** (Chromium comandato da script), sulla piattaforma accesa con `pnpm avvia`:

- entrata, pagina in italiano, password sbagliata, F5 sulla pagina di accesso, due schede insieme, uscita, nuova richiesta della password, cookie copiato;
- sola tastiera e schermo largo 320 punti;
- 15 valori di `ritorno`: nessuno porta fuori dal sito;
- moduli e `fetch` da `127.0.0.1` e da un'altra porta di `localhost`, anche un JSON travestito da testo: i moduli ricevono 403, la persona resta dentro, nessuna federazione creata;
- conferme inventate, ripetute o di un'altra persona, cookie malformati, `X-Forwarded-Proto` e `Host` falsi;
- `pnpm sito`: si entra e si esce restando sulla 5173.

**Scadenze.** Accesso di 6 secondi usato di continuo: scade lo stesso. Uscita da scaduto con la conferma. Durate di Keycloak: valori attivi 3600 e 36000 secondi; accorciati a 60, dopo l'attesa Keycloak chiede la password. Non ho aspettato 15 minuti, un'ora o 10 ore vere.

**Guasti.** Keycloak spento, bloccato e riavviato; Accessi riavviato, anche con la pagina di accesso aperta; database spento e riavviato. Chi era dentro resta riconosciuto con Keycloak o il database spento.

**Da `cap-2.3`.** Piattaforma avviata da quel tag con una federazione salvata. Con il vecchio `.env` l'avvio si ferma e nomina le tre righe che mancano; aggiunte le righe si entra e la federazione c'è ancora.

**Cambio di porta.** Da 8080 a 8082 e ritorno: si entra e si esce sul nuovo indirizzo.

**Registro.** Nessun lasciapassare e nessun codice di conferma nei registri di Accessi, Keycloak e Traefik.

**Rotture del codice.** 23, una alla volta, ricompilando ogni volta: 22 fanno fallire almeno una prova. Passa inosservata solo quella del problema 4.

## Stabilità

- `pnpm controlla` sul commit intatto: 3 giri su 3 verdi, circa 8 minuti l'uno (44 prove xUnit, 51 del sito, 64 sulla piattaforma).
- Avvii da zero sul commit intatto: 6 su 6, 33-34 secondi, con entrata subito riuscita.
- **Un esito intermittente.** In una serie precedente, con la pagina di Keycloak cambiata da una mia rottura, un avvio da zero su 5 è fallito: `accessi-migrazioni`, "collegamento al database: The operation has timed out". Il container risulta partito alle 17:28:36 e la sua prima riga è delle 17:28:10: l'orologio della macchina era saltato. Nei giri seguenti ho misurato salti ripetuti, fino a 28 secondi avanti e indietro. Lo attribuisco all'ambiente: la change non tocca le migrazioni.

## Regole

- **Procedura.** Il commit vuoto con `Apply: ready 0/11` precede il codice. Tutti i commit della change sono di `implementatore-sessione`, uno per task. I commit sono stati rifatti dopo la seconda riga `Specifiche approvate:`. `.github/`, `controlli/` e `CLAUDE.md` non cambiano.
- **Skill, come dichiarato dall'implementatore** (non posso provarlo): `parte2-esecuzione` e `openspec-apply-change` caricate con lo strumento `skill`, la seconda prima di toccare i file; `openspec instructions apply` ha risposto `ready` 0/11.
- **Skill di questa verifica:** `parte2-verifica` e `openspec-verify-change`, caricate con lo strumento `skill`.
- **Database e isolamento.** Nessuna tabella nuova, nessun accesso ai dati di un altro servizio.
- **Librerie.** Nessuna vietata. Nessuna vulnerabilità nota per il sito, `Accessi` e `Accessi.Prove`. Nessun segreto nei file, solo gli esempi di `.env.example`.
- **Accessibilità.** La pagina di accesso è quella di Keycloak. Il lettore di schermo non è stato provato (N28). Ho usato solo Chromium.

## Che cosa può provare l'autore in cinque minuti

1. Copia `.env.example` in `.env`, lancia `pnpm avvia`, apri `http://localhost:8080/api/accessi/entra?ritorno=/stato` ed entra come `superadmin`. Poi apri `/api/accessi/sessione`: leggi "Ada Prova".
2. **Problema 1.** In una finestra anonima entra come `persona` e copia il valore del cookie `accesso` dagli strumenti del browser. In un altro browser, dove non sei entrato, crea un cookie `accesso` con quel valore ed entra come `superadmin`. Torna alla prima finestra e ricarica `/api/accessi/sessione`: leggi "Ada Prova".
3. **Problema 2.** Da entrato apri `/stato`, apri la scheda Rete con "Conserva registro" e scrivi nella console `document.body.innerHTML='<form method=post action=/api/accessi/esci><button>Esci</button></form>'`. Premi "Esci" e guarda l'intestazione `Location` della risposta di `esci`: contiene `id_token_hint=eyJ…`.
