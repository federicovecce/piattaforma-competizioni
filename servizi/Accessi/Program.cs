using Npgsql;

var builder = WebApplication.CreateBuilder(args);

// La stringa di connessione dice in quale database lavorare. Arriva dalla configurazione, mai dal codice.
var collegamento = builder.Configuration.GetConnectionString("Accessi");
if (string.IsNullOrWhiteSpace(collegamento))
    throw new InvalidOperationException("Manca ConnectionStrings:Accessi, la stringa di connessione al database.");

// Tiene pronte le connessioni al database e le riapre quando serve. Creandolo non si collega ancora.
builder.Services.AddSingleton(_ => NpgsqlDataSource.Create(collegamento));

var app = builder.Build();

app.MapGet("/api/accessi/stato", async (NpgsqlDataSource database) =>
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

app.Run();

// ASP.NET Core la trasforma in {"servizio":"...","database":"..."}.
record Stato(string Servizio, string Database);
