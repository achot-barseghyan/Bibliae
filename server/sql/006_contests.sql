-- Concours du mois : le 1er du classement mensuel gagne le lot.
-- Une ligne par mois (AAAA-MM), modifiable depuis les routes /admin sans mise à jour de l'app.
-- Sans ligne active pour le mois en cours, l'app n'affiche aucun lot (le classement du mois reste visible).
CREATE TABLE contests (
  month       TEXT        PRIMARY KEY CHECK (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  enabled     BOOLEAN     NOT NULL DEFAULT true,
  title       TEXT        NOT NULL DEFAULT '',  -- « Statue du Sacré-Cœur de Jésus »
  short       TEXT        NOT NULL DEFAULT '',  -- complète « Le 1er du mois gagne … »
  description TEXT        NOT NULL DEFAULT '',
  alt         TEXT        NOT NULL DEFAULT '',  -- description de la photo (accessibilité)
  value       TEXT        NOT NULL DEFAULT '',  -- valeur du lot, reprise dans le règlement
  rules       TEXT        NOT NULL DEFAULT '',  -- une règle par ligne
  image       BYTEA,
  image_type  TEXT        CHECK (image_type IN ('image/jpeg', 'image/png', 'image/webp')),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
