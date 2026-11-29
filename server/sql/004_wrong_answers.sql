-- Mauvaises réponses rédigées pour chaque question (tableau JSON de chaînes).
ALTER TABLE questions ADD COLUMN wrong JSONB NOT NULL DEFAULT '[]';
