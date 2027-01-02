# Proposal

## Why

Fino a qui chiunque apra il sito può creare una federazione. Il documento di prodotto dà questo compito al Super-Admin, e ora Accessi sa chi è entrato: può rifiutare tutti gli altri.

## What Changes

- **BREAKING**: le due richieste sulle federazioni, elenco e creazione, rispondono solo al Super-Admin. Chi non è entrato riceve 401, chi non ha il ruolo riceve 403.
- Il rifiuto arriva dal servizio, quindi vale anche per chi non usa le pagine o salta la porta d'ingresso.
- Le prove che creano o leggono federazioni entrano prima come Super-Admin.

**Resta fuori da questa change:** che cosa mostra la pagina a chi non può (change `accesso-pagine`), gli altri ruoli e la separazione fra federazioni (capitolo 2.5), come un altro servizio saprà chi chiama (capitolo 2.7).

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `federazioni`: elenco e creazione sono riservati al Super-Admin.

## Impact

- File modificati: `servizi/Accessi/Accesso.cs`, `servizi/Accessi/Program.cs`, `servizi/Accessi.Prove/Federazioni.cs`, `web/prove-insieme/federazioni-servizio.spec.ts`.
- File nuovi: `servizi/Accessi.Prove/AccessoDiProva.cs`.
- `servizi/Accessi/Federazioni.cs` non cambia.
- Nessuna libreria nuova.
- Dipende da `accesso-sessione`.
