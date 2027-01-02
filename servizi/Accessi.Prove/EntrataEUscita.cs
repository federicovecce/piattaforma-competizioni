using System.Diagnostics;
using System.Net;
using System.Net.Http.Json;
using System.Net.Sockets;
using System.Security.Claims;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Logging;
using Xunit;

// Gli esempi della specifica "entrata-e-uscita" che non hanno bisogno di Keycloak, con lo stesso nome.
// Gli altri sono in web/prove-insieme/entrata-e-uscita.spec.ts.
public class EntrataEUscita
{
    // Le prove girano in servizi/Accessi.Prove/bin/Debug/net10.0: la radice è cinque cartelle più su.
    static readonly JsonNode Contratto = JsonNode.Parse(
        File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "../../../../../contratti/accesso.json")))!;

    [Theory(DisplayName = "Impostazione mancante")]
    [InlineData("Accesso:Keycloak")]
    [InlineData("Accesso:Segreto")]
    public void ImpostazioneMancante(string nome)
    {
        using var servizio = Avvia().WithWebHostBuilder(impostazioni => impostazioni.UseSetting(nome, ""));

        var errore = Assert.Throws<InvalidOperationException>(() => servizio.CreateClient());

        Assert.Contains(nome, errore.Message);
    }

    [Theory(DisplayName = "Nessuno è entrato")]
    [InlineData(null)]
    [InlineData("accesso=inventato")]
    public async Task NessunoEntrato(string? cookie)
    {
        var esempio = Contratto["sessione-assente"]!;
        using var servizio = Avvia();
        var richiesta = new HttpRequestMessage(HttpMethod.Get, "/api/accessi/sessione");
        if (cookie != null) richiesta.Headers.Add("Cookie", cookie);

        var risposta = await servizio.CreateClient().SendAsync(richiesta, TestContext.Current.CancellationToken);

        await ControllaRisposta(esempio, risposta);
    }

    [Theory(DisplayName = "Modulo su un altro sito")]
    [InlineData("cross-site")]
    // Un'altra porta di localhost, o un altro nome dello stesso dominio.
    [InlineData("same-site")]
    [InlineData("none")]
    [InlineData("un valore nuovo")]
    public async Task AltroSito(string partenza)
    {
        var esempio = Contratto["altro-sito"]!;

        await ControllaRisposta(esempio, await Chiedi(HttpMethod.Post, esempio, partenza));
    }

    [Theory(DisplayName = "Modulo su un altro sito: le richieste ammesse")]
    [InlineData("POST", "same-origin")]
    // Un programma che non è un browser.
    [InlineData("POST", null)]
    // Leggere non cambia niente, e si arriva qui anche da un collegamento di un altro sito.
    [InlineData("GET", "cross-site")]
    public async Task RichiesteAmmesse(string metodo, string? partenza)
    {
        var risposta = await Chiedi(new HttpMethod(metodo), Contratto["altro-sito"]!, partenza);

        // La richiesta è arrivata fino ai dati, che in questa prova non ci sono.
        Assert.Equal(503, (int)risposta.StatusCode);
    }

    static async Task<HttpResponseMessage> Chiedi(HttpMethod metodo, JsonNode esempio, string? partenza)
    {
        using var servizio = Avvia();
        var richiesta = new HttpRequestMessage(metodo, esempio["percorso"]!.GetValue<string>());
        if (metodo == HttpMethod.Post) richiesta.Content = JsonContent.Create(esempio["richiesta"]);
        if (partenza != null) richiesta.Headers.Add("Sec-Fetch-Site", partenza);
        return await servizio.CreateClient().SendAsync(richiesta, TestContext.Current.CancellationToken);
    }

    static async Task ControllaRisposta(JsonNode esempio, HttpResponseMessage risposta)
    {
        Assert.Equal(esempio["codice"]!.GetValue<int>(), (int)risposta.StatusCode);
        var ricevuta = JsonNode.Parse(await risposta.Content.ReadAsStringAsync(TestContext.Current.CancellationToken))!.AsObject();
        // ASP.NET Core aggiunge queste due voci agli errori, e il contratto non le prevede.
        ricevuta.Remove("type");
        ricevuta.Remove("traceId");
        Assert.True(JsonNode.DeepEquals(esempio["risposta"], ricevuta), $"Risposta diversa dal contratto: {ricevuta}");
    }

    [Fact(DisplayName = "Sito in https")]
    public async Task SitoInHttps()
    {
        using var servizio = Avvia();
        // Una richiesta in https, a cui si fa rispondere con il cookie di chi è appena entrato.
        var richiesta = new DefaultHttpContext { RequestServices = servizio.Services };
        richiesta.Request.Scheme = "https";

        await richiesta.SignInAsync(new ClaimsPrincipal(new ClaimsIdentity("prova")));

        var cookie = Assert.Single(richiesta.Response.Headers.SetCookie);
        Assert.StartsWith("accesso=", cookie);
        Assert.Contains("; secure", cookie);
    }

    [Theory(DisplayName = "Durata dell'accesso")]
    [InlineData(null, 15 * 60)]
    [InlineData("00:00:05", 5)]
    public async Task Durata(string? impostazione, int secondi)
    {
        using var servizio = Avvia().WithWebHostBuilder(impostazioni =>
        {
            if (impostazione != null) impostazioni.UseSetting("Accesso:Durata", impostazione);
        });
        var richiesta = new DefaultHttpContext { RequestServices = servizio.Services };
        var sessione = new AuthenticationProperties();

        await richiesta.SignInAsync(new ClaimsPrincipal(new ClaimsIdentity("prova")), sessione);

        Assert.Equal(TimeSpan.FromSeconds(secondi), sessione.ExpiresUtc - sessione.IssuedUtc);
    }

    [Fact(DisplayName = "Keycloak spento")]
    public Task KeycloakSpento() => ControllaNonRiuscita(NienteQui);

    [Fact(DisplayName = "Keycloak spento: accetta la connessione ma non risponde")]
    public async Task KeycloakBloccato()
    {
        using var muto = new TcpListener(IPAddress.Loopback, 0);
        muto.Start();

        await ControllaNonRiuscita($"http://127.0.0.1:{((IPEndPoint)muto.LocalEndpoint).Port}");
    }

    static async Task ControllaNonRiuscita(string keycloak)
    {
        var esempio = Contratto["entrata-non-riuscita"]!;
        var registro = new RegistroDiProva();
        using var servizio = Avvia(keycloak, registro);
        // La prova guarda dove si viene mandati, senza andarci.
        var client = servizio.CreateClient(new() { AllowAutoRedirect = false });
        var orologio = Stopwatch.StartNew();

        var risposta = await client.GetAsync(esempio["percorso"]!.GetValue<string>(), TestContext.Current.CancellationToken);

        Assert.True(orologio.Elapsed < TimeSpan.FromSeconds(6), $"Ha risposto dopo {orologio.Elapsed}.");
        Assert.Equal(esempio["codice"]!.GetValue<int>(), (int)risposta.StatusCode);
        Assert.Equal(esempio["destinazione"]!.GetValue<string>(), risposta.Headers.Location!.ToString());
        Assert.Contains(registro.Righe, riga => riga.Contains("Entrata non riuscita: "));
    }

    // Sulla porta 1 non c'è niente: né il database né Keycloak.
    const string NienteQui = "http://127.0.0.1:1";

    static WebApplicationFactory<Program> Avvia(string keycloak = NienteQui, RegistroDiProva? registro = null) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(impostazioni =>
        {
            impostazioni.UseEnvironment("Production");
            impostazioni.UseSetting("ConnectionStrings:Accessi", "Host=127.0.0.1;Port=1");
            impostazioni.UseSetting("Accesso:Keycloak", keycloak);
            impostazioni.UseSetting("Accesso:Segreto", "segreto-di-prova");
            if (registro != null) impostazioni.ConfigureLogging(registri => registri.AddProvider(registro));
        });
}
