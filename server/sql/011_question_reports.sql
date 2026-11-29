-- Signalements d'erreur sur une question du quiz du jour, envoyés par les joueurs
-- après leur réponse. Un signalement par joueur, par jour et par question.
-- La question est recopiée telle que le joueur l'a vue : le tirage peut être corrigé ensuite.
CREATE TABLE question_reports (
  id          BIGSERIAL   PRIMARY KEY,
  user_id     BIGINT      REFERENCES users (id) ON DELETE SET NULL,
  pseudo      TEXT        NOT NULL,              -- pseudo au moment du signalement
  day         DATE        NOT NULL REFERENCES daily_quizzes (day),
  idx         SMALLINT    NOT NULL,              -- rang de la question dans le tirage du jour
  open        BOOLEAN     NOT NULL,
  question_id INTEGER     NOT NULL,              -- rang dans questions.json ou open-questions.json
  question    TEXT        NOT NULL,
  expected    TEXT        NOT NULL,              -- bonne réponse affichée au joueur
  given       TEXT        NOT NULL DEFAULT '',   -- proposition choisie ou mot tapé ('' : temps écoulé)
  reason      TEXT        NOT NULL CHECK (reason IN
                ('wrong_answer', 'badly_worded', 'should_accept', 'two_answers', 'typo', 'bad_ref', 'other')),
  note        TEXT        NOT NULL DEFAULT '' CHECK (char_length(note) <= 300),
  status      TEXT        NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'rejected')),
  resolution  TEXT        NOT NULL DEFAULT '',   -- ce que l'admin a fait
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX question_reports_once ON question_reports (user_id, day, idx);
CREATE INDEX question_reports_new ON question_reports (day, idx) WHERE status = 'new';
