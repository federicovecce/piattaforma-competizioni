# I piani dei capitoli

Un file per capitolo, `capitolo-2.N.md`: dice in quali change è diviso il lavoro, chi scrive e chi verifica. Si approva insieme alle specifiche, prima del codice. Resta nel repository anche dopo lo squash. Il rapporto sul capitolo intero sta accanto, in `capitolo-2.N-verifica.md`.

La tabella ha questa forma, perché la legge un controllo automatico:

```text
| Change | Dipende da | Implementatore | Verificatore |
|---|---|---|---|
| `club-contratto` | nessuna | `implementatore-club-contratto` | `verificatore-club-contratto` |
| `club-servizio` | `club-contratto` | `implementatore-club-servizio` | `verificatore-club-servizio` |
| `club-pagina` | `club-contratto` | `implementatore-club-pagina` | `verificatore-club-pagina` |

Verificatore del capitolo: `verificatore-capitolo`

Specifiche approvate: <commit completo, dopo il sì dell'autore>
```

Le change senza dipendenze fra loro procedono insieme. Se non ce ne sono, serve una riga `Perché in sequenza: ` con il motivo. Le pull request degli agenti si elencano nel rapporto del capitolo, perché il piano approvato non cambia.
