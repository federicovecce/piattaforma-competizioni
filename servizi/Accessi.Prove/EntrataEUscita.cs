using System.Security.Claims;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Testing;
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

        Assert.Equal(esempio["codice"]!.GetValue<int>(), (int)risposta.StatusCode);
        var ricevuta = JsonNode.Parse(await risposta.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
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

    // Sulla porta 1 non c'è niente: né il database né Keycloak.
    static WebApplicationFactory<Program> Avvia() =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(impostazioni =>
        {
            impostazioni.UseEnvironment("Production");
            impostazioni.UseSetting("ConnectionStrings:Accessi", "Host=127.0.0.1;Port=1");
            impostazioni.UseSetting("Accesso:Keycloak", "http://127.0.0.1:1");
            impostazioni.UseSetting("Accesso:Segreto", "segreto-di-prova");
        });
}
