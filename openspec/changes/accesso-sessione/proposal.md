# Proposal

## Why

Keycloak è acceso dal capitolo 2.2 ma nessuno lo usa: la piattaforma non sa chi la sta usando. Prima di proteggere una funzione o di mostrare un nome in pagina, una persona deve poter entrare e uscire, e Accessi deve ricordarsi di lei.

## What Changes

- All'avvio Keycloak riceve l'area `piattaforma`, con il sito registrato come applicazione, il ruolo Super-Admin e due persone di prova. Vale anche per chi ha già i dati dei capitoli precedenti.
- Accessi fa entrare con la pagina di Keycloak, in italiano, e riporta alla pagina di partenza. Fa anche uscire, da tutti e due.
- Accessi dice chi è entrato, con nome e ruoli.
- L'accesso dura 15 minuti. Poi si rinnova senza password, finché Keycloak si ricorda della persona.
- Una richiesta che cambia qualcosa e parte da un altro sito viene rifiutata.
- Dopo un riavvio del database si entra al primo tentativo, senza la pagina di errore di Keycloak.

**Resta fuori da questa change:** chi può creare una federazione (change `accesso-servizio`: fino ad allora può ancora farlo chiunque), le pagine (change `accesso-pagine`), organizzazioni, altri ruoli, inviti e registrazione (capitolo 2.5), l'aspetto della pagina di Keycloak (capitolo 2.6), come gli altri servizi sapranno chi chiama (capitolo 2.7), la scelta di una password nuova per chi l'ha dimenticata.

## Capabilities

### New Capabilities

- `entrata-e-uscita`: come una persona entra, resta riconosciuta ed esce, e che cosa succede quando l'accesso scade o Keycloak non risponde.

### Modified Capabilities

Nessuna.

## Impact

- File nuovi: `infra/keycloak/piattaforma-realm.json`, `servizi/Accessi/Accesso.cs`, `servizi/Accessi/Sessioni.cs`, `servizi/Accessi.Prove/EntrataEUscita.cs`, `web/prove-insieme/entrata-e-uscita.spec.ts`.
- File modificati: `compose.yaml`, `.env.example`, `servizi/Accessi/Program.cs`, `servizi/Accessi/Accessi.csproj`, le impostazioni di avvio nelle prove di `servizi/Accessi.Prove/`, `web/prove-insieme/comandi.ts`, `web/prove-insieme/avvio-della-piattaforma.spec.ts`, `web/prove-insieme/percorso-delle-federazioni.spec.ts`, `web/vite.config.ts`.
- Una libreria nuova di Microsoft, `Microsoft.AspNetCore.Authentication.OpenIdConnect`, con una sua dipendenza indicata in modo esplicito per avere la versione corretta. Nessun servizio o strumento nuovo.
- Chi ha già un file `.env` deve aggiungere tre righe; una quarta è facoltativa.
- Dipende da `accesso-contratto`.
