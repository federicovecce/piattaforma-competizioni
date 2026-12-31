Commit verificato: cd7ea169f41e91557a997df035c98d0045bbe80e
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica del capitolo 2.1

Verificatore: `verificatore-capitolo`, che non ha scritto niente di questo capitolo. Prove fatte il 31/12/2026 in un clone pulito di `capitolo/2.1`, su Linux, con Node.js 22.24.0, pnpm 10.28.0 e il Chromium di Playwright 1.63.0 già presente. Skill `parte2-verifica` e `openspec-verify-change` caricate con lo strumento Skill; per l'ultimo aggiornamento ho ricaricato la prima.

**Esito:** nessun problema critico, nessuno medio, sei lievi. L'autore ha già dato il secondo sì, insieme a un task in più per il README.

## Che cosa è stato provato, e su quale commit

Ho provato il capitolo due volte: per intero su `08ab5e8`, poi su `cd7ea16`, che aggiunge il task del README.

- **Rifatto su `cd7ea16`:** clone pulito, installazione, `pnpm controlla`, `pnpm audit`, confronto del README con ciò che esiste, ordine dei commit, cinque prove, nomi degli agenti.
- **Non ripetuto:** sito aperto nel browser, casi storti, porte occupate, Ctrl+C, guasti introdotti apposta, `pnpm prova:controlli` in locale e immagini delle pagine. Fra i due commit cambiano solo `README.md`, i file in `docs/piani/` e la cartella della change `prima-pagina`. L'ho controllato con Git: `web/`, `package.json`, versioni delle librerie, `controlli/`, `.github/` e `docs/prodotto.md` sono identici. `Prodotto` ha comunque ripetuto su `cd7ea16` le 8 prove e i 48 casi.

## Le pull request delle change

Gli orari sono UTC, dal primo all'ultimo commit di ogni ramo, rapporto compreso.

| Pull request | Change | Implementatore | Verificatore | Primo commit | Ultimo commit | Unione |
|---|---|---|---|---|---|---|
| 4 | `documento-di-prodotto` | `implementatore-documento` | `verificatore-documento` | 17:41:42 | 18:17:19 | `95f18c4` |
| 5 | `progetto-del-sito` | `implementatore-progetto` | `verificatore-progetto` | 17:41:15 | 18:12:28 | `30e72e3` |
| 6 | `prima-pagina` | `implementatore-pagina` | `verificatore-pagina` | 18:19:04 | 18:36:51 | `08ab5e8` |
| 7 | `prima-pagina`, task del README | `implementatore-pagina` | `verificatore-pagina` | 18:55:52 | 18:58:21 | `cd7ea16` |

La pull request 3, `regole/procedura`, è entrata in `main` prima dell'approvazione e cambia solo le regole di lavoro.

## Le cinque prove della Spec-Driven Orchestration

1. **Prima il sì, poi il codice: presente.** L'autore scrive "Si approvo" alle 17:38:45. La riga `Specifiche approvate:` arriva alle 17:39:06 (`302998c`), il primo commit con codice alle 17:41:50 (`8d7edc4`). La seconda approvazione è la scelta "Sì, tutte e sette le voci", alle 18:13:19; la riga nel piano è delle 18:14:33 (`87ce61e`). La terza approvazione è "Ok procediamo", alle 18:55:08; la riga nel piano è delle 18:55:29 (`ca33d5f`), il lavoro sul README comincia alle 18:55:52. La descrizione della pull request 2 cita i tre messaggi, e li ho riletti nella conversazione del progetto. I commit del coordinatore toccano solo piano e specifiche. Le quattro unioni danno lo stesso risultato che Git produce da solo.
2. **Un ramo, una pull request e un implementatore per change: presente.** È la tabella precedente. `prima-pagina` ha due pull request, dallo stesso ramo e con lo stesso implementatore, perché il task del README è arrivato quando la prima era già unita.
3. **Lavoro in parallelo: presente.** `documento-di-prodotto` e `progetto-del-sito` sono partite nello stesso momento, alle 17:40:58, e i loro commit si alternano fra le 17:41:15 e le 17:42:20. Anche le due prime verifiche sono partite insieme, alle 17:48:34. `prima-pagina` comincia dopo l'unione delle altre due, come dice il piano.
4. **Un rapporto di chi non ha scritto: presente.** Tre rapporti, ognuno sull'ultimo commit di lavoro della sua change, con zero problemi critici e zero controlli non eseguiti.
5. **Specifiche e piano approvati dall'autore: presente**, con i messaggi del punto 1. **Anche il secondo sì è presente:** "Ok procediamo" risponde alla scheda "Approvi il risultato del capitolo 2.1?" e arriva dopo il primo rapporto. Il coordinatore aveva scritto che, con il sì, avrebbe fatto sistemare il README.

**Nomi degli agenti.** Li ho confrontati con il registro della sessione del coordinatore. Risultano sei agenti distinti, tre lanciati come implementatori e tre come verificatori, con i nomi e le change del piano. Le correzioni e il task del README sono andati allo stesso agente che aveva scritto, le nuove verifiche allo stesso verificatore.

## Esito della skill `openspec-verify-change`

| Change | Completezza | Correttezza | Coerenza |
|---|---|---|---|
| `documento-di-prodotto` | 3 task su 3 | non applicabile, `skip_specs` | design rispettato |
| `progetto-del-sito` | 6 task su 6 | non applicabile, `skip_specs` | design rispettato |
| `prima-pagina` | 4 task su 4, 4 requisiti | 4 requisiti su 4, 7 esempi su 7 con una prova | design rispettato |

## Provato

### Il README, su `cd7ea16`

- Gli otto percorsi della tabella esistono tutti.
- "Dove siamo" nomina il documento di prodotto, la prima pagina e "Pagina non trovata", e dice che le funzioni per atleti, gare e iscrizioni non ci sono ancora. Corrisponde a ciò che ho visto aprendo il sito.
- Sono cambiate solo quelle due parti, come chiede il task 3.1. I comandi sono gli stessi già provati.
- Il commit vuoto con `Apply: ready 3/4` viene prima di quello che chiude il task. Tutti e due sono di `implementatore-pagina`.

### Il sito e i comandi, su `08ab5e8`

Ho seguito il README: `pnpm install`, `pnpm sito`, la pagina aperta in Chromium, `pnpm controlla`. Ho guardato le immagini delle pagine.

| Esempio | Che cosa ho visto |
|---|---|
| Apertura del sito | il titolo e, sotto, la stessa frase che apre `docs/prodotto.md` |
| Nome nella scheda del browser | "Piattaforma competizioni" |
| Nessuna promessa di funzioni assenti | nessun collegamento, nessun pulsante |
| Schermo piccolo | su un telefono simulato di 360 pixel titolo e frase sono interi e la pagina non scorre di lato |
| Lettore di schermo | la pagina dichiara `it` |
| Indirizzo sbagliato | "Pagina non trovata", una spiegazione e il collegamento |
| Ritorno all'inizio con la tastiera | un Tab porta al collegamento, con il bordo visibile; Invio riporta all'inizio |

- **Casi storti:** `/?a=1` e `/#x` aprono la pagina iniziale; `/gare/1`, `/non-esiste/`, `/index.html` e `/%20` danno "Pagina non trovata". Funzionano il tasto Indietro, il clic e il tocco. "Pagina non trovata" non scorre di lato a 360 pixel. Nessun errore nella console e nessuna richiesta a siti esterni.
- **Controlli:** `pnpm controlla` passa, con 3 change valide e 8 prove su 8. Le prove passano anche con `pnpm sito` acceso. `pnpm prova:controlli` passa, con 48 casi. `pnpm audit` non trova vulnerabilità note.
- **Porte occupate:** un secondo `pnpm sito`, un altro programma sulla 5173 e uno sulla 4173 fermano il comando. Per le due porte occupate da un altro programma ho letto i messaggi scritti nel README. Ctrl+C libera la porta e lascia le righe rosse che il README spiega.
- **Codice rotto in una copia:** sette guasti, uno per ogni esempio, e ogni volta fallisce la prova con il nome di quell'esempio. Una variabile non usata ferma `pnpm controlla`. Con il codice giusto le prove tornano verdi.
- **Regole:** rispetto a `main` non cambiano `controlli/`, `CLAUDE.md`, `.claude/`, `.agents/` e `procedura.yml`. In `prodotto.yml` ci sono solo le due righe per Chromium. Una ricerca nelle righe aggiunte non trova segreti, email, percorsi personali, trattini lunghi o librerie vietate.
- **Punto di partenza:** il tag `cap-2.1-start` punta a `5b32296`, cioè a `main`.

**Non applicabili:** database separabile, isolamento fra federazioni, permessi e servizi spenti. In questo capitolo non ci sono dati né servizi.

## Solo letto

- **`playwright install chromium`**, il secondo comando del README: qui il browser c'era già. Nel registro di `Prodotto` su `cd7ea16` ho letto che scarica Chromium e che le 8 prove passano.
- **Il documento di prodotto:** 614 parole. Ruoli, regole ed esclusioni corrispondono alla proposta approvata.
- **Le skill caricate dagli agenti** sono una loro dichiarazione: non l'ho dimostrata.
- **`Prodotto` su GitHub:** verde sul commit verificato.

**Limiti.** Solo Chromium su Linux, telefono simulato, nessun vero lettore di schermo. Niente macOS né Windows.

## Problemi

### Critici

Nessuno.

### Medi

Nessuno. I due del primo rapporto sono chiusi: il README è aggiornato, e i compiti dei ruoli e i passi del percorso sono stati segnalati all'autore, con il collegamento al documento, prima del suo secondo sì.

### Lievi

1. **Chi può pagare e chi registra gli altri ruoli** (`docs/prodotto.md`): ruolo e percorso non dicono che il club può pagare, il tutore non è fra i ruoli, e non si dice chi registra organizzatore, responsabile di club e atleta. Va chiarito nelle specifiche dei capitoli che li toccano.
2. **La scheda del browser** dice "Piattaforma competizioni" anche su "Pagina non trovata". La specifica non chiede altro.
3. **Nessuna prova automatica guarda "Pagina non trovata" a 360 pixel.** A mano funziona.
4. **Con il testo ingrandito al 200% la pagina iniziale scorre di lato a 360 pixel.** Lo riferisce il rapporto di `prima-pagina`, io non l'ho riprovato. La specifica non ne parla; se ne può parlare nel capitolo 2.6.
5. **I commit di `implementatore-documento` sono molto vicini:** i quattro iniziali in 13 secondi. L'ordine è giusto, ma non prova che abbia lavorato un task alla volta.
6. **`main` non è ancora protetto su GitHub:** un controllo rosso segnala, ma non impedisce l'unione. Riguarda il repository, non il capitolo.

## Che cosa può provare l'autore in cinque minuti

1. `pnpm install`, `pnpm --filter web exec playwright install chromium`, poi `pnpm sito`: apri l'indirizzo e leggi titolo e frase.
2. Stringi la finestra a 360 pixel: niente deve scorrere di lato.
3. Aggiungi `/non-esiste` all'indirizzo, premi Tab e poi Invio: torni all'inizio.
4. Ferma il sito con Ctrl+C e lancia `pnpm controlla`: deve finire con `8 passed`.
5. Leggi in `docs/prodotto.md` la tabella dei ruoli e quella del percorso: devono dire ciò che vuoi.
6. Leggi "Dove siamo" e la tabella nel README: devono descrivere ciò che hai appena visto.
