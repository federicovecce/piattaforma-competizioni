Commit verificato: 6562445eda91f67a008f90d4e896d1e1d1f2210f
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica di `federazioni-pagine`

Verificatore: `verificatore-pagine`, che non ha scritto né la change né il codice. Prove fatte l'1/1/2027 in un clone pulito del ramo, su Linux, con Node.js 24.24.0 e Chromium.

**Esito:** la pagina fa ciò che la specifica chiede. Nessun problema critico, nessuno importante, tre minori.

## Esito della skill `openspec-verify-change`

| Dimensione | Esito |
|---|---|
| Completezza | 5 task su 5, 5 requisiti |
| Correttezza | 5 requisiti su 5 realizzati, 13 esempi su 13 con una prova |
| Coerenza | decisioni del design rispettate |

`parte2-verifica` e `openspec-verify-change` sono state caricate con lo strumento Skill prima della verifica.

**Non applicabile:** database separabile e isolamento fra federazioni. La change non tocca servizi né tabelle.

## Gli esempi della specifica

Provati in Chromium sul sito costruito, con clic e tasti. Le risposte venivano da un piccolo servizio finto, scritto per questa verifica, che usa gli esempi del contratto e ricorda le federazioni create. Il servizio vero arriva con `federazioni-servizio`.

| Esempio | Che cosa ho visto |
|---|---|
| Elenco delle federazioni | "Federazione Atletica: atletica" e "Federazione Nuoto: nuoto", nell'ordine ricevuto |
| Nessuna federazione | "Non c'è ancora nessuna federazione." |
| Elenco non disponibile | la frase prevista con 503, 500, 404, HTML, connessione caduta e un elemento rotto nell'elenco. Senza risposta, o con una risposta interrotta a metà, compare dopo circa 5 secondi |
| Federazione creata | "Federazione creata: Federazione Nuoto.", la riga nell'elenco, campi vuoti |
| Pulsante premuto due volte | doppio clic: una sola richiesta. Anche premendo di nuovo durante l'attesa |
| Campi vuoti | i due messaggi accanto ai campi, cursore in Nome |
| Indirizzo già usato | il messaggio accanto a Indirizzo web, i due testi conservati, cursore in Indirizzo web |
| Errore corretto | i messaggi spariscono e la federazione viene creata |
| Il servizio non può salvare | la frase prevista, testi conservati, pulsante di nuovo attivo |
| Salvataggio senza risposta | "Non so se…" dopo circa 5 secondi senza risposta o con una risposta interrotta; subito con 502, HTML e connessione caduta |
| Schermo piccolo | a 360 pixel, con il nome di 100 caratteri e gli errori, niente scorre di lato. Anche a 320 |
| Tastiera | Tab, testo, Tab, testo, Invio: creata. Funziona anche Spazio sul pulsante, e il bordo del punto in cui ci si trova si vede |
| Lettore di schermo | campi "invalid" con il messaggio collegato, risultato in `role="status"`. Controllati gli attributi, non con un lettore vero: limite dichiarato del progetto |

## Casi storti

- **Piattaforma vera**, accesa come `piattaforma-prove`: con Accessi acceso ma senza federazioni (404) e con Accessi spento (502) la pagina mostra "Non riesco a leggere…" e, dopo il salvataggio, "Non so se…". I testi restano.
- `campi-sbagliati`: due messaggi lunghi, ognuno accanto al suo campo.
- `richiesta-incomprensibile`: si legge "La richiesta non è scritta nel modo previsto."
- Codice HTML nel nome: resta testo, non viene eseguito.
- Federazione creata ma elenco che poi non arriva: si leggono entrambe le cose.
- Stesso errore due volte: il risultato si svuota e ricompare, e il cursore torna sul campo.
- Nessun errore JavaScript in tutte le prove.

## Le prove si accorgono dei guasti

43 guasti nel codice, uno alla volta in una copia, rilanciando le 14 prove della pagina: 38 trovati, 5 no. Senza guasti le 14 prove passano.

Ogni esempio della specifica ha almeno un guasto che fa fallire la sua prova. I cinque non trovati:

- tolto `noValidate`: oggi non cambia niente, perché i campi non hanno regole del browser;
- tolto il rosso degli errori: è aspetto, la specifica non lo chiede;
- tolto `cache: 'no-store'`; mostrato solo il primo messaggio di un campo; frase sbagliata per `richiesta-incomprensibile`: vedi i problemi 1 e 2.

## Uso del contratto

Le prove della pagina leggono `contratti/federazioni.json` e usano sette esempi su otto. Manca `richiesta-incomprensibile`, che la pagina non può provocare perché manda sempre due testi.

## Le decisioni dell'autore

Rispettate: niente componenti di base, variabili CSS o temi; etichette collegate, elenco vero, errori leggibili; in `stile.css` solo le righe confermate. Le tre scelte sulla pagina sono come decise: nessuna frase di attesa, "Controlla i campi indicati." sotto il pulsante, "Non so se…" con un 500.

## Regole

- `pnpm controlla` intero, eseguito qui: 10 specifiche valide, 8 prove del servizio, 42 del sito, 20 sulla piattaforma accesa. Tutte passate.
- `Prodotto` è verde su questo commit. `Procedura` è rosso; lo stesso programma, lanciato qui prima del rapporto, dava un solo motivo: mancava questa verifica.
- Specifica, proposta e design sono uguali a quelli approvati in `af1c5ce`. In `tasks.md` cambiano solo le spunte. Il contratto non è toccato.
- Il primo commit è vuoto, con `Apply: ready 0/5`. Poi cinque commit, un task ciascuno, tutti di `implementatore-pagine`.
- File toccati: quelli previsti dalla proposta, più le spunte. `.github/` e `controlli/` sono uguali a `main`.
- Nessuna libreria nuova. Nessuna vulnerabilità nota con `pnpm audit` e nei due progetti .NET. Nessuna email o percorso personale nei file della change.
- L'implementatore dichiara di aver caricato `parte2-esecuzione` e `openspec-apply-change` prima di toccare i file. I commit sono coerenti con la dichiarazione, ma non possono dimostrarla.

## Problemi

**Critici:** nessuno.

**Importanti:** nessuno.

**Minori:**

1. `web/prove/pagina-federazioni.spec.ts`: nessuna prova usa `richiesta-incomprensibile`. La pagina la gestisce bene, ma se smettesse nessuna prova lo direbbe. Basta aggiungerla accanto a "Il servizio non può salvare".
2. `web/src/federazioni.ts:33` e `web/src/federazioni.ts:46`: `cache: 'no-store'` e l'unione di più messaggi per lo stesso campo non hanno una prova. La specifica non li chiede e il contratto ha sempre un messaggio per campo.
3. `web/src/PaginaFederazioni.tsx:47-48`: ciò che si scrive nei campi durante un salvataggio viene cancellato quando riesce. Dura al massimo 5 secondi e la specifica non ne parla.

## Che cosa provare a mano in cinque minuti

Con la piattaforma spenta, `pnpm sito` e poi `http://localhost:5173/federazioni`:

1. Si legge "Non riesco a leggere le federazioni. Ricarica la pagina per riprovare."
2. Scrivi un nome e un indirizzo usando solo Tab e la tastiera, poi Invio: si legge "Non so se la federazione è stata salvata…" e i testi restano.
3. Stringi la finestra: niente scorre di lato.

La creazione riuscita e gli errori accanto ai campi si provano a mano quando c'è il servizio, con `federazioni-insieme`.
