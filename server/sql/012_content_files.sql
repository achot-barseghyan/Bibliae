-- Contenu éditorial de l'app (accueil, figures, prières, saints, chapelet,
-- conciles, Catéchisme, annonce de version), auparavant lu sur le dépôt GitHub
-- bibliae-content. L'app le lit sur GET /content/:name, le back-office le modifie.
--
-- body est le texte JSON tel qu'enregistré (TEXT et non JSONB : JSONB réordonne
-- les clés, or l'ordre des fiches compte). sha = SHA-1 de body, sert d'ETag et
-- de garde contre deux modifications concurrentes.
CREATE TABLE content_files (
  name       TEXT        PRIMARY KEY CHECK (name ~ '^[A-Za-z0-9][A-Za-z0-9._-]*\.json$'),
  body       TEXT        NOT NULL,
  sha        TEXT        NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by BIGINT      REFERENCES users (id) ON DELETE SET NULL
);

-- Historique : une ligne par enregistrement (remplace les commits GitHub).
-- Le contenu complet est gardé, pour pouvoir revenir en arrière à la main.
CREATE TABLE content_revisions (
  id          BIGSERIAL   PRIMARY KEY,
  name        TEXT        NOT NULL REFERENCES content_files (name) ON DELETE CASCADE,
  body        TEXT        NOT NULL,
  sha         TEXT        NOT NULL,
  message     TEXT        NOT NULL DEFAULT '',
  author_id   BIGINT      REFERENCES users (id) ON DELETE SET NULL,
  author_name TEXT        NOT NULL,             -- pseudo au moment de l'enregistrement
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX content_revisions_recent ON content_revisions (created_at DESC);
CREATE INDEX content_revisions_by_file ON content_revisions (name, created_at DESC);
