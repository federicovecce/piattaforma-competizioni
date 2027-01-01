-- Le federazioni che usano la piattaforma.
-- Un file già applicato non si modifica: per cambiare la tabella si aggiunge un file nuovo.
create table federazioni (
  -- Il numero lo assegna il database.
  id bigint generated always as identity primary key,
  nome text not null,
  -- "unique": il database rifiuta due federazioni con lo stesso indirizzo.
  indirizzo text not null unique
);
