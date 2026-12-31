-- PostgreSQL esegue questo file una volta sola, quando il database è ancora vuoto.
-- Ogni parte ha il suo utente e la sua area (schema), con lo stesso nome.
-- Solo il proprietario può entrare in un'area: gli altri ricevono "permission denied".

-- Le password arrivano dalle variabili del container, scritte in compose.yaml.
\getenv password_keycloak PASSWORD_KEYCLOAK
\getenv password_accessi PASSWORD_ACCESSI

create role keycloak login password :'password_keycloak';
create schema authorization keycloak;

create role accessi login password :'password_accessi';
create schema authorization accessi;
