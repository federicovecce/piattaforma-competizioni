# Piano del capitolo 2.1: il prodotto e la prima pagina

| Change | Dipende da | Implementatore | Verificatore |
|---|---|---|---|
| `documento-di-prodotto` | nessuna | `implementatore-documento` | `verificatore-documento` |
| `progetto-del-sito` | nessuna | `implementatore-progetto` | `verificatore-progetto` |
| `prima-pagina` | `documento-di-prodotto`, `progetto-del-sito` | `implementatore-pagina` | `verificatore-pagina` |

Verificatore del capitolo: `verificatore-capitolo`

## Che cosa procede insieme

`documento-di-prodotto` e `progetto-del-sito` partono insieme: il primo tocca solo `docs/prodotto.md`, il secondo il progetto React e i comandi. `prima-pagina` aspetta entrambe, perché usa il progetto e prende la frase dal documento.

Specifiche approvate: d40ac272957ff5e4a962e7e469c7f2966c712886
Specifiche approvate: 90c45b8786618a9f79cf8d63a336cd1e96d97172
Specifiche approvate: 9919ae0af0c6360fa54ec5efd1062977eed34ebd
