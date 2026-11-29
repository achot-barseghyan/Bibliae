-- Mot de passe oublié : lien unique envoyé par e-mail (1 heure, une seule fois).

-- Version des jetons de session : augmentée à chaque nouveau mot de passe,
-- ce qui déconnecte les autres appareils (le jeton porte la version).
ALTER TABLE users ADD COLUMN token_version INTEGER NOT NULL DEFAULT 0;

-- Liens en cours ; seule l'empreinte SHA-256 du jeton est gardée. Plusieurs
-- liens peuvent coexister (« Renvoyer l'e-mail ») : tous tombent dès que l'un sert.
CREATE TABLE password_resets (
  token_hash TEXT        PRIMARY KEY,
  user_id    BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX password_resets_user ON password_resets (user_id, created_at DESC);
