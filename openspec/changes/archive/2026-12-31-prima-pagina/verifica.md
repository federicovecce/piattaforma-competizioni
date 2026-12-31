Commit verificato: 778ece2d1d690b1433f6d9f0ae809103aa735ef5
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica di `prima-pagina`

Verificatore: `verificatore-pagina`, che non ha scritto né la change né il codice. Prove fatte il 31/12/2026 in un clone separato del ramo, su Linux, con Node.js 22.24.0, pnpm 10.28.0 e il Chromium di Playwright 1.63.0 già presente.

## Esito della skill `openspec-verify-change`

| Dimensione | Esito |
|---|---|
| Completezza | 4 task su 4, 4 requisiti |
| Correttezza | 4 requisiti su 4 realizzati, 7 esempi su 7 con una prova |
| Coerenza | Decisioni del design rispettate |

**Non applicabili:** database separabile e isolamento fra federazioni. Non ci sono dati né servizi.

## Il README, task 3.1

| Prova | Esito |
|---|---|
| Ogni cartella e ogni file della tabella esiste | sì, tutti e 8 |
| "Dove siamo" nomina la prima pagina e il documento di prodotto | sì |
| "Dove siamo" descrive ciò che c'è adesso | sì. La pagina iniziale, "Pagina non trovata" e l'assenza delle funzioni corrispondono al sito |
| Le parti cambiate sono solo "Dove siamo" e la tabella | sì. L'intestazione diventa "Cartella o file", perché la tabella elenca anche due file |

## Che cosa vale dalla prova precedente

Il sito aperto nel browser, i casi storti e i guasti li ho provati sul commit `2c248bb`. Da allora `web/`, le versioni delle librerie e i comandi in `package.json` sono identici: l'ho controllato con Git. Per questo non li ho ripetuti. Sul commit verificato ho rilanciato `pnpm controlla`, che passa con 8 prove su 8, e `pnpm audit`.

## Gli esempi, provati aprendo il sito

Ho avviato il sito con `pnpm sito` e ho guidato Chromium con uno script, su uno schermo di 1280 per 800 e a 360 pixel. Ho guardato le immagini delle pagine.

| Esempio | Che cosa ho visto |
|---|---|
| Apertura del sito | Il titolo "Piattaforma competizioni" e, sotto, "La piattaforma aiuta le federazioni sportive a gestire atleti, gare e iscrizioni in un unico posto.": la stessa frase di `docs/prodotto.md` |
| Nome nella scheda del browser | "Piattaforma competizioni" |
| Nessuna promessa di funzioni assenti | Nessun collegamento e nessun pulsante |
| Schermo piccolo | A 360 pixel titolo su due righe e frase su tre, tutto visibile, nessuno scorrimento orizzontale. Lo stesso a 320 pixel e con un telefono simulato |
| Lettore di schermo | La pagina dichiara `it`. Vedi il limite più avanti |
| Indirizzo sbagliato | A `/non-esiste` il titolo "Pagina non trovata", una riga di spiegazione, il collegamento. Niente della pagina iniziale |
| Ritorno all'inizio con la tastiera | Un solo Tab arriva al collegamento, con un bordo visibile. Invio riporta alla pagina iniziale |

## I casi storti

| Prova | Esito |
|---|---|
| `/?a=1` e `/#x` | pagina iniziale |
| `/non/esiste/a`, `/non-esiste/`, `/NON`, `/%20`, `/gare?x=1`, `//` | "Pagina non trovata" |
| `/index.html` | "Pagina non trovata" |
| `/%E0%A4%A`, un indirizzo scritto male | risponde il server di sviluppo con un errore 404, senza la nostra pagina |
| tasto Indietro, clic e tocco sul collegamento | funzionano |
| "Pagina non trovata" a 360 e a 320 pixel | si legge per intero, nessuno scorrimento orizzontale |
| errori nella console e richieste a siti esterni sulla pagina iniziale | nessuno |
| JavaScript spento | pagina vuota, come in ogni sito React di questo tipo |

Per un indirizzo inesistente il server risponde 200: il design lo prevede e lo rimanda alla Parte 3.

## Il codice rotto di proposito

`pnpm controlla` passa, con 8 prove su 8. Poi ho introdotto 22 guasti, uno alla volta, costruendo il sito e lanciando tutte le prove. **19 guasti fanno fallire almeno una prova, 3 no.** Ognuno dei 7 esempi ha una prova che ho visto fallire.

| Guasto | Prova che fallisce |
|---|---|
| titolo cambiato, titolo che non è `h1`, frase senza "iscrizioni", frase nascosta | Apertura del sito |
| titolo della scheda cambiato | Nome nella scheda del browser |
| un collegamento "Accedi", un pulsante "Iscriviti" | Nessuna promessa di funzioni assenti |
| lingua `en` | Lettore di schermo |
| titolo largo 600 pixel, pagina larga 600 pixel, frase tagliata su una riga, riga `viewport` tolta da `web/index.html` o con una larghezza fissa di 500 pixel | Schermo piccolo |
| sempre la pagina iniziale, titolo diverso, le due pagine insieme | Indirizzo sbagliato |
| collegamento assente, non raggiungibile con Tab, verso un altro indirizzo | Ritorno all'inizio con la tastiera |
| **"Pagina non trovata" larga 600 pixel** | nessuna: problema 1 |
| tolto il file di stile | nessuna. È giusto così: la pagina resta leggibile anche con lo stile del browser |
| pagina che si apre già ingrandita due volte, con `initial-scale=2.0` | nessuna. Non lo conto come problema: la riga giusta c'è, ed è un errore che difficilmente si fa per caso |

La prova "Schermo piccolo" imita un telefono con `isMobile`. Serve: senza la riga `viewport` un telefono disegna la pagina larga 980 pixel, con il testo minuscolo, e una semplice finestra stretta non se ne accorge.

Altre prove: `pnpm audit` non trova vulnerabilità note; nel file delle versioni non c'è nessuna libreria vietata; una ricerca di segreti, email e percorsi personali nelle righe aggiunte non trova niente. Non ho lanciato `pnpm prova:controlli`, perché la change non tocca `controlli/`: lo ha fatto `Prodotto`.

## Che cosa ho solo letto

- **Controlli su GitHub.** Sul commit verificato `Prodotto` è verde. `Procedura` è rosso perché manca questo rapporto sull'ultimo lavoro.
- **`.github/workflows/` e `controlli/`.** La change non li tocca. Rispetto a `main` cambiano solo le due righe di `prodotto.yml` arrivate con `progetto-del-sito`.
- **Commit.** Il primo è vuoto, con `Apply: ready 0/3`, e viene dopo le prime due righe `Specifiche approvate:`. Seguono tre commit, uno per task. La correzione della prova riapre il task 1.2, poi ha il suo commit vuoto con `Apply: ready 2/3` e un commit che lo chiude. Per il README la terza riga `Specifiche approvate:` (`ca33d5f`) viene prima del commit vuoto con `Apply: ready 3/4` e del commit che chiude il task 3.1. Tutti hanno `Agente: implementatore-pagina`, come nel piano.
- **Approvazione del task 3.1.** La descrizione della pull request 2 cita il messaggio dell'autore. Non ho letto la conversazione.
- **Skill.** Il coordinatore riferisce che l'implementatore dichiara di averle caricate con lo strumento Skill, anche per la correzione e per il README. Non posso dimostrarlo.
- **Design.** Due componenti e una scelta in `web/src/App.tsx`, un solo file di stile, caratteri del sistema, nessuna dipendenza nuova, una prova per esempio con lo stesso nome.
- **Codice in più.** Niente di rilevante: la frase di spiegazione in "Pagina non trovata" non è nella specifica, ma serve allo scopo che la specifica dichiara.

**Limiti.** Non ho usato un vero lettore di schermo: ho controllato la lingua dichiarata, i titoli e i collegamenti che il browser gli mette a disposizione. Il telefono è simulato. Ho usato solo Chromium su Linux.

## Problemi

Nessuno critico, nessuno medio, tre lievi.

1. **Lieve: nessuna prova guarda "Pagina non trovata" sul telefono.** La proposta dice che le due pagine si leggono dal telefono, la specifica lo chiede solo per quella iniziale. A mano funziona. Dove: `web/prove/indirizzi-del-sito.spec.ts`.
2. **Lieve: la scheda del browser dice "Piattaforma competizioni" anche su "Pagina non trovata".** La specifica non chiede altro. Chi ha molte schede aperte, o usa un lettore di schermo, non capisce dal titolo che l'indirizzo è sbagliato. Dove: `web/src/PaginaNonTrovata.tsx`.
3. **Lieve: con il testo ingrandito al 200% la pagina iniziale scorre di lato a 360 pixel.** Il contenuto diventa largo 437 pixel, perché la parola "competizioni" non va a capo. La specifica non parla di testo ingrandito. Se ne può parlare nel capitolo 2.6, con l'aspetto del sito. Dove: `web/src/stile.css`, riga 15.
**Valutazione finale:** nessun problema critico, nessun avviso e tre suggerimenti da considerare. La change si può archiviare.

## Che cosa può provare l'autore in cinque minuti

1. In un clone pulito del ramo: `pnpm install`, poi `pnpm --filter web exec playwright install chromium`.
2. `pnpm sito`: apri l'indirizzo, leggi titolo e frase, guarda il nome nella scheda.
3. Stringi la finestra, o usa la vista telefono del browser a 360 pixel: niente deve scorrere di lato.
4. Aggiungi `/non-esiste` all'indirizzo, premi Tab e poi Invio: torni alla pagina iniziale.
5. Ferma il sito con Ctrl+C e lancia `pnpm controlla`: deve finire con `8 passed`. Cambia il titolo in `web/src/PaginaIniziale.tsx` e rilancialo: deve fallire. Poi rimetti il titolo.
6. Leggi "Dove siamo" e la tabella nel README: devono dire ciò che hai appena visto.
