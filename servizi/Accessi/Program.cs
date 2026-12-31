var builder = WebApplication.CreateBuilder(args);

// La stringa di connessione dice in quale database lavorare. Arriva dalla configurazione, mai dal codice.
var collegamento = builder.Configuration.GetConnectionString("Accessi");
if (string.IsNullOrWhiteSpace(collegamento))
    throw new InvalidOperationException("Manca ConnectionStrings:Accessi, la stringa di connessione al database.");

var app = builder.Build();

app.Run();
