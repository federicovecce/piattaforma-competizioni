using System.Security.Cryptography;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.Extensions.Caching.Memory;

// La memoria di chi è entrato. Nel cookie finisce solo la chiave: tutto il resto non lascia il servizio.
// Se Accessi si riavvia la memoria si svuota, e per rientrare si ripassa da Keycloak.
class Sessioni : ITicketStore
{
    // A differenza di un dizionario, toglie da sola ciò che è scaduto.
    readonly MemoryCache memoria = new(new MemoryCacheOptions());

    public async Task<string> StoreAsync(AuthenticationTicket sessione)
    {
        // Nessuno può indovinare 32 byte a caso.
        var chiave = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
        await RenewAsync(chiave, sessione);
        return chiave;
    }

    public Task RenewAsync(string chiave, AuthenticationTicket sessione)
    {
        memoria.Set(chiave, sessione, sessione.Properties.ExpiresUtc!.Value);
        return Task.CompletedTask;
    }

    public Task<AuthenticationTicket?> RetrieveAsync(string chiave) =>
        Task.FromResult(memoria.Get<AuthenticationTicket>(chiave));

    public Task RemoveAsync(string chiave)
    {
        memoria.Remove(chiave);
        return Task.CompletedTask;
    }
}
