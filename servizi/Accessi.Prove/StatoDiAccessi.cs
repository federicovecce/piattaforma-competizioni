using System.Diagnostics;
using System.Net;
using System.Net.Sockets;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Logging;
using Xunit;

// Gli esempi della specifica "stato-di-accessi" che non hanno bisogno di un database acceso, con lo stesso nome.
// Gli altri sono in web/prove-insieme/accessi.spec.ts.
public class StatoDiAccessi
{
    const string DatabaseNonRisponde = """{"servizio":"funziona","database":"non risponde"}""";

    [Fact(DisplayName = "Stringa mancante")]
    public void StringaMancante()
    {
        // WebApplicationFactory avvia il servizio dentro la prova, senza aprire una porta.
        using var servizio = new WebApplicationFactory<Program>();

        var errore = Assert.Throws<InvalidOperationException>(() => servizio.CreateClient());

        Assert.Contains("ConnectionStrings:Accessi", errore.Message);
    }

    [Theory(DisplayName = "Stringa scritta male")]
    // Un punto e virgola nella password la spezza in due.
    [InlineData("Host=127.0.0.1;Password=password;di-prova=1")]
    [InlineData("Host=127.0.0.1;Password=password-di-prova;Port=cinque")]
    [InlineData("password-di-prova")]
    // Senza l'indirizzo non si sa dove andare.
    [InlineData("Password=password-di-prova")]
    public void StringaScrittaMale(string collegamento)
    {
        var registro = new RegistroDiProva();
        using var servizio = Avvia(collegamento, registro);

        var errore = Assert.Throws<InvalidOperationException>(() => servizio.CreateClient());

        Assert.Contains("ConnectionStrings:Accessi", errore.Message);
        // ToString comprende anche gli errori che hanno causato questo.
        foreach (var testo in registro.Righe.Append(errore.ToString()))
        {
            Assert.DoesNotContain("password", testo);
            Assert.DoesNotContain("di-prova", testo);
        }
    }

    [Fact(DisplayName = "Database spento")]
    public async Task DatabaseSpento()
    {
        // Sulla porta 1 non c'è nessun database: la connessione è rifiutata.
        using var servizio = Avvia("Host=127.0.0.1;Port=1");

        await ControllaRisposta(servizio);
    }

    [Fact(DisplayName = "Database spento: accetta la connessione ma non risponde")]
    public async Task DatabaseBloccato()
    {
        using var muto = new TcpListener(IPAddress.Loopback, 0);
        muto.Start();
        using var servizio = Avvia($"Host=127.0.0.1;Port={((IPEndPoint)muto.LocalEndpoint).Port}");

        await ControllaRisposta(servizio);
    }

    [Fact(DisplayName = "Guasto senza dettagli")]
    public async Task GuastoSenzaDettagli()
    {
        var registro = new RegistroDiProva();
        using var servizio = Avvia("Host=127.0.0.1;Port=1;Username=utente-di-prova;Password=password-di-prova", registro);

        var risposta = await servizio.CreateClient().GetAsync("/api/accessi/stato", TestContext.Current.CancellationToken);

        // Il testo è esattamente questo, quindi non c'è posto per indirizzo, utente, password o errore.
        Assert.Equal(DatabaseNonRisponde, await risposta.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
        Assert.Contains(registro.Righe, riga => riga.Contains("Il database non risponde"));
        Assert.DoesNotContain(registro.Righe, riga => riga.Contains("password-di-prova"));
    }

    static WebApplicationFactory<Program> Avvia(string collegamento, RegistroDiProva? registro = null) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(impostazioni =>
        {
            impostazioni.UseSetting("ConnectionStrings:Accessi", collegamento);
            // Obbligatorie per l'avvio, ma qui Keycloak non serve.
            impostazioni.UseSetting("Accesso:Keycloak", "http://127.0.0.1:1");
            impostazioni.UseSetting("Accesso:Segreto", "segreto-di-prova");
            if (registro != null) impostazioni.ConfigureLogging(registri => registri.AddProvider(registro));
        });

    static async Task ControllaRisposta(WebApplicationFactory<Program> servizio)
    {
        var client = servizio.CreateClient();
        var orologio = Stopwatch.StartNew();

        var risposta = await client.GetAsync("/api/accessi/stato", TestContext.Current.CancellationToken);

        Assert.True(orologio.Elapsed < TimeSpan.FromSeconds(3), $"Ha risposto dopo {orologio.Elapsed}.");
        Assert.Equal(HttpStatusCode.OK, risposta.StatusCode);
        Assert.Equal(DatabaseNonRisponde, await risposta.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
    }
}
