# Design

## Context

Il repository ha già pnpm, Node.js 22.20 o successivo e il comando `pnpm controlla`. La motivazione è in `proposal.md`.

Prima di scrivere questo documento la combinazione è stata provata in una cartella temporanea fuori dal repository: Vite 8.4.6, React 19.3.1, TypeScript 7.1.2, Oxlint 1.98 e Playwright 1.63.0 costruiscono e provano una pagina senza errori.

## Goals / Non-Goals

**Goals:**

- Un progetto che chi impara riconosce: quello che Vite crea da solo, con meno file possibile in più.
- Un solo comando per controllare tutto, uguale sul proprio computer e su GitHub.

**Non-Goals:**

- Preparare la struttura per le aree future: ogni capitolo aggiunge la sua.

## Decisions

- **Si parte dal modello `react-ts` di Vite** (`pnpm create vite`), togliendo immagini e stili dimostrativi. Alternativa: scrivere i file a mano, che dà più controllo ma più errori da spiegare.
- **Oxlint per lo stile del codice, al posto di ESLint.** È quello che il modello di Vite include già. ESLint con TypeScript richiede `typescript-eslint`, che al 31/12/2026 accetta TypeScript solo prima della 6.1: con ESLint bisognerebbe restare su una versione vecchia di TypeScript.
- **Playwright per le prove, senza una seconda libreria di test.** Prova il sito come una persona, su un browser vero. Per una pagina basta.
- **Playwright fissato alla 1.63.0**, la versione il cui browser è già presente nell'ambiente cloud. Altrove il browser si scarica con `pnpm --filter web exec playwright install chromium`.
- **Le prove girano sul sito costruito** (`vite preview`), non su quello di sviluppo: si prova ciò che si pubblicherà.
- **`web/` è un pacchetto dello stesso spazio di lavoro pnpm.** Una sola installazione dalla radice.

## Risks / Trade-offs

- [La porta 4173 è già occupata sul computer di chi legge] → Vite si ferma con un messaggio chiaro invece di cambiare porta (`strictPort`), e il README dice che cosa fare.
- [Scaricare il browser rallenta il controllo su GitHub] → si installa solo Chromium.
