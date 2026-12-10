-- Testeurs du test fermé Google Play, inscrits depuis le site (bibliae.app, section « Devenir testeur »).
-- Une ligne par adresse Google. Les places prises = lignes au statut 'new' ou 'invited'.
CREATE TABLE testers (
  id         BIGSERIAL   PRIMARY KEY,
  first_name TEXT        NOT NULL CHECK (char_length(first_name) BETWEEN 1 AND 100),
  email      TEXT        NOT NULL CHECK (char_length(email) <= 254),   -- adresse du compte Google, en minuscules
  device     TEXT        NOT NULL CHECK (device IN ('phone', 'tablet')),
  status     TEXT        NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'invited', 'removed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  invited_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX testers_email ON testers (lower(email));
