using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;

// Come una persona entra. La password la controlla Keycloak: Accessi ricorda solo chi è entrato, con un cookie.
static class Accesso
{
    public static void Prepara(WebApplicationBuilder builder)
    {
        var keycloak = Leggi(builder.Configuration, "Accesso:Keycloak");
        var segreto = Leggi(builder.Configuration, "Accesso:Segreto");

        builder.Services
            .AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
            .AddCookie(opzioni => opzioni.Cookie.Name = "accesso")
            .AddOpenIdConnect(opzioni =>
            {
                opzioni.Authority = keycloak;
                // Fra i container si parla in http: la rete è interna.
                opzioni.RequireHttpsMetadata = false;
                opzioni.ClientId = "accessi";
                opzioni.ClientSecret = segreto;
                // Dopo la password Keycloak rimanda qui il browser, con un codice che vale una volta sola.
                // La libreria lo scambia con il lasciapassare di identità, che dice chi è la persona.
                opzioni.ResponseType = "code";
                opzioni.ResponseMode = "query";
                opzioni.CallbackPath = "/api/accessi/ritorno";
                // Due cookie temporanei, che legano la risposta di Keycloak al browser che l'ha chiesta.
                foreach (var cookie in new[] { opzioni.CorrelationCookie, opzioni.NonceCookie })
                {
                    cookie.SameSite = SameSiteMode.Lax;
                    cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
                }
            });
    }

    public static IResult Entra(string? ritorno) =>
        Results.Challenge(
            new AuthenticationProperties { RedirectUri = ritorno ?? "/" },
            [OpenIdConnectDefaults.AuthenticationScheme]);

    static string Leggi(IConfiguration configurazione, string nome)
    {
        var valore = configurazione[nome];
        if (string.IsNullOrWhiteSpace(valore)) throw new InvalidOperationException($"{nome} manca nella configurazione.");
        return valore;
    }
}
