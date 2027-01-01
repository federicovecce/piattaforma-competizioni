# Design

## Context

`avvio-comune` ha preparato le prove sulla piattaforma avviata, in `web/prove-insieme/`. Servizio e pagina sono già nel ramo del capitolo.

## Goals / Non-Goals

**Goals:**

- Provare con le parti vere ciò che `pagina-di-stato` prova con risposte finte.

**Non-Goals:**

- Ripetere ogni caso della pagina: bastano quelli che dipendono dalle parti vere.

## Decisions

- **Le prove spengono e riaccendono i container con Docker Compose**, come farà il lettore nell'esercizio.
- **Ogni prova riaccende ciò che ha spento**, anche se fallisce, così la successiva parte da una piattaforma sana.
- **"Non riavviati" si controlla con l'ora di avvio dei container**, letta da Docker prima e dopo.
- **La memoria nel README viene da `docker stats`** sulla piattaforma appena avviata, arrotondata e indicata come misura di esempio.

## Risks / Trade-offs

- [Riaccendere Keycloak richiede alcuni secondi] → le prove aspettano che sia pronto, non un tempo fisso.
