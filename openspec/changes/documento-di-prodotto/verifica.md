Commit verificato: 2cc2891a530eb062d8d156c68ad3b7fa2deca2d7
Problemi critici: 0
Controlli non eseguiti: 1

# Verifica di `documento-di-prodotto`

Verificatore: `verificatore-documento`, che non ha scritto né la proposta né il documento. Clone pulito del ramo. Skill caricate con lo strumento Skill: `parte2-verifica` e `openspec-verify-change`.

| Dimensione | Esito |
|---|---|
| Completezza | 3 task su 3 chiusi; requisiti: non applicabile |
| Correttezza | non applicabile: nessun requisito e nessun esempio |
| Coerenza | aderenza al design: non verificata (manca `design.md`); stile del repository: rispettato |

Nessun problema critico nei controlli eseguiti. Un avviso e quattro suggerimenti.

## Il controllo non eseguito

**Aderenza al design.** La change non ha `design.md`. In questo caso `openspec-verify-change` chiede di scrivere "non verificata"; "non applicabile" vale solo se `openspec status` dà l'artefatto come saltato, e qui lo dà come `ready`. Per questo il numero è 1 e non 0.

Non sembra una mancanza della change: le istruzioni di OpenSpec dicono di creare `design.md` solo se serve (più servizi, dipendenze nuove, sicurezza, scelte tecniche ambigue), e qui non ne vedo il motivo. Il controllo `Procedura` però accetta solo 0, quindi resta rosso. Come trattare questo caso lo decide l'autore.

## Che cosa non si applica

- **Copertura dei requisiti e degli esempi:** `.openspec.yaml` ha `skip_specs: true` e `openspec status` dà le specifiche come `skipped`.
- **Test che fallisce rompendo il codice:** la change non ha codice né test. Al suo posto ho rotto quattro copie del documento, come scritto più avanti.
- **Avvio dell'applicazione, isolamento, database separabile:** nel ramo non c'è ancora un'applicazione.

## Provato

- `pnpm install --frozen-lockfile` e `pnpm controlla`: riescono, 3 change valide su 3.
- `pnpm prova:controlli`: 48 casi come previsto.
- `pnpm audit`: nessuna vulnerabilità nota.
- `wc -w docs/prodotto.md`: 608 parole, sotto il limite di 900.
- Due pagine: convertito in PDF, formato Letter, il documento ne occupa due.
- Un piccolo script, fuori dal repository, cerca i sei ruoli, i sei passi con chi agisce e che cosa ottiene, otto frasi chiave delle regole e il limite di parole. Il documento passa. Quattro copie rotte falliscono tutte: senza il giudice, con un passo senza risultato, senza la regola sul tutore, con il testo raddoppiato.
- File cambiati rispetto a `capitolo/2.1`: solo `docs/prodotto.md` e le spunte di `tasks.md`. `.github/`, `controlli/`, `CLAUDE.md` e `.claude/` sono uguali a `main`.
- Nel documento non ci sono trattini lunghi, email o percorsi personali.
- `controlla-change.mjs`, prima di questo rapporto: segnala solo la verifica mancante. Quindi firme, ordine dei commit e un task per commit sono a posto.
- Su GitHub, sul commit verificato: `Prodotto` verde, `Procedura` rosso.

## Solo letto

- **Regole.** Le cinque regole della proposta ci sono tutte, con lo stesso significato, divise in sei punti.
- **Parole tecniche.** Account, ruolo, federazione e tutore sono spiegati. Non ho trovato parole tecniche senza spiegazione.
- **Frase per `prima-pagina`.** La riga 3 nomina federazioni sportive, atleti, gare e iscrizioni, come chiede quella specifica.
- **Skill dell'implementatore.** Il caricamento di `openspec-apply-change` è una dichiarazione riferita da chi coordina: non posso provarlo.

## Critici

Nessuno.

## Avvisi

1. **Le sette esclusioni non sono nella proposta approvata** (`docs/prodotto.md`, righe 56-62). La proposta chiede la sezione, ma non ne elenca le voci: le ha scelte l'implementatore, e la pull request lo dice. Sono decisioni di prodotto, e il documento le presenta come già prese. Serve la conferma dell'autore, voce per voce.

## Suggerimenti

1. **Il tutore non compare fra chi usa la piattaforma** (righe 15-24 e 50). Il documento dice che ogni persona ha un account e un ruolo, poi fa agire il tutore, che non è fra i sei ruoli. Chi scriverà il 2.7 dovrà indovinare come entra. I sei ruoli sono quelli della proposta: per aggiungere una frase si passa da lì.
2. **Nessuno registra l'organizzatore di gara** (righe 33-34). Al passo 2 l'amministratore registra club e giudici; al passo 3 l'organizzatore agisce senza che si dica chi lo ha aggiunto. Lo stesso vale per il responsabile di club e per l'atleta.
3. **Non si dice chi paga quando iscrive il club** (righe 22, 39 e 48). La proposta non lo decide: va chiarito prima del 2.10.
4. **I quattro commit dell'implementatore stanno in 13 secondi** (17:41:42, 17:41:42, 17:41:54, 17:41:55). L'ordine è giusto, ma gli orari fanno pensare che il testo fosse già pronto al commit di avvio. Non provano che si sia lavorato un task alla volta.

## Che cosa può guardare l'autore in cinque minuti

1. Leggi `docs/prodotto.md`, righe 52-62, e conferma o togli ognuna delle sette esclusioni.
2. Leggi le sei regole, righe 45-50, e controlla che dicano ciò che hai deciso.
3. Decidi se i suggerimenti 1, 2 e 3 vanno chiariti adesso o nella specifica del capitolo che li tocca.
4. Decidi come contare l'aderenza al design quando `design.md` non serve.
