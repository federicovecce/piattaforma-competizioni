using Npgsql;

// Prepara le tabelle: applica, in ordine di nome, i file della cartella "Migrazioni" che mancano al database.
static class Migrazioni
{
    // Restituisce il codice con cui finisce il programma: 0 se è andato tutto bene, 1 se qualcosa non è riuscito.
    public static async Task<int> Applica(NpgsqlDataSource database)
    {
        var passo = "collegamento al database";
        try
        {
            await using var connessione = await database.OpenConnectionAsync();
            // Tutto avviene in una sola transazione: se non si arriva a CommitAsync, il database resta com'era.
            await using var transazione = await connessione.BeginTransactionAsync();

            // Questa tabella ricorda i file già applicati.
            passo = "tabella delle migrazioni";
            await using var preparazione = new NpgsqlCommand("create table if not exists migrazioni (nome text primary key)", connessione);
            await preparazione.ExecuteNonQueryAsync();

            var cartella = Path.Combine(AppContext.BaseDirectory, "Migrazioni");
            foreach (var file in Directory.GetFiles(cartella, "*.sql").Order(StringComparer.Ordinal))
            {
                var nome = Path.GetFileName(file);
                passo = nome;

                // Se il nome c'è già non si aggiunge nessuna riga, e il file si salta.
                await using var segna = new NpgsqlCommand("insert into migrazioni values ($1) on conflict do nothing", connessione);
                segna.Parameters.AddWithValue(nome);
                if (await segna.ExecuteNonQueryAsync() == 0) continue;

                await using var migrazione = new NpgsqlCommand(await File.ReadAllTextAsync(file), connessione);
                await migrazione.ExecuteNonQueryAsync();
                Console.WriteLine($"Migrazione applicata: {nome}");
            }

            await transazione.CommitAsync();
            return 0;
        }
        catch (Exception errore)
        {
            Console.Error.WriteLine($"Migrazioni non riuscite, niente è cambiato. {passo}: {errore.Message}");
            return 1;
        }
    }
}
