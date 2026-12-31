using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

// Gli esempi della specifica "stato-di-accessi" che non hanno bisogno di un database acceso, con lo stesso nome.
// Gli altri sono in web/prove-insieme/accessi.spec.ts.
public class StatoDiAccessi
{
    [Fact(DisplayName = "Stringa mancante")]
    public void StringaMancante()
    {
        // WebApplicationFactory avvia il servizio dentro la prova, senza aprire una porta.
        using var servizio = new WebApplicationFactory<Program>();

        var errore = Assert.Throws<InvalidOperationException>(() => servizio.CreateClient());

        Assert.Contains("ConnectionStrings:Accessi", errore.Message);
    }
}
