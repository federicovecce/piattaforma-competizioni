Commit verificato: ffbafe73ff4d066144488cc9061439ba1bf68b42
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica di `progetto-del-sito`

Verificatore: `verificatore-progetto`, che non ha scritto né la change né il codice. Prove fatte il 31/12/2026 in un clone separato del ramo, su Linux, con Node.js 22.24.0, pnpm 10.28.0 e il Chromium di Playwright 1.63.0 già presente.

## Esito della skill `openspec-verify-change`

| Dimensione | Esito |
|---|---|
| Completezza | 6 task su 6 |
| Correttezza | Non applicabile: nessun requisito |
| Coerenza | Decisioni del design rispettate |

**Non applicabili**, perché la change ha `skip_specs: true` e lo stato di `specs` è `skipped`: copertura delle specifiche, corrispondenza fra requisiti e codice, copertura degli scenari. Il confronto è con proposta, design e verifiche scritte nei task. Non si applicano nemmeno database separabile e isolamento fra federazioni: non ci sono dati né servizi.

## Che cosa ho provato

| Task | Prova | Esito |
|---|---|---|
| 1.1 | `pnpm install` e `pnpm --filter web build` dalla radice | riescono |
| 1.2 | `pnpm sito`, poi la pagina aperta in Chromium | stampa `http://localhost:5173/`, si legge "Il sito funziona", nessun errore nella console |
| 2.1 | prova con la frase giusta, poi cambiata, poi senza niente nella pagina | passa, fallisce, fallisce |
| 2.1 | `console.error` ed eccezione all'avvio | fallisce in entrambi i casi |
| 2.1 | `test.only` dimenticato, file delle prove cancellato | fallisce in entrambi i casi |
| 2.2 | `pnpm controlla`, anche due volte di fila e con `pnpm sito` acceso | passa |
| 2.2 | variabile non usata, tipo sbagliato | fallisce in entrambi i casi |
| 2.4 | porta 5173 occupata da un altro programma, poi dallo stesso sito | si ferma con i due messaggi scritti nel README |
| 2.4 | porta 4173 occupata da un programma che risponde 200, che risponde 404 o che non risponde | si ferma in circa 3 secondi con il messaggio scritto nel README |
| 2.4 | porta 4173 occupata da un sito di prova rimasto acceso, poi sospeso | come sopra |
| 2.4 | `lsof -i :5173` | mostra il programma e il suo `PID` |
| 2.4 | Ctrl+C in un terminale | la porta torna libera; compaiono le righe rosse che il README spiega |
| 2.4 | `pnpm prova:controlli` | 48 casi come previsto |

`pnpm prova:controlli` l'ho lanciato sul commit `eea4355`: da allora `controlli/` non è cambiato. Sul commit verificato lo ha ripetuto `Prodotto`, con lo stesso esito.

Altre prove: `pnpm audit` non trova vulnerabilità note; nel file delle versioni non c'è nessuna libreria vietata; una ricerca di segreti, email e percorsi personali nei file della change non trova niente.

**Task 2.3.** `Prodotto` è verde sul commit verificato. Nel suo registro ho letto che scarica Chromium con lo stesso comando del README e che la prova nel browser passa. Non ho lanciato io `playwright install`: qui il browser c'era già.

## Che cosa ho solo letto

- **`.github/workflows/`**: rispetto a `main` cambia solo `prodotto.yml`, con le due righe che installano Chromium. `procedura.yml` e `controlli/` sono uguali a `main`.
- **Commit**: il primo è vuoto, con `Apply: ready 0/6`, dopo la riga `Specifiche approvate:`. La correzione riapre i task 2.1 e 2.4, poi ha il suo commit vuoto con `Apply: ready 4/6` prima del codice. Ogni commit con codice chiude un solo task. Tutti hanno `Agente: implementatore-progetto`, come nel piano.
- **Skill**: l'implementatore dichiara di averle caricate con lo strumento Skill; me lo ha riferito il coordinatore per il primo lavoro. Per la correzione c'è solo la riga `Apply:`. Non posso dimostrarlo.
- **Design e proposta**: versioni, Oxlint, prove sul sito costruito, `strictPort`, un solo spazio di lavoro pnpm. Tutto corrisponde. Non ho trovato codice che la change non chieda.

**Limite.** Niente è stato provato su macOS o Windows. Il README indica `lsof` per macOS e Linux e non dà un comando per Windows.

## Problemi

Nessuno critico, nessuno medio, uno lieve.

1. **Lieve: la prova non vede gli errori che arrivano dopo il titolo.** Con un'eccezione dopo 500 millisecondi `pnpm controlla` passa. Per la pagina provvisoria basta; conta quando la pagina farà qualcosa dopo l'apertura. Dove: `web/prove/sito.spec.ts`, righe 13 e 14.

## Che cosa può provare l'autore in cinque minuti

1. In un clone pulito del ramo: `pnpm install`, poi `pnpm --filter web exec playwright install chromium`.
2. `pnpm sito`: apri l'indirizzo e leggi "Il sito funziona". In un altro terminale lancia ancora `pnpm sito`: deve fermarsi e dire perché.
3. Ferma il sito con Ctrl+C e lancia `pnpm controlla`: deve finire con `1 passed`.
4. Cambia la frase in `web/src/App.tsx` e rilancialo: deve fallire. Poi rimetti la frase.
