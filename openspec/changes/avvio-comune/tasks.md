# Tasks

## 1. La piattaforma si avvia

- [ ] 1.1 Crea `web/Dockerfile`, `.dockerignore`, `.env.example` e `compose.yaml` con sito e Traefik, i comandi `pnpm avvia` e `pnpm ferma`, e `pnpm prova:insieme` dentro `pnpm controlla`. Verifica: passano le prove "Primo avvio", "Indirizzo sbagliato", "Porta occupata" e "Sito spento"
- [ ] 1.2 Aggiungi il database con le aree e gli utenti di Keycloak e Accessi. Verifica: passano le prove "Manca il file delle password", "Ognuno nella propria area", "Area di un altro" (con una tabella di prova nell'area `keycloak`), "Spegni e riaccendi" e "Database chiuso verso l'esterno"
- [ ] 1.3 Aggiungi Keycloak, che salva nella propria area e risponde sotto `/keycloak`. Verifica: passano la prova "Keycloak dallo stesso indirizzo" e "Area di un altro" su una tabella vera di Keycloak

## 2. Il README

- [ ] 2.1 Aggiorna `README.md`: Docker fra ciò che serve, copia di `.env.example`, `pnpm avvia`, `pnpm ferma`, come ripartire da zero, che cosa fare se la porta 8080 è occupata, tabella delle cartelle. Verifica: i comandi scritti funzionano in un clone pulito
