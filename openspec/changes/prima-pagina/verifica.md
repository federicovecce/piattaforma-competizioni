Commit verificato: 23e902fa8b3c936dbd9abdc2e238c9ace2a32c64
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica di `prima-pagina`

Verificatore: `verificatore-pagina`, che non ha scritto né la change né il codice. Prove fatte il 31/12/2026 in un clone separato del ramo, su Linux, con Node.js 22.24.0, pnpm 10.28.0 e il Chromium di Playwright 1.63.0 già presente.

## Esito della skill `openspec-verify-change`

| Dimensione | Esito |
|---|---|
| Completezza | 3 task su 3, 4 requisiti |
| Correttezza | 4 requisiti su 4 realizzati, 7 esempi su 7 con una prova |
| Coerenza | Decisioni del design rispettate |

**Non applicabili:** database separabile e isolamento fra federazioni. Non ci sono dati né servizi.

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

`pnpm controlla` passa, con 8 prove su 8. Poi ho introdotto 20 guasti, uno alla volta, costruendo il sito e lanciando tutte le prove. **17 guasti fanno fallire almeno una prova, 3 no.** Ognuno dei 7 esempi ha una prova che ho visto fallire.

| Guasto | Prova che fallisce |
|---|---|
| titolo cambiato, titolo che non è `h1`, frase senza "iscrizioni", frase nascosta | Apertura del sito |
| titolo della scheda cambiato | Nome nella scheda del browser |
| un collegamento "Accedi", un pulsante "Iscriviti" | Nessuna promessa di funzioni assenti |
| lingua `en` | Lettore di schermo |
| titolo largo 600 pixel, pagina larga 600 pixel, frase tagliata su una riga | Schermo piccolo |
| sempre la pagina iniziale, titolo diverso, le due pagine insieme | Indirizzo sbagliato |
| collegamento assente, non raggiungibile con Tab, verso un altro indirizzo | Ritorno all'inizio con la tastiera |
| **tolta la riga `viewport` da `web/index.html`** | nessuna: problema 1 |
| **"Pagina non trovata" larga 600 pixel** | nessuna: problema 2 |
| tolto il file di stile | nessuna. È giusto così: la pagina resta leggibile anche con lo stile del browser |

Altre prove: `pnpm audit` non trova vulnerabilità note; nel file delle versioni non c'è nessuna libreria vietata; una ricerca di segreti, email e percorsi personali nelle righe aggiunte non trova niente. Non ho lanciato `pnpm prova:controlli`, perché la change non tocca `controlli/`: lo ha fatto `Prodotto`.

## Che cosa ho solo letto

- **Controlli su GitHub.** Sul commit verificato `Prodotto` è verde. `Procedura` è rosso con un solo motivo: "Manca la verifica di "prima-pagina"".
- **`.github/workflows/` e `controlli/`.** La change non li tocca. Rispetto a `main` cambiano solo le due righe di `prodotto.yml` arrivate con `progetto-del-sito`.
- **Commit.** Il primo è vuoto, con `Apply: ready 0/3`, e viene dopo la seconda riga `Specifiche approvate:`. Seguono tre commit, uno per task. Tutti hanno `Agente: implementatore-pagina`, come nel piano.
- **Skill.** Il coordinatore riferisce che l'implementatore dichiara di averle caricate con lo strumento Skill. Non posso dimostrarlo.
- **Design.** Due componenti e una scelta in `web/src/App.tsx`, un solo file di stile, caratteri del sistema, nessuna dipendenza nuova, una prova per esempio con lo stesso nome.
- **Codice in più.** Niente di rilevante: la frase di spiegazione in "Pagina non trovata" non è nella specifica, ma serve allo scopo che la specifica dichiara.

**Limiti.** Non ho usato un vero lettore di schermo: ho controllato la lingua dichiarata, i titoli e i collegamenti che il browser gli mette a disposizione. Il telefono è simulato. Ho usato solo Chromium su Linux.

## Problemi

Nessuno critico, uno medio, quattro lievi.

1. **Medio: la prova "Schermo piccolo" non si accorge se il sito smette di adattarsi al telefono.** Senza la riga `viewport` un telefono simulato disegna la pagina larga 980 pixel e la rimpicciolisce al 37%: il testo diventa minuscolo. La prova passa lo stesso, perché usa una finestra stretta e non un telefono. Oggi la riga c'è e la pagina è giusta: manca solo la protezione. Dove: `web/prove/pagina-iniziale.spec.ts`, righe 38-51, e `web/index.html`, riga 7. Rimedio possibile: simulare un telefono con `isMobile` in quella prova.
2. **Lieve: nessuna prova guarda "Pagina non trovata" sul telefono.** La proposta dice che le due pagine si leggono dal telefono, la specifica lo chiede solo per quella iniziale. A mano funziona. Dove: `web/prove/indirizzi-del-sito.spec.ts`.
3. **Lieve: la scheda del browser dice "Piattaforma competizioni" anche su "Pagina non trovata".** La specifica non chiede altro. Chi ha molte schede aperte, o usa un lettore di schermo, non capisce dal titolo che l'indirizzo è sbagliato. Dove: `web/src/PaginaNonTrovata.tsx`.
4. **Lieve: con il testo ingrandito al 200% la pagina iniziale scorre di lato a 360 pixel.** Il contenuto diventa largo 437 pixel, perché la parola "competizioni" non va a capo. La specifica non parla di testo ingrandito. Se ne può parlare nel capitolo 2.6, con l'aspetto del sito. Dove: `web/src/stile.css`, riga 15.
5. **Lieve: la proposta indica una cartella che non esiste.** Scrive `web/test/`, le prove stanno in `web/prove/`. Dove: `openspec/changes/prima-pagina/proposal.md`, sezione Impact.

**Valutazione finale:** nessun problema critico, un avviso e quattro suggerimenti da considerare. La change si può archiviare.

## Che cosa può provare l'autore in cinque minuti

1. In un clone pulito del ramo: `pnpm install`, poi `pnpm --filter web exec playwright install chromium`.
2. `pnpm sito`: apri l'indirizzo, leggi titolo e frase, guarda il nome nella scheda.
3. Stringi la finestra, o usa la vista telefono del browser a 360 pixel: niente deve scorrere di lato.
4. Aggiungi `/non-esiste` all'indirizzo, premi Tab e poi Invio: torni alla pagina iniziale.
5. Ferma il sito con Ctrl+C e lancia `pnpm controlla`: deve finire con `8 passed`. Cambia il titolo in `web/src/PaginaIniziale.tsx` e rilancialo: deve fallire. Poi rimetti il titolo.
