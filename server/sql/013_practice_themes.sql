-- Entraînement par thème (« Apprendre ») : thème et difficulté de chaque question,
-- recopiés de data/questions.json. Thème vide : la question reste hors thèmes.
ALTER TABLE questions ADD COLUMN theme TEXT NOT NULL DEFAULT '';
ALTER TABLE questions ADD COLUMN level SMALLINT NOT NULL DEFAULT 2 CHECK (level BETWEEN 1 AND 3);
CREATE INDEX questions_theme_idx ON questions (theme) WHERE active;
