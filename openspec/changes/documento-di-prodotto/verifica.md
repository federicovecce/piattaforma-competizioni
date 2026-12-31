Commit verificato: 42863e388525acee7bb4188b8c6a21e8adab596f
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica di `documento-di-prodotto`

Verificatore: `verificatore-documento`, che non ha scritto né la specifica né il documento. Clone aggiornato del ramo, senza modifiche locali. Skill `openspec-verify-change` caricata con lo strumento Skill. Il confronto è con proposta, design e task approvati al commit `90c45b8`.

| Dimensione | Esito |
|---|---|
| Completezza | 3 task su 3 chiusi; requisiti: non applicabile |
| Correttezza | non applicabile: nessun requisito e nessun esempio |
| Coerenza | le tre decisioni del design sono seguite; stile del repository rispettato |

Nessun problema critico, nessun avviso, quattro suggerimenti.

## Che cosa non si applica

- **Copertura dei requisiti e degli esempi:** `.openspec.yaml` ha `skip_specs: true` e `openspec status` dà le specifiche come `skipped`.
- **Test che fallisce rompendo il codice:** la change non ha codice né test. Al suo posto ho rotto sei copie del documento.
- **Prove dalla pagina, isolamento, database separabile:** la change non tocca l'applicazione.

## Provato

- `pnpm install --frozen-lockfile` e `pnpm controlla`: riescono, con 3 change valide su 3 e la prova del sito nel browser.
- `pnpm audit`: nessuna vulnerabilità nota.
- `wc -w docs/prodotto.md`: 614 parole, sotto il limite di 900.
- Due pagine: convertito in PDF, il documento ne occupa due.
- Un piccolo script, fuori dal repository, cerca i sei ruoli, i sei passi con chi agisce e che cosa ottiene, le frasi chiave delle regole, le sette esclusioni e il limite di parole. Il documento passa. Sei copie rotte falliscono tutte: senza il giudice, con un passo senza risultato, senza la regola sulla quota, con un'esclusione in meno, con una in più, troppo lunga.
- File cambiati rispetto a `capitolo/2.1`: `docs/prodotto.md`, le spunte di `tasks.md` e questo rapporto.
- `controlli/`, `CLAUDE.md`, `.claude/` e `.github/workflows/procedura.yml` sono uguali a `main`. `prodotto.yml` è diverso solo per l'installazione di Chromium, che viene da `progetto-del-sito`.
- Nel documento non ci sono trattini lunghi, email o percorsi personali.
- `controlla-change.mjs` sul commit verificato: segnala solo il rapporto precedente, non più valido. Firme, ripresa con `Apply: ready 2/3` e un task per commit sono a posto.
- Su GitHub, sul commit verificato, `Prodotto` è verde e comprende `pnpm prova:controlli`. In locale non l'ho rilanciato, perché `controlli/` non è cambiata.

## Solo letto

- **Regole.** Le sei regole della proposta ci sono tutte, con lo stesso significato, in sette punti numerati. C'è quella nuova su chi paga la quota (riga 49), e "quota" è spiegata.
- **Esclusioni.** Le sette voci (righe 57-63) sono quelle della proposta, nello stesso ordine e senza aggiunte.
- **Design.** Un solo file Markdown nel repository; una frase di presentazione in cima; tabelle per ruoli e percorso, regole numerate, elenco per le esclusioni.
- **Parole tecniche.** Non ho trovato parole tecniche senza spiegazione.
- **Frase per `prima-pagina`.** La riga 3 nomina federazioni sportive, atleti, gare e iscrizioni, come chiede quella specifica.

## Che cosa non posso dimostrare

Il caricamento di `openspec-apply-change` da parte dell'implementatore è una dichiarazione riferita da chi coordina. Il sì dell'autore alla specifica aggiornata lo leggo nel piano, ma non posso controllarne l'origine.

## Critici

Nessuno.

## Avvisi

Nessuno.

## Suggerimenti

1. **Il percorso non dice che il club può pagare** (`docs/prodotto.md`, righe 22 e 39). La regola 5 lo dice; il ruolo e la nota sotto il percorso parlano solo di iscrivere. Non si contraddicono, ma chi legge solo la tabella perde il punto.
2. **Il tutore non compare fra chi usa la piattaforma** (righe 15-24 e 51). Ogni persona ha un account e un ruolo, poi agisce il tutore, che non è fra i sei ruoli. Va chiarito entro la specifica del 2.7.
3. **Non si dice chi registra organizzatore di gara, responsabile di club e atleta** (righe 33-35). Al passo 2 si registrano solo club e giudici.
4. **I primi quattro commit dell'implementatore stanno in 13 secondi**, e i tre della ripresa in 5. L'ordine è giusto, ma gli orari non provano che il testo sia stato scritto dopo l'avvio e un task alla volta.

## Che cosa può guardare l'autore in cinque minuti

1. Leggi `docs/prodotto.md`, righe 45-51: le regole devono dire ciò che hai deciso, compresa la quota.
2. Leggi le righe 57-63: sono le sette esclusioni che hai approvato.
3. Decidi se chiarire i suggerimenti 1, 2 e 3 adesso o nella specifica del capitolo che li tocca.
