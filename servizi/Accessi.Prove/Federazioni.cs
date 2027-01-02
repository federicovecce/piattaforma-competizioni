using System.Diagnostics;
using System.Net;
using System.Net.Http.Json;
using System.Net.Sockets;
using System.Text;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Logging;
using Xunit;

// Gli esempi della specifica "federazioni" che non hanno bisogno di un database acceso, con lo stesso nome.
// Gli altri sono in web/prove-insieme/federazioni-servizio.spec.ts.
public class Federazioni
{
    const string Indirizzo = "/api/accessi/federazioni";

    // Le richieste e le risposte attese si leggono dal contratto, non si riscrivono qui.
    // Le prove girano in servizi/Accessi.Prove/bin/Debug/net10.0: la radice è cinque cartelle più su.
    static readonly JsonNode Contratto = JsonNode.Parse(
        File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "../../../../../contratti/federazioni.json")))!;

    [Fact(DisplayName = "Campi mancanti")]
    public async Task CampiMancanti()
    {
        var esempio = Contratto["campi-mancanti"]!;

        await ControllaRisposta(esempio, await Crea(esempio["richiesta"]!));
        // Un campo può anche non esserci per niente.
        await ControllaRisposta(esempio, await Crea(new JsonObject()));
    }

    [Theory(DisplayName = "Solo spazi")]
    [InlineData("   ", "nuoto", "nome")]
    [InlineData("Federazione Nuoto", "   ", "indirizzo")]
    public async Task SoloSpazi(string nome, string indirizzo, string campo)
    {
        var errori = await ErroriDi(nome, indirizzo);

        // Lo stesso messaggio di un campo mancante, e solo per quel campo.
        var atteso = new JsonObject { [campo] = Contratto["campi-mancanti"]!["risposta"]!["errors"]![campo]!.DeepClone() };
        Assert.Equal(atteso.ToJsonString(), errori.ToJsonString());
    }

    [Fact(DisplayName = "Campi sbagliati")]
    public async Task CampiSbagliati()
    {
        var esempio = Contratto["campi-sbagliati"]!;
        Assert.Equal(101, esempio["richiesta"]!["nome"]!.GetValue<string>().Length);

        await ControllaRisposta(esempio, await Crea(esempio["richiesta"]!));
    }

    [Theory(DisplayName = "Indirizzo scritto male")]
    [InlineData("ab")]
    [InlineData("1nuoto")]
    [InlineData("-nuoto")]
    [InlineData("nuoto-")]
    [InlineData("città")]
    [InlineData("nuoto.it")]
    // 31 caratteri.
    [InlineData("abcdefghijklmnopqrstuvwxyz12345")]
    public async Task IndirizzoScrittoMale(string indirizzo)
    {
        var errori = await ErroriDi("Federazione Nuoto", indirizzo);

        var atteso = new JsonObject { ["indirizzo"] = Contratto["campi-sbagliati"]!["risposta"]!["errors"]!["indirizzo"]!.DeepClone() };
        Assert.Equal(atteso.ToJsonString(), errori.ToJsonString());
    }

    [Theory(DisplayName = "Richiesta incomprensibile")]
    // Non è JSON.
    [InlineData("nome: Federazione Nuoto", "application/json")]
    [InlineData("nome: Federazione Nuoto", "text/plain")]
    [InlineData("", "application/json")]
    [InlineData("null", "application/json")]
    // Un numero al posto del nome: il testo è quello dell'esempio.
    [InlineData(null, "application/json")]
    public async Task RichiestaIncomprensibile(string? testo, string tipo)
    {
        var esempio = Contratto["richiesta-incomprensibile"]!;
        using var servizio = Avvia(SenzaDatabase);

        var contenuto = new StringContent(testo ?? esempio["richiesta"]!.ToJsonString(), Encoding.UTF8, tipo);
        var risposta = await servizio.CreateClient().PostAsync(Indirizzo, contenuto, TestContext.Current.CancellationToken);

        await ControllaRisposta(esempio, risposta);
    }

    [Theory(DisplayName = "Database spento")]
    [InlineData("GET")]
    [InlineData("POST")]
    public Task DatabaseSpento(string metodo) => ControllaGuasto(metodo, 1);

    [Theory(DisplayName = "Database spento: accetta la connessione ma non risponde")]
    [InlineData("GET")]
    [InlineData("POST")]
    public async Task DatabaseBloccato(string metodo)
    {
        using var muto = new TcpListener(IPAddress.Loopback, 0);
        muto.Start();

        await ControllaGuasto(metodo, ((IPEndPoint)muto.LocalEndpoint).Port);
    }

    static async Task ControllaGuasto(string metodo, int porta)
    {
        var esempio = Contratto["dati-non-raggiungibili"]!;
        var registro = new RegistroDiProva();
        using var servizio = Avvia($"Host=127.0.0.1;Port={porta};Username=utente-di-prova;Password=password-di-prova", registro);
        var client = servizio.CreateClient();
        var richiesta = new HttpRequestMessage(new HttpMethod(metodo), Indirizzo);
        if (metodo == "POST") richiesta.Content = JsonContent.Create(esempio["richiesta"]);
        var orologio = Stopwatch.StartNew();

        var risposta = await client.SendAsync(richiesta, TestContext.Current.CancellationToken);

        Assert.True(orologio.Elapsed < TimeSpan.FromSeconds(3), $"Ha risposto dopo {orologio.Elapsed}.");
        // La risposta è esattamente quella del contratto: non c'è posto per i dettagli tecnici.
        await ControllaRisposta(esempio, risposta);
        Assert.Contains(registro.Righe, riga => riga.Contains("Il servizio non riesce a usare i suoi dati: "));
        Assert.DoesNotContain(registro.Righe, riga => riga.Contains("password-di-prova"));
    }

    // Sulla porta 1 non c'è nessun database: la connessione è rifiutata.
    const string SenzaDatabase = "Host=127.0.0.1;Port=1";

    static WebApplicationFactory<Program> Avvia(string collegamento, RegistroDiProva? registro = null) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(impostazioni =>
        {
            // Come nel container. Nelle prove ASP.NET Core userebbe la modalità di sviluppo, che tratta gli errori in un altro modo.
            impostazioni.UseEnvironment("Production");
            impostazioni.UseSetting("ConnectionStrings:Accessi", collegamento);
            // Obbligatorie per l'avvio, ma qui Keycloak non serve.
            impostazioni.UseSetting("Accesso:Keycloak", "http://127.0.0.1:1");
            impostazioni.UseSetting("Accesso:Segreto", "segreto-di-prova");
            if (registro != null) impostazioni.ConfigureLogging(registri => registri.AddProvider(registro));
        });

    static async Task<HttpResponseMessage> Crea(JsonNode richiesta)
    {
        using var servizio = Avvia(SenzaDatabase);
        return await servizio.CreateClient().PostAsJsonAsync(Indirizzo, richiesta, TestContext.Current.CancellationToken);
    }

    static async Task<JsonNode> ErroriDi(string nome, string indirizzo)
    {
        var risposta = await Crea(new JsonObject { ["nome"] = nome, ["indirizzo"] = indirizzo });
        Assert.Equal(400, (int)risposta.StatusCode);
        return (await Leggi(risposta))["errors"]!;
    }

    // Codice, "title", "status" ed "errors" devono essere quelli dell'esempio.
    static async Task ControllaRisposta(JsonNode esempio, HttpResponseMessage risposta)
    {
        Assert.Equal(esempio["codice"]!.GetValue<int>(), (int)risposta.StatusCode);
        var ricevuta = await Leggi(risposta);
        // ASP.NET Core aggiunge queste due voci, che il contratto non prevede.
        ricevuta.Remove("type");
        ricevuta.Remove("traceId");
        Assert.True(JsonNode.DeepEquals(esempio["risposta"], ricevuta), $"Risposta diversa dal contratto: {ricevuta}");
    }

    static async Task<JsonObject> Leggi(HttpResponseMessage risposta) =>
        JsonNode.Parse(await risposta.Content.ReadAsStringAsync(TestContext.Current.CancellationToken))!.AsObject();
}
