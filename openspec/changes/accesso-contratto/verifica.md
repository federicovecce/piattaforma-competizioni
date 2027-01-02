Commit verificato: bf3912e0f806f5fc392c1f2b698a09c7d00cf622
Problemi critici: 0
Controlli non eseguiti: 0

# Verifica di `accesso-contratto`

Fatta da `verificatore-contratto`, che non ha scritto questa change, in un clone pulito del ramo. Le rotture descritte qui sotto sono state fatte solo in quella copia e poi annullate.

| Aspetto | Esito |
|---|---|
| Completezza | 3 task su 3, 2 requisiti su 2 |
| Correttezza | 8 esempi della specifica su 8, ognuno con la sua prova |
| Coerenza | le decisioni di `design.md` sono rispettate |

## Esempi provati

Ho aperto `contratti/accesso.json` e confrontato ogni esempio con la specifica e con la tabella di `design.md`. Per i casi rifiutati ho rovinato il contratto e lanciato davvero `pnpm controlla`.

| Esempio della specifica | Che cosa ho visto |
|---|---|
| Chi è entrato | `GET /api/accessi/sessione`, 200, `persona` con `nome` e l'elenco `ruoli` |
| Nessuno è entrato | la stessa richiesta, 200, `persona` uguale a `null` |
| Entrata e uscita | `GET /api/accessi/entra?ritorno=/federazioni`, `POST /api/accessi/esci`, e `/accesso-non-riuscito` se l'entrata non riesce |
| Manca un esempio dell'accesso | tolto `ruolo-mancante`: il comando esce con 1 e scrive `ruolo-mancante: manca l'esempio` |
| Accesso mancante | 401, "Per continuare devi entrare." |
| Ruolo mancante | 403, "Solo il Super-Admin può farlo." |
| Richiesta da un altro sito | 403, "La richiesta non arriva dal nostro sito." |
| Rifiuto scritto in un altro modo | `altro-sito` senza `title`: esce con 1 e scrive `altro-sito: manca una frase in "title"`. `accesso-mancante` con `status` 400: esce con 1 e scrive `accesso-mancante: "status" è diverso dal codice 401` |

## Le prove proteggono davvero

Ho fatto 55 rotture, una alla volta, lanciando ogni volta le prove dei due contratti:

- **47 nel contratto**, tutte viste: ogni esempio tolto, con un altro codice o un altro percorso; ogni rifiuto senza `title`, con un `title` di soli spazi, con un altro `status` o con `errors`; `ruoli` scritto come testo; `destinazione` tolta o cambiata; un errore senza `title` aggiunto dopo.
- **8 in `web/prove/contratto.ts`**, 7 viste. Quella non vista è il primo problema qui sotto.

Lo spostamento dei controlli non li ha cambiati: le prove delle federazioni sono identiche a prima, riga per riga. Nelle funzioni spostate cambiano solo il nome, `export` e l'elenco degli esempi, che ora è un parametro.

## Controlli

- `pnpm controlla` sul commit intatto: uscita 0, con 51 prove del sito e 38 sulla piattaforma avviata davvero.
- `Prodotto` su GitHub: verde. `Procedura`: rosso solo perché mancava questo rapporto. Lo stesso programma, preso da `main` e lanciato in locale, dà quell'unico motivo.
- Procedura: il commit `e0cea8d`, con `Apply: ready 0/3`, è vuoto, viene dopo il sì registrato in `c8b0da2` e prima del primo file. I tre commit di lavoro chiudono un task ciascuno e sono firmati da `implementatore-contratto`.
- L'implementatore **dichiara** di aver caricato `parte2-esecuzione` e `openspec-apply-change` con lo strumento `skill`, la seconda prima di toccare i file. È una dichiarazione riferita dal coordinatore: non posso provarla.
- Librerie: nessuna nuova. `pnpm audit` e `dotnet list package --vulnerable --include-transitive`, su `servizi/Accessi` e `servizi/Accessi.Prove`, non trovano vulnerabilità note.
- Nessun segreto nelle righe aggiunte. `.github/`, `controlli/`, `.claude/` e `CLAUDE.md` sono uguali a `main`.
- Non c'è codice che nessun requisito chiede.

**Non si applicano a questa change**, e non li conto come provati: esempi dalla pagina, tastiera, schermo piccolo e lettore di schermo (nessuna pagina cambia); permessi, altra federazione e servizio spento (il contratto descrive i rifiuti, li realizzano le change seguenti); database separabile e isolamento (nessuna tabella e nessuna query).

## Problemi

Nessuno critico e nessuno che impedisca di unire. Due suggerimenti:

1. **`web/prove/contratto.ts:19`**: se si toglie la riga che pretende `richiesta` nei `POST`, nessuna prova fallisce. La lacuna c'era già nelle prove delle federazioni. Oggi il contratto dell'accesso è protetto lo stesso, perché "Entrata e uscita", "Ruolo mancante" e "Richiesta da un altro sito" confrontano l'esempio intero. Basterebbe una copia rovinata in più, senza `richiesta`.
2. **`web/prove/contratto.ts:4`**: il tipo `Esempio` non conosce `destinazione`, che è in `contratti/accesso.json:31`. Chi scriverà `contratto['entrata-non-riuscita'].destinazione` avrà un errore di TypeScript: l'ho provato. Si può aggiungere `destinazione?: string` quando servirà.

## Che cosa può provare l'autore in cinque minuti

1. Apri `contratti/accesso.json` e leggi i nove esempi: le frasi dei tre rifiuti sono quelle che vedrà chi usa il sito.
2. Cancella l'esempio `ruolo-mancante` e lancia `pnpm controlla`: si ferma e lo nomina.
3. Annulla la modifica con `git checkout -- contratti/accesso.json`.
