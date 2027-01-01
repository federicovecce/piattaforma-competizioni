Commit verificato: 890a398a33e4f84e8b51e8a48626c537fe72c907
Problemi critici: 1
Controlli non eseguiti: 0

# Verifica del capitolo 2.2

Verificatore: `verificatore-capitolo`, che non ha scritto niente di questo capitolo. Prove fatte l'1/1/2027 in un clone pulito di `capitolo/2.2`, su Linux, con Node.js 22.24.0, pnpm 10.28.0, .NET SDK 10.0.116, Docker 29.10.2, Compose 5.8.1 e il Chromium di Playwright già presente. Skill `parte2-verifica` e `openspec-verify-change` caricate con lo strumento Skill.

**Esito:** l'applicazione fa ciò che le specifiche chiedono. Il problema critico non è nel codice: la descrizione della pull request 8 è quella di un'altra pull request e non rimanda ai sì dell'autore. Si corregge senza toccare i file. Poi c'è un problema medio e sei lievi.

## Le pull request delle change

Gli orari sono UTC, dal primo all'ultimo commit di lavoro o di verifica. I giorni sono il 31/12/2026 e l'1/1/2027.

| Pull request | Change | Implementatore | Verificatore | Primo commit | Ultimo commit | Unione |
|---|---|---|---|---|---|---|
| 9 | `avvio-comune` | `implementatore-avvio` | `verificatore-avvio` | 31, 20:43:13 | 31, 21:23:00 | `b81b3c0` |
| 10 | `pagina-di-stato` | `implementatore-stato` | `verificatore-stato` | 31, 21:28:40 | 31, 22:21:59 | `885051f` |
| 11 | `servizio-accessi` | `implementatore-accessi` | `verificatore-accessi` | 31, 21:28:00 | 31, 22:44:52 | `0ea9d49` |
| 13 | `servizio-accessi`, correzione di una prova | `implementatore-accessi` | `verificatore-accessi` | 1, 00:02:14 | 1, 00:43:16 | `a057988` |
| 12 | `prova-insieme` | `implementatore-insieme` | `verificatore-insieme` | 31, 22:50:26 | 1, 05:08:10 | `890a398` |

## Le cinque prove della Spec-Driven Orchestration

1. **Prima il sì, poi il codice: presente solo in parte, è il problema critico.**
   - Ordine giusto. Il primo sì è delle 20:40:48, la riga nel piano delle 20:41:00 (`15fea29`), il primo codice delle 20:44:40 (`895513f`). Il sì alla correzione di Accessi è delle 22:21:33, la riga delle 22:25:01 (`6579cd5`), il codice corretto delle 22:34:20 (`9af86bf`).
   - Il coordinatore non ha scritto codice: i suoi quattro commit toccano solo piano e specifiche. Ho ripetuto le otto unioni con Git: danno lo stesso risultato, senza modifiche a mano.
   - **Manca il rimando:** la pull request 8 non cita nessuno dei due sì.
2. **Un ramo, una pull request e un implementatore per change: presente.** È la tabella precedente. `servizio-accessi` ha due pull request, dallo stesso ramo e con lo stesso implementatore, perché il difetto della prova è emerso quando la prima era già unita.
3. **Lavoro in parallelo: presente.** `servizio-accessi` e `pagina-di-stato` cominciano alle 21:28:00 e alle 21:28:40, e i loro commit si alternano fino alle 21:44:35. `prova-insieme` comincia alle 22:50:26, dopo l'unione delle altre, come dice il piano.
4. **Un rapporto di chi non ha scritto: presente.** Quattro rapporti, ognuno sull'ultimo commit di codice della sua change, con zero problemi critici e zero controlli non eseguiti.
5. **Specifiche e piano approvati dall'autore: presente.** Nel thread del progetto ho letto le due schede di decisione e la risposta: "Sì, approvo tutto" e "Sì, approvo il testo qui sotto". Il testo approvato è uguale a quello della specifica. Il secondo sì, sul risultato, arriva dopo questo rapporto.

**Nomi degli agenti.** I nomi nei commit sono quelli del piano e quelli dell'elenco di agenti lanciati che mi ha dato il coordinatore: quattro implementatori e quattro verificatori, tutti distinti. Non ho visto il registro della sua sessione, quindi vale la sua parola. Lo stesso per la skill `openspec-apply-change`, che tutti gli implementatori dichiarano di aver caricato: concorda con i commit vuoti `Apply: ready`, che precedono sempre il codice.

## Esito della skill `openspec-verify-change`

| Change | Completezza | Correttezza | Coerenza |
|---|---|---|---|
| `avvio-comune` | 4 task su 4, 4 requisiti | 4 su 4, 10 esempi su 10 con una prova | design rispettato |
| `servizio-accessi` | 3 task su 3, 3 requisiti | 3 su 3, 7 esempi su 7 con una prova | design rispettato |
| `pagina-di-stato` | 4 task su 4, 4 requisiti | 4 su 4, 11 esempi su 11 con una prova | design rispettato |
| `prova-insieme` | 3 task su 3, 2 requisiti | 2 su 2, 6 esempi su 6 con una prova | design rispettato |

Nessun problema critico nelle change.

## Provato

### Il percorso del README

Ho seguito il README da un clone pulito, con la pagina aperta in Chromium.

| Passo | Accessi | Database | Keycloak |
|---|---|---|---|
| `pnpm avvia`, finito in 21 secondi | Funziona | Funziona | Funziona |
| `docker compose stop database` | Funziona | Non risponde | Funziona |
| `pnpm avvia` | Funziona | Funziona | Funziona |
| `docker compose stop accessi` | Non risponde | Non si sa | Funziona |
| `docker compose stop keycloak` | Funziona | Funziona | Non risponde |
| tutte e tre spente | Non risponde | Non si sa | Non risponde |
| `pnpm avvia` dopo ogni spegnimento | Funziona | Funziona | Funziona |
| `pnpm ferma`, poi `pnpm avvia` | Funziona | Funziona | Funziona |

- Riacceso il database, l'ora di avvio delle altre quattro parti è la stessa di prima.
- Dopo `pnpm ferma` non resta nessun container e l'indirizzo non risponde. Dopo il nuovo avvio il dato salvato c'è ancora.
- Senza `.env`, `pnpm avvia` non accende niente e dice di copiare `.env.example`. `pnpm ferma` non spegne e lo dice, come scrive il README.
- Con la 8080 occupata il comando si ferma con il messaggio del README. Con `PORTA=8090` tutto funziona sulla 8090.
- `docker compose down --volumes` cancella anche i dati.
- `pnpm sito` mostra lo stato delle parti vere.

### Gli altri esempi, a mano

- **Pagina:** su un telefono simulato di 360 pixel non scorre di lato. Con Tab e Invio il controllo si ripete e il pulsante resta selezionato. Nella stessa pagina il database passa a "Non risponde" e poi torna. Un doppio clic fa partire un solo controllo.
- **Risposta che non arriva:** con Keycloak in pausa le altre parti si vedono subito, Keycloak resta "Controllo in corso…" e dopo 5 secondi dice "Non risponde".
- **Accessi:** con il database spento risponde 200 in 5 millesimi di secondo, con i due soli campi. Il motivo è nel registro, senza password. Con un altro database dice `funziona`. Con la stringa mancante o scritta male non parte, nomina `ConnectionStrings:Accessi` e non mostra la password.
- **Database:** `accessi` e `keycloak` ricevono "permission denied" ciascuno nell'area dell'altro.
- **Indirizzi:** `/non-esiste` dà "Pagina non trovata". L'unica porta aperta è `127.0.0.1:8080`.
- **Riavvio del database fra due controlli:** il primo dice `non risponde`, il secondo `funziona`. È il limite accettato dall'autore.
- **Lettore di schermo:** controllato nel codice, come deciso dall'autore. L'elenco ha `aria-live="polite"` e la pagina dichiara `it`.

"Risposta incomprensibile" l'ho vista solo nella prova automatica, con una risposta finta.

### I controlli

- `pnpm controlla` passa in 2 minuti: 6 elementi di OpenSpec, 8 prove di Accessi, 19 del sito, 20 sulla piattaforma. Alla fine non resta nessun container.
- `pnpm prova:controlli` passa, con 48 casi.
- `pnpm audit` e `dotnet list package --vulnerable` non trovano vulnerabilità note. Le immagini Docker sono escluse per decisione dell'autore.

Poi ho rotto il codice, un guasto alla volta, e ho lanciato `pnpm prova:insieme`:

| Guasto | Prove che falliscono |
|---|---|
| tolto il percorso di Accessi dalla porta d'ingresso | otto, fra cui "Tutto acceso" e "Piattaforma appena avviata" |
| Accessi dice `spento` invece di `non risponde` | cinque, fra cui "Database spento" e "Si spegne il database" |
| la pagina dice sempre "Funziona" per Keycloak | "Si spegne Keycloak" |
| `pnpm ferma` cancella i dati | "Spegni e riaccendi" |

### Le regole

- **File cambiati:** `.github/`, `controlli/`, `CLAUDE.md`, `.claude/` e `.agents/` sono identici a `main`.
- **Database separabile:** un solo servizio, con la sua stringa di connessione. Nessun legame fra le due aree. Accessi usa il proprio utente, non l'amministratore.
- **Sicurezza:** solo password di esempio in `.env.example`. Nessuna libreria vietata, email o percorso personale nelle righe aggiunte.
- **Non applicabile:** l'isolamento fra federazioni. Non ci sono ancora tabelle del prodotto.

### GitHub, sul commit verificato

`Prodotto` è verde. `Procedura` è rosso per cinque motivi: le quattro change non sono archiviate e manca questo rapporto. Non ce ne sono altri. Finché il problema critico è aperto se ne aggiunge uno: il rapporto non dichiara zero problemi critici.

## Solo letto o non provato

- **`playwright install chromium`** e il primo scaricamento delle immagini: qui c'erano già.
- **macOS e Windows.** Solo Chromium su Linux, telefono simulato, nessun vero lettore di schermo.
- **Avvio senza rete** con `docker compose up --wait` e porte 5173, 4173, 8081 e 8082 occupate: provati dai verificatori delle change, non da me.
- Le immagini del sito e di Accessi sono state costruite con un file in più per il proxy di questo ambiente. Non cambia il prodotto.

## Problemi

### Critici

1. **La pull request 8 non rimanda ai sì dell'autore e descrive un'altra pull request.** Il suo testo è quello della 9: parla solo di `avvio-comune` e dice che si aspetta `verificatore-avvio`. C'è un collegamento al thread, ma nessuna frase su che cosa è stato approvato e quando. È una parte richiesta della prima prova. Per vederlo: apri le pull request 8 e 9 e confronta le descrizioni. Si chiude riscrivendo la descrizione, come nella pull request 2 del capitolo 2.1, con i due sì, le quattro change e gli agenti.

### Medi

1. **Dopo aver spento e riacceso il database, i primi ingressi in Keycloak falliscono.** Con la pagina di stato tutta su "Funziona", i primi due tentativi di entrare in `/keycloak/admin/` hanno dato "We are sorry... Unexpected error when handling authentication request to identity provider". Il terzo è riuscito, senza riavviare niente. Nel registro Keycloak usa ancora le vecchie connessioni, chiuse dal database. Nessuna specifica lo vieta, ma chi segue il README può incontrarlo. Basta una frase nel README o nel capitolo; conta di più dal 2.4, con l'accesso delle persone. Dove: `README.md`, "Spegnere una parte per prova". Per rifarlo: `pnpm avvia`, entra una volta, `docker compose stop database`, prova a entrare, `pnpm avvia`, prova di nuovo.

### Lievi

1. **Memoria.** Il README dice circa 800 MB, quasi 700 per Keycloak. Subito dopo l'avvio ho misurato circa 1.040 MB, 780 per Keycloak. Il README avverte che può cambiare; "circa 1 GB" sarebbe più prudente. Dove: `README.md`, "Avviare la piattaforma".
2. **Un errore di Docker Hub può far fallire i controlli.** Quattro prove lanciano `pnpm avvia`, che ricontrolla le immagini. Se succede, si rilancia.
3. **Un servizio che non esiste risponde 200.** `/api/altro` restituisce la pagina del sito, non un errore. La specifica lo prevede ("il sito in tutti gli altri casi"); se ne può parlare quando arrivano altri servizi.
4. **Alcuni controlli della pagina si possono togliere senza che una prova fallisca:** il campo `servizio`, il codice di errore e `cache: 'no-store'` in `web/src/stato.ts`, l'inoltro di `pnpm sito` in `web/vite.config.ts`. Lo riferisce il rapporto di `pagina-di-stato`, io non l'ho riprovato.
5. **La prova "Stringa scritta male" non si accorge se l'errore originale finisce sulla console.** Lo riferisce il rapporto di `servizio-accessi`. Oggi non succede: l'ho controllato nel container.
6. **Con il testo raddoppiato, a 360 pixel il titolo di `/stato` esce dallo schermo.** Lo riferisce il rapporto di `pagina-di-stato`. Si può rimandare al 2.6.

## Che cosa può provare l'autore in cinque minuti

Serve Docker acceso. Il primo avvio può durare di più, perché scarica le immagini.

1. `pnpm install`, `cp .env.example .env`, `pnpm avvia`. Apri `http://localhost:8080/stato`: tre volte "Funziona".
2. `docker compose stop database`, poi premi "Controlla di nuovo": Database "Non risponde", Accessi "Funziona".
3. `pnpm avvia`, premi di nuovo: tutto "Funziona".
4. `docker compose stop accessi`, premi di nuovo: Accessi "Non risponde", Database "Non si sa". Poi `pnpm avvia`.
5. Apri `http://localhost:8080/keycloak/admin/` ed entra come `admin`, con la password `PASSWORD_ADMIN_KEYCLOAK` di `.env`. Se compare "We are sorry", riprova: è il problema medio.
6. `pnpm ferma`: la pagina non risponde più.
