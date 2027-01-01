using System.Text.RegularExpressions;
using Npgsql;

// Le operazioni sulle federazioni. Ognuna si legge dall'alto in basso, dalla richiesta alla risposta.
static class Federazioni
{
    public static async Task<IResult> Elenco(NpgsqlDataSource database)
    {
        // A parità di nome viene prima la più vecchia.
        await using var richiesta = database.CreateCommand("select id, nome, indirizzo from federazioni order by nome, id");
        await using var righe = await richiesta.ExecuteReaderAsync();
        var elenco = new List<Federazione>();
        while (await righe.ReadAsync())
        {
            elenco.Add(new Federazione(righe.GetInt64(0), righe.GetString(1), righe.GetString(2)));
        }
        return Results.Ok(elenco);
    }

    public static IResult Crea(NuovaFederazione nuova)
    {
        var nome = (nuova.Nome ?? "").Trim();
        var indirizzo = (nuova.Indirizzo ?? "").Trim().ToLowerInvariant();

        // Si controllano tutti i campi prima di rispondere, così chi scrive li corregge insieme.
        var errori = new Dictionary<string, string[]>();
        if (nome == "") errori["nome"] = ["Scrivi il nome della federazione."];
        else if (nome.Length > 100) errori["nome"] = ["Il nome può avere al massimo 100 caratteri."];
        if (indirizzo == "") errori["indirizzo"] = ["Scrivi l'indirizzo web."];
        // Una lettera, poi da 1 a 28 caratteri ammessi, poi una lettera o un numero: in tutto da 3 a 30.
        else if (!Regex.IsMatch(indirizzo, "^[a-z][a-z0-9-]{1,28}[a-z0-9]$"))
            errori["indirizzo"] = ["Usa da 3 a 30 caratteri: lettere senza accenti, numeri e trattini. Comincia con una lettera e non finire con un trattino."];
        if (errori.Count > 0) return CampiSbagliati(StatusCodes.Status400BadRequest, errori);

        return Results.StatusCode(StatusCodes.Status501NotImplemented);
    }

    static IResult CampiSbagliati(int codice, Dictionary<string, string[]> errori) =>
        Results.ValidationProblem(errori, statusCode: codice, title: "Controlla i campi indicati.");
}

// Ciò che arriva con la richiesta. Il punto interrogativo: un campo può mancare.
record NuovaFederazione(string? Nome, string? Indirizzo);

// Una federazione salvata. L'indirizzo è il suo nome breve, che farà parte dell'indirizzo del suo sito.
record Federazione(long Id, string Nome, string Indirizzo);
