using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;
using Microsoft.AspNetCore.Http.HttpResults;

// Come una persona entra. La password la controlla Keycloak: Accessi ricorda solo chi è entrato, con un cookie.
static class Accesso
{
    // Keycloak aggiunge anche ruoli suoi, che al sito non servono.
    static readonly string[] RuoliDellaPiattaforma = ["super-admin"];

    public static void Prepara(WebApplicationBuilder builder)
    {
        var keycloak = Leggi(builder.Configuration, "Accesso:Keycloak");
        var segreto = Leggi(builder.Configuration, "Accesso:Segreto");

        // Al livello normale ASP.NET Core scrive gli indirizzi interi, compreso il codice con cui Keycloak conferma l'entrata.
        builder.Logging.AddFilter("Microsoft.AspNetCore", LogLevel.Warning);

        builder.Services
            .AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
            .AddCookie(opzioni =>
            {
                opzioni.SessionStore = new Sessioni();
                opzioni.Cookie.Name = "accesso";
                // Il codice della pagina non lo legge, e non parte insieme ai moduli di un altro sito.
                opzioni.Cookie.HttpOnly = true;
                opzioni.Cookie.SameSite = SameSiteMode.Lax;
                // Se il sito è in https, il cookie viaggia solo in https.
                opzioni.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
                // Usare il sito non allunga l'accesso. Alla scadenza si ripassa da Keycloak, e si rileggono anche i ruoli.
                opzioni.ExpireTimeSpan = builder.Configuration.GetValue("Accesso:Durata", TimeSpan.FromMinutes(15));
                opzioni.SlidingExpiration = false;
            })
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
                // Se la conferma di Keycloak non vale, o non si riesce a controllarla.
                opzioni.Events.OnRemoteFailure = ritorno =>
                {
                    NonRiuscita(ritorno.HttpContext, ritorno.Failure!);
                    ritorno.HandleResponse();
                    return Task.CompletedTask;
                };
                // Quanto si aspetta una risposta di Keycloak.
                opzioni.BackchannelTimeout = TimeSpan.FromSeconds(5);
                // Keycloak rimanda qui il browser anche dopo l'uscita.
                opzioni.SignedOutCallbackPath = "/api/accessi/uscita";
                // I lasciapassare restano nella sessione: all'uscita quello di identità dice a Keycloak chi sta uscendo.
                opzioni.SaveTokens = true;
                // Se l'accesso è già scaduto Accessi non sa più chi esce. Con il nome dell'applicazione Keycloak chiede
                // una conferma alla persona; senza, mostrerebbe un errore.
                opzioni.Events.OnRedirectToIdentityProviderForSignOut = uscita =>
                {
                    uscita.ProtocolMessage.ClientId = uscita.Options.ClientId;
                    return Task.CompletedTask;
                };
                // Le voci del lasciapassare conservano il nome che hanno in Keycloak.
                opzioni.MapInboundClaims = false;
                // Due cookie temporanei, che legano la risposta di Keycloak al browser che l'ha chiesta.
                foreach (var cookie in new[] { opzioni.CorrelationCookie, opzioni.NonceCookie })
                {
                    cookie.SameSite = SameSiteMode.Lax;
                    cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
                }
            });
    }

    // Una pagina di un altro sito può mandare un modulo qui, a nome di chi la apre. Il browser però scrive in
    // Sec-Fetch-Site da dove parte la richiesta, e la pagina non può cambiarlo. Chi non è un browser non lo scrive.
    public static async Task RifiutaAltriSiti(HttpContext contesto, RequestDelegate prosegui)
    {
        var siLegge = HttpMethods.IsGet(contesto.Request.Method) || HttpMethods.IsHead(contesto.Request.Method);
        var partenza = contesto.Request.Headers["Sec-Fetch-Site"].ToString();
        if (siLegge || partenza is "" or "same-origin") await prosegui(contesto);
        else await Results.Problem(statusCode: 403, title: "La richiesta non arriva dal nostro sito.").ExecuteAsync(contesto);
    }

    public static async Task Entra(HttpContext contesto, string? ritorno)
    {
        // Un indirizzo di un altro sito porterebbe altrove chi si fida del nostro: in quel caso si va alla pagina iniziale.
        var entrata = new AuthenticationProperties { RedirectUri = RedirectHttpResult.IsLocalUrl(ritorno) ? ritorno : "/" };
        try
        {
            // Prepara l'entrata insieme a Keycloak, poi manda il browser alla sua pagina.
            await contesto.ChallengeAsync(OpenIdConnectDefaults.AuthenticationScheme, entrata);
        }
        catch (Exception errore)
        {
            NonRiuscita(contesto, errore);
        }
    }

    // Il motivo resta nel registro. Chi voleva entrare trova una pagina del sito.
    static void NonRiuscita(HttpContext contesto, Exception errore)
    {
        contesto.RequestServices.GetRequiredService<ILogger<Program>>().LogError("Entrata non riuscita: {Motivo}", errore.Message);
        contesto.Response.Redirect("/accesso-non-riuscito");
    }

    // Chiude la sessione di Accessi, poi manda il browser a chiudere quella di Keycloak.
    public static IResult Esci() =>
        Results.SignOut(
            new AuthenticationProperties { RedirectUri = "/" },
            [CookieAuthenticationDefaults.AuthenticationScheme, OpenIdConnectDefaults.AuthenticationScheme]);

    // "chi" è la persona riconosciuta dal cookie. Contiene le voci del lasciapassare di identità.
    public static Sessione ChiSono(ClaimsPrincipal chi)
    {
        if (!chi.Identity!.IsAuthenticated) return new Sessione(null);
        var ruoli = chi.FindAll("ruoli").Select(voce => voce.Value).Where(RuoliDellaPiattaforma.Contains);
        return new Sessione(new Persona(chi.FindFirstValue("name")!, ruoli));
    }

    static string Leggi(IConfiguration configurazione, string nome)
    {
        var valore = configurazione[nome];
        if (string.IsNullOrWhiteSpace(valore)) throw new InvalidOperationException($"{nome} manca nella configurazione.");
        return valore;
    }
}

// Ciò che il sito può sapere di chi è entrato. "Persona" è null se non è entrato nessuno.
record Sessione(Persona? Persona);
record Persona(string Nome, IEnumerable<string> Ruoli);
