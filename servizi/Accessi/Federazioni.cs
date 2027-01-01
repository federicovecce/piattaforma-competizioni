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
}

// Una federazione salvata. L'indirizzo è il suo nome breve, che farà parte dell'indirizzo del suo sito.
record Federazione(long Id, string Nome, string Indirizzo);
