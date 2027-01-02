# Design

## Context

Dopo `accesso-sessione` Accessi sa chi è entrato e con quali ruoli. `Program.cs` collega `Elenco` e `Crea` ai loro indirizzi senza chiedere niente a nessuno. Il contratto dell'accesso contiene già i due rifiuti.

## Goals / Non-Goals

**Goals:**

- Una regola sola, scritta in un punto solo, accanto all'indirizzo che protegge.

**Non-Goals:**

- Un sistema di permessi. Con un ruolo solo basta il nome del ruolo.

## Decisions

- **Il pattern è il controllo in base al ruolo (role-based access control), dichiarato sull'indirizzo.** In `Accesso.cs` una regola dice "serve il ruolo `super-admin`"; in `Program.cs` i due indirizzi la richiamano con `RequireAuthorization`. **Perché:** si vede subito che cosa è protetto, e gli script di `Federazioni.cs` restano com'erano. **Costo:** chi aggiunge un indirizzo deve ricordarsi la regola. Alternative: un `if` dentro ogni script, che si dimentica allo stesso modo e si ripete; Traefik che controlla il ruolo, che non vale per chi lo salta.
- **Anche l'elenco è riservato.** È l'elenco dei clienti della piattaforma, e serve solo a chi li aggiunge. Alternativa: lasciarlo a chiunque sia entrato. Ci sarebbero due regole per la stessa pagina, e nel 2.5 una persona di una federazione vedrebbe le altre.
- **401 e 403 si scrivono nella forma del contratto.** Da solo ASP.NET Core manderebbe a una pagina di accesso sua, o risponderebbe senza testo: i due eventi del cookie (`OnRedirectToLogin`, `OnRedirectToAccessDenied`) rispondono con `Results.Problem`.
- **Il controllo viene prima della lettura dei dati**, perché ASP.NET Core lo fa prima di leggere la richiesta. Chi non può entrare non scopre regole dei campi né guasti.
- **Nessuna intestazione di identità viene letta.** Nella prova tecnica un servizio che si fidava delle intestazioni messe da Traefik credeva anche a chi lo chiamava dalla rete dei container. Da ricordare nel capitolo 2.7.
- **In xUnit entra una persona finta**, `AccessoDiProva`, che sostituisce la lettura del cookie: le prove dei campi e dei guasti non hanno bisogno di Keycloak. Le prove dei rifiuti usano invece l'accesso vero.
- **`federazioni-servizio.spec.ts` entra con `entraCome`** prima di ogni prova, e di nuovo dopo ogni riavvio della piattaforma, perché le sessioni stanno nella memoria di Accessi.

## Risks / Trade-offs

- [Un indirizzo nuovo nasce senza protezione] → ogni specifica dice chi può usarlo, con un esempio di rifiuto. `/stato` resta aperto apposta.
- [Una persona finta nelle prove può nascondere un errore nel controllo] → "Senza accesso", "Senza il ruolo", "Ruolo inventato" e "Porta d'ingresso saltata" passano dalla piattaforma vera.
