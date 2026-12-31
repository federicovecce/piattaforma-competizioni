Commit verificato: eea435524d4f5de9304afc42a9452c602c65aa87
Problemi critici: 0
Controlli non eseguiti: 1

# Verifica di `progetto-del-sito`

Verificatore: `verificatore-progetto`, che non ha scritto né la change né il codice. Prove fatte il 31/12/2026 in un clone pulito, su Linux, con Node.js 22.24.0, pnpm 10.28.0 e il Chromium di Playwright 1.63.0 già presente.

## Controllo non eseguito

Il task 2.4 chiede che i comandi scritti nel README funzionino. `netstat -ano | findstr :5173` è un comando per Windows e qui non c'è un computer Windows: l'ho solo letto. Lo può provare chi ha Windows, oppure l'autore decide se questa prova serve. Nemmeno macOS è stato provato, ma lì il comando è lo stesso di Linux.

## Esito della skill `openspec-verify-change`

| Dimensione | Esito |
|---|---|
| Completezza | 6 task su 6 spuntati; per il 2.4 manca la prova del comando per Windows |
| Correttezza | Non applicabile: nessun requisito |
| Coerenza | Decisioni del design rispettate |

**Non applicabili**, perché la change ha `skip_specs: true` e lo stato di `specs` è `skipped`: copertura delle specifiche, corrispondenza fra requisiti e codice, copertura degli scenari. Il confronto è con proposta, design e verifiche scritte nei task. Non si applicano nemmeno database separabile e isolamento fra federazioni: non ci sono dati né servizi.

## Che cosa ho provato

| Task | Prova | Esito |
|---|---|---|
| 1.1 | `pnpm install` e `pnpm --filter web build` dalla radice | riescono |
| 1.2 | `pnpm sito`, poi la pagina aperta in Chromium | stampa `http://localhost:5173/`, si legge "Il sito funziona", nessun errore nella console |
| 1.2 | testo cambiato con il sito acceso | la pagina mostra quello nuovo |
| 2.1 | prova con la frase giusta, poi cambiata, poi senza niente nella pagina | passa, fallisce, fallisce |
| 2.1 | `console.error` ed eccezione all'avvio | fallisce in entrambi i casi |
| 2.1 | `test.only` dimenticato, file delle prove cancellato | fallisce in entrambi i casi |
| 2.2 | `pnpm controlla`, anche due volte di fila e con `pnpm sito` acceso | passa |
| 2.2 | variabile non usata, tipo sbagliato | fallisce in entrambi i casi |
| 2.4 | porta 5173 occupata da un altro programma, poi dallo stesso sito | si ferma con i due messaggi scritti nel README |
| 2.4 | porta 4173 occupata da un programma che risponde 200, poi 404 | si ferma e dice che la porta è occupata |
| 2.4 | porta 4173 occupata da un programma che non risponde | **resta in attesa**, vedi il problema 1 |
| 2.4 | `lsof -i :5173` | mostra il programma e il suo `PID` |
| 2.4 | Ctrl+C in un terminale, chiusura forzata e nuovo avvio | la porta torna libera, il sito riparte |
| 2.4 | `pnpm prova:controlli` | 48 casi come previsto, in circa sei minuti |

Altre prove: `pnpm audit` non trova vulnerabilità note; nel file delle versioni non c'è nessuna libreria vietata; una ricerca di segreti, email e percorsi personali nei file della change non trova niente.

**Task 2.3.** `Prodotto` è verde sul commit verificato. Nel suo registro ho letto che scarica Chromium con lo stesso comando del README, che la prova nel browser passa e che i 48 casi passano. Non ho lanciato io `playwright install`: qui il browser c'era già.

## Che cosa ho solo letto

- **`.github/workflows/`**: rispetto a `main` cambia solo `prodotto.yml`, con le due righe che installano Chromium. `procedura.yml` e `controlli/` sono uguali a `main`.
- **Commit**: il primo è vuoto, con `Apply: ready 0/6`, dopo la riga `Specifiche approvate:`. Seguono sei commit, uno per task, tutti con `Agente: implementatore-progetto`, come nel piano.
- **Skill**: l'implementatore dichiara di averle caricate con lo strumento Skill, me lo ha riferito il coordinatore. Non posso dimostrarlo.
- **Design e proposta**: versioni, Oxlint, prove sul sito costruito, `strictPort`, un solo spazio di lavoro pnpm. Tutto corrisponde. Non ho trovato codice che la change non chieda.

## Problemi

### Critici

Nessuno.

### Medi

1. **`pnpm controlla` può restare fermo senza dire niente.** Se sulla porta 4173 c'è un programma che accetta la connessione ma non risponde, Playwright aspetta: dopo 240 secondi l'ho interrotto io. Il README (riga 53) promette invece che il comando si ferma e lo dice. È un caso raro, ma il lettore non avrebbe indizi. Dove: `web/playwright.config.ts`, riga 12 (`url`). Da valutare `port` al posto di `url`, che non ho provato, oppure una frase nel README.

### Lievi

2. **La prova non vede gli errori che arrivano dopo il titolo.** Con un'eccezione dopo 500 millisecondi `pnpm controlla` passa. Per la pagina provvisoria basta; conta quando la pagina farà qualcosa dopo l'apertura. Dove: `web/prove/sito.spec.ts`, righe 13 e 14.
3. **Ctrl+C lascia righe rosse di errore** (`ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL`, `ELIFECYCLE`). Il sito si ferma bene, ma chi impara può pensare a un guasto. Dove: `README.md`, riga 39: basterebbe dire che è normale.

## Che cosa può provare l'autore in cinque minuti

1. In un clone pulito del ramo: `pnpm install`, poi `pnpm --filter web exec playwright install chromium`.
2. `pnpm sito`: apri l'indirizzo e leggi "Il sito funziona". In un altro terminale lancia ancora `pnpm sito`: deve fermarsi e dire perché.
3. Ferma il sito con Ctrl+C e lancia `pnpm controlla`: deve finire con `1 passed`.
4. Cambia la frase in `web/src/App.tsx` e rilancialo: deve fallire. Poi rimetti la frase.
5. Se hai Windows, con il sito acceso prova `netstat -ano | findstr :5173`: è il controllo che manca.
