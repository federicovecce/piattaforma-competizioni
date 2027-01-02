# Design

## Context

Keycloak risponde sotto `/keycloak`, dallo stesso indirizzo del sito, ma contiene solo l'area `master`. Accessi non conserva niente di chi lo chiama.

La forma scelta qui è stata provata prima in una cartella temporanea, con le versioni del progetto: entrata, rinnovo, uscita, riavvii, guasti e le 38 prove sulla piattaforma che ci sono già.

## Goals / Non-Goals

**Goals:**

- La sessione vive in Accessi, senza un servizio in più.
- La strada più corta da spiegare: una libreria parla con Keycloak, Accessi ricorda chi è entrato.

**Non-Goals:**

- Dire agli altri servizi chi sta chiamando: arrivano dal capitolo 2.7.
- Più copie di Accessi accese insieme.

## Decisions

### Il pattern

- **Il servizio sta fra il browser e Keycloak** (Backend for Frontend, qui solo per l'accesso). Keycloak consegna i lasciapassare ad Accessi; il browser riceve un cookie che dice solo quale sessione è la sua. **Perché:** ciò che non è nel browser non si può rubare dal browser. **Costo:** Accessi deve ricordare le sessioni. Alternativa: il sito React parla da solo con Keycloak e tiene i lasciapassare, che qualunque codice nella pagina potrebbe leggere.
- **Accessi controlla da solo il suo cookie, senza ForwardAuth di Traefik.** Traefik può chiedere ad Accessi "chi è?" prima di passare una richiesta a un servizio, e funziona: provato. Oggi però l'unico servizio è Accessi, che lo sa già: Traefik farebbe una domanda in più per avere la stessa risposta. Il controllo nel servizio vale anche per chi salta Traefik. Nel 2.7 ForwardAuth si aggiunge senza cambiare la sessione.

### La sessione

- **Le sessioni stanno nella memoria di Accessi**, in `Sessioni.cs`, con la durata dell'accesso. ASP.NET Core prevede il punto in cui agganciarle (`ITicketStore`). Se Accessi si riavvia si perdono, ma Keycloak si ricorda della persona e la fa rientrare senza password: per questo non serve salvarle. Nemmeno le chiavi con cui ASP.NET Core protegge i cookie si conservano, per lo stesso motivo; il registro lo segnala con un avviso quando Accessi le crea. Alternative:
  - tutto nel cookie, cifrato: niente da ricordare, ma i lasciapassare vanno nel browser, sono quasi 7 KB a ogni richiesta e una copia del cookie vale anche dopo l'uscita (provato);
  - una tabella in PostgreSQL: resiste ai riavvii e a più copie di Accessi, ma chiede una migrazione, la pulizia delle righe scadute e il database acceso per sapere chi è entrato.
- **L'accesso dura 15 minuti e non si allunga usandolo.** Alla scadenza si ripassa da Keycloak, che in un attimo riporta indietro: così si rileggono anche i ruoli. Alternativa: rinnovare di nascosto con il lasciapassare di rinnovo (refresh token), più comodo ma con altro codice da scrivere e due rinnovi contemporanei da gestire.
- **Le durate di Keycloak** sono un'ora senza rinnovi e 10 ore in tutto. Devono superare i 15 minuti, altrimenti non ci sarebbe mai un rinnovo. Keycloak aggiunge una tolleranza sua: le prove chiudono la sessione dall'amministrazione, non aspettano.
- **`DURATA_ACCESSO` in `.env`** vale `00:15:00`. Serve alle prove e a chi vuole vedere la scadenza subito.

### Keycloak

- **L'area è il file `infra/keycloak/piattaforma-realm.json`**, importato con `--import-realm`. Le password e il segreto sono segnaposto riempiti dalle variabili del container. L'importazione salta un'area che c'è già: **una modifica al file non arriva a chi ha già avviato**. Il capitolo 2.5 dovrà tenerne conto. Alternativa: crearla a mano dall'amministrazione, che nessuna prova può ripetere.
- **Accessi è un'applicazione con segreto**, che usa il codice di autorizzazione con PKCE, il flusso consigliato.
- **Gli indirizzi di ritorno sono relativi**, per esempio `/api/accessi/ritorno`. Con un indirizzo completo, chi cambia `PORTA` dopo il primo avvio non entra più (provato). C'è un solo indirizzo completo, quello di `pnpm sito` sulla porta 5173.
- **`KC_HOSTNAME`** dice a Keycloak l'indirizzo visto dal browser, e **`KC_HOSTNAME_BACKCHANNEL_DYNAMIC`** gli permette di rispondere ad Accessi sulla rete dei container. Chi ha emesso il lasciapassare (`iss`) resta così uno solo. Alternativa: Accessi che passa da Traefik, che dal suo container non è `localhost:8080`.
- **Anche Accessi riceve `INDIRIZZO`, l'indirizzo del sito.** Il codice non lo legge: serve perché Compose ricrei Accessi quando cambia `PORTA`. Accessi chiede a Keycloak i suoi indirizzi una volta e li ricorda: senza, manderebbe il browser alla porta vecchia (provato). Alternativa: dire nel README di riavviare Accessi, che si dimentica.
- **I ruoli entrano nel lasciapassare di identità con il nome `ruoli`**, tramite un mapper dell'applicazione. Accessi riporta solo quelli che conosce, perché Keycloak può aggiungerne di suoi.
- **Pagina in italiano**, con la traduzione già pronta di Keycloak.
- **Le email delle due persone sono di `example.com`**, un dominio riservato agli esempi: senza email Keycloak chiederebbe di completare il profilo.
- **Dopo un riavvio del database Keycloak usa collegamenti ormai chiusi**, e ogni tentativo di entrare ne scopre uno: provati sei errori di fila con "Siamo spiacenti…". `QUARKUS_DATASOURCE_JDBC_VALIDATE_ON_BORROW` glieli fa controllare prima: nessun errore. È un'impostazione di Quarkus, la base di Keycloak, che Keycloak non garantisce. Alternativa: riavviare Keycloak ogni volta. Senza, anche le prove che spengono il database diventano instabili.

### La sicurezza in `Accesso.cs`

- **`Microsoft.AspNetCore.Authentication.OpenIdConnect`, versione 10.0.16**, la stessa di ASP.NET Core. Alternativa: scrivere noi il dialogo con Keycloak, dove un errore diventa una porta aperta. Porta con sé `Microsoft.Bcl.Cryptography` 10.0.2, che ha una vulnerabilità nota e ferma la costruzione (`NU1903`): si indica la 10.0.16 nel progetto.
- **Cookie `HttpOnly`, `SameSite=Lax`, e `Secure` quando l'indirizzo è https.** Su `http://localhost` un cookie `Secure` non è accettato da tutti i browser. Accessi sa se l'indirizzo è https da Traefik, con `ASPNETCORE_FORWARDEDHEADERS_ENABLED`. Anche i due cookie temporanei dell'entrata diventano `Lax`: serve che Keycloak risponda con un indirizzo (`ResponseMode` `query`) e non con un modulo.
- **Contro le richieste di altri siti** si guarda `Sec-Fetch-Site`, che il browser scrive e una pagina non può cambiare. Per tutto ciò che non è una lettura sono ammessi `same-origin` e l'assenza, di chi non è un browser. `SameSite` da solo non basta: per il browser un programma su un'altra porta di `localhost` è lo stesso sito, e il cookie parte (provato). Alternativa: un codice segreto in ogni modulo, da generare e far viaggiare.
- **Il ritorno si controlla con `RedirectHttpResult.IsLocalUrl`**, già in ASP.NET Core.
- **L'uscita manda a Keycloak l'identità di chi esce**, conservata nella sessione. Così Keycloak chiude senza chiedere niente.
- **Con un accesso già scaduto l'uscita chiede una conferma.** Accessi non sa più chi sta uscendo e manda a Keycloak solo il nome dell'applicazione (`client_id`). Keycloak chiede "Vuoi disconnetterti?" e, dopo il pulsante "Disconnessione", riporta alla pagina iniziale. **Perché:** senza nemmeno quel nome mostrerebbe un errore, "Parametri mancanti: id_token_hint". **Costo:** un clic in più, solo in questo caso. Alternativa: ricordare le persone anche dopo la scadenza per non chiedere niente, con altro codice da scrivere e da spiegare.
- **Il registro di ASP.NET Core passa al livello `Warning`.** A `Information` scrive gli indirizzi interi, compreso il codice di conferma (provato). La riga `Application started`, che una prova cerca, resta.
- **Tutti i motivi di entrata non riuscita finiscono nello stesso posto**, `/accesso-non-riuscito`, con attesa massima di 5 secondi verso Keycloak. La pagina la crea `accesso-pagine`: qui si controlla solo l'indirizzo.

### Le prove

- **`entraCome` in `comandi.ts`** entra con sole richieste, senza aprire il browser, e riconosce chi è già entrato. La usano anche le change seguenti.
- **Le prove di `percorso-delle-federazioni.spec.ts` entrano come `superadmin`** prima di cominciare. Non serve ancora, ma così `accesso-servizio` e `accesso-pagine` non devono toccare tutte e due quel file.
- **La prova "Un'altra porta"** entra una volta sulla 8080, poi passa alla 8082 ed entra di nuovo: senza la prima entrata il difetto dell'indirizzo ricordato non si vedrebbe.
- **La prova "Area di un altro"** si aspetta una sola area in Keycloak: ora cerca `master` fra quelle che ci sono.
- **In xUnit**, senza Keycloak: impostazioni mancanti, Keycloak spento, cookie inventato, `Secure`, richieste da un altro sito. Il resto sulla piattaforma avviata.
- **`web/vite.config.ts`** conserva l'indirizzo del browser quando passa le richieste ad Accessi, così con `pnpm sito` si torna sulla porta 5173. Nessuna prova automatica: usa porte fisse di chi sviluppa. Si prova a mano.

## Risks / Trade-offs

- [Un ruolo tolto in Keycloak vale ancora per 15 minuti al massimo] → accettato e provato dall'esempio "Ruolo tolto"; uscire chiude subito.
- [Con due copie di Accessi le sessioni non si vedrebbero] → ora la copia è una. Si riprende nella Parte 3.
- [Il segreto cambia in `.env` dopo il primo avvio] → non si entra più, e il registro di Accessi lo dice. Vale la regola già scritta per le password: si riparte da zero.
- [Persone di prova con password note] → la piattaforma risponde solo al computer su cui gira. Si tolgono prima di andare online, nella Parte 3.
- [`validate-on-borrow` può cambiare con un aggiornamento di Keycloak] → la prova "Il database torna e si entra" se ne accorge.

## Migration Plan

Chi viene dal capitolo 2.3 aggiunge a `.env` le righe nuove di `.env.example`: `SEGRETO_ACCESSI`, `PASSWORD_SUPERADMIN`, `PASSWORD_PERSONA`, `DURATA_ACCESSO`. Le prime tre sono obbligatorie. Il messaggio di Compose dice di copiare `.env.example` o di aggiungere la riga che manca, e contiene ancora "Copia .env.example in .env", che una prova cerca. I dati restano.
