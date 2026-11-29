-- Gagnants du concours du mois : le 1er du classement mensuel, désigné après la fin du mois.
-- Suivi du lot : adresse attendue (pending) → adresse reçue (submitted) → colis expédié (shipped).
-- Un compte supprimé garde la ligne (le mois ne se rejoue pas), sans adresse ni lien vers le compte.
-- Le lot est recopié : modifier ou supprimer le concours ensuite ne change pas ce qui a été gagné.
CREATE TABLE contest_winners (
  month        TEXT        PRIMARY KEY CHECK (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  user_id      BIGINT      REFERENCES users (id) ON DELETE SET NULL,
  pseudo       TEXT        NOT NULL,              -- pseudo au moment de la victoire
  title        TEXT        NOT NULL,              -- lot : « Statue du Sacré-Cœur de Jésus »
  short        TEXT        NOT NULL DEFAULT '',
  description  TEXT        NOT NULL DEFAULT '',
  alt          TEXT        NOT NULL DEFAULT '',  -- description de la photo (accessibilité)
  score        INTEGER     NOT NULL,
  correct      INTEGER     NOT NULL,
  played       INTEGER     NOT NULL,
  players      INTEGER     NOT NULL,              -- nombre de joueurs classés ce mois-là
  status       TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'submitted', 'shipped')),
  -- { name, line1, line2, zip, city, country, phone }
  address      JSONB,
  tracking     TEXT        NOT NULL DEFAULT '',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  notified_at  TIMESTAMPTZ,                       -- e-mail « Tu as gagné » parti (null : à renvoyer)
  reminded_at  TIMESTAMPTZ,                       -- relance sans adresse après 7 jours
  submitted_at TIMESTAMPTZ,
  shipped_at   TIMESTAMPTZ
);
CREATE INDEX contest_winners_user ON contest_winners (user_id);
