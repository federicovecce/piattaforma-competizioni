# Piattaforma competizioni

Una piattaforma web per federazioni sportive: atleti e club, gare, iscrizioni, pagamenti e classifiche. Più federazioni usano la stessa piattaforma senza vedere i dati delle altre.

È il caso di studio della Parte 2 di *Da 0 a Enterprise con l'AI*. Il lettore la costruisce un capitolo alla volta.

## Dove siamo

**Punto di partenza del capitolo 2.1.** Qui ci sono solo le regole di lavoro, OpenSpec e i controlli sulle pull request. L'applicazione non è ancora cominciata.

## Che cosa contiene

| Cartella | A che cosa serve |
|---|---|
| `CLAUDE.md` | le regole per Claude Code |
| `.claude/`, `.agents/` | i due ruoli degli agenti e le skill ufficiali di OpenSpec |
| `openspec/` | le specifiche: prima le proposte, poi quelle realizzate |
| `docs/piani/` | come si divide ogni capitolo fra gli agenti |
| `controlli/` | il programma che blocca le pull request fuori dalle regole, con le sue prove |

## Per cominciare

Servono Git, Node.js 22.20 o successivo e pnpm.

```bash
pnpm install
pnpm controlla
```

L'ultima riga deve dire che tutte le prove sono andate come previsto.

## Licenza

GPL v3, nel file `LICENSE`.
