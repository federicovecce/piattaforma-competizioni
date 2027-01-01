using System.Net.Http.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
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

    // Manda la richiesta a un servizio senza database: sulla porta 1 non ce n'è nessuno.
    static async Task<HttpResponseMessage> Crea(JsonNode richiesta)
    {
        using var servizio = new WebApplicationFactory<Program>().WithWebHostBuilder(impostazioni =>
            impostazioni.UseSetting("ConnectionStrings:Accessi", "Host=127.0.0.1;Port=1"));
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
