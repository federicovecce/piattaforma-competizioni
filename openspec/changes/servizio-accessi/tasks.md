# Tasks

## 1. Il servizio

- [x] 1.1 Crea `global.json`, `servizi/Accessi` e `servizi/Accessi.Prove`: il servizio parte solo con la stringa di connessione. Aggiungi `pnpm controlla:servizi` dentro `pnpm controlla`. Verifica: passa la prova "Stringa mancante", e il comando fallisce con una variabile non usata nel servizio
- [x] 1.2 Rispondi a `GET /api/accessi/stato`. Verifica: passano in xUnit le prove "Database spento" e "Guasto senza dettagli"

## 2. Il servizio nella piattaforma

- [ ] 2.1 Aggiungi `servizi/Accessi/Dockerfile`, il container in `compose.yaml` e il percorso in `infra/traefik/percorsi.yaml`. Verifica: passano sulla piattaforma avviata le prove "Tutto acceso", "Database spento", "Il database torna" e "Un altro database"
