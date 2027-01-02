using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

// Gli esempi della specifica "entrata-e-uscita" che non hanno bisogno di Keycloak, con lo stesso nome.
// Gli altri sono in web/prove-insieme/entrata-e-uscita.spec.ts.
public class EntrataEUscita
{
    [Theory(DisplayName = "Impostazione mancante")]
    [InlineData("Accesso:Keycloak")]
    [InlineData("Accesso:Segreto")]
    public void ImpostazioneMancante(string nome)
    {
        using var servizio = Avvia().WithWebHostBuilder(impostazioni => impostazioni.UseSetting(nome, ""));

        var errore = Assert.Throws<InvalidOperationException>(() => servizio.CreateClient());

        Assert.Contains(nome, errore.Message);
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
