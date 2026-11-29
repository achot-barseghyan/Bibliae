-- Questions ouvertes (jours de questions ouvertes : le dimanche), synchronisées
-- au démarrage depuis data/open-questions.json. Un mot à taper dans une phrase à trou.
CREATE TABLE open_questions (
  id      INTEGER PRIMARY KEY,
  text    TEXT    NOT NULL,
  pre     TEXT    NOT NULL DEFAULT '',
  post    TEXT    NOT NULL DEFAULT '',
  -- Réponses acceptées (tableau JSON de chaînes) ; la première est affichée.
  answers JSONB   NOT NULL,
  ref     TEXT    NOT NULL DEFAULT '',
  active  BOOLEAN NOT NULL DEFAULT true
);
