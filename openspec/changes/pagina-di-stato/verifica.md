Commit verificato: 94b238612cce4a359049daf076bbe10e8cc3d725
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica di `pagina-di-stato`

Verificatore: `verificatore-stato`, che non ha scritto né la change né il codice. Prove fatte il 31/12/2026 in un clone separato del ramo, su Linux, con il Chromium di Playwright già presente.

## Un punto chiuso dopo la prima stesura

La prima stesura di questo rapporto (commit `7666327`) contava un controllo non eseguito. Il codice da allora non è cambiato.

**Il lettore di schermo.** L'esempio chiede che il nuovo stato venga annunciato, e in questo ambiente non c'è un lettore di schermo. Il 31/12/2026 l'autore ha deciso che nella Parte 2 basta controllare il codice, senza provarne uno vero: la risposta mi è stata riferita dal coordinatore. Quel controllo l'ho eseguito: l'elenco ha `aria-live="polite"`, resta lo stesso durante il controllo e il testo di ogni riga cambia al suo interno. **L'annuncio non è stato ascoltato**: resta fra i limiti.

## Esito della skill `openspec-verify-change`

| Dimensione | Esito |
|---|---|
| Completezza | 4 task su 4, 4 requisiti |
| Correttezza | 4 requisiti su 4 realizzati, 11 esempi su 11 con una prova. Per il lettore di schermo vale il controllo del codice |
| Coerenza | decisioni del design rispettate |

**Come è stata caricata.** Nella prima stesura le istruzioni della skill erano già presenti all'avvio della sessione e le ho seguite senza richiamarla. Prima di questo aggiornamento l'ho caricata con lo strumento Skill: sono le stesse istruzioni. Ho rilanciato i comandi di OpenSpec (4 task su 4, `all_done`, change valida). Non ho rifatto le prove a mano, `pnpm controlla` e i guasti, perché il codice è identico.

**Non applicabile:** database separabile e isolamento fra federazioni. La change non tocca il database.

## Gli esempi, provati a mano

Ho guidato Chromium con uno script mio, in due modi:

- **Piattaforma finta:** un piccolo server sulla porta 8080 con risposte HTTP comandate, il sito costruito e `pnpm sito`.
- **Piattaforma vera:** `pnpm avvia` e `pnpm sito`, spegnendo i container. Qui il servizio Accessi non c'è ancora.

| Esempio | Dove | Che cosa ho visto |
|---|---|---|
| Tutto funziona | finta | tre volte "Funziona", nell'ordine previsto, sotto il titolo "Stato della piattaforma" |
| Database spento | finta | Accessi "Funziona", Database "Non risponde" |
| Keycloak spento | finta e vera | Keycloak "Non risponde", le altre due con il proprio stato |
| Accessi spento | finta e vera | Accessi "Non risponde", Database "Non si sa", Keycloak "Funziona" |
| Risposta incomprensibile | finta e vera | "Non risponde" con risposta vuota, `null`, elenco, valore del database inatteso. Sulla vera, Accessi manca e risponde la pagina iniziale |
| Risposta che non arriva | finta e vera | "Controllo in corso…" e dopo 5,0 secondi "Non risponde". Le altre parti si vedono subito. Sulla vera con Keycloak in pausa |
| Una parte torna | finta e vera | sulla finta è tornato tutto dopo una rete assente, sulla vera Keycloak riacceso. Il ritorno del solo database l'ho visto nella prova automatica |
| Pulsante premuto due volte | finta | con il doppio clic partono 2 richieste, quelle di un solo controllo |
| Tastiera | finta | Tab arriva al pulsante, Invio ripete il controllo, il pulsante resta selezionato |
| Schermo piccolo | finta | a 360 pixel tutto intero, senza scorrere. Bene anche a 320 |
| Lettore di schermo | finta | cambia il testo dell'elenco già presente. Annuncio non ascoltato |

**Task 2.1:** con `pnpm avvia` lanciato, `http://localhost:5173/stato` mostra "Funziona" accanto a Keycloak.

## I casi storti

| Prova | Esito |
|---|---|
| risposta che comincia e non finisce | "Non risponde" dopo 5,0 secondi |
| connessione tagliata, browser senza rete | "Non risponde" subito, "Non si sa" per il database |
| codice 500 con contenuto valido | "Non risponde" |
| risposta dopo 4 secondi | "Funziona" |
| cinque Invio e uno Spazio durante un controllo | un solo controllo |
| database vero spento | Keycloak resta "Funziona", come prevede il design |
| ingresso spento con la pagina aperta | "Non risponde", "Non si sa", "Non risponde" |
| `/stato?x=1` | si apre la pagina |
| `/stato/` e `/Stato` | "Pagina non trovata" |

## Il codice rotto di proposito

`pnpm controlla` passa: 19 prove del sito, 11 delle quali di questa change, e 10 della piattaforma. Poi ho introdotto 23 guasti, uno alla volta, lanciando le prove di `pagina-di-stato`. **18 fanno fallire almeno una prova. Ognuno degli 11 esempi ha una prova che ho visto fallire.**

Presi: pagina assente, titolo diverso, ordine cambiato, pulsante non bloccato, `disabled` al posto di `aria-disabled`, pulsante senza effetto, stati non azzerati, una risposta che aspetta l'altra, niente `aria-live`, niente `aria-atomic`, elenco ricreato, nessun limite di tempo, limite di 3 e di 8 secondi, database "Non risponde" con Accessi spento, `realm` e `database` non controllati, elenco troppo largo.

Non presi: i cinque dei problemi 1 e 2.

## Le regole

- **File cambiati.** Solo `web/src/`, `web/prove/`, `web/vite.config.ts` e le spunte in `tasks.md`, come dice la proposta. `.github/workflows/`, `controlli/` e `.claude/` sono identici a `main`.
- **Commit.** Il commit vuoto con `Apply: ready 0/4` è delle 21:28:40, il primo codice delle 21:31:21. Seguono quattro commit, uno per task, tutti con `Agente: implementatore-stato`.
- **Skill dell'implementatore.** Il coordinatore ne riferisce le parole: «openspec-apply-change caricata con lo strumento Skill prima di toccare i file», con `ready, 0/4` all'inizio e `all_done, 4/4` alla fine. Concorda con i commit. Non ho visto il messaggio originale e non posso dimostrare che sia vera.
- **Sicurezza.** Nessun segreto, nessuna dipendenza nuova, `pnpm audit` non trova niente. Per decisione dell'autore le immagini Docker non rientrano nel controllo.
- **Forma della risposta.** Ho letto il codice di Accessi sul ramo `change/servizio-accessi`: usa gli stessi due valori che la pagina si aspetta. Le due parti insieme non le ho provate: tocca a `prova-insieme`.
- **GitHub.** Sul commit verificato `Prodotto` è verde. `Procedura` era rosso perché mancava questo rapporto, poi per il controllo non eseguito della prima stesura.

## Problemi

Nessuno critico, nessuno medio, tre lievi. In tutti e tre il comportamento chiesto dalla specifica c'è.

1. **Lieve: tre controlli sulla risposta si possono togliere senza che una prova fallisca.** Sono il campo `servizio` (`web/src/stato.ts`, riga 23), il codice di errore (riga 15) e `cache: 'no-store'` (riga 13). A mano ho visto che un codice 500 con contenuto valido dà "Non risponde". Per rifarlo: togli la riga e lancia `pnpm --filter web prove`. Suggerimento: due risposte in più nella prova "Risposta incomprensibile", una senza `servizio` e una con codice 500 e contenuto valido.
2. **Lieve: nessuna prova automatica controlla l'inoltro di `pnpm sito`.** Si possono togliere `server.proxy` o `proxy: {}` di `preview` e tutto resta verde. Il task 2.1 chiede solo una prova a mano, che è riuscita. Dove: `web/vite.config.ts`, righe 15 e 18.
3. **Lieve: con il testo del browser raddoppiato, a 360 pixel il titolo esce dallo schermo.** La pagina diventa larga 394 pixel. La specifica non parla di testo ingrandito e lo stile del titolo c'era già: si può rimandare al 2.6. Dove: `web/src/stile.css`, regola `h1`.

Da sapere: con `pnpm sito` all'apertura partono 4 richieste invece di 2, perché in sviluppo `StrictMode` di React esegue due volte l'avvio della pagina. Nel sito costruito sono 2.

**Valutazione finale:** nessun problema critico, nessun avviso e tre suggerimenti da considerare. La change si può archiviare.

## Limiti

- Nessun lettore di schermo vero: l'annuncio non è stato ascoltato, per decisione dell'autore.
- Accessi vero non c'è su questo ramo: "Tutto funziona" e "Database spento" li ho visti solo con risposte finte.
- Solo Chromium su Linux. Il telefono è simulato.
- Per costruire il sito in Docker ho aggiunto, con `COMPOSE_FILE`, un file che indica il proxy dell'ambiente.

## Che cosa può provare l'autore in cinque minuti

1. `cp .env.example .env`, `pnpm avvia`, poi apri `http://localhost:8080/stato`: Keycloak "Funziona", Accessi "Non risponde", Database "Non si sa".
2. `docker compose stop keycloak`, poi "Controlla di nuovo": Keycloak diventa "Non risponde".
3. Se vuoi ascoltare anche l'annuncio, accendi il lettore di schermo (VoiceOver con Cmd+F5 su Mac, Assistente vocale con Ctrl+Win+Invio su Windows), lancia `docker compose start --wait keycloak`, premi "Controlla di nuovo" e ascolta: deve dire "Keycloak: Funziona".
4. Con `pnpm sito` in un altro terminale, apri `http://localhost:5173/stato`: stesso risultato.
5. `pnpm ferma`.
