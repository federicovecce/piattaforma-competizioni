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

// Una richiesta che ASP.NET Core non capisce diventa un errore come gli altri, e riceve la risposta qui sotto.
builder.Services.Configure<RouteHandlerOptions>(opzioni => opzioni.ThrowOnBadRequest = true);

Accesso.Prepara(builder);

var app = builder.Build();

// Ogni richiesta passa di qui. Se qualcosa non riesce, la risposta è un errore del contratto, senza dettagli tecnici.
app.Use(async (contesto, prosegui) =>
{
    try
    {
        await prosegui(contesto);
        // Se la richiesta dichiara di non essere JSON, ASP.NET Core risponde 415 (tipo non previsto) senza un errore da intercettare.
        if (contesto.Response.StatusCode == 415) throw new BadHttpRequestException("La richiesta non è JSON.");
    }
    catch (BadHttpRequestException)
    {
        await Results.Problem(statusCode: 400, title: "La richiesta non è scritta nel modo previsto.").ExecuteAsync(contesto);
    }
    catch (Exception errore)
    {
        app.Logger.LogError("Il servizio non riesce a usare i suoi dati: {Motivo}", errore.Message);
        await Results.Problem(statusCode: 503, title: "Il servizio non riesce a usare i suoi dati. Riprova fra poco.").ExecuteAsync(contesto);
    }
});

app.Use(Accesso.RifiutaAltriSiti);

// Riconosce chi è già entrato e riceve le persone che tornano da Keycloak.
app.UseAuthentication();

app.MapGet("/api/accessi/entra", Accesso.Entra);
app.MapPost("/api/accessi/esci", Accesso.Esci);
app.MapGet("/api/accessi/sessione", Accesso.ChiSono);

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

app.MapGet("/api/accessi/federazioni", () => ConLimite(limite => Federazioni.Elenco(database, limite)));
app.MapPost("/api/accessi/federazioni", (NuovaFederazione nuova) => ConLimite(limite => Federazioni.Crea(nuova, database, limite)));

app.Run();
return 0;

// Dà 2 secondi a un'operazione, poi annulla ciò che il database sta facendo per lei.
static async Task<IResult> ConLimite(Func<CancellationToken, Task<IResult>> operazione)
{
    using var limite = new CancellationTokenSource(TimeSpan.FromSeconds(2));
    try
    {
        // Un database bloccato non conferma nemmeno l'annullamento: dopo un altro mezzo secondo WaitAsync smette di aspettare.
        return await operazione(limite.Token).WaitAsync(TimeSpan.FromSeconds(2.5));
    }
    catch (Exception errore) when (errore is OperationCanceledException or TimeoutException)
    {
        throw new TimeoutException("il database non ha risposto entro 2 secondi.");
    }
}

// ASP.NET Core la trasforma in {"servizio":"...","database":"..."}.
record Stato(string Servizio, string Database);
