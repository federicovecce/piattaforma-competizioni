using Npgsql;

var builder = WebApplication.CreateBuilder(args);

// La stringa di connessione dice in quale database lavorare. Arriva dalla configurazione, mai dal codice.
// Se manca o è scritta male il servizio si ferma qui. Creare il collegamento non apre ancora una connessione.
NpgsqlDataSource database;
try
{
    database = NpgsqlDataSource.Create(builder.Configuration.GetConnectionString("Accessi") ?? "");
}
catch (Exception)
{
    // L'errore originale può contenere un pezzo della password: non si ripete.
    throw new InvalidOperationException("ConnectionStrings:Accessi, la stringa di connessione al database, manca o è scritta male.");
}

// "dotnet Accessi.dll migra" prepara le tabelle e finisce, senza accendere il servizio.
if (args is ["migra"]) return await Migrazioni.Applica(database);

var app = builder.Build();

app.MapGet("/api/accessi/stato", async () =>
{
    try
    {
        // La richiesta più piccola possibile. Dopo 2 secondi senza risposta WaitAsync smette di aspettare.
        var richiesta = database.CreateCommand("select 1");
        await richiesta.ExecuteScalarAsync().WaitAsync(TimeSpan.FromSeconds(2));
        return new Stato("funziona", "funziona");
    }
    catch (Exception errore)
    {
        // Il motivo resta nel registro del servizio: chi chiede lo stato non deve vederlo.
        app.Logger.LogError("Il database non risponde: {Motivo}", errore.Message);
        return new Stato("funziona", "non risponde");
    }
});

app.MapGet("/api/accessi/federazioni", () => Federazioni.Elenco(database));
app.MapPost("/api/accessi/federazioni", (NuovaFederazione nuova) => Federazioni.Crea(nuova, database));

app.Run();
return 0;

// ASP.NET Core la trasforma in {"servizio":"...","database":"..."}.
record Stato(string Servizio, string Database);
